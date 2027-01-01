import { useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS, emptyFarmData, type FarmData } from "./types";
import { scheduleForBatch } from "./vaccines";
import { demoFarm } from "./demo";
import { todayStr } from "./dates";
import type {
  Batch,
  CorrectionAction,
  CorrectionLogEntry,
  Customer,
  Expense,
  FarmTask,
  Hatch,
  DailyEntry,
  FeedPurchase,
  MoneyTransfer,
  Payment,
  Sale,
  Settings,
  SupplierPayment,
  VaccineDose,
  Worker,
  WorkerEntry,
} from "./types";

const STORAGE_KEY = "gavranfarm:data:v1";
const FARMS_META_KEY = "gavranfarm:farms:v1";

export type FarmProfile = {
  id: string;
  name: string;
  storageKey: string;
};

type FarmsMeta = {
  activeId: string;
  farms: FarmProfile[];
};

const DEFAULT_FARMS_META: FarmsMeta = {
  activeId: "default",
  farms: [{ id: "default", name: DEFAULT_SETTINGS.farmName, storageKey: STORAGE_KEY }],
};

let cache: FarmData | null = null;
let serverSnapshot: FarmData | null = null;
let farmsMetaCache: FarmsMeta | null = null;
const listeners = new Set<() => void>();
const metaListeners = new Set<() => void>();

export function readFarmsMeta(): FarmsMeta {
  if (typeof window === "undefined") return DEFAULT_FARMS_META;
  if (farmsMetaCache) return farmsMetaCache;
  try {
    const raw = window.localStorage.getItem(FARMS_META_KEY);
    if (!raw) {
      farmsMetaCache = DEFAULT_FARMS_META;
      return farmsMetaCache;
    }
    const parsed = JSON.parse(raw) as Partial<FarmsMeta>;
    if (!Array.isArray(parsed.farms) || parsed.farms.length === 0) {
      farmsMetaCache = DEFAULT_FARMS_META;
      return farmsMetaCache;
    }
    const activeId =
      parsed.activeId && parsed.farms.some((f) => f.id === parsed.activeId)
        ? parsed.activeId
        : (parsed.farms[0]?.id ?? "default");
    farmsMetaCache = { activeId, farms: parsed.farms };
    return farmsMetaCache;
  } catch {
    farmsMetaCache = DEFAULT_FARMS_META;
    return farmsMetaCache;
  }
}

function writeFarmsMeta(meta: FarmsMeta) {
  farmsMetaCache = meta;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FARMS_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage errors
  }
  metaListeners.forEach((l) => l());
}

function activeStorageKey(): string {
  const meta = readFarmsMeta();
  return meta.farms.find((f) => f.id === meta.activeId)?.storageKey ?? STORAGE_KEY;
}

export function getFarmsServerSnapshot(): FarmsMeta {
  return DEFAULT_FARMS_META;
}

function subscribeFarmsMeta(cb: () => void) {
  metaListeners.add(cb);
  return () => void metaListeners.delete(cb);
}

export function useFarms(): FarmsMeta {
  return useSyncExternalStore(subscribeFarmsMeta, readFarmsMeta, getFarmsServerSnapshot);
}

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
    expenses: Array.isArray(r.expenses) ? r.expenses : [],
    supplierPayments: Array.isArray(r.supplierPayments) ? r.supplierPayments : [],
    tasks: Array.isArray(r.tasks) ? r.tasks : [],
    customers: Array.isArray(r.customers) ? r.customers : [],
    sales: Array.isArray(r.sales) ? r.sales : [],
    payments: Array.isArray(r.payments) ? r.payments : [],
    vaccines: Array.isArray(r.vaccines) ? r.vaccines : [],
    hatches: Array.isArray(r.hatches) ? r.hatches : [],
    workers: Array.isArray(r.workers) ? r.workers : [],
    workerEntries: Array.isArray(r.workerEntries) ? r.workerEntries : [],
    transfers: Array.isArray(r.transfers) ? r.transfers : [],
    correctionLog: Array.isArray(r.correctionLog) ? r.correctionLog : [],
  };
}

