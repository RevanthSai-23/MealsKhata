import { CURRENCY } from "@/lib/config";

/** "1,250" or "1,250.50" */
export function formatAmount(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
/** "AED 1,250" */
export function formatAED(n: number): string {
  return `${CURRENCY} ${formatAmount(n)}`;
}
/** Postgres numeric can arrive as a string; always work with numbers. */
export function toNumber(v: number | string | null | undefined): number {
  const n = typeof v === "string" ? Number(v) : (v ?? 0);
  return Number.isFinite(n) ? n : 0;
}
