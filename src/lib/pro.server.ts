import { createHmac, timingSafeEqual } from "node:crypto";
import { isEbookAdminLinkConfigured } from "./ebook.server";
import { PURCHASES, type PurchaseKind } from "./plans";
import { computeProExpiry, normalizeIndianMobile } from "./pro";

const PAYMENT_ID_RE = /^pay_[A-Za-z0-9]{6,32}$/;
const EBOOK_TEXT_RE = /e[-\s]?book|ई[-\s]?बुक|पुस्तक/i;
const EBOOK_EXPIRY_MS = 10 * 365 * 24 * 60 * 60 * 1000;
export const MAX_DAILY_DEVICE_SWITCHES = 2;
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
const SUBSCRIPTION_COLS =
  "payment_id,user_id,email,mobile_number,device_id,device_switch_date,device_switch_count,plan_type,amount_paise,unlocked_at,expires_at,source";

export type SubscriptionPlanType = PurchaseKind;

export type ServerSubscriptionRecord = {
  userId: string | null;
  email: string | null;
  mobileNumber: string | null;
  deviceId: string | null;
  deviceSwitchDate?: string | null;
  deviceSwitchCount?: number;
  planType: SubscriptionPlanType;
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
    ebookAdminLink: isEbookAdminLinkConfigured(),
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

export function isPaymentOwnedByAnotherMobile(
  existingMobile: string | null | undefined,
  requestingMobile: string | null | undefined,
): boolean {
  if (!existingMobile) return false;
  if (!requestingMobile) return false;
  return existingMobile !== requestingMobile;
}

export function getIstDateKey(nowMs = Date.now()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(nowMs));
}

export function evaluateDeviceSwitch(
  currentDeviceId: string | null | undefined,
  currentSwitchDate: string | null | undefined,
  currentSwitchCount: number | null | undefined,
  newDeviceId: string,
  nowMs = Date.now(),
): {
  allowed: boolean;
  isSwitch: boolean;
  nextDate: string;
  nextCount: number;
  switchesRemaining: number;
} {
  const today = getIstDateKey(nowMs);
  const usedToday =
    currentSwitchDate === today && typeof currentSwitchCount === "number" && currentSwitchCount > 0
      ? currentSwitchCount
      : 0;

  // Same device or first activation never consumes a switch slot.
  if (!currentDeviceId || currentDeviceId === newDeviceId) {
    return {
      allowed: true,
      isSwitch: false,
      nextDate: currentSwitchDate === today ? today : (currentSwitchDate ?? today),
      nextCount: usedToday,
      switchesRemaining: Math.max(0, MAX_DAILY_DEVICE_SWITCHES - usedToday),
    };
  }

  if (usedToday >= MAX_DAILY_DEVICE_SWITCHES) {
    return {
      allowed: false,
      isSwitch: true,
      nextDate: today,
      nextCount: usedToday,
      switchesRemaining: 0,
    };
  }

  const nextCount = usedToday + 1;
  return {
    allowed: true,
    isSwitch: true,
    nextDate: today,
    nextCount,
    switchesRemaining: Math.max(0, MAX_DAILY_DEVICE_SWITCHES - nextCount),
  };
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

export function planFromAmountPaise(amountPaise: unknown): "monthly" | "annual" | null {
  if (amountPaise === PURCHASES.yearly.amountPaise) return "annual";
  if (amountPaise === PURCHASES.monthly.amountPaise) return "monthly";
  return null;
}

function collectNoteStrings(
  notes: Record<string, unknown> | null | undefined,
  keys: string[],
): string[] {
  if (!notes) return [];
  const out: string[] = [];
  for (const key of keys) {
    const val = notes[key];
    if (typeof val === "string" && val.trim()) {
      out.push(val.trim());
    }
  }
  return out;
}

export function classifyRazorpayPlan(
  amountPaise: unknown,
  description?: unknown,
  notes?: Record<string, unknown> | null,
  linkDescription?: unknown,
  linkNotes?: Record<string, unknown> | null,
): SubscriptionPlanType | null {
  if (amountPaise === PURCHASES.yearly.amountPaise) return "annual";
  if (amountPaise !== PURCHASES.monthly.amountPaise) return null;

  const explicitPlan = [
    ...collectNoteStrings(notes, ["plan_type", "plan", "product"]),
    ...collectNoteStrings(linkNotes, ["plan_type", "plan", "product"]),
  ].map((s) => s.toLowerCase());

  if (explicitPlan.some((s) => EBOOK_TEXT_RE.test(s))) {
    return "ebook";
  }

  const descText = [description, linkDescription]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .join(" ");

  if (descText && EBOOK_TEXT_RE.test(descText)) {
    return "ebook";
  }

  return "monthly";
}

function computeRecordExpiry(planType: SubscriptionPlanType, unlockedAtIso: string): string {
  if (planType === "ebook") {
    const startMs = Date.parse(unlockedAtIso);
    const baseMs = Number.isFinite(startMs) ? startMs : Date.now();
    return new Date(baseMs + EBOOK_EXPIRY_MS).toISOString();
  }
  return (
    computeProExpiry(planType, unlockedAtIso) ??
    new Date(Date.now() + 30 * 86400_000).toISOString()
  );
}

function sanitizeDeviceId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.length < 8 || trimmed.length > 128) return null;
  return trimmed;
}

