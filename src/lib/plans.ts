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

export type UserPlanTier = "free" | "monthly" | "annual";
export type ProPlanType = "monthly" | "annual";
export type PurchaseKind = "monthly" | "annual" | "ebook";

export const FREE_PLAN = {
  id: "free" as const,
  price: 0,
  name: "मोफत बेसिक प्लॅन",
  subtitle: "कायम मोफत · छोट्या फार्मसाठी",
  badge: "सध्याचा प्लॅन",
} as const;

export type ProFeatureKey =
  | "credits"
  | "suppliers"
  | "monthlyReport"
  | "batches"
  | "feedHealth"
  | "hatchery"
  | "workers"
  | "multiFarm"
  | "cloudBackup"
  | "pdfExport"
  | "csvExport"
  | "weights"
  | "vaccines"
  | "meatTab"
  | "hatchTab"
  | "monthSpan"
  | "batchForm"
  | "customerForm"
  | "paymentForm"
  | "supplierPaymentForm"
  | "vaccineForm"
  | "weightForm"
  | "hatchForm";

export const PRO_FEATURE_META: Record<ProFeatureKey, { title: string; desc: string }> = {
  credits: {
    title: "ग्राहक उधारी व खातेवही",
    desc: "ग्राहकनिहाय उधारी, जमा रक्कम आणि WhatsApp वर बिल पाठवण्याची सोय PRO मध्ये उपलब्ध आहे.",
  },
  suppliers: {
    title: "पुरवठादार देणी व्यवस्थापन",
    desc: "खाद्य, औषध व इतर खर्चाचे पुरवठादार खाते व बाकी देणी ट्रॅकिंग PRO मध्ये उपलब्ध आहे.",
  },
  monthlyReport: {
    title: "मासिक नफा-तोटा व FCR अहवाल",
    desc: "तपशीलवार मासिक उत्पादन, FCR कार्यक्षमता आणि नफा-तोटा विश्लेषण PRO मध्ये उपलब्ध आहे.",
  },
  batches: {
    title: "बॅच व्यवस्थापन व वेळापत्रक",
    desc: "एकापेक्षा जास्त पोल्ट्री बॅचेस, पक्षी वाढ, मृत्यूदर व लसीकरण ट्रॅकिंग PRO मध्ये उपलब्ध आहे.",
  },
  feedHealth: {
    title: "खाद्य प्रकार व आरोग्य ट्रॅकर",
    desc: "प्रकारानुसार खाद्य साठा, हर्बल नोंदी आणि पूर्ण लसीकरण वेळापत्रक PRO मध्ये उपलब्ध आहे.",
  },
  hatchery: {
    title: "हॅचरी व इनक्युबेटर नोंदी",
    desc: "उबवणी बॅच, हॅचिंग दर आणि 21 दिवसांच्या आठवणी PRO मध्ये उपलब्ध आहेत.",
  },
  workers: {
    title: "कामगार व हजेरी व्यवस्थापन",
    desc: "कामगारांची हजेरी, पगार आणि उचल नोंदी PRO मध्ये उपलब्ध आहेत.",
  },
  multiFarm: {
    title: "मल्टी-फार्म / शेड व्यवस्थापन",
    desc: "एकापेक्षा जास्त फार्म किंवा शेड स्वतंत्रपणे सांभाळण्याची सोय PRO मध्ये उपलब्ध आहे.",
  },
  cloudBackup: {
    title: "स्वयंचलित क्लाउड बॅकअप",
    desc: "तुमचा सर्व शेती हिशोब मोबाईल नंबरवर सुरक्षित क्लाउड बॅकअपसह PRO मध्ये जतन राहतो.",
  },
  pdfExport: {
    title: "मासिक हिशोब PDF डाउनलोड",
    desc: "व्यावसायिक मासिक हिशोब PDF तयार करून डाउनलोड किंवा शेअर करणे PRO मध्ये उपलब्ध आहे.",
  },
  csvExport: {
    title: "CSV / Excel एक्सपोर्ट",
    desc: "सर्व महिन्याच्या नोंदी Excel / CSV फाईलमध्ये डाउनलोड करण्याची सोय PRO मध्ये उपलब्ध आहे.",
  },
  weights: {
    title: "पक्षी वजन व FCR ट्रॅकिंग",
    desc: "बॅचचे सरासरी वजन व वाढ तपासण्यासाठी PRO मध्ये अपग्रेड करा.",
  },
  vaccines: {
    title: "लसीकरण आठवणी व वेळापत्रक",
    desc: "वयानुसार आपोआप लसीकरण वेळापत्रक व आठवणी PRO मध्ये उपलब्ध आहेत.",
  },
  meatTab: {
    title: "मांस विभाग डॅशबोर्ड",
    desc: "मांस बॅच पक्षी, सरासरी वजन आणि मृत्यू प्रमाण विश्लेषण PRO मध्ये उपलब्ध आहे.",
  },
  hatchTab: {
    title: "हॅचरी विभाग डॅशबोर्ड",
    desc: "इनक्युबेटर अंडी, उबवणी दर आणि निघालेली पिल्ले ट्रॅकिंग PRO मध्ये उपलब्ध आहे.",
  },
  monthSpan: {
    title: "मासिक आकडेवारी व इतिहास",
    desc: "मागील महिन्यांची तुलना व मासिक आढावा पाहण्यासाठी PRO मध्ये अपग्रेड करा.",
  },
  batchForm: {
    title: "नवीन बॅच जोडा",
    desc: "पोल्ट्री बॅच आणि स्वयंचलित लसीकरण वेळापत्रक तयार करण्यासाठी PRO घ्या.",
  },
  customerForm: {
    title: "नवीन ग्राहक खातेवही",
    desc: "ग्राहकांची नावे, मोबाईल आणि उधारी खातेवही सांभाळण्यासाठी PRO घ्या.",
  },
  paymentForm: {
    title: "उधारी जमा रक्कम नोंद",
    desc: "ग्राहकांकडून उधारी वसुली आणि पावती ट्रॅकिंग PRO मध्ये उपलब्ध आहे.",
  },
  supplierPaymentForm: {
    title: "पुरवठादार पेमेंट नोंद",
    desc: "पुरवठादारांची देणी नोंदवण्यासाठी PRO मध्ये अपग्रेड करा.",
  },
  vaccineForm: {
    title: "लसीकरण आठवण जोडा",
    desc: "लस व औषधांच्या तारखा व आठवणी ठेवण्यासाठी PRO घ्या.",
  },
  weightForm: {
    title: "वजन नोंद भरा",
    desc: "बॅचचे सरासरी वजन व FCR नोंदवण्यासाठी PRO मध्ये अपग्रेड करा.",
  },
  hatchForm: {
    title: "हॅचरी नोंद भरा",
    desc: "इनक्युबेटर अंडी व पिल्ले नोंदी करण्यासाठी PRO घ्या.",
  },
};

