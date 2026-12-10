export type BatchKind = "meat" | "egg";
export const BATCH_KIND_LABELS: Record<BatchKind, string> = {
  meat: "गावरान वजन बॅच",
  egg: "गावरान अंडी बॅच",
};

export type Batch = {
  id: string;
  name: string;
  breed: string;
  /** Date the batch arrived on the farm, YYYY-MM-DD */
  startDate: string;
  /** Bird age in days on startDate */
  ageAtStartDays: number;
  birdCount: number;
  status?: "active" | "completed";
  /** "meat" = गावरान वजन बॅच, "egg" = गावरान अंडी बॅच; old batches without it count as meat */
  kind?: BatchKind;
  /** Weighings, oldest first; the last one is the batch's current weight */
  weights?: { date: string; g: number }[];
  avgWeightG?: number;
  purchaseCost?: number;
  note: string;
};

export type DailyEntry = {
  id: string;
  date: string;
  /** "" when not tied to a batch */
  batchId: string;
  eggs: number;
  brokenEggs: number;
  homeEggs?: number;
  feedUsedKg: number;
  feedType?: string;
  mortality: number;
  note: string;
};

export type FeedPurchase = {
  id: string;
  date: string;
  feedType: string;
  qtyKg: number;
  ratePerKg: number;
  total: number;
  /** Amount paid at purchase; when omitted, treated as fully paid */
  paid?: number;
  supplier: string;
};

export type Expense = {
  id: string;
  date: string;
  category: string;
  title: string;
  amount: number;
  paid: number;
  supplier: string;
  note: string;
};

export type SupplierPayment = {
  id: string;
  date: string;
  supplier: string;
  amount: number;
  note: string;
};

export type FarmTask = {
  id: string;
  title: string;
  dueDate: string;
  doneDate: string;
  note: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  village: string;
};

export type SaleItem = "eggs" | "birds" | "manure" | "other";

export type Sale = {
  id: string;
  date: string;
  /** "" for a walk-in cash sale */
  customerId: string;
  item: SaleItem;
  /** "" unless item is birds */
  batchId: string;
  qty: number;
  rate: number;
  total: number;
  paid: number;
  note: string;
};

export type Payment = {
  id: string;
  date: string;
  customerId: string;
  amount: number;
  note: string;
};

export type VaccineDose = {
  id: string;
  batchId: string;
  name: string;
  dueDate: string;
  /** "" while pending */
  doneDate: string;
  note: string;
};

export type FarmType = "मिश्र फार्म" | "अंडी फार्म" | "मांस फार्म";

export type Settings = {
  farmName: string;
  village: string;
  ownerName: string;
  phone: string;
  upiId: string;
  /** Birds on the farm that belong to no batch */
  looseBirds?: number;
  farmType?: FarmType;
};

export type FarmData = {
  version: 1;
  settings: Settings;
  batches: Batch[];
  daily: DailyEntry[];
  feedPurchases: FeedPurchase[];
  expenses?: Expense[];
  supplierPayments?: SupplierPayment[];
  tasks?: FarmTask[];
  customers: Customer[];
  sales: Sale[];
  payments: Payment[];
  vaccines: VaccineDose[];
  hatches: Hatch[];
};

/** One incubator run: eggs set on a date and how many chicks hatched. */
export type Hatch = {
  id: string;
  setDate: string;
  eggsSet: number;
  hatched: number;
  note: string;
};

export const DEFAULT_SETTINGS: Settings = {
  farmName: "माझा पोल्ट्री फार्म",
  village: "मु. पो. वाडीकोतावडे, ता. पाटण, जि. सातारा",
  ownerName: "",
  phone: "9185266472",
  upiId: "sheetalsurve0397@okaxis",
};

export function emptyFarmData(): FarmData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    batches: [],
    daily: [],
    feedPurchases: [],
    expenses: [],
    supplierPayments: [],
    tasks: [],
    customers: [],
    sales: [],
    payments: [],
    vaccines: [],
    hatches: [],
  };
}

export const SALE_ITEM_LABELS: Record<SaleItem, string> = {
  eggs: "अंडी",
  birds: "पक्षी",
  manure: "कोंबडी खत",
  other: "इतर",
};

export const SALE_ITEM_UNITS: Record<SaleItem, string> = {
  eggs: "नग",
  birds: "पक्षी",
  manure: "पोती",
  other: "नग",
};

export const SALE_ITEM_LABELS_HI: Record<SaleItem, string> = {
  eggs: "अंडे",
  birds: "पक्षी",
  manure: "मुर्गी खाद",
  other: "अन्य",
};

export const SALE_ITEM_UNITS_HI: Record<SaleItem, string> = {
  eggs: "नग",
  birds: "पक्षी",
  manure: "बोरी",
  other: "नग",
};

export const SALE_ITEM_LABELS_EN: Record<SaleItem, string> = {
  eggs: "Eggs",
  birds: "Birds",
  manure: "Chicken manure",
  other: "Other",
};

export const SALE_ITEM_UNITS_EN: Record<SaleItem, string> = {
  eggs: "pcs",
  birds: "birds",
  manure: "bags",
  other: "pcs",
};

export function saleItemLabel(item: SaleItem, lang: "mr" | "hi" | "en"): string {
  if (lang === "en") return SALE_ITEM_LABELS_EN[item];
  if (lang === "hi") return SALE_ITEM_LABELS_HI[item];
  return SALE_ITEM_LABELS[item];
}

export function saleItemUnit(item: SaleItem, lang: "mr" | "hi" | "en"): string {
  if (lang === "en") return SALE_ITEM_UNITS_EN[item];
  if (lang === "hi") return SALE_ITEM_UNITS_HI[item];
  return SALE_ITEM_UNITS[item];
}
