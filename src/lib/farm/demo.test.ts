import { describe, expect, it } from "vitest";
import {
  accountingSummary,
  brokenOn,
  eggPeriodSummary,
  eggsOn,
  expensesOn,
  feedStock,
  hatchTotals,
  pendingCredit,
  pendingPayable,
  salesOn,
  todayProfit,
  totalBirds,
} from "./calc";
import { demoFarm } from "./demo";

describe("demo farm", () => {
  const d = demoFarm("2026-12-04");
  it("matches the realistic sample numbers", () => {
    expect(totalBirds(d)).toBe(250);
    expect(eggsOn(d, "2026-12-04")).toBe(148);
    expect(brokenOn(d, "2026-12-04")).toBe(2);
    // 900 kg bought - (30 * 27.5 kg) used = 75 kg remaining
    expect(feedStock(d)).toBe(75);
    expect(hatchTotals(d)).toEqual({ eggsSet: 100, hatched: 90, activeEggs: 0 });
    expect(salesOn(d, "2026-12-04")).toBe(1850);
    // Today: 150 kg @ ₹32 = ₹4800 + ₹250 medicine
    expect(expensesOn(d, "2026-12-04")).toBe(5050);
    expect(todayProfit(d, "2026-12-04")).toBe(-3200);
    expect(pendingCredit(d)).toBe(500);
    expect(pendingPayable(d)).toBe(1800);
    expect(accountingSummary(d)).toEqual({
      revenue: 39850,
      expenses: 29050,
      profit: 10800,
    });
  });
  it("provides nonzero chart data for both periods", () => {
    expect(eggPeriodSummary(d, "2026-12-04", 7).rows).toHaveLength(7);
    expect(eggPeriodSummary(d, "2026-12-04", 30).rows).toHaveLength(30);
    expect(eggPeriodSummary(d, "2026-12-04", 7).eggs).toBeGreaterThan(0);
  });
});
