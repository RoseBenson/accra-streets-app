// The mission runner: three questions from one skill. Each question uses a real object (a wallet, a basket, a scale, a clock) where it can.
// A wrong answer is never punished: "Have another look" with a hint, a second hint, then a kind reveal. Stars and cedis count up at the end.
import { h, art, put, icon, plural } from "./ui.js";
import { ctx } from "./ctx.js";
import { skillById, yearLabel } from "./skills.js";
import { placeById } from "./content/places.js";
import { characterById } from "./content/people.js";
import { missionSteps, check, revealText } from "./missions.js";
import { currentPlayer, finishMission, levelNames } from "./core.js";
import { todayIso } from "./dates.js";
import { randomSeed } from "./rng.js";
import { fmt, fmtWeight, sum, tokenLabel, isNote } from "./money.js";
import { visual, tokenSvg, weightSvg, figureSvg, badgeSvg } from "./art.js";
import { badgeById } from "./badges.js";
import { itemName } from "./content/wardrobe.js";
import { play } from "./sound.js";
import { celebrate, countUp } from "./fx.js";
import * as speech from "./speech.js";
import { rvFlag, heading, backLink } from "./v-common.js";
import { twiNumber } from "./content/language.js";
import { workedSteps } from "./worked.js";
import { isTourPlay, TOUR_STEPS } from "./tour.js";
import { tip } from "./v-common.js";
import { TIPS } from "./copy.js";

const unitWord = { count: "", kg: "kg", g: "grams", ml: "ml", min: "minutes", km: "km", cm: "cm", cm2: "square cm" };
const tokenName = (v, unit) => (unit === "g" ? `${fmtWeight(v)} weight` : `${tokenLabel(v)} ${isNote(v) ? "note" : "coin"}`);
export function revealFor(m) {
  if (m.type === "build") return m.unit === "g" ? fmtWeight(m.target) : fmt(m.target);
  if (m.type === "basket") return m.shelf.filter((s) => m.target[s.id]).map((s) => `${m.target[s.id]} ${m.target[s.id] === 1 ? s.name : s.plural}`).join(", ");
  return revealText(m);
}
const speakable = (m) => [m.visual?.kind === "story" ? null : null, m.prompt, m.type === "choice" ? m.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join(". ") : ""].filter(Boolean).join(" ");

