import { addDays, daysBetween, monthKey } from "./dates";
import type { FarmData, VaccineDose } from "./types";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Birds placed minus deaths minus birds sold */
export function totalBirds(d: FarmData): number {
  return (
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
