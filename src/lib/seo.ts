export const SITE_URL = "https://gavranfarm.in";
export const SITE_NAME = "GavRan Farm";
export const SITE_TAGLINE = "मातीचा सुगंध, तंत्रज्ञानाची साथ";

export type SitelinkItem = {
  label: string;
  to: "/products" | "/app" | "/plans" | "/ebook" | "/about";
  url: string;
  description: string;
};

/** Primary public site navigation used for semantic <nav> menus and JSON-LD SiteNavigationElement. */
export const SITELINK_NAV: readonly SitelinkItem[] = [
  {
    label: "पिल्ली व उत्पादने",
    to: "/products",
    url: `${SITE_URL}/products`,
    description:
      "गावरान, सोनाली, सातपुडा, कावेरी व कडकनाथ पिल्ली, ताजी गावरान अंडी आणि फार्म उत्पादने. GavRan chicks, eggs and poultry products.",
  },
  {
    label: "स्मार्ट ट्रॅकर ॲप",
    to: "/app",
    url: `${SITE_URL}/app`,
    description:
      "मोफत बेसिक (₹0) व PRO पोल्ट्री फार्म ट्रॅकर ॲप — अंडी, खाद्य, बॅच, लसीकरण, विक्री आणि उधारी हिशोब. Smart poultry farm tracker app.",
  },
  {
    label: "PRO प्लॅन्स",
    to: "/plans",
    url: `${SITE_URL}/plans`,
    description:
      "मोफत बेसिक प्लॅन (₹0), मासिक PRO (₹99/महिना) आणि वार्षिक PRO (₹799/वर्ष + मोफत ई-बुक). Free & PRO subscription plans.",
  },
  {
    label: "ई-बुक (₹99)",
    to: "/ebook",
    url: `${SITE_URL}/ebook`,
    description:
      "मराठी गावरान कुक्कुटपालन संपूर्ण मार्गदर्शक ई-बुक फक्त ₹99 मध्ये; वार्षिक PRO प्लॅनसोबत मोफत. Marathi poultry farming e-book.",
  },
  {
    label: "आमच्याबद्दल",
    to: "/about",
    url: `${SITE_URL}/about`,
    description:
      "GavRan Farm Team — मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा. आमचे ध्येय, सेवा व संपर्क माहिती. About GavRan Farm.",
  },
] as const;

export type PageHeadInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  robots?: string;
  ogType?: "website" | "article";
  twitterCard?: "summary" | "summary_large_image";
};

export function canonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

/**
 * Builds consistent bilingual SEO meta tags and canonical link for TanStack Start routes.
 * Never sets og:image or twitter:image globally so individual routes control previews.
 */
export function buildPageHead({
  title,
  description,
  path,
  keywords,
  robots,
  ogType = "website",
  twitterCard = "summary_large_image",
}: PageHeadInput) {
  const url = canonicalUrl(path);
  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: ogType },
    { property: "og:locale", content: "mr_IN" },
    { name: "twitter:card", content: twitterCard },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];

  if (keywords) {
    meta.push({ name: "keywords", content: keywords });
  }
  if (robots) {
    meta.push({ name: "robots", content: robots });
  }

  return {
    meta,
    links: [{ rel: "canonical", href: url }],
  };
}

export const ROOT_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "GavRan Farm",
      alternateName: ["गावरान फार्म", "GavRan Farm Smart Tracker"],
      description:
        "मातीचा सुगंध, तंत्रज्ञानाची साथ · गावरान पिल्ली व उत्पादने, मराठी कुक्कुटपालन ई-बुक आणि स्मार्ट पोल्ट्री फार्म ट्रॅकर ॲप (GavRan Farm Chicks, Products, Smart Tracker App, PRO Plans & E-Book).",
      inLanguage: ["mr", "en", "hi"],
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "GavRan Farm",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/logo-mark.png`,
      email: "support@gavranfarm.in",
      telephone: "+91-9185266472",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Wadikotawade",
        addressLocality: "Patan",
        addressRegion: "Maharashtra",
        addressCountry: "IN",
      },
      sameAs: ["https://ebook.gavranfarm.in"],
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: "GavRan Farm Smart Tracker",
      url: `${SITE_URL}/app`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Android, iOS (PWA)",
      inLanguage: ["mr", "en", "hi"],
      offers: [
        {
          "@type": "Offer",
          name: "मोफत बेसिक प्लॅन (Free Basic Plan)",
          price: "0",
          priceCurrency: "INR",
          url: `${SITE_URL}/plans`,
        },
        {
          "@type": "Offer",
          name: "मासिक PRO प्लॅन (Monthly PRO)",
          price: "99",
          priceCurrency: "INR",
          url: `${SITE_URL}/plans`,
        },
        {
          "@type": "Offer",
          name: "वार्षिक PRO प्लॅन (Annual PRO + Free E-Book)",
          price: "799",
          priceCurrency: "INR",
          url: `${SITE_URL}/plans`,
        },
      ],
    },
    ...SITELINK_NAV.map((item, idx) => ({
      "@type": "SiteNavigationElement",
      "@id": `${SITE_URL}/#nav-${idx + 1}`,
      name: item.label,
      description: item.description,
      url: item.url,
    })),
  ],
};
