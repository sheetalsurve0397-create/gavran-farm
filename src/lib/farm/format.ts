const num = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function fmtNum(n: number): string {
  return num.format(Number.isFinite(n) ? n : 0);
}

export function fmtRupee(n: number): string {
  return `₹${fmtNum(Math.round(n))}`;
}

export function fmtKg(n: number): string {
  return `${fmtNum(n)} किलो`;
}
