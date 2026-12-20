// The guided first mission, on screen: a friendly coach card (Maa Efua) that sits above the dock, plus a glow on the thing to tap. It is a
// region, not a trap: nothing is blocked, it can be skipped at any time, and it can be replayed from the Help page.
// The logic of which step to show lives in tour.js. The mission runner reports progress with an "as:play" event.
import { h, art, put } from "./ui.js";
import { ctx } from "./ctx.js";
import { figureSvg } from "./art.js";
import { characterById } from "./content/people.js";
import { tourStep, tourText, tourChoices, tourReduce, tourHash, newProgress, tourQuestions } from "./tour.js";

let active = false; let progress = newProgress(); let lastStep = "";
export const tourActive = () => active;
const setState = (action) => { const tour = tourReduce(ctx.data.help.tour, action); if (tour === "active") return; ctx.commit({ ...ctx.data, help: { ...ctx.data.help, tour } }); };
export function startTour() { active = true; progress = newProgress(); lastStep = ""; ctx.say("The tour has started. Maa Efua will guide you."); ctx.go("#/"); }
export function skipTour() { active = false; setState("skip"); clear(); ctx.say("Tour skipped. You can replay it any time from Help."); ctx.go("#/"); }
export function finishTour() { active = false; setState("finish"); clear(); ctx.say("Tour finished. Have fun!"); ctx.go("#/"); }
const clear = () => { document.getElementById("coach")?.remove(); document.body.classList.remove("coaching"); document.querySelectorAll(".tour-target").forEach((e) => e.classList.remove("tour-target")); };
const targetFor = (step) => {
  const q = (s) => document.querySelector(s);
  switch (step) {
    case "map": return q('svg.map a.pin[href="#/place/mall"]') ?? q('.m3d-place[data-id="mall"]');
    case "place": return q('a[href^="#/play/mall-cheaper/"]');
    case "wrong": case "hint": { const m = tourQuestions()[progress.idx]; const c = tourChoices(m); const i = m.options.indexOf(step === "wrong" ? c.wrong : c.right); return document.querySelectorAll("input[name=opt]")[i]?.closest(".opt") ?? null; }
    case "right": case "next2": return [...document.querySelectorAll("form.qform button")].find((b) => /Next question|See how I did/.test(b.textContent));
    case "results": return q(".starline");
    case "end": return q('.dockitem[href="#/"]') ?? q(".brand");
    default: return null;
  }
};
/** Paint (or clear) the coach card for the page the child is on. */
export function paintCoach(route = location.hash || "#/") {
  clear(); if (!active) return; const step = tourStep(route, progress, "active"); if (!step) return;
  const stars = ctx.data.players.find((p) => p.id === ctx.data.current)?.stars ?? 0; const text = tourText(step, { stars });
  const who = characterById("efua");
  const buttons = [step === "end" ? h("button", { class: "btn small", type: "button", onclick: finishTour }, "Finish the tour") : null, step === "lost" ? h("a", { class: "btn small", href: "#/" }, "Back to the map") : null, step !== "end" ? h("button", { class: "btn ghost small", type: "button", onclick: skipTour }, "Skip the tour") : null];
  const card = h("section", { id: "coach", class: "coach", role: "region", "aria-label": "Your guide, Maa Efua" }, h("div", { class: "coach-who" }, art(figureSvg(who, 56))), h("div", { class: "coach-body" }, h("p", { class: "eyebrow" }, "Your first mission with Maa Efua"), h("p", { class: "coach-text" }, text), h("div", { class: "row" }, buttons)));
  document.body.append(card); document.body.classList.add("coaching");
  const t = targetFor(step); if (t) t.classList.add("tour-target");
  if (step !== lastStep) { lastStep = step; ctx.say(`Maa Efua says: ${text}`); }
}
addEventListener("as:play", (e) => { progress = { ...progress, ...e.detail }; if (progress.finished && active && ctx.data.help.tour !== "done") setState("finish"); if (active) paintCoach(); });
addEventListener("hashchange", () => { if (active && location.hash !== tourHash && progress.finished) { /* leaving results */ } });
export const tourProgress = () => progress;
export { tourHash };