type RazorpayPaymentResponse = {
  id?: unknown;
  status?: unknown;
  amount?: unknown;
  currency?: unknown;
  email?: unknown;
  contact?: unknown;
  description?: unknown;
  created_at?: unknown;
  notes?: Record<string, unknown> | null;
};

type RazorpayWebhookPayload = {
  event?: unknown;
  payload?: {
    payment?: { entity?: RazorpayPaymentResponse };
    payment_link?: {
      entity?: {
        description?: unknown;
        customer?: { email?: unknown; contact?: unknown } | null;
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

  const planType = classifyRazorpayPlan(
    entity.amount,
    entity.description,
    entity.notes,
    linkEntity?.description,
    linkEntity?.notes,
  );
  if (!planType || typeof entity.amount !== "number") {
    return null;
  }

  const createdSec =
    typeof entity.created_at === "number" ? entity.created_at : Math.floor(Date.now() / 1000);
  const unlockedAt = new Date(createdSec * 1000).toISOString();
  const expiresAt = computeRecordExpiry(planType, unlockedAt);

  const rawEmail =
    typeof entity.email === "string" && entity.email.trim()
      ? entity.email
      : typeof linkEntity?.customer?.email === "string" && linkEntity.customer.email.trim()
        ? linkEntity.customer.email
        : null;
  const email = rawEmail ? rawEmail.trim().toLowerCase() : null;

  const contactCandidates = [
    entity.contact,
    linkEntity?.customer?.contact,
    ...collectNoteStrings(entity.notes, ["mobile_number", "phone", "contact", "mobile"]),
    ...collectNoteStrings(linkEntity?.notes, ["mobile_number", "phone", "contact", "mobile"]),
  ];
  let mobileNumber: string | null = null;
  for (const candidate of contactCandidates) {
    const normalized = normalizeIndianMobile(typeof candidate === "string" ? candidate : null);
    if (normalized) {
      mobileNumber = normalized;
      break;
    }
  }

  const rawUserNote =
    entity.notes && typeof entity.notes["user_id"] === "string"
      ? entity.notes["user_id"]
      : linkEntity?.notes && typeof linkEntity.notes["user_id"] === "string"
        ? linkEntity.notes["user_id"]
        : null;
  const userId = rawUserNote && rawUserNote.trim() ? rawUserNote.trim() : null;

  const deviceId =
    sanitizeDeviceId(entity.notes?.["device_id"]) ??
    sanitizeDeviceId(linkEntity?.notes?.["device_id"]);

  return {
    paymentId,
    userId,
    email,
    mobileNumber,
    deviceId,
    planType,
    amountPaise: entity.amount,
    unlockedAt,
    expiresAt,
  };
}

export async function fetchAndVerifyRazorpayPayment(paymentId: string): Promise<
  | { ok: true; record: Omit<ServerSubscriptionRecord, "userId" | "deviceId"> }
  | {
      ok: false;
      reason:
        | "invalid_id"
        | "not_configured"
        | "not_found"
        | "not_paid"
        | "invalid_amount"
        | "api_error";
    }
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

  const planType = classifyRazorpayPlan(payment.amount, payment.description, payment.notes);
  if (!planType || typeof payment.amount !== "number") {
    return { ok: false, reason: "invalid_amount" };
  }

  const createdSec =
    typeof payment.created_at === "number" ? payment.created_at : Math.floor(Date.now() / 1000);
  const unlockedAt = new Date(createdSec * 1000).toISOString();
  const expiresAt = computeRecordExpiry(planType, unlockedAt);
  const email =
    typeof payment.email === "string" && payment.email.trim()
      ? payment.email.trim().toLowerCase()
      : null;

  const contactCandidates = [
    payment.contact,
    ...collectNoteStrings(payment.notes, ["mobile_number", "phone", "contact", "mobile"]),
  ];
  let mobileNumber: string | null = null;
  for (const candidate of contactCandidates) {
    const normalized = normalizeIndianMobile(typeof candidate === "string" ? candidate : null);
    if (normalized) {
      mobileNumber = normalized;
      break;
    }
  }

  return {
    ok: true,
    record: {
      email,
      mobileNumber,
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
  mobile_number?: string | null;
  device_id?: string | null;
  device_switch_date?: string | null;
  device_switch_count?: number | null;
  plan_type: string;
  amount_paise: number;
  unlocked_at: string;
  expires_at: string;
  source: string;
};

function mapSubscriptionRow(row: SubscriptionRow): ServerSubscriptionRecord | null {
  if (row.plan_type !== "monthly" && row.plan_type !== "annual" && row.plan_type !== "ebook") {
    return null;
  }
  return {
    paymentId: row.payment_id,
    userId: row.user_id,
    email: row.email,
    mobileNumber: normalizeIndianMobile(row.mobile_number ?? null),
    deviceId: sanitizeDeviceId(row.device_id ?? null),
    deviceSwitchDate: typeof row.device_switch_date === "string" ? row.device_switch_date : null,
    deviceSwitchCount:
      typeof row.device_switch_count === "number" && Number.isFinite(row.device_switch_count)
        ? row.device_switch_count
        : 0,
    planType: row.plan_type,
    amountPaise: row.amount_paise,
    unlockedAt: row.unlocked_at,
    expiresAt: row.expires_at,
    source: row.source === "razorpay_webhook" ? "razorpay_webhook" : "razorpay_api",
  };
}

export function resolveBestMobileAccess(records: ServerSubscriptionRecord[], nowMs = Date.now()) {
  const activeProRows = records.filter(
    (r) =>
      (r.planType === "monthly" || r.planType === "annual") &&
      Date.parse(r.expiresAt) > nowMs,
  );
  activeProRows.sort((a, b) => {
    if (a.planType !== b.planType) {
      return a.planType === "annual" ? -1 : 1;
    }
    return Date.parse(b.expiresAt) - Date.parse(a.expiresAt);
  });

  const expiredPro =
    records
      .filter(
        (r) =>
          (r.planType === "monthly" || r.planType === "annual") &&
          Date.parse(r.expiresAt) <= nowMs,
      )
      .sort((a, b) => Date.parse(b.expiresAt) - Date.parse(a.expiresAt))[0] ?? null;

  const ebookRow = records.find((r) => r.planType === "ebook") ?? null;
  const activePro = activeProRows[0] ?? null;
  const hasEbook = Boolean(ebookRow) || activeProRows.some((r) => r.planType === "annual");

  return {
    activePro,
    activeProRows,
    expiredPro,
    ebookRow,
    hasEbook,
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
      .select(SUBSCRIPTION_COLS)
      .eq("payment_id", paymentId.trim())
      .limit(1);
    if (error || !data?.[0]) return null;
    return mapSubscriptionRow(data[0]);
  } catch (err) {
    console.warn("[pro] Supabase payment lookup failed:", err);
    return null;
  }
}

export async function loadSubscriptionsByMobile(
  mobileNumber: string,
): Promise<{ schemaReady: boolean; records: ServerSubscriptionRecord[] }> {
  const clean = normalizeIndianMobile(mobileNumber);
  if (!clean || !isSupabaseAdminConfigured()) {
    return { schemaReady: true, records: [] };
  }
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          eq: (col: string, val: string) => {
            order: (col: string, opts: { ascending: boolean }) => {
              limit: (n: number) => Promise<{
                data: SubscriptionRow[] | null;
                error: { message?: string; code?: string } | null;
              }>;
            };
          };
        };
      };
    };
    const { data, error } = await db
      .from("pro_subscriptions")
      .select(SUBSCRIPTION_COLS)
      .eq("mobile_number", clean)
      .order("expires_at", { ascending: false })
      .limit(10);

    if (error) {
      const msg = error.message ?? "";
      const missingCol =
        error.code === "42703" || msg.includes("mobile_number") || msg.includes("device_id");
      if (missingCol) {
        console.warn("[pro] pro_subscriptions is missing mobile_number/device_id columns:", msg);
        return { schemaReady: false, records: [] };
      }
      console.warn("[pro] Supabase mobile lookup failed:", error);
      return { schemaReady: true, records: [] };
    }

    const mapped = (data ?? [])
      .map(mapSubscriptionRow)
      .filter((r): r is ServerSubscriptionRecord => r !== null);
    return { schemaReady: true, records: mapped };
  } catch (err) {
    console.warn("[pro] Supabase mobile lookup exception:", err);
    return { schemaReady: true, records: [] };
  }
}