export type PlanComparisonRow = {
  category: string;
  label: string;
  free: boolean | string;
  pro: boolean | string;
};

export const PLAN_COMPARISON: PlanComparisonRow[] = [
  { category: "दैनिक नोंदी", label: "रोजची अंडी, खाद्य वापर व मृत पक्षी नोंद", free: true, pro: true },
  { category: "दैनिक नोंदी", label: "खाद्य खरेदी, रोख विक्री व खर्च नोंद", free: true, pro: true },
  { category: "दैनिक नोंदी", label: "आजची कामे व साध्या आठवणी", free: true, pro: true },
  { category: "दैनिक नोंदी", label: "7 दिवसांचा अंडी उत्पादन चार्ट", free: true, pro: true },
  { category: "हिशोब व उधारी", label: "साधा विक्री, खर्च व नफा सारांश", free: true, pro: true },
  { category: "हिशोब व उधारी", label: "ग्राहक उधारी खातेवही व WhatsApp बिल", free: false, pro: true },
  { category: "हिशोब व उधारी", label: "पुरवठादार देणी व पेमेंट ट्रॅकिंग", free: false, pro: true },
  { category: "हिशोब व उधारी", label: "मासिक नफा-तोटा, FCR अहवाल व इतिहास", free: false, pro: true },
  { category: "हिशोब व उधारी", label: "PDF आणि CSV / Excel रिपोर्ट डाउनलोड", free: false, pro: true },
  { category: "फार्म व्यवस्थापन", label: "अनेक बॅचेस, वजन व मृत्यू कारण विश्लेषण", free: false, pro: true },
  { category: "फार्म व्यवस्थापन", label: "लसीकरण वेळापत्रक व आठवणी", free: false, pro: true },
  { category: "फार्म व्यवस्थापन", label: "मांस विभाग व हॅचरी / इनक्युबेटर ट्रॅकर", free: false, pro: true },
  { category: "फार्म व्यवस्थापन", label: "कामगार हजेरी व मल्टी-फार्म व्यवस्थापन", free: false, pro: true },
  { category: "डेटा सुरक्षा", label: "ऑफलाइन लोकल डेटा व JSON बॅकअप", free: true, pro: true },
  { category: "डेटा सुरक्षा", label: "स्वयंचलित क्लाउड बॅकअप (मोबाईलवर सुरक्षित)", free: false, pro: true },
  { category: "बोनस", label: "मराठी पोल्ट्री गाईड ई-बुक (वार्षिक प्लॅनसोबत)", free: false, pro: "वार्षिकसह मोफत" },
];

export const FORM_PRO_FEATURE: Partial<Record<string, ProFeatureKey>> = {
  batch: "batchForm",
  customer: "customerForm",
  payment: "paymentForm",
  supplierPayment: "supplierPaymentForm",
  vaccine: "vaccineForm",
  weight: "weightForm",
  hatch: "hatchForm",
};

export function isFormProOnly(kind: string): boolean {
  return kind in FORM_PRO_FEATURE;
}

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