import { addDays, daysBetween, monthKey } from "./dates";
import type { FarmData, VaccineDose } from "./types";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Birds placed minus deaths minus birds sold (ignores orphan records of deleted batches) */
export function totalBirds(d: FarmData): number {
  const validBatchIds = new Set(d.batches.map((b) => b.id));
  const countsTowardFlock = (batchId: string) => !batchId || validBatchIds.has(batchId);
  return (
    (d.settings.openingBirds ?? 0) +
    (d.settings.looseBirds ?? 0) +
    sum(d.batches.map((b) => b.birdCount)) -
    sum(d.daily.filter((e) => countsTowardFlock(e.batchId)).map((e) => e.mortality)) -
    sum(
      d.sales
        .filter((s) => s.item === "birds" && countsTowardFlock(s.batchId))
        .map((s) => s.qty),
    )
  );
}

/** Birds belonging to egg batches (+ loose birds + opening birds) for accurate lay rate on mixed farms */
export function eggLayingBirds(d: FarmData): number {
  const eggBatches = d.batches.filter((b) => batchKind(b) === "egg");
  if (eggBatches.length === 0) return Math.max(0, totalBirds(d));
  const activeEgg = eggBatches.filter(isBatchActive);
  const target = activeEgg.length > 0 ? activeEgg : eggBatches;
  const eggBirds = sum(target.map((b) => Math.max(0, batchBirds(d, b.id))));
  return Math.max(0, eggBirds + (d.settings.looseBirds ?? 0) + (d.settings.openingBirds ?? 0));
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

/** Opening eggs plus good eggs collected (minus broken and home use) minus eggs sold and farm eggs set in incubator */
export function eggStock(d: FarmData): number {
  const farmIncubatorEggs = sum(d.hatches.filter((h) => !h.externalEggs).map((h) => h.eggsSet));
  return (
    (d.settings.openingEggs ?? 0) +
    sum(d.daily.map((e) => e.eggs - e.brokenEggs - (e.homeEggs ?? 0))) -
    sum(d.sales.filter((s) => s.item === "eggs").map((s) => s.qty)) -
    farmIncubatorEggs
  );
}

/** Opening feed plus feed bought minus feed used, in kg */
export function feedStock(d: FarmData): number {
  return (
    (d.settings.openingFeedKg ?? 0) +
    sum(d.feedPurchases.map((p) => p.qtyKg)) -
    sum(d.daily.map((e) => e.feedUsedKg))
  );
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
  const inMonth = <T extends { date: string }>(xs: T[]) =>
    xs.filter((x) => monthKey(x.date) === ym);
  const daily = inMonth(d.daily);
  const sales = inMonth(d.sales);
  const purchases = inMonth(d.feedPurchases);
  const extraExpenses = inMonth(d.expenses ?? []);
  const supplierPayments = inMonth(d.supplierPayments ?? []);
  const batches = d.batches.filter((b) => monthKey(b.startDate) === ym);
  const payments = inMonth(d.payments);
  const cashReceived = sum(sales.map((s) => s.paid)) + sum(payments.map((p) => p.amount));
  const feedCost = sum(purchases.map((p) => p.total));
  const otherExpenses = sum(extraExpenses.map((e) => e.amount));
  const batchCost = sum(batches.map((b) => b.purchaseCost ?? 0));
  const cashOut =
    sum(purchases.map((p) => p.paid ?? p.total)) +
    sum(extraExpenses.map((e) => e.paid)) +
    sum(supplierPayments.map((sp) => sp.amount)) +
    batchCost;
  return {
    eggs: sum(daily.map((e) => e.eggs)),
    brokenEggs: sum(daily.map((e) => e.brokenEggs)),
    feedUsedKg: sum(daily.map((e) => e.feedUsedKg)),
    mortality: sum(daily.map((e) => e.mortality)),
    salesTotal: sum(sales.map((s) => s.total)),
    cashReceived,
    cashOut,
    netCashFlow: cashReceived - cashOut,
    eggsSold: sum(sales.filter((s) => s.item === "eggs").map((s) => s.qty)),
    feedBoughtKg: sum(purchases.map((p) => p.qtyKg)),
    feedCost,
    otherExpenses,
    batchCost,
  };
}

export function lastNDaysEggs(d: FarmData, today: string, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - (n - 1));
    return { date, eggs: eggsOn(d, date) };
  });
}

