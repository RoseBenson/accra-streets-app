// The wardrobe: which character items are free, which are earned and how, the character titles, and the collection count. Pure, no DOM.
// Rules: items are only ever ADDED. Once earned an item stays in `owned` for good (a skill box can drop later, the item does not go away). Nothing
// costs money and nothing runs out. Locked items stay visible with a plain "Earn ..." line. The names that point at real things (kente-style, adinkra-
// style, chef hat, trotro driver's cap) are flagged needs-review in the registry.
import { placeById } from "./places.js";
import { badgeById } from "../badges.js";
import { SKILLS } from "../skills.js";
import { HAIR, CLOTHS, ACCESSORIES, TRAILS, cleanLook } from "./look.js";

export const SLOTS = [
  { key: "hair", label: "Hair, headwrap or hat", list: HAIR }, { key: "cloth", label: "Clothes", list: CLOTHS },
  { key: "acc", label: "Something extra", list: ACCESSORIES }, { key: "trail", label: "Walking trail", list: TRAILS },
];
export const slotOf = (key) => SLOTS.find((s) => s.key === key);
/** The stable id of one item, for example "hair:chef". */
export const itemKey = (slot, i) => `${slot}:${slotOf(slot)?.list[i]?.id}`;
const place = (id, n) => ({ kind: "place", place: id, n }), stars = (n) => ({ kind: "stars", n }), badge = (id) => ({ kind: "badge", id });
/** The items that have to be earned. Everything not listed here is free from the start. */
export const RULES = {
  "hair:chef": place("chop", 6), "hair:driver": place("trotro", 6), "hair:scholar": place("school", 6),
  "cloth:festival": stars(20), "cloth:starlight": stars(45),
  "acc:ball": place("pitch", 6), "acc:adinkra": badge("b-explorer"), "acc:medal": { kind: "streak", n: 7 }, "acc:drum": badge("b-rhythm"),
  "trail:dust": stars(3), "trail:sparkle": stars(12), "trail:adinkra": { kind: "skills", box: 3, n: 5 },
};
export const EARNED_KEYS = Object.keys(RULES);
export const ALL_KEYS = SLOTS.flatMap((s) => s.list.map((_, i) => itemKey(s.key, i)));
const nameOf = (id) => { const n = placeById(id)?.name ?? id; return n.replace(/^The /, "the "); };
const skillsAt = (p, box) => SKILLS.filter((s) => (p.skills?.[s.id]?.box ?? 1) >= box).length;
/** How far along a rule is: { have, need }. */
export function ruleProgress(rule, p) {
  switch (rule.kind) {
    case "stars": return { have: p.stars ?? 0, need: rule.n };
    case "place": return { have: p.placeStars?.[rule.place] ?? 0, need: rule.n };
    case "badge": return { have: (p.badges ?? []).includes(rule.id) ? 1 : 0, need: 1 };
    case "missions": return { have: p.missions ?? 0, need: rule.n };
    case "streak": return { have: p.streak?.best ?? 0, need: rule.n };
    case "skills": return { have: skillsAt(p, rule.box), need: rule.n };
    default: return { have: 0, need: 1 };
  }
}
export const ruleMet = (rule, p) => { const r = ruleProgress(rule, p); return r.have >= r.need; };
/** The plain words for a rule, always starting "Earn" or "Win" so a child sees what to do. */
export function ruleText(rule) {
  switch (rule.kind) {
    case "stars": return `Earn ${rule.n} stars to unlock.`;
    case "place": return `Earn ${rule.n} stars at ${nameOf(rule.place)} to unlock.`;
    case "badge": return `Win the “${badgeById(rule.id)?.name ?? "sticker"}” sticker to unlock.`;
    case "missions": return `Finish ${rule.n} missions to unlock.`;
    case "streak": return `Play on ${rule.n} days in a row to unlock.`;
    case "skills": return `Get ${rule.n} skills up to box ${rule.box} to unlock.`;
    default: return "";
  }
}
/** Is this item free, already owned, or earned right now? */
export const isUnlocked = (p, slot, i) => { const key = itemKey(slot, i); const rule = RULES[key]; return !rule || (p.owned ?? []).includes(key) || ruleMet(rule, p); };
/** The keys the player owns after counting what they have earned now. `fresh` are the ones that are new. Nothing is ever removed. */
export function syncOwned(p) {
  const had = new Set(p.owned ?? []); const fresh = EARNED_KEYS.filter((k) => !had.has(k) && ruleMet(RULES[k], p));
  return { owned: [...EARNED_KEYS.filter((k) => had.has(k) || fresh.includes(k))], fresh };
}
/** Swap any item the player has not unlocked for the first free choice of its kind. */
export function allowedLook(look, p) {
  const l = cleanLook(look); for (const s of SLOTS) if (!isUnlocked(p, s.key, l[s.key])) l[s.key] = 0; return l;
}
/** How many items the player has collected out of all of them. */
export function collection(p) {
  let have = 0, total = 0; for (const s of SLOTS) s.list.forEach((_, i) => { total++; if (isUnlocked(p, s.key, i)) have++; }); return { have, total };
}
/** The item's display name from its key, for example "hair:chef" gives "Chef hat". */
export const itemName = (key) => { const [slot, id] = key.split(":"); return slotOf(slot)?.list.find((x) => x.id === id)?.name ?? key; };
/** Character titles, lowest to highest. The title shown is the highest one the player has reached. Words are English and flagged for review. */
export const TITLES = [
  { id: "new", name: "New Walker", rule: null }, { id: "street", name: "Street Walker", rule: stars(5) }, { id: "market", name: "Market Explorer", rule: place("makola", 4) },
  { id: "harbour", name: "Harbour Captain", rule: place("harbour", 4) }, { id: "story", name: "Story Friend", rule: place("story", 4) },
  { id: "town", name: "Town Explorer", rule: badge("b-explorer") }, { id: "star", name: "Star of Accra", rule: stars(60) },
];
export function titleFor(p) { let best = TITLES[0]; for (const t of TITLES) if (!t.rule || ruleMet(t.rule, p)) best = t; return best; }
/** The next title the player has not reached yet, with its rule text, or null at the top. */
export function nextTitle(p) { const i = TITLES.indexOf(titleFor(p)); const nx = TITLES.slice(i + 1).find((t) => !ruleMet(t.rule, p)); return nx ? { ...nx, text: ruleText(nx.rule) } : null; }
