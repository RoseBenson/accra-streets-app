// The six-question placement mini-check, and "practise what I find hard". NO DOM. The check is offered once and can be skipped. It only gives each
// skill a starting box (a guess that the game keeps adjusting), so older children begin at a fitting level instead of at the very start.
import { makeMission } from "./missions.js";
import { SKILLS, skillById } from "./skills.js";
import { placeOpen, skillState } from "./core.js";

/** Six probes, in rising difficulty: [skill, level]. */
export const PROBES = [["mall-count", 1], ["mall-total", 1], ["trotro-clock", 2], ["arts-skip", 2], ["makola-fraction", 2], ["chop-share", 3]];
export const placementQuestions = (seed) => PROBES.map(([s, l], i) => makeMission(s, l, seed + i * 131));
/** The year band (1 to 6) the answers suggest: the number right, at least 1. */
export const placementBand = (rights) => Math.min(6, Math.max(1, rights.filter(Boolean).length));
/** Starting box for a skill that has not been tried: boxes 3 for skills well below the band, 2 for those just below it, otherwise 1. */
export const startBox = (skill, band) => (skill.year[1] <= band - 2 ? 3 : skill.year[0] <= band - 1 ? 2 : 1);
/** Give untried skills their starting boxes, and lift each probe skill answered right. Returns a new player; never lowers anything. */
export function applyPlacement(p, rights) {
  const q = structuredClone(p); const band = placementBand(rights);
  for (const s of SKILLS) { const cur = q.skills[s.id]; if (cur && cur.seen > 0) continue; const b = startBox(s, band); if (b > 1) q.skills[s.id] = { box: b, due: "", seen: 0, right: 0, last: "" }; }
  PROBES.forEach(([id, level], i) => { if (!rights[i]) return; const cur = q.skills[id] ?? { box: 1, due: "", seen: 0, right: 0, last: "" }; q.skills[id] = { ...cur, box: Math.max(cur.box, level + 1) }; });
  q.placed = true; return q;
}
/** The skills a child finds hardest, in open places: tried at least twice, lowest share of first-try rights first, then lowest box. */
export function hardSkills(p, settings, max = 5) {
  return SKILLS.filter((s) => placeOpen(p, settings, s.place) && skillState(p, s.id).seen >= 2)
    .map((s) => { const st = skillState(p, s.id); return { skill: s.id, place: s.place, box: st.box, acc: st.right / st.seen, seen: st.seen }; })
    .filter((x) => x.acc < 0.8 || x.box <= 2).sort((a, b) => a.acc - b.acc || a.box - b.box || a.skill.localeCompare(b.skill)).slice(0, max);
}
export { skillById };
