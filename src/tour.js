// The guided first mission ("Your first mission with Maa Efua"), with NO DOM. It works out which coach-mark to show from the page the child is
// on and how far they are through the practice mission. The child taps a place, starts a mission, deliberately misses once to meet the hints,
// answers right, earns a star and cedis, and sees how places unlock. It can be skipped at any time and replayed from the Help page.
import { makeMission } from "./missions.js";
import { TOUR } from "./copy.js";

export const TOUR_SKILL = "mall-cheaper", TOUR_LEVEL = 1, TOUR_SEED = 4242, TOUR_STEPS = 2, TOUR_UNLOCK_AT = 3;
export const tourHash = `#/play/${TOUR_SKILL}/${TOUR_LEVEL}/${TOUR_SEED}`;
export const isTourPlay = (skill, level, seed) => skill === TOUR_SKILL && Number(level) === TOUR_LEVEL && Number(seed) === TOUR_SEED;
/** The practice questions (rebuilt from the same seeds the mission runner uses). */
export const tourQuestions = () => Array.from({ length: TOUR_STEPS }, (_, i) => makeMission(TOUR_SKILL, TOUR_LEVEL, TOUR_SEED + i * 7919));
export const newProgress = () => ({ idx: 0, tries: 0, done: false, finished: false });
/** An option that is NOT right, and the right one, for the coach to name. */
export function tourChoices(m = tourQuestions()[0]) { const wrongIdx = m.options.findIndex((_, i) => i !== m.answer); return { wrong: m.options[wrongIdx], right: m.options[m.answer] }; }
/** Which coach-mark step to show: "map", "place", "wrong", "hint", "right", "q2", "next2", "results", "end", "lost", or null when there is no tour. */
export function tourStep(route, progress, tourState) {
  if (tourState !== "active") return null; const p = progress ?? newProgress(); const r = String(route ?? "#/");
  if (p.finished && /^#\/(\?.*)?$/.test(r)) return "end";
  if (r === tourHash) { if (p.finished) return "results"; if (p.idx === 0) return p.done ? "right" : p.tries > 0 ? "hint" : "wrong"; return p.done ? "next2" : "q2"; }
  if (p.finished) return "end";
  if (r === "#/" || r === "") return "map";
  if (r === "#/place/mall") return "place";
  return "lost";
}
/** The coach's words for a step, with {wrong}, {right}, {stars} and {unlock} filled in. */
export function tourText(step, { stars = 0 } = {}) {
  const c = tourChoices(); const unlock = stars >= TOUR_UNLOCK_AT ? TOUR.unlockOpen : TOUR.unlockMore.replace("{stars}", String(stars));
  return (TOUR[step] ?? "").replace("{wrong}", c.wrong).replace("{right}", c.right).replace("{unlock}", unlock);
}
/** The tour state kept on the device: "todo", "active", "done" or "skipped". */
export const tourReduce = (state, action) => ({ start: "active", skip: "skipped", finish: "done", replay: "active", reset: "todo" })[action] ?? state;
