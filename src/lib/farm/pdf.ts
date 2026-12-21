import type { FarmData } from "./types";
import { accountingSummary, customerLedger, monthSummary } from "./calc";
import { formatDate, monthKey } from "./dates";
import { fmtNum, fmtRupee } from "./format";

/** Lines drawn on an A4 page. Drawn on a canvas so Marathi text renders correctly. */
type Line = { text: string; right?: string; bold?: boolean; size?: number; gap?: number };

const W = 1240;
const H = 1754;
const M = 90;

function createPageCanvas(d: FarmData, title: string, isFirst: boolean) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  if (!g) throw new Error("canvas unavailable");

  g.fillStyle = "#fffdf6";
  g.fillRect(0, 0, W, H);

  const headerH = isFirst ? 200 : 110;
  g.fillStyle = "#133b2e";
  g.fillRect(0, 0, W, headerH);

  const farmName = d.settings.farmName.trim();
  if (farmName && farmName !== "माझा पोल्ट्री फार्म") {
    g.fillStyle = "#ffffff";
    g.font = `800 ${isFirst ? 54 : 38}px 'Baloo 2', Mukta, sans-serif`;
    g.fillText(farmName, M, isFirst ? 95 : 68);
  } else {
    g.fillStyle = "#ffffff";
    g.font = `800 ${isFirst ? 58 : 40}px 'Baloo 2', Mukta, sans-serif`;
    g.fillText("GavRan", M, isFirst ? 95 : 68);
    const gw = g.measureText("GavRan").width;
    g.fillStyle = "#f2c45a";
    g.fillText("Farm", M + gw + 8, isFirst ? 95 : 68);
  }

  if (isFirst) {
    const contactParts = [
      d.settings.village.trim(),
      d.settings.phone.trim() ? `मो. ${d.settings.phone.trim()}` : "",
    ].filter(Boolean);
    g.fillStyle = "#ffffff";
    g.font = "500 26px Mukta, sans-serif";
    if (contactParts.length > 0) {
      g.fillText(contactParts.join(" · "), M, 145);
    }
    if (d.settings.upiId.trim()) {
      g.fillText(`UPI: ${d.settings.upiId.trim()}`, M, contactParts.length > 0 ? 178 : 145);
    }
  }

  let y = isFirst ? 270 : 175;
  g.fillStyle = "#1f2a1f";
  g.font = `700 ${isFirst ? 42 : 34}px Mukta, sans-serif`;
  g.fillText(isFirst ? title : `${title} (पुढील पान)`, M, y);
  y += 28;

  return { c, g, y };
}

function drawFooter(g: CanvasRenderingContext2D, pageNo: number, totalPages: number) {
  g.font = "400 22px Mukta, sans-serif";
  g.fillStyle = "#6b6b5a";
  g.fillText("GavRan Farm · Desi • Fresh • Healthy", M, H - 60);
  if (totalPages > 1) {
    g.textAlign = "right";
    g.fillText(`पान ${pageNo} / ${totalPages}`, W - M, H - 60);
    g.textAlign = "left";
  }
}

