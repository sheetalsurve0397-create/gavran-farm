import { addDays, daysBetween, monthKey } from "./dates";
import type { FarmData, VaccineDose } from "./types";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Birds placed minus deaths minus birds sold */
export function totalBirds(d: FarmData): number {
  return (
    (d.settings.looseBirds ?? 0) +
    sum(d.batches.map((b) => b.birdCount)) -
    sum(d.daily.map((e) => e.mortality)) -
    sum(d.sales.filter((s) => s.item === "birds").map((s) => s.qty))
  );
}

export function batchBirds(d: FarmData, batchId: string): number {
  const b = d.batches.find((x) => x.id === batchId);
  if (!b) return 0;
  return (
    b.birdCount -
    sum(d.daily.filter((e) => e.batchId === batchId).map((e) => e.mortality)) -
    sum(d.sales.filter((s) => s.item === "birds" && s.batchId === batchId).map((s) => s.qty))
  );
}

export function batchAgeDays(startDate: string, ageAtStartDays: number, today: string): number {
  return ageAtStartDays + daysBetween(startDate, today);
}

export function eggsOn(d: FarmData, date: string): number {
  return sum(d.daily.filter((e) => e.date === date).map((e) => e.eggs));
}

export function brokenOn(d: FarmData, date: string): number {
  return sum(d.daily.filter((e) => e.date === date).map((e) => e.brokenEggs));
}

/** Good eggs collected (total minus broken) minus eggs sold */
export function eggStock(d: FarmData): number {
  return (
    sum(d.daily.map((e) => e.eggs - e.brokenEggs)) -
    sum(d.sales.filter((s) => s.item === "eggs").map((s) => s.qty))
  );
}

/** Feed bought minus feed used, in kg */
export function feedStock(d: FarmData): number {
  return sum(d.feedPurchases.map((p) => p.qtyKg)) - sum(d.daily.map((e) => e.feedUsedKg));
}

/** Unpaid part of all sales minus payments received later */
export function pendingCredit(d: FarmData): number {
  return sum(d.sales.map((s) => s.total - s.paid)) - sum(d.payments.map((p) => p.amount));
}

export function customerBalance(d: FarmData, customerId: string): number {
  return (
    sum(d.sales.filter((s) => s.customerId === customerId).map((s) => s.total - s.paid)) -
    sum(d.payments.filter((p) => p.customerId === customerId).map((p) => p.amount))
  );
}

export type VaccineStatus = "done" | "overdue" | "today" | "soon" | "later";

export function vaccineStatus(v: VaccineDose, today: string, soonDays = 3): VaccineStatus {
  if (v.doneDate) return "done";
  const diff = daysBetween(today, v.dueDate);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff <= soonDays) return "soon";
  return "later";
}

/** Pending doses that are overdue, due today or due within soonDays, earliest first */
export function upcomingVaccines(d: FarmData, today: string, soonDays = 3): VaccineDose[] {
  return d.vaccines
    .filter((v) => {
      const s = vaccineStatus(v, today, soonDays);
      return s === "overdue" || s === "today" || s === "soon";
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function monthSummary(d: FarmData, ym: string) {
  const inMonth = <T extends { date: string }>(xs: T[]) => xs.filter((x) => monthKey(x.date) === ym);
  const daily = inMonth(d.daily);
  const sales = inMonth(d.sales);
  const purchases = inMonth(d.feedPurchases);
  const payments = inMonth(d.payments);
  return {
    eggs: sum(daily.map((e) => e.eggs)),
    brokenEggs: sum(daily.map((e) => e.brokenEggs)),
    feedUsedKg: sum(daily.map((e) => e.feedUsedKg)),
    mortality: sum(daily.map((e) => e.mortality)),
    salesTotal: sum(sales.map((s) => s.total)),
    cashReceived: sum(sales.map((s) => s.paid)) + sum(payments.map((p) => p.amount)),
    eggsSold: sum(sales.filter((s) => s.item === "eggs").map((s) => s.qty)),
    feedBoughtKg: sum(purchases.map((p) => p.qtyKg)),
    feedCost: sum(purchases.map((p) => p.total)),
  };
}

export function lastNDaysEggs(d: FarmData, today: string, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - (n - 1));
    return { date, eggs: eggsOn(d, date) };
  });
}