export async function updateDeviceIdForPayments(
  paymentIds: string[],
  deviceId: string,
  switchMeta?: { date: string; count: number },
): Promise<boolean> {
  const cleanDevice = sanitizeDeviceId(deviceId);
  if (!cleanDevice || paymentIds.length === 0 || !isSupabaseAdminConfigured()) return false;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        update: (values: Record<string, unknown>) => {
          in: (col: string, vals: string[]) => Promise<{
            error: { message?: string; code?: string } | null;
          }>;
        };
      };
    };
    const patch: Record<string, unknown> = {
      device_id: cleanDevice,
      updated_at: new Date().toISOString(),
    };
    if (switchMeta) {
      patch["device_switch_date"] = switchMeta.date;
      patch["device_switch_count"] = switchMeta.count;
    }
    const { error } = await db
      .from("pro_subscriptions")
      .update(patch)
      .in("payment_id", paymentIds);
    if (error) {
      console.warn("[pro] Could not update device_id on pro_subscriptions:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[pro] Supabase device_id update failed:", err);
    return false;
  }
}

export async function verifyAuthorizedMobileDevice(
  mobileNumber: string,
  deviceId: string,
): Promise<{ ok: true } | { ok: false; reason: "not_configured" | "schema_missing" | "not_found" | "device_locked" }> {
  const cleanMobile = normalizeIndianMobile(mobileNumber);
  const cleanDevice = sanitizeDeviceId(deviceId);
  if (!cleanMobile || !cleanDevice) {
    return { ok: false, reason: "not_found" };
  }
  if (!isSupabaseAdminConfigured()) {
    return { ok: false, reason: "not_configured" };
  }

  const { schemaReady, records } = await loadSubscriptionsByMobile(cleanMobile);
  if (!schemaReady) {
    return { ok: false, reason: "schema_missing" };
  }
  const { activePro } = resolveBestMobileAccess(records);
  if (!activePro) {
    return { ok: false, reason: "not_found" };
  }
  if (activePro.deviceId && activePro.deviceId !== cleanDevice) {
    return { ok: false, reason: "device_locked" };
  }
  return { ok: true };
}