async function savePdf(title: string, lines: Line[], file: string, d: FarmData) {
  const { jsPDF } = await import("jspdf");
  const pages: { c: HTMLCanvasElement; g: CanvasRenderingContext2D }[] = [];
  let current = createPageCanvas(d, title, true);
  pages.push({ c: current.c, g: current.g });

  for (const l of lines) {
    const size = l.size ?? 28;
    const step = l.gap ?? size + 22;
    if (current.y + step > H - 120) {
      current = createPageCanvas(d, title, false);
      pages.push({ c: current.c, g: current.g });
    }
    current.y += step;
    const { g, y } = current;
    g.font = `${l.bold ? 700 : 400} ${size}px Mukta, sans-serif`;
    g.fillStyle = "#1f2a1f";
    g.fillText(l.text, M, y);
    if (l.right) {
      g.textAlign = "right";
      g.fillText(l.right, W - M, y);
      g.textAlign = "left";
    }
    if (l.bold) {
      g.strokeStyle = "#d8cfae";
      g.beginPath();
      g.moveTo(M, y + 14);
      g.lineTo(W - M, y + 14);
      g.stroke();
    }
  }

  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  pages.forEach((p, idx) => {
    drawFooter(p.g, idx + 1, pages.length);
    if (idx > 0) pdf.addPage();
    pdf.addImage(p.c.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 595.28, 841.89);
  });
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
  const events = [
    ...d.sales
      .filter((x) => x.customerId === customerId)
      .map((s) => ({
        date: s.date,
        text: `${formatDate(s.date)} · विक्री ${fmtNum(s.qty)} × ${fmtRupee(s.rate)} (जमा ${fmtRupee(s.paid)})`,
        right: fmtRupee(s.total),
      })),
    ...d.payments
      .filter((x) => x.customerId === customerId)
      .map((p) => ({
        date: p.date,
        text: `${formatDate(p.date)} · रक्कम जमा`,
        right: `− ${fmtRupee(p.amount)}`,
      })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  for (const ev of events) {
    lines.push({ text: ev.text, right: ev.right });
  }

  lines.push({ text: "एकूण बिल", right: fmtRupee(led.total), bold: true, gap: 70 });
  lines.push({ text: "जमा", right: fmtRupee(led.paid) });
  lines.push({ text: "येणे बाकी", right: fmtRupee(led.due), bold: true });
  await savePdf("ग्राहक बिल", lines, `GavRan-Farm-bill-${c.name}.pdf`, d);
}

export async function monthlyPdf(d: FarmData, ym: string) {
  const m = monthSummary(d, ym);
  const a = accountingSummary(d, ym);
  const sales = d.sales
    .filter((s) => monthKey(s.date) === ym)
    .sort((x, y) => x.date.localeCompare(y.date));

  const lines: Line[] = [
    { text: "महिन्याचा सारांश", bold: true },
    { text: "एकूण अंडी", right: fmtNum(m.eggs) },
    { text: "फुटलेली अंडी", right: fmtNum(m.brokenEggs) },
    { text: "विकलेली अंडी", right: fmtNum(m.eggsSold) },
    { text: "वापरलेले खाद्य (kg)", right: fmtNum(Math.round(m.feedUsedKg * 100) / 100) },
    { text: "खरेदी खाद्य (kg)", right: fmtNum(Math.round(m.feedBoughtKg * 100) / 100) },
    { text: "खाद्य खरेदी खर्च", right: fmtRupee(m.feedCost) },
    { text: "इतर खर्च (औषध, मजुरी इ.)", right: fmtRupee(m.otherExpenses) },
    { text: "बॅच खरेदी खर्च", right: fmtRupee(m.batchCost) },
    { text: "मृत पक्षी", right: fmtNum(m.mortality) },
    { text: "मिळालेली रोख रक्कम", right: fmtRupee(m.cashReceived) },
    { text: "दिलेली रोख रक्कम", right: fmtRupee(m.cashOut) },
    { text: "रोख जमा − रोख खर्च", right: fmtRupee(m.netCashFlow), bold: true },
    { text: "एकूण विक्री", right: fmtRupee(a.revenue), bold: true, gap: 70 },
    { text: "एकूण खर्च", right: fmtRupee(a.expenses) },
    { text: a.profit >= 0 ? "अंदाजित नफा" : "अंदाजित तोटा", right: fmtRupee(Math.abs(a.profit)), bold: true },
    { text: `विक्री नोंदी (${sales.length})`, bold: true, gap: 70 },
    ...sales.map((s) => ({
      text: `${formatDate(s.date)} · ${d.customers.find((c) => c.id === s.customerId)?.name ?? "रोख"}`,
      right: fmtRupee(s.total),
    })),
  ];
  await savePdf(`मासिक हिशोब · ${ym}`, lines, `GavRan-Farm-${ym}.pdf`, d);
}
