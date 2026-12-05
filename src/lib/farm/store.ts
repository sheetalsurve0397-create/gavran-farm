import { useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS, emptyFarmData, type FarmData } from "./types";
import { scheduleForBatch } from "./vaccines";
import { demoFarm } from "./demo";
import { todayStr } from "./dates";
import type { Batch, Customer, Hatch, DailyEntry, FeedPurchase, Payment, Sale, Settings, VaccineDose } from "./types";

const STORAGE_KEY = "gavranfarm:data:v1";

let cache: FarmData | null = null;
let serverSnapshot: FarmData | null = null;
const listeners = new Set<() => void>();

// The farm's old number is swapped for the current default; any other number the user typed is kept.
function migrateSettings(s: FarmData["settings"]): FarmData["settings"] {
  return s.phone === "9922566472" ? { ...s, phone: DEFAULT_SETTINGS.phone } : s;
}

function normalize(raw: unknown): FarmData {
  const base = emptyFarmData();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<FarmData>;
  return {
    version: 1,
    settings: migrateSettings({ ...base.settings, ...(r.settings ?? {}) }),
    batches: Array.isArray(r.batches) ? r.batches : [],
    daily: Array.isArray(r.daily) ? r.daily : [],
    feedPurchases: Array.isArray(r.feedPurchases) ? r.feedPurchases : [],
    customers: Array.isArray(r.customers) ? r.customers : [],
    sales: Array.isArray(r.sales) ? r.sales : [],
    payments: Array.isArray(r.payments) ? r.payments : [],
    vaccines: Array.isArray(r.vaccines) ? r.vaccines : [],
    hatches: Array.isArray(r.hatches) ? r.hatches : [],
  };
}

function load(): FarmData {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cache = normalize(raw ? JSON.parse(raw) : null);
  } catch {
    cache = emptyFarmData();
  }
  return cache;
}

const changeListeners = new Set<(fromCloud: boolean) => void>();

/** Notified after every save; fromCloud is true when the change came from the account copy. */
export function onFarmChange(cb: (fromCloud: boolean) => void) {
  changeListeners.add(cb);
  return () => void changeListeners.delete(cb);
}

function commit(next: FarmData, fromCloud = false) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage full or blocked: keep the in-memory copy
  }
  listeners.forEach((l) => l());
  changeListeners.forEach((l) => l(fromCloud));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getServerSnapshot(): FarmData {
  if (!serverSnapshot) serverSnapshot = emptyFarmData();
  return serverSnapshot;
}

// Demo mode swaps what screens read for sample data; real records are untouched.
let demo: FarmData | null = null;
const demoListeners = new Set<() => void>();
export function setDemoMode(on: boolean) {
  demo = on ? demoFarm(todayStr()) : null;
  listeners.forEach((l) => l());
  demoListeners.forEach((l) => l());
}
export function useDemoMode(): boolean {
  return useSyncExternalStore(
    (cb) => { demoListeners.add(cb); return () => void demoListeners.delete(cb); },
    () => demo !== null,
    () => false,
  );
}
const read = () => demo ?? load();

export function useFarm(): FarmData {
  return useSyncExternalStore(subscribe, read, getServerSnapshot);
}

const uid = () => crypto.randomUUID();

type Without<T> = Omit<T, "id">;
type Patch<T> = Partial<Omit<T, "id">>;

function patchList<T extends { id: string }>(xs: T[], id: string, patch: Patch<T>): T[] {
  return xs.map((x) => (x.id === id ? { ...x, ...patch } : x));
}

