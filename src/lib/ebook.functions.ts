import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PURCHASES } from "./plans";
import { normalizeIndianMobile } from "./pro";

const createAdminLinkInputSchema = z
  .object({
    name: z.string().trim().min(1).max(60).optional(),
  })
  .optional();

const createCustomerLinkInputSchema = z.object({
  mobileNumber: z
    .string()
    .trim()
    .transform((val) => normalizeIndianMobile(val) ?? "")
    .refine((val) => /^[6-9]\d{9}$/.test(val), "कृपया योग्य 10-अंकी मोबाईल नंबर टाका."),
  deviceId: z.string().trim().min(8).max(128),
});

export type CreateEbookAdminLinkClientResult =
  | {
      ok: true;
      url: string;
      expiresAt: string | null;
    }
  | {
      ok: false;
      reason:
        | "unauthorized"
        | "not_configured"
        | "invalid_config"
        | "upstream_unauthorized"
        | "upstream_rate_limited"
        | "upstream_error"
        | "invalid_response"
        | "network_error";
    };

export type CreateEbookCustomerLinkClientResult =
  | {
      ok: true;
      mode: "token" | "fallback";
      url: string;
      expiresAt: string | null;
    }
  | {
      ok: false;
      reason:
        | "unauthorized"
        | "device_locked"
        | "schema_missing"
        | "not_configured"
        | "invalid_config"
        | "upstream_unauthorized"
        | "upstream_rate_limited"
        | "upstream_error"
        | "invalid_response"
        | "network_error";
    };

/**
 * Generates a short-lived signed auto-unlock URL for the GavranFarm E-Book.
 * Requires a verified Supabase session AND admin role on the server.
 */
export const createEbookAdminLinkFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => createAdminLinkInputSchema.parse(raw))
  .handler(async ({ data, context }): Promise<CreateEbookAdminLinkClientResult> => {
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });

    if (error || isAdmin !== true) {
      return { ok: false, reason: "unauthorized" };
    }

    const { requestEbookAdminUnlockLink } = await import("./ebook.server");
    const result = await requestEbookAdminUnlockLink({
      name: data?.name ?? "Admin",
    });

    if (!result.ok) {
      return { ok: false, reason: result.reason };
    }

    return {
      ok: true,
      url: result.url,
      expiresAt: result.expiresAt,
    };
  });

/**
 * Generates a short-lived signed auto-unlock URL for verified Annual PRO (₹799)
 * or standalone E-Book (₹99) customers. Always validates entitlement & device lock
 * server-side against Supabase before contacting the e-book API.
 */
export const createEbookCustomerLinkFn = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => createCustomerLinkInputSchema.parse(raw))
  .handler(async ({ data }): Promise<CreateEbookCustomerLinkClientResult> => {
    const {
      isSupabaseAdminConfigured,
      loadSubscriptionsByMobile,
      resolveBestMobileAccess,
    } = await import("./pro.server");

    if (!isSupabaseAdminConfigured()) {
      return { ok: false, reason: "not_configured" };
    }

    const { schemaReady, records } = await loadSubscriptionsByMobile(data.mobileNumber);
    if (!schemaReady) {
      return { ok: false, reason: "schema_missing" };
    }

    const { activePro, ebookRow } = resolveBestMobileAccess(records);
    const activeAnnual = activePro?.planType === "annual" ? activePro : null;
    const grantingRow = activeAnnual ?? ebookRow;

    if (!grantingRow) {
      return { ok: false, reason: "unauthorized" };
    }

    if (grantingRow.deviceId && grantingRow.deviceId !== data.deviceId) {
      return { ok: false, reason: "device_locked" };
    }

    const grantingPlan: "annual" | "ebook" = activeAnnual ? "annual" : "ebook";
    const { requestEbookCustomerUnlockLink } = await import("./ebook.server");
    const result = await requestEbookCustomerUnlockLink({
      mobileNumber: data.mobileNumber,
      plan: grantingPlan,
    });

    if (result.ok) {
      return {
        ok: true,
        mode: "token",
        url: result.url,
        expiresAt: result.expiresAt,
      };
    }

    // If the e-book app has not deployed /api/create-customer-link yet, keep verified
    // paying customers working via the existing link instead of breaking access.
    if (result.reason === "endpoint_missing") {
      return {
        ok: true,
        mode: "fallback",
        url: PURCHASES.yearly.freeEbookUrl,
        expiresAt: null,
      };
    }

    return { ok: false, reason: result.reason };
  });
