import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PRO_STORAGE_KEY,
  applyVerifiedProStatus,
  clearProStatusForTests,
  computeProExpiry,
  getProStatusSnapshot,
  hydrateProStatus,
  isAnnualProActive,
  readStoredProStatus,
} from "./pro";
import {
  extractWebhookPayment,
  isPaymentOwnedByAnotherUser,
  planFromAmountPaise,
  verifyRazorpaySignature,
} from "./pro.server";

describe("PRO status & expiry", () => {
  const BASE_TIME = Date.parse("2026-12-21T00:00:00.000Z");
  const DAY_MS = 24 * 60 * 60 * 1000;

  beforeEach(() => {
    clearProStatusForTests();
    window.history.replaceState({}, "GavRan Farm", "/");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("defaults to locked when nothing is stored", () => {
    expect(hydrateProStatus(BASE_TIME)).toEqual({
      isPro: false,
      planType: null,
      unlockedAt: null,
      expiresAt: null,
      isExpired: false,
      daysRemaining: null,
      verifiedByServer: false,
    });
  });

  it("persists verified monthly PRO status and marks it expired after 30 days", () => {
    const unlockedAt = new Date(BASE_TIME).toISOString();
    const expiresAt = computeProExpiry("monthly", unlockedAt)!;
    window.localStorage.setItem(
      PRO_STORAGE_KEY,
      JSON.stringify({
        isPro: true,
        planType: "monthly",
        unlockedAt,
        expiresAt,
        verifiedByServer: true,
      }),
    );

    expect(readStoredProStatus(BASE_TIME)).toMatchObject({
      isPro: true,
      planType: "monthly",
      isExpired: false,
      daysRemaining: 30,
      verifiedByServer: true,
    });
    expect(isAnnualProActive(readStoredProStatus(BASE_TIME))).toBe(false);

    const after31Days = hydrateProStatus(BASE_TIME + 31 * DAY_MS);
    expect(after31Days.isPro).toBe(false);
    expect(after31Days.isExpired).toBe(true);
    expect(after31Days.daysRemaining).toBe(0);
    expect(isAnnualProActive(after31Days)).toBe(false);
  });

  it("marks annual PRO expired after 365 days and disables free e-book access", () => {
    window.localStorage.setItem(
      PRO_STORAGE_KEY,
      JSON.stringify({
        isPro: true,
        planType: "annual",
        unlockedAt: "2026-12-21T00:00:00.000Z",
        verifiedByServer: true,
      }),
    );

    const day364 = hydrateProStatus(BASE_TIME + 364 * DAY_MS);
    expect(day364.isPro).toBe(true);
    expect(day364.daysRemaining).toBe(1);
    expect(isAnnualProActive(day364)).toBe(true);

    const day366 = hydrateProStatus(BASE_TIME + 366 * DAY_MS);
    expect(day366.isPro).toBe(false);
    expect(day366.isExpired).toBe(true);
    expect(day366.daysRemaining).toBe(0);
    expect(isAnnualProActive(day366)).toBe(false);
  });

  it("applies server-verified PRO status with verifiedByServer=true", () => {
    const unlockedAt = new Date().toISOString();
    const expiresAt = computeProExpiry("annual", unlockedAt)!;
    const status = applyVerifiedProStatus({ planType: "annual", unlockedAt, expiresAt });
    expect(status.isPro).toBe(true);
    expect(status.verifiedByServer).toBe(true);
    expect(status.isExpired).toBe(false);
    expect(isAnnualProActive(status)).toBe(true);
    expect(getProStatusSnapshot().verifiedByServer).toBe(true);
  });
});

describe("Razorpay server verification helpers", () => {
  it("verifies HMAC-SHA256 webhook signatures strictly", () => {
    const secret = "test_webhook_secret_123";
    const body = JSON.stringify({ event: "payment.captured" });
    const goodSig = createHmac("sha256", secret).update(body, "utf8").digest("hex");

    expect(verifyRazorpaySignature(body, goodSig, secret)).toBe(true);
    expect(verifyRazorpaySignature(body + " ", goodSig, secret)).toBe(false);
    expect(verifyRazorpaySignature(body, goodSig, "wrong_secret")).toBe(false);
    expect(verifyRazorpaySignature(body, "not-hex", secret)).toBe(false);
    expect(verifyRazorpaySignature(body, null, secret)).toBe(false);
    expect(verifyRazorpaySignature(body, goodSig, "")).toBe(false);
  });

  it("maps exact INR paise amounts to plan types", () => {
    expect(planFromAmountPaise(9900)).toBe("monthly");
    expect(planFromAmountPaise(79900)).toBe("annual");
    expect(planFromAmountPaise(100)).toBeNull();
    expect(planFromAmountPaise("79900")).toBeNull();
  });

  it("blocks reusing a payment ID already owned by another user", () => {
    expect(isPaymentOwnedByAnotherUser(null, "u1")).toBe(false);
    expect(isPaymentOwnedByAnotherUser("u1", "u1")).toBe(false);
    expect(isPaymentOwnedByAnotherUser("u1", "u2")).toBe(true);
    expect(isPaymentOwnedByAnotherUser("u1", null)).toBe(true);
  });

  it("extracts payment_link.paid payloads with customer email fallback", () => {
    const parsed = extractWebhookPayment({
      event: "payment_link.paid",
      payload: {
        payment: {
          entity: {
            id: "pay_TestLink123",
            amount: 79900,
            currency: "INR",
            created_at: 1790000000,
          },
        },
        payment_link: {
          entity: {
            customer: { email: "Farmer@Example.com" },
            notes: { user_id: "user_abc" },
          },
        },
      },
    });
    expect(parsed).toMatchObject({
      paymentId: "pay_TestLink123",
      planType: "annual",
      amountPaise: 79900,
      email: "farmer@example.com",
      userId: "user_abc",
    });

    expect(
      extractWebhookPayment({
        event: "payment.failed",
        payload: { payment: { entity: { id: "pay_TestLink123", amount: 79900, currency: "INR" } } },
      }),
    ).toBeNull();
  });
});
