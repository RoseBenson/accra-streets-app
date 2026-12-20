// The 3D map of Accra: builds the canvas, the real HTML buttons over each place, the controls, the camera input, the day and night light, the
// player's character (with its name tag, glow and trail), the enlarged frame, "walk the town" at eye level and the render loop. Everything here is
// made by hand with no libraries. It renders on demand, caps its frame rate, pauses when hidden or off screen, survives a lost GL context and frees
// every GL object in destroy(). The simple SVG map is the fallback (see decide.js).
import { h, icon } from "../ui.js";
import { createScene } from "./scene.js";
import { buildCity, placeSpheres, PICK } from "./city.js";
import { buildModels, buildCharacter, trotroRoutes, walkerRoutes, birdPaths } from "./models.js";
import { multiply, translation, rotationY, rotationZ, rotationX, scaling, invert, project, screenRay, pickSpheres } from "./math.js";
import { newCamera, clampCamera, viewMatrix, projMatrix, panBy, orbitBy, zoomBy, stepInertia, approach, flyInAt, keyMove, homeFor, eyeOf, charScale } from "./camera.js";
import { lightAt, toCss } from "./light.js";
import { walkAt, pingPong, smoothLine, trimRoute } from "./path.js";
import { shortestPath, POS, NODES } from "../world.js";
import { fullReduce, supportsApi, isFull, enlargeLabel, trapNext } from "./frame.js";
import { allSolids, newWalker, stepWalk, inputFrom, startAt, doorOf, walkView, walkProj, eyeCamera, nearDoor, placesNear, SIGN_R } from "./walk.js";
import { lookParts } from "../content/look.js";

