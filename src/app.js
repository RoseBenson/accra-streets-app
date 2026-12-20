// Accra Streets: routing, the chrome (top bar, dock, footer) and start-up.
import { ctx } from "./ctx.js";
import { load, save, persistent } from "./store.js";
import { currentPlayer, placeOpen } from "./core.js";
import { h, art, put, icon, notice } from "./ui.js";
import { applyPrefs } from "./prefs.js";
import { stop as stopSpeech } from "./speech.js";
import { placeById } from "./content/places.js";
import { skillById } from "./skills.js";
import { avatarSvg } from "./art.js";
import { viewWelcome, viewHome, viewPlaces, viewPlace, viewPlayers, viewMe, viewFriends, viewLook } from "./v-home.js";
import { viewPlay } from "./v-play.js";
import { viewGrownups, lockGate } from "./v-grownups.js";
import { viewReview } from "./v-review.js";
import { viewAbout, viewPrivacy } from "./v-about.js";
import { wipe } from "./store.js";
import { viewIntro, viewHow, viewHelp, viewGuide, viewInstall, viewShare, viewPoster } from "./v-help.js";
import { viewRhythm, viewTale, viewPlacement, viewHard, viewCertificate } from "./v-extra.js";
import { paintCoach } from "./v-tour.js";
import { viewDress } from "./v-dress.js";
import { transition } from "./fx.js";

const $ = (id) => document.getElementById(id);
const NAV = [["#/", "Map", "map", "map"], ["#/places", "Places", "places", "list"], ["#/me", "Me", "me", "star"], ["#/friends", "Friends", "friends", "people"]];
ctx.data = load();
if (ctx.data.players.length && !currentPlayer(ctx.data)) ctx.data = { ...ctx.data, current: ctx.data.players[0].id };
ctx.commit = (d) => { ctx.data = d; save(d); };
ctx.say = (m) => { const l = $("live"); l.textContent = ""; setTimeout(() => (l.textContent = m), 30); };
ctx.go = (hash) => { if (location.hash === hash) render(true); else location.hash = hash; };
ctx.refresh = () => render(false);

