// The grown-up area for parents and teachers, behind a written sum. The sum is a speed bump for small children and is NOT security.
// Tabs: progress by skill, printable sheets and cards, class view from pasted codes, settings, and data (backup, restore, delete).
import { h, put, icon, plural, field, val, download, notice } from "./ui.js";
import { ctx } from "./ctx.js";
import { makeSum, checkSum, GATE_MINUTES } from "./gate.js";
import { SKILLS, skillById, yearLabel } from "./skills.js";
import { PLACES, placeById } from "./content/places.js";
import { currentPlayer, skillState, levelFor, classView, exportJson, parseImport, removePlayer, levelNames } from "./core.js";
import { boxName } from "./leitner.js";
import { worksheet } from "./worksheets.js";
import { randomSeed } from "./rng.js";
import { wipe } from "./store.js";
import { heading, stats } from "./v-common.js";
import { applyPrefs } from "./prefs.js";
import { classWeek } from "./board.js";
import { todayIso } from "./dates.js";

let openUntil = 0; let sum = null;
export const gateOpen = () => Date.now() < openUntil;
export const lockGate = () => { if (!gateOpen()) openUntil = 0; };
const TABS = [["progress", "Progress"], ["print", "Print"], ["class", "Class view"], ["settings", "Settings"], ["data", "Data and privacy"]];

function viewGate() {
  sum ??= makeSum(); let msg = ""; const root = h("div", { class: "view" });
  const draw = () => { const form = h("form", { class: "card gate", novalidate: true, onsubmit: (e) => { e.preventDefault(); if (checkSum(sum, val(form, "gate-in"))) { openUntil = Date.now() + GATE_MINUTES * 60000; sum = null; ctx.go("#/grownups/progress"); } else { sum = makeSum(); msg = "That is not quite it. Here is a new sum."; draw(); document.getElementById("gate-in")?.focus(); ctx.say(msg); } } },
    h("p", { class: "label" }, "Grown-ups only"), h("label", { for: "gate-in" }, sum.text), h("div", { class: "ansrow" }, h("input", { id: "gate-in", type: "text", inputmode: "numeric", autocomplete: "off", "aria-describedby": "gate-note" })), msg ? h("p", { class: "err", role: "alert" }, msg) : null,
    h("button", { class: "btn", type: "submit" }, "Open the grown-up area"), h("p", { class: "hint", id: "gate-note" }, "This sum only slows down small children. It is not a lock and does not protect anything."));
    put(root, heading("Grown-up area"), h("p", { class: "muted" }, "For parents and teachers: progress, printable sheets, class view, settings and backups."), form); };
  draw(); return root;
}
const tabs = (cur) => h("nav", { class: "tabs", "aria-label": "Grown-up area sections" }, h("ul", {}, TABS.map(([k, t]) => h("li", {}, h("a", { href: `#/grownups/${k}`, "aria-current": cur === k ? "page" : false }, t))), h("li", {}, h("a", { href: "#/review" }, "Reviewer mode"))));

export function viewGrownups(tab) {
  if (!gateOpen()) return viewGate(); const t = TABS.some(([k]) => k === tab) ? tab : "progress";
  const body = { progress: tabProgress, print: tabPrint, class: tabClass, settings: tabSettings, data: tabData }[t]();
  return h("div", { class: "view wide" }, heading("Grown-up area"), tabs(t), body, h("p", {}, h("button", { class: "btn ghost small", type: "button", onclick: () => { openUntil = 0; ctx.say("Grown-up area locked."); ctx.go("#/"); } }, icon("lock"), " Lock the grown-up area")));
}

