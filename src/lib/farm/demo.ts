import { addDays } from "./dates";
import { emptyFarmData, type FarmData } from "./types";

/** Realistic sample farm shown in demo mode; never saved or synced. */
export function demoFarm(today: string): FarmData {
  const d = emptyFarmData();
  d.batches = [
    {
      id: "demo-b1",
      name: "गावरान अंडी बॅच १",
      breed: "गावरान",
      startDate: addDays(today, -60),
      ageAtStartDays: 120,
      birdCount: 250,
      status: "active",
      kind: "egg",
      note: "",
    },
  ];
  const pattern = [138, 142, 145, 140, 150, 147, 144, 139, 146, 151];
  // 250 layer/gavran hens eat ~110g/bird/day = 27.5 kg/day (30 days = 825 kg)
  d.daily = Array.from({ length: 30 }, (_, i) => {
    const date = addDays(today, i - 29);
    const eggs = i === 29 ? 148 : (pattern[i % pattern.length] ?? 140);
    return {
      id: `demo-d${i}`,
      date,
      batchId: "demo-b1",
      eggs,
      brokenEggs: i === 29 ? 2 : 1,
      feedUsedKg: 27.5,
      feedType: "लेयर खाद्य",
      mortality: 0,
      note: "",
    };
  });
  // Realistic layer feed rate: ₹32/kg. Bought 900 kg total, used 825 kg => 75 kg remaining.
  d.feedPurchases = [
    {
      id: "demo-f0",
      date: addDays(today, -25),
      feedType: "लेयर खाद्य",
      qtyKg: 750,
      ratePerKg: 32,
      total: 24000,
      paid: 24000,
      supplier: "सह्याद्री फीड्स",
    },
    {
      id: "demo-f1",
      date: today,
      feedType: "लेयर खाद्य",
      qtyKg: 150,
      ratePerKg: 32,
      total: 4800,
      paid: 3000,
      supplier: "सह्याद्री फीड्स",
    },
  ];
  d.expenses = [
    {
      id: "demo-e1",
      date: today,
      category: "औषध / लस",
      title: "व्हिटॅमिन व पाणी स्वच्छता",
      amount: 250,
      paid: 250,
      supplier: "पाटण अ‍ॅग्रो",
      note: "",
    },
  ];
  d.customers = [{ id: "demo-c1", name: "रमेश पाटील", phone: "9800000000", village: "पाटण" }];
  d.sales = [
    {
      id: "demo-s0",
      date: addDays(today, -10),
      customerId: "",
      item: "eggs",
      batchId: "",
      qty: 3800,
      rate: 10,
      total: 38000,
      paid: 38000,
      note: "घाऊक अंडी विक्री",
    },
    {
      id: "demo-s1",
      date: today,
      customerId: "demo-c1",
      item: "eggs",
      batchId: "",
      qty: 185,
      rate: 10,
      total: 1850,
      paid: 1350,
      note: "",
    },
  ];
  d.vaccines = [
    {
      id: "demo-v1",
      batchId: "demo-b1",
      name: "नियमित ND बूस्टर लस (६ महिने)",
      dueDate: today,
      doneDate: "",
      note: "पाण्यातून द्यावी",
    },
  ];
  d.tasks = [
    { id: "demo-t1", title: "सकाळचे अंडी संकलन व ट्रे पॅकिंग", dueDate: today, doneDate: "", note: "" },
    {
      id: "demo-t2",
      title: "पिण्याच्या पाण्याची भांडी स्वच्छ करा",
      dueDate: today,
      doneDate: "",
      note: "",
    },
  ];
  d.hatches = [
    { id: "demo-h1", setDate: addDays(today, -21), eggsSet: 100, hatched: 90, note: "" },
  ];
  return d;
}
