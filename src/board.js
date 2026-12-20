// "Today in Accra Streets": a proverb of the day, the story of the week and one number challenge, all chosen by the date (no network, no clock
// cheating needed). Also the class "this week" summary, which shows totals only and never ranks children. NO DOM.
import { ALL_PROVERBS, proverbOfTheDay } from "./content/proverbs.js";
import { ALL_STORIES } from "./content/stories.js";
import { SKILLS } from "./skills.js";
import { makeMission } from "./missions.js";
import { rng } from "./rng.js";
import { diffDays, addDays } from "./dates.js";

export const dayNumber = (iso) => diffDays("2026-01-01", iso);
export const weekNumber = (iso) => Math.floor(dayNumber(iso) / 7);
const NUMBER_SKILLS = SKILLS.filter((s) => ["mall", "makola", "trotro", "school", "pitch", "beach", "home", "harbour", "chop", "arts"].includes(s.place) && makeMission(s.id, 1, 1).type === "number").map((s) => s.id);
/** The one number challenge of the day: the same for everyone on the same date. `level` (1 to 3) comes from the player. */
export function numberChallenge(iso, level = 1) {
  const r = rng(dayNumber(iso) * 2654435 + 17); const skill = r.pick(NUMBER_SKILLS); const lv = Math.min(3, Math.max(1, level)); const seed = 1000 + (((dayNumber(iso) % 100000) + 100000) % 100000);
  const m = makeMission(skill, lv, seed); return { skill, level: lv, seed, prompt: m.prompt };
}
export const storyOfTheWeek = (iso) => ALL_STORIES[((weekNumber(iso) % ALL_STORIES.length) + ALL_STORIES.length) % ALL_STORIES.length];
export const noticeBoard = (iso, level = 1) => ({ proverb: proverbOfTheDay(iso), story: storyOfTheWeek(iso), challenge: numberChallenge(iso, level) });
/** A "this week" summary of class codes (from classView rows): who sent a code in the last 7 days, stars together, and the skills most practised. No names, no ranking. */
export function classWeek(rows, today) {
  const from = addDays(today, -6); const week = rows.filter((r) => r.date >= from && r.date <= today); const per = new Map(); let stars = 0, tried = 0;
  for (const r of week) { stars += r.stars; for (const s of r.skills.filter((x) => x.seen > 0)) { tried++; per.set(s.id, (per.get(s.id) ?? 0) + 1); } }
  const top = [...per.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([id, children]) => ({ id, children }));
  return { children: week.length, outOfDate: rows.length - week.length, stars, skillsPractised: per.size, skillTries: tried, top };
}
