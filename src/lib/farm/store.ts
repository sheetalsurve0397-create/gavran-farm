import { useSyncExternalStore } from "react";
import { emptyFarmData, type FarmData } from "./types";
import { scheduleForBatch } from "./vaccines";
import type { Batch, Customer, DailyEntry, FeedPurchase, Payment, Sale, Settings, VaccineDose } from "./types";

const STORAGE_KEY = "gavranfarm:data:v1";

let cache: FarmData | null = null;
let serverSnapshot: FarmData | null = null;
const listeners = new Set<() => void>();

function normalize(raw: unknown): FarmData {
  const base = emptyFarmData();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<FarmData>;
  return {
    version: 1,
    settings: { ...base.settings, ...(r.settings ?? {}) },
    batches: Array.isArray(r.batches) ? r.batches : [],
    daily: Array.isArray(r.daily) ? r.daily : [],
    feedPurchases: Array.isArray(r.feedPurchases) ? r.feedPurchases : [],
    customers: Array.isArray(r.customers) ? r.customers : [],
    sales: Array.isArray(r.sales) ? r.sales : [],
    payments: Array.isArray(r.payments) ? r.payments : [],
    vaccines: Array.isArray(r.vaccines) ? r.vaccines : [],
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

function commit(next: FarmData) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage full or blocked: keep the in-memory copy
  }
  listeners.forEach((l) => l());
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

export function useFarm(): FarmData {
  return useSyncExternalStore(subscribe, load, getServerSnapshot);
}

const uid = () => crypto.randomUUID();

type Without<T> = Omit<T, "id">;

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
  deleteDaily(id: string) {
    const d = load();
    commit({ ...d, daily: d.daily.filter((x) => x.id !== id) });
  },
  addFeedPurchase(p: Without<FeedPurchase>) {
    const d = load();
    commit({ ...d, feedPurchases: [...d.feedPurchases, { ...p, id: uid() }] });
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
  deleteSale(id: string) {
    const d = load();
    commit({ ...d, sales: d.sales.filter((x) => x.id !== id) });
  },
  addPayment(p: Without<Payment>) {
    const d = load();
    commit({ ...d, payments: [...d.payments, { ...p, id: uid() }] });
  },
  deletePayment(id: string) {
    const d = load();
    commit({ ...d, payments: d.payments.filter((x) => x.id !== id) });
  },
  addVaccine(v: Without<VaccineDose>) {
    const d = load();
    commit({ ...d, vaccines: [...d.vaccines, { ...v, id: uid() }] });
  },
  setVaccineDone(id: string, doneDate: string) {
    const d = load();
    commit({ ...d, vaccines: d.vaccines.map((v) => (v.id === id ? { ...v, doneDate } : v)) });
  },
  deleteVaccine(id: string) {
    const d = load();
    commit({ ...d, vaccines: d.vaccines.filter((x) => x.id !== id) });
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
