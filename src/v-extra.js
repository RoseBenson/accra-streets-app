// More views: the Rhythm studio (Arts Centre), reading a tale, the six-question starting check, "practise what I find hard", printable
// certificates, the day-name picker and the "Today in Accra Streets" notice board.
import { h, art, put, icon, plural } from "./ui.js";
import { ctx } from "./ctx.js";
import { currentPlayer, levelFor } from "./core.js";
import { todayIso } from "./dates.js";
import { heading, backLink, rvFlag } from "./v-common.js";
import { BEATS, STEPS, targetBeats, nextBeat, scoreRound, FRACTIONS, fractionBeats, toneFor, BAR } from "./rhythm.js";
import { storyById } from "./content/stories.js";
import { noticeBoard } from "./board.js";
import { skillById } from "./skills.js";
import { placementQuestions, applyPlacement, hardSkills } from "./placement.js";
import { check } from "./missions.js";
import { WIDGETS, revealFor } from "./v-play.js";
import { randomSeed } from "./rng.js";
import { badgeById } from "./badges.js";
import { badgeSvg, figureSvg } from "./art.js";
import { dayStickerSvg } from "./art2.js";
import { dayNames } from "./content/language.js";
import { WEEKDAYS } from "./content/items.js";
import { characterById } from "./content/people.js";
import * as speech from "./speech.js";
import { lightOn } from "./prefs.js";

const P = () => currentPlayer(ctx.data);
let timer = null; const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
addEventListener("hashchange", stopTimer);
let audio = null;
function beep(freq) { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = freq; o.type = "sine"; g.gain.setValueAtTime(0.18, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.2); } catch { /* no sound available */ } }