/** Sale revenue less recorded feed, batch purchase, and general expenses (not cash flow). */
export function accountingSummary(d: FarmData, ym?: string) {
  const sales = d.sales.filter((x) => !ym || monthKey(x.date) === ym);
  const feed = d.feedPurchases.filter((x) => !ym || monthKey(x.date) === ym);
  const batches = d.batches.filter((x) => !ym || monthKey(x.startDate) === ym);
  const extraExpenses = (d.expenses ?? []).filter((x) => !ym || monthKey(x.date) === ym);
  const revenue = sum(sales.map((x) => x.total));
  const expenses =
    sum(feed.map((x) => x.total)) +
    sum(batches.map((x) => x.purchaseCost ?? 0)) +
    sum(extraExpenses.map((x) => x.amount));
  return { revenue, expenses, profit: revenue - expenses };
}

function isBankMode(note?: string): boolean {
  const text = (note ?? "").trim();
  return (
    text.startsWith("बँक") ||
    text.startsWith("ऑनलाइन-UPI") ||
    text.startsWith("UPI")
  );
}

/**
 * Available Cash and Bank/UPI balances (Opening + Receipts - Payments ± Self-Transfers).
 * Kept strictly separate from Net Profit (Sales - Expenses).
 */
export function availableBalance(d: FarmData) {
  const openingCash = d.settings.openingCash ?? 0;
  const openingBank = d.settings.openingBank ?? 0;
  let cash = openingCash;
  let bank = openingBank;

  for (const s of d.sales) {
    if (isBankMode(s.note)) bank += s.paid;
    else cash += s.paid;
  }
  for (const p of d.payments) {
    if (isBankMode(p.note)) bank += p.amount;
    else cash += p.amount;
  }
  for (const fp of d.feedPurchases) {
    cash -= fp.paid ?? fp.total;
  }
  for (const ex of d.expenses ?? []) {
    if (isBankMode(ex.note)) bank -= ex.paid;
    else cash -= ex.paid;
  }
  for (const sp of d.supplierPayments ?? []) {
    if (isBankMode(sp.note)) bank -= sp.amount;
    else cash -= sp.amount;
  }
  for (const b of d.batches) {
    cash -= b.purchaseCost ?? 0;
  }
  for (const tr of d.transfers ?? []) {
    if (tr.direction === "cash_to_bank") {
      cash -= tr.amount;
      bank += tr.amount;
    } else {
      bank -= tr.amount;
      cash += tr.amount;
    }
  }

  return {
    openingCash,
    openingBank,
    openingTotal: openingCash + openingBank,
    cashBalance: Math.round(cash * 100) / 100,
    bankBalance: Math.round(bank * 100) / 100,
    totalAvailable: Math.round((cash + bank) * 100) / 100,
  };
}

export function salesOn(d: FarmData, date: string): number {
  return sum(d.sales.filter((s) => s.date === date).map((s) => s.total));
}

export function expensesOn(d: FarmData, date: string): number {
  return (
    sum(d.feedPurchases.filter((p) => p.date === date).map((p) => p.total)) +
    sum((d.expenses ?? []).filter((e) => e.date === date).map((e) => e.amount)) +
    sum(d.batches.filter((b) => b.startDate === date).map((b) => b.purchaseCost ?? 0))
  );
}

export function todayProfit(d: FarmData, date: string): number {
  return salesOn(d, date) - expensesOn(d, date);
}

