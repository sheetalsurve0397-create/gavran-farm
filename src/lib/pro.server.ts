import { createHmac, timingSafeEqual } from "node:crypto";
import { PURCHASES, type ProPlanType } from "./plans";
import { computeProExpiry } from "./pro";

const PAYMENT_ID_RE = /^pay_[A-Za-z0-9]{6,32}$/;

export type ServerSubscriptionRecord = {
  userId: string | null;
  email: string | null;
  planType: ProPlanType;
  paymentId: string;
  amountPaise: number;
  unlockedAt: string;
  expiresAt: string;
  source: "razorpay_webhook" | "razorpay_api";
};

export function isRazorpayVerificationConfigured(): boolean {
  return Boolean(process.env["RAZORPAY_KEY_ID"] && process.env["RAZORPAY_KEY_SECRET"]);
}

export function isRazorpayWebhookConfigured(): boolean {
  return Boolean(process.env["RAZORPAY_WEBHOOK_SECRET"]);
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(process.env["SUPABASE_URL"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]);
}

export function getDeploymentHealth() {
  return {
    ok: true,
    razorpayVerify: isRazorpayVerificationConfigured(),
    razorpayWebhook: isRazorpayWebhookConfigured(),
    supabaseAdmin: isSupabaseAdminConfigured(),
  };
}

export function isPaymentOwnedByAnotherUser(
  existingUserId: string | null | undefined,
  requestingUserId: string | null | undefined,
): boolean {
  if (!existingUserId) return false;
  if (!requestingUserId) return true;
  return existingUserId !== requestingUserId;
}

