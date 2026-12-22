import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import type { ProPlanType, PurchaseKind } from "./plans";
import { normalizeIndianMobile } from "./pro";

const mobileSchema = z
  .string()
  .trim()
  .transform((val) => normalizeIndianMobile(val) ?? "")
  .refine((val) => /^[6-9]\d{9}$/.test(val), "कृपया योग्य 10-अंकी मोबाईल नंबर टाका.");

const deviceIdSchema = z.string().trim().min(8).max(128);

const mobileCheckSchema = z.object({
  mobileNumber: mobileSchema,
  deviceId: deviceIdSchema,
});

const mobileBackupSaveSchema = z.object({
  mobileNumber: mobileSchema,
  deviceId: deviceIdSchema,
  payload: z.record(z.string(), z.unknown()),
});

const verifyPaymentSchema = z.object({
  paymentId: z
    .string()
    .trim()
    .regex(/^pay_[A-Za-z0-9]{6,32}$/, "कृपया योग्य Razorpay Payment ID टाका (उदा. pay_...)"),
  mobileNumber: mobileSchema.optional(),
  deviceId: deviceIdSchema.optional(),
});

export type VerifyPaymentResult =
  | {
      ok: true;
      planType: PurchaseKind;
      unlockedAt: string;
      expiresAt: string;
      mobileNumber: string | null;
      hasEbook: boolean;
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

export type MobileProCheckResult = {
  configured: boolean;
  schemaReady: boolean;
  status: "active" | "device_mismatch" | "ebook_only" | "expired" | "not_found";
  hasEbook: boolean;
  subscription: {
    planType: ProPlanType;
    unlockedAt: string;
    expiresAt: string;
    mobileNumber: string;
  } | null;
};

export type RestorePurchaseResult =
  | {
      ok: true;
      planType: PurchaseKind;
      unlockedAt: string;
      expiresAt: string;
      mobileNumber: string;
      hasEbook: boolean;
      switchedDevice: boolean;
      switchesRemaining: number;
    }
  | {
      ok: false;
      reason: "not_configured" | "schema_missing" | "not_found" | "expired" | "daily_limit_reached";
      switchesRemaining?: number;
    };

export type SaveMobileBackupResult =
  | { ok: true; updatedAt: string }
  | {
      ok: false;
      reason:
        | "not_configured"
        | "schema_missing"
        | "not_found"
        | "device_locked"
        | "too_large"
        | "db_error";
    };

export type LoadMobileBackupResult =
  | { ok: true; payload: unknown | null; updatedAt: string | null }
  | {
      ok: false;
      reason: "not_configured" | "schema_missing" | "not_found" | "device_locked" | "db_error";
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

/**
 * Passive auto-unlock & single-device lock check.
 * Never steals a subscription already bound to a different device.
 */
export const checkMobileProStatusFn = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => mobileCheckSchema.parse(raw))
  .handler(async ({ data }): Promise<MobileProCheckResult> => {
    const {
      isSupabaseAdminConfigured,
      loadSubscriptionsByMobile,
      resolveBestMobileAccess,
      updateDeviceIdForPayments,
    } = await import("./pro.server");

    if (!isSupabaseAdminConfigured()) {
      return {
        configured: false,
        schemaReady: true,
        status: "not_found",
        hasEbook: false,
        subscription: null,
      };
    }

    const { schemaReady, records } = await loadSubscriptionsByMobile(data.mobileNumber);
    if (!schemaReady) {
      return {
        configured: true,
        schemaReady: false,
        status: "not_found",
        hasEbook: false,
        subscription: null,
      };
    }

    const { activePro, activeProRows, expiredPro, ebookRow, hasEbook } =
      resolveBestMobileAccess(records);

    if (activePro) {
      // Auto-bind device on first activation after Razorpay webhook creates the row.
      if (!activePro.deviceId) {
        await updateDeviceIdForPayments(
          activeProRows.map((r) => r.paymentId),
          data.deviceId,
        );
      } else if (activePro.deviceId !== data.deviceId) {
        return {
          configured: true,
          schemaReady: true,
          status: "device_mismatch",
          hasEbook: false,
          subscription: null,
        };
      }

      return {
        configured: true,
        schemaReady: true,
        status: "active",
        hasEbook,
        subscription: {
          planType: activePro.planType as ProPlanType,
          unlockedAt: activePro.unlockedAt,
          expiresAt: activePro.expiresAt,
          mobileNumber: data.mobileNumber,
        },
      };
    }

    if (ebookRow) {
      return {
        configured: true,
        schemaReady: true,
        status: "ebook_only",
        hasEbook: true,
        subscription: null,
      };
    }

    if (expiredPro) {
      return {
        configured: true,
        schemaReady: true,
        status: "expired",
        hasEbook: false,
        subscription: {
          planType: expiredPro.planType as ProPlanType,
          unlockedAt: expiredPro.unlockedAt,
          expiresAt: expiredPro.expiresAt,
          mobileNumber: data.mobileNumber,
        },
      };
    }

    return {
      configured: true,
      schemaReady: true,
      status: "not_found",
      hasEbook: false,
      subscription: null,
    };
  });

/**
 * Explicit user-initiated Restore Purchase.
 * Transfers active single-device lock to the requesting device (max 2 switches per day).
 */
export const restorePurchaseByMobileFn = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => mobileCheckSchema.parse(raw))
  .handler(async ({ data }): Promise<RestorePurchaseResult> => {
    const {
      evaluateDeviceSwitch,
      isSupabaseAdminConfigured,
      loadSubscriptionsByMobile,
      resolveBestMobileAccess,
      updateDeviceIdForPayments,
    } = await import("./pro.server");

    if (!isSupabaseAdminConfigured()) {
      return { ok: false, reason: "not_configured" };
    }

    const { schemaReady, records } = await loadSubscriptionsByMobile(data.mobileNumber);
    if (!schemaReady) {
      return { ok: false, reason: "schema_missing" };
    }

    const { activePro, activeProRows, expiredPro, ebookRow, hasEbook } =
      resolveBestMobileAccess(records);

    if (activePro) {
      const switchCheck = evaluateDeviceSwitch(
        activePro.deviceId,
        activePro.deviceSwitchDate,
        activePro.deviceSwitchCount,
        data.deviceId,
      );
      if (!switchCheck.allowed) {
        return {
          ok: false,
          reason: "daily_limit_reached",
          switchesRemaining: 0,
        };
      }
      await updateDeviceIdForPayments(
        activeProRows.map((r) => r.paymentId),
        data.deviceId,
        switchCheck.isSwitch
          ? { date: switchCheck.nextDate, count: switchCheck.nextCount }
          : undefined,
      );
      return {
        ok: true,
        planType: activePro.planType as ProPlanType,
        unlockedAt: activePro.unlockedAt,
        expiresAt: activePro.expiresAt,
        mobileNumber: data.mobileNumber,
        hasEbook,
        switchedDevice: switchCheck.isSwitch,
        switchesRemaining: switchCheck.switchesRemaining,
      };
    }

    if (ebookRow) {
      const switchCheck = evaluateDeviceSwitch(
        ebookRow.deviceId,
        ebookRow.deviceSwitchDate,
        ebookRow.deviceSwitchCount,
        data.deviceId,
      );
      if (!switchCheck.allowed) {
        return {
          ok: false,
          reason: "daily_limit_reached",
          switchesRemaining: 0,
        };
      }
      await updateDeviceIdForPayments(
        [ebookRow.paymentId],
        data.deviceId,
        switchCheck.isSwitch
          ? { date: switchCheck.nextDate, count: switchCheck.nextCount }
          : undefined,
      );
      return {
        ok: true,
        planType: "ebook",
        unlockedAt: ebookRow.unlockedAt,
        expiresAt: ebookRow.expiresAt,
        mobileNumber: data.mobileNumber,
        hasEbook: true,
        switchedDevice: switchCheck.isSwitch,
        switchesRemaining: switchCheck.switchesRemaining,
      };
    }

    if (expiredPro) {
      return { ok: false, reason: "expired" };
    }

    return { ok: false, reason: "not_found" };
  });

