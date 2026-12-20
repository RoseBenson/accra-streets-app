// All drawing, done with code (SVG strings from our own data, never from users). Money tokens, avatars, friendly figures, badge glyphs and the
// picture for each kind of question (clock, array, bars and so on). No images are downloaded, so it stays tiny and sharp.
import { h, art } from "./ui.js";
import { tokenLabel, fmt, fmtWeight, isNote } from "./money.js";
import { AVATARS } from "./content/people.js";
import { ALL_STORIES } from "./content/stories.js";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const WOVEN = ["#C8472B", "#F2B33D", "#1E8B4C", "#1B1740"];
const weave = (x, y, w, hgt) => { const n = Math.max(2, Math.round(w / 10)); return Array.from({ length: n }, (_, i) => `<rect x="${x + (i * w) / n}" y="${y}" width="${w / n + 0.5}" height="${hgt}" fill="${WOVEN[i % 4]}"/>`).join(""); };

// ---- money -------------------------------------------------------------------------------------------------------------------------
const NOTE_FILL = { 500: "#2F7A52", 1000: "#B3452C", 2000: "#D79A1F", 5000: "#6B3FA0", 10000: "#2A6FA8", 20000: "#2C7C80" };
const COIN_R = { 1: 14, 5: 16, 10: 18, 20: 20, 50: 22, 100: 24, 200: 26 };
/** A drawn coin or note. Not a real design: a plain token with the amount written on it. */
export function tokenSvg(v) {
  const label = esc(tokenLabel(v));
  if (isNote(v)) return `<svg viewBox="0 0 96 56" class="tok" aria-hidden="true" focusable="false"><rect x="2" y="2" width="92" height="52" rx="8" fill="${NOTE_FILL[v]}" stroke="#1B1740" stroke-width="3"/>${weave(8, 7, 80, 5)}${weave(8, 44, 80, 5)}<text x="48" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" stroke="#1B1740" stroke-width="3" paint-order="stroke">${label}</text></svg>`;
  const r = COIN_R[v] ?? 18; const gold = v >= 100;
  return `<svg viewBox="0 0 64 64" class="tok coin" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="${r + 6}" fill="${gold ? "#F2B33D" : "#D9D4C7"}" stroke="#1B1740" stroke-width="3"/><circle cx="32" cy="32" r="${r + 1}" fill="none" stroke="#1B1740" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 3"/><text x="32" y="${v < 10 ? 37 : 38}" text-anchor="middle" font-size="${v >= 100 ? 15 : 17}" font-weight="800" fill="#1B1740">${label}</text></svg>`;
}
export const weightSvg = (g) => `<svg viewBox="0 0 80 64" class="tok wt" aria-hidden="true" focusable="false"><path d="M30 8h20l6 12H24z" fill="#1B1740"/><rect x="8" y="20" width="64" height="38" rx="8" fill="#6B6A7B" stroke="#1B1740" stroke-width="3"/><text x="40" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" stroke="#1B1740" stroke-width="3" paint-order="stroke">${esc(g >= 1000 ? g / 1000 + " kg" : g + " g")}</text></svg>`;