// ---- rhythm studio -----------------------------------------------------------------------------------------------------------------------
export function viewRhythm() {
  stopTimer(); const calm = lightOn(ctx.data.settings) || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let step = 3, sound = false, manual = calm, beat = 0, claps = [], running = false, result = null; const root = h("div", { class: "view rhythm" });
  const beatRow = () => h("ol", { class: "beatrow", "aria-label": `Beats 1 to ${BEATS}` }, Array.from({ length: BEATS }, (_, i) => { const b = i + 1, target = targetBeats(step).includes(b); return h("li", { class: "beatbox" + (beat === b ? " now" : "") + (claps.includes(b) ? " clapped" : "") + (target ? " target" : ""), "aria-current": beat === b ? "step" : false }, h("span", { class: "bnum" }, String(b)), h("span", { class: "bmark", "aria-hidden": "true" }, claps.includes(b) ? "●" : target ? "○" : ""), h("span", { class: "sr" }, `${target ? "a clap beat. " : ""}${claps.includes(b) ? "you clapped" : ""}`)); }));
  const advance = () => { if (manual && beat === BEATS) return finish(); beat = beat === 0 ? 1 : nextBeat(beat); if (sound) beep(toneFor(beat)); if (beat === BEATS && !manual) { setTimeout(() => finish(), 650); running = "ending"; } draw(); };
  const finish = () => { stopTimer(); result = scoreRound(step, claps); running = false; beat = 0; ctx.say(`Round over. You clapped on ${result.hits} of ${targetBeats(step).length} beats. ${result.extra ? plural(result.extra, "extra clap") + "." : ""}`); draw(); };
  const start = () => { claps = []; result = null; beat = 0; running = true; if (!manual) { advance(); timer = setInterval(() => { if (running === true) advance(); }, 800); } else { advance(); } draw(); };
  const clap = () => { if (!running || !beat) return; if (!claps.includes(beat)) claps = [...claps, beat]; if (sound) beep(660); ctx.say(`Clap on ${beat}`); draw(); };
  const draw = () => {
    const targets = targetBeats(step);
    put(root, backLink("#/place/arts", "Back to the Arts Centre"), heading("Rhythm studio"), h("p", { class: "lede" }, "Nana Akua keeps the beat. Clap on every beat in the pattern. It works with your eyes: the beat lights up, and sound is optional."),
      h("section", { class: "card", "aria-labelledby": "h-mult" }, h("h2", { id: "h-mult" }, "Clap on multiples"),
        h("fieldset", {}, h("legend", {}, "Clap on every…"), h("div", { class: "seg" }, STEPS.map((s) => h("label", { class: "segopt" }, h("input", { type: "radio", name: "step", value: s, checked: s === step, disabled: !!running, onchange: () => { step = s; result = null; claps = []; draw(); } }), h("span", {}, `${s}${["", "", "nd", "rd"][s] ?? "th"} beat`))))),
        h("p", { class: "bigtotal" }, h("span", {}, "Clap on beats: "), targets.join(", ")),
        beatRow(),
        h("div", { class: "row" }, h("button", { class: "btn", type: "button", onclick: start, disabled: !!running }, icon("play"), result ? " Play again" : " Start the beat"),
          h("button", { class: "btn clapbtn", type: "button", onclick: clap, disabled: !running || !beat }, "CLAP"), manual && running ? h("button", { class: "btn ghost", type: "button", onclick: () => { if (running === true) advance(); } }, beat === BEATS ? "Finish the round" : "Next beat", " ", icon("right")) : null),
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: sound, onchange: (e) => { sound = e.target.checked; if (sound) beep(440); } }), " Sound (off until you choose)"),
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: manual, disabled: !!running, onchange: (e) => { manual = e.target.checked; draw(); } }), " I will move to the next beat myself (no timer)"),
        result ? h("div", { class: "feedback " + (result.perfect ? "good" : "soft"), role: "status" }, h("p", { class: "fbhead" }, result.perfect ? "Perfect rhythm!" : "Good try!"), h("p", {}, `You clapped on ${result.hits} of ${targets.length} beats${result.extra ? `, and ${plural(result.extra, "extra clap")}` : ""}.`), h("p", { class: "muted" }, `Every ${step}rd, ${step}th… beat is in the ${step} times table: ${targets.join(", ")}.`.replace("2rd", "2nd").replace("3th", "3rd"))) : null),
      h("section", { class: "card", "aria-labelledby": "h-frac" }, h("h2", { id: "h-frac" }, "Fractions of a bar"), h("p", { class: "muted" }, `A bar has ${BAR} beats. Look at how many claps fit in a bar when you split it into equal parts.`),
        h("ul", { class: "fracs" }, FRACTIONS.map((f) => h("li", {}, h("strong", {}, `${f.name}: ${f.words}`), h("ol", { class: "beatrow small", "aria-label": `${f.name}: clap on beats ${fractionBeats(f.den).join(", ")}` }, Array.from({ length: BAR }, (_, i) => h("li", { class: "beatbox" + (fractionBeats(f.den).includes(i + 1) ? " clapped" : "") }, h("span", { class: "bnum" }, String(i + 1)), h("span", { class: "bmark", "aria-hidden": "true" }, fractionBeats(f.den).includes(i + 1) ? "●" : ""))))))),
        h("p", { class: "tiny" }, "Awaiting review: the rhythm names and ideas here are simple and general. No traditional rhythm is copied.")),
      h("p", {}, h("a", { class: "btn ghost small", href: "#/place/arts" }, "Rhythm missions are at the Arts Centre")));
  };
  draw(); return root;
}

// ---- reading a tale ------------------------------------------------------------------------------------------------------------------------
export function viewTale(id) {
  const s = storyById(id); if (!s) return null; const speakOn = speech.localVoices().length > 0 && ctx.data.settings.voice;
  return h("div", { class: "view prose" }, backLink("#/place/story", "Back to the storyteller's tree"), heading(s.title), h("p", { class: "muted" }, `Told by Maame Serwaa. An original retelling. About level ${s.level}.`), rvFlag(s.id),
    speakOn ? h("button", { class: "btn ghost small", type: "button", onclick: () => speech.say(s.title + ". " + s.text.join(" ")) }, icon("ear"), " Read it to me") : null,
    h("section", { class: "storybox", "aria-label": "The story" }, s.text.map((p) => h("p", {}, p))),
    h("section", { "aria-labelledby": "h-words" }, h("h2", { id: "h-words" }, "Words to know"), h("ul", {}, s.vocab.map((v) => h("li", {}, h("strong", {}, v.w), ": " + v.m)))),
    h("p", {}, h("a", { class: "btn", href: "#/place/story" }, "Do story missions")));
}

