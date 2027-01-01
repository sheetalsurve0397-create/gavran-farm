import { afterEach, describe, expect, it, vi } from "vitest";
import {
  isEbookAdminLinkConfigured,
  normalizeEbookUnlockUrl,
  requestEbookAdminUnlockLink,
  requestEbookCustomerUnlockLink,
  resolveEbookBaseUrl,
} from "./ebook.server";

describe("ebook.server", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("reports not configured when neither secret env var is set", async () => {
    delete process.env["GAVRANFARM_ADMIN_CODE"];
    delete process.env["GAVRANFARM_APP_API_KEY"];
    expect(isEbookAdminLinkConfigured()).toBe(false);
    const result = await requestEbookAdminUnlockLink({ name: "Admin" });
    expect(result).toEqual({ ok: false, reason: "not_configured" });
  });

  it("normalizes relative /ebook-print token paths against the e-book origin", () => {
    const base = new URL("https://ebook.gavranfarm.in");
    expect(normalizeEbookUnlockUrl("/ebook-print?admin_token=abc123", base)).toBe(
      "https://ebook.gavranfarm.in/ebook-print?admin_token=abc123",
    );
  });

  it("rejects javascript:, data:, and cross-origin redirect URLs", () => {
    const base = new URL("https://ebook.gavranfarm.in");
    expect(normalizeEbookUnlockUrl("javascript:alert(1)", base)).toBeNull();
    expect(normalizeEbookUnlockUrl("data:text/html,hi", base)).toBeNull();
    expect(normalizeEbookUnlockUrl("https://evil.example/ebook-print?admin_token=x", base)).toBeNull();
  });

  it("sends Authorization Bearer header using GAVRANFARM_ADMIN_CODE and returns validated url", async () => {
    process.env["GAVRANFARM_ADMIN_CODE"] = "test-admin-secret";
    process.env["GAVRANFARM_EBOOK_URL"] = "https://ebook.gavranfarm.in";

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          url: "/ebook-print?admin_token=signed_tok_123",
          expiresAt: "2026-12-31T22:00:00Z",
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const result = await requestEbookAdminUnlockLink({
      name: "Admin",
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe("https://ebook.gavranfarm.in/api/create-admin-link");
    expect(calledInit.method).toBe("POST");
    expect(calledInit.redirect).toBe("error");
    expect((calledInit.headers as Record<string, string>)["Authorization"]).toBe(
      "Bearer test-admin-secret",
    );
    expect(calledInit.body).toBe(JSON.stringify({ name: "Admin" }));
    expect(result).toEqual({
      ok: true,
      url: "https://ebook.gavranfarm.in/ebook-print?admin_token=signed_tok_123",
      expiresAt: "2026-12-31T22:00:00Z",
    });
  });

  it("falls back to GAVRANFARM_APP_API_KEY when GAVRANFARM_ADMIN_CODE is unset", async () => {
    delete process.env["GAVRANFARM_ADMIN_CODE"];
    process.env["GAVRANFARM_APP_API_KEY"] = "fallback-api-key";
    expect(isEbookAdminLinkConfigured()).toBe(true);

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ url: "https://ebook.gavranfarm.in/ebook-print?admin_token=ok" }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const result = await requestEbookAdminUnlockLink({
      fetchImpl: mockFetch as unknown as typeof fetch,
    });
    const [, calledInit] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect((calledInit.headers as Record<string, string>)["Authorization"]).toBe(
      "Bearer fallback-api-key",
    );
    expect(result.ok).toBe(true);
  });

  it("maps upstream 401 and 429 cleanly without leaking response bodies", async () => {
    process.env["GAVRANFARM_ADMIN_CODE"] = "secret";
    const mock401 = vi.fn().mockResolvedValue(new Response("bad key", { status: 401 }));
    expect(
      await requestEbookAdminUnlockLink({ fetchImpl: mock401 as unknown as typeof fetch }),
    ).toEqual({ ok: false, reason: "upstream_unauthorized", status: 401 });

    const mock429 = vi.fn().mockResolvedValue(new Response("slow down", { status: 429 }));
    expect(
      await requestEbookAdminUnlockLink({ fetchImpl: mock429 as unknown as typeof fetch }),
    ).toEqual({ ok: false, reason: "upstream_rate_limited", status: 429 });
  });

  it("rejects non-http(s) configured base URLs", () => {
    process.env["GAVRANFARM_EBOOK_URL"] = "ftp://ebook.gavranfarm.in";
    expect(resolveEbookBaseUrl()).toBeNull();
  });

  it("calls POST /api/create-customer-link preferring GAVRANFARM_APP_API_KEY and validates returned origin", async () => {
    process.env["GAVRANFARM_ADMIN_CODE"] = "admin-code-should-not-win";
    process.env["GAVRANFARM_APP_API_KEY"] = "customer-api-key";
    process.env["GAVRANFARM_EBOOK_URL"] = "https://ebook.gavranfarm.in";

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          url: "/ebook-print?customer_token=tok_cust_799",
          expiresAt: "2027-01-01T10:00:00Z",
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const result = await requestEbookCustomerUnlockLink({
      mobileNumber: "9876543210",
      plan: "annual",
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    const [calledUrl, calledInit] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe("https://ebook.gavranfarm.in/api/create-customer-link");
    expect((calledInit.headers as Record<string, string>)["Authorization"]).toBe(
      "Bearer customer-api-key",
    );
    expect(JSON.parse(calledInit.body as string)).toEqual({
      mobile: "9876543210",
      plan: "annual",
      name: "Customer 3210",
    });
    expect(result).toEqual({
      ok: true,
      url: "https://ebook.gavranfarm.in/ebook-print?customer_token=tok_cust_799",
      expiresAt: "2027-01-01T10:00:00Z",
    });
  });

  it("maps 404/405 from customer link endpoint to endpoint_missing and rejects cross-origin URLs", async () => {
    process.env["GAVRANFARM_APP_API_KEY"] = "cust-key";
    process.env["GAVRANFARM_EBOOK_URL"] = "https://ebook.gavranfarm.in";

    const mock404 = vi.fn().mockResolvedValue(new Response("Not Found", { status: 404 }));
    expect(
      await requestEbookCustomerUnlockLink({
        mobileNumber: "9876543210",
        plan: "annual",
        fetchImpl: mock404 as unknown as typeof fetch,
      }),
    ).toEqual({ ok: false, reason: "endpoint_missing", status: 404 });

    const mock405 = vi.fn().mockResolvedValue(new Response("Method Not Allowed", { status: 405 }));
    expect(
      await requestEbookCustomerUnlockLink({
        mobileNumber: "9876543210",
        plan: "ebook",
        fetchImpl: mock405 as unknown as typeof fetch,
      }),
    ).toEqual({ ok: false, reason: "endpoint_missing", status: 405 });

    const mockEvil = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ url: "https://evil.example/?customer_token=x" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    expect(
      await requestEbookCustomerUnlockLink({
        mobileNumber: "9876543210",
        plan: "annual",
        fetchImpl: mockEvil as unknown as typeof fetch,
      }),
    ).toEqual({ ok: false, reason: "invalid_response" });
  });
});
