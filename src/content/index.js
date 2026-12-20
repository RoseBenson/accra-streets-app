// The review registry: EVERY culture-specific item in the app, each with a stable id, a kind, a place and a review status.
// The 141 items that existed before round two were approved by the project's Ghanaian reviewer on 2026-12-19 (see baseline.js). Everything added
// in round two is "needs-review". The Reviewer page, the REVIEW.md sheet and the exports are all built from this one list.
import { PLACES } from "./places.js";
import { CHARACTERS } from "./people.js";
import { MALL_ITEMS, MARKET_ITEMS, MENU, ROUTE, BEACH_ITEMS, HOME_ITEMS, HOME_SOUPS, TEAMS } from "./items.js";
import { STRINGS } from "./language.js";
import { PROVERBS } from "./proverbs.js";
import { STORIES } from "./stories.js";
import { MORE_STORIES, MORE_PROVERBS, RIDDLES, RHYMES, SCHOOL_WORDS } from "./more.js";
import { BASELINE_IDS, REVIEWED_ON, REVIEWED_BY } from "./baseline.js";
import { BADGES } from "../badges.js";
import { SKILLS } from "../skills.js";
import { COINS, NOTES, fmt, tokenLabel } from "../money.js";
import { makeMission } from "../missions.js";
import { SAFETY } from "../gen-food.js";
import { SKIN_NAMES, HAIR, CLOTHS, ACCESSORIES, TRAILS, PRESETS } from "./look.js";
import { EARNED_KEYS, RULES, TITLES, itemName, ruleText } from "./wardrobe.js";

