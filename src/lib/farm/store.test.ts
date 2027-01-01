import { beforeEach, describe, expect, it } from "vitest";
import { farm } from "./store";
import { emptyFarmData, type FarmData } from "./types";

describe("batch lifecycle preserves records", () => {
  beforeEach(() => {
    const d = emptyFarmData();
    d.batches = [
      {
        id: "b",
        name: "My batch",
        breed: "गावरान",
        kind: "meat",
        startDate: "2026-12-01",
        ageAtStartDays: 1,
        birdCount: 100,
        note: "Keep me",
        weights: [{ date: "2026-12-01", g: 450 }],
      },
    ];
    d.daily = [
      {
        id: "d",
        date: "2026-12-02",
        batchId: "b",
        eggs: 20,
        brokenEggs: 2,
        feedUsedKg: 0.75,
        mortality: 1,
        note: "Daily",
      },
    ];
    d.vaccines = [
      { id: "v", batchId: "b", name: "Checkup", dueDate: "2026-12-03", doneDate: "", note: "Keep" },
    ];
    d.sales = [
      {
        id: "s",
        date: "2026-12-02",
        batchId: "b",
        customerId: "",
        item: "birds",
        qty: 2,
        rate: 400,
        total: 800,
        paid: 800,
        note: "Sale",
      },
    ];
    farm.importJson(JSON.stringify(d));
  });

  it("completing changes only status, never deletes records", () => {
    const before = JSON.parse(farm.exportJson()) as FarmData;
    farm.updateBatch("b", { status: "completed" });
    const after = JSON.parse(farm.exportJson()) as FarmData;
    expect(after).toEqual({
      ...before,
      batches: before.batches.map((b) => ({ ...b, status: "completed" })),
    });
    expect(JSON.parse(window.localStorage.getItem("gavranfarm:data:v1") ?? "null")).toEqual(after);
  });

  it("reopening restores active status and keeps every historical entry", () => {
    const before = JSON.parse(farm.exportJson()) as FarmData;
    farm.updateBatch("b", { status: "completed" });
    farm.updateBatch("b", { status: "active" });
    expect(JSON.parse(farm.exportJson())).toEqual({
      ...before,
      batches: before.batches.map((b) => ({ ...b, status: "active" })),
    });
  });

  it("auto-generates vaccination schedule into pendingTasks when adding a batch", async () => {
    const { pendingTasks } = await import("./calc");
    farm.addBatch(
      {
        name: "सातपुडा शेड",
        breed: "सातपुडा",
        kind: "meat",
        startDate: "2026-12-10",
        ageAtStartDays: 1,
        birdCount: 150,
        note: "",
      },
      true,
    );
    const data = farm.snapshot();
    const tasks = pendingTasks(data, "2026-12-10", 7);
    expect(tasks.some((t) => t.kind === "vaccine" && t.dueDate === "2026-12-10")).toBe(true);
    expect(tasks.some((t) => t.kind === "vaccine" && t.dueDate === "2026-12-16")).toBe(true);
  });

  it("adds and switches between multiple farms independently", () => {
    const secondId = farm.addFarm("शेड 2", "सातारा");
    expect(farm.snapshot().settings.farmName).toBe("शेड 2");
    expect(farm.snapshot().batches).toHaveLength(0);
    farm.switchFarm("default");
    expect(farm.snapshot().batches).toHaveLength(1);
    farm.switchFarm(secondId);
    expect(farm.snapshot().settings.farmName).toBe("शेड 2");
  });

  it("caches farms metadata snapshots so useSyncExternalStore never loops", async () => {
    const { readFarmsMeta, getFarmsServerSnapshot } = await import("./store");
    expect(readFarmsMeta()).toBe(readFarmsMeta());
    expect(getFarmsServerSnapshot()).toBe(getFarmsServerSnapshot());
  });

  it("updates supplier payments and keeps personal contact defaults blank", async () => {
    const { DEFAULT_SETTINGS } = await import("./types");
    expect(DEFAULT_SETTINGS.phone).toBe("");
    expect(DEFAULT_SETTINGS.village).toBe("");
    expect(DEFAULT_SETTINGS.upiId).toBe("");

    farm.addSupplierPayment({ date: "2026-12-01", supplier: "सह्याद्री", amount: 500, note: "पहिला" });
    const added = farm.snapshot().supplierPayments?.[0];
    if (!added) throw new Error("Missing added supplier payment");
    farm.updateSupplierPayment(added.id, { amount: 750, note: "बदललेले" });
    expect(farm.snapshot().supplierPayments?.[0]).toMatchObject({ amount: 750, note: "बदललेले" });
  });

  it("snapshots and restores all farms as a v2 bundle and handles legacy single-farm data", () => {
    farm.switchFarm("default");
    const defaultBatchCount = farm.snapshot().batches.length;
    const secondId = farm.addFarm("पाटण फार्म", "पाटण");
    farm.addTask({ title: "खाद्य तपासणी", dueDate: "2026-12-22", doneDate: "", note: "" });

    const bundle = farm.snapshotAll();
    expect(bundle.bundleVersion).toBe(2);
    expect(bundle.farms.length).toBeGreaterThanOrEqual(2);
    expect(bundle.dataByFarmId[secondId]?.tasks).toHaveLength(1);
    expect(bundle.dataByFarmId["default"]?.batches).toHaveLength(defaultBatchCount);

    farm.switchFarm("default");
    farm.reset();
    expect(farm.snapshot().batches).toHaveLength(0);

    farm.replaceAllFromCloud(bundle);
    expect(farm.snapshot().tasks).toHaveLength(1);
    farm.switchFarm("default");
    expect(farm.snapshot().batches).toHaveLength(defaultBatchCount);

    const legacy = emptyFarmData();
    legacy.settings.farmName = "जुना फार्म";
    farm.replaceAllFromCloud(legacy);
    expect(farm.snapshot().settings.farmName).toBe("जुना फार्म");
  });

  it("updates and deletes worker entries and workers, hatches, and batches cleanly", () => {
    const wid = farm.addWorker({
      name: "राजू",
      phone: "9876543210",
      salaryMode: "daily",
      rate: 400,
      note: "",
    });
    farm.updateWorker(wid, { rate: 450, note: "सकाळची पाळी" });
    expect(farm.snapshot().workers?.[0]).toMatchObject({ rate: 450, note: "सकाळची पाळी" });

    farm.addWorkerEntry({
      workerId: wid,
      date: "2026-12-20",
      kind: "advance",
      amount: 500,
      note: "उचल",
    });
    const entry = farm.snapshot().workerEntries?.[0];
    if (!entry) throw new Error("Missing worker entry");
    farm.updateWorkerEntry(entry.id, { amount: 650, note: "अपडेट उचल" });
    expect(farm.snapshot().workerEntries?.[0]).toMatchObject({ amount: 650, note: "अपडेट उचल" });
    farm.deleteWorkerEntry(entry.id);
    expect(farm.snapshot().workerEntries).toHaveLength(0);
    farm.deleteWorker(wid);
    expect(farm.snapshot().workers).toHaveLength(0);

    farm.addHatch({
      setDate: "2026-12-01",
      eggsSet: 50,
      hatched: 0,
      note: "बॅच 1",
    });
    const hatch = farm.snapshot().hatches[0];
    if (!hatch) throw new Error("Missing hatch");
    farm.updateHatch(hatch.id, { hatched: 42, status: "completed" });
    expect(farm.snapshot().hatches[0]).toMatchObject({ hatched: 42, status: "completed" });
    farm.deleteHatch(hatch.id);
    expect(farm.snapshot().hatches).toHaveLength(0);

    farm.deleteBatch("b");
    expect(farm.snapshot().batches).toHaveLength(0);
    expect(farm.snapshot().vaccines).toHaveLength(0);
  });

  it("logs correction history on edit/delete with custom reason and manages transfers and CSV export", async () => {
    const { buildFarmCsv } = await import("./csv");
    farm.switchFarm("default");
    farm.addTransfer({
      date: "2026-12-21",
      direction: "cash_to_bank",
      amount: 1200,
      note: "बँक भरणा",
    });
    const transfer = farm.snapshot().transfers?.[0];
    if (!transfer) throw new Error("Missing transfer");
    farm.updateTransfer(transfer.id, { amount: 1500 }, "रक्कम दुरुस्त केली");
    expect(farm.snapshot().transfers?.[0]).toMatchObject({ amount: 1500 });

    farm.deleteTransfer(transfer.id, "दुबार नोंद रद्द");
    expect(farm.snapshot().transfers).toHaveLength(0);

    const log = farm.snapshot().correctionLog ?? [];
    expect(log.some((entry) => entry.action === "delete" && entry.reason === "दुबार नोंद रद्द")).toBe(
      true,
    );
    expect(
      log.some((entry) => entry.action === "edit" && entry.reason === "रक्कम दुरुस्त केली"),
    ).toBe(true);

    const csv = buildFarmCsv(farm.snapshot());
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("विभाग,तारीख,नोंद क्र.");
    expect(csv).toContain("दुरुस्ती इतिहास");
    expect(csv).toContain("दुबार नोंद रद्द");
  });

  it("renames and deletes extra farms while preventing deletion of the last farm", () => {
    farm.switchFarm("default");
    const beforeCount = farm.snapshotAll().farms.length;
    const extraId = farm.addFarm("शेड 2", "पुणे");
    expect(farm.snapshotAll().farms.length).toBe(beforeCount + 1);

    farm.renameFarm(extraId, "शेड 2 नवीन");
    expect(farm.snapshot().settings.farmName).toBe("शेड 2 नवीन");
    expect(farm.snapshotAll().farms.find((f) => f.id === extraId)?.name).toBe("शेड 2 नवीन");

    farm.switchFarm("default");
    farm.renameFarm(extraId, "शेड 2 अद्ययावत");
    expect(farm.snapshotAll().farms.find((f) => f.id === extraId)?.name).toBe("शेड 2 अद्ययावत");

    expect(farm.deleteFarm(extraId)).toBe(true);
    expect(farm.snapshotAll().farms.length).toBe(beforeCount);

    for (const f of [...farm.snapshotAll().farms]) {
      if (farm.snapshotAll().farms.length > 1) {
        expect(farm.deleteFarm(f.id)).toBe(true);
      }
    }
    const lastId = farm.snapshotAll().farms[0]!.id;
    expect(farm.snapshotAll().farms.length).toBe(1);
    expect(farm.deleteFarm(lastId)).toBe(false);
    expect(farm.snapshotAll().farms.length).toBe(1);
  });
});

