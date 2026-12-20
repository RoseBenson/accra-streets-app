// Mission registry and the checking rules. A mission is plain data built from a seed, so it can be rebuilt exactly and every answer verified.
//   number  : answer is a whole number (money in pesewas)         choice : answer is the index of the right option
//   build   : the child picks tokens whose values add to `target` basket : counts per item id must equal `target`
//   order   : `answerOrder` lists option indexes in the right order  text : the typed word must match `answer`
import { rng } from "./rng.js";
import { parseMoney, sum } from "./money.js";
import { skillById } from "./skills.js";
import * as shop from "./gen-shop.js";
import * as travel from "./gen-travel.js";
import * as food from "./gen-food.js";
import * as sea from "./gen-sea.js";
import * as school from "./gen-school.js";
import * as coast from "./gen-coast.js";
import * as extra from "./gen-extra.js";

export const GENERATORS = {
  "mall-count": shop.mallCount, "mall-basket": shop.mallBasket, "mall-total": shop.mallTotal, "mall-pay": shop.mallPay, "mall-change": shop.mallChange, "mall-cheaper": shop.mallCheaper, "mall-budget": shop.mallBudget,
  "makola-heaps": shop.makolaHeaps, "makola-fraction": shop.makolaFraction, "makola-weigh": shop.makolaWeigh, "makola-discount": shop.makolaDiscount, "makola-profit": shop.makolaProfit,
  "trotro-fare": travel.trotroFare, "trotro-change": travel.trotroChange, "trotro-seats": travel.trotroSeats, "trotro-clock": travel.trotroClock, "trotro-duration": travel.trotroDuration, "trotro-route": travel.trotroRoute,
  "arts-pattern": travel.artsPattern, "arts-skip": travel.artsSkip, "arts-array": travel.artsArray, "arts-symmetry": travel.artsSymmetry, "arts-area": travel.artsArea,
  "chop-bill": food.chopBill, "chop-share": food.chopShare, "chop-fraction": food.chopFraction, "chop-measure": food.chopMeasure, "chop-menu": food.chopMenu,
  "momo-balance": food.momoBalance, "momo-add": food.momoAdd, "momo-fee": food.momoFee, "momo-safety": food.momoSafety, "momo-check": food.momoCheck,
  "harbour-groups": sea.harbourGroups, "harbour-place": sea.harbourPlace, "harbour-round": sea.harbourRound, "harbour-weight": sea.harbourWeight, "harbour-chart": sea.harbourChart,
  "story-read": sea.storyRead, "story-order": sea.storyOrder, "story-vocab": sea.storyVocab, "story-spell": sea.storySpell, "story-proverb": sea.storyProverb, "story-rhyme": sea.storyRhyme,
  "school-tables": school.schoolTables, "school-array": school.schoolArray, "school-bonds": school.schoolBonds, "school-word": school.schoolWord, "school-spell": school.schoolSpell, "school-time": school.schoolTime,
  "pitch-tally": school.pitchTally, "pitch-bars": school.pitchBars, "pitch-heights": school.pitchHeights, "pitch-league": school.pitchLeague, "pitch-stats": school.pitchStats, "pitch-fraction": school.pitchFraction,
  "beach-length": coast.beachLength, "beach-capacity": coast.beachCapacity, "beach-tides": coast.beachTides, "beach-pattern": coast.beachPattern, "beach-shapes": coast.beachShapes, "beach-share": coast.beachShare,
  "home-share": coast.homeShare, "home-budget": coast.homeBudget, "home-calendar": coast.homeCalendar, "home-soup": coast.homeSoup, "home-days": coast.homeDays,
  "arts-rhythm": extra.artsRhythm, "arts-clap": extra.artsClap, "arts-beats": extra.artsBeats,
  "story-tale-read": extra.taleRead, "story-tale-order": extra.taleOrder, "story-tale-vocab": extra.taleVocab, "story-tale-spell": extra.taleSpell, "story-riddle": extra.storyRiddle, "story-rhyme-fill": extra.storyRhymeFill, "story-proverb-more": extra.storyProverbMore,
};
export function makeMission(skillId, level, seed) {
  const gen = GENERATORS[skillId]; if (!gen || !skillById(skillId)) throw new Error("Unknown skill " + skillId);
  const lv = Math.min(3, Math.max(1, Math.trunc(level) || 1));
  return { skill: skillId, level: lv, seed, ...gen(rng(Number(seed) * 31 + lv * 7 + 1), lv) };
}
/** Three steps per mission, each from its own seed so a mission can be rebuilt from one number. */
export const missionSteps = (skillId, level, seed, count = 3) => Array.from({ length: count }, (_, i) => makeMission(skillId, level, seed + i * 7919));
const norm = (s) => String(s ?? "").toLowerCase().replace(/[^a-z]/g, "");
/** Check one response. number: text or number; choice: index; build: array of token values; basket: {id: qty}; order: array of option indexes; text: string. */
export function check(m, resp) {
  switch (m.type) {
    case "number": { if (m.unit === "money") { const v = typeof resp === "number" ? resp : parseMoney(resp); return v === m.answer; } const t = String(resp ?? "").trim().replace(/[ ,]/g, ""); return /^\d{1,7}$/.test(t) && Number(t) === m.answer; }
    case "choice": return Number.isInteger(resp) && resp === m.answer;
    case "build": return Array.isArray(resp) && resp.every((v) => Number.isSafeInteger(v) && v > 0) && sum(resp) === m.target;
    case "basket": { if (!resp || typeof resp !== "object") return false; const ids = new Set([...Object.keys(m.target), ...Object.keys(resp)]); return [...ids].every((id) => (Number(resp[id]) || 0) === (m.target[id] || 0)); }
    case "order": return Array.isArray(resp) && resp.length === m.answerOrder.length && resp.every((v, i) => v === m.answerOrder[i]);
    case "text": return norm(resp) === norm(m.answer);
    default: return false;
  }
}
/** What to show as "the answer" in a kind reveal. */
export function revealText(m) {
  switch (m.type) {
    case "number": return m.unit === "money" ? `GH₵ ${(m.answer / 100).toFixed(2)}` : `${m.answer}${m.unitText ? " " + m.unitText : ""}`;
    case "choice": return m.options[m.answer];
    case "order": return m.answerOrder.map((i) => m.options[i]).join(" → ");
    case "text": return m.answer;
    default: return "";
  }
}
export const ALL_PLACES_SKILLS = Object.keys(GENERATORS);