// ---- people --------------------------------------------------------------------------------------------------------------------------
const GLYPH = {
  book: "M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z", ball: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 8l3 2-1 4h-4l-1-4z", shell: "M4 17c0-6 4-11 8-12 4 1 8 6 8 12zM12 5v12M8 8l2 9M16 8l-2 9", house: "M3 11l9-7 9 7M5 10v9h5v-5h4v5h5v-9", note: "M9 18V6l10-2v12M9 18a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM19 16a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z", calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  foot: "M7 18c0-3 1-5 3-5s3 2 3 5M9 8a1.6 1.6 0 110-.01M13 7a1.4 1.4 0 110-.01M16 9a1.2 1.2 0 110-.01", coin: "M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v8M9.5 10c0-1 1-1.7 2.5-1.7s2.5.7 2.5 1.7-1 1.4-2.5 1.8-2.5.8-2.5 1.8 1 1.7 2.5 1.7 2.5-.7 2.5-1.7", bag: "M5 9h14l-1 11H6L5 9zM9 9V7a3 3 0 016 0v2", heap: "M3 19c1-6 4-9 9-9s8 3 9 9zM9 8a2 2 0 104 0", bus: "M4 7h16v9H4zM4 12h16M7 18a1.5 1.5 0 100-.01M17 18a1.5 1.5 0 100-.01", weave: "M4 6h16M4 10h16M4 14h16M4 18h16M8 4v16M12 4v16M16 4v16", pot: "M5 11h14v5a4 4 0 01-4 4H9a4 4 0 01-4-4v-5zM4 11h16M9 4c-1 2 1 3 0 5M14 4c-1 2 1 3 0 5", phone: "M8 3h8v18H8zM11 18h2M10 6h4", boat: "M3 15h18l-3 5H6zM12 3v11M12 4l6 8h-6", tree: "M12 21v-7M12 3a6 6 0 00-5 9h10a6 6 0 00-5-9z", sun: "M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2", map: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6zM9 4v14M15 6v14", star: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.2 9.4l6.1-.8L12 3z",
};
export const glyphSvg = (name, size = 36) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${GLYPH[name] ?? GLYPH.star}"/></svg>`;
export const badgeSvg = (b, earned) => `<svg viewBox="0 0 80 80" class="sticker${earned ? " got" : ""}" aria-hidden="true" focusable="false"><circle cx="40" cy="40" r="36" fill="${earned ? "#F2B33D" : "#D9D4C7"}" stroke="#1B1740" stroke-width="4"/><circle cx="40" cy="40" r="29" fill="none" stroke="#1B1740" stroke-width="2" stroke-dasharray="4 4"/><g transform="translate(22 22) scale(1.5)" color="#1B1740"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPH[b.glyph] ?? GLYPH.star}"/></g></g></svg>`;
const AV = {
  sun: '<circle cx="32" cy="32" r="10" fill="#fff"/><path d="M32 12v8M32 44v8M12 32h8M44 32h8M18 18l6 6M40 40l6 6M18 46l6-6M40 24l6-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  palm: '<path d="M32 52V28" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M32 28c-8-10-16-6-18 0 8-3 12 0 18 0zM32 28c8-10 16-6 18 0-8-3-12 0-18 0zM32 28c-2-10 2-16 8-16-2 6-4 10-8 16zM32 28c2-10-2-16-8-16 2 6 4 10 8 16z" fill="#fff"/>',
  boat: '<path d="M10 38h44l-8 12H18z" fill="#fff"/><path d="M32 12v26M32 14l14 20H32z" stroke="#fff" stroke-width="3" fill="#fff"/>',
  drum: '<ellipse cx="32" cy="22" rx="18" ry="7" fill="#fff"/><path d="M14 22v22c0 4 8 7 18 7s18-3 18-7V22" fill="none" stroke="#fff" stroke-width="4"/><path d="M20 28l8 20M44 28l-8 20" stroke="#fff" stroke-width="3"/>',
  ball: '<circle cx="32" cy="32" r="20" fill="#fff"/><path d="M32 22l8 6-3 10H27l-3-10z" fill="#1B1740"/><path d="M32 22V12M40 28l10-3M37 38l6 8M27 38l-6 8M24 28l-10-3" stroke="#1B1740" stroke-width="3"/>',
  star: '<path d="M32 10l6.5 14 15 2-11 10.5 3 15L32 43l-13.5 8.5 3-15L10.5 26l15-2z" fill="#fff"/>',
  bird: '<path d="M10 36c10 4 20 4 26-6l12 4-10 6c-4 10-18 14-28 6z" fill="#fff"/><circle cx="40" cy="28" r="2.5" fill="#1B1740"/>',
  moon: '<path d="M44 44A20 20 0 1128 12a16 16 0 0016 32z" fill="#fff"/>',
};
export const avatarSvg = (id, size = 64) => { const a = AVATARS.find((x) => x.id === id) ?? AVATARS[0]; return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" class="avatar" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="31" fill="${a.bg}" stroke="#1B1740" stroke-width="2"/>${AV[a.id] ?? ""}</svg>`; };
export const figureSvg = (c, size = 120) => `<svg viewBox="0 0 100 120" width="${size}" height="${size * 1.2}" class="figure" aria-hidden="true" focusable="false"><path d="M18 120c0-26 14-40 32-40s32 14 32 40z" fill="${c.cloth}" stroke="#1B1740" stroke-width="3"/><path d="M34 100h32" stroke="#F2B33D" stroke-width="4"/><rect x="42" y="66" width="16" height="16" rx="6" fill="${c.skin}"/><circle cx="50" cy="48" r="23" fill="${c.skin}" stroke="#1B1740" stroke-width="3"/><path d="M26 44c0-18 10-26 24-26s24 8 24 26c-6-8-14-10-24-10s-18 2-24 10z" fill="${c.wrap}" stroke="#1B1740" stroke-width="3"/><circle cx="42" cy="52" r="2.6" fill="#1B1740"/><circle cx="58" cy="52" r="2.6" fill="#1B1740"/><path d="M42 62q8 6 16 0" fill="none" stroke="#1B1740" stroke-width="3" stroke-linecap="round"/></svg>`;

// ---- pictures for questions ----------------------------------------------------------------------------------------------------------
const SHP = { circle: (x, y, s) => `<circle cx="${x}" cy="${y}" r="${s / 2 - 3}"/>`, square: (x, y, s) => `<rect x="${x - s / 2 + 3}" y="${y - s / 2 + 3}" width="${s - 6}" height="${s - 6}"/>`, triangle: (x, y, s) => `<polygon points="${x},${y - s / 2 + 3} ${x + s / 2 - 3},${y + s / 2 - 4} ${x - s / 2 + 3},${y + s / 2 - 4}"/>`, diamond: (x, y, s) => `<polygon points="${x},${y - s / 2 + 2} ${x + s / 2 - 2},${y} ${x},${y + s / 2 - 2} ${x - s / 2 + 2},${y}"/>` };
const SHP_FILL = { circle: "#C8472B", square: "#1E8B4C", triangle: "#F2B33D", diamond: "#6B3FA0" };
export const shapeIcon = (name, s = 44) => `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" aria-hidden="true" focusable="false"><g fill="${SHP_FILL[name]}" stroke="#1B1740" stroke-width="2.5">${SHP[name](s / 2, s / 2, s)}</g></svg>`;
function dots(n, perRow, label, groups) {
  const per = groups ? n / groups : perRow; const cols = Math.min(per, 10); const rows = Math.ceil(n / cols); const gap = 30; const w = cols * gap + 10; const hh = rows * gap + 10;
  return `<svg viewBox="0 0 ${w} ${hh}" class="pic dots" role="img" aria-label="${esc(n + " " + label)}">${Array.from({ length: n }, (_, i) => `<rect x="${6 + (i % cols) * gap}" y="${6 + Math.floor(i / cols) * gap}" width="22" height="22" rx="7" fill="${["#C8472B", "#F2B33D", "#1E8B4C"][Math.floor(i / 5) % 3]}" stroke="#1B1740" stroke-width="2"/>`).join("")}</svg>`;
}
function clockSvg(hr, mn) {
  const ha = ((hr % 12) + mn / 60) * 30, ma = mn * 6; const rad = (a, r) => [(60 + r * Math.sin((a * Math.PI) / 180)).toFixed(1), (60 - r * Math.cos((a * Math.PI) / 180)).toFixed(1)];
  const nums = Array.from({ length: 12 }, (_, i) => { const [x, y] = rad((i + 1) * 30, 42); return `<text x="${x}" y="${(+y + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="#1B1740">${i + 1}</text>`; }).join("");
  const tick = Array.from({ length: 60 }, (_, i) => { const [x1, y1] = rad(i * 6, i % 5 ? 55 : 52), [x2, y2] = rad(i * 6, 57); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1B1740" stroke-width="${i % 5 ? 1 : 2}"/>`; }).join("");
  const [hx, hy] = rad(ha, 26), [mx, my] = rad(ma, 40);
  return `<svg viewBox="0 0 120 120" class="pic clock" role="img" aria-label="A clock face"><circle cx="60" cy="60" r="58" fill="#FFF6E3" stroke="#1B1740" stroke-width="4"/>${tick}${nums}<line x1="60" y1="60" x2="${hx}" y2="${hy}" stroke="#C8472B" stroke-width="6" stroke-linecap="round"/><line x1="60" y1="60" x2="${mx}" y2="${my}" stroke="#1B1740" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#1B1740"/></svg>`;
}
function boxes(values, nums) {
  const w = 54; return `<svg viewBox="0 0 ${values.length * w + 6} 64" class="pic boxes" role="img" aria-label="A row of numbers">${values.map((v, i) => `<rect x="${4 + i * w}" y="6" width="${w - 6}" height="48" rx="10" fill="${v === null ? "#F2B33D" : "#FFF6E3"}" stroke="#1B1740" stroke-width="3"/><text x="${4 + i * w + (w - 6) / 2}" y="39" text-anchor="middle" font-size="${String(v).length > 3 ? 17 : 22}" font-weight="800" fill="#1B1740">${v === null ? "?" : v}</text>`).join("")}</svg>`;
}
function stripSvg(v) {
  const n = v.seq.length + (v.more ? 1 : 0); const s = 52;
  const cells = v.seq.map((name, i) => `<g fill="${SHP_FILL[name]}" stroke="#1B1740" stroke-width="2.5">${SHP[name](i * s + s / 2 + 4, 32, s - 6)}</g>${v.numbers ? `<text x="${i * s + s / 2 + 4}" y="68" text-anchor="middle" font-size="13" font-weight="700" fill="#1B1740">${i + 1}</text>` : ""}`).join("");
  return `<svg viewBox="0 0 ${n * s + 8} ${v.numbers ? 74 : 64}" class="pic strip" role="img" aria-label="A woven strip of shapes: ${esc(v.seq.join(", "))}, then a question mark">${weave(2, 0, n * s + 4, 4)}${cells}${v.more ? `<text x="${v.seq.length * s + s / 2 + 4}" y="42" text-anchor="middle" font-size="30" font-weight="800" fill="#1B1740">?</text>` : ""}</svg>`;
}
function barsSvg(v) {
  const max = Math.max(...v.values); const top = Math.ceil((max + 1) / 5) * 5; const W = 300, H = 170, L = 34, B = 24; const bw = (W - L - 10) / v.values.length;
  const grid = Array.from({ length: top / 5 + 1 }, (_, i) => { const y = H - B - ((H - B - 8) * i * 5) / top; return `<line x1="${L}" y1="${y}" x2="${W}" y2="${y}" stroke="#1B1740" stroke-opacity=".25"/><text x="${L - 4}" y="${y + 4}" text-anchor="end" font-size="11" fill="#1B1740">${i * 5}</text>`; }).join("");
  const bars = v.values.map((val, i) => { const hh = ((H - B - 8) * val) / top; return `<rect x="${L + i * bw + 8}" y="${H - B - hh}" width="${bw - 16}" height="${hh}" rx="4" fill="${["#C8472B", "#F2B33D", "#1E8B4C", "#2A6FA8", "#6B3FA0"][i % 5]}" stroke="#1B1740" stroke-width="2"/><text x="${L + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#1B1740">${esc(v.labels[i])}</text>`; }).join("");
  const desc = v.labels.map((l, i) => `${l} ${v.values[i]}`).join(", ");
  return `<svg viewBox="0 0 ${W} ${H}" class="pic bars" role="img" aria-label="Bar chart of ${esc(v.label)}: ${esc(desc)}">${grid}${bars}</svg>`;
}
function beatsSvg(v) {
  const n = v.seq.length + (v.more ? 1 : 0); const w = 44; const cells = Array.from({ length: n }, (_, i) => { const x = 6 + i * w; if (i >= v.seq.length) return `<rect x="${x}" y="8" width="${w - 8}" height="${w - 8}" rx="10" fill="#F2B33D" stroke="#1B1740" stroke-width="3"/><text x="${x + (w - 8) / 2}" y="${8 + (w - 8) / 2 + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#1B1740">?</text><text x="${x + (w - 8) / 2}" y="62" text-anchor="middle" font-size="11" fill="#1B1740">${i + 1}</text>`; const on = v.seq[i]; return `<rect x="${x}" y="8" width="${w - 8}" height="${w - 8}" rx="10" fill="${on ? "#C8472B" : "#FFF6E3"}" stroke="#1B1740" stroke-width="3"/>${on ? `<circle cx="${x + (w - 8) / 2}" cy="${8 + (w - 8) / 2}" r="9" fill="#FFF6E3"/>` : `<path d="M${x + 11} ${8 + (w - 8) / 2}h14" stroke="#1B1740" stroke-width="3" stroke-linecap="round"/>`}<text x="${x + (w - 8) / 2}" y="62" text-anchor="middle" font-size="11" fill="#1B1740">${i + 1}</text>`; }).join("");
  return `<svg viewBox="0 0 ${n * w + 8} 70" class="pic beats" role="img" aria-label="Beats so far: ${v.seq.map((b, i) => i + 1 + " " + (b ? "clap" : "rest")).join(", ")}. The next beat is hidden.">${cells}</svg>`;
}
function tallySvg(n) {
  const groups = Math.ceil(n / 5); let out = "";
  for (let g = 0; g < groups; g++) { const k = Math.min(5, n - g * 5); const x0 = 8 + g * 62; for (let i = 0; i < Math.min(k, 4); i++) out += `<line x1="${x0 + i * 11}" y1="8" x2="${x0 + i * 11}" y2="52" stroke="#1B1740" stroke-width="4" stroke-linecap="round"/>`; if (k === 5) out += `<line x1="${x0 - 4}" y1="46" x2="${x0 + 46}" y2="14" stroke="#C8472B" stroke-width="4" stroke-linecap="round"/>`; }
  return `<svg viewBox="0 0 ${groups * 62 + 8} 60" class="pic tally" role="img" aria-label="Tally marks, ${n} in all">${out}</svg>`;
}
function digitsSvg(n) {
  const s = String(n); const names = ["ones", "tens", "hundreds", "thousands"]; const w = 62;
  return `<svg viewBox="0 0 ${s.length * w + 6} 92" class="pic digits" role="img" aria-label="The number ${n}, one digit in each column">${[...s].map((d, i) => `<rect x="${4 + i * w}" y="4" width="${w - 6}" height="56" rx="10" fill="#FFF6E3" stroke="#1B1740" stroke-width="3"/><text x="${4 + i * w + (w - 6) / 2}" y="44" text-anchor="middle" font-size="34" font-weight="800" fill="#1B1740">${d}</text><text x="${4 + i * w + (w - 6) / 2}" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#1B1740">${names[s.length - 1 - i]}</text>`).join("")}</svg>`;
}
function routeSvg(v) {
  const n = v.stops.length; const gap = 70;
  return `<svg viewBox="0 0 ${(n - 1) * gap + 70} 70" class="pic route" role="img" aria-label="Route: ${esc(v.stops.join(", "))}"><line x1="35" y1="26" x2="${(n - 1) * gap + 35}" y2="26" stroke="#1B1740" stroke-width="6" stroke-linecap="round"/><line x1="${35 + v.from * gap}" y1="26" x2="${35 + v.to * gap}" y2="26" stroke="#F2B33D" stroke-width="6" stroke-linecap="round"/>${v.stops.map((s, i) => `<circle cx="${35 + i * gap}" cy="26" r="9" fill="${i === v.from || i === v.to ? "#C8472B" : "#FFF6E3"}" stroke="#1B1740" stroke-width="3"/><text x="${35 + i * gap}" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#1B1740">${esc(s)}</text>`).join("")}</svg>`;
}
function rectSvg(v) {
  const k = Math.min(200 / v.w, 130 / v.h); const W = v.w * k, H = v.h * k; const grid = v.grid ? Array.from({ length: v.w - 1 }, (_, i) => `<line x1="${24 + (i + 1) * k}" y1="14" x2="${24 + (i + 1) * k}" y2="${14 + H}" stroke="#1B1740" stroke-opacity=".4"/>`).join("") + Array.from({ length: v.h - 1 }, (_, i) => `<line x1="24" y1="${14 + (i + 1) * k}" x2="${24 + W}" y2="${14 + (i + 1) * k}" stroke="#1B1740" stroke-opacity=".4"/>`).join("") : "";
  return `<svg viewBox="0 0 ${W + 50} ${H + 50}" class="pic rect" role="img" aria-label="A cloth ${v.w} centimetres long and ${v.h} centimetres wide"><rect x="24" y="14" width="${W}" height="${H}" fill="#F2B33D" stroke="#1B1740" stroke-width="3"/>${grid}<text x="${24 + W / 2}" y="${H + 40}" text-anchor="middle" font-size="14" font-weight="800" fill="#1B1740">${v.w} cm</text><text x="12" y="${14 + H / 2}" text-anchor="middle" font-size="14" font-weight="800" fill="#1B1740" transform="rotate(-90 12 ${14 + H / 2})">${v.h} cm</text></svg>`;
}
function scaleSvg() { return `<svg viewBox="0 0 160 100" class="pic scale" aria-hidden="true" focusable="false"><path d="M80 18v52M50 70h60M30 34h100" stroke="#1B1740" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M20 38c0 14 20 14 20 0M120 38c0 14 20 14 20 0" fill="#F2B33D" stroke="#1B1740" stroke-width="4"/><circle cx="80" cy="14" r="6" fill="#C8472B"/><rect x="62" y="70" width="36" height="14" rx="4" fill="#1B1740"/></svg>`; }
function phoneSvg(lines) { return `<svg viewBox="0 0 160 ${60 + lines.length * 26}" class="pic phone" role="img" aria-label="A phone screen: ${esc(lines.join(". "))}"><rect x="8" y="4" width="144" height="${52 + lines.length * 26}" rx="18" fill="#1B1740"/><rect x="16" y="14" width="128" height="${34 + lines.length * 26}" rx="10" fill="#FFF6E3"/>${lines.map((l, i) => `<text x="80" y="${40 + i * 26}" text-anchor="middle" font-size="13" font-weight="800" fill="#1B1740">${esc(l)}</text>`).join("")}</svg>`; }
function shapeSvg(v) { return `<svg viewBox="0 0 100 100" class="pic shape" role="img" aria-label="A ${esc(v.name)}"><polygon points="${v.pts}" fill="#F2B33D" stroke="#1B1740" stroke-width="4" stroke-linejoin="round"/></svg>`; }

/** The picture (or text card) that goes with a question, or null. */
export function visual(v) {
  if (!v) return null;
  switch (v.kind) {
    case "items": return art(dots(v.n, 5, v.label, v.groups));
    case "array": return art(dots(v.rows * v.cols, v.cols, v.label, v.rows));
    case "clock": return art(clockSvg(v.h, v.m));
    case "numbers": return art(boxes(v.values));
    case "strip": return art(stripSvg(v));
    case "bars": return art(barsSvg(v));
    case "tally": return art(tallySvg(v.n));
    case "digits": return art(digitsSvg(v.n));
    case "route": return art(routeSvg(v));
    case "rect": return art(rectSvg(v));
    case "scale": return h("div", { class: "pic-row" }, art(scaleSvg()), h("p", { class: "bigtotal" }, h("span", {}, "Needed: "), fmtWeight(v.value)));
    case "phone": return art(phoneSvg(v.lines));
    case "shape": return art(shapeSvg(v));
    case "total": return h("p", { class: "bigtotal" }, h("span", {}, (v.label ?? "Amount") + ": "), fmt(v.value));
    case "bill": return h("table", { class: "bill" }, h("caption", {}, "Checkout receipt (prices are invented)"), h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Item"), h("th", { scope: "col" }, "How many"), h("th", { scope: "col" }, "Price each"))), h("tbody", {}, v.lines.map((l) => h("tr", {}, h("td", {}, l.name), h("td", {}, String(l.qty)), h("td", {}, fmt(l.price))))));
    case "menu": return h("table", { class: "bill menu" }, h("caption", {}, "The menu (prices are invented)"), h("tbody", {}, v.items.map((m) => h("tr", {}, h("th", { scope: "row" }, m.name), h("td", {}, fmt(m.price))))));
    case "table": return h("table", { class: "bill" }, h("caption", {}, v.caption), h("thead", {}, h("tr", {}, v.head.map((c) => h("th", { scope: "col" }, c)))), h("tbody", {}, v.rows.map((row) => h("tr", {}, row.map((c, i) => h(i ? "td" : "th", i ? {} : { scope: "row" }, c))))));
    case "beats": return art(beatsSvg(v));
    case "story": { const s = ALL_STORIES.find((x) => x.id === v.id); return s ? h("section", { class: "storybox", "aria-label": "The story" }, h("h3", {}, s.title), s.text.map((p) => h("p", {}, p))) : null; }
    default: return null;
  }
}