let CITY = null; const getCity = () => (CITY ??= buildCity(7));
let flown = false; let charAt = "makola"; let lastWalker = null; // remembered while the page stays open, so the child's character is where they left it
export const resetMemory = () => { flown = false; charAt = "makola"; lastWalker = null; };
export function webglSupported() {
  try { const c = document.createElement("canvas"); const g = c.getContext("webgl") ?? c.getContext("experimental-webgl"); const ok = !!g; g?.getExtension("WEBGL_lose_context")?.loseContext(); return ok; } catch { return false; }
}
const trs = (x, y, z, ry = 0, s = 1, rz = 0, rx = 0) => { let m = multiply(translation(x, y, z), rotationY(ry)); if (rz) m = multiply(m, rotationZ(rz)); if (rx) m = multiply(m, rotationX(rx)); return s === 1 ? m : multiply(m, scaling(s, s, s)); };
const STAR_PTS = Array.from({ length: 34 }, (_, i) => [((i * 97) % 100) + 0.5, ((i * 53) % 46) + 2, 0.8 + ((i * 7) % 3) * 0.5]);
const starsSvg = () => `<svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true" focusable="false">${STAR_PTS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 0.25}"/>`).join("")}</svg>`;
const HINT = "Walk with W A S D or the arrow keys, or the round pad on a touch screen. Drag the picture to look around. At a door, press the Enter button or the F key. Escape or the Back button returns to the map.";

/** Create the 3D map inside `root` (the frame that Enlarge makes big). Throws if WebGL cannot start (the caller then shows the simple map). */
export function createMap3D(root, o) {
  const budget = o.budget ?? { fps: 60, idleFps: 24, dpr: 1.5 }; const reduced = !!o.reduced; const backdrop = !!o.backdrop;
  const canvas = h("canvas", { class: "m3d-canvas", "aria-hidden": "true" }); const scene = createScene(canvas, { antialias: budget.dpr > 1 }); // throws if WebGL is missing
  const city = getCity(); let places = o.places.slice(); let hour = o.hour ?? 12; let light = lightAt(hour); let look = o.look; let destroyed = false; let who = { nick: o.nick ?? "", title: o.title ?? "" };
  const SOLIDS = allSolids(city.solids);
  // ---- GPU resources -------------------------------------------------------------------------------------------------------------------
  const rec = { main: scene.upload(city.main), shadow: scene.upload(city.shadow), glow: scene.upload(city.glow), sea: scene.upload(city.sea) }; const M = buildModels(look);
  const mrec = { trotro: M.trotro.map((d) => scene.upload(d)), person: M.person.map((d) => scene.upload(d)), bird: scene.upload(M.bird), boat: M.boat.map((d) => scene.upload(d)), marker: scene.upload(M.marker), character: scene.upload(M.character) };
  const MAXP = 220; const PD = { pos: new Float32Array(MAXP * 18), nor: new Int8Array(MAXP * 24), col: new Uint8Array(MAXP * 24), count: 0 }; const prec = scene.upload({ ...PD, count: 0 }, true);
  const trotros = trotroRoutes(), walkers = walkerRoutes(3, 9), birds = birdPaths(5, 4); let sparks = []; let trail = []; let trailDist = 0, trailSide = 1;
  // ---- the page parts ------------------------------------------------------------------------------------------------------------------
  const sky = h("div", { class: "m3d-sky", "aria-hidden": "true" }); const stars = h("div", { class: "m3d-stars", "aria-hidden": "true" }); stars.innerHTML = starsSvg(); const sun = h("div", { class: "m3d-sun" }); sky.append(stars, sun);
  const labels = h("div", { class: "m3d-labels" }); const bubble = h("div", { class: "m3d-bubble", role: "status", hidden: true });
  const btns = new Map(); const cam = newCamera(); const fine = typeof matchMedia === "function" && matchMedia("(pointer: fine)").matches; let explore = o.explore ?? fine; let exploreBeforeFull = explore; let skipBtn = null;
  const tag = h("div", { class: "m3d-tag", "aria-hidden": "true" }, h("span", { class: "m3d-tag-name" }), h("span", { class: "m3d-tag-title" })); const paintTag = () => { tag.children[0].textContent = who.nick; tag.children[1].textContent = who.title; tag.classList.toggle("notitle", !who.title); }; paintTag();
  const tool = (label, ic, fn, extra = {}) => h("button", { class: "m3d-btn", type: "button", "aria-label": label, title: label, onclick: () => { cancelFollow(); fn(); dirty = true; kick(); }, ...extra }, ic);
  const wide = (label, ic, text, fn, extra = {}) => h("button", { class: "m3d-btn m3d-wide", type: "button", "aria-label": label, onclick: () => { cancelFollow(); fn(); dirty = true; kick(); }, ...extra }, ic, h("span", { class: "m3d-btn-text" }, text));
  const txt = (s) => h("span", { "aria-hidden": "true", class: "m3d-sym" }, s);
  const exploreBtn = h("button", { class: "m3d-btn m3d-explore", type: "button", "aria-pressed": String(explore), onclick: () => { explore = !explore; exploreBtn.setAttribute("aria-pressed", String(explore)); applyTouch(); o.say?.(explore ? "Touch moves the map." : "Touch scrolls the page. Tap a place to visit it."); } }, h("span", {}, "Move the map with touch"));
  const enlargeBtn = wide("Enlarge the map", icon("expand"), "Enlarge", () => toggleFull()); const walkBtn = wide("Walk the town: see Accra from street level", icon("walk"), "Walk the town", () => startWalking());
  const findBtn = wide("Find me: show my character on the map", icon("user"), "Find me", () => findMe());
  const tools = h("div", { class: "m3d-tools", role: "toolbar", "aria-label": "Map controls" }, tool("Zoom in", icon("plus"), () => zoomBy(cam, 0.8)), tool("Zoom out", icon("minus"), () => zoomBy(cam, 1.25)), tool("Turn the map left", txt("⟲"), () => { cam.yaw += 0.35; clampCamera(cam); }), tool("Turn the map right", txt("⟳"), () => { cam.yaw -= 0.35; clampCamera(cam); }), tool("Home view of Accra", icon("home"), () => goHome()), findBtn, walkBtn, enlargeBtn, exploreBtn);
  const closeBtn = h("button", { class: "btn m3d-close", type: "button", hidden: true, onclick: () => exitFull() }, icon("x"), h("span", {}, "Close the big map")); const backBtn = h("button", { class: "btn m3d-back", type: "button", hidden: true, onclick: () => stopWalking() }, icon("map"), h("span", {}, "Back to the map"));
  const top = h("div", { class: "m3d-top" }, backBtn, closeBtn);
  const help = h("p", { class: "sr", id: "m3d-help" }, "Interactive 3D map of Accra. Each place is a button. Arrow keys move the map, plus and minus zoom, the Home key goes back to the start view, and Enter opens the place you are on. The same places are in a list. Find me shows your character. Walk the town puts you in the street. Enlarge makes the map fill the screen.");
  // street view parts
  const signs = h("div", { class: "m3d-signs", "aria-hidden": "true" }); const signEls = new Map(); for (const p of places) signEls.set(p.id, h("div", { class: "m3d-sign" }, h("span", {}, p.short)));
  signs.append(...signEls.values());
  const enterBox = h("div", { class: "m3d-enter", role: "status", "aria-live": "polite" }); let enterId = "";
  const joyKnob = h("i", {}); const joy = h("div", { class: "m3d-joy", "aria-hidden": "true" }, joyKnob);
  const hint = h("div", { class: "m3d-hint", role: "region", "aria-label": "How to walk", hidden: true }, h("p", {}, HINT), h("button", { class: "btn small", type: "button", onclick: () => dismissHint() }, "Got it"));
  const walkFocus = h("div", { class: "m3d-walkfocus", tabindex: "-1", role: "application", "aria-label": "Street view. Walk with W A S D or the arrow keys. Drag to look. Escape goes back to the map." });
  const walkUi = h("div", { class: "m3d-walkui", hidden: true }, signs, joy, enterBox, hint, walkFocus);
  const wrap = h("div", { class: "m3d" + (backdrop ? " backdrop" : ""), "aria-describedby": backdrop ? false : "m3d-help" }, sky, canvas, backdrop ? null : [labels, tag, bubble, tools, top, walkUi, help]);
  if (backdrop) wrap.setAttribute("aria-hidden", "true"); root.replaceChildren(wrap);
  function buildLabels() {
    labels.replaceChildren(); btns.clear();
    for (const p of places) {
      const aria = `${p.name}. ${p.what}. ${p.open ? (p.placeStars ? `You have ${p.placeStars} stars here.` : "Open. Press Enter to walk there.") : `Locked. It needs ${p.unlock} stars in total.`}`;
      const b = h("button", { class: "m3d-place" + (p.open ? "" : " locked"), type: "button", "data-id": p.id, "aria-label": aria, title: p.name, onclick: () => choose(p.id), onfocus: () => { focusPlace(p.id); } }, p.open ? null : icon("lock"), h("span", { class: "m3d-name" }, p.short), h("span", { class: "m3d-dot", "aria-hidden": "true" }, p.short[0]));
      btns.set(p.id, { el: b, w: 0, h: 0, compact: false }); labels.append(b);
    }
    measure();
  }
  function measure() { for (const v of btns.values()) { const was = v.el.classList.contains("compact"); v.el.classList.remove("compact"); const r = v.el.getBoundingClientRect(); v.w = r.width || 120; v.h = r.height || 36; if (was) v.el.classList.add("compact"); } }
  // ---- sizing ----------------------------------------------------------------------------------------------------------------------------
  let W = 300, H = 400, dpr = 1;
  function resize() { const r = wrap.getBoundingClientRect(); if (!r.width || !r.height) return; W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, budget.dpr); const cw = Math.round(W * dpr), ch = Math.round(H * dpr); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } measure(); dirty = true; kick(); }
  // ---- the enlarged frame ------------------------------------------------------------------------------------------------------------------
  let full = "off"; const html = document.documentElement;
  function applyFull(returnFocus) {
    const on = isFull(full); root.classList.toggle("is-full", on); root.dataset.full = full; html.classList.toggle("map-locked", on);
    enlargeBtn.setAttribute("aria-label", enlargeLabel(full)); enlargeBtn.setAttribute("aria-pressed", String(on)); enlargeBtn.querySelector(".m3d-btn-text").textContent = on ? "Close" : "Enlarge"; closeBtn.hidden = !on;
    if (on) { exploreBeforeFull = explore; explore = true; } else explore = exploreBeforeFull; exploreBtn.setAttribute("aria-pressed", String(explore)); applyTouch();
    o.say?.(on ? "The map is big now. Press Escape or Close the big map to go back." : "The map is back to its normal size.");
    if (on) setTimeout(() => (mode === "walk" ? walkFocus : closeBtn).focus({ preventScroll: true }), 30); else if (returnFocus) setTimeout(() => enlargeBtn.focus({ preventScroll: true }), 30);
    resize();
  }
  function toggleFull() { if (isFull(full)) exitFull(); else enterFull(); }
  function enterFull() {
    if (backdrop || isFull(full)) return; const api = supportsApi(root, document) && (navigator.userActivation ? navigator.userActivation.isActive : true); full = fullReduce(full, { type: "enter", api }); applyFull();
    if (api) { try { Promise.resolve(root.requestFullscreen({ navigationUI: "hide" })).catch(() => { full = fullReduce(full, { type: "denied" }); root.dataset.full = full; }); } catch { full = fullReduce(full, { type: "denied" }); root.dataset.full = full; } }
  }
  function exitFull() {
    if (!isFull(full)) return; const was = full; full = fullReduce(full, { type: "exit" }); if (was === "api" && document.fullscreenElement) { try { Promise.resolve(document.exitFullscreen()).catch(() => {}); } catch { /* already out */ } } applyFull(true);
  }
  const onFsChange = () => { if (full === "api" && document.fullscreenElement !== root) { full = fullReduce(full, { type: "change", active: false }); applyFull(true); } };
  document.addEventListener("fullscreenchange", onFsChange);
  const trapTab = (e) => {
    const list = [...root.querySelectorAll("button:not([disabled]), a[href], [tabindex='0']")].filter((el) => !el.closest("[hidden]") && el.getClientRects().length); if (!list.length) return; const i = list.indexOf(document.activeElement);
    const next = trapNext(i, list.length, e.shiftKey); if (i === -1 || (!e.shiftKey && i === list.length - 1) || (e.shiftKey && i === 0)) { e.preventDefault(); list[next === -1 ? 0 : next].focus(); }
  };
  // ---- camera control --------------------------------------------------------------------------------------------------------------------
  const home = () => homeFor(W / H);
  let auto = null; // a goal the camera glides to: { tx, tz, yaw?, pitch?, dist? }
  const cancelFollow = () => { auto = null; if (fly) endFly(); };
  let fly = null; if (!backdrop && o.flyIn && !reduced && !flown) { fly = { t: 0 }; Object.assign(cam, flyInAt(0, homeFor(1))); } else Object.assign(cam, backdrop ? { tx: 50, tz: 50, yaw: 0.4, pitch: 0.62, dist: 64 } : home());
  flown = true;
  function endFly() { fly = null; skipBtn?.remove(); skipBtn = null; Object.assign(cam, { ...home(), vx: 0, vz: 0 }); dirty = true; }
  if (fly) { skipBtn = h("button", { class: "btn small m3d-skip", type: "button", onclick: () => { endFly(); o.say?.("Fly-in skipped."); kick(); } }, "Skip the fly-in"); wrap.append(skipBtn); }
  function goHome() { if (reduced) Object.assign(cam, { ...home(), vx: 0, vz: 0 }); else auto = { ...home() }; o.say?.("Back to the start view."); }
  const charPos = lastWalker ? { x: lastWalker.x, z: lastWalker.z, heading: lastWalker.yaw } : { x: doorOf(charAt).x, z: doorOf(charAt).z, heading: 0 }; let trip = null; // trip: the character walking to a place
  function findMe() { const g = { tx: charPos.x, tz: charPos.z, dist: 42, pitch: 0.9 }; if (reduced) Object.assign(cam, g); else auto = g; clampCamera(cam); o.say?.(`Showing your character${who.nick ? ", " + who.nick : ""}.`); }
  function focusPlace(id) { const p = POS[id]; if (!p) return; const g = { tx: p.x, tz: p.z }; if (reduced) { cam.tx = p.x; cam.tz = p.z; clampCamera(cam); } else auto = g; dirty = true; kick(); }
  // ---- places and walking to them --------------------------------------------------------------------------------------------------------
  const hideBubble = () => { bubble.hidden = true; bubble.replaceChildren(); };
  function lockedBubble(p) { const need = p.unlock - (p.stars ?? 0); const msg = `${p.name} is locked. It needs ${need} more ${need === 1 ? "star" : "stars"}.`; bubble.hidden = false; bubble.replaceChildren(h("p", {}, msg), h("button", { class: "btn small", type: "button", onclick: () => o.onOpen(p.id) }, "See what is here"), h("button", { class: "btn small ghost", type: "button", onclick: hideBubble }, "Close")); bubble.dataset.id = p.id; o.say?.(msg); }
  function choose(id) {
    const p = places.find((q) => q.id === id); if (!p) return; hideBubble();
    if (!p.open) { lockedBubble(p); focusPlace(id); dirty = true; kick(); return; }
    if (id === charAt && !trip) { arrive(id, false); return; }
    startTrip(id);
  }
  function nearestNode(p) { let best = null; for (const [nid, n] of Object.entries(NODES)) { const d = Math.hypot(n.x - p.x, n.z - p.z); if (!best || d < best.d) best = { id: nid, d }; } return best.id; }
  function startTrip(id) {
    const from = { x: charPos.x, z: charPos.z }; const sp = shortestPath(nearestNode(from), id); if (!sp) { arrive(id, false); return; }
    const raw = [from, ...sp.points].filter((p, i, a) => i === 0 || Math.hypot(p.x - a[i - 1].x, p.z - a[i - 1].z) > 0.05); const route = trimRoute(smoothLine(raw, 2), POS[id], 7);
    if (reduced || backdrop) { Object.assign(charPos, { x: doorOf(id).x, z: doorOf(id).z }); charAt = id; lastWalker = null; focusPlace(id); arrive(id, false); return; }
    trip = { id, route, t: 0 }; lastWalker = null; auto = { tx: from.x, tz: from.z, dist: 38, pitch: 0.82 }; o.say?.(`Walking to ${places.find((q) => q.id === id).name}.`); dirty = true; kick();
  }
  function arrive(id, celebrate = true) {
    const p = places.find((q) => q.id === id); charAt = id; trip = null; if (celebrate && !reduced) spawnSparks(charPos.x, charPos.z); o.say?.(`You arrived at ${p.name}.`); o.onArrive?.(id); dirty = true; kick();
    setTimeout(() => { if (!destroyed) o.onOpen(id); }, reduced ? 120 : 750);
  }
  function spawnSparks(x, z) { for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, v = 3 + (i % 5) * 0.9; sparks.push({ x, y: 2.5, z, vx: Math.cos(a) * v, vy: 5 + (i % 4) * 1.5, vz: Math.sin(a) * v, age: 0 }); } }
  // ---- walk the town (eye level) -----------------------------------------------------------------------------------------------------------
  let mode = "map"; let walker = null; let savedCam = null; const keys = new Set(); const joyV = { x: 0, y: 0 }; let lookDx = 0, lookDy = 0; let hintShown = false, hintDismissed = !!o.hintSeen; let nearId = "";
  function startWalking() {
    if (backdrop || mode === "walk") return; hideBubble(); cancelFollow(); trip = null; savedCam = { ...cam };
    walker = lastWalker ? { ...lastWalker } : startAt(charPos.x, charPos.z, charAt, SOLIDS); mode = "walk"; keys.clear(); joyV.x = joyV.y = 0; nearId = "";
    wrap.classList.add("walking"); walkUi.hidden = false; labels.hidden = true; tools.hidden = true; tag.hidden = true; backBtn.hidden = false; applyTouch();
    o.say?.("You are walking in the town at street level. Press Escape to go back to the map."); if (!hintDismissed) { hint.hidden = false; hintShown = true; }
    setTimeout(() => walkFocus.focus({ preventScroll: true }), 30); dirty = true; kick();
  }
  function stopWalking(quiet = false) {
    if (mode !== "walk") return; mode = "map"; keys.clear(); lastWalker = { ...walker }; Object.assign(charPos, { x: walker.x, z: walker.z, heading: walker.yaw });
    wrap.classList.remove("walking"); walkUi.hidden = true; labels.hidden = false; tools.hidden = false; tag.hidden = false; backBtn.hidden = true; hint.hidden = true; enterBox.replaceChildren(); enterId = ""; applyTouch();
    Object.assign(cam, savedCam ?? home(), { vx: 0, vz: 0 }); if (reduced) { cam.tx = charPos.x; cam.tz = charPos.z; clampCamera(cam); } else auto = { tx: charPos.x, tz: charPos.z };
    if (!quiet) { o.say?.("Back on the map."); setTimeout(() => walkBtn.focus({ preventScroll: true }), 30); } dirty = true; kick();
  }
  function dismissHint() { if (hint.hidden) return; hint.hidden = true; hintDismissed = true; o.onHint?.(); walkFocus.focus({ preventScroll: true }); }
  function walkInput() { const out = { ...inputFrom(keys, joyV), lookX: lookDx, lookY: lookDy }; lookDx = lookDy = 0; return out; }
  const walking = () => mode === "walk" && (keys.size || joyV.x || joyV.y || lookDx || lookDy);
  function updateEnter() {
    const near = nearDoor(walker.x, walker.z); const id = near?.id ?? ""; if (id === enterId) return; enterId = id; enterBox.replaceChildren(); if (!id) return;
    const p = places.find((q) => q.id === id); if (!p) return;
    if (p.open) { enterBox.append(h("p", {}, `You are at the door of ${p.name}.`), h("button", { class: "btn m3d-enterbtn", type: "button", onclick: () => enterPlace(id) }, `Enter ${p.short}`)); }
    else { const need = p.unlock - (p.stars ?? 0); enterBox.append(h("p", {}, `${p.name} is locked. It needs ${need} more ${need === 1 ? "star" : "stars"}.`), h("button", { class: "btn m3d-enterbtn", type: "button", onclick: () => o.onOpen(id) }, "See what is here")); }
  }
  function enterPlace(id) { const p = places.find((q) => q.id === id); if (!p) return; if (!p.open) { o.onOpen(id); return; } lastWalker = { ...walker }; Object.assign(charPos, { x: walker.x, z: walker.z }); arrive(id, false); }
  // ---- input -----------------------------------------------------------------------------------------------------------------------------
  const applyTouch = () => { const on = mode === "walk" ? false : explore; canvas.style.touchAction = on || mode === "walk" ? "none" : "pan-y"; labels.style.touchAction = on ? "none" : "pan-y"; wrap.style.touchAction = on || mode === "walk" ? "none" : "pan-y"; };
  applyTouch(); const ptrs = new Map(); let drag = null, lastTap = { t: 0, x: 0, y: 0 };
  const local = (e) => { const r = wrap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function pick(x, y) { const inv = invert(multiply(projMatrix(cam, W / H), viewMatrix(cam))); if (!inv) return null; return pickSpheres(screenRay(inv, x, y, W, H), placeSpheres(city)); }
  const UI = ".m3d-tools, .m3d-bubble, .m3d-skip, .m3d-top, .m3d-joy, .m3d-enter, .m3d-hint";
  const onDown = (e) => {
    if (backdrop || e.target.closest(UI)) return;
    if (mode === "walk") { walkFocus.focus({ preventScroll: true }); const p = local(e); ptrs.set(e.pointerId, { ...p }); try { wrap.setPointerCapture(e.pointerId); } catch { /* ignore */ } return; }
    if (fly) { endFly(); } cancelFollow(); const p = local(e); ptrs.set(e.pointerId, { ...p, sx: p.x, sy: p.y, t: performance.now() }); drag = { moved: false, orbit: e.button === 2 || e.shiftKey || e.ctrlKey, pinch: ptrs.size > 1 ? pinchState() : null }; cam.vx = cam.vz = 0;
  };
  const pinchState = () => { const [a, b] = [...ptrs.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), my: (a.y + b.y) / 2 }; };
  const onMove = (e) => {
    if (mode === "walk") { const s = ptrs.get(e.pointerId); if (!s) return; const p = local(e); const k = reduced ? 0.0032 : 0.005; lookDx += -(p.x - s.x) * k; lookDy += -(p.y - s.y) * k * 0.7; s.x = p.x; s.y = p.y; dirty = true; kick(); return; }
    const s = ptrs.get(e.pointerId); if (!s || !drag) return; const p = local(e), dx = p.x - s.x, dy = p.y - s.y; s.x = p.x; s.y = p.y;
    if (!drag.moved && Math.hypot(p.x - s.sx, p.y - s.sy) > 8) { drag.moved = true; try { wrap.setPointerCapture(e.pointerId); } catch { /* ignore */ } }
    if (!drag.moved) return;
    if (ptrs.size >= 2) { const st = pinchState(); if (drag.pinch) { zoomBy(cam, drag.pinch.d / Math.max(10, st.d)); cam.yaw -= st.ang - drag.pinch.ang; cam.pitch -= (st.my - drag.pinch.my) * 0.004; clampCamera(cam); } drag.pinch = st; }
    else if (drag.orbit) orbitBy(cam, dx, dy); else panBy(cam, dx, dy, H, Math.max(0.008, (e.timeStamp - (s.last ?? e.timeStamp - 16)) / 1000)), (s.last = e.timeStamp);
    hideBubble(); dirty = true; kick();
  };
  const onUp = (e) => {
    if (mode === "walk") { ptrs.delete(e.pointerId); return; }
    const s = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); if (!s || !drag) return; const wasDrag = drag.moved; if (ptrs.size === 0) drag = null;
    if (wasDrag) { if (reduced) cam.vx = cam.vz = 0; kick(); return; }
    if (e.target.closest(".m3d-place")) return; // a real button handles its own click
    const p = local(e), now = performance.now();
    if (now - lastTap.t < 380 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) { goHome(); lastTap.t = 0; return; } lastTap = { t: now, x: p.x, y: p.y };
    const hit = pick(p.x, p.y); if (hit) choose(hit.id);
  };
  const onWheel = (e) => { if (backdrop || mode === "walk" || !(explore || e.ctrlKey)) return; e.preventDefault(); cancelFollow(); zoomBy(cam, Math.exp(e.deltaY * 0.0015)); dirty = true; kick(); };
  const WALK_KEYS = new Set(["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright"]);
  const onKey = (e) => {
    if (backdrop || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Tab" && isFull(full)) { trapTab(e); return; }
    if (e.key === "Escape") { if (mode === "walk") { e.preventDefault(); stopWalking(); return; } if (isFull(full)) { e.preventDefault(); exitFull(); return; } hideBubble(); o.onEscape?.(); return; }
    if (mode === "walk") {
      const key = e.key.toLowerCase(); if (WALK_KEYS.has(key)) { e.preventDefault(); keys.add(key); if (!hint.hidden) dismissHint(); dirty = true; kick(); return; }
      if ((key === "f" || (key === "enter" && !e.target.closest("button, a"))) && enterId) { e.preventDefault(); enterBox.querySelector("button")?.click(); }
      return;
    }
    if (e.key === "Home") { e.preventDefault(); cancelFollow(); goHome(); dirty = true; kick(); return; }
    if (e.target.closest?.("input, textarea, select")) return; cancelFollow(); if (keyMove(cam, e.key, H)) { e.preventDefault(); dirty = true; kick(); }
  };
  const onKeyUp = (e) => { if (mode === "walk") { keys.delete(e.key.toLowerCase()); dirty = true; kick(); } };
  const onBlur = () => { keys.clear(); joyV.x = joyV.y = 0; };
  // the round pad (touch): drag the knob, up walks forward
  let joyId = null; const joyMove = (e) => { const r = joy.getBoundingClientRect(); const R = r.width / 2; let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const l = Math.hypot(dx, dy); if (l > R * 0.8) { dx = (dx / l) * R * 0.8; dy = (dy / l) * R * 0.8; } joyV.x = dx / (R * 0.8); joyV.y = dy / (R * 0.8); if (Math.hypot(joyV.x, joyV.y) < 0.15) joyV.x = joyV.y = 0; joyKnob.style.transform = `translate(${dx}px, ${dy}px)`; dirty = true; kick(); };
  const joyDown = (e) => { joyId = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch { /* ignore */ } if (!hint.hidden) dismissHint(); joyMove(e); e.preventDefault(); };
  const joyUp = (e) => { if (e.pointerId !== joyId) return; joyId = null; joyV.x = joyV.y = 0; joyKnob.style.transform = ""; dirty = true; kick(); };
  joy.addEventListener("pointerdown", joyDown); joy.addEventListener("pointermove", (e) => { if (e.pointerId === joyId) joyMove(e); }); joy.addEventListener("pointerup", joyUp); joy.addEventListener("pointercancel", joyUp);
  const listen = [[wrap, "pointerdown", onDown], [wrap, "pointermove", onMove], [wrap, "pointerup", onUp], [wrap, "pointercancel", onUp], [wrap, "wheel", onWheel, { passive: false }], [wrap, "keydown", onKey], [wrap, "keyup", onKeyUp], [wrap, "contextmenu", (e) => { if (!backdrop) e.preventDefault(); }], [window, "blur", onBlur]];
  for (const [t, n, f, opt] of listen) t.addEventListener(n, f, opt);
  // ---- the frame -------------------------------------------------------------------------------------------------------------------------
  let dirty = true, raf = 0, last = 0, lastDraw = 0, visible = true, stats = { frames: 0, ms: 0, worst: 0 }; const t0 = performance.now(); let lightAt0 = 0; const gate = () => !destroyed && visible && !document.hidden && !scene.lost;
  const moving = () => !!(fly || auto || trip || sparks.length || trail.length || cam.vx || cam.vz || ptrs.size || walking());
  function kick() { if (!raf && gate()) raf = requestAnimationFrame(tick); }
  function emitTrail(dt, x, z, heading, speedy) {
    const kind = lookParts(look).trail.id; if (kind === "none" || reduced) return; trailDist += speedy * dt;
    if (kind === "adinkra") { if (trailDist > 2.2) { trailDist = 0; trailSide = -trailSide; const nx = Math.cos(heading) * 0.9 * trailSide, nz = -Math.sin(heading) * 0.9 * trailSide; trail.push({ kind, x: x + nx, z: z + nz, age: 0, life: 4, heading }); } }
    else if (trailDist > (kind === "dust" ? 0.9 : 0.7)) { trailDist = 0; trail.push({ kind, x: x + (Math.random() - 0.5) * 1.4, z: z + (Math.random() - 0.5) * 1.4, y: 0.6, age: 0, life: kind === "dust" ? 1.1 : 1.4, vy: kind === "dust" ? 0.9 : 1.6 }); }
    if (trail.length > 70) trail.splice(0, trail.length - 70);
  }
  function update(dt, time) {
    if (fly) { fly.t += dt / 4.2; Object.assign(cam, flyInAt(fly.t, home())); if (fly.t >= 1) endFly(); }
    else if (auto && !trip) { if (!approach(cam, auto, dt, 4.5)) auto = null; }
    else if (trip) { trip.t += dt; const w = walkAt(trip.route, 15, trip.t); Object.assign(charPos, { x: w.x, z: w.z, heading: w.heading }); emitTrail(dt, w.x, w.z, w.heading, 15); if (auto) { auto.tx = w.x; auto.tz = w.z; approach(cam, auto, dt, 3.5); } if (w.done) arrive(trip.id); }
    if (!fly && !auto && !trip && (cam.vx || cam.vz)) stepInertia(cam, dt);
    if (mode === "walk") { walker = stepWalk(walker, walkInput(), dt, SOLIDS, reduced); updateEnter(); }
    if (backdrop && !reduced) { cam.yaw += dt * 0.06; }
    for (const s of sparks) { s.age += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.y += s.vy * dt; s.vy -= 11 * dt; } sparks = sparks.filter((s) => s.age < 1.4);
    for (const t of trail) { t.age += dt; if (t.vy) t.y += t.vy * dt; } trail = trail.filter((t) => t.age < t.life);
    if (time - lightAt0 > 8 || dirty) { light = lightAt(hour); lightAt0 = time; }
  }
  function particles(time, V) {
    const R = [V[0], V[4], V[8]], U = [V[1], V[5], V[9]]; let n = 0; const P = PD.pos, C = PD.col;
    const put = (i, c, k, pt, r, g, b, a) => { P[i + k * 3] = pt[0]; P[i + k * 3 + 1] = pt[1]; P[i + k * 3 + 2] = pt[2]; C[c + k * 4] = r; C[c + k * 4 + 1] = g; C[c + k * 4 + 2] = b; C[c + k * 4 + 3] = a; };
    const quad = (x, y, z, s, r, g, b, a) => { if (n >= MAXP) return; const i = n++ * 18, c = n * 24 - 24; const px = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (let k = 0; k < 6; k++) { const [u, v] = px[k]; put(i, c, k, [x + (R[0] * u + U[0] * v) * s, y + (R[1] * u + U[1] * v) * s, z + (R[2] * u + U[2] * v) * s], r, g, b, a); } };
    // a diamond lying on the ground, seen from above counter-clockwise (the front face), turned to `heading`
    const flat = (x, z, heading, s, r, g, b, a) => { if (n >= MAXP) return; const i = n++ * 18, c = n * 24 - 24; const cs = Math.cos(heading), sn = Math.sin(heading); const at = (u, v) => [x + (cs * u + sn * v) * s, 0.22, z + (-sn * u + cs * v) * s]; const Pn = at(0, -1), Pw = at(-0.7, 0), Ps = at(0, 1), Pe = at(0.7, 0); [Pn, Pw, Ps, Pn, Ps, Pe].forEach((pt, k) => put(i, c, k, pt, r, g, b, a)); };
    if (!reduced || time === 0) city.steam.forEach((s, i) => { for (let j = 0; j < 5; j++) { const ph = (time * 0.45 + j / 5 + i * 0.13) % 1; quad(s.x + Math.sin(ph * 6 + i) * 0.4 * ph, s.y + ph * 3.6, s.z + Math.cos(ph * 5 + j) * 0.3 * ph, 0.35 + ph * 0.9, 245, 245, 250, Math.round((1 - ph) * 120)); } });
    if (light.stars > 0.3 || light.lamps > 0.5) for (let i = 0; i < 14; i++) { const base = i < 9 ? POS.story : POS.harbour, a = time * (0.25 + (i % 3) * 0.1) + i * 1.7; quad(base.x + Math.cos(a) * (3 + (i % 4)), 1.5 + Math.sin(a * 1.3 + i) * 0.8 + (i % 3) * 0.7, base.z + Math.sin(a * 0.9) * (3 + (i % 3)), 0.14, 255, 240, 130, Math.round(Math.min(1, light.lamps) * (140 + 100 * Math.sin(time * 2 + i)) / 1.1)); }
    for (const s of sparks) quad(s.x, s.y, s.z, 0.3 * (1 - s.age / 1.4) + 0.05, 255, 214, 90, Math.round(255 * (1 - s.age / 1.4)));
    for (const t of trail) { const f = 1 - t.age / t.life;
      if (t.kind === "dust") quad(t.x, t.y, t.z, 0.35 + (1 - f) * 0.9, 226, 196, 140, Math.round(150 * f));
      else if (t.kind === "sparkle") quad(t.x, t.y, t.z, 0.22 + 0.12 * Math.sin(t.age * 14), 255, 224, 110, Math.round(255 * f));
      else { flat(t.x, t.z, t.heading, 0.95, 242, 179, 61, Math.round(235 * Math.min(1, f * 1.6))); flat(t.x, t.z, t.heading, 0.45, 27, 23, 64, Math.round(235 * Math.min(1, f * 1.6))); } }
    PD.count = n * 6; const view = { pos: P.subarray(0, n * 18), nor: PD.nor.subarray(0, n * 24), col: C.subarray(0, n * 24), count: n * 6 }; scene.updateDynamic(prec, view);
  }
  function draw(now) {
    const time = reduced ? 0 : (now - t0) / 1000; const aspect = W / H; const walkMode = mode === "walk";
    const P = walkMode ? walkProj(aspect) : projMatrix(cam, aspect), V = walkMode ? walkView(walker, reduced) : viewMatrix(cam), VP = multiply(P, V), eye = walkMode ? eyeCamera(walker, reduced).eye : eyeOf(cam);
    const sunTint = light.sunUp ? light.sun : [0.75, 0.8, 1];
    const f = { vp: VP, cam: eye, light: { ...light, sun: sunTint }, time, width: canvas.width, height: canvas.height, fogNear: walkMode ? 60 : cam.dist * 1.05, fogFar: walkMode ? 200 : cam.dist * 3.4 + 60, opaque: [{ rec: rec.main }, { rec: rec.sea, mode: 2 }], blended: [] };
    const sh = 0.32 + 0.4 * (light.sunUp ? 1 : 0.3); f.blended.push({ rec: rec.shadow, alpha: sh }, { rec: rec.glow, alpha: light.lamps });
    trotros.forEach((r, i) => { const s = pingPong(r.pts, 7, 5, time + r.phase); f.opaque.push({ rec: mrec.trotro[r.colour], model: trs(s.x, 0.1, s.z, s.heading - Math.PI / 2 + 0 * i) }); });
    walkers.forEach((r) => { const s = pingPong(r.pts, r.speed, 3, time + r.phase); f.opaque.push({ rec: mrec.person[r.style], model: trs(s.x, 0.12 + (s.stopped ? 0 : Math.abs(Math.sin(time * 8 + r.phase)) * 0.08), s.z, s.heading, 1.5) }); });
    birds.forEach((b) => { const a = time * b.speed + b.phase; f.opaque.push({ rec: mrec.bird, model: multiply(trs(b.cx + Math.cos(a) * b.rad, b.h + Math.sin(a * 3) * 0.6, b.cz + Math.sin(a) * b.rad, -a, 1.4), scaling(1, 0.6 + 0.4 * Math.sin(time * 9 + b.phase), 1)) }); });
    city.boats.forEach((b, i) => f.opaque.push({ rec: mrec.boat[i % 4], model: trs(b.x, -0.05 + Math.sin(time * 1.1 + i) * 0.1, b.z, b.heading, 1, Math.sin(time * 0.9 + i * 2) * 0.07, Math.sin(time * 0.7 + i) * 0.04) }));
    if (!backdrop && !walkMode) { const S = charScale(cam.dist); const bob = trip ? Math.abs(Math.sin(time * 10)) * 0.25 : Math.sin(time * 2) * 0.05; f.opaque.push({ rec: mrec.character, model: trs(charPos.x, 0.1 + bob, charPos.z, charPos.heading, S) }, { rec: mrec.marker, mode: 3, model: trs(charPos.x, 0.1 + (reduced ? 0 : Math.sin(time * 3) * 0.3 * S * 0.2), charPos.z, time * 0.6, S * 0.65) }); }
    f.blended.push({ rec: prec, mode: 3, alpha: 1 }); particles(time, V); scene.frame(f); return { VP, V, eye };
  }
  // the player's name tag follows the character; place signs in the street view follow their buildings
  let tagRect = null;
  function overlayTag(VP) {
    tagRect = null; if (mode === "walk") return; const s = project(VP, [charPos.x, 0, charPos.z], W, H); const on = s.visible && s.x > 40 && s.x < W - 40 && s.y > 30 && s.y < H - 90;
    tag.style.opacity = on ? "1" : "0"; if (!on) return; const w = tag.offsetWidth || 120, hh = tag.offsetHeight || 40, y = s.y + 14;
    tag.style.transform = `translate(${s.x}px, ${y}px) translate(-50%, 0)`; tagRect = { x: s.x - w / 2 - 4, y: y - 4, w: w + 8, h: hh + 8 };
  }
  function overlaySigns(VP) {
    const near = placesNear(walker.x, walker.z, SIGN_R); const placed = []; const vis = new Set();
    for (const { id, d } of near) { const pl = city.places[id]; const el = signEls.get(id); if (!pl || !el) continue; const s = project(VP, [pl.x, pl.h + 2.2, pl.z], W, H); if (!s.visible || s.x < 40 || s.x > W - 40) continue;
      const wdt = 24 + (places.find((p) => p.id === id)?.short.length ?? 8) * 9, r = { x: s.x - wdt / 2, y: s.y - 30, w: wdt, h: 34 }; if (placed.some((q) => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h)) continue; placed.push(r); vis.add(id);
      el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`; el.style.opacity = String(Math.max(0.85, Math.min(1, 1.6 - d / 30))); }
    for (const [id, el] of signEls) el.hidden = !vis.has(id);
  }
  function overlay(VP, eye) {
    // sky colours, stars and the sun or moon
    wrap.style.setProperty("--sky-top", toCss(light.top)); wrap.style.setProperty("--sky-hor", toCss(light.hor)); stars.style.opacity = String(light.stars);
    const sp = project(VP, [eye[0] + light.sunDir[0] * 300, eye[1] + light.sunDir[1] * 300, eye[2] + light.sunDir[2] * 300], W, H);
    sun.style.opacity = sp.visible ? "1" : "0"; sun.style.transform = `translate(${sp.x - 24}px, ${sp.y - 24}px)`; sun.style.background = light.sunUp ? "#ffd98a" : "#f4f0ff"; if (backdrop) return;
    if (mode === "walk") { overlaySigns(VP); return; } overlayTag(VP);
    // place buttons: projected, kept in a steady order, long names shrink to a dot when they would overlap; none ever sits under the controls
    const wr = wrap.getBoundingClientRect(); const rectOf = (el) => { const k = el.getBoundingClientRect(); return k.width ? { x: k.left - wr.left - 6, y: k.top - wr.top - 6, w: k.width + 12, h: k.height + 12 } : null; };
    const ctl = [rectOf(tools), top.hidden ? null : rectOf(top), skipBtn?.isConnected ? rectOf(skipBtn) : null, closeBtn.hidden ? null : rectOf(closeBtn), tagRect].filter(Boolean);
    const items = [...btns.entries()].map(([id, v]) => { const pl = city.places[id]; const s = project(VP, [pl.x, pl.h + 1.8, pl.z], W, H); return { id, v, s, d: Math.round(s.depth * 2000) / 2000 }; }).sort((a, b) => (document.activeElement === a.v.el ? -1 : document.activeElement === b.v.el ? 1 : a.d - b.d || (a.id < b.id ? -1 : 1))); const placed = [...ctl];
    const hit = (r, rects, pad = 0) => rects.some((q) => r.x - pad < q.x + q.w && q.x < r.x + r.w + pad && r.y - pad < q.y + q.h && q.y < r.y + r.h + pad);
    for (const it of items) {
      const hw = (it.v.compact ? 22 : it.v.w / 2) + 4; const x = Math.min(W - hw, Math.max(hw, it.s.x)), y = Math.min(H - 60, Math.max(48, it.s.y)); const off = !it.s.visible || x !== it.s.x || y !== it.s.y; const full = { x: x - it.v.w / 2, y: y - it.v.h, w: it.v.w, h: it.v.h };
      // a little hysteresis: a dot needs 10px of clear space to open into a name again, so a label near its neighbour or a control cannot flicker between the two
      const clash = hit(full, placed, it.v.compact ? 10 : 0); const compact = off || clash; if (compact !== it.v.compact) { it.v.compact = compact; it.v.el.classList.toggle("compact", compact); } let px = x, py = y, spot = true;
      if (!compact) placed.push(full); else { // dots keep a 44px target and are nudged aside so no two targets overlap
        const free = (cx, cy) => !hit({ x: cx - 26, y: cy - 52, w: 52, h: 52 }, placed); spot = false;
        search: for (const dy of [0, 52, -52, 104, -104, 156, -156, 208, -208, 260, -260, 312, -312]) for (const dx of [0, 52, -52, 104, -104, 156, -156, 208, -208, 260, -260]) { const cx = x + dx, cy = y + dy; if (cx >= 28 && cx <= W - 28 && cy >= 48 && cy <= H - 16 && free(cx, cy)) { px = cx; py = cy; spot = true; break search; } }
        placed.push({ x: px - 26, y: py - 52, w: 52, h: 52 }); }
      const under = !spot && hit({ x: px - 26, y: py - 52, w: 52, h: 52 }, ctl); it.v.el.classList.toggle("under", under); // no room anywhere: hide it quietly rather than put it under a control (it is still in the list and reachable by keyboard)
      it.v.el.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%)`; it.v.el.style.zIndex = String(Math.round(1000 - (it.d + 1) * 400));
    }
    if (!bubble.hidden) { const pl = city.places[bubble.dataset.id]; const s = project(VP, [pl.x, 0.5, pl.z], W, H); bubble.style.transform = `translate(${Math.min(W - 150, Math.max(150, s.x))}px, ${Math.min(H - 20, Math.max(100, s.y + 10))}px) translate(-50%, 0)`; }
  }
  function tick(now) {
    raf = 0; if (!gate()) return; const idle = !moving() && !dirty; const interval = 1000 / (idle ? budget.idleFps : budget.fps);
    if (now - lastDraw < interval - 1 && !dirty) { if (!reduced || moving()) raf = requestAnimationFrame(tick); return; }
    const dt = Math.min(0.12, (now - (last || now - 16)) / 1000); last = now; lastDraw = now;
    update(dt, (now - t0) / 1000); if (W && H) { const a = performance.now(); const r = draw(now); overlay(r.VP, r.eye); const ms = performance.now() - a; stats.frames++; stats.ms += ms; stats.worst = Math.max(stats.worst, ms); }
    dirty = false; if (!reduced || moving()) raf = requestAnimationFrame(tick);
  }
  // ---- pausing, losing the GL context, leaving -------------------------------------------------------------------------------------------
  const io = typeof IntersectionObserver === "function" ? new IntersectionObserver((es) => { visible = es.some((e) => e.isIntersecting); if (visible) { last = 0; dirty = true; kick(); } }) : null; io?.observe(wrap);
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => resize()) : null; ro?.observe(wrap);
  const onVis = () => { if (!document.hidden) { last = 0; dirty = true; kick(); } }; document.addEventListener("visibilitychange", onVis);
  let lostNote = null;
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); scene.onLost(); lostNote = h("div", { class: "notice soft m3d-lost", role: "status" }, h("p", {}, "The 3D map paused because the phone needed its memory. It will start again by itself. You can also use the simple map."), h("button", { class: "btn small", type: "button", onclick: () => o.onFail?.("lost") }, "Use the simple map")); wrap.append(lostNote); });
  canvas.addEventListener("webglcontextrestored", () => { try { scene.restore(); lostNote?.remove(); lostNote = null; dirty = true; last = 0; kick(); } catch { o.onFail?.("restore"); } });
  buildLabels(); resize(); applyTouch(); dirty = true; kick();
  return {
    destroy() {
      if (destroyed) return; destroyed = true; cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect(); document.removeEventListener("visibilitychange", onVis); document.removeEventListener("fullscreenchange", onFsChange);
      for (const [t, n, f, opt] of listen) t.removeEventListener(n, f, opt); if (mode === "walk") { lastWalker = { ...walker }; } html.classList.remove("map-locked"); root.classList.remove("is-full"); delete root.dataset.full;
      if (document.fullscreenElement === root) { try { Promise.resolve(document.exitFullscreen()).catch(() => {}); } catch { /* ignore */ } } scene.dispose(); root.replaceChildren();
    },
    setHour(x) { hour = x; light = lightAt(hour); dirty = true; kick(); },
    setPlaces(list) { places = list.slice(); buildLabels(); dirty = true; kick(); },
    setLook(l) { look = l; scene.updateDynamic(mrec.character, buildCharacter(l)); dirty = true; kick(); },
    setWho(x) { who = { ...who, ...x }; paintTag(); },
    walkTo: (id) => choose(id), home: goHome, findMe, enlarge: enterFull, shrink: exitFull, startWalk: startWalking, stopWalk: stopWalking,
    /** Put the camera somewhere exact (tests and screenshots). */
    setCamera(g) { cancelFollow(); Object.assign(cam, g); clampCamera(cam); dirty = true; kick(); },
    /** Stand somewhere in the street view (tests and screenshots). */
    setWalker(x, z, yaw = 0, pitch = 0) { if (mode !== "walk") startWalking(); walker = { ...newWalker(x, z, yaw), pitch }; dirty = true; kick(); },
    /** Render a frame right now and read one pixel back (for tests): proves the canvas is not blank. */
    probe(x, y) { resize(); dirty = true; const a = draw(performance.now()); overlay(a.VP, a.eye); return Array.from(scene.readPixels(Math.round(x * dpr), Math.round((H - y) * dpr), 1, 1)); },
    state: () => ({ cam: { ...cam }, charAt, charPos: { ...charPos }, walking: !!trip, flying: !!fly, mode, full, walker: walker ? { ...walker } : null, eye: mode === "walk" ? eyeCamera(walker, reduced).eye : eyeOf(cam), near: enterId, hour, stats: { ...stats, avgMs: stats.frames ? stats.ms / stats.frames : 0 }, drawCalls: scene.drawCalls, explore, size: [W, H], vertices: city.stats.vertices }),
    stats: () => ({ ...stats, avgMs: stats.frames ? stats.ms / stats.frames : 0, drawCalls: scene.drawCalls }),
    loseContext() { scene.loseExt?.loseContext(); }, restoreContext() { scene.loseExt?.restoreContext(); },
  };
}
export { PICK };