function route() {
  const p = location.hash.replace(/^#\/?/, "").split("?")[0].split("/").filter(Boolean).map(decodeURIComponent); const [a, b, c, d] = p; const R = (view, nav, title) => ({ view, nav, title });
  if (!a) return R(viewHome, "map", "The map");
  if (a === "places") return R(viewPlaces, "places", "All the places");
  if (a === "place") return placeById(b) ? R(() => viewPlace(b), "map", placeById(b).name) : R(viewHome, "map", "The map");
  if (a === "play") { const sk = skillById(b); if (!sk) return R(viewHome, "map", "The map"); return R(() => (placeOpen(currentPlayer(ctx.data), ctx.data.settings, sk.place) ? viewPlay(b, c, d) : viewPlace(sk.place)), "map", sk.name); }
  if (a === "players") return R(viewPlayers, "me", "Who is playing?");
  if (a === "me") return R(viewMe, "me", "My stickers");
  if (a === "friends") return R(viewFriends, "friends", "Friends");
  if (a === "dress") return R(viewDress, "me", "My character");
  if (a === "look") return R(viewLook, "look", "Look and sound");
  if (a === "grownups") return R(() => viewGrownups(b), "grownups", "Grown-up area");
  if (a === "review") return R(viewReview, "review", "Reviewer mode");
  if (a === "help") return R(viewHelp, "help", "Help");
  if (a === "intro") return R(viewIntro, "help", "Welcome");
  if (a === "how") return R(viewHow, "help", "How to play");
  if (a === "guide") return R(viewGuide, "help", "Guide for grown-ups and teachers");
  if (a === "install") return R(viewInstall, "help", "Install and offline");
  if (a === "share") return R(viewShare, "help", "Share Accra Streets");
  if (a === "poster") return R(viewPoster, "help", "Poster");
  if (a === "rhythm") return R(viewRhythm, "map", "Rhythm studio");
  if (a === "tale") return R(() => viewTale(b), "map", "A story");
  if (a === "placement") return R(() => viewPlacement(b), "map", "Starting check");
  if (a === "hard") return R(viewHard, "map", "Practise what I find hard");
  if (a === "certificate") return R(() => viewCertificate(b, c), "me", "Certificate");
  if (a === "about") return R(viewAbout, "about", "About");
  if (a === "privacy") return R(viewPrivacy, "about", "Privacy");
  return R(viewHome, "map", "The map");
}
function paintChrome(active, welcome) {
  put($("nav"), welcome ? null : NAV.map(([href, label, k, ic]) => h("li", {}, h("a", { href, class: "dockitem", "aria-current": active === k ? "page" : false }, h("span", { class: "dock-i" }, icon(ic)), h("span", { class: "dock-l" }, label)))));
  $("dockwrap").hidden = !!welcome; const p = currentPlayer(ctx.data);
  put($("tools"), welcome ? null : [h("a", { class: "toolbtn", href: "#/players", "aria-label": `Playing as ${p?.nick}. Change player`, "aria-current": active === "players" ? "page" : false }, art(avatarSvg(p?.avatar, 28)), h("span", {}, p?.nick)), h("a", { class: "toolbtn", href: "#/help", "aria-current": active === "help" ? "page" : false }, icon("help"), h("span", {}, "Help")), h("a", { class: "toolbtn", href: "#/look", "aria-current": active === "look" ? "page" : false }, icon("aa"), h("span", {}, "Look")), h("a", { class: "toolbtn", href: "#/grownups", "aria-current": active === "grownups" ? "page" : false }, icon("lock"), h("span", {}, "Grown-ups"))]);
}
function banner() {
  const kids = [];
  if (ctx.data.meta.example) kids.push(h("div", { class: "notice soft banner" }, h("p", {}, h("strong", {}, "You are looking at an example. "), "The players here are made up."), h("button", { class: "btn small", type: "button", onclick: () => { if (window.confirm("Clear the example and start your own?")) { ctx.commit(wipe()); applyPrefs(ctx.data); ctx.say("Example cleared."); ctx.go("#/"); } } }, "Start my own")));
  if (!persistent) kids.push(notice("soft", h("p", {}, "This browser is not letting the app save. You can play, but progress will be lost when you close the page.")));
  return kids.length ? h("div", {}, kids) : null;
}
let booted = false;
/** Draw the page. Page changes fade through the View Transitions API where the browser has it and motion is welcome; otherwise they just happen. */
function render(focus = true) { const first = !booted; booted = true; transition(() => paint(focus), focus && !first); }
function paint(focus) {
  ctx.leave?.(); ctx.leave = null; stopSpeech(); const r0 = route(); const free = ["about", "privacy", "review", "help", "how", "guide", "install", "share", "poster", "intro"]; const welcome = !ctx.data.players.length && !free.includes(r0.nav); const main = $("main"); const y = window.scrollY;
  const r = welcome ? { view: viewWelcome, nav: "welcome", title: "Welcome" } : r0; if (r.nav !== "grownups") lockGate();
  let view; try { view = r.view(); if (!view) { location.hash = "#/"; return; } } catch (e) { console.error(e); view = h("div", { class: "view" }, h("h1", { tabindex: "-1" }, "Oops"), h("p", {}, "Something went wrong with this page."), h("a", { class: "btn", href: "#/" }, "Back to the map")); }
  put(main, welcome ? null : banner(), view); const noChrome = welcome || !currentPlayer(ctx.data);
  main.querySelectorAll(".tablewrap").forEach((w) => { w.tabIndex = 0; w.setAttribute("role", "region"); w.setAttribute("aria-label", (w.querySelector("caption")?.textContent ?? "Table") + " (scrolls sideways)"); });
  document.documentElement.dataset.route = location.hash || "#/"; paintChrome(r.nav, noChrome); paintCoach(location.hash || "#/"); document.title = `${r.title} · Accra Streets`; applyPrefs(ctx.data);
  if (focus) { (main.querySelector("h1") ?? main).focus({ preventScroll: true }); window.scrollTo(0, 0); } else window.scrollTo(0, y);
}
applyPrefs(ctx.data);
if ("serviceWorker" in navigator && (location.protocol === "https:" || ["127.0.0.1", "localhost"].includes(location.hostname))) navigator.serviceWorker.register("sw.js").catch(() => {});
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); window.__installPrompt = e; });
addEventListener("hashchange", () => render(true));
render(true);
