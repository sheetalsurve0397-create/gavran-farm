import type { FarmData } from "./types";
import { accountingSummary, customerLedger, monthSummary } from "./calc";
import { formatDate, monthKey } from "./dates";
import { fmtNum, fmtRupee } from "./format";

/** Lines drawn on an A4 page. Drawn on a canvas so Marathi text renders correctly. */
type Line = { text: string; right?: string; bold?: boolean; size?: number; gap?: number };

async function savePdf(title: string, lines: Line[], file: string, d: FarmData) {
  const { jsPDF } = await import("jspdf");
  const W = 1240, H = 1754, M = 90;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("canvas unavailable");
  g.fillStyle = "#fffdf6"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#1f5a2e"; g.fillRect(0, 0, W, 200);
  g.fillStyle = "#ffffff"; g.font = "800 58px 'Baloo 2', Mukta, sans-serif";
  g.fillText("GavRan", M, 95);
  const gw = g.measureText("GavRan").width;
  g.fillStyle = "#e3b23c"; g.fillText("Farm", M + gw + 8, 95);
  g.fillStyle = "#ffffff"; g.font = "500 26px Mukta, sans-serif";
  g.fillText(`${d.settings.village} · मो. ${d.settings.phone}`, M, 145);
  if (d.settings.upiId) g.fillText(`UPI: ${d.settings.upiId}`, M, 178);
  let y = 270;
  g.fillStyle = "#1f2a1f"; g.font = "700 42px Mukta, sans-serif"; g.fillText(title, M, y);
  y += 30;
  for (const l of lines) {
    const size = l.size ?? 28;
    y += l.gap ?? size + 22;
    if (y > H - 120) break;
    g.font = `${l.bold ? 700 : 400} ${size}px Mukta, sans-serif`;
    g.fillStyle = "#1f2a1f";
    g.fillText(l.text, M, y);
    if (l.right) { g.textAlign = "right"; g.fillText(l.right, W - M, y); g.textAlign = "left"; }
    if (l.bold) { g.strokeStyle = "#d8cfae"; g.beginPath(); g.moveTo(M, y + 14); g.lineTo(W - M, y + 14); g.stroke(); }
  }
  g.font = "400 22px Mukta, sans-serif"; g.fillStyle = "#6b6b5a";
  g.fillText("GavRanFarm · Desi • Fresh • Healthy", M, H - 60);
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  pdf.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 595.28, 841.89);
  pdf.save(file);
}

export async function customerBillPdf(d: FarmData, customerId: string) {
  const c = d.customers.find((x) => x.id === customerId);
  if (!c) return;
  const led = customerLedger(d, customerId);
  const lines: Line[] = [
    { text: `ग्राहक: ${c.name}`, bold: true },
    { text: `मोबाईल: ${c.phone || "-"}   गाव: ${c.village || "-"}` },
    { text: "तारीख / तपशील", right: "रक्कम", bold: true, gap: 70 },
  ];
  for (const s of d.sales.filter((x) => x.customerId === customerId).sort((a, b) => a.date.localeCompare(b.date)))
    lines.push({ text: `${formatDate(s.date)} · विक्री ${fmtNum(s.qty)} × ${fmtRupee(s.rate)} (जमा ${fmtRupee(s.paid)})`, right: fmtRupee(s.total) });
  for (const p of d.payments.filter((x) => x.customerId === customerId))
    lines.push({ text: `${formatDate(p.date)} · रक्कम जमा`, right: `− ${fmtRupee(p.amount)}` });
  lines.push({ text: "एकूण बिल", right: fmtRupee(led.total), bold: true, gap: 70 });
  lines.push({ text: "जमा", right: fmtRupee(led.paid) });
  lines.push({ text: "येणे बाकी", right: fmtRupee(led.due), bold: true });
  await savePdf("ग्राहक बिल", lines, `GavRanFarm-bill-${c.name}.pdf`, d);
}

export async function monthlyPdf(d: FarmData, ym: string) {
  const m = monthSummary(d, ym);
  const a = accountingSummary(d, ym);
  const sales = d.sales.filter((s) => monthKey(s.date) === ym);
  const lines: Line[] = [
    { text: "महिन्याचा सारांश", bold: true },
    ...Object.entries(m).map(([k, v]) => ({ text: LABELS[k] ?? k, right: typeof v === "number" ? fmtNum(Math.round(v * 100) / 100) : String(v) })),
    { text: "एकूण विक्री", right: fmtRupee(a.revenue), bold: true, gap: 70 },
    { text: "एकूण खर्च", right: fmtRupee(a.expenses) },
    { text: "निव्वळ नफा", right: fmtRupee(a.profit), bold: true },
    { text: `विक्री नोंदी (${sales.length})`, bold: true, gap: 70 },
    ...sales.map((s) => ({ text: `${formatDate(s.date)} · ${d.customers.find((c) => c.id === s.customerId)?.name ?? "रोख"}`, right: fmtRupee(s.total) })),
  ];
  await savePdf(`मासिक हिशोब · ${ym}`, lines, `GavRanFarm-${ym}.pdf`, d);
}

const LABELS: Record<string, string> = {
  eggs: "एकूण अंडी", brokenEggs: "फुटलेली अंडी", feedUsedKg: "वापरलेले खाद्य (kg)", mortality: "मृत पक्षी",
  salesTotal: "विक्री", cashReceived: "मिळालेली रक्कम", feedBoughtKg: "खरेदी खाद्य (kg)", feedCost: "खाद्य खर्च", eggsSold: "विकलेली अंडी",
};