function tabProgress() {
  const root = h("section", { "aria-labelledby": "h-pr" }); let who = currentPlayer(ctx.data)?.id;
  const draw = () => { const p = ctx.data.players.find((x) => x.id === who) ?? ctx.data.players[0]; if (!p) return put(root, h("p", {}, "No players yet."));
    const rows = (pl) => SKILLS.filter((s) => s.place === pl.id).map((s) => { const st = skillState(p, s.id); return h("tr", {}, h("th", { scope: "row" }, s.name), h("td", {}, yearLabel(s)), h("td", {}, st.seen ? `Box ${st.box} of 5: ${boxName(st.box)}` : "Not tried yet"), h("td", {}, `${st.right} of ${st.seen}`), h("td", {}, levelNames[levelFor(p, s.id)])); });
    put(root, h("h2", { id: "h-pr" }, "Progress by skill"),
      h("div", { class: "field" }, h("label", { for: "who" }, "Player"), h("select", { id: "who", onchange: (e) => { who = e.target.value; draw(); } }, ctx.data.players.map((x) => h("option", { value: x.id, selected: x.id === p.id }, x.nick)))),
      stats(p),
      h("p", { class: "muted" }, "How this works: each skill sits in a box from 1 to 5. A right first try moves it up a box, a miss moves it down one, and it never drops out. Boxes 1 and 2 give Level 1 missions, boxes 3 and 4 give Level 2, box 5 gives Level 3. Year levels are approximate: please check them against the national curriculum."),
      PLACES.map((pl) => h("div", { class: "tablewrap" }, h("table", { class: "grid" }, h("caption", {}, pl.name), h("thead", {}, h("tr", {}, ["Skill", "Year (approx.)", "Mastery", "Right first try", "Next level"].map((c) => h("th", { scope: "col" }, c)))), h("tbody", {}, rows(pl))))));
  };
  draw(); return root;
}

function tabPrint() {
  const root = h("section", { "aria-labelledby": "h-pt" }); let cfg = { skill: "mall-change", level: 1, count: 8, seed: randomSeed(), cards: false };
  const draw = () => { const w = worksheet(cfg.skill, cfg.level, cfg.seed, cfg.count); const pl = placeById(w.skill.place);
    put(root, h("h2", { id: "h-pt" }, "Printable sheets and mission cards"), h("p", { class: "muted" }, "Make a sheet for the class, print it or copy it to the board. Every answer is checked by the game's own rules. Notes-and-coins questions ask the pupil to write down which notes and coins they would use."),
      h("form", { class: "card printform noprint", onsubmit: (e) => { e.preventDefault(); } },
        h("div", { class: "field" }, h("label", { for: "ps" }, "Skill"), h("select", { id: "ps", onchange: (e) => { cfg.skill = e.target.value; draw(); } }, PLACES.map((p) => h("optgroup", { label: p.name }, SKILLS.filter((s) => s.place === p.id).map((s) => h("option", { value: s.id, selected: s.id === cfg.skill }, s.name)))))),
        h("div", { class: "field" }, h("label", { for: "pl" }, "Level"), h("select", { id: "pl", onchange: (e) => { cfg.level = +e.target.value; draw(); } }, [1, 2, 3].map((l) => h("option", { value: l, selected: l === cfg.level }, `${levelNames[l]}: ${w.skill.levels[l - 1]}`)))),
        h("div", { class: "field" }, h("label", { for: "pc" }, "How many questions"), h("select", { id: "pc", onchange: (e) => { cfg.count = +e.target.value; draw(); } }, [4, 6, 8, 10, 12].map((n) => h("option", { value: n, selected: n === cfg.count }, String(n))))),
        h("label", { class: "check" }, h("input", { type: "checkbox", checked: cfg.cards, onchange: (e) => { cfg.cards = e.target.checked; draw(); } }), " Cut-out cards (two across)"),
        h("div", { class: "row" }, h("button", { class: "btn small", type: "button", onclick: () => { cfg.seed = randomSeed(); draw(); ctx.say("New questions made."); } }, icon("spark"), " New questions"), h("button", { class: "btn small", type: "button", onclick: () => window.print() }, icon("print"), " Print"))),
      h("div", { class: "sheet" }, h("h3", {}, `${w.skill.name}: ${levelNames[cfg.level]}`), h("p", { class: "tiny" }, `${pl.name} · Accra Streets · about ${yearLabel(w.skill)} (approximate) · Name: ____________________  Date: ____________`),
        h("ol", { class: cfg.cards ? "cards" : "qlist" }, w.items.map((it) => h("li", { class: "sq" }, h("p", {}, it.q), it.lines.length ? h("ul", { class: "plain" }, it.lines.map((l) => h("li", {}, l))) : h("p", { class: "ruled" }, "Answer: ________________"))))),
      h("div", { class: "sheet key" }, h("h3", {}, "Answer key"), h("ol", { class: "qlist" }, w.items.map((it) => h("li", {}, h("strong", {}, it.answer), h("span", { class: "tiny" }, `  ${it.explain}`))))));
  };
  draw(); return root;
}

