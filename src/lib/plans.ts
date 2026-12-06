/** Shared purchase details for every plan and e-book entry point. */
export const PURCHASES = {
  ebook: { price: 99, url: "https://rzp.io/rzp/gavranfarm-ebook", previewUrl: "https://ebook.gavranfarm.in" },
  monthly: { price: 99, url: "https://rzp.io/rzp/jdTDRnC5" },
  yearly: { price: 799, url: "https://rzp.io/rzp/rhcmLpYi", freeEbook: true },
} as const;