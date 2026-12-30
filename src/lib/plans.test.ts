import { describe, expect, it } from "vitest";
import {
  FREE_EBOOK_BONUS_LABEL,
  FREE_PLAN,
  PLAN_COMPARISON,
  PRO_VIEW_ONLY_BANNER,
  PURCHASES,
  YEARLY_BEST_VALUE_BADGE,
  YEARLY_SAVINGS,
  isFormProOnly,
} from "./plans";

describe("purchase rules", () => {
  it("defines the Free Basic Plan at ₹0 as the default tier", () => {
    expect(FREE_PLAN.id).toBe("free");
    expect(FREE_PLAN.price).toBe(0);
    expect(FREE_PLAN.subtitle).toContain("Free Forever");
  });
  it("includes both free and pro-only features in the 3-tier plan comparison table", () => {
    expect(PLAN_COMPARISON.some((row) => row.free === true && row.pro === true)).toBe(true);
    expect(PLAN_COMPARISON.some((row) => row.free === false && row.pro !== false)).toBe(true);
    const backupRow = PLAN_COMPARISON.find((row) => row.label.includes("CSV / JSON"));
    expect(backupRow?.free).toBe(false);
    expect(backupRow?.monthly).toBe(true);
    expect(backupRow?.yearly).toBe(true);
    const ebookRow = PLAN_COMPARISON.find((row) => row.label.includes("ई-बुक"));
    expect(ebookRow?.free).toBe(false);
    expect(ebookRow?.monthly).toBe(false);
    expect(ebookRow?.yearly).toBeTruthy();
  });
  it("computes yearly savings of ₹389 with best value badge and exact PRO banner", () => {
    expect(YEARLY_SAVINGS).toBe(389);
    expect(YEARLY_BEST_VALUE_BADGE).toBe("सर्वाधिक लोकप्रिय (Save ₹389)");
    expect(FREE_EBOOK_BONUS_LABEL).toBe("मोफत पोल्ट्री गाईड ई-बुक (Free E-Book)");
    expect(PRO_VIEW_ONLY_BANNER).toBe(
      "हा भाग PRO मध्ये आहे. पूर्ण हिशोब व रिपोर्ट्ससाठी PRO प्लॅन घ्या",
    );
  });
  it("marks only advanced forms as PRO-only", () => {
    expect(isFormProOnly("daily")).toBe(false);
    expect(isFormProOnly("sale")).toBe(false);
    expect(isFormProOnly("expense")).toBe(false);
    expect(isFormProOnly("batch")).toBe(true);
    expect(isFormProOnly("customer")).toBe(true);
    expect(isFormProOnly("payment")).toBe(true);
    expect(isFormProOnly("vaccine")).toBe(true);
    expect(isFormProOnly("hatch")).toBe(true);
  });
  it("sells the ebook for ₹99 at the provided Razorpay link", () => {
    expect(PURCHASES.ebook.price).toBe(99);
    expect(PURCHASES.ebook.url).toBe("https://rzp.io/rzp/MX0J38J");
  });
  it("opens the specified ebook preview", () => {
    expect(PURCHASES.ebook.previewUrl).toBe("https://ebook.gavranfarm.in");
  });
  it("sells monthly PRO for ₹99 at the provided link", () => {
    expect(PURCHASES.monthly.price).toBe(99);
    expect(PURCHASES.monthly.url).toBe("https://rzp.io/rzp/zVJKFZk");
  });
  it("sells annual PRO for ₹799 with a free ebook at the provided link", () => {
    expect(PURCHASES.yearly.price).toBe(799);
    expect(PURCHASES.yearly.freeEbook).toBe(true);
    expect(PURCHASES.yearly.url).toBe("https://rzp.io/rzp/BAm70719");
    expect(PURCHASES.yearly.freeEbookUrl).toBe("https://ebook.gavranfarm.in/?unlock=pro799");
  });
});