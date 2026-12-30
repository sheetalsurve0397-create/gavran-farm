import type { FarmData } from "./types";
import { SALE_ITEM_LABELS } from "./types";

function esc(value: unknown): string {
  const s = String(value ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

/** Exports all farm entries (daily, sales, feed, expenses, dues, transfers, hatches, corrections) as UTF-8 CSV. */
export function buildFarmCsv(d: FarmData): string {
  const customerName = (id: string) =>
    d.customers.find((c) => c.id === id)?.name ?? (id ? "ग्राहक" : "रोख ग्राहक");
  const batchName = (id: string) => d.batches.find((b) => b.id === id)?.name ?? "";

  const rows: string[][] = [
    ["विभाग", "तारीख", "नोंद क्र.", "तपशील", "प्रमाण", "रक्कम (₹)", "जमा/दिलेले (₹)", "टीप"],
  ];

  for (const e of d.daily) {
    rows.push([
      "रोजची नोंद",
      e.date,
      e.id.slice(0, 8),
      batchName(e.batchId) || "सर्वसाधारण",
      `अंडी: ${e.eggs}, फुटलेली: ${e.brokenEggs}, खाद्य(kg): ${e.feedUsedKg}, मृत: ${e.mortality}`,
      "",
      "",
      e.note,
    ]);
  }
  for (const s of d.sales) {
    rows.push([
      "विक्री",
      s.date,
      s.id.slice(0, 8),
      `${SALE_ITEM_LABELS[s.item]} - ${customerName(s.customerId)}`,
      String(s.qty),
      String(s.total),
      String(s.paid),
      s.note,
    ]);
  }
  for (const fp of d.feedPurchases) {
    rows.push([
      "खाद्य खरेदी",
      fp.date,
      fp.id.slice(0, 8),
      `${fp.feedType}${fp.supplier ? ` (${fp.supplier})` : ""}`,
      `${fp.qtyKg} kg`,
      String(fp.total),
      String(fp.paid ?? fp.total),
      "",
    ]);
  }
  for (const ex of d.expenses ?? []) {
    rows.push([
      "खरेदी / खर्च",
      ex.date,
      ex.id.slice(0, 8),
      `${ex.category}: ${ex.title}${ex.supplier ? ` (${ex.supplier})` : ""}`,
      "",
      String(ex.amount),
      String(ex.paid),
      ex.note,
    ]);
  }
  for (const p of d.payments) {
    rows.push([
      "उधारी जमा",
      p.date,
      p.id.slice(0, 8),
      customerName(p.customerId),
      "",
      String(p.amount),
      String(p.amount),
      p.note,
    ]);
  }
  for (const sp of d.supplierPayments ?? []) {
    rows.push([
      "पुरवठादार पेमेंट",
      sp.date,
      sp.id.slice(0, 8),
      sp.supplier,
      "",
      String(sp.amount),
      String(sp.amount),
      sp.note,
    ]);
  }
  for (const tr of d.transfers ?? []) {
    rows.push([
      "स्वतःचे पैसे हस्तांतरण",
      tr.date,
      tr.id.slice(0, 8),
      tr.direction === "cash_to_bank" ? "रोख → बँक/UPI" : "बँक/UPI → रोख",
      "",
      String(tr.amount),
      String(tr.amount),
      tr.note,
    ]);
  }
  for (const h of d.hatches) {
    rows.push([
      "उबवणी / हॅचरी",
      h.setDate,
      h.id.slice(0, 8),
      h.externalEggs ? "बाहेरील अंडी" : "फार्म अंडी",
      `अंडी: ${h.eggsSet}, पिल्ले: ${h.hatched}`,
      "",
      "",
      h.note,
    ]);
  }
  for (const log of d.correctionLog ?? []) {
    rows.push([
      "दुरुस्ती इतिहास",
      log.date,
      log.originalEntryId.slice(0, 8),
      `${log.entryType} (${log.action === "delete" ? "रद्द" : "संपादन"})`,
      "",
      "",
      "",
      log.reason,
    ]);
  }

  return "\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\n");
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
