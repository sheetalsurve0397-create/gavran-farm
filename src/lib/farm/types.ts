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

export const MORTALITY_CAUSES = [
  "अज्ञात",
  "रानीखेत (RD)",
  "गंबोरो",
  "सर्दी / खोकला",
  "उन्हाळा / उष्णता",
  "खाद्य / विषबाधा",
  "जखम / इतर",
] as const;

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
  /** Optional reason recorded when mortality > 0 */
  mortalityCause?: string;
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

export type FarmType =
  | "मिश्रित कुक्कुटपालन"
  | "अंडी उत्पादन"
  | "ब्रॉयलर"
  | "मिश्र फार्म"
  | "अंडी फार्म"
  | "मांस फार्म";

export const FARM_TYPE_OPTIONS: { value: FarmType; label: string }[] = [
  { value: "मिश्रित कुक्कुटपालन", label: "मिश्रित कुक्कुटपालन" },
  { value: "अंडी उत्पादन", label: "अंडी उत्पादन" },
  { value: "ब्रॉयलर", label: "ब्रॉयलर" },
];

export function displayFarmType(ft?: FarmType): string {
  if (!ft) return "मिश्रित कुक्कुटपालन";
  if (ft === "मिश्र फार्म") return "मिश्रित कुक्कुटपालन";
  if (ft === "अंडी फार्म") return "अंडी उत्पादन";
  if (ft === "मांस फार्म") return "ब्रॉयलर";
  return ft;
}

export type Settings = {
  farmName: string;
  village: string;
  ownerName: string;
  phone: string;
  upiId: string;
  /** Birds on the farm that belong to no batch */
  looseBirds?: number;
  farmType?: FarmType;
  /** Default sale rates used to prefill new sales */
  defaultEggRate?: number;
  defaultBirdRate?: number;
  /** Opening stock & money balances used as baseline */
  openingBirds?: number;
  openingEggs?: number;
  openingFeedKg?: number;
  openingCash?: number;
  openingBank?: number;
};

export type TransferDirection = "cash_to_bank" | "bank_to_cash";

export type MoneyTransfer = {
  id: string;
  date: string;
  direction: TransferDirection;
  amount: number;
  note: string;
};

export type CorrectionAction = "edit" | "delete";

export type CorrectionLogEntry = {
  id: string;
  /** ISO date YYYY-MM-DD when the correction/cancellation happened */
  date: string;
  /** Short ID or full ID of the original record */
  originalEntryId: string;
  /** Category label (e.g., रोजची नोंद, विक्री, खर्च) */
  entryType: string;
  action: CorrectionAction;
  reason: string;
};

export type WorkerSalaryMode = "monthly" | "daily";

export type Worker = {
  id: string;
  name: string;
  phone: string;
  salaryMode: WorkerSalaryMode;
  /** Monthly salary when salaryMode is "monthly", or daily wage when "daily" */
  rate: number;
  note: string;
};

export type WorkerEntryKind = "present" | "absent" | "advance" | "salary";

export type WorkerEntry = {
  id: string;
  workerId: string;
  date: string;
  kind: WorkerEntryKind;
  /** Used for "advance" and "salary"; 0 for attendance marks */
  amount: number;
  note: string;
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
  workers?: Worker[];
  workerEntries?: WorkerEntry[];
  transfers?: MoneyTransfer[];
  correctionLog?: CorrectionLogEntry[];
};

/** One incubator run: eggs set on a date and how many chicks hatched. */
export type Hatch = {
  id: string;
  setDate: string;
  eggsSet: number;
  hatched: number;
  note: string;
  /** True when eggs were bought externally instead of taken from farm egg stock. */
  externalEggs?: boolean;
  /** "completed" marks a run finished even when 0 chicks hatched. */
  status?: "active" | "completed";
};

export const DEFAULT_SETTINGS: Settings = {
  farmName: "माझा पोल्ट्री फार्म",
  village: "",
  ownerName: "",
  phone: "",
  upiId: "",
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
    workers: [],
    workerEntries: [],
    transfers: [],
    correctionLog: [],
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
