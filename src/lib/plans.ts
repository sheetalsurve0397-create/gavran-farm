/** Shared purchase details for every plan and e-book entry point. */
export const PURCHASES = {
  ebook: { price: 99, url: "https://rzp.io/rzp/gavranfarm-ebook", previewUrl: "https://ebook.gavranfarm.in" },
  monthly: { price: 99, url: "https://rzp.io/rzp/jdTDRnC5" },
  yearly: {
    price: 799,
    url: "https://rzp.io/rzp/rhcmLpYi",
    freeEbook: true,
    // Replace with your exact E-Book unlock URL (e.g. https://ebook.gavranfarm.in/?unlock=...)
    freeEbookUrl: "https://ebook.gavranfarm.in",
  },
} as const;

export const FREE_EBOOK_BUTTON_LABEL = "📖 तुमचे मोफत मराठी ई-बुक उघडा (Free E-Book)";

export const PRO_UNLOCK_CODES = {
  GAVRAN_PRO_M99: "monthly",
  GAVRAN_PRO_Y799: "annual",
} as const;

export type ProPlanType = (typeof PRO_UNLOCK_CODES)[keyof typeof PRO_UNLOCK_CODES];