// ---- the answer widgets --------------------------------------------------------------------------------------------------------------
function numberWidget(m, st, ready) {
  const money = m.unit === "money"; const input = h("input", { id: "ans", type: "text", inputmode: money ? "decimal" : "numeric", autocomplete: "off", enterkeyhint: "done", "aria-describedby": "ans-hint", value: st.resp ?? "", oninput: (e) => { st.resp = e.target.value; ready(e.target.value.trim().length > 0); } });
  return { el: h("div", { class: "answer" }, h("label", { for: "ans" }, "Your answer", unitWord[m.unit] || m.unitText ? ` (${m.unitText || unitWord[m.unit]})` : ""), h("div", { class: "ansrow" }, money ? h("span", { class: "pre", "aria-hidden": "true" }, "GH₵") : null, input), h("p", { class: "hint", id: "ans-hint" }, money ? "Type cedis and pesewas, like 12.50, or 12 for whole cedis." : "Type a whole number.")), focus: () => input.focus(), ready: () => (st.resp ?? "").trim().length > 0 };
}
function choiceWidget(m, st, ready) {
  return { el: h("fieldset", { class: "answer opts" }, h("legend", {}, "Choose one answer"), m.options.map((o, i) => h("label", { class: "opt" }, h("input", { type: "radio", name: "opt", value: String(i), checked: st.resp === i, onchange: () => { st.resp = i; ready(true); } }), h("span", { class: "optbox" }, h("b", { "aria-hidden": "true" }, String.fromCharCode(65 + i)), h("span", {}, o))))), focus: () => {}, ready: () => st.resp !== undefined && st.resp !== null };
}
function buildWidget(m, st, ready) {
  st.resp ??= []; const money = m.unit === "money"; const isW = m.unit === "g";
  const total = h("p", { class: "bigtotal", role: "status" }); const wallet = h("ul", { class: "wallet", "aria-label": isW ? "On the scale" : "Your money" });
  const upd = () => {
    const t = sum(st.resp); put(total, h("span", {}, isW ? "On the scale: " : "Your money: "), isW ? fmtWeight(t) : fmt(t));
    put(wallet, st.resp.length ? st.resp.map((v, i) => h("li", {}, h("button", { type: "button", class: "tokbtn small", "aria-label": `Take back ${tokenName(v, m.unit)}`, onclick: () => { st.resp.splice(i, 1); upd(); ready(st.resp.length > 0); } }, art(isW ? weightSvg(v) : tokenSvg(v))))) : [h("li", { class: "empty" }, isW ? "Nothing on the scale yet." : "Your hand is empty. Tap a note or coin to add it.")]);
    ready(st.resp.length > 0);
  };
  const tray = h("ul", { class: "tray", "aria-label": isW ? "Weights" : "Notes and coins" }, [...m.tokens].sort((a, b) => b - a).map((v) => h("li", {}, h("button", { type: "button", class: "tokbtn", "aria-label": `Add ${tokenName(v, m.unit)}`, onclick: () => { st.resp.push(v); upd(); play(ctx.data.settings.sound, "coin"); } }, art(isW ? weightSvg(v) : tokenSvg(v))))));
  upd();
  return { el: h("div", { class: "answer build" }, h("h3", { class: "sub" }, isW ? "Weights to add" : "Notes and coins to give"), tray, h("h3", { class: "sub" }, isW ? "The scale" : "Your hand"), wallet, total, h("button", { class: "btn ghost small", type: "button", onclick: () => { st.resp = []; upd(); ctx.say("Cleared."); } }, icon("undo"), " Clear it all")), focus: () => {}, ready: () => st.resp.length > 0 };
}
function basketWidget(m, st, ready) {
  st.resp ??= {}; const count = h("p", { class: "bigtotal", role: "status" });
  const rows = m.shelf.map((s) => { const n = h("output", { class: "qty", "aria-live": "polite" }, "0"); const set = (d) => { st.resp[s.id] = Math.max(0, Math.min(12, (st.resp[s.id] ?? 0) + d)); n.textContent = String(st.resp[s.id]); const t = sum(Object.values(st.resp)); put(count, h("span", {}, "In the basket: "), plural(t, "thing")); ready(t > 0); };
    return h("li", { class: "shelfrow" }, h("div", { class: "shelfname" }, h("strong", {}, s.name), h("span", { class: "muted" }, fmt(s.price))), h("div", { class: "stepper" }, h("button", { type: "button", class: "btn ghost small", "aria-label": `Take one ${s.name} out`, onclick: () => set(-1) }, icon("minus")), n, h("button", { type: "button", class: "btn small", "aria-label": `Put one ${s.name} in`, onclick: () => { set(1); play(ctx.data.settings.sound, "soft"); } }, icon("plus")))); });
  put(count, h("span", {}, "In the basket: "), "0 things");
  return { el: h("div", { class: "answer" }, h("h3", { class: "sub" }, "The shelf"), h("ul", { class: "shelf" }, rows), count), focus: () => {}, ready: () => sum(Object.values(st.resp)) > 0 };
}
function orderWidget(m, st, ready) {
  st.resp ??= []; const wrap = h("div", { class: "answer order" }); const status = h("p", { role: "status", class: "tiny" });
  const upd = () => {
    put(wrap, h("p", { class: "hint" }, "Tap the events in the order they happened. Tap Undo if you change your mind."), h("ol", { class: "orderlist" }, m.options.map((o, i) => { const pos = st.resp.indexOf(i); return h("li", {}, h("button", { type: "button", class: "ordbtn", disabled: pos >= 0, onclick: () => { st.resp.push(i); upd(); wrap.querySelectorAll(".ordbtn:not([disabled])")[0]?.focus(); ctx.say(`Number ${st.resp.length} chosen.`); } }, h("span", { class: "ordnum", "aria-hidden": "true" }, pos >= 0 ? String(pos + 1) : ""), h("span", {}, o), pos >= 0 ? h("span", { class: "sr" }, ` chosen as number ${pos + 1}`) : null)); })),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn ghost small", disabled: !st.resp.length, onclick: () => { st.resp.pop(); upd(); } }, icon("undo"), " Undo last"), h("button", { type: "button", class: "btn ghost small", disabled: !st.resp.length, onclick: () => { st.resp = []; upd(); } }, "Start again")), status);
    ready(st.resp.length === m.options.length);
  };
  upd(); return { el: wrap, focus: () => {}, ready: () => st.resp.length === m.options.length };
}
function textWidget(m, st, ready) {
  const input = h("input", { id: "ans", type: "text", autocomplete: "off", autocapitalize: "none", spellcheck: "false", "aria-describedby": "ans-hint", value: st.resp ?? "", oninput: (e) => { st.resp = e.target.value; ready(e.target.value.trim().length > 0); } });
  const hear = speech.localVoices().length && ctx.data.settings.voice ? h("button", { type: "button", class: "btn ghost small", onclick: () => speech.say(m.answer) }, icon("ear"), " Hear the word") : null;
  return { el: h("div", { class: "answer" }, h("label", { for: "ans" }, "Type the word"), h("div", { class: "ansrow" }, input), h("p", { class: "hint", id: "ans-hint" }, "Use small letters. Say the word slowly first."), hear), focus: () => input.focus(), ready: () => (st.resp ?? "").trim().length > 0 };
}
export const WIDGETS = { number: numberWidget, choice: choiceWidget, build: buildWidget, basket: basketWidget, order: orderWidget, text: textWidget };

// ---- the runner ------------------------------------------------------------------------------------------------------------------------
export function viewPlay(skillId, levelRaw, seedRaw) {
  const sk = skillById(skillId); if (!sk) return null; const level = Math.min(3, Math.max(1, Math.trunc(Number(levelRaw)) || 1)); const seed = Math.trunc(Number(seedRaw)) || randomSeed();
  const tourRun = isTourPlay(skillId, levelRaw, seedRaw); const steps = missionSteps(skillId, level, seed, tourRun ? TOUR_STEPS : 3); const place = placeById(sk.place); const who = characterById(place.who); const pid = currentPlayer(ctx.data).id;
  let idx = 0; const tries = steps.map(() => 0); const states = steps.map(() => ({ done: false, revealed: false, feedback: null })); let quick = false, startedAt = Date.now(), finished = null; let wantFocus = "h2";
  const root = h("div", { class: "view play" }); const live = (t) => ctx.say(t);

  function drawResults() {
    if (!finished) { const r = finishMission(ctx.data, pid, { skill: skillId, level, tries, quick }, todayIso()); ctx.commit(r.data); finished = r; play(ctx.data.settings.sound, "star"); }
    const { stars, cedis, badges, items = [] } = finished;
    put(root, backLink(`#/place/${place.id}`, `Back to ${place.name}`),
      h("section", { class: "results card" }, h("h1", { tabindex: "-1", id: "res-h" }, "Mission complete!"), h("p", { class: "lede" }, `${who.name} says: “Thank you! You are a big help.”`),
        h("p", { class: "starline", "aria-label": `${plural(stars, "star")}` }, [1, 2, 3].map((i) => h("span", { class: "starbig" + (i <= stars ? " on" : "") }, icon("star"))), h("span", { class: "sr" }, ` ${plural(stars, "star")} out of 3`)),
        h("p", { class: "bigtotal" }, h("span", {}, "You earned "), h("span", { class: "sr" }, `${plural(stars, "star")} and ${fmt(cedis)}`), h("span", { "aria-hidden": "true", class: "totals" }, h("b", { class: "ct-stars" }), " ", stars === 1 ? "star" : "stars", " and ", h("b", { class: "ct-cedis" }))), quick ? h("p", { class: "muted" }, "That includes a quick bonus.") : null,
        badges.length ? h("div", { class: "notice good" }, h("h2", {}, "New stickers!"), h("ul", { class: "stickers" }, badges.map((id) => { const b = badgeById(id); return h("li", { class: "sticker-card got" }, art(badgeSvg(b, true)), h("strong", {}, b.name), h("span", { class: "muted" }, b.desc)); }))) : null,
        items.length ? h("div", { class: "notice good" }, h("h2", {}, "New in your wardrobe!"), h("p", {}, items.map(itemName).join(", ") + (items.length === 1 ? " is" : " are") + " yours now."), h("a", { class: "btn small", href: "#/dress" }, "Open my wardrobe")) : null,
        h("p", { class: "muted" }, "You can always try again. Nothing is ever taken away."),
        h("div", { class: "row" }, h("a", { class: "btn", href: `#/play/${skillId}/${level}/${randomSeed()}` }, "Play this again"), level < 3 ? h("a", { class: "btn ghost", href: `#/play/${skillId}/${level + 1}/${randomSeed()}` }, "Try a harder one") : null, h("a", { class: "btn ghost", href: `#/place/${place.id}` }, "More at " + place.name), h("a", { class: "btn ghost", href: "#/" }, "Back to the map"))));
    live(`Mission complete. ${plural(stars, "star")} and ${fmt(cedis)}.`); document.getElementById("res-h")?.focus();
    countUp(root.querySelector(".ct-stars"), stars, String, 650); countUp(root.querySelector(".ct-cedis"), cedis, fmt, 900); const card = root.querySelector(".results"); if (card) { card.classList.add("rewarded"); celebrate(card); play(ctx.data.settings.sound, "clink"); }
  }

  const announce = (extra = {}) => dispatchEvent(new CustomEvent("as:play", { detail: { idx, tries: tries[idx] ?? 0, done: !!states[idx]?.done, finished: idx >= steps.length, ...extra } }));
  function workedBlock(m, st) {
    const steps_ = workedSteps(m); if (!steps_ || (!st.done && tries[idx] === 0)) return null; st.shown ??= 0;
    return h("div", { class: "worked" }, st.shown > 0 ? h("ol", { class: "workedlist", "aria-label": "Worked example" }, steps_.slice(0, st.shown).map((s) => h("li", {}, s.text))) : null, st.shown < steps_.length ? h("button", { class: "btn ghost small", type: "button", onclick: () => { st.shown++; wantFocus = "worked"; ctx.say(steps_[st.shown - 1].text); draw(); } }, icon("bulb"), st.shown === 0 ? " Show me how, step by step" : " Show the next step") : h("p", { class: "tiny" }, "That is every step."));
  }
  function draw() {
    if (idx >= steps.length) { drawResults(); announce(); return; }
    const m = steps[idx]; const st = states[idx]; st.w ??= null; let widget;
    const check_ = h("button", { class: "btn", type: "submit", disabled: true }, "Check my answer");
    const ready = (ok) => { check_.disabled = !ok || st.done; };
    const fb = h("div", { class: "feedback " + (st.feedback?.kind ?? ""), role: "status", tabindex: "-1", id: "fb" }, st.feedback ? [h("p", { class: "fbhead" }, st.feedback.head), st.feedback.body ? h("p", {}, st.feedback.body) : null, st.feedback.extra ? h("p", { class: "muted" }, st.feedback.extra) : null] : null);
    const done = st.done;
    if (!done) { widget = WIDGETS[m.type](m, st, ready); } 
    const speakOn = speech.localVoices().length > 0 && ctx.data.settings.voice;
    const form = h("form", { class: "qform", novalidate: true, onsubmit: (e) => {
      e.preventDefault(); if (st.done) return;
      const ok = check(m, st.resp);
      if (ok) { st.done = true; if (tries[idx] === 0 && ctx.data.settings.beatClock && Date.now() - startedAt <= 30000) quick = true; st.feedback = { kind: "good", head: tries[idx] === 0 ? "Well done!" : "You got it!", body: m.explain }; play(ctx.data.settings.sound, "right"); }
      else { tries[idx]++; if (tries[idx] >= 3) { st.done = true; st.revealed = true; st.feedback = { kind: "soft", head: "Let’s look at it together.", body: `The answer is ${revealFor(m)}.`, extra: m.explain }; } else st.feedback = { kind: "soft", head: tries[idx] === 1 ? "Have another look." : "Nearly there. Have another look.", body: m.hints[tries[idx] - 1] }; play(ctx.data.settings.sound, "soft"); }
      live(`${st.feedback.head} ${st.feedback.body ?? ""}`); wantFocus = "fb"; draw();
    } }, !done ? widget.el : null, fb, workedBlock(m, st),
      done ? h("div", { class: "row" }, h("button", { class: "btn", type: "button", onclick: () => { idx++; startedAt = Date.now(); wantFocus = "h2"; draw(); window.scrollTo(0, 0); } }, idx === steps.length - 1 ? "See how I did" : "Next question", " ", icon("right"))) : h("div", { class: "row" }, check_));
    if (!done) ready(widget.ready());
    const tw = m.skill === "mall-count" && m.unit === "count" && m.facts.n && m.facts.n <= 10 ? twiNumber(m.facts.n) : null;
    put(root, backLink(`#/place/${place.id}`, `Back to ${place.name}`),
      h("section", { class: "mhead" }, h("div", { class: "who sm" }, art(figureSvg(who, 64))), h("div", {}, h("p", { class: "eyebrow" }, `${place.name} · ${levelNames[level]} · about ${yearLabel(sk)}`), heading(sk.name), rvFlag("mission-" + skillId))),
      h("ol", { class: "dots", "aria-label": "Your progress" }, steps.map((_, i) => h("li", { class: i < idx ? "d" : i === idx ? "c" : "", "aria-current": i === idx ? "step" : false }, h("span", { class: "sr" }, `Question ${i + 1}${i < idx ? " done" : i === idx ? " now" : ""}`), h("span", { "aria-hidden": "true" }, String(i + 1))))),
      h("section", { class: "qcard", "aria-labelledby": "qh" }, h("h2", { id: "qh", tabindex: "-1" }, `Question ${idx + 1} of ${steps.length}`),
        visual(m.visual), h("p", { class: "prompt" }, m.prompt),
        speakOn ? h("button", { class: "btn ghost small", type: "button", onclick: () => { const story = m.visual?.kind === "story" ? "" : ""; speech.say(story + speakable(m)); } }, icon("ear"), " Read it to me") : null,
        tw ? h("p", { class: "tiny", lang: "tw" }, `In Twi: ${tw.text} (awaiting review).`) : null,
        form, ctx.data.settings.beatClock && !done ? h("p", { class: "tiny" }, "Quick bonus is on: answer in 30 seconds, first try, for extra cedis. No rush needed.") : null),
      tries[idx] === 1 && !done ? tip("wrong", TIPS.wrong) : null,
      h("p", { class: "tiny" }, "Hints and feedback come from fixed rules written by people, not from an AI. Prices and people are invented."));
    if (wantFocus === "worked") { root.querySelector(".workedlist li:last-child")?.setAttribute("tabindex", "-1"); root.querySelector(".workedlist li:last-child")?.focus(); } else if (wantFocus === "fb") document.getElementById("fb")?.focus({ preventScroll: false }); else { document.getElementById("qh")?.focus({ preventScroll: true }); }
    wantFocus = "h2"; announce();
    if (!done && st.feedback == null && widget.focus) { /* leave focus on the heading so the question is read first */ }
  }
  draw(); return root;
}
