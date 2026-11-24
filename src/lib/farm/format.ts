import type { Lang } from "@/lib/i18n";

const num = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function fmtNum(n: number): string {
  return num.format(Number.isFinite(n) ? n : 0);
}

export function fmtRupee(n: number): string {
  return `₹${fmtNum(Math.round(n))}`;
}

/** Feed amount stored in kg, shown as किलो + ग्रॅम: "12 किलो 500 ग्रॅम", "750 ग्रॅम" */
export function fmtKg(kg: number, lang: Lang = "mr"): string {
  const KG = lang === "en" ? "kg" : "किलो";
  const G = lang === "en" ? "g" : "ग्रॅम";
  const grams = Math.round((Number.isFinite(kg) ? kg : 0) * 1000);
  const sign = grams < 0 ? "-" : "";
  const abs = Math.abs(grams);
  const k = Math.floor(abs / 1000);
  const g = abs % 1000;
  if (k === 0 && g === 0) return `0 ${KG}`;
  if (k === 0) return `${sign}${g} ${G}`;
  if (g === 0) return `${sign}${fmtNum(k)} ${KG}`;
  return `${sign}${fmtNum(k)} ${KG} ${g} ${G}`;
}

export type FeedUnit = "kg" | "g";

export function toKg(value: number, unit: FeedUnit): number {
  return unit === "g" ? value / 1000 : value;
}

/** Pick a friendly unit for prefilling an edit form */
export function fromKg(kg: number): { value: string; unit: FeedUnit } {
  if (kg > 0 && kg < 1) return { value: String(Math.round(kg * 1000)), unit: "g" };
  return { value: kg ? String(kg) : "", unit: "kg" };
}
