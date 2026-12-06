import { describe, expect, it } from "vitest";
import { accountingSummary, brokenOn, eggPeriodSummary, eggsOn, feedStock, hatchTotals, totalBirds } from "./calc";
import { demoFarm } from "./demo";

describe("demo farm", () => {
  const d = demoFarm("2026-12-04");
  it("matches the advertised sample numbers", () => {
    expect(totalBirds(d)).toBe(250);
    expect(eggsOn(d, "2026-12-04")).toBe(148);
    expect(brokenOn(d, "2026-12-04")).toBe(2);
    expect(feedStock(d)).toBe(75);
    expect(hatchTotals(d)).toEqual({ eggsSet: 100, hatched: 90 });
    expect(accountingSummary(d)).toEqual({ revenue: 2400, expenses: 1400, profit: 1000 });
  });
  it("provides nonzero chart data for both periods", () => {
    expect(eggPeriodSummary(d, "2026-12-04", 7).rows).toHaveLength(7);
    expect(eggPeriodSummary(d, "2026-12-04", 30).rows).toHaveLength(30);
    expect(eggPeriodSummary(d, "2026-12-04", 7).eggs).toBeGreaterThan(0);
  });
});
