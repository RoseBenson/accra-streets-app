// The map on the home page: the 3D map when the phone can draw it, otherwise (or by choice) the simple illustrated SVG map. The choice is visible
// and reversible. If the 3D map cannot start it falls back to the simple map by itself and says so.
import { h, art } from "./ui.js";
import { ctx } from "./ctx.js";
import { PLACES } from "./content/places.js";
import { mapSvg } from "./map.js";
import { placeOpen } from "./core.js";
import { lightOn, mapPhase } from "./prefs.js";
import { chooseMap, budget, REASONS } from "./gl/decide.js";
import { createMap3D, webglSupported } from "./gl/map3d.js";
import { hourFor } from "./gl/light.js";
import { paintCoach } from "./v-tour.js";
import { titleFor } from "./content/wardrobe.js";

let webglOk = null; const supported = () => (webglOk ??= webglSupported());
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const mapChoice = (s) => chooseMap({ pref: s.map3d, webgl: s.map3d === "simple" ? true : supported(), lightOn: lightOn(s), saveData: navigator.connection?.saveData === true, deviceMemory: navigator.deviceMemory ?? 8 });

/** Build the map section for the player `p`. */
export function mapSection(p) {
  const s = ctx.data.settings; const phase = mapPhase(s); const dec = mapChoice(s); const host = h("div", { class: dec.mode === "3d" ? "mapwrap3d" : "mapwrap", "data-phase": phase, "data-mode": dec.mode });
  const note = h("p", { class: "tiny maphint", id: "map-mode", role: "status" }, dec.mode === "3d" ? "Showing the 3D map. On a phone or tablet one finger scrolls the page past the map; tap Enlarge to move the map with one finger." : `Showing the simple map. ${REASONS[dec.reason] ?? ""}`);
  const svg = () => art(mapSvg({ phase, open: (id) => placeOpen(p, s, id), starsAt: (id) => p.placeStars[id] ?? 0 }));
  const set = (map3d) => { ctx.commit({ ...ctx.data, settings: { ...ctx.data.settings, map3d } }); ctx.say(map3d === "simple" ? "Showing the simple map." : "Showing the 3D map."); ctx.refresh(); setTimeout(() => document.getElementById("map-switch")?.focus(), 60); };
  const walkNote = h("p", { class: "tiny maphint", id: "walk-note" }, "Walk the town (street view) needs the 3D map and a phone that can draw it.");
  const toggle = h("button", { class: "btn ghost small", id: "map-switch", type: "button", onclick: () => set(dec.mode === "3d" ? "simple" : "3d") }, dec.mode === "3d" ? "Use the simple map" : "Use the 3D map");
  const fallback = (why) => { host.className = "mapwrap"; host.dataset.mode = "simple"; host.replaceChildren(svg()); walkNote.hidden = false; note.textContent = `Showing the simple map. ${REASONS[why] ?? REASONS.failed}`; toggle.textContent = "Try the 3D map again"; toggle.onclick = () => set("3d"); ctx.leave = null; };
  if (dec.mode === "simple") host.append(svg());
  else queueMicrotask(() => {
    try {
      const list = () => PLACES.map((pl) => ({ id: pl.id, name: pl.name, short: pl.short, what: pl.what, unlock: pl.unlock, open: placeOpen(p, s, pl.id), stars: p.stars, placeStars: p.placeStars[pl.id] ?? 0 }));
      const map = createMap3D(host, { places: list(), look: p.look, hour: hourFor(s.mapTime), reduced: reducedMotion() || lightOn(s), budget: budget({ deviceMemory: navigator.deviceMemory ?? 8, saveData: navigator.connection?.saveData === true, lightOn: lightOn(s) }), flyIn: !ctx.data.meta.example, nick: p.nick, title: titleFor(p).name, hintSeen: ctx.data.help.hintsOff || ctx.data.help.hints.walk === true, onHint: () => { const hp = ctx.data.help; ctx.commit({ ...ctx.data, help: { ...hp, hints: { ...hp.hints, walk: true } } }); }, say: ctx.say, onOpen: (id) => ctx.go(`#/place/${id}`), onEscape: () => document.getElementById("list-link")?.focus(), onFail: fallback });
      host.map3d = map; ctx.leave = () => map.destroy(); paintCoach();
    } catch (e) { console.warn("3D map could not start:", e?.message ?? e); fallback("failed"); }
  });
  walkNote.hidden = dec.mode === "3d";
  return { host, note, toggle, walkNote };
}

/** A quiet, slowly turning 3D view of Accra for the top of the welcome page (decorative). Null when the simple map is in use. */
export function welcomeBackdrop() {
  const s = ctx.data.settings; if (mapChoice(s).mode !== "3d") return null; const host = h("div", { class: "welcome-bd", "aria-hidden": "true" });
  queueMicrotask(() => {
    try { const map = createMap3D(host, { backdrop: true, places: [], look: undefined, hour: hourFor(s.mapTime), reduced: reducedMotion() || lightOn(s), budget: budget({ deviceMemory: navigator.deviceMemory ?? 8, saveData: navigator.connection?.saveData === true, lightOn: lightOn(s) }), say: () => {}, onOpen: () => {} }); host.map3d = map; ctx.leave = () => map.destroy(); } catch { host.remove(); }
  });
  return host;
}
