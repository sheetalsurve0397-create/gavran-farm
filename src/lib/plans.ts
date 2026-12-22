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

export const FREE_EBOOK_BUTTON_LABEL = "📖 तुमचे मोफत मराठी ई-बुक उघडा (Free E-Book)";

export type ProPlanType = "monthly" | "annual";