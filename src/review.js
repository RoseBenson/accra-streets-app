// Reviewer mode logic with no DOM: verdicts per item, counts, and exports (JSON, formula-safe CSV, a Markdown checklist).
export const VERDICTS = [["approved", "Approved"], ["change", "Needs change"], ["remove", "Remove"]];
/** A verdict made in the app wins; otherwise the item's own recorded status (approved earlier, or needs-review) applies. */
export const statusOf = (review, id, base = "needs-review") => review?.[id]?.verdict ?? base;
export const labelOf = (s) => ({ approved: "Approved", change: "Needs change", remove: "Remove", "needs-review": "Needs review" }[s] ?? "Needs review");
export function setVerdict(review, id, verdict, note = "") {
  const r = { ...review }; if (!verdict || verdict === "needs-review") delete r[id]; else r[id] = { verdict, note: String(note).slice(0, 500) }; return r;
}
export function setNote(review, id, note) { const cur = review[id]; return { ...review, [id]: { verdict: cur?.verdict ?? "change", note: String(note).slice(0, 500) } }; }
export function counts(items, review) { const c = { "needs-review": 0, approved: 0, change: 0, remove: 0 }; for (const x of items) c[statusOf(review, x.id, x.status)]++; return c; }
export function filterItems(items, review, { place = "", kind = "", status = "" } = {}) {
  return items.filter((x) => (!place || x.place === place) && (!kind || x.kind === kind) && (!status || statusOf(review, x.id, x.status) === status));
}
export function reviewRows(items, review) { return items.map((x) => ({ id: x.id, kind: x.kind, place: x.place, status: statusOf(review, x.id, x.status), reviewed: x.reviewed ?? "", text: x.text, note: review?.[x.id]?.note ?? "", appNote: x.note })); }
export const exportJson = (items, review) => JSON.stringify({ app: "accrastreets-review", exportedAt: new Date().toISOString(), rows: reviewRows(items, review) }, null, 2);
/** Neutralise spreadsheet formulas: a cell that starts with = + - @ tab or CR is prefixed with an apostrophe. */
export const safeCell = (v) => { const s = String(v ?? ""); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; };
export const csvCell = (v) => `"${safeCell(v).replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
export function exportCsv(items, review) {
  const head = ["id", "kind", "place", "status", "text", "reviewer note", "app note", "reviewed"];
  return [head.map(csvCell).join(","), ...reviewRows(items, review).map((r) => [r.id, r.kind, r.place, r.status, r.text, r.note, r.appNote, r.reviewed].map(csvCell).join(","))].join("\r\n") + "\r\n";
}
/** Items still needing a look come first (new ones), then changes and removals; approved ones last. Order inside a group is kept. */
const RANK = { "needs-review": 0, change: 1, remove: 2, approved: 3 };
export const sortForReview = (items, review) => items.map((x, i) => ({ x, i, r: RANK[statusOf(review, x.id, x.status)] ?? 0 })).sort((a, b) => a.r - b.r || a.i - b.i).map((o) => o.x);
export function markdownSheet(items, places) {
  const name = (id) => places.find((p) => p.id === id)?.name ?? (id === "all" ? "Across the whole app" : id);
  const fresh = items.filter((x) => x.status !== "approved"), done = items.filter((x) => x.status === "approved");
  const lines = ["# Accra Streets: content review sheet", "", `The ${done.length} items that existed before round two were reviewed by the project reviewer and approved on 2026-12-19 (they are listed, collapsed, at the end).`, `**${fresh.length} new items below are still waiting for review.** Tick each one once it is right, or write a note beside it.`, "Prices and characters are invented. Twi, Ga and Ewe strings are from memory and must be corrected by a speaker.", "", `Total items: ${items.length}. New and waiting: ${fresh.length}. Already approved: ${done.length}.`, "", "# New items awaiting review", ""];
  const groups = new Map(); for (const x of fresh) { if (!groups.has(x.place)) groups.set(x.place, []); groups.get(x.place).push(x); }
  for (const [place, xs] of groups) { lines.push(`## ${name(place)} (${xs.length})`, ""); for (const kind of [...new Set(xs.map((x) => x.kind))]) { lines.push(`### ${kind}`, ""); for (const x of xs.filter((y) => y.kind === kind)) { lines.push(`- [ ] \`${x.id}\` ${x.text.replace(/\s+/g, " ")}`); if (x.note) lines.push(`  - Note: ${x.note}`); } lines.push(""); } }
  lines.push("# Already reviewed and approved", "", `<details><summary>${done.length} items approved by the project reviewer on 2026-12-19 (click to open)</summary>`, ""); for (const x of done) lines.push(`- [x] \`${x.id}\` ${x.text.replace(/\s+/g, " ").slice(0, 110)}`); lines.push("", "</details>");
  return lines.join("\n");
}
