// Reviewer mode (#/review): every culture-specific item, grouped by place and kind, with filters. The reviewer marks each Approved, Needs change or
// Remove, adds a note, and exports the result. Notes are saved on this device only.
import { h, put, icon, download, plural } from "./ui.js";
import { ctx } from "./ctx.js";
import { REGISTRY, KINDS } from "./content/index.js";
import { PLACES } from "./content/places.js";
import { VERDICTS, statusOf, labelOf, setVerdict, setNote, counts, filterItems, exportJson, exportCsv, sortForReview } from "./review.js";
import { heading } from "./v-common.js";

const PAGE = 40;
export function viewReview() {
  const root = h("div", { class: "view wide review" }); let f = { place: "", kind: "", status: "" }; let shown = PAGE;
  const save = (review) => ctx.commit({ ...ctx.data, review });
  const draw = () => {
    const rv = ctx.data.review; const items = sortForReview(filterItems(REGISTRY, rv, f), rv); const c = counts(REGISTRY, rv);
    const sel = (id, label, opts, cur, key) => h("div", { class: "field" }, h("label", { for: id }, label), h("select", { id, onchange: (e) => { f[key] = e.target.value; shown = PAGE; draw(); document.getElementById(id)?.focus(); } }, opts.map(([v, t]) => h("option", { value: v, selected: v === cur }, t))));
    put(root, heading("Reviewer mode"),
      h("p", { class: "lede" }, "The original items were reviewed by a Ghanaian reviewer and are marked Approved (shown last, and kept short). The new items are shown first: they are still waiting for review. Please mark each one Approved, Needs change or Remove, with a note if you can. Your marks stay on this device until you export them."),
      h("p", { class: "summary", role: "status" }, `${REGISTRY.length} items. Still to review ${c["needs-review"]} (new). Approved ${c.approved}, needs change ${c.change}, remove ${c.remove}.`),
      h("div", { class: "row noprint" }, h("button", { class: "btn small", type: "button", onclick: () => download("accra-streets-review.json", exportJson(REGISTRY, ctx.data.review), "application/json") }, icon("download"), " Export review as JSON"), h("button", { class: "btn small", type: "button", onclick: () => download("accra-streets-review.csv", exportCsv(REGISTRY, ctx.data.review), "text/csv") }, icon("download"), " Export review as CSV"), h("button", { class: "btn small", type: "button", onclick: () => { shown = REGISTRY.length; draw(); setTimeout(() => window.print(), 50); } }, icon("print"), " Print review sheet")),
      h("form", { class: "filters card noprint", onsubmit: (e) => e.preventDefault() }, h("h2", {}, "Filter"),
        sel("f-place", "Place", [["", "All places"], ["all", "Across the whole app"], ...PLACES.map((p) => [p.id, p.name])], f.place, "place"), sel("f-kind", "Kind of item", [["", "All kinds"], ...KINDS.map((k) => [k, k])], f.kind, "kind"), sel("f-status", "Status", [["", "Any status"], ["needs-review", "Needs review"], ["approved", "Approved"], ["change", "Needs change"], ["remove", "Remove"]], f.status, "status")),
      h("p", { class: "muted" }, `Showing ${Math.min(shown, items.length)} of ${plural(items.length, "item")}.`),
      h("ul", { class: "ritems" }, items.slice(0, shown).map((x) => { const st = statusOf(rv, x.id, x.status);
        return x.status === "approved" && st === "approved" ? h("li", { class: "card ritem approved done", "data-id": x.id }, h("p", { class: "tiny" }, `${x.kind} · ${PLACES.find((p) => p.id === x.place)?.name ?? "Whole app"} · `, h("code", {}, x.id), ` · reviewed ${x.reviewed ?? ""}`), h("p", { class: "rtext" }, x.text), h("div", { class: "row" }, h("button", { class: "btn ghost small", type: "button", onclick: () => { save(setVerdict(ctx.data.review, x.id, "change", "")); draw(); } }, "I want to change this"))) : h("li", { class: "card ritem " + st, "data-id": x.id }, h("p", { class: "tiny" }, `${x.kind} · ${PLACES.find((p) => p.id === x.place)?.name ?? "Whole app"} · `, h("code", {}, x.id)), h("p", { class: "rtext" }, x.text), x.note ? h("p", { class: "tiny" }, "Note for reviewer: " + x.note) : null,
          h("fieldset", { class: "seg" }, h("legend", {}, `Verdict for ${x.id}`), [["needs-review", "Not yet"], ...VERDICTS].map(([v, t]) => h("label", { class: "segopt" }, h("input", { type: "radio", name: "v-" + x.id, value: v, checked: st === v, onchange: () => { save(setVerdict(ctx.data.review, x.id, v, ctx.data.review[x.id]?.note ?? "")); ctx.say(`${x.id}: ${labelOf(v)}.`); draw(); root.querySelector(`input[name="v-${x.id}"][value="${v}"]`)?.focus(); } }), h("span", {}, t)))),
          h("div", { class: "field" }, h("label", { for: "n-" + x.id }, "Your note (optional)"), h("textarea", { id: "n-" + x.id, rows: 2, maxlength: 500, value: rv[x.id]?.note ?? "", onchange: (e) => { save(e.target.value.trim() || rv[x.id] ? setNote(ctx.data.review, x.id, e.target.value) : ctx.data.review); ctx.say("Note saved."); } })));
      })),
      shown < items.length ? h("button", { class: "btn noprint", type: "button", onclick: () => { shown += PAGE; draw(); } }, `Show ${Math.min(PAGE, items.length - shown)} more`) : null);
  };
  draw(); return root;
}
