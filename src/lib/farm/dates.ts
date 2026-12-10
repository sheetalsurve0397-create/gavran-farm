const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MR_MONTHS = [
  "जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून",
  "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर",
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar date as YYYY-MM-DD */
export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayStr(): string {
  return toDateStr(new Date());
}

function parts(s: string): [number, number, number] {
  const [y, m, d] = s.split("-").map(Number);
  return [y ?? 1970, m ?? 1, d ?? 1];
}

export function addDays(s: string, days: number): string {
  const [y, m, d] = parts(s);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** Whole days from a to b (b - a) */
export function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = parts(a);
  const [y2, m2, d2] = parts(b);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

/** "07 Nov 2026" */
export function formatDate(s: string): string {
  if (!s) return "";
  const [y, m, d] = parts(s);
  return `${pad(d)} ${MONTHS[m - 1] ?? ""} ${y}`;
}

/** "Nov 2026" */
export function formatMonthYear(s: string): string {
  const [y, m] = parts(s);
  return `${MONTHS[m - 1] ?? ""} ${y}`;
}

const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Full month name + year in the app language: "नोव्हेंबर 2026" / "November 2026" */
export function marathiMonth(ym: string, lang: "mr" | "hi" | "en" = "mr"): string {
  const [y, m] = parts(`${ym}-01`);
  return `${(lang === "en" ? EN_MONTHS : MR_MONTHS)[m - 1] ?? ""} ${y}`;
}

export function monthKey(s: string): string {
  return s.slice(0, 7);
}