/** Sum of per-supplier unpaid balances so overpayment to one never masks debt to another */
export function pendingPayable(d: FarmData): number {
  return sum(supplierLedgers(d).map((s) => s.due));
}

export function supplierLedgers(d: FarmData) {
  const map = new Map<string, { supplier: string; total: number; paid: number }>();
  const touch = (rawName: string, total: number, paid: number) => {
    const supplier = rawName.trim() || "इतर पुरवठादार";
    const prev = map.get(supplier) ?? { supplier, total: 0, paid: 0 };
    map.set(supplier, { supplier, total: prev.total + total, paid: prev.paid + paid });
  };
  for (const p of d.feedPurchases) {
    if (p.supplier.trim() || (p.paid ?? p.total) < p.total) {
      touch(p.supplier, p.total, p.paid ?? p.total);
    }
  }
  for (const e of d.expenses ?? []) {
    if (e.supplier.trim() || e.paid < e.amount) {
      touch(e.supplier, e.amount, e.paid);
    }
  }
  for (const sp of d.supplierPayments ?? []) {
    touch(sp.supplier, 0, sp.amount);
  }
  return Array.from(map.values())
    .map((x) => ({ ...x, due: Math.max(0, x.total - x.paid) }))
    .sort((a, b) => b.due - a.due || b.total - a.total);
}

export type UnifiedTask =
  | { kind: "task"; id: string; title: string; dueDate: string; doneDate: string; note: string }
  | {
      kind: "vaccine";
      id: string;
      title: string;
      batchId: string;
      dueDate: string;
      doneDate: string;
      note: string;
    }
  | {
      kind: "hatch";
      id: string;
      hatchId: string;
      title: string;
      dueDate: string;
      doneDate: string;
      note: string;
    };

export function isHatchActive(h: { status?: "active" | "completed"; hatched: number }): boolean {
  return h.status !== "completed" && h.hatched === 0;
}

const HATCH_MILESTONES = [
  { day: 7, title: "कँडलिंग तपासणी (दिवस 7)" },
  { day: 18, title: "लॉकडाऊन सुरू (दिवस 18)" },
  { day: 21, title: "पिल्ले निघण्याची तारीख (दिवस 21)" },
] as const;

export function hatchReminders(d: FarmData, today: string, soonDays = 3): UnifiedTask[] {
  const cutoff = addDays(today, soonDays);
  const out: UnifiedTask[] = [];
  for (const h of d.hatches) {
    if (!isHatchActive(h) || h.eggsSet <= 0 || !h.setDate) continue;
    for (const m of HATCH_MILESTONES) {
      const dueDate = addDays(h.setDate, m.day);
      if (dueDate > cutoff) continue;
      out.push({
        kind: "hatch",
        id: `${h.id}-d${m.day}`,
        hatchId: h.id,
        title: m.title,
        dueDate,
        doneDate: "",
        note: `${h.eggsSet} अंडी${h.note ? ` · ${h.note}` : ""}`,
      });
    }
  }
  return out;
}