export async function saveCustomerBackupToSupabase(
  mobileNumber: string,
  deviceId: string,
  payload: unknown,
): Promise<
  | { ok: true; updatedAt: string }
  | { ok: false; reason: "not_configured" | "schema_missing" | "too_large" | "db_error" }
> {
  if (!isSupabaseAdminConfigured()) {
    return { ok: false, reason: "not_configured" };
  }
  const cleanMobile = normalizeIndianMobile(mobileNumber);
  const cleanDevice = sanitizeDeviceId(deviceId);
  if (!cleanMobile || !cleanDevice) {
    return { ok: false, reason: "db_error" };
  }

  let serialized: string;
  try {
    serialized = JSON.stringify(payload);
  } catch {
    return { ok: false, reason: "db_error" };
  }
  if (Buffer.byteLength(serialized, "utf8") > MAX_BACKUP_BYTES) {
    return { ok: false, reason: "too_large" };
  }

  const updatedAt = new Date().toISOString();
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        upsert: (
          values: Record<string, unknown>,
          opts?: { onConflict?: string },
        ) => Promise<{ error: { message?: string; code?: string } | null }>;
      };
    };
    const { error } = await db.from("customer_backups").upsert(
      {
        mobile_number: cleanMobile,
        device_id: cleanDevice,
        payload: JSON.parse(serialized),
        updated_at: updatedAt,
      },
      { onConflict: "mobile_number" },
    );
    if (error) {
      const msg = error.message ?? "";
      if (error.code === "42P01" || msg.includes("customer_backups")) {
        console.warn("[backup] customer_backups table missing:", msg);
        return { ok: false, reason: "schema_missing" };
      }
      console.warn("[backup] Could not save customer backup:", error);
      return { ok: false, reason: "db_error" };
    }
    return { ok: true, updatedAt };
  } catch (err) {
    console.warn("[backup] Supabase backup write failed:", err);
    return { ok: false, reason: "db_error" };
  }
}