/** Sale revenue less recorded feed and batch purchase costs (not cash flow). */
export function accountingSummary(d: FarmData, ym?: string) {
  const sales = d.sales.filter(x => !ym || monthKey(x.date) === ym);
  const feed = d.feedPurchases.filter(x => !ym || monthKey(x.date) === ym);
  const batches = d.batches.filter(x => !ym || monthKey(x.startDate) === ym);
  const revenue = sum(sales.map(x => x.total));
  const expenses = sum(feed.map(x => x.total)) + sum(batches.map(x => x.purchaseCost ?? 0));
  return { revenue, expenses, profit: revenue - expenses };
}
export function customerLedger(d: FarmData, customerId: string) {
  const sales = d.sales.filter(s => s.customerId === customerId);
  const total = sum(sales.map(s => s.total));
  const paid = sum(sales.map(s => s.paid)) + sum(d.payments.filter(p => p.customerId === customerId).map(p => p.amount));
  return { total, paid, due: total - paid };
}
export function batchSummary(d: FarmData, batchId: string) {
  const b = d.batches.find(b => b.id === batchId);
  const entries = d.daily.filter(e => e.batchId === batchId);
  const deaths = sum(entries.map(e => e.mortality));
  const sales = d.sales.filter(s => s.batchId === batchId);
  return { deaths, mortalityPct: b?.birdCount ? deaths / b.birdCount * 100 : 0,
    feedKg: sum(entries.map(e => e.feedUsedKg)), eggs: sum(entries.map(e => e.eggs)),
    revenue: sum(sales.map(s => s.total)), paid: sum(sales.map(s => s.paid)), purchaseCost: b?.purchaseCost ?? 0 };
}
export const FEED_TYPES = ["स्टार्टर", "फिनिशर", "मका", "लेयर खाद्य", "ग्रोवर खाद्य", "भरड", "इतर"] as const;
function canonicalFeed(t: string) { return t === "चिक स्टार्टर" ? "स्टार्टर" : t; }
export function feedStocks(d: FarmData) {
  const types = Array.from(new Set([...FEED_TYPES, ...d.feedPurchases.map(p => canonicalFeed(p.feedType)), ...d.daily.map(e => canonicalFeed(e.feedType ?? "इतर"))]));
  return types.map(type => {
    const bought = sum(d.feedPurchases.filter(p => canonicalFeed(p.feedType) === type).map(p => p.qtyKg));
    const used = sum(d.daily.filter(e => canonicalFeed(e.feedType ?? "इतर") === type).map(e => e.feedUsedKg));
    const remaining = bought - used;
    return { type, bought, used, remaining, percent: bought > 0 ? Math.max(0, Math.min(100, remaining / bought * 100)) : 0 };
  });
}
export function eggPeriodSummary(d: FarmData, today: string, n: number) {
  const rows = lastNDaysEggs(d, today, n);
  const eggs = sum(rows.map(r => r.eggs));
  const birds = totalBirds(d);
  return { rows, eggs, layRate: birds > 0 ? Math.round(eggs / n / birds * 100) : 0 };
}

export function batchKind(b: { kind?: "meat" | "egg" }): "meat" | "egg" {
  return b.kind ?? "meat";
}
export function isBatchActive(b: { status?: "active" | "completed" }) {
  return b.status !== "completed";
}
export function batchCounts(d: FarmData) {
  const active = d.batches.filter(isBatchActive).length;
  return { total: d.batches.length, active, completed: d.batches.length - active, looseBirds: d.settings.looseBirds ?? 0 };
}
export function filterBatches<T extends { status?: "active" | "completed" }>(list: T[], f: "active" | "completed" | "all"): T[] {
  return f === "all" ? list : list.filter(b => (f === "active") === isBatchActive(b));
}
export function lastWeightG(b: { weights?: { date: string; g: number }[]; avgWeightG?: number }): number | undefined {
  const w = b.weights ?? [];
  return w.at(-1)?.g ?? b.avgWeightG;
}
export function nextVaccine(d: FarmData, batchId: string) {
  return d.vaccines.filter(v => v.batchId === batchId && !v.doneDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
}

/** Incubator totals across all hatch runs */
export function hatchTotals(d: FarmData) {
  return { eggsSet: sum(d.hatches.map((h) => h.eggsSet)), hatched: sum(d.hatches.map((h) => h.hatched)) };
}
