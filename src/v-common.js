// Pieces shared by several views: reviewer flags, the stats strip, the skill pips and small builders.
import { h, art, icon, plural } from "./ui.js";
import { ctx } from "./ctx.js";
import { statusOf, labelOf } from "./review.js";
import { fmt } from "./money.js";
import { boxName } from "./leitner.js";
import { skillState } from "./core.js";
import { avatarSvg } from "./art.js";

/** In reviewer mode, items marked Needs change or Remove show a visible flag. */
export function rvFlag(id) {
  if (!ctx.data.settings.reviewer) return null; const s = statusOf(ctx.data.review, id); if (s !== "change" && s !== "remove") return null;
  const note = ctx.data.review[id]?.note; return h("span", { class: "rvflag " + s, title: note || "" }, icon("info"), " " + labelOf(s) + (note ? `: ${note}` : ""));
}
export const heading = (text, id) => h("h1", { tabindex: "-1", id }, text);
export function stats(p) {
  return h("ul", { class: "stats", "aria-label": "Your totals" }, h("li", {}, icon("star"), h("strong", {}, String(p.stars)), " stars"), h("li", {}, icon("coin"), h("strong", {}, fmt(p.cedis)), " earned"), h("li", {}, icon("sun"), h("strong", {}, plural(p.streak.count, "day")), " in a row"));
}
export function pips(box) {
  return h("span", { class: "pips" }, h("span", { class: "pipset", "aria-hidden": "true" }, [1, 2, 3, 4, 5].map((i) => h("i", { class: i <= box ? "on" : "" }))), h("span", { class: "pipname" }, `Box ${box} of 5: ${boxName(box)}`));
}
export const skillBox = (p, id) => skillState(p, id).box;
export const avatar = (id, size) => art(avatarSvg(id, size));
export function backLink(href, text) { return h("a", { class: "back", href }, icon("left"), " " + text); }
export function errorSummary(errors) {
  const list = Object.entries(errors); if (!list.length) return null;
  return h("div", { class: "notice bad", role: "alert", id: "err-summary", tabindex: "-1" }, h("p", {}, h("strong", {}, "Let’s fix one thing:")), h("ul", {}, list.map(([id, m]) => h("li", {}, h("a", { href: "#" + id, onclick: (e) => { e.preventDefault(); document.getElementById(id)?.focus(); } }, m)))));
}

/** A gentle first-time tip. It appears once per situation, can be dismissed, and all tips can be turned off. Returns null when it should not show. */
export function tip(key, text) {
  const hp = ctx.data.help; if (hp.hintsOff || hp.hints[key]) return null;
  ctx.commit({ ...ctx.data, help: { ...hp, hints: { ...hp.hints, [key]: true } } });
  const box = h("aside", { class: "tip", role: "note", "aria-label": "A tip" }, icon("info"), h("p", {}, text),
    h("div", { class: "row" }, h("button", { class: "btn ghost small", type: "button", onclick: () => { box.remove(); ctx.say("Tip closed."); } }, "Got it"),
      h("button", { class: "btn ghost small", type: "button", onclick: () => { ctx.commit({ ...ctx.data, help: { ...ctx.data.help, hintsOff: true } }); box.remove(); ctx.say("Tips are off. You can turn them on again in Help."); } }, "Turn off tips")));
  return box;
}
