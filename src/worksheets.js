// Printable mission cards and worksheets, pure. A teacher with no devices can print these (or copy them to a chalkboard). Questions come from
// the same seeded generators as the game, so every printed answer is the verified answer.
import { makeMission, revealText } from "./missions.js";
import { skillById } from "./skills.js";
import { fmt } from "./money.js";
/** Plain-text version of the question, for paper. Objects that cannot be printed (a wallet, a basket) become written instructions. */
export function paperQuestion(m) {
  switch (m.type) {
    case "choice": return { q: m.prompt, lines: m.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`) };
    case "build": return { q: `${m.prompt} Write down the notes and coins you would use.`, lines: [] };
    case "basket": return { q: m.prompt.replace("Fill her basket with exactly that.", "Write how many of each she should put in the basket."), lines: [] };
    case "order": return { q: m.prompt.replace("Tap them one by one.", "Write the numbers 1 to " + m.options.length + " beside them."), lines: m.options.map((o) => `__ ${o}`) };
    case "text": return { q: m.prompt, lines: [] };
    default: return { q: m.prompt, lines: [] };
  }
}
export function paperAnswer(m) {
  if (m.type === "build") return fmt(m.target);
  if (m.type === "basket") return Object.entries(m.target).map(([k, v]) => `${v} × ${k}`).join(", ");
  if (m.type === "choice") return `${String.fromCharCode(65 + m.answer)}. ${m.options[m.answer]}`;
  if (m.type === "order") return m.answerOrder.map((i, k) => `${m.options[i]} (${k + 1})`).join("; ");
  return revealText(m);
}
export function worksheet(skillId, level, seed, count = 8) {
  const skill = skillById(skillId); if (!skill) return null;
  const qs = Array.from({ length: Math.max(1, Math.min(20, count)) }, (_, i) => makeMission(skillId, level, seed + i * 104729));
  return { skill, level, seed, items: qs.map((m, i) => ({ n: i + 1, ...paperQuestion(m), answer: paperAnswer(m), explain: m.explain })) };
}