function weekCard(view) {
  const w = classWeek(view.rows, todayIso());
  return h("div", { class: "card classweek" }, h("h3", {}, "Our class this week"), h("p", {}, `${plural(w.children, "child", "children")} sent a code in the last 7 days. Together they have ${plural(w.stars, "star")} and have practised ${plural(w.skillsPractised, "skill")}.`),
    w.top.length ? h("p", {}, "Most practised: ", w.top.map((t) => skillById(t.id)?.name ?? t.id).join(", "), ".") : null, w.outOfDate ? h("p", { class: "muted" }, `${plural(w.outOfDate, "code")} older than a week not counted.`) : null, h("p", { class: "tiny" }, "A shared total for celebrating together. There is no ranking and no names are compared."));
}
function tabClass() {
  const root = h("section", { "aria-labelledby": "h-cl" }); let text = "", view = null;
  const draw = () => put(root, h("h2", { id: "h-cl" }, "Class view"), h("p", { class: "muted" }, "Ask each child to copy their code from My stickers, and paste them here, one per line. Nothing leaves this phone."),
    h("div", { class: "field" }, h("label", { for: "codes" }, "Pasted codes (one per line)"), h("textarea", { id: "codes", rows: 6, spellcheck: "false", value: text, oninput: (e) => (text = e.target.value) })),
    h("button", { class: "btn", type: "button", onclick: () => { text = document.getElementById("codes").value; view = classView(text.split(/\r?\n/)); draw(); ctx.say(`${plural(view.rows.length, "child", "children")} read.`); document.getElementById("cl-res")?.focus(); } }, "Read the codes"),
    view ? h("div", { id: "cl-res", tabindex: "-1" }, view.bad.length ? notice("bad", `${plural(view.bad.length, "line")} could not be read. Check that the whole code was copied.`) : null,
      h("div", { class: "tablewrap" }, h("table", { class: "grid" }, h("caption", {}, `${plural(view.rows.length, "child", "children")}`), h("thead", {}, h("tr", {}, ["Nickname", "Code date", "Stars", "Skills tried"].map((c) => h("th", { scope: "col" }, c)))), h("tbody", {}, view.rows.map((r) => h("tr", {}, h("th", { scope: "row" }, r.nick), h("td", {}, r.date), h("td", {}, String(r.stars)), h("td", {}, String(r.skills.length))))))),
      view.skills.length ? h("div", { class: "tablewrap" }, h("table", { class: "grid" }, h("caption", {}, "Skills, weakest first"), h("thead", {}, h("tr", {}, ["Skill", "Children", "Average box (1 to 5)", "Children in box 1 or 2"].map((c) => h("th", { scope: "col" }, c)))), h("tbody", {}, view.skills.map((s) => h("tr", {}, h("th", { scope: "row" }, skillById(s.id)?.name ?? s.id), h("td", {}, String(s.children)), h("td", {}, s.avg.toFixed(1)), h("td", {}, String(s.low))))))) : null,
      weekCard(view), h("button", { class: "btn ghost small noprint", type: "button", onclick: () => window.print() }, icon("print"), " Print this view")) : null);
  draw(); return root;
}

