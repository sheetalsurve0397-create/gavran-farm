/** Shared purchase details for every plan and e-book entry point. */
export const PURCHASES = {
  ebook: {
    price: 99,
    amountPaise: 9900,
    url: "https://rzp.io/rzp/MX0J38J",
    previewUrl: "https://ebook.gavranfarm.in",
  },
  monthly: {
    price: 99,
    amountPaise: 9900,
    durationDays: 30,
    url: "https://rzp.io/rzp/zVJKFZk",
  },
  yearly: {
    price: 799,
    amountPaise: 79900,
    durationDays: 365,
    url: "https://rzp.io/rzp/BAm70719",
    freeEbook: true,
    freeEbookUrl: "https://ebook.gavranfarm.in/?unlock=pro799",
  },
} as const;

export const FREE_EBOOK_BUTTON_LABEL = "📖 तुमचे मराठी ई-बुक उघडा";

export type ProPlanType = "monthly" | "annual";
export type PurchaseKind = "monthly" | "annual" | "ebook";

export function buildRazorpayUrl(kind: PurchaseKind, mobile10: string): string {
  const baseUrl =
    kind === "annual"
      ? PURCHASES.yearly.url
      : kind === "ebook"
        ? PURCHASES.ebook.url
        : PURCHASES.monthly.url;
  const digits = mobile10.replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return baseUrl;
  }
  const url = new URL(baseUrl);
  url.searchParams.set("contact", digits);
  url.searchParams.set("prefill[contact]", digits);
  return url.toString();
}