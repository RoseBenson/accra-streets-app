// The data model, with no DOM. Several players on one device, each with skills in Leitner boxes, stars, cedis, stickers and a forgiving
// streak. Includes backup export and VALIDATED import, the result code a child can give a teacher, and the class summary from pasted codes.
import { isIso, diffDays } from "./dates.js";
import { review as leitnerReview, levelForBox, MAX_BOX } from "./leitner.js";
import { SKILLS, SKILL_IDS, skillById } from "./skills.js";
import { PLACES, placeById } from "./content/places.js";
import { AVATARS } from "./content/people.js";
import { defaultLook, cleanLook } from "./content/look.js";
import { newBadges } from "./badges.js";
import { syncOwned, EARNED_KEYS, allowedLook } from "./content/wardrobe.js";

export const APP = "accrastreets";
export const MAX_PLAYERS = 12;
const AVATAR_IDS = AVATARS.map((a) => a.id);
const PLACE_IDS = PLACES.map((p) => p.id);
const THEMES = ["day", "night", "contrast", "golden", "auto"];
export const newSettings = () => ({ theme: "day", light: "auto", sound: false, voice: true, mapTime: "auto", map3d: "auto", volume: 3, openAll: false, beatClock: false, reviewer: false, size: 3 });
/** Help state for the whole device: has the intro been seen, the guided first mission (todo, done or skipped), which tips were shown, and whether tips are off. */
export const newHelp = () => ({ intro: false, tour: "todo", hints: {}, hintsOff: false });
export const TIP_KEYS = ["map", "place", "locked", "wrong", "walk"];
export const newData = () => ({ v: 1, meta: { example: false }, settings: newSettings(), players: [], current: "", review: {}, help: newHelp() });
export const newPlayer = (id, nick, avatar) => ({ id, nick, avatar: AVATAR_IDS.includes(avatar) ? avatar : AVATAR_IDS[0], stars: 0, cedis: 0, missions: 0, skills: {}, badges: [], placeStars: {}, streak: { last: "", count: 0, best: 0 }, log: [], met: [], born: -1, placed: false, look: defaultLook(), picked: false, owned: [], fresh: [] });
const cleanText = (s, n) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
/** Nicknames: letters, spaces and a few marks only, so no real names, emails, numbers or addresses sneak in. */
export function cleanNick(s) {
  const t = String(s ?? "").normalize("NFC").trim().replace(/\s+/g, " "); if (t.length < 2 || t.length > 20) return null;
  return /^[\p{L}][\p{L}' -]*$/u.test(t) ? t : null;
}
export const makeId = (rnd = Math.random) => "p" + Math.floor(rnd() * 36 ** 6).toString(36).padStart(6, "0");
export function addPlayer(data, nick, avatar, rnd = Math.random) {
  const n = cleanNick(nick); if (!n) return { ok: false, error: "Use 2 to 20 letters. No numbers, no real names and no addresses, please." };
  if (data.players.length >= MAX_PLAYERS) return { ok: false, error: `This device already has ${MAX_PLAYERS} players.` };
  if (data.players.some((p) => p.nick.toLowerCase() === n.toLowerCase())) return { ok: false, error: "That nickname is already used on this phone. Try another one." };
  let id; do id = makeId(rnd); while (data.players.some((p) => p.id === id));
  const d = structuredClone(data); d.players.push(newPlayer(id, n, avatar)); d.current = id; return { ok: true, data: d, id };
}
export const currentPlayer = (data) => data.players.find((p) => p.id === data.current) ?? null;
export function removePlayer(data, id) { const d = structuredClone(data); d.players = d.players.filter((p) => p.id !== id); if (d.current === id) d.current = d.players[0]?.id ?? ""; return d; }
export function switchPlayer(data, id) { return data.players.some((p) => p.id === id) ? { ...data, current: id } : data; }

// ---- progress --------------------------------------------------------------------------------------------------------------------
export const skillState = (p, id) => p.skills[id] ?? { box: 1, due: "", seen: 0, right: 0, last: "" };
export const levelFor = (p, skillId) => levelForBox(skillState(p, skillId).box);
/** Record the result of one step: right at the first try moves the box up, anything else down one. Never below box 1. */
export function recordStep(p, skillId, firstTryRight, today) {
  if (!skillById(skillId)) return p;
  const s = skillState(p, skillId); const r = leitnerReview(s.box, firstTryRight, today);
  p.skills[skillId] = { box: r.box, due: r.due, seen: s.seen + 1, right: s.right + (firstTryRight ? 1 : 0), last: today };
  return p;
}
/** The streak forgives one missed day: playing the day after a one-day gap keeps the streak going. */
export function bumpStreak(streak, today) {
  const s = { last: streak.last, count: streak.count, best: streak.best };
  if (!s.last) { s.count = 1; } else { const gap = diffDays(s.last, today); if (gap <= 0) return s; s.count = gap <= 2 ? s.count + 1 : 1; }
  s.last = today; s.best = Math.max(s.best, s.count); return s;
}
/** Stars for a mission: each step gives 3 for a first-try right, 2 with one miss, 1 after a hint or a reveal. Total is rounded to 1 to 3. */
export const missionStars = (tries) => { const pts = tries.map((t) => (t === 0 ? 3 : t === 1 ? 2 : 1)); return Math.max(1, Math.min(3, Math.round(pts.reduce((a, b) => a + b, 0) / Math.max(1, pts.length)))); };
export const cedisFor = (stars, level, quick = false) => stars * level * 50 + (quick ? 50 : 0);
/** Apply a finished mission to the data (returns a new copy). result: {skill, level, tries:[0..3], quick} */
export function finishMission(data, pid, result, today) {
  const d = structuredClone(data); const p = d.players.find((x) => x.id === pid); if (!p) return { data, stars: 0, cedis: 0, badges: [], items: [] };
  const stars = missionStars(result.tries); const cedis = cedisFor(stars, result.level, result.quick); const place = skillById(result.skill)?.place;
  result.tries.forEach((t) => recordStep(p, result.skill, t === 0, today));
  p.stars += stars; p.cedis += cedis; p.missions += 1; if (place) p.placeStars[place] = (p.placeStars[place] ?? 0) + stars;
  p.streak = bumpStreak(p.streak, today); p.log = [...p.log, { d: today, s: result.skill, l: result.level, r: stars }].slice(-40);
  const got = newBadges(p); p.badges.push(...got);
  const wd = syncOwned(p); p.owned = wd.owned; p.fresh = [...new Set([...(p.fresh ?? []), ...wd.fresh])];
  return { data: d, stars, cedis, badges: got, items: wd.fresh };
}
export function markMet(data, pid, charId) { const d = structuredClone(data); const p = d.players.find((x) => x.id === pid); if (p && !p.met.includes(charId)) p.met.push(charId); return d; }
export const placeOpen = (p, settings, placeId) => { const pl = placeById(placeId); return !!pl && (settings.openAll || p.stars >= pl.unlock); };
/** Up to three suggestions: due skills in open places first, then the lowest boxes. Pure and explainable. */
export function missionBoard(p, settings, today) {
  const open = SKILLS.filter((s) => placeOpen(p, settings, s.place)); const rows = open.map((s) => { const st = skillState(p, s.id); return { skill: s.id, place: s.place, box: st.box, seen: st.seen, due: st.seen === 0 ? "0000-00-00" : st.due }; });
  const picked = []; const placesUsed = new Set();
  for (const x of rows.filter((r) => r.due <= today).sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box || a.skill.localeCompare(b.skill))) { if (!placesUsed.has(x.place) && picked.length < 3) { picked.push({ ...x, why: x.seen === 0 ? "New for you" : "Time to practise" }); placesUsed.add(x.place); } }
  for (const x of [...rows].sort((a, b) => a.box - b.box || a.skill.localeCompare(b.skill))) { if (picked.length >= 3) break; if (!picked.some((q) => q.skill === x.skill)) picked.push({ ...x, why: "Keep growing" }); }
  return picked;
}
export const levelNames = ["", "Level 1", "Level 2", "Level 3"];

