import { PURCHASES } from "./plans";

const CREATE_ADMIN_LINK_PATH = "/api/create-admin-link";
const CREATE_CUSTOMER_LINK_PATH = "/api/create-customer-link";
const DEFAULT_REQUEST_TIMEOUT_MS = 10_000;
const ALLOWED_ADMIN_NAME_MAX = 60;

export type EbookAdminLinkResult =
  | {
      ok: true;
      url: string;
      expiresAt: string | null;
    }
  | {
      ok: false;
      reason:
        | "not_configured"
        | "invalid_config"
        | "upstream_unauthorized"
        | "upstream_rate_limited"
        | "upstream_error"
        | "invalid_response"
        | "network_error";
      status?: number;
    };

export type EbookCustomerLinkResult =
  | {
      ok: true;
      url: string;
      expiresAt: string | null;
    }
  | {
      ok: false;
      reason:
        | "not_configured"
        | "invalid_config"
        | "endpoint_missing"
        | "upstream_unauthorized"
        | "upstream_rate_limited"
        | "upstream_error"
        | "invalid_response"
        | "network_error";
      status?: number;
    };

function readEbookAuthSecret(): string | null {
  const adminCode = process.env["GAVRANFARM_ADMIN_CODE"]?.trim();
  if (adminCode) return adminCode;
  const apiKey = process.env["GAVRANFARM_APP_API_KEY"]?.trim();
  if (apiKey) return apiKey;
  return null;
}

function readCustomerEbookAuthSecret(): string | null {
  const apiKey = process.env["GAVRANFARM_APP_API_KEY"]?.trim();
  if (apiKey) return apiKey;
  const adminCode = process.env["GAVRANFARM_ADMIN_CODE"]?.trim();
  if (adminCode) return adminCode;
  return null;
}

export function resolveEbookBaseUrl(): URL | null {
  const raw = process.env["GAVRANFARM_EBOOK_URL"]?.trim() || PURCHASES.ebook.previewUrl;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function isEbookAdminLinkConfigured(): boolean {
  return Boolean(readEbookAuthSecret() && resolveEbookBaseUrl());
}

export function normalizeEbookUnlockUrl(rawUrl: unknown, baseUrl: URL): string | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const resolved = trimmed.startsWith("/") ? new URL(trimmed, baseUrl.origin) : new URL(trimmed);
    if (resolved.protocol !== "https:" && resolved.protocol !== "http:") {
      return null;
    }
    // Only allow unlock links that stay on the configured e-book origin.
    if (resolved.origin !== baseUrl.origin) {
      return null;
    }
    if (resolved.username || resolved.password) {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

function sanitizeAdminDisplayName(rawName: string | undefined): string {
  const cleaned = (rawName ?? "").trim().replace(/\s+/g, " ");
  if (!cleaned) return "Admin";
  return cleaned.slice(0, ALLOWED_ADMIN_NAME_MAX);
}

/**
 * Calls the GavranFarm E-Book server endpoint POST /api/create-admin-link
 * using the server-only secret so the master code never reaches the browser.
 */
export async function requestEbookAdminUnlockLink(options?: {
  name?: string;
  fetchImpl?: typeof fetch;
}): Promise<EbookAdminLinkResult> {
  const secret = readEbookAuthSecret();
  if (!secret) {
    return { ok: false, reason: "not_configured" };
  }

  const baseUrl = resolveEbookBaseUrl();
  if (!baseUrl) {
    return { ok: false, reason: "invalid_config" };
  }

  const endpoint = new URL(CREATE_ADMIN_LINK_PATH, baseUrl.origin);
  const fetchFn = options?.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DEFAULT_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetchFn(endpoint.toString(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ name: sanitizeAdminDisplayName(options?.name) }),
      redirect: "error",
      signal: controller.signal,
    });

    if (response.status === 401 || response.status === 403) {
      return { ok: false, reason: "upstream_unauthorized", status: response.status };
    }
    if (response.status === 429) {
      return { ok: false, reason: "upstream_rate_limited", status: response.status };
    }
    if (!response.ok) {
      return { ok: false, reason: "upstream_error", status: response.status };
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return { ok: false, reason: "invalid_response" };
    }

    if (!payload || typeof payload !== "object") {
      return { ok: false, reason: "invalid_response" };
    }

    const record = payload as { url?: unknown; expiresAt?: unknown; expires_at?: unknown };
    const validatedUrl = normalizeEbookUnlockUrl(record.url, baseUrl);
    if (!validatedUrl) {
      return { ok: false, reason: "invalid_response" };
    }

    const rawExpires =
      typeof record.expiresAt === "string"
        ? record.expiresAt
        : typeof record.expires_at === "string"
          ? record.expires_at
          : null;

    return {
      ok: true,
      url: validatedUrl,
      expiresAt: rawExpires,
    };
  } catch {
    return { ok: false, reason: "network_error" };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Calls the dedicated customer token endpoint POST /api/create-customer-link
 * on GavranFarm-Ebook so paying Annual PRO / E-Book customers never receive an admin token.
 */
export async function requestEbookCustomerUnlockLink(options: {
  mobileNumber: string;
  plan: "annual" | "ebook";
  name?: string;
  fetchImpl?: typeof fetch;
}): Promise<EbookCustomerLinkResult> {
  const secret = readCustomerEbookAuthSecret();
  if (!secret) {
    return { ok: false, reason: "not_configured" };
  }

  const baseUrl = resolveEbookBaseUrl();
  if (!baseUrl) {
    return { ok: false, reason: "invalid_config" };
  }

  const endpoint = new URL(CREATE_CUSTOMER_LINK_PATH, baseUrl.origin);
  const fetchFn = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DEFAULT_REQUEST_TIMEOUT_MS);

  const label = (options.name ?? "").trim().replace(/\s+/g, " ").slice(0, ALLOWED_ADMIN_NAME_MAX);

  try {
    const response = await fetchFn(endpoint.toString(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        mobile: options.mobileNumber,
        plan: options.plan,
        name: label || `Customer ${options.mobileNumber.slice(-4)}`,
      }),
      redirect: "error",
      signal: controller.signal,
    });

    if (response.status === 404 || response.status === 405) {
      return { ok: false, reason: "endpoint_missing", status: response.status };
    }
    if (response.status === 401 || response.status === 403) {
      return { ok: false, reason: "upstream_unauthorized", status: response.status };
    }
    if (response.status === 429) {
      return { ok: false, reason: "upstream_rate_limited", status: response.status };
    }
    if (!response.ok) {
      return { ok: false, reason: "upstream_error", status: response.status };
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return { ok: false, reason: "invalid_response" };
    }

    if (!payload || typeof payload !== "object") {
      return { ok: false, reason: "invalid_response" };
    }

    const record = payload as { url?: unknown; expiresAt?: unknown; expires_at?: unknown };
    const validatedUrl = normalizeEbookUnlockUrl(record.url, baseUrl);
    if (!validatedUrl) {
      return { ok: false, reason: "invalid_response" };
    }

    const rawExpires =
      typeof record.expiresAt === "string"
        ? record.expiresAt
        : typeof record.expires_at === "string"
          ? record.expires_at
          : null;

    return {
      ok: true,
      url: validatedUrl,
      expiresAt: rawExpires,
    };
  } catch {
    return { ok: false, reason: "network_error" };
  } finally {
    clearTimeout(timeout);
  }
}
