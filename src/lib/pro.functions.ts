import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import type { ProPlanType } from "./plans";

const verifyPaymentSchema = z.object({
  paymentId: z
    .string()
    .trim()
    .regex(/^pay_[A-Za-z0-9]{6,32}$/, "कृपया योग्य Razorpay Payment ID टाका (उदा. pay_...)"),
});

export type VerifyPaymentResult =
  | {
      ok: true;
      planType: ProPlanType;
      unlockedAt: string;
      expiresAt: string;
      savedToCloud: boolean;
    }
  | {
      ok: false;
      reason:
        | "invalid_id"
        | "not_configured"
        | "not_found"
        | "not_paid"
        | "invalid_amount"
        | "api_error"
        | "unauthorized"
        | "already_claimed";
    };

export const getProVerificationStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { isRazorpayVerificationConfigured, isRazorpayWebhookConfigured, isSupabaseAdminConfigured } =
    await import("./pro.server");
  return {
    paymentVerificationEnabled: isRazorpayVerificationConfigured(),
    webhookEnabled: isRazorpayWebhookConfigured(),
    cloudPersistenceEnabled: isSupabaseAdminConfigured(),
  };
});

async function resolveAuthenticatedUser(): Promise<{ userId: string; email: string | null } | null> {
  const SUPABASE_URL = process.env["SUPABASE_URL"];
  const SUPABASE_PUBLISHABLE_KEY = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) return null;

  const request = getRequest();
  const authHeader = request?.headers?.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token.split(".").length !== 3) return null;

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  return { userId: data.user.id, email: data.user.email ?? null };
}

export const verifyRazorpayPaymentFn = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => verifyPaymentSchema.parse(raw))
  .handler(async ({ data }): Promise<VerifyPaymentResult> => {
    const {
      fetchAndVerifyRazorpayPayment,
      findSubscriptionByPaymentId,
      isPaymentOwnedByAnotherUser,
      isRazorpayVerificationConfigured,
      isSupabaseAdminConfigured,
      saveSubscriptionToSupabase,
    } = await import("./pro.server");

    if (!isRazorpayVerificationConfigured()) {
      return { ok: false, reason: "not_configured" };
    }

    const user = await resolveAuthenticatedUser();
    if (isSupabaseAdminConfigured() && !user) {
      return { ok: false, reason: "unauthorized" };
    }

    const existing = await findSubscriptionByPaymentId(data.paymentId);
    if (isPaymentOwnedByAnotherUser(existing?.userId, user?.userId)) {
      return { ok: false, reason: "already_claimed" };
    }

    const verified = await fetchAndVerifyRazorpayPayment(data.paymentId);
    if (!verified.ok) {
      return verified;
    }

    const savedToCloud = await saveSubscriptionToSupabase({
      ...verified.record,
      userId: user?.userId ?? existing?.userId ?? null,
      email: verified.record.email ?? user?.email ?? existing?.email ?? null,
    });

    return {
      ok: true,
      planType: verified.record.planType,
      unlockedAt: verified.record.unlockedAt,
      expiresAt: verified.record.expiresAt,
      savedToCloud,
    };
  });

export const fetchVerifiedProStatusFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{
    configured: boolean;
    subscription: {
      planType: ProPlanType;
      unlockedAt: string;
      expiresAt: string;
    } | null;
  }> => {
    const { isSupabaseAdminConfigured, loadActiveSubscriptionFromSupabase } = await import("./pro.server");
    if (!isSupabaseAdminConfigured()) {
      return { configured: false, subscription: null };
    }
    const user = await resolveAuthenticatedUser();
    if (!user) {
      return { configured: true, subscription: null };
    }
    const sub = await loadActiveSubscriptionFromSupabase(user.userId, user.email);
    if (!sub) {
      return { configured: true, subscription: null };
    }
    return {
      configured: true,
      subscription: {
        planType: sub.planType,
        unlockedAt: sub.unlockedAt,
        expiresAt: sub.expiresAt,
      },
    };
  },
);