/**
 * Automatic cloud backup save scoped to an active, device-locked mobile number.
 */
export const saveMobileBackupFn = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => mobileBackupSaveSchema.parse(raw))
  .handler(async ({ data }): Promise<SaveMobileBackupResult> => {
    const { saveCustomerBackupToSupabase, verifyAuthorizedMobileDevice } = await import(
      "./pro.server"
    );
    const auth = await verifyAuthorizedMobileDevice(data.mobileNumber, data.deviceId);
    if (!auth.ok) {
      return auth;
    }
    return saveCustomerBackupToSupabase(data.mobileNumber, data.deviceId, data.payload);
  });

/**
 * Automatic cloud backup restore scoped to an active, device-locked mobile number.
 */
export const loadMobileBackupFn = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => mobileCheckSchema.parse(raw))
  .handler(async ({ data }): Promise<LoadMobileBackupResult> => {
    const { loadCustomerBackupFromSupabase, verifyAuthorizedMobileDevice } = await import(
      "./pro.server"
    );
    const auth = await verifyAuthorizedMobileDevice(data.mobileNumber, data.deviceId);
    if (!auth.ok) {
      return auth;
    }
    return loadCustomerBackupFromSupabase(data.mobileNumber);
  });

/**
 * Optional fallback verification using Razorpay Payment ID.
 * No email/password login required for customers; enforces mobile & device binding.
 */
