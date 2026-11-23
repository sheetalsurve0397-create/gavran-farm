import { describe, expect, it } from "vitest";
import { customerBalance, eggStock, eggsOn, feedStock, pendingCredit, totalBirds, upcomingVaccines, vaccineStatus } from "./calc";
import { emptyFarmData, type FarmData } from "./types";
import { scheduleForBatch } from "./vaccines";

function sample(): FarmData {
  const d = emptyFarmData();
  d.batches = [
    { id: "b1", name: "A", breed: "गावरान", startDate: "2026-11-01", ageAtStartDays: 1, birdCount: 500, note: "" },
    { id: "b2", name: "B", breed: "RIR", startDate: "2026-11-01", ageAtStartDays: 1, birdCount: 300, note: "" },
  ];
  d.daily = [
    { id: "d1", date: "2026-11-20", batchId: "b1", eggs: 120, brokenEggs: 4, feedUsedKg: 40, mortality: 2, note: "" },
    { id: "d2", date: "2026-11-21", batchId: "b1", eggs: 130, brokenEggs: 6, feedUsedKg: 42, mortality: 1, note: "" },
  ];
  d.feedPurchases = [{ id: "f1", date: "2026-11-19", feedType: "लेयर", qtyKg: 500, ratePerKg: 30, total: 15000, supplier: "" }];
  d.customers = [{ id: "c1", name: "रामू", phone: "", village: "" }];
  d.sales = [
    { id: "s1", date: "2026-11-21", customerId: "c1", item: "eggs", batchId: "", qty: 100, rate: 7, total: 700, paid: 200, note: "" },
    { id: "s2", date: "2026-11-21", customerId: "", item: "birds", batchId: "b2", qty: 10, rate: 400, total: 4000, paid: 4000, note: "" },
  ];
  d.payments = [{ id: "p1", date: "2026-11-21", customerId: "c1", amount: 150, note: "" }];
  return d;
}

describe("farm dashboard numbers", () => {
  it("total birds = placed − dead − sold", () => {
    expect(totalBirds(sample())).toBe(800 - 3 - 10);
  });

  it("today's eggs counts only that date", () => {
    expect(eggsOn(sample(), "2026-11-21")).toBe(130);
  });

  it("egg stock = good eggs collected − eggs sold", () => {
    expect(eggStock(sample())).toBe(250 - 10 - 100);
  });

  it("feed stock = kg bought − kg used", () => {
    expect(feedStock(sample())).toBe(500 - 82);
  });

  it("pending credit = unpaid sales − later payments", () => {
    expect(pendingCredit(sample())).toBe(500 - 150);
    expect(customerBalance(sample(), "c1")).toBe(350);
  });
});

describe("vaccination reminders", () => {
  it("schedule skips doses for ages the batch already passed", () => {
    const s = scheduleForBatch("2026-11-01", 10);
    expect(s[0]?.dueDate).toBe("2026-11-05"); // day 14 dose, 4 days after arrival
    expect(s.some((x) => x.name.startsWith("मॅरेक्स"))).toBe(false);
  });

  it("flags overdue, today and soon doses but not done ones", () => {
    const d = emptyFarmData();
    const v = (id: string, dueDate: string, doneDate = "") => ({ id, batchId: "b", name: id, dueDate, doneDate, note: "" });
    d.vaccines = [v("late", "2026-11-19"), v("now", "2026-11-21"), v("soon", "2026-11-24"), v("far", "2026-12-10"), v("done", "2026-11-20", "2026-11-20")];
    expect(vaccineStatus(d.vaccines[0]!, "2026-11-21")).toBe("overdue");
    expect(upcomingVaccines(d, "2026-11-21").map((x) => x.id)).toEqual(["late", "now", "soon"]);
  });
});

describe("feed units and broken eggs", () => {
  it("grams entered are stored as kg", async () => {
    const { toKg, fmtKg } = await import("./format");
    expect(toKg(750, "g")).toBe(0.75);
    expect(toKg(12, "kg")).toBe(12);
    expect(fmtKg(12.5)).toBe("12 किलो 500 ग्रॅम");
    expect(fmtKg(0.75)).toBe("750 ग्रॅम");
  });

  it("today's broken eggs counts only that date", async () => {
    const { brokenOn } = await import("./calc");
    expect(brokenOn(sample(), "2026-11-21")).toBe(6);
  });
});
