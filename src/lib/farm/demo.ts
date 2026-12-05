import { addDays } from "./dates";
import { emptyFarmData, type FarmData } from "./types";

/** Realistic sample farm shown in demo mode; never saved or synced. */
export function demoFarm(today: string): FarmData {
  const d = emptyFarmData();
  d.batches = [
    { id: "demo-b1", name: "गावरान अंडी बॅच १", breed: "गावरान", startDate: addDays(today, -60), ageAtStartDays: 120, birdCount: 250, status: "active", kind: "egg", note: "" },
  ];
  const pattern = [138, 142, 145, 140, 150, 147, 144, 139, 146, 151];
  d.daily = Array.from({ length: 30 }, (_, i) => {
    const date = addDays(today, i - 29);
    const eggs = i === 29 ? 148 : (pattern[i % pattern.length] ?? 140);
    return { id: `demo-d${i}`, date, batchId: "demo-b1", eggs, brokenEggs: i === 29 ? 2 : 1, feedUsedKg: 2.5, feedType: "लेयर खाद्य", mortality: 0, note: "" };
  });
  d.feedPurchases = [{ id: "demo-f1", date: addDays(today, -29), feedType: "लेयर खाद्य", qtyKg: 150, ratePerKg: 9.33, total: 1400, supplier: "नमुना पुरवठादार" }];
  d.customers = [{ id: "demo-c1", name: "रमेश पाटील", phone: "9800000000", village: "पाटण" }];
  d.sales = [{ id: "demo-s1", date: today, customerId: "demo-c1", item: "eggs", batchId: "", qty: 200, rate: 12, total: 2400, paid: 1600, note: "" }];
  d.hatches = [{ id: "demo-h1", setDate: addDays(today, -21), eggsSet: 100, hatched: 90, note: "" }];
  return d;
}
