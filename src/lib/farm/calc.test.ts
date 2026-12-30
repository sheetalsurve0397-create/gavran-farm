import { describe, expect, it } from "vitest";
import {
  batchCounts,
  filterBatches,
  lastWeightG,
  customerBalance,
  eggStock,
  eggsOn,
  feedStock,
  pendingCredit,
  totalBirds,
  upcomingVaccines,
  vaccineStatus,
} from "./calc";
import { emptyFarmData, type FarmData } from "./types";
import { scheduleForBatch } from "./vaccines";

function sample(): FarmData {
  const d = emptyFarmData();
  d.batches = [
    {
      id: "b1",
      name: "A",
      breed: "गावरान",
      startDate: "2026-11-01",
      ageAtStartDays: 1,
      birdCount: 500,
      note: "",
    },
    {
      id: "b2",
      name: "B",
      breed: "RIR",
      startDate: "2026-11-01",
      ageAtStartDays: 1,
      birdCount: 300,
      note: "",
    },
  ];
  d.daily = [
    {
      id: "d1",
      date: "2026-11-20",
      batchId: "b1",
      eggs: 120,
      brokenEggs: 4,
      feedUsedKg: 40,
      mortality: 2,
      note: "",
    },
    {
      id: "d2",
      date: "2026-11-21",
      batchId: "b1",
      eggs: 130,
      brokenEggs: 6,
      feedUsedKg: 42,
      mortality: 1,
      note: "",
    },
  ];
  d.feedPurchases = [
    {
      id: "f1",
      date: "2026-11-19",
      feedType: "लेयर",
      qtyKg: 500,
      ratePerKg: 30,
      total: 15000,
      supplier: "",
    },
  ];
  d.customers = [{ id: "c1", name: "रामू", phone: "", village: "" }];
  d.sales = [
    {
      id: "s1",
      date: "2026-11-21",
      customerId: "c1",
      item: "eggs",
      batchId: "",
      qty: 100,
      rate: 7,
      total: 700,
      paid: 200,
      note: "",
    },
    {
      id: "s2",
      date: "2026-11-21",
      customerId: "",
      item: "birds",
      batchId: "b2",
      qty: 10,
      rate: 400,
      total: 4000,
      paid: 4000,
      note: "",
    },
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
    const v = (id: string, dueDate: string, doneDate = "") => ({
      id,
      batchId: "b",
      name: id,
      dueDate,
      doneDate,
      note: "",
    });
    d.vaccines = [
      v("late", "2026-11-19"),
      v("now", "2026-11-21"),
      v("soon", "2026-11-24"),
      v("far", "2026-12-10"),
      v("done", "2026-11-20", "2026-11-20"),
    ];
    expect(vaccineStatus(v("late", "2026-11-19"), "2026-11-21")).toBe("overdue");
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

describe("extended summaries", () => {
  it("keeps 7 and 30 day chart windows exact", async () => {
    const { eggPeriodSummary } = await import("./calc");
    expect(eggPeriodSummary(sample(), "2026-11-21", 7).rows).toHaveLength(7);
    expect(eggPeriodSummary(sample(), "2026-11-21", 30).rows).toHaveLength(30);
    expect(eggPeriodSummary(sample(), "2026-11-21", 7).eggs).toBe(250);
  });
  it("tracks starter, finisher and maize independently including grams", async () => {
    const { feedStocks } = await import("./calc");
    const d = sample();
    d.feedPurchases = ["स्टार्टर", "फिनिशर", "मका"].map((feedType, i) => ({
      id: String(i),
      feedType,
      date: "2026-11-21",
      qtyKg: 10,
      ratePerKg: 20,
      total: 200,
      supplier: "",
    }));
    d.daily = [
      {
        id: "d",
        date: "2026-11-21",
        batchId: "b1",
        eggs: 20,
        brokenEggs: 2,
        feedType: "स्टार्टर",
        feedUsedKg: 0.75,
        mortality: 0,
        note: "",
      },
    ];
    expect(feedStocks(d).find((x) => x.type === "स्टार्टर")?.remaining).toBe(9.25);
    expect(feedStocks(d).find((x) => x.type === "फिनिशर")?.remaining).toBe(10);
    expect(feedStocks(d).find((x) => x.type === "मका")?.remaining).toBe(10);
    expect(eggStock(d)).toBe(-82);
  });
  it("profit uses billed sales less recorded expenses, not cash collected", async () => {
    const { accountingSummary } = await import("./calc");
    expect(accountingSummary(sample())).toEqual({ revenue: 4700, expenses: 15000, profit: -10300 });
  });
  it("ledger paid includes later payments and matches dashboard credit", async () => {
    const { customerLedger } = await import("./calc");
    expect(customerLedger(sample(), "c1")).toEqual({ total: 700, paid: 350, due: 350 });
  });
  it("batch mortality counts deaths only, excluding birds sold", async () => {
    const { batchSummary } = await import("./calc");
    expect(batchSummary(sample(), "b1").mortalityPct).toBe(0.6);
    expect(batchSummary(sample(), "b1").feedKg).toBe(82);
    expect(batchSummary(sample(), "b2").mortalityPct).toBe(0);
  });
});

describe("batch management", () => {
  it("counts total, active and completed batches", () => {
    const d = sample();
    const batch = d.batches[1];
    if (!batch) throw new Error("Missing fixture batch");
    batch.status = "completed";
    expect(batchCounts(d)).toMatchObject({ total: 2, active: 1, completed: 1 });
    expect(filterBatches(d.batches, "active").map((b) => b.id)).toEqual(["b1"]);
    expect(filterBatches(d.batches, "completed").map((b) => b.id)).toEqual(["b2"]);
    expect(filterBatches(d.batches, "all")).toHaveLength(2);
  });
  it("birds not in a batch add to total birds", () => {
    const d = sample();
    d.settings.looseBirds = 25;
    expect(totalBirds(d)).toBe(25 + 800 - 3 - 10);
    expect(batchCounts(d).looseBirds).toBe(25);
  });
  it("last weight is the newest weighing", () => {
    expect(
      lastWeightG({
        weights: [
          { date: "2026-11-01", g: 400 },
          { date: "2026-11-08", g: 650 },
        ],
      }),
    ).toBe(650);
    expect(lastWeightG({ avgWeightG: 300 })).toBe(300);
    expect(lastWeightG({})).toBeUndefined();
  });
  it("supports meat and egg batches and treats old batches as meat", async () => {
    const { batchKind } = await import("./calc");
    expect(batchKind({})).toBe("meat");
    expect(batchKind({ kind: "meat" })).toBe("meat");
    expect(batchKind({ kind: "egg" })).toBe("egg");
  });
  it("adds arrival age to elapsed days", async () => {
    const { batchAgeDays } = await import("./calc");
    expect(batchAgeDays("2026-11-01", 10, "2026-11-21")).toBe(30);
  });
  it("finds the earliest unfinished vaccination without reordering saved records", async () => {
    const { nextVaccine } = await import("./calc");
    const d = sample();
    d.vaccines = [
      { id: "later", batchId: "b1", name: "Later", dueDate: "2026-12-10", doneDate: "", note: "" },
      {
        id: "done",
        batchId: "b1",
        name: "Done",
        dueDate: "2026-11-01",
        doneDate: "2026-11-01",
        note: "",
      },
      { id: "next", batchId: "b1", name: "Next", dueDate: "2026-12-02", doneDate: "", note: "" },
    ];
    expect(nextVaccine(d, "b1")?.id).toBe("next");
    expect(d.vaccines.map((v) => v.id)).toEqual(["later", "done", "next"]);
  });
});

describe("expenses, supplier payables and tasks", () => {
  it("computes today's sales, expenses, profit and supplier payables", async () => {
    const { salesOn, expensesOn, todayProfit, pendingPayable, supplierLedgers, pendingTasks } =
      await import("./calc");
    const d = sample();
    d.feedPurchases = [
      {
        id: "f1",
        date: "2026-11-21",
        feedType: "लेयर",
        qtyKg: 50,
        ratePerKg: 20,
        total: 1000,
        paid: 400,
        supplier: "सह्याद्री",
      },
    ];
    d.expenses = [
      {
        id: "e1",
        date: "2026-11-21",
        category: "औषध",
        title: "लस",
        amount: 250,
        paid: 150,
        supplier: "पाटण अ‍ॅग्रो",
        note: "",
      },
    ];
    d.supplierPayments = [
      { id: "sp1", date: "2026-11-21", supplier: "सह्याद्री", amount: 200, note: "" },
    ];
    d.tasks = [
      { id: "t1", title: "पाणी स्वच्छ करा", dueDate: "2026-11-21", doneDate: "", note: "" },
      { id: "t2", title: "जुनं काम", dueDate: "2026-11-20", doneDate: "2026-11-20", note: "" },
    ];
    expect(salesOn(d, "2026-11-21")).toBe(4700);
    expect(expensesOn(d, "2026-11-21")).toBe(1250);
    expect(todayProfit(d, "2026-11-21")).toBe(3450);
    expect(pendingPayable(d)).toBe(500);
    expect(supplierLedgers(d).find((s) => s.supplier === "सह्याद्री")?.due).toBe(400);
    expect(pendingTasks(d, "2026-11-21").map((t) => t.id)).toEqual(["t1"]);
  });

  it("computes monthly FCR from feed used, eggs, and batch weights", async () => {
    const { monthlyFcr } = await import("./calc");
    const d = sample();
    const eggOnly = monthlyFcr(d, "2026-11");
    expect(eggOnly.feedUsedKg).toBe(82);
    expect(eggOnly.eggs).toBe(250);
    expect(eggOnly.feedPerDozenKg).toBe(3.94);
    expect(eggOnly.feedPerEggG).toBe(328);
    expect(eggOnly.meatFcr).toBeNull();
    expect(eggOnly.fcr).toBe(5.96);

    const b1 = d.batches[0];
    if (!b1) throw new Error("Missing b1");
    b1.weights = [{ date: "2026-11-21", g: 1000 }];
    const withWeight = monthlyFcr(d, "2026-11");
    expect(withWeight.meatFcr).toBe(0.16);
    expect(withWeight.fcr).toBe(0.16);
  });

  it("computes today, 7d, month periodStats and meatDashboardStats", async () => {
    const { periodStats, meatDashboardStats } = await import("./calc");
    const d = sample();
    expect(periodStats(d, "2026-11-21", "today")).toMatchObject({
      eggs: 130,
      eggsSold: 100,
      salesTotal: 4700,
      expensesTotal: 0,
    });
    expect(periodStats(d, "2026-11-21", "7d")).toMatchObject({
      eggs: 250,
      eggsSold: 100,
      salesTotal: 4700,
      expensesTotal: 15000,
    });
    expect(periodStats(d, "2026-11-21", "month")).toMatchObject({
      eggs: 250,
      salesTotal: 4700,
      expensesTotal: 15000,
    });
    expect(meatDashboardStats(d)).toMatchObject({
      batchCount: 2,
      birds: 787,
    });
  });

  it("deducts homeEggs from eggStock", () => {
    const d = sample();
    if (d.daily[0]) d.daily[0].homeEggs = 10;
    expect(eggStock(d)).toBe(250 - 10 - 10 - 100);
  });

  it("ignores orphan mortality and bird sales from deleted batches", () => {
    const d = sample();
    d.daily.push({
      id: "orphan-d",
      date: "2026-11-21",
      batchId: "deleted-batch",
      eggs: 0,
      brokenEggs: 0,
      feedUsedKg: 0,
      mortality: 50,
      note: "",
    });
    d.sales.push({
      id: "orphan-s",
      date: "2026-11-21",
      customerId: "",
      item: "birds",
      batchId: "deleted-batch",
      qty: 20,
      rate: 400,
      total: 8000,
      paid: 8000,
      note: "",
    });
    expect(totalBirds(d)).toBe(800 - 3 - 10);
  });

  it("computes layRate using only egg-batch birds on mixed farms", async () => {
    const { eggLayingBirds, periodStats } = await import("./calc");
    const d = sample();
    if (d.batches[0]) d.batches[0].kind = "egg";
    if (d.batches[1]) d.batches[1].kind = "meat";
    // b1: 500 - 3 dead = 497 egg birds (b2 meat birds excluded)
    expect(eggLayingBirds(d)).toBe(497);
    expect(periodStats(d, "2026-11-21", "today").layBirds).toBe(497);
    expect(periodStats(d, "2026-11-21", "today").layRate).toBe(Math.round((130 / 497) * 100));
  });

  it("does not let overpayment to Supplier A mask debt to Supplier B", async () => {
    const { pendingPayable } = await import("./calc");
    const d = emptyFarmData();
    d.feedPurchases = [
      { id: "f1", date: "2026-11-21", feedType: "लेयर", qtyKg: 50, ratePerKg: 30, total: 1500, paid: 1000, supplier: "A" },
      { id: "f2", date: "2026-11-21", feedType: "लेयर", qtyKg: 50, ratePerKg: 30, total: 1500, paid: 500, supplier: "B" },
    ];
    d.supplierPayments = [{ id: "sp1", date: "2026-11-21", supplier: "A", amount: 900, note: "" }];
    // A overpaid by 400 (due = 0), B still owes 1000 (total payable = 1000, NOT 600)
    expect(pendingPayable(d)).toBe(1000);
  });

  it("separates feedCost, otherExpenses, batchCost, cashOut, and netCashFlow in monthSummary", async () => {
    const { monthSummary } = await import("./calc");
    const d = sample();
    d.feedPurchases[0]!.paid = 5000;
    d.expenses = [
      { id: "e1", date: "2026-11-21", category: "औषध / लस", title: "टॉनिक", amount: 500, paid: 200, supplier: "X", note: "" },
    ];
    d.supplierPayments = [{ id: "sp1", date: "2026-11-21", supplier: "X", amount: 100, note: "" }];
    d.batches[0]!.purchaseCost = 1000;
    const m = monthSummary(d, "2026-11");
    expect(m.feedCost).toBe(15000);
    expect(m.otherExpenses).toBe(500);
    expect(m.batchCost).toBe(1000);
    expect(m.cashOut).toBe(5000 + 200 + 100 + 1000);
    expect(m.netCashFlow).toBe(m.cashReceived - m.cashOut);
  });

  it("deducts farm incubator eggs from eggStock while ignoring external eggs", () => {
    const d = sample();
    d.hatches = [
      { id: "h1", setDate: "2026-11-15", eggsSet: 20, hatched: 0, note: "" },
      { id: "h2", setDate: "2026-11-16", eggsSet: 15, hatched: 0, note: "", externalEggs: true },
    ];
    expect(eggStock(d)).toBe(250 - 10 - 100 - 20);
  });

  it("excludes completed 0-hatch runs from activeEggs and emits Day 7/18/21 reminders", async () => {
    const { hatchTotals, pendingTasks } = await import("./calc");
    const d = emptyFarmData();
    d.hatches = [
      { id: "h-active", setDate: "2026-11-01", eggsSet: 30, hatched: 0, note: "बॅच 1" },
      {
        id: "h-failed",
        setDate: "2026-10-01",
        eggsSet: 20,
        hatched: 0,
        note: "अयशस्वी",
        status: "completed",
      },
    ];
    expect(hatchTotals(d)).toEqual({ eggsSet: 50, hatched: 0, activeEggs: 30 });
    const dueOnDay7 = pendingTasks(d, "2026-11-08", 0);
    expect(dueOnDay7.map((t) => t.id)).toEqual(["h-active-d7"]);
    const dueOnDay21 = pendingTasks(d, "2026-11-19", 3);
    expect(dueOnDay21.map((t) => t.id)).toEqual(["h-active-d7", "h-active-d18", "h-active-d21"]);
  });

  it("summarizes mortality by cause with optional month filter", async () => {
    const { mortalityByCause } = await import("./calc");
    const d = emptyFarmData();
    d.daily = [
      { id: "1", date: "2026-11-02", batchId: "", eggs: 0, brokenEggs: 0, feedUsedKg: 0, mortality: 3, mortalityCause: "रानीखेत (RD)", note: "" },
      { id: "2", date: "2026-11-05", batchId: "", eggs: 0, brokenEggs: 0, feedUsedKg: 0, mortality: 2, mortalityCause: "उन्हाळा / उष्णता", note: "" },
      { id: "3", date: "2026-11-06", batchId: "", eggs: 0, brokenEggs: 0, feedUsedKg: 0, mortality: 1, note: "" },
      { id: "4", date: "2026-10-10", batchId: "", eggs: 0, brokenEggs: 0, feedUsedKg: 0, mortality: 4, mortalityCause: "रानीखेत (RD)", note: "" },
    ];
    expect(mortalityByCause(d, "2026-11")).toEqual([
      { cause: "रानीखेत (RD)", count: 3 },
      { cause: "उन्हाळा / उष्णता", count: 2 },
      { cause: "अज्ञात", count: 1 },
    ]);
    expect(mortalityByCause(d)[0]).toEqual({ cause: "रानीखेत (RD)", count: 7 });
  });

  it("computes worker attendance, advances, salary paid, and net due", async () => {
    const { workerSummaries, totalWorkerDue } = await import("./calc");
    const d = emptyFarmData();
    d.workers = [
      { id: "w1", name: "सुरेश", phone: "", salaryMode: "monthly", rate: 12000, note: "" },
      { id: "w2", name: "महेश", phone: "", salaryMode: "daily", rate: 400, note: "" },
    ];
    d.workerEntries = [
      { id: "e1", workerId: "w1", date: "2026-11-01", kind: "present", amount: 0, note: "" },
      { id: "e2", workerId: "w1", date: "2026-11-05", kind: "advance", amount: 3000, note: "" },
      { id: "e3", workerId: "w1", date: "2026-11-30", kind: "salary", amount: 4000, note: "" },
      { id: "e4", workerId: "w2", date: "2026-11-01", kind: "present", amount: 0, note: "" },
      { id: "e5", workerId: "w2", date: "2026-11-02", kind: "present", amount: 0, note: "" },
      { id: "e6", workerId: "w2", date: "2026-11-03", kind: "absent", amount: 0, note: "" },
      { id: "e7", workerId: "w2", date: "2026-11-02", kind: "advance", amount: 300, note: "" },
    ];
    const [w1, w2] = workerSummaries(d, "2026-11");
    expect(w1).toMatchObject({ presentDays: 1, advances: 3000, salaryPaid: 4000, earned: 12000, due: 5000 });
    expect(w2).toMatchObject({ presentDays: 2, absentDays: 1, advances: 300, earned: 800, due: 500 });
    expect(totalWorkerDue(d, "2026-11")).toBe(5500);
  });
});

describe("opening balances and availableBalance vs net profit", () => {
  it("adds openingBirds, openingEggs, and openingFeedKg into live stock totals", () => {
    const d = sample();
    d.settings.openingBirds = 50;
    d.settings.openingEggs = 30;
    d.settings.openingFeedKg = 100;
    expect(totalBirds(d)).toBe(800 - 3 - 10 + 50);
    expect(eggStock(d)).toBe(250 - 10 - 100 + 30);
    expect(feedStock(d)).toBe(500 - 82 + 100);
  });

  it("tracks cash vs bank separately and ensures self-transfers never alter net profit", async () => {
    const { accountingSummary, availableBalance } = await import("./calc");
    const d = emptyFarmData();
    d.settings.openingCash = 2000;
    d.settings.openingBank = 5000;
    d.sales = [
      {
        id: "s1",
        date: "2026-12-01",
        customerId: "",
        item: "eggs",
        batchId: "",
        qty: 100,
        rate: 10,
        total: 1000,
        paid: 1000,
        note: "रोख · विक्री",
      },
      {
        id: "s2",
        date: "2026-12-01",
        customerId: "",
        item: "birds",
        batchId: "",
        qty: 2,
        rate: 500,
        total: 1000,
        paid: 1000,
        note: "UPI · फोनपे",
      },
    ];
    d.expenses = [
      {
        id: "e1",
        date: "2026-12-01",
        category: "औषध",
        title: "टॉनिक",
        amount: 300,
        paid: 300,
        supplier: "",
        note: "रोख",
      },
    ];
    const profitBefore = accountingSummary(d);
    const balBefore = availableBalance(d);
    expect(balBefore.cashBalance).toBe(2000 + 1000 - 300);
    expect(balBefore.bankBalance).toBe(5000 + 1000);
    expect(balBefore.totalAvailable).toBe(8700);

    d.transfers = [
      {
        id: "t1",
        date: "2026-12-02",
        direction: "cash_to_bank",
        amount: 700,
        note: "बँकेत जमा",
      },
    ];
    const profitAfter = accountingSummary(d);
    const balAfter = availableBalance(d);
    expect(profitAfter).toEqual(profitBefore);
    expect(balAfter.cashBalance).toBe(2000);
    expect(balAfter.bankBalance).toBe(6700);
    expect(balAfter.totalAvailable).toBe(8700);
  });
});