// ---- starting check ---------------------------------------------------------------------------------------------------------------------------
export function viewPlacement(seedRaw) {
  const p = P(); const qs = placementQuestions(Math.trunc(Number(seedRaw)) || randomSeed()); let i = -1; const rights = []; const root = h("div", { class: "view" }); let st = {};
  const done = (applied) => { const q = applied ? applyPlacement(p, rights) : { ...p, placed: true }; ctx.commit({ ...ctx.data, players: ctx.data.players.map((x) => (x.id === p.id ? q : x)) }); };
  const draw = () => {
    if (i < 0) return put(root, backLink("#/", "Back to the map"), heading("Find your starting place"), h("div", { class: "card" }, h("div", { class: "row" }, art(figureSvg(characterById("efua"), 72)), h("p", { class: "lede" }, "Six quick questions help the game start at the right level for you. There is no pass or fail, and no stars are lost. You can skip it.")), h("div", { class: "row" }, h("button", { class: "btn", type: "button", onclick: () => { i = 0; st = {}; draw(); } }, "Start the six questions"), h("button", { class: "btn ghost", type: "button", onclick: () => { done(false); ctx.say("Skipped. The game will start at Level 1."); ctx.go("#/"); } }, "Skip for now"))));
    if (i >= qs.length) { done(true); const band = rights.filter(Boolean).length; return put(root, heading("All done!"), h("div", { class: "card" }, h("p", { class: "lede" }, "Thank you. The game will now start you at a good place. It keeps changing as you play."), h("p", { class: "muted" }, `You got ${band} of 6 on the first look. This is only a starting guess.`), h("a", { class: "btn", href: "#/" }, "Go to the map"))); }
    const m = qs[i]; st = {}; const btn = h("button", { class: "btn", type: "submit", disabled: true }, i === qs.length - 1 ? "Finish" : "Next question", " ", icon("right")); const w = WIDGETS[m.type](m, st, (ok) => { btn.disabled = !ok; });
    put(root, backLink("#/", "Stop and go back"), heading("Starting check"), h("ol", { class: "dots", "aria-label": "Your progress" }, qs.map((_, k) => h("li", { class: k < i ? "d" : k === i ? "c" : "", "aria-current": k === i ? "step" : false }, h("span", { class: "sr" }, `Question ${k + 1}`), h("span", { "aria-hidden": "true" }, String(k + 1))))),
      h("section", { class: "qcard", "aria-labelledby": "qh" }, h("h2", { id: "qh", tabindex: "-1" }, `Question ${i + 1} of ${qs.length}`), h("p", { class: "prompt" }, m.prompt), h("form", { class: "qform", novalidate: true, onsubmit: (e) => { e.preventDefault(); rights.push(check(m, st.resp)); i++; draw(); window.scrollTo(0, 0); } }, w.el, h("div", { class: "row" }, btn))));
    w.ready(); document.getElementById("qh")?.focus({ preventScroll: true });
  };
  draw(); return root;
}

// ---- practise what I find hard ------------------------------------------------------------------------------------------------------------
export function viewHard() {
  const p = P(); const list = hardSkills(p, ctx.data.settings);
  return h("div", { class: "view" }, backLink("#/", "Back to the map"), heading("Practise what I find hard"), h("p", { class: "lede" }, "These are the skills that need a little more practice. Everyone finds some things tricky. Keep going!"),
    list.length ? h("ul", { class: "board" }, list.map((x) => { const s = skillById(x.skill); const lv = levelFor(p, x.skill); return h("li", { class: "card boardcard" }, h("h2", {}, s.name), h("p", { class: "muted" }, `${x.seen} tries, ${Math.round(x.acc * 100)}% right first time`), h("a", { class: "btn small", href: `#/play/${x.skill}/${lv}/${randomSeed()}` }, "Practise this", h("span", { class: "sr" }, `: ${s.name}`))); })) : h("div", { class: "card" }, h("p", {}, "Nothing is hard right now. Play more missions and this list will fill up with skills to practise."), h("a", { class: "btn", href: "#/" }, "Back to the map")));
}

