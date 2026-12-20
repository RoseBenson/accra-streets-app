// Small DOM helpers. Text only, never HTML from users, so nothing typed can run as code. SVG strings come from our own art.js and map.js.
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag); const late = {};
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === false || v == null) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (k === "value" || k === "checked" || k === "selected" || k === "disabled") late[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  for (const [k, v] of Object.entries(late)) el[k] = v;
  return el;
}
const tpl = document.createElement("template");
/** Turn one of our own SVG strings into an element (never used with user text). */
export function art(svgString) { tpl.innerHTML = svgString.trim(); return tpl.content.firstElementChild.cloneNode(true); }
export const put = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== false));
export const plural = (n, w, ws) => `${n} ${n === 1 ? w : ws ?? w + "s"}`;
const ICONS = {
  map: "M3 5l5-2 4 2 5-2v12l-5 2-4-2-5 2V5zM8 3v12M12 5v12", list: "M7 5h10M7 10h10M7 15h10M3 5h.5M3 10h.5M3 15h.5", star: "M10 3l2.1 4.4 4.9.6-3.6 3.3.9 4.8L10 13.7 5.7 16.1l.9-4.8L3 8l4.9-.6L10 3z", user: "M10 10a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4zM3.5 17c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5",
  lock: "M5.5 9V7a4.5 4.5 0 119 0v2M4.5 9h11v7.5h-11V9z", expand: "M3 7.5V3h4.5M12.5 3H17v4.5M3 12.5V17h4.5M17 12.5V17h-4.5", walk: "M11 3.6a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM9.6 6.5l-1.1 4.2 2.3 2.2.8 4.1M8.5 10.7l-2.6 1.3M9.9 8l2.7 1.8M8.5 10.7l-1.7 5.8", check: "M5 10.5l3.2 3.2L15 6.5", x: "M5.5 5.5l9 9M14.5 5.5l-9 9", left: "M12 5l-5 5 5 5", right: "M8 5l5 5-5 5", play: "M6 4l10 6-10 6V4z", ear: "M5 8a5 5 0 1110 0c0 3-3 3-3 6a2 2 0 01-4 0",
  trash: "M4.5 6h11M8 6V4h4v2M6 6l.7 10h6.6L14 6", download: "M10 3v9M6.5 8.5L10 12l3.5-3.5M4 16h12", upload: "M10 13V4M6.5 7.5L10 4l3.5 3.5M4 16h12", print: "M6 8V3h8v5M5 14H3V8h14v6h-2M6 12h8v5H6z", info: "M10 17a7 7 0 100-14 7 7 0 000 14zM10 9v4M10 6.5v.5", plus: "M10 4v12M4 10h12", minus: "M4 10h12",
  coin: "M10 17a7 7 0 100-14 7 7 0 000 14zM10 6.5v7M7.8 8.3c0-1 1-1.6 2.2-1.6s2.2.6 2.2 1.6-1 1.4-2.2 1.7-2.2.7-2.2 1.7 1 1.6 2.2 1.6 2.2-.6 2.2-1.6", sun: "M10 13.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4", aa: "M3 16l4-11 4 11M4.5 12h5M12 16l3-8 3 8M13 13.5h4",
  home: "M3 10l7-6 7 6M5 9v7h4v-4h2v4h4V9", people: "M7 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM13.5 9a2 2 0 100-4 2 2 0 000 4zM2.5 16c0-2.6 2-4.2 4.5-4.2s4.5 1.6 4.5 4.2M12 12c2.8-.3 5.2 1 5.5 3.5", copy: "M7 7h9v10H7V7zM4 13V3h9", undo: "M5 8h7a3 3 0 010 6H8M5 8l3-3M5 8l3 3", spark: "M10 3l1.4 4.6L16 9l-4.6 1.4L10 15l-1.4-4.6L4 9l4.6-1.4L10 3z", help: "M10 17a7 7 0 100-14 7 7 0 000 14zM7.8 8a2.2 2.2 0 014.2 1c0 1.5-2 1.6-2 3M10 14.6v.4", share: "M6 10v6h8v-6M10 3v9M7 6l3-3 3 3", bulb: "M10 3a5 5 0 013 9c-.6.5-1 1.2-1 2H8c0-.8-.4-1.5-1-2a5 5 0 013-9zM8 17h4", cert: "M4 4h12v9H4zM7 16l3-2 3 2V13M7 7h6M7 10h4", moon: "M16 12.5A6.5 6.5 0 117.5 4a5.2 5.2 0 008.5 8.5z",
};
export const icon = (key) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); for (const [k, v] of Object.entries({ viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" })) s.setAttribute(k, v); const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", ICONS[key] ?? ICONS.spark); s.append(p); return s; };
export const download = (name, text, type) => { const url = URL.createObjectURL(new Blob([text], { type })); const a = h("a", { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
export const notice = (kind, ...kids) => h("div", { class: "notice " + kind, role: kind === "bad" ? "alert" : false }, ...kids);
export const val = (root, id) => root.querySelector("#" + CSS.escape(id))?.value ?? "";
export function field(o, errors = {}) {
  const err = errors[o.id]; const desc = [o.hint ? o.id + "-hint" : "", err ? o.id + "-err" : ""].filter(Boolean).join(" ") || false;
  const common = { id: o.id, name: o.id, "aria-describedby": desc, "aria-invalid": err ? "true" : false, autocomplete: "off", maxlength: o.max, inputmode: o.inputmode };
  const ctl = o.type === "textarea" ? h("textarea", { ...common, rows: o.rows ?? 4, value: o.value ?? "" }) : h("input", { ...common, type: o.type ?? "text", value: o.value ?? "" });
  return h("div", { class: "field" }, h("label", { for: o.id }, o.label), o.hint && h("p", { class: "hint", id: o.id + "-hint" }, o.hint), ctl, err && h("p", { class: "err", id: o.id + "-err" }, err));
}
