// Ghanaian money, held as whole pesewas (integers) everywhere so there is never a rounding error. 100 pesewas = GH₵ 1.
// The denominations below are flagged for review because they change over time. These are drawn tokens, not real banknote designs.
export const COINS = [1, 5, 10, 20, 50, 100, 200];
export const NOTES = [500, 1000, 2000, 5000, 10000, 20000];
export const DENOMS = [...NOTES, ...COINS].sort((a, b) => b - a);
export const isNote = (v) => v >= 500;
export const isMoney = (n) => Number.isSafeInteger(n) && n >= 0;
/** "GH₵ 12.50" for 1250; whole cedis drop the pesewas ("GH₵ 5") unless full is true. */
export function fmt(p, full = false) {
  if (!Number.isSafeInteger(p)) throw new RangeError("money must be whole pesewas");
  const neg = p < 0; const a = Math.abs(p); const c = Math.floor(a / 100), ps = a % 100;
  const body = ps === 0 && !full ? String(c) : `${c}.${String(ps).padStart(2, "0")}`;
  return `${neg ? "-" : ""}GH₵ ${body}`;
}
/** Label for a token: "50p" under one cedi, "GH₵ 5" otherwise. */
export const tokenLabel = (v) => (v < 100 ? `${v}p` : `GH₵ ${v / 100}`);
/** Read what a child typed: "12", "12.5", "12.50", "GH₵ 12.50", "50p". Returns whole pesewas or null. Never guesses at odd input. */
export function parseMoney(text) {
  const s = String(text ?? "").trim().toLowerCase().replace(/\s+/g, "").replace(/^(gh₵|ghs|gh¢|₵|¢)/, "");
  let m = /^(\d{1,6})p$/.exec(s); if (m) return Number(m[1]);
  m = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(s); if (!m) return null;
  return Number(m[1]) * 100 + (m[2] ? Number(m[2].padEnd(2, "0")) : 0);
}
export const sum = (a) => a.reduce((x, y) => x + y, 0);
/** The fewest tokens that make `amount` (greedy is exact for this set of denominations). */
export function makeChange(amount, denoms = DENOMS) {
  if (!isMoney(amount)) throw new RangeError("amount must be whole pesewas");
  const ds = [...denoms].sort((a, b) => b - a); const out = []; let left = amount;
  for (const d of ds) while (left >= d) { out.push(d); left -= d; }
  if (left !== 0) throw new RangeError("cannot make that amount");
  return out;
}
/** Change owed: what you hand back when `paid` covers `cost`. Throws if the payment is short. */
export function changeFor(paid, cost) { if (paid < cost) throw new RangeError("payment is less than the cost"); return paid - cost; }
/** Exact percentage of an amount in pesewas; throws rather than round, so the game only uses sums that come out whole. */
export function percentOf(pct, amount) { const x = pct * amount; if (x % 100 !== 0) throw new RangeError("not a whole number of pesewas"); return x / 100; }
/** "2 kg 500 g", "750 g", "3 kg" */
export const fmtWeight = (g) => { const kg = Math.floor(g / 1000), r = g % 1000; return [kg ? `${kg} kg` : "", r ? `${r} g` : ""].filter(Boolean).join(" ") || "0 g"; };
export const fmtMl = (ml) => (ml >= 1000 && ml % 1000 === 0 ? `${ml / 1000} litre${ml === 1000 ? "" : "s"}` : `${ml} ml`);