// ---- certificates -----------------------------------------------------------------------------------------------------------------------------
export function viewCertificate(kind, id) {
  const p = P(); const b = kind === "badge" ? badgeById(id) : null; if (kind === "badge" && (!b || !p.badges.includes(b.id))) return null;
  const what = b ? `the “${b.name}” sticker` : `${p.stars} stars`; const why = b ? b.desc : `Earned by answering questions at places around Accra, and ${p.missions} missions finished.`;
  return h("div", { class: "view cert-view" }, h("div", { class: "noprint" }, backLink("#/me", "Back to My stickers"), h("p", { class: "muted" }, "Print this page to keep or to give to the child. It is a fun certificate from a practice game, not an official award."), h("button", { class: "btn", type: "button", onclick: () => window.print() }, icon("print"), " Print the certificate")),
    h("article", { class: "cert", "aria-label": "Certificate" }, h("div", { class: "woven" }), h("p", { class: "eyebrow" }, "Accra Streets"), h("h1", { tabindex: "-1" }, "Certificate of achievement"), h("p", { class: "cert-line" }, "This is to say well done to"), h("p", { class: "cert-name" }, p.nick), h("p", { class: "cert-line" }, "for earning"), b ? h("div", { class: "cert-art" }, art(badgeSvg(b, true))) : h("p", { class: "cert-big" }, what), b ? h("p", { class: "cert-big" }, what) : null, h("p", { class: "cert-why" }, why), h("p", { class: "cert-date" }, `Date: ${todayIso()}`), h("p", { class: "tiny" }, "A fun certificate from Accra Streets, a practice game. Not an official award."), h("div", { class: "woven" })));
}

// ---- day name -----------------------------------------------------------------------------------------------------------------------------------
/** The day-name picker for the My stickers page. It asks for the WEEKDAY only, never a date of birth. */
export function dayNameSection() {
  const p = P(); const root = h("section", { class: "card", "aria-labelledby": "h-day" });
  const draw = () => {
    const q = P(); const n = q.born >= 0 ? dayNames(q.born) : null;
    put(root, h("h2", { id: "h-day" }, "Your day name"), h("p", { class: "muted" }, "In Akan tradition, a child is given a name for the day of the week they were born. Which day were you born? You do not need to tell us the date."),
      h("fieldset", {}, h("legend", {}, "The day I was born"), h("div", { class: "seg" }, WEEKDAYS.map((d, i) => h("label", { class: "segopt" }, h("input", { type: "radio", name: "born", value: i, checked: q.born === i, onchange: () => { ctx.commit({ ...ctx.data, players: ctx.data.players.map((x) => (x.id === q.id ? { ...x, born: i, badges: x.badges.includes("b-dayname") ? x.badges : [...x.badges, "b-dayname"] } : x)) }); ctx.say(`Day name: ${dayNames(i).boy.text} or ${dayNames(i).girl.text}.`); draw(); } }), h("span", {}, d))))),
      n ? h("div", { class: "row" }, art(dayStickerSvg(`${n.boy.text} · ${n.girl.text}`, n.day)), h("div", {}, h("p", {}, h("strong", {}, `${n.boy.text}`), " is the name for a boy born on a ", n.day, ". ", h("strong", {}, `${n.girl.text}`), " is the name for a girl."), h("p", { class: "tiny" }, "Awaiting a Twi speaker's check. No recording is included yet."), rvFlag(n.boy.id), rvFlag(n.girl.id))) : null);
  };
  draw(); return root;
}

// ---- Today in Accra Streets -------------------------------------------------------------------------------------------------------------------
export function noticeSection(p) {
  const b = noticeBoard(todayIso(), levelFor(p, "mall-total")); const sk = skillById(b.challenge.skill);
  return h("section", { class: "daily noticeboard", "aria-labelledby": "h-day" }, h("h2", { id: "h-day" }, "Today in Accra Streets"), h("p", { class: "muted" }, "The community notice board. It changes each day and each week."),
    h("div", { class: "twocol" },
      h("div", { class: "card" }, h("p", { class: "eyebrow" }, "Proverb of the day"), h("p", { class: "quote" }, `“${b.proverb.text}”`), h("p", { class: "muted" }, b.proverb.meaning), h("p", { class: "tiny" }, "Wording awaiting review."), rvFlag(b.proverb.id)),
      h("div", { class: "card" }, h("p", { class: "eyebrow" }, "Story of the week"), h("p", { class: "quote" }, b.story.title), h("p", { class: "muted" }, "Told by Maame Serwaa."), h("a", { class: "btn small", href: `#/tale/${b.story.id}` }, "Read it", h("span", { class: "sr" }, `: ${b.story.title}`)), rvFlag(b.story.id))),
    h("div", { class: "card" }, h("p", { class: "eyebrow" }, `Number challenge · ${sk.name}`), h("p", { class: "prompt" }, b.challenge.prompt), h("a", { class: "btn small", href: `#/play/${b.challenge.skill}/${b.challenge.level}/${b.challenge.seed}` }, "Try today's challenge")));
}