// ---- backup ----------------------------------------------------------------------------------------------------------------------
export const exportJson = (data) => JSON.stringify({ app: APP, exportedAt: new Date().toISOString(), data });
const int = (v, lo, hi, dflt = lo) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.trunc(v))) : dflt);
function cleanPlayer(x, ids) {
  const id = /^p[0-9a-z]{6}$/.test(x?.id) && !ids.has(x.id) ? x.id : null; const nick = cleanNick(x?.nick); if (!id || !nick) return null; ids.add(id);
  const p = newPlayer(id, nick, x.avatar); p.stars = int(x.stars, 0, 100000); p.cedis = int(x.cedis, 0, 100000000); p.missions = int(x.missions, 0, 100000);
  for (const sid of SKILL_IDS) { const s = x.skills && Object.hasOwn(x.skills, sid) ? x.skills[sid] : null; if (s && typeof s === "object") p.skills[sid] = { box: int(s.box, 1, MAX_BOX, 1), due: isIso(s.due) ? s.due : "", seen: int(s.seen, 0, 100000), right: int(s.right, 0, 100000), last: isIso(s.last) ? s.last : "" }; }
  for (const pid of PLACE_IDS) if (x.placeStars && Object.hasOwn(x.placeStars, pid)) p.placeStars[pid] = int(x.placeStars[pid], 0, 100000);
  p.badges = Array.isArray(x.badges) ? [...new Set(x.badges.filter((b) => typeof b === "string" && /^b-[a-z0-9]{2,12}$/.test(b)))].slice(0, 40) : [];
  const st = x.streak ?? {}; p.streak = { last: isIso(st.last) ? st.last : "", count: int(st.count, 0, 10000), best: int(st.best, 0, 10000) };
  p.log = Array.isArray(x.log) ? x.log.filter((l) => l && isIso(l.d) && SKILL_IDS.includes(l.s)).slice(-40).map((l) => ({ d: l.d, s: l.s, l: int(l.l, 1, 3), r: int(l.r, 1, 3) })) : [];
  p.met = Array.isArray(x.met) ? x.met.filter((m) => typeof m === "string" && /^[a-z]{2,10}$/.test(m)).slice(0, 12) : [];
  p.born = Number.isInteger(x.born) && x.born >= 0 && x.born <= 6 ? x.born : -1; p.placed = x.placed === true; p.look = cleanLook(x.look); p.picked = x.picked === true;
  const keep = (a) => (Array.isArray(a) ? [...new Set(a.filter((k) => typeof k === "string" && EARNED_KEYS.includes(k)))] : []);
  p.owned = keep(x.owned); const wd = syncOwned(p); p.owned = wd.owned; p.fresh = keep(x.fresh).filter((k) => p.owned.includes(k)); p.look = allowedLook(p.look, p);
  return p;
}
/** Read a backup file. Accepts only what it understands, clamps every number, ignores everything else. Returns {ok, data} or {ok:false, error}. */
export function parseImport(text) {
  if (typeof text !== "string" || text.length > 3_000_000) return { ok: false, error: "That file is too big to be an Accra Streets backup." };
  let raw; try { raw = JSON.parse(text); } catch { return { ok: false, error: "That does not look like an Accra Streets backup file." }; }
  if (!raw || typeof raw !== "object" || raw.app !== APP || !raw.data || typeof raw.data !== "object") return { ok: false, error: "That file is not an Accra Streets backup." };
  const x = raw.data; const out = newData(); const ids = new Set();
  out.players = (Array.isArray(x.players) ? x.players : []).slice(0, MAX_PLAYERS).map((p) => cleanPlayer(p, ids)).filter(Boolean);
  const nicks = new Set(); out.players = out.players.filter((p) => { const k = p.nick.toLowerCase(); if (nicks.has(k)) return false; nicks.add(k); return true; });
  out.current = out.players.some((p) => p.id === x.current) ? x.current : out.players[0]?.id ?? "";
  const s = x.settings && typeof x.settings === "object" ? x.settings : {}; const ns = newSettings();
  out.settings = { ...ns, theme: THEMES.includes(s.theme) ? s.theme : ns.theme, light: ["auto", "on", "off"].includes(s.light) ? s.light : "auto", sound: s.sound === true, voice: s.voice !== false, mapTime: ["auto", "day", "golden", "night"].includes(s.mapTime) ? s.mapTime : "auto", map3d: ["auto", "3d", "simple"].includes(s.map3d) ? s.map3d : "auto", volume: int(s.volume, 1, 5, 3), openAll: s.openAll === true, beatClock: s.beatClock === true, reviewer: s.reviewer === true, size: int(s.size, 1, 5, 3) };
  const rv = x.review && typeof x.review === "object" ? x.review : {};
  for (const k of Object.keys(rv).slice(0, 2000)) { const e = rv[k]; if (/^[\w-]{2,60}$/.test(k) && e && ["approved", "change", "remove"].includes(e.verdict)) out.review[k] = { verdict: e.verdict, note: cleanText(e.note, 500) }; }
  const hp = x.help && typeof x.help === "object" ? x.help : {}; out.help = { intro: hp.intro === true, tour: ["todo", "done", "skipped"].includes(hp.tour) ? hp.tour : "todo", hints: {}, hintsOff: hp.hintsOff === true };
  for (const k of TIP_KEYS) if (hp.hints && Object.hasOwn(hp.hints, k) && hp.hints[k] === true) out.help.hints[k] = true;
  return { ok: true, data: out };
}

