import { describe, expect, it } from "vitest";
import { PURCHASES } from "./plans";

describe("purchase rules", () => {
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