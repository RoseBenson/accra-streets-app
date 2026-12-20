// Small helpers shared by the mission generators. Each generator returns a plain mission object (see missions.js for the shapes).
import { fmt, DENOMS, sum } from "./money.js";
export const N = (prompt, answer, unit, facts, hints, explain, visual = null, unitText = "") => ({ type: "number", prompt, answer, unit, unitText, facts, hints, explain, visual });
export const B = (prompt, target, tokens, unit, facts, hints, explain, visual = null) => ({ type: "build", prompt, target, answer: target, tokens, unit, facts, hints, explain, visual });
export function C(r, prompt, correct, wrongs, facts, hints, explain, visual = null, keepOrder = false) {
  const all = [correct, ...wrongs]; const options = keepOrder ? all : r.shuffle(all);
  return { type: "choice", prompt, options, answer: options.indexOf(correct), facts, hints, explain, visual };
}
export const T = (prompt, answer, facts, hints, explain, visual = null) => ({ type: "text", prompt, answer, facts, hints, explain, visual });
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** "3 tins of tomatoes, 1 bag of rice and 2 loaves of bread" */
export function listText(lines) {
  const parts = lines.map((l) => `${l.qty} ${l.qty === 1 ? l.name : l.plural}`);
  return parts.length < 2 ? parts[0] : parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1];
}
/** The tokens a child may use at each level (L1 whole cedis, L2 adds 10p to 50p and bigger notes, L3 everything). */
export const TOKENS = { 1: [100, 200, 500, 1000], 2: [10, 20, 50, 100, 200, 500, 1000, 2000, 5000], 3: [...DENOMS].sort((a, b) => a - b) };
export const tokensFor = (level) => TOKENS[level] ?? TOKENS[3];
export const money = fmt;
export { sum };
export const pad2 = (n) => String(n).padStart(2, "0");
export const clock = (h, m) => `${h}:${pad2(m)}`;
export const maths = (a, b) => a * b;