// ---- result code and class view ------------------------------------------------------------------------------------------------
const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0").slice(0, 4); };
/** A short code a child can copy to a teacher: nickname, date, stars and skill boxes. It holds no other personal data. */
export function makeCode(p, today) {
  const body = JSON.stringify({ n: p.nick, d: today, s: p.stars, k: SKILL_IDS.map((id, i) => [i, p.skills[id]]).filter(([, s]) => s).map(([i, s]) => [i, s.box, s.right, s.seen]) });
  const enc = b64(body); return `AS1-${enc}-${fnv(enc)}`;
}
export function parseCode(text) {
  const m = /^AS1-([A-Za-z0-9_-]{4,6000})-([0-9a-f]{4})$/.exec(String(text ?? "").trim()); if (!m || fnv(m[1]) !== m[2]) return { ok: false, error: "That code is not complete. Copy the whole code." };
  let o; try { o = JSON.parse(unb64(m[1])); } catch { return { ok: false, error: "That code could not be read." }; }
  const nick = cleanNick(o?.n); if (!nick || !isIso(o?.d) || !Array.isArray(o.k)) return { ok: false, error: "That code could not be read." };
  const skills = o.k.filter((e) => Array.isArray(e) && Number.isInteger(e[0]) && SKILL_IDS[e[0]]).slice(0, SKILL_IDS.length).map((e) => ({ id: SKILL_IDS[e[0]], box: int(e[1], 1, 5, 1), right: int(e[2], 0, 100000), seen: int(e[3], 0, 100000) }));
  return { ok: true, nick, date: o.d, stars: int(o.s, 0, 100000), skills };
}
/** Summarise pasted codes: one row per child, plus the average box per skill (only skills at least one child has tried). */
export function classView(texts) {
  const rows = [], bad = []; const seen = new Map();
  texts.map((t) => t.trim()).filter(Boolean).forEach((t) => { const r = parseCode(t); if (!r.ok) { bad.push(t.slice(0, 24)); return; } const k = r.nick.toLowerCase(); if (!seen.has(k) || seen.get(k).date <= r.date) seen.set(k, r); });
  rows.push(...seen.values()); const per = {};
  for (const r of rows) for (const s of r.skills) (per[s.id] ??= []).push(s.box);
  const skills = Object.entries(per).map(([id, bx]) => ({ id, children: bx.length, avg: bx.reduce((a, b) => a + b, 0) / bx.length, low: bx.filter((b) => b <= 2).length })).sort((a, b) => a.avg - b.avg || a.id.localeCompare(b.id));
  return { rows: rows.sort((a, b) => a.nick.localeCompare(b.nick)), skills, bad };
}