export function pendingTasks(d: FarmData, today: string, soonDays = 3): UnifiedTask[] {
  const cutoff = addDays(today, soonDays);
  const custom: UnifiedTask[] = (d.tasks ?? [])
    .filter((t) => !t.doneDate && t.dueDate <= cutoff)
    .map((t) => ({
      kind: "task",
      id: t.id,
      title: t.title,
      dueDate: t.dueDate,
      doneDate: t.doneDate,
      note: t.note,
    }));
  const vaccines: UnifiedTask[] = upcomingVaccines(d, today, soonDays).map((v) => ({
    kind: "vaccine",
    id: v.id,
    title: v.name,
    batchId: v.batchId,
    dueDate: v.dueDate,
    doneDate: v.doneDate,
    note: v.note,
  }));
  const hatches = hatchReminders(d, today, soonDays);
  return [...custom, ...vaccines, ...hatches].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function customerLedger(d: FarmData, customerId: string) {
  const sales = d.sales.filter((s) => s.customerId === customerId);
  const total = sum(sales.map((s) => s.total));
  const paid =
    sum(sales.map((s) => s.paid)) +
    sum(d.payments.filter((p) => p.customerId === customerId).map((p) => p.amount));
  return { total, paid, due: total - paid };
}
export function batchSummary(d: FarmData, batchId: string) {
  const b = d.batches.find((b) => b.id === batchId);
  const entries = d.daily.filter((e) => e.batchId === batchId);
  const deaths = sum(entries.map((e) => e.mortality));
  const sales = d.sales.filter((s) => s.batchId === batchId);
  return {
    deaths,
    mortalityPct: b?.birdCount ? (deaths / b.birdCount) * 100 : 0,
    feedKg: sum(entries.map((e) => e.feedUsedKg)),
    eggs: sum(entries.map((e) => e.eggs)),
    revenue: sum(sales.map((s) => s.total)),
    paid: sum(sales.map((s) => s.paid)),
    purchaseCost: b?.purchaseCost ?? 0,
  };
}
export const FEED_TYPES = [
  "स्टार्टर",
  "फिनिशर",
  "मका",
  "लेयर खाद्य",
  "ग्रोवर खाद्य",
  "भरड",
  "इतर",
] as const;
function canonicalFeed(t: string) {
  return t === "चिक स्टार्टर" ? "स्टार्टर" : t;
}
export function feedStocks(d: FarmData) {
  const types = Array.from(
    new Set([
      ...FEED_TYPES,
      ...d.feedPurchases.map((p) => canonicalFeed(p.feedType)),
      ...d.daily.map((e) => canonicalFeed(e.feedType ?? "इतर")),
    ]),
  );
  return types.map((type) => {
    const bought = sum(
      d.feedPurchases.filter((p) => canonicalFeed(p.feedType) === type).map((p) => p.qtyKg),
    );
    const used = sum(
      d.daily.filter((e) => canonicalFeed(e.feedType ?? "इतर") === type).map((e) => e.feedUsedKg),
    );
    const remaining = bought - used;
    return {
      type,
      bought,
      used,
      remaining,
      percent: bought > 0 ? Math.max(0, Math.min(100, (remaining / bought) * 100)) : 0,
    };
  });
}
export function eggPeriodSummary(d: FarmData, today: string, n: number) {
  const rows = lastNDaysEggs(d, today, n);
  const eggs = sum(rows.map((r) => r.eggs));
  const birds = eggLayingBirds(d);
  return { rows, eggs, layRate: birds > 0 ? Math.round((eggs / n / birds) * 100) : 0 };
}

export function batchKind(b: { kind?: "meat" | "egg" }): "meat" | "egg" {
  return b.kind ?? "meat";
}
export function isBatchActive(b: { status?: "active" | "completed" }) {
  return b.status !== "completed";
}
export function batchCounts(d: FarmData) {
  const active = d.batches.filter(isBatchActive).length;
  return {
    total: d.batches.length,
    active,
    completed: d.batches.length - active,
    looseBirds: d.settings.looseBirds ?? 0,
  };
}
export function filterBatches<T extends { status?: "active" | "completed" }>(
  list: T[],
  f: "active" | "completed" | "all",
): T[] {
  return f === "all" ? list : list.filter((b) => (f === "active") === isBatchActive(b));
}
export function lastWeightG(b: {
  weights?: { date: string; g: number }[];
  avgWeightG?: number;
}): number | undefined {
  const w = b.weights ?? [];
  return w.at(-1)?.g ?? b.avgWeightG;
}
export function nextVaccine(d: FarmData, batchId: string) {
  return d.vaccines
    .filter((v) => v.batchId === batchId && !v.doneDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
}

/** Incubator totals across all hatch runs (plus active eggs not yet completed/hatched) */
export function hatchTotals(d: FarmData) {
  return {
    eggsSet: sum(d.hatches.map((h) => h.eggsSet)),
    hatched: sum(d.hatches.map((h) => h.hatched)),
    activeEggs: sum(d.hatches.filter(isHatchActive).map((h) => h.eggsSet)),
  };
}

export type FcrSummary = {
  feedUsedKg: number;
  eggs: number;
  feedPerDozenKg: number | null;
  feedPerEggG: number | null;
  meatFcr: number | null;
  fcr: number | null;
};

/** Monthly (or overall when ym omitted) Feed Conversion Ratio summary from recorded entries. */
export function monthlyFcr(d: FarmData, ym?: string): FcrSummary {
  const entries = d.daily.filter((e) => !ym || monthKey(e.date) === ym);
  const feedUsedKg = Math.round(sum(entries.map((e) => e.feedUsedKg)) * 100) / 100;
  const eggs = sum(entries.map((e) => e.eggs));

  // Exclude feed logged explicitly to meat batches when computing egg-feed efficiency
  const explicitMeatIds = new Set(d.batches.filter((b) => b.kind === "meat").map((b) => b.id));
  const eggFeedKg = sum(
    entries.filter((e) => !explicitMeatIds.has(e.batchId)).map((e) => e.feedUsedKg),
  );
  const feedForEggs = eggFeedKg > 0 ? eggFeedKg : feedUsedKg;

  const feedPerDozenKg = eggs > 0 ? Math.round((feedForEggs / eggs) * 12 * 100) / 100 : null;
  const feedPerEggG = eggs > 0 ? Math.round((feedForEggs * 1000) / eggs) : null;

  // Use cumulative batch feed against current total live weight so monthly reports never divide
  // 1 month of feed by lifetime biomass.
  let meatFeedKg = 0;
  let meatWeightKg = 0;
  for (const b of d.batches) {
    if (batchKind(b) !== "meat") continue;
    const wg = lastWeightG(b);
    if (!wg || wg <= 0) continue;
    const birds = Math.max(0, batchBirds(d, b.id));
    if (birds <= 0) continue;
    const hasMonthActivity = entries.some((e) => e.batchId === b.id && e.feedUsedKg > 0);
    if (!hasMonthActivity) continue;
    const cumulativeFeed = sum(d.daily.filter((e) => e.batchId === b.id).map((e) => e.feedUsedKg));
    if (cumulativeFeed > 0) {
      meatFeedKg += cumulativeFeed;
      meatWeightKg += (birds * wg) / 1000;
    }
  }
  const meatFcr = meatWeightKg > 0 ? Math.round((meatFeedKg / meatWeightKg) * 100) / 100 : null;
  const eggMassFcr =
    eggs > 0 && feedForEggs > 0 ? Math.round((feedForEggs / (eggs * 0.055)) * 100) / 100 : null;
  const fcr = meatFcr ?? eggMassFcr;

  return { feedUsedKg, eggs, feedPerDozenKg, feedPerEggG, meatFcr, fcr };
}

export type PeriodSpan = "today" | "7d" | "month";

/** Period KPIs (today, last 7 days, or current calendar month) for the home dashboard. */
export function periodStats(d: FarmData, today: string, span: PeriodSpan) {
  const daysCount =
    span === "today" ? 1 : span === "7d" ? 7 : Math.max(1, Number(today.slice(8, 10)) || 30);
  const startDate =
    span === "today" ? today : span === "7d" ? addDays(today, -6) : `${today.slice(0, 7)}-01`;
  const inRange = (date: string) => date >= startDate && date <= today;

  const daily = d.daily.filter((e) => inRange(e.date));
  const sales = d.sales.filter((s) => inRange(s.date));
  const feedPurchases = d.feedPurchases.filter((p) => inRange(p.date));
  const extraExpenses = (d.expenses ?? []).filter((e) => inRange(e.date));
  const batches = d.batches.filter((b) => inRange(b.startDate));

  const eggs = sum(daily.map((e) => e.eggs));
  const brokenEggs = sum(daily.map((e) => e.brokenEggs));
  const birds = Math.max(0, totalBirds(d));
  const layBirds = eggLayingBirds(d);
  const layRate = layBirds > 0 ? Math.round((eggs / daysCount / layBirds) * 100) : 0;

  const eggsSold = sum(sales.filter((s) => s.item === "eggs").map((s) => s.qty));
  const salesTotal = sum(sales.map((s) => s.total));
  const expensesTotal =
    sum(feedPurchases.map((p) => p.total)) +
    sum(extraExpenses.map((e) => e.amount)) +
    sum(batches.map((b) => b.purchaseCost ?? 0));

  return {
    eggs,
    brokenEggs,
    layRate,
    birds,
    layBirds,
    eggsSold,
    salesTotal,
    expensesTotal,
    profit: salesTotal - expensesTotal,
  };
}

/** Active meat batch summary for the "मांस" dashboard tab. */
export function meatDashboardStats(d: FarmData) {
  const activeMeat = d.batches.filter((b) => isBatchActive(b) && batchKind(b) === "meat");
  const birds = sum(activeMeat.map((b) => Math.max(0, batchBirds(d, b.id))));
  const placed = sum(activeMeat.map((b) => b.birdCount));
  const deaths = sum(
    d.daily.filter((e) => activeMeat.some((b) => b.id === e.batchId)).map((e) => e.mortality),
  );
  const weights = activeMeat
    .map((b) => lastWeightG(b))
    .filter((g): g is number => typeof g === "number" && g > 0);
  const avgWeightG = weights.length > 0 ? Math.round(sum(weights) / weights.length) : 0;
  const mortalityPct = placed > 0 ? Math.round((deaths / placed) * 1000) / 10 : 0;
  return {
    batchCount: activeMeat.length,
    birds,
    avgWeightG,
    mortalityPct,
  };
}

/** Group recorded mortality by cause (optional YYYY-MM month filter), highest count first. */
export function mortalityByCause(d: FarmData, ym?: string): { cause: string; count: number }[] {
  const map = new Map<string, number>();
  for (const e of d.daily) {
    if (e.mortality <= 0) continue;
    if (ym && monthKey(e.date) !== ym) continue;
    const cause = e.mortalityCause?.trim() || "अज्ञात";
    map.set(cause, (map.get(cause) ?? 0) + e.mortality);
  }
  return Array.from(map.entries())
    .map(([cause, count]) => ({ cause, count }))
    .sort((a, b) => b.count - a.count || a.cause.localeCompare(b.cause));
}

/** Per-worker attendance, earned pay, advances/salary paid, and balance due for a month (or overall). */
export function workerSummaries(d: FarmData, ym?: string) {
  const entries = (d.workerEntries ?? []).filter((e) => !ym || monthKey(e.date) === ym);
  return (d.workers ?? []).map((w) => {
    const mine = entries.filter((e) => e.workerId === w.id);
    const presentDays = mine.filter((e) => e.kind === "present").length;
    const absentDays = mine.filter((e) => e.kind === "absent").length;
    const advances = sum(mine.filter((e) => e.kind === "advance").map((e) => e.amount));
    const salaryPaid = sum(mine.filter((e) => e.kind === "salary").map((e) => e.amount));
    const totalPaid = advances + salaryPaid;
    const earned = w.salaryMode === "daily" ? presentDays * w.rate : w.rate;
    const due = Math.max(0, earned - totalPaid);
    return {
      worker: w,
      presentDays,
      absentDays,
      advances,
      salaryPaid,
      totalPaid,
      earned,
      due,
      entries: [...mine].sort((a, b) => b.date.localeCompare(a.date)),
    };
  });
}

export function totalWorkerDue(d: FarmData, ym?: string): number {
  return sum(workerSummaries(d, ym).map((s) => s.due));
}