function tabSettings() {
  const s = ctx.data.settings; const set = (patch, msg) => { ctx.commit({ ...ctx.data, settings: { ...ctx.data.settings, ...patch } }); applyPrefs(ctx.data); ctx.say(msg); ctx.refresh(); };
  return h("section", { "aria-labelledby": "h-se" }, h("h2", { id: "h-se" }, "Settings"),
    h("div", { class: "card stack" },
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: s.openAll, onchange: (e) => set({ openAll: e.target.checked }, e.target.checked ? "All places are open." : "Places unlock with stars again.") }), " Open every place on the map (otherwise places unlock as stars are earned)"),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: s.voice, onchange: (e) => set({ voice: e.target.checked }, "Read-aloud setting saved.") }), " Show Read it to me buttons (only appears when this phone has a local voice)"),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: s.reviewer, onchange: (e) => set({ reviewer: e.target.checked }, e.target.checked ? "Reviewer mode is on." : "Reviewer mode is off.") }), " Reviewer mode: flag items marked Needs change or Remove inside the app"),
      h("label", { class: "check" }, h("input", { type: "checkbox", checked: !ctx.data.help.hintsOff, onchange: (e) => { ctx.commit({ ...ctx.data, help: { ...ctx.data.help, hintsOff: !e.target.checked } }); ctx.say(e.target.checked ? "Tips are on." : "Tips are off."); } }), " Show gentle first-time tips"),
      h("p", {}, h("a", { href: "#/guide" }, "Guide for grown-ups and teachers"), " · ", h("a", { href: "#/review" }, "Open the reviewer page"), " · ", h("a", { href: "#/look" }, "Colours, text size, Light mode and sounds"))));
}

function tabData() {
  const p = currentPlayer(ctx.data); const status = h("p", { role: "status", class: "tiny" }); const say = (t) => { put(status, t); ctx.say(t); };
  return h("section", { "aria-labelledby": "h-da" }, h("h2", { id: "h-da" }, "Data, backup and privacy"),
    h("div", { class: "card" }, h("h3", {}, "What is stored, and where"), h("p", {}, "Only on this phone, in this browser: each player's made-up nickname and picture, stars, cedis, stickers, skill boxes, and your settings and review notes. Nothing is sent anywhere. There are no accounts, no cookies for tracking and no analytics. See ", h("a", { href: "#/privacy" }, "the privacy page"), ".")),
    h("div", { class: "card stack" }, h("h3", {}, "Backup and restore"),
      h("button", { class: "btn small", type: "button", onclick: () => { download(`accra-streets-backup-${new Date().toISOString().slice(0, 10)}.json`, exportJson(ctx.data), "application/json"); say("Backup downloaded."); } }, icon("download"), " Download a backup"),
      h("div", { class: "field" }, h("label", { for: "restore" }, "Restore from a backup file"), h("input", { id: "restore", type: "file", accept: "application/json,.json", onchange: async (e) => { const f = e.target.files?.[0]; if (!f) return; const text = await f.text(); const r = parseImport(text); if (!r.ok) { say(r.error); return; } if (!window.confirm(`Replace what is on this phone with ${plural(r.data.players.length, "player")} from the backup?`)) return; ctx.commit(r.data); applyPrefs(r.data); say(`Restored ${plural(r.data.players.length, "player")}.`); ctx.refresh(); } })), status),
    h("div", { class: "card stack" }, h("h3", {}, "Delete"),
      p ? h("button", { class: "btn danger small", type: "button", onclick: () => { if (window.confirm(`Delete ${p.nick} and all their progress from this phone?`)) { ctx.commit(removePlayer(ctx.data, p.id)); say(`${p.nick} was deleted.`); ctx.go("#/"); } } }, icon("trash"), ` Delete ${p.nick}`) : null,
      h("button", { class: "btn danger small", type: "button", onclick: () => { if (window.confirm("Delete EVERYTHING on this phone: all players, settings and review notes?")) { ctx.commit(wipe()); applyPrefs(ctx.data); ctx.say("Everything was deleted."); ctx.go("#/"); } } }, icon("trash"), " Delete everything on this phone")));
}