export const KINDS = ["place fact", "price", "food", "money", "proverb", "name", "story", "language string", "badge", "character", "mission text", "riddle", "rhyme"];
const BASE = new Set(BASELINE_IDS);
const it = (id, kind, place, text, note = "") => (BASE.has(id) ? { id, kind, place, text, status: "approved", reviewed: REVIEWED_ON, reviewedBy: REVIEWED_BY, note } : { id, kind, place, text, status: "needs-review", note });
export function buildRegistry() {
  const out = [];
  for (const p of PLACES) { out.push(it("name-" + p.id, "name", p.id, `${p.name}: ${p.what}`, "Place name and its short description.")); for (const f of p.facts) out.push(it(f.id, "place fact", p.id, f.text)); }
  out.push(it("fact-route", "place fact", "trotro", `The invented trotro route: ${ROUTE.join(", ")}.`, "Real place names in an invented order. Please check or replace."));
  for (const c of CHARACTERS) out.push(it("char-" + c.id, "character", PLACES.find((p) => p.who === c.id)?.id ?? "mall", `${c.name}, ${c.job}. “${c.hello}”`, "Invented character. Check the name, job and greeting."));
  out.push(it("look-skins", "character", "all", `Character editor skin tones: ${SKIN_NAMES.join(", ")}.`, "New in round three. Please check the range of tones is respectful and wide enough."));
  out.push(it("look-hair", "character", "all", `Character editor hair and headwrap styles: ${HAIR.map((x) => x.name).join(", ")}.`, "New. Please check the styles and the name Headwrap, and say what is missing."));
  out.push(it("look-cloth", "character", "all", `Character editor clothes, generic woven-strip colours: ${CLOTHS.map((x) => x.name).join(", ")}.`, "New. Made-up colourways, not real cloths. Please check they do not imitate or misname a real cloth."));
  out.push(it("look-acc", "character", "all", `Character editor extras: ${ACCESSORIES.map((x) => x.name).join(", ")}.`, "New. Please check the extras."));
  out.push(it("look-trail", "character", "all", `Character walking trails: ${TRAILS.map((x) => x.name).join(", ")}.`, "New in round four. The adinkra-style footprints are a made-up cartoon diamond, not a real adinkra symbol. Please check the name and say whether to rename or remove it."));
  out.push(it("look-presets", "character", "all", `Ten ready-made characters to pick from: ${PRESETS.map((x) => x.name).join(", ")}.`, "New in round four. The kente-style cloth, school uniform, football kit and boat-captain hat are cartoon versions. Please check the names, the colours and the range of looks."));
  out.push(it("wardrobe-rules", "badge", "all", `Wardrobe things that are earned, and how: ${EARNED_KEYS.map((k) => `${itemName(k)} (${ruleText(RULES[k])})`).join(" ")}`, "New in round four. Please check the names of the things to earn (chef hat, trotro driver's cap, scholar cap, festival cloth, adinkra-style pendant) are respectful and fitting."));
  out.push(it("wardrobe-titles", "badge", "all", `Character titles from progress: ${TITLES.map((t) => t.name).join(", ")}.`, "New in round four. Please check the titles read well and are respectful."));
  out.push(it("scene-landmarks", "place fact", "all", "The 3D map and place pictures show each place as a cartoon landmark: mall with a flag, market stalls with umbrellas, trotros at the station, open-air craft stalls with strip-woven cloth, a chop bar with a steaming pot, a kiosk, a harbour with a lighthouse, canoes and nets, a big shady tree with benches, a school, a football pitch, a beach with umbrellas and a family compound.", "New. Illustrations only. Please check nothing looks disrespectful or wrong for these places."));
  for (const m of MALL_ITEMS) out.push(it("price-mall-" + m.id, "price", "mall", `${m.name}: ${fmt(m.price)}`, "Invented, illustrative price."));
  for (const m of MARKET_ITEMS) out.push(it("price-makola-" + m.id, "price", "makola", `${m.name}: ${fmt(m.price)}`, "Invented, illustrative price (the game nudges it up or down)."));
  for (const m of BEACH_ITEMS) out.push(it("price-beach-" + m.id, "price", "beach", `${m.name}: ${fmt(m.price)}`, "Invented, illustrative price for a beach seller."));
  for (const m of HOME_ITEMS) out.push(it("price-home-" + m.id, "price", "home", `${m.name}: ${fmt(m.price)} for the week`, "Invented, illustrative price for a family budget."));
  for (const m of MENU) out.push(it("food-" + m.id, "food", "chop", `${m.name}: ${fmt(m.price)}`, "Dish name and an invented price."));
  for (const m of HOME_SOUPS) out.push(it("food-home-" + m.id, "food", "home", m.name, "Soup name used in the pot-of-soup fractions. Please check the name."));
  out.push(it("money-denoms", "money", "mall", `Coins: ${COINS.map(tokenLabel).join(", ")}. Notes: ${NOTES.map(tokenLabel).join(", ")}.`, "Denominations change over time. Please confirm what is in use."));
  out.push(it("names-teams", "name", "pitch", `Made-up team names: ${TEAMS.join(", ")}.`, "Invented. Please check none is a real club or sounds unfortunate."));
  for (const s of STRINGS) out.push(it(s.id, "language string", "all", `${s.text} = ${s.english} (${s.lang})`, s.reviewNote));
  for (const p of [...PROVERBS, ...MORE_PROVERBS]) out.push(it(p.id, "proverb", "story", `“${p.text}” Meaning: ${p.meaning}`, MORE_PROVERBS.includes(p) ? "Widely quoted, but origin and wording are not confirmed. Check, correct or remove." : "Origin and wording not confirmed. Check, correct or remove."));
  for (const s of [...STORIES, ...MORE_STORIES]) out.push(it(s.id, "story", "story", `${s.title}. ${s.text.join(" ")}`, "Original retelling of a traditional theme. Check tone and respect."));
  for (const r of RIDDLES) out.push(it(r.id, "riddle", "story", `${r.q} Answer: ${r.a}`, "Original riddle written for this game. Check it makes sense and is fair."));
  for (const r of RHYMES) out.push(it(r.id, "rhyme", "story", `${r.lines.join(" ")} Missing word: ${r.a}`, "Original rhyme written for this game. Check the tone."));
  out.push(it("words-school-spell", "mission text", "school", `Spelling bee words: ${SCHOOL_WORDS.map((w) => w.w).join(", ")}.`, "Everyday words. Please check spellings suit the school and add or remove words."));
  for (const b of BADGES) out.push(it(b.id, "badge", "all", `${b.name}: ${b.desc}`, "Name needs a Ghanaian eye."));
  for (const s of SAFETY) out.push(it(s.id, "mission text", "momo", `${s.text} Best answer: ${s.opts[0]}`, "Safety advice. Please check it matches local guidance."));
  for (const s of SKILLS) out.push(it("mission-" + s.id, "mission text", s.place, [1, 2, 3].map((l) => makeMission(s.id, l, 11).prompt).join(" | "), "Sample question wording at three levels."));
  return out;
}
export const REGISTRY = buildRegistry();
export const registryById = (id) => REGISTRY.find((x) => x.id === id);