export const verifyRazorpayPaymentFn = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => verifyPaymentSchema.parse(raw))
  .handler(async ({ data }): Promise<VerifyPaymentResult> => {
    const {
      fetchAndVerifyRazorpayPayment,
      findSubscriptionByPaymentId,
      isPaymentOwnedByAnotherMobile,
      isPaymentOwnedByAnotherUser,
      isRazorpayVerificationConfigured,
      saveSubscriptionToSupabase,
    } = await import("./pro.server");

    if (!isRazorpayVerificationConfigured()) {
      return { ok: false, reason: "not_configured" };
    }

    const user = await resolveAuthenticatedUser();
    const existing = await findSubscriptionByPaymentId(data.paymentId);
    if (existing?.userId && user && isPaymentOwnedByAnotherUser(existing.userId, user.userId)) {
      return { ok: false, reason: "already_claimed" };
    }

    const verified = await fetchAndVerifyRazorpayPayment(data.paymentId);
    if (!verified.ok) {
      return verified;
    }

    const resolvedMobile =
      verified.record.mobileNumber ?? data.mobileNumber ?? existing?.mobileNumber ?? null;

    if (
      existing?.mobileNumber &&
      data.mobileNumber &&
      isPaymentOwnedByAnotherMobile(existing.mobileNumber, data.mobileNumber)
    ) {
      return { ok: false, reason: "already_claimed" };
    }

    const nextDeviceId = data.deviceId ?? existing?.deviceId ?? null;
    const savedToCloud = await saveSubscriptionToSupabase({
      ...verified.record,
      userId: user?.userId ?? existing?.userId ?? null,
      email: verified.record.email ?? user?.email ?? existing?.email ?? null,
      mobileNumber: resolvedMobile,
      deviceId: nextDeviceId,
    });

    return {
      ok: true,
      planType: verified.record.planType,
      unlockedAt: verified.record.unlockedAt,
      expiresAt: verified.record.expiresAt,
      mobileNumber: resolvedMobile,
      hasEbook:
        verified.record.planType === "annual" || verified.record.planType === "ebook",
      savedToCloud,
    };
  });

/** Legacy admin/authenticated sync lookup kept for owner/account sessions. */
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
    if (!sub || (sub.planType !== "monthly" && sub.planType !== "annual")) {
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