export function verifyRazorpaySignature(
  rawBody: string,
  signature: string | null | undefined,
  secret: string | null | undefined,
): boolean {
  if (!secret || !signature) return false;
  const trimmed = signature.trim();
  if (!/^[a-f0-9]{64}$/i.test(trimmed)) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const actualBuf = Buffer.from(trimmed.toLowerCase(), "hex");
  const expectedBuf = Buffer.from(expected.toLowerCase(), "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(actualBuf, expectedBuf);
}

export function planFromAmountPaise(amountPaise: unknown): ProPlanType | null {
  if (amountPaise === PURCHASES.yearly.amountPaise) return "annual";
  if (amountPaise === PURCHASES.monthly.amountPaise) return "monthly";
  return null;
}

type RazorpayPaymentResponse = {
  id?: unknown;
  status?: unknown;
  amount?: unknown;
  currency?: unknown;
  email?: unknown;
  created_at?: unknown;
  notes?: Record<string, unknown> | null;
};

type RazorpayWebhookPayload = {
  event?: unknown;
  payload?: {
    payment?: { entity?: RazorpayPaymentResponse };
    payment_link?: {
      entity?: {
        customer?: { email?: unknown } | null;
        notes?: Record<string, unknown> | null;
      };
    };
  };
};

export function extractWebhookPayment(
  payload: RazorpayWebhookPayload,
): Omit<ServerSubscriptionRecord, "source"> | null {
  if (payload.event !== "payment.captured" && payload.event !== "payment_link.paid") {
    return null;
  }

  const entity = payload.payload?.payment?.entity;
  const linkEntity = payload.payload?.payment_link?.entity;
  const paymentId = typeof entity?.id === "string" ? entity.id.trim() : "";
  if (!PAYMENT_ID_RE.test(paymentId) || entity?.currency !== "INR") {
    return null;
  }

  const planType = planFromAmountPaise(entity.amount);
  if (!planType || typeof entity.amount !== "number") {
    return null;
  }

  const createdSec =
    typeof entity.created_at === "number" ? entity.created_at : Math.floor(Date.now() / 1000);
  const unlockedAt = new Date(createdSec * 1000).toISOString();
  const expiresAt =
    computeProExpiry(planType, unlockedAt) ?? new Date(Date.now() + 30 * 86400_000).toISOString();
  const rawEmail =
    typeof entity.email === "string" && entity.email.trim()
      ? entity.email
      : typeof linkEntity?.customer?.email === "string" && linkEntity.customer.email.trim()
        ? linkEntity.customer.email
        : null;
  const email = rawEmail ? rawEmail.trim().toLowerCase() : null;
  const rawUserNote =
    entity.notes && typeof entity.notes["user_id"] === "string"
      ? entity.notes["user_id"]
      : linkEntity?.notes && typeof linkEntity.notes["user_id"] === "string"
        ? linkEntity.notes["user_id"]
        : null;
  const userId = rawUserNote && rawUserNote.trim() ? rawUserNote.trim() : null;

  return {
    paymentId,
    userId,
    email,
    planType,
    amountPaise: entity.amount,
    unlockedAt,
    expiresAt,
  };
}

export async function fetchAndVerifyRazorpayPayment(paymentId: string): Promise<
  | { ok: true; record: Omit<ServerSubscriptionRecord, "userId"> }
  | { ok: false; reason: "invalid_id" | "not_configured" | "not_found" | "not_paid" | "invalid_amount" | "api_error" }
> {
  const cleanId = paymentId.trim();
  if (!PAYMENT_ID_RE.test(cleanId)) {
    return { ok: false, reason: "invalid_id" };
  }

  const keyId = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) {
    return { ok: false, reason: "not_configured" };
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`, "utf8").toString("base64");
  let res: Response;
  try {
    res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(cleanId)}`, {
      method: "GET",
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: "application/json",
      },
    });
  } catch {
    return { ok: false, reason: "api_error" };
  }

  if (res.status === 404) return { ok: false, reason: "not_found" };
  if (!res.ok) return { ok: false, reason: "api_error" };

  const payment = (await res.json()) as RazorpayPaymentResponse;
  if (payment.status !== "captured" && payment.status !== "authorized") {
    return { ok: false, reason: "not_paid" };
  }
  if (payment.currency !== "INR") {
    return { ok: false, reason: "invalid_amount" };
  }

  const planType = planFromAmountPaise(payment.amount);
  if (!planType || typeof payment.amount !== "number") {
    return { ok: false, reason: "invalid_amount" };
  }

  const createdSec = typeof payment.created_at === "number" ? payment.created_at : Math.floor(Date.now() / 1000);
  const unlockedAt = new Date(createdSec * 1000).toISOString();
  const expiresAt = computeProExpiry(planType, unlockedAt) ?? new Date(Date.now() + 30 * 86400_000).toISOString();
  const email = typeof payment.email === "string" && payment.email.trim() ? payment.email.trim().toLowerCase() : null;

  return {
    ok: true,
    record: {
      email,
      planType,
      paymentId: cleanId,
      amountPaise: payment.amount,
      unlockedAt,
      expiresAt,
      source: "razorpay_api",
    },
  };
}

type SubscriptionRow = {
  payment_id: string;
  user_id: string | null;
  email: string | null;
  plan_type: string;
  amount_paise: number;
  unlocked_at: string;
  expires_at: string;
  source: string;
};

function mapSubscriptionRow(row: SubscriptionRow): ServerSubscriptionRecord | null {
  if (row.plan_type !== "monthly" && row.plan_type !== "annual") return null;
  return {
    paymentId: row.payment_id,
    userId: row.user_id,
    email: row.email,
    planType: row.plan_type,
    amountPaise: row.amount_paise,
    unlockedAt: row.unlocked_at,
    expiresAt: row.expires_at,
    source: row.source === "razorpay_webhook" ? "razorpay_webhook" : "razorpay_api",
  };
}

export async function findSubscriptionByPaymentId(
  paymentId: string,
): Promise<ServerSubscriptionRecord | null> {
  if (!isSupabaseAdminConfigured()) return null;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          eq: (col: string, val: string) => {
            limit: (n: number) => Promise<{ data: SubscriptionRow[] | null; error: unknown }>;
          };
        };
      };
    };
    const { data, error } = await db
      .from("pro_subscriptions")
      .select("payment_id,user_id,email,plan_type,amount_paise,unlocked_at,expires_at,source")
      .eq("payment_id", paymentId.trim())
      .limit(1);
    if (error || !data?.[0]) return null;
    return mapSubscriptionRow(data[0]);
  } catch (err) {
    console.warn("[pro] Supabase payment lookup failed:", err);
    return null;
  }
}

