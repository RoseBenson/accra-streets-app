// "My character": pick a ready-made character (ten looks, all free), then make it your own from the wardrobe. The wardrobe is a collection: some
// things are free, some are earned by stars, stickers and skills. Locked things stay visible with a plain "Earn ..." line and how far you are. A
// gentle "New in your wardrobe" card appears the first time you open this page after earning something. Nothing costs money, nothing runs out and
// nothing is ever taken away. The picture here is drawn in 2D (art3.js) to match the 3D walker on the map. Options are listed in content/look.js and
// content/wardrobe.js (all flagged for review).
import { h, art, put, icon } from "./ui.js";
import { ctx } from "./ctx.js";
import { currentPlayer } from "./core.js";
import { lookSvg } from "./art3.js";
import { SKINS, SKIN_NAMES, PRESETS, cleanLook, defaultLook } from "./content/look.js";
import { SLOTS, RULES, itemKey, isUnlocked, ruleText, ruleProgress, allowedLook, collection, titleFor, nextTitle, itemName } from "./content/wardrobe.js";
import { heading, backLink } from "./v-common.js";
import { play } from "./sound.js";
import { celebrate, motionOk } from "./fx.js";

const same = (a, b) => ["skin", "hair", "cloth", "acc", "trail"].every((k) => a[k] === b[k]);
export function viewDress() {
  const root = h("div", { class: "view dress" }); const me = () => currentPlayer(ctx.data); const preview = h("div", { class: "dress-preview card", "aria-hidden": "true" });
  const info = h("div", { class: "dress-info" }); const gallery = h("ul", { class: "presets", role: "list" });
  const fresh = (me().fresh ?? []).slice(); if (fresh.length) ctx.commit({ ...ctx.data, players: ctx.data.players.map((x) => (x.id === me().id ? { ...x, fresh: [] } : x)) });
  const paint = () => {
    const p = me(); const c = collection(p); const nx = nextTitle(p);
    put(preview, art(lookSvg(p.look, 190)));
    put(info, h("p", { class: "dress-name" }, p.nick), h("p", { class: "dress-title" }, titleFor(p).name), h("p", { class: "muted tiny" }, `You have ${c.have} of ${c.total} wardrobe things.`), nx ? h("p", { class: "muted tiny" }, `Next title: ${nx.name}. ${nx.text}`) : h("p", { class: "muted tiny" }, "You have every title. Well done!"));
    put(gallery, PRESETS.map((pr) => h("li", {}, h("button", { class: "preset", type: "button", "aria-pressed": String(same(p.look, cleanLook(pr.look))), onclick: () => save(pr.look, `You picked ${pr.name}.`) }, art(lookSvg(pr.look, 64)), h("span", {}, pr.name)))));
  };
  const save = (patch, say) => { const p = me(); const look = allowedLook({ ...p.look, ...patch }, p); ctx.commit({ ...ctx.data, players: ctx.data.players.map((x) => (x.id === p.id ? { ...x, look, picked: true } : x)) }); paint(); ctx.say(say); play(ctx.data.settings.sound, "pop"); };
  const lockLine = (slot, i) => { const rule = RULES[itemKey(slot, i)]; const pr = ruleProgress(rule, me()); return h("span", { class: "dlock" }, icon("lock"), h("span", {}, ruleText(rule), pr.need > 1 ? ` (${Math.min(pr.have, pr.need)} of ${pr.need})` : "")); };
  const group = (legend, key, items, label, chip) => h("fieldset", { class: "dress-group" }, h("legend", {}, legend), h("div", { class: "seg" }, items.map((it, i) => [it, i, isUnlocked(me(), key, i)]).sort((x, y) => Number(y[2]) - Number(x[2])).map(([it, i, open]) => {
    return h("label", { class: "segopt dopt" + (open ? "" : " locked") }, h("input", { type: "radio", name: "dress-" + key, value: String(i), checked: me().look[key] === i, disabled: !open, onchange: () => save({ [key]: i }, `${legend}: ${label(it, i)}.`) }), h("span", {}, chip ? chip(it, i) : null, label(it, i), open ? null : lockLine(key, i)));
  })));
  const chip = (c) => h("i", { class: "dchip", style: `background:${c}` }); const stripe = (c) => h("i", { class: "dchip strips", style: `background:linear-gradient(90deg,${c.main} 0 34%,${c.a} 34% 67%,${c.b} 67%)` });
  const p0 = me(); paint();
  const reward = fresh.length ? h("section", { class: "notice good reward", role: "status", "aria-labelledby": "h-new" }, h("h2", { id: "h-new" }, "New in your wardrobe!"), h("p", {}, "You earned something new to wear. Here it is:"), h("ul", { class: "newitems" }, fresh.map((k) => h("li", {}, icon("star"), h("strong", {}, itemName(k))))), h("p", { class: "muted tiny" }, "It is yours for good. Pick it below whenever you like.")) : null;
  put(root, backLink("#/me", "Back to my stickers"), heading("My character"), h("p", { class: "muted" }, "Pick a character. They will walk around the 3D map for you. This is only for fun, and it stays on this phone."), reward,
    h("div", { class: "dress-layout" }, h("div", { class: "dress-side" }, preview, info), h("div", { class: "dress-main" },
      h("section", { "aria-labelledby": "h-pick" }, h("h2", { id: "h-pick" }, p0.picked ? "Your character" : "Pick your character"), h("p", { class: "muted tiny" }, "Ten looks, all ready to use. You can change them any time."), gallery),
      h("section", { "aria-labelledby": "h-wardrobe" }, h("h2", { id: "h-wardrobe" }, "Wardrobe"), h("p", { class: "muted tiny" }, "Make it yours. Things with a lock are earned with stars, stickers and skills you master. They appear here the moment you earn them, and stay for good."),
        h("div", { class: "dress-controls" }, group("Skin", "skin", SKINS, (c, i) => SKIN_NAMES[i], (c) => chip(c)), group("Hair, headwrap or hat", "hair", SLOTS[0].list, (x) => x.name), group("Clothes", "cloth", SLOTS[1].list, (x) => x.name, stripe), group("Something extra", "acc", SLOTS[2].list, (x) => x.name), group("Walking trail", "trail", SLOTS[3].list, (x) => x.name))))),
    h("div", { class: "row" }, h("button", { class: "btn ghost small", type: "button", onclick: () => { save(defaultLook(), "Back to the first choices."); ctx.refresh(); } }, icon("undo"), " Start again"), h("a", { class: "btn small", href: "#/" }, icon("map"), " Show me on the map")),
    h("p", { class: "tiny" }, "The plain strip colours are made-up woven-strip colours. The kente-style, adinkra-style, school, football and captain items are cartoon versions made for this game. Everything here is awaiting a Ghanaian reviewer's check."));
  if (reward && motionOk()) celebrate(reward, { coins: 10, flies: 8 });
  return root;
}
