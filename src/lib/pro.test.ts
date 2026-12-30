import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildRazorpayUrl } from "./plans";
import {
  PRO_STORAGE_KEY,
  USER_PLAN_STORAGE_KEY,
  applyVerifiedProStatus,
  clearProStatusForTests,
  computeProExpiry,
  ensureDefaultFreePlan,
  getEffectivePlan,
  getProStatusSnapshot,
  hydrateProStatus,
  isAnnualProActive,
  isProActive,
  markDeviceLocked,
  normalizeIndianMobile,
  readStoredProStatus,
} from "./pro";
import {
  classifyRazorpayPlan,
  evaluateDeviceSwitch,
  extractWebhookPayment,
  getIstDateKey,
  isPaymentOwnedByAnotherMobile,
  isPaymentOwnedByAnotherUser,
  planFromAmountPaise,
  resolveBestMobileAccess,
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
      mobileNumber: null,
      hasEbook: false,
      deviceLocked: false,
    });
  });

  it("defaults new users to the free plan and updates cleanly on PRO activation or lock", () => {
    expect(getEffectivePlan(getProStatusSnapshot())).toBe("free");
    expect(isProActive(getProStatusSnapshot())).toBe(false);
    expect(ensureDefaultFreePlan()).toBe("free");
    expect(window.localStorage.getItem(USER_PLAN_STORAGE_KEY)).toBe("free");

    // Stale value without active PRO resets to free.
    window.localStorage.setItem(USER_PLAN_STORAGE_KEY, "annual");
    expect(ensureDefaultFreePlan()).toBe("free");
    expect(window.localStorage.getItem(USER_PLAN_STORAGE_KEY)).toBe("free");

    const unlockedAt = new Date().toISOString();
    const expiresAt = computeProExpiry("monthly", unlockedAt)!;
    const status = applyVerifiedProStatus({
      planType: "monthly",
      unlockedAt,
      expiresAt,
      mobileNumber: "9876543210",
    });
    expect(isProActive(status)).toBe(true);
    expect(getEffectivePlan(status)).toBe("monthly");
    expect(ensureDefaultFreePlan()).toBe("monthly");
    expect(window.localStorage.getItem(USER_PLAN_STORAGE_KEY)).toBe("monthly");

    const locked = markDeviceLocked("9876543210");
    expect(isProActive(locked)).toBe(false);
    expect(getEffectivePlan(locked)).toBe("free");
    expect(ensureDefaultFreePlan()).toBe("free");
    expect(window.localStorage.getItem(USER_PLAN_STORAGE_KEY)).toBe("free");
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

  it("applies server-verified PRO status with mobile number and revokes on device lock", () => {
    const unlockedAt = new Date().toISOString();
    const expiresAt = computeProExpiry("annual", unlockedAt)!;
    const status = applyVerifiedProStatus({
      planType: "annual",
      unlockedAt,
      expiresAt,
      mobileNumber: "+91 98765 43210",
    });
    expect(status.isPro).toBe(true);
    expect(status.verifiedByServer).toBe(true);
    expect(status.mobileNumber).toBe("9876543210");
    expect(status.hasEbook).toBe(true);
    expect(status.deviceLocked).toBe(false);
    expect(isAnnualProActive(status)).toBe(true);
    expect(getProStatusSnapshot().verifiedByServer).toBe(true);

    const locked = markDeviceLocked("9876543210");
    expect(locked.isPro).toBe(false);
    expect(locked.deviceLocked).toBe(true);
    expect(locked.hasEbook).toBe(false);
    expect(isAnnualProActive(locked)).toBe(false);
  });

  it("normalizes Indian mobile numbers and rejects invalid ones", () => {
    expect(normalizeIndianMobile("9876543210")).toBe("9876543210");
    expect(normalizeIndianMobile("+91 98765-43210")).toBe("9876543210");
    expect(normalizeIndianMobile("919876543210")).toBe("9876543210");
    expect(normalizeIndianMobile("09876543210")).toBe("9876543210");
    expect(normalizeIndianMobile("1234567890")).toBeNull();
    expect(normalizeIndianMobile("98765")).toBeNull();
  });

  it("builds Razorpay prefill URLs only for valid 10-digit mobiles", () => {
    const url = new URL(buildRazorpayUrl("monthly", "9876543210"));
    expect(url.origin + url.pathname).toBe("https://rzp.io/rzp/zVJKFZk");
    expect(url.searchParams.get("contact")).toBe("9876543210");
    expect(url.searchParams.get("prefill[contact]")).toBe("9876543210");
    expect(buildRazorpayUrl("ebook", "invalid")).toBe("https://rzp.io/rzp/MX0J38J");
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

  it("maps exact INR paise amounts and distinguishes ebook from monthly ₹99", () => {
    expect(planFromAmountPaise(9900)).toBe("monthly");
    expect(planFromAmountPaise(79900)).toBe("annual");
    expect(planFromAmountPaise(100)).toBeNull();
    expect(planFromAmountPaise("79900")).toBeNull();

    expect(classifyRazorpayPlan(9900, "GavRan Farm E-Book")).toBe("ebook");
    expect(classifyRazorpayPlan(9900, "गावरान कोंबडी ई-बुक")).toBe("ebook");
    expect(classifyRazorpayPlan(9900, "Monthly PRO", { plan_type: "ebook" })).toBe("ebook");
    expect(classifyRazorpayPlan(9900, "Monthly PRO Tracker")).toBe("monthly");
    expect(classifyRazorpayPlan(79900, "Annual PRO + Free E-Book")).toBe("annual");
  });

  it("blocks reusing a payment ID already owned by another user or mobile", () => {
    expect(isPaymentOwnedByAnotherUser(null, "u1")).toBe(false);
    expect(isPaymentOwnedByAnotherUser("u1", "u1")).toBe(false);
    expect(isPaymentOwnedByAnotherUser("u1", "u2")).toBe(true);
    expect(isPaymentOwnedByAnotherUser("u1", null)).toBe(true);

    expect(isPaymentOwnedByAnotherMobile(null, "9876543210")).toBe(false);
    expect(isPaymentOwnedByAnotherMobile("9876543210", "9876543210")).toBe(false);
    expect(isPaymentOwnedByAnotherMobile("9876543210", "9123456789")).toBe(true);
  });

  it("extracts payment_link.paid payloads with mobile contact and email fallback", () => {
    const parsed = extractWebhookPayment({
      event: "payment_link.paid",
      payload: {
        payment: {
          entity: {
            id: "pay_TestLink123",
            amount: 79900,
            currency: "INR",
            contact: "+919876543210",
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
      mobileNumber: "9876543210",
      userId: "user_abc",
    });

    const ebookParsed = extractWebhookPayment({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_Ebook99Test",
            amount: 9900,
            currency: "INR",
            contact: "919876543210",
            description: "GavRan Farm E-Book Marathi",
            created_at: 1790000000,
          },
        },
      },
    });
    expect(ebookParsed).toMatchObject({
      paymentId: "pay_Ebook99Test",
      planType: "ebook",
      mobileNumber: "9876543210",
    });

    expect(
      extractWebhookPayment({
        event: "payment.failed",
        payload: { payment: { entity: { id: "pay_TestLink123", amount: 79900, currency: "INR" } } },
      }),
    ).toBeNull();
  });

  it("prefers active annual PRO over monthly and exposes ebook access cleanly", () => {
    const now = Date.parse("2026-12-21T00:00:00.000Z");
    const result = resolveBestMobileAccess(
      [
        {
          paymentId: "pay_month1",
          userId: null,
          email: null,
          mobileNumber: "9876543210",
          deviceId: "dev_11111111",
          planType: "monthly",
          amountPaise: 9900,
          unlockedAt: "2026-12-20T00:00:00.000Z",
          expiresAt: "2027-01-19T00:00:00.000Z",
          source: "razorpay_webhook",
        },
        {
          paymentId: "pay_year1",
          userId: null,
          email: null,
          mobileNumber: "9876543210",
          deviceId: "dev_11111111",
          planType: "annual",
          amountPaise: 79900,
          unlockedAt: "2026-12-20T00:00:00.000Z",
          expiresAt: "2027-12-20T00:00:00.000Z",
          source: "razorpay_webhook",
        },
      ],
      now,
    );
    expect(result.activePro?.paymentId).toBe("pay_year1");
    expect(result.hasEbook).toBe(true);
    expect(result.activeProRows).toHaveLength(2);
  });

  it("enforces max 2 device switches per day (IST) and resets next day", () => {
    const day1 = Date.parse("2026-12-22T06:00:00.000Z"); // 2026-12-22 11:30 IST
    const day2 = Date.parse("2026-12-23T06:00:00.000Z"); // 2026-12-23 11:30 IST
    expect(getIstDateKey(day1)).toBe("2026-12-22");
    expect(getIstDateKey(day2)).toBe("2026-12-23");

    // First bind or same device never consumes a switch slot.
    expect(evaluateDeviceSwitch(null, null, 0, "dev_11111111", day1)).toMatchObject({
      allowed: true,
      isSwitch: false,
      nextCount: 0,
      switchesRemaining: 2,
    });
    expect(evaluateDeviceSwitch("dev_11111111", "2026-12-22", 1, "dev_11111111", day1)).toMatchObject({
      allowed: true,
      isSwitch: false,
      nextCount: 1,
      switchesRemaining: 1,
    });

    // Switch 1 & 2 succeed.
    const sw1 = evaluateDeviceSwitch("dev_11111111", null, 0, "dev_22222222", day1);
    expect(sw1).toMatchObject({
      allowed: true,
      isSwitch: true,
      nextDate: "2026-12-22",
      nextCount: 1,
      switchesRemaining: 1,
    });
    const sw2 = evaluateDeviceSwitch("dev_22222222", sw1.nextDate, sw1.nextCount, "dev_33333333", day1);
    expect(sw2).toMatchObject({
      allowed: true,
      isSwitch: true,
      nextDate: "2026-12-22",
      nextCount: 2,
      switchesRemaining: 0,
    });

    // Switch 3 on the same day is blocked.
    expect(
      evaluateDeviceSwitch("dev_33333333", sw2.nextDate, sw2.nextCount, "dev_44444444", day1),
    ).toMatchObject({
      allowed: false,
      isSwitch: true,
      nextCount: 2,
      switchesRemaining: 0,
    });

    // Next day resets the switch limit cleanly.
    expect(
      evaluateDeviceSwitch("dev_33333333", sw2.nextDate, sw2.nextCount, "dev_44444444", day2),
    ).toMatchObject({
      allowed: true,
      isSwitch: true,
      nextDate: "2026-12-23",
      nextCount: 1,
      switchesRemaining: 1,
    });
  });
});