export const farm = {
  updateSettings(s: Partial<Settings>) {
    const d = load();
    commit({ ...d, settings: { ...d.settings, ...s } });
  },
  addBatch(b: Without<Batch>, withSchedule: boolean) {
    const d = load();
    const batch: Batch = { ...b, id: uid() };
    const doses: VaccineDose[] = withSchedule
      ? scheduleForBatch(b.startDate, b.ageAtStartDays).map((s) => ({
          id: uid(),
          batchId: batch.id,
          name: s.name,
          dueDate: s.dueDate,
          doneDate: "",
          note: "",
        }))
      : [];
    commit({ ...d, batches: [...d.batches, batch], vaccines: [...d.vaccines, ...doses] });
  },
  updateBatch(id: string, p: Patch<Batch>) {
    const d = load();
    commit({ ...d, batches: patchList(d.batches, id, p) });
  },
  deleteBatch(id: string) {
    const d = load();
    commit({
      ...d,
      batches: d.batches.filter((b) => b.id !== id),
      vaccines: d.vaccines.filter((v) => v.batchId !== id),
    });
  },
  addDaily(e: Without<DailyEntry>) {
    const d = load();
    commit({ ...d, daily: [...d.daily, { ...e, id: uid() }] });
  },
  updateDaily(id: string, p: Patch<DailyEntry>) {
    const d = load();
    commit({ ...d, daily: patchList(d.daily, id, p) });
  },
  deleteDaily(id: string) {
    const d = load();
    commit({ ...d, daily: d.daily.filter((x) => x.id !== id) });
  },
  addFeedPurchase(p: Without<FeedPurchase>) {
    const d = load();
    commit({ ...d, feedPurchases: [...d.feedPurchases, { ...p, id: uid() }] });
  },
  updateFeedPurchase(id: string, p: Patch<FeedPurchase>) {
    const d = load();
    commit({ ...d, feedPurchases: patchList(d.feedPurchases, id, p) });
  },
  deleteFeedPurchase(id: string) {
    const d = load();
    commit({ ...d, feedPurchases: d.feedPurchases.filter((x) => x.id !== id) });
  },
  addCustomer(c: Without<Customer>): string {
    const d = load();
    const id = uid();
    commit({ ...d, customers: [...d.customers, { ...c, id }] });
    return id;
  },
  updateCustomer(id: string, p: Patch<Customer>) {
    const d = load();
    commit({ ...d, customers: patchList(d.customers, id, p) });
  },
  deleteCustomer(id: string) {
    const d = load();
    commit({
      ...d,
      customers: d.customers.filter((c) => c.id !== id),
      sales: d.sales.filter((s) => s.customerId !== id),
      payments: d.payments.filter((p) => p.customerId !== id),
    });
  },
  addSale(s: Without<Sale>) {
    const d = load();
    commit({ ...d, sales: [...d.sales, { ...s, id: uid() }] });
  },
  updateSale(id: string, p: Patch<Sale>) {
    const d = load();
    commit({ ...d, sales: patchList(d.sales, id, p) });
  },
  deleteSale(id: string) {
    const d = load();
    commit({ ...d, sales: d.sales.filter((x) => x.id !== id) });
  },
  addPayment(p: Without<Payment>) {
    const d = load();
    commit({ ...d, payments: [...d.payments, { ...p, id: uid() }] });
  },
  updatePayment(id: string, p: Patch<Payment>) {
    const d = load();
    commit({ ...d, payments: patchList(d.payments, id, p) });
  },
  deletePayment(id: string) {
    const d = load();
    commit({ ...d, payments: d.payments.filter((x) => x.id !== id) });
  },
  addVaccine(v: Without<VaccineDose>) {
    const d = load();
    commit({ ...d, vaccines: [...d.vaccines, { ...v, id: uid() }] });
  },
  updateVaccine(id: string, p: Patch<VaccineDose>) {
    const d = load();
    commit({ ...d, vaccines: patchList(d.vaccines, id, p) });
  },
  setVaccineDone(id: string, doneDate: string) {
    const d = load();
    commit({ ...d, vaccines: d.vaccines.map((v) => (v.id === id ? { ...v, doneDate } : v)) });
  },
  deleteVaccine(id: string) {
    const d = load();
    commit({ ...d, vaccines: d.vaccines.filter((x) => x.id !== id) });
  },
  addHatch(h: Without<Hatch>) {
    const d = load();
    commit({ ...d, hatches: [...d.hatches, { ...h, id: uid() }] });
  },
  updateHatch(id: string, p: Patch<Hatch>) {
    const d = load();
    commit({ ...d, hatches: patchList(d.hatches, id, p) });
  },
  deleteHatch(id: string) {
    const d = load();
    commit({ ...d, hatches: d.hatches.filter((x) => x.id !== id) });
  },
  /** Current data, for the account sync. */
  snapshot(): FarmData {
    return load();
  },
  /** Replace local data with the copy saved in the farmer's account. */
  replaceFromCloud(raw: unknown) {
    commit(normalize(raw), true);
  },
  exportJson(): string {
    return JSON.stringify(load(), null, 2);
  },
  importJson(text: string) {
    commit(normalize(JSON.parse(text)));
  },
  reset() {
    commit(emptyFarmData());
  },
};