function load(): FarmData {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(activeStorageKey());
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
  if (demo !== null && !fromCloud) {
    demo = next;
    listeners.forEach((l) => l());
    return;
  }
  cache = next;
  try {
    window.localStorage.setItem(activeStorageKey(), JSON.stringify(next));
    const meta = readFarmsMeta();
    const cur = meta.farms.find((f) => f.id === meta.activeId);
    if (cur && next.settings.farmName && cur.name !== next.settings.farmName) {
      writeFarmsMeta({
        ...meta,
        farms: meta.farms.map((f) =>
          f.id === meta.activeId ? { ...f, name: next.settings.farmName } : f,
        ),
      });
    }
  } catch {
    // storage full or blocked: keep the in-memory copy
  }
  listeners.forEach((l) => l());
  changeListeners.forEach((l) => l(fromCloud));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === activeStorageKey() || e.key === FARMS_META_KEY) {
      cache = null;
      farmsMetaCache = null;
      cb();
      metaListeners.forEach((l) => l());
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
    (cb) => {
      demoListeners.add(cb);
      return () => void demoListeners.delete(cb);
    },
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

function appendCorrection(
  d: FarmData,
  originalEntryId: string,
  entryType: string,
  action: CorrectionAction,
  reason?: string,
): CorrectionLogEntry[] {
  const cleanReason =
    reason?.trim() || (action === "delete" ? "नोंद काढली / रद्द केली" : "नोंद संपादित / दुरुस्त केली");
  const entry: CorrectionLogEntry = {
    id: uid(),
    date: todayStr(),
    originalEntryId,
    entryType,
    action,
    reason: cleanReason,
  };
  return [entry, ...(d.correctionLog ?? [])].slice(0, 200);
}

export const farm = {
  logCorrection(
    originalEntryId: string,
    entryType: string,
    action: CorrectionAction,
    reason?: string,
  ) {
    const d = read();
    commit({
      ...d,
      correctionLog: appendCorrection(d, originalEntryId, entryType, action, reason),
    });
  },
  switchFarm(id: string) {
    const meta = readFarmsMeta();
    if (!meta.farms.some((f) => f.id === id)) return;
    cache = null;
    writeFarmsMeta({ ...meta, activeId: id });
    listeners.forEach((l) => l());
    changeListeners.forEach((l) => l(false));
  },
  addFarm(name: string, village = "") {
    const clean = name.trim() || "नवीन फार्म";
    const meta = readFarmsMeta();
    const curData = load();
    const syncedFarms = meta.farms.map((f) =>
      f.id === meta.activeId ? { ...f, name: curData.settings.farmName || f.name } : f,
    );
    const id = uid();
    const storageKey = `gavranfarm:data:farm:${id}`;
    const nextData: FarmData = {
      ...emptyFarmData(),
      settings: {
        ...DEFAULT_SETTINGS,
        farmName: clean,
        village: village.trim() || DEFAULT_SETTINGS.village,
      },
    };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextData));
    } catch {
      // ignore storage errors
    }
    cache = nextData;
    writeFarmsMeta({
      activeId: id,
      farms: [...syncedFarms, { id, name: clean, storageKey }],
    });
    listeners.forEach((l) => l());
    changeListeners.forEach((l) => l(false));
    return id;
  },
  renameFarm(id: string, name: string) {
    const clean = name.trim();
    if (!clean) return;
    const meta = readFarmsMeta();
    const target = meta.farms.find((f) => f.id === id);
    if (!target) return;
    if (id === meta.activeId) {
      const d = load();
      commit({ ...d, settings: { ...d.settings, farmName: clean } });
      return;
    }
    try {
      const raw = window.localStorage.getItem(target.storageKey);
      const data = normalize(raw ? JSON.parse(raw) : null);
      window.localStorage.setItem(
        target.storageKey,
        JSON.stringify({ ...data, settings: { ...data.settings, farmName: clean } }),
      );
    } catch {
      // ignore storage errors
    }
    writeFarmsMeta({
      ...meta,
      farms: meta.farms.map((f) => (f.id === id ? { ...f, name: clean } : f)),
    });
    changeListeners.forEach((l) => l(false));
  },
  deleteFarm(id: string): boolean {
    const meta = readFarmsMeta();
    if (meta.farms.length <= 1) return false;
    const target = meta.farms.find((f) => f.id === id);
    if (!target) return false;
    const remaining = meta.farms.filter((f) => f.id !== id);
    const nextActiveId = meta.activeId === id ? remaining[0]!.id : meta.activeId;
    try {
      window.localStorage.removeItem(target.storageKey);
    } catch {
      // ignore storage errors
    }
    if (meta.activeId === id) cache = null;
    writeFarmsMeta({ activeId: nextActiveId, farms: remaining });
    listeners.forEach((l) => l());
    changeListeners.forEach((l) => l(false));
    return true;
  },
  updateSettings(s: Partial<Settings>) {
    const d = read();
    commit({ ...d, settings: { ...d.settings, ...s } });
  },
  addBatch(b: Without<Batch>, withSchedule: boolean) {
    const d = read();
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
    const d = read();
    commit({ ...d, batches: patchList(d.batches, id, p) });
  },
  deleteBatch(id: string) {
    const d = read();
    commit({
      ...d,
      batches: d.batches.filter((b) => b.id !== id),
      vaccines: d.vaccines.filter((v) => v.batchId !== id),
    });
  },
  addDaily(e: Without<DailyEntry>) {
    const d = read();
    commit({ ...d, daily: [...d.daily, { ...e, id: uid() }] });
  },
  updateDaily(id: string, p: Patch<DailyEntry>, reason?: string) {
    const d = read();
    commit({
      ...d,
      daily: patchList(d.daily, id, p),
      correctionLog: appendCorrection(d, id, "रोजची नोंद", "edit", reason),
    });
  },
  deleteDaily(id: string, reason?: string) {
    const d = read();
    commit({
      ...d,
      daily: d.daily.filter((x) => x.id !== id),
      correctionLog: appendCorrection(d, id, "रोजची नोंद", "delete", reason),
    });
  },
  addFeedPurchase(p: Without<FeedPurchase>) {
    const d = read();
    commit({ ...d, feedPurchases: [...d.feedPurchases, { ...p, id: uid() }] });
  },
  updateFeedPurchase(id: string, p: Patch<FeedPurchase>, reason?: string) {
    const d = read();
    commit({
      ...d,
      feedPurchases: patchList(d.feedPurchases, id, p),
      correctionLog: appendCorrection(d, id, "खाद्य खरेदी", "edit", reason),
    });
  },
  deleteFeedPurchase(id: string, reason?: string) {
    const d = read();
    commit({
      ...d,
      feedPurchases: d.feedPurchases.filter((x) => x.id !== id),
      correctionLog: appendCorrection(d, id, "खाद्य खरेदी", "delete", reason),
    });
  },
  addExpense(e: Without<Expense>) {
    const d = read();
    commit({ ...d, expenses: [...(d.expenses ?? []), { ...e, id: uid() }] });
  },
  updateExpense(id: string, p: Patch<Expense>, reason?: string) {
    const d = read();
    commit({
      ...d,
      expenses: patchList(d.expenses ?? [], id, p),
      correctionLog: appendCorrection(d, id, "खरेदी / खर्च", "edit", reason),
    });
  },
  deleteExpense(id: string, reason?: string) {
    const d = read();
    commit({
      ...d,
      expenses: (d.expenses ?? []).filter((x) => x.id !== id),
      correctionLog: appendCorrection(d, id, "खरेदी / खर्च", "delete", reason),
    });
  },
  addSupplierPayment(sp: Without<SupplierPayment>) {
    const d = read();
    commit({ ...d, supplierPayments: [...(d.supplierPayments ?? []), { ...sp, id: uid() }] });
  },
  updateSupplierPayment(id: string, p: Patch<SupplierPayment>, reason?: string) {
    const d = read();
    commit({
      ...d,
      supplierPayments: patchList(d.supplierPayments ?? [], id, p),
      correctionLog: appendCorrection(d, id, "पुरवठादार पेमेंट", "edit", reason),
    });
  },
  deleteSupplierPayment(id: string, reason?: string) {
    const d = read();
    commit({
      ...d,
      supplierPayments: (d.supplierPayments ?? []).filter((x) => x.id !== id),
      correctionLog: appendCorrection(d, id, "पुरवठादार पेमेंट", "delete", reason),
    });
  },
  addTask(t: Without<FarmTask>) {
    const d = read();
    commit({ ...d, tasks: [...(d.tasks ?? []), { ...t, id: uid() }] });
  },
  updateTask(id: string, p: Patch<FarmTask>) {
    const d = read();
    commit({ ...d, tasks: patchList(d.tasks ?? [], id, p) });
  },
  setTaskDone(id: string, doneDate: string) {
    const d = read();
    commit({ ...d, tasks: (d.tasks ?? []).map((t) => (t.id === id ? { ...t, doneDate } : t)) });
  },
  postponeTask(id: string, dueDate: string) {
    const d = read();
    commit({ ...d, tasks: (d.tasks ?? []).map((t) => (t.id === id ? { ...t, dueDate } : t)) });
  },
  deleteTask(id: string) {
    const d = read();
    commit({ ...d, tasks: (d.tasks ?? []).filter((t) => t.id !== id) });
  },
  addCustomer(c: Without<Customer>): string {
    const d = read();
    const id = uid();
    commit({ ...d, customers: [...d.customers, { ...c, id }] });
    return id;
  },
  updateCustomer(id: string, p: Patch<Customer>) {
    const d = read();
    commit({ ...d, customers: patchList(d.customers, id, p) });
  },
  deleteCustomer(id: string) {
    const d = read();
    commit({
      ...d,
      customers: d.customers.filter((c) => c.id !== id),
      sales: d.sales.filter((s) => s.customerId !== id),
      payments: d.payments.filter((p) => p.customerId !== id),
    });
  },
  addSale(s: Without<Sale>) {
    const d = read();
    commit({ ...d, sales: [...d.sales, { ...s, id: uid() }] });
  },
  updateSale(id: string, p: Patch<Sale>, reason?: string) {
    const d = read();
    commit({
      ...d,
      sales: patchList(d.sales, id, p),
      correctionLog: appendCorrection(d, id, "विक्री", "edit", reason),
    });
  },
  deleteSale(id: string, reason?: string) {
    const d = read();
    commit({
      ...d,
      sales: d.sales.filter((x) => x.id !== id),
      correctionLog: appendCorrection(d, id, "विक्री", "delete", reason),
    });
  },
  addPayment(p: Without<Payment>) {
    const d = read();
    commit({ ...d, payments: [...d.payments, { ...p, id: uid() }] });
  },
  updatePayment(id: string, p: Patch<Payment>, reason?: string) {
    const d = read();
    commit({
      ...d,
      payments: patchList(d.payments, id, p),
      correctionLog: appendCorrection(d, id, "उधारी जमा", "edit", reason),
    });
  },
  deletePayment(id: string, reason?: string) {
    const d = read();
    commit({
      ...d,
      payments: d.payments.filter((x) => x.id !== id),
      correctionLog: appendCorrection(d, id, "उधारी जमा", "delete", reason),
    });
  },
  addVaccine(v: Without<VaccineDose>) {
    const d = read();
    commit({ ...d, vaccines: [...d.vaccines, { ...v, id: uid() }] });
  },
  updateVaccine(id: string, p: Patch<VaccineDose>) {
    const d = read();
    commit({ ...d, vaccines: patchList(d.vaccines, id, p) });
  },
  setVaccineDone(id: string, doneDate: string) {
    const d = read();
    commit({ ...d, vaccines: d.vaccines.map((v) => (v.id === id ? { ...v, doneDate } : v)) });
  },
  postponeVaccine(id: string, dueDate: string) {
    const d = read();
    commit({ ...d, vaccines: d.vaccines.map((v) => (v.id === id ? { ...v, dueDate } : v)) });
  },
  deleteVaccine(id: string) {
    const d = read();
    commit({ ...d, vaccines: d.vaccines.filter((x) => x.id !== id) });
  },
  addHatch(h: Without<Hatch>) {
    const d = read();
    commit({ ...d, hatches: [...d.hatches, { ...h, id: uid() }] });
  },
  updateHatch(id: string, p: Patch<Hatch>, reason?: string) {
    const d = read();
    commit({
      ...d,
      hatches: patchList(d.hatches, id, p),
      correctionLog: appendCorrection(d, id, "उबवणी / हॅचरी", "edit", reason),
    });
  },
  deleteHatch(id: string, reason?: string) {
    const d = read();
    commit({
      ...d,
      hatches: d.hatches.filter((x) => x.id !== id),
      correctionLog: appendCorrection(d, id, "उबवणी / हॅचरी", "delete", reason),
    });
  },
  addTransfer(t: Without<MoneyTransfer>) {
    const d = read();
    commit({ ...d, transfers: [...(d.transfers ?? []), { ...t, id: uid() }] });
  },
  updateTransfer(id: string, p: Patch<MoneyTransfer>, reason?: string) {
    const d = read();
    commit({
      ...d,
      transfers: patchList(d.transfers ?? [], id, p),
      correctionLog: appendCorrection(d, id, "पैसे हस्तांतरण", "edit", reason),
    });
  },
  deleteTransfer(id: string, reason?: string) {
    const d = read();
    commit({
      ...d,
      transfers: (d.transfers ?? []).filter((x) => x.id !== id),
      correctionLog: appendCorrection(d, id, "पैसे हस्तांतरण", "delete", reason),
    });
  },
  addWorker(w: Without<Worker>): string {
    const d = read();
    const id = uid();
    commit({ ...d, workers: [...(d.workers ?? []), { ...w, id }] });
    return id;
  },
  updateWorker(id: string, p: Patch<Worker>) {
    const d = read();
    commit({ ...d, workers: patchList(d.workers ?? [], id, p) });
  },
  deleteWorker(id: string) {
    const d = read();
    commit({
      ...d,
      workers: (d.workers ?? []).filter((w) => w.id !== id),
      workerEntries: (d.workerEntries ?? []).filter((e) => e.workerId !== id),
    });
  },
  addWorkerEntry(e: Without<WorkerEntry>) {
    const d = read();
    commit({ ...d, workerEntries: [...(d.workerEntries ?? []), { ...e, id: uid() }] });
  },
  updateWorkerEntry(id: string, p: Patch<WorkerEntry>) {
    const d = read();
    commit({ ...d, workerEntries: patchList(d.workerEntries ?? [], id, p) });
  },
  deleteWorkerEntry(id: string) {
    const d = read();
    commit({ ...d, workerEntries: (d.workerEntries ?? []).filter((e) => e.id !== id) });
  },
  /** Current data, for the account sync. */
  snapshot(): FarmData {
    return load();
  },
  /** Snapshot of all farm profiles and their records for multi-farm cloud sync. */
  snapshotAll(): {
    bundleVersion: 2;
    activeId: string;
    farms: FarmProfile[];
    dataByFarmId: Record<string, FarmData>;
  } {
    const meta = readFarmsMeta();
    const dataByFarmId: Record<string, FarmData> = {};
    for (const f of meta.farms) {
      if (f.id === meta.activeId) {
        dataByFarmId[f.id] = load();
        continue;
      }
      try {
        const raw = window.localStorage.getItem(f.storageKey);
        dataByFarmId[f.id] = normalize(raw ? JSON.parse(raw) : null);
      } catch {
        dataByFarmId[f.id] = emptyFarmData();
      }
    }
    return {
      bundleVersion: 2,
      activeId: meta.activeId,
      farms: meta.farms,
      dataByFarmId,
    };
  },
  /** Replace local data with the copy saved in the farmer's account. */
  replaceFromCloud(raw: unknown) {
    commit(normalize(raw), true);
  },
  /** Replace all local farms from a v2 cloud sync bundle, or fall back to legacy single-farm data. */
  replaceAllFromCloud(raw: unknown) {
    if (
      raw &&
      typeof raw === "object" &&
      (raw as { bundleVersion?: unknown }).bundleVersion === 2 &&
      Array.isArray((raw as { farms?: unknown }).farms) &&
      (raw as { dataByFarmId?: unknown }).dataByFarmId &&
      typeof (raw as { dataByFarmId?: unknown }).dataByFarmId === "object"
    ) {
      const bundle = raw as {
        bundleVersion: 2;
        activeId?: string;
        farms: FarmProfile[];
        dataByFarmId: Record<string, unknown>;
      };
      const validFarms = bundle.farms.filter(
        (f): f is FarmProfile =>
          Boolean(f) &&
          typeof f.id === "string" &&
          typeof f.name === "string" &&
          typeof f.storageKey === "string",
      );
      if (validFarms.length === 0) {
        commit(emptyFarmData(), true);
        return;
      }
      const nextActiveId =
        bundle.activeId && validFarms.some((f) => f.id === bundle.activeId)
          ? bundle.activeId
          : validFarms[0]!.id;
      for (const f of validFarms) {
        const farmData = normalize(bundle.dataByFarmId[f.id]);
        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(f.storageKey, JSON.stringify(farmData));
          } catch {
            // Ignore storage quota / privacy mode errors
          }
        }
        if (f.id === nextActiveId) {
          cache = farmData;
        }
      }
      writeFarmsMeta({ activeId: nextActiveId, farms: validFarms });
      listeners.forEach((l) => l());
      changeListeners.forEach((l) => l(true));
      return;
    }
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