// Note: uses an untyped table reference because `pro_subscriptions` is added via
// Supabase SQL editor (see DEPLOYMENT.md). Falls back cleanly if absent.
export async function saveSubscriptionToSupabase(record: ServerSubscriptionRecord): Promise<boolean> {
  if (!isSupabaseAdminConfigured()) return false;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        upsert: (
          values: Record<string, unknown>,
          opts?: { onConflict?: string },
        ) => Promise<{ error: unknown }>;
      };
    };
    const { error } = await db.from("pro_subscriptions").upsert(
      {
        payment_id: record.paymentId,
        user_id: record.userId,
        email: record.email,
        plan_type: record.planType,
        amount_paise: record.amountPaise,
        unlocked_at: record.unlockedAt,
        expires_at: record.expiresAt,
        source: record.source,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "payment_id" },
    );
    if (error) {
      console.warn("[pro] Could not persist subscription to pro_subscriptions:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[pro] Supabase subscription write failed:", err);
    return false;
  }
}

export async function loadActiveSubscriptionFromSupabase(
  userId: string,
  email: string | null,
): Promise<ServerSubscriptionRecord | null> {
  if (!isSupabaseAdminConfigured()) return null;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          eq: (col: string, val: string) => {
            order: (col: string, opts: { ascending: boolean }) => {
              limit: (n: number) => Promise<{ data: SubscriptionRow[] | null; error: unknown }>;
            };
          };
        };
      };
    };

    const byUser = await db
      .from("pro_subscriptions")
      .select("payment_id,user_id,email,plan_type,amount_paise,unlocked_at,expires_at,source")
      .eq("user_id", userId)
      .order("expires_at", { ascending: false })
      .limit(1);

    let row = byUser.error ? null : (byUser.data?.[0] ?? null);

    if (!row && email) {
      const byEmail = await db
        .from("pro_subscriptions")
        .select("payment_id,user_id,email,plan_type,amount_paise,unlocked_at,expires_at,source")
        .eq("email", email.trim().toLowerCase())
        .order("expires_at", { ascending: false })
        .limit(1);
      row = byEmail.error ? null : (byEmail.data?.[0] ?? null);
    }

    if (!row) return null;
    return mapSubscriptionRow(row);
  } catch (err) {
    console.warn("[pro] Supabase subscription lookup failed:", err);
    return null;
  }
}

export async function handleRazorpayWebhookRequest(request: Request): Promise<Response> {
  const secret = process.env["RAZORPAY_WEBHOOK_SECRET"];
  if (!secret) {
    return new Response(
      JSON.stringify({ ok: false, error: "Webhook secret not configured" }),
      { status: 503, headers: { "content-type": "application/json" } },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!verifyRazorpaySignature(rawBody, signature, secret)) {
    return new Response(
      JSON.stringify({ ok: false, error: "Invalid signature" }),
      { status: 401, headers: { "content-type": "application/json" } },
    );
  }

  let payload: RazorpayWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: "Invalid JSON" }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }

  const extracted = extractWebhookPayment(payload);
  if (!extracted) {
    return new Response(JSON.stringify({ ok: true, ignored: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }

  // Preserve an already-linked account ID if the webhook payload lacks notes.user_id
  const existing = await findSubscriptionByPaymentId(extracted.paymentId);
  await saveSubscriptionToSupabase({
    ...extracted,
    userId: extracted.userId ?? existing?.userId ?? null,
    email: extracted.email ?? existing?.email ?? null,
    source: "razorpay_webhook",
  });

  return new Response(JSON.stringify({ ok: true, planType: extracted.planType }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}