export async function loadCustomerBackupFromSupabase(mobileNumber: string): Promise<
  | { ok: true; payload: unknown | null; updatedAt: string | null }
  | { ok: false; reason: "not_configured" | "schema_missing" | "db_error" }
> {
  if (!isSupabaseAdminConfigured()) {
    return { ok: false, reason: "not_configured" };
  }
  const cleanMobile = normalizeIndianMobile(mobileNumber);
  if (!cleanMobile) {
    return { ok: true, payload: null, updatedAt: null };
  }
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          eq: (col: string, val: string) => {
            limit: (n: number) => Promise<{
              data: { payload: unknown; updated_at: string }[] | null;
              error: { message?: string; code?: string } | null;
            }>;
          };
        };
      };
    };
    const { data, error } = await db
      .from("customer_backups")
      .select("payload,updated_at")
      .eq("mobile_number", cleanMobile)
      .limit(1);
    if (error) {
      const msg = error.message ?? "";
      if (error.code === "42P01" || msg.includes("customer_backups")) {
        console.warn("[backup] customer_backups table missing:", msg);
        return { ok: false, reason: "schema_missing" };
      }
      console.warn("[backup] Could not load customer backup:", error);
      return { ok: false, reason: "db_error" };
    }
    const row = data?.[0];
    if (!row) {
      return { ok: true, payload: null, updatedAt: null };
    }
    return { ok: true, payload: row.payload, updatedAt: row.updated_at };
  } catch (err) {
    console.warn("[backup] Supabase backup read failed:", err);
    return { ok: false, reason: "db_error" };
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
    const rowPayload: Record<string, unknown> = {
      payment_id: record.paymentId,
      user_id: record.userId,
      email: record.email,
      mobile_number: record.mobileNumber,
      device_id: record.deviceId,
      plan_type: record.planType,
      amount_paise: record.amountPaise,
      unlocked_at: record.unlockedAt,
      expires_at: record.expiresAt,
      source: record.source,
      updated_at: new Date().toISOString(),
    };
    if (record.deviceSwitchDate !== undefined) {
      rowPayload["device_switch_date"] = record.deviceSwitchDate;
    }
    if (record.deviceSwitchCount !== undefined) {
      rowPayload["device_switch_count"] = record.deviceSwitchCount;
    }
    const { error } = await db.from("pro_subscriptions").upsert(rowPayload, {
      onConflict: "payment_id",
    });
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
            in: (col: string, vals: string[]) => {
              order: (col: string, opts: { ascending: boolean }) => {
                limit: (n: number) => Promise<{ data: SubscriptionRow[] | null; error: unknown }>;
              };
            };
          };
        };
      };
    };

    const byUser = await db
      .from("pro_subscriptions")
      .select(SUBSCRIPTION_COLS)
      .eq("user_id", userId)
      .in("plan_type", ["monthly", "annual"])
      .order("expires_at", { ascending: false })
      .limit(1);

    let row = byUser.error ? null : (byUser.data?.[0] ?? null);

    if (!row && email) {
      const byEmail = await db
        .from("pro_subscriptions")
        .select(SUBSCRIPTION_COLS)
        .eq("email", email.trim().toLowerCase())
        .in("plan_type", ["monthly", "annual"])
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

  // Preserve existing account, mobile, bound device_id, and switch counters if the webhook fires again.
  const existing = await findSubscriptionByPaymentId(extracted.paymentId);
  await saveSubscriptionToSupabase({
    ...extracted,
    userId: extracted.userId ?? existing?.userId ?? null,
    email: extracted.email ?? existing?.email ?? null,
    mobileNumber: extracted.mobileNumber ?? existing?.mobileNumber ?? null,
    deviceId: existing?.deviceId ?? extracted.deviceId ?? null,
    deviceSwitchDate: existing?.deviceSwitchDate ?? null,
    deviceSwitchCount: existing?.deviceSwitchCount ?? 0,
    source: "razorpay_webhook",
  });

  return new Response(JSON.stringify({ ok: true, planType: extracted.planType }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}
