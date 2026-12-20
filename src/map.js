// The illustrated map of Accra, drawn entirely with code (no images). Portrait 600 by 900, drawn from the world model in world.js, "an illustrated map, not to scale".
// Every place is a real link with a name; colours and the sky change with the time of day (CSS classes), and a trotro and birds drift past
// (CSS transforms only, switched off in Light mode and for reduced motion).
import { PLACES } from "./content/places.js";
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
import { EDGES, edgePoints, SHORE, toSvg, svgPath, scenery, pinLayout, MAP_W, MAP_H, PLATE_R } from "./world.js";

export const LAND = {
  mall: `<rect x="-34" y="-20" width="68" height="40" rx="3" class="m-wall"/><rect x="-34" y="-26" width="68" height="9" class="m-roof"/><rect x="-22" y="-10" width="9" height="9" class="m-win"/><rect x="-5" y="-10" width="9" height="9" class="m-win"/><rect x="13" y="-10" width="9" height="9" class="m-win"/><rect x="-7" y="4" width="14" height="16" class="m-door"/><path d="M28 -26v-14M28 -40h14l-4 5 4 5h-14" class="m-flag"/>`,
  trotro: `<rect x="-36" y="-16" width="72" height="30" rx="9" fill="#F2B33D" stroke="#1B1740" stroke-width="3"/><rect x="-30" y="-10" width="16" height="12" rx="2" class="m-win"/><rect x="-10" y="-10" width="16" height="12" rx="2" class="m-win"/><rect x="10" y="-10" width="16" height="12" rx="2" class="m-win"/><circle cx="-20" cy="15" r="7" fill="#1B1740"/><circle cx="20" cy="15" r="7" fill="#1B1740"/><rect x="-36" y="4" width="72" height="4" fill="#C8472B"/>`,
  makola: `<path d="M-38 -6l10-22h56l10 22z" fill="#C8472B" stroke="#1B1740" stroke-width="3"/><path d="M-18 -28l-4 22M0 -28v22M18 -28l4 22" stroke="#FFF6E3" stroke-width="5"/><rect x="-34" y="-4" width="68" height="8" fill="#6B3F1F" stroke="#1B1740" stroke-width="2"/><circle cx="-20" cy="-9" r="7" fill="#C8472B" stroke="#1B1740" stroke-width="2"/><circle cx="-2" cy="-9" r="7" fill="#F2B33D" stroke="#1B1740" stroke-width="2"/><circle cx="16" cy="-9" r="7" fill="#1E8B4C" stroke="#1B1740" stroke-width="2"/><path d="M-30 4v18M30 4v18" stroke="#1B1740" stroke-width="4"/>`,
  story: `<rect x="-5" y="-4" width="10" height="28" fill="#6B3F1F" stroke="#1B1740" stroke-width="2"/><circle cx="0" cy="-22" r="22" fill="#1E8B4C" stroke="#1B1740" stroke-width="3"/><circle cx="-18" cy="-10" r="13" fill="#2FA05F" stroke="#1B1740" stroke-width="3"/><circle cx="18" cy="-10" r="13" fill="#2FA05F" stroke="#1B1740" stroke-width="3"/><circle cx="-22" cy="22" r="6" fill="#6B3FA0" stroke="#1B1740" stroke-width="2"/><circle cx="22" cy="22" r="6" fill="#F2B33D" stroke="#1B1740" stroke-width="2"/>`,
  arts: `<path d="M-30 -30h60M-30 -30v52M30 -30v52" stroke="#6B3F1F" stroke-width="5" fill="none"/><rect x="-24" y="-24" width="48" height="36" fill="#FFF6E3" stroke="#1B1740" stroke-width="2"/><path d="M-24 -18h48" stroke="#C8472B" stroke-width="6"/><path d="M-24 -8h48" stroke="#F2B33D" stroke-width="6"/><path d="M-24 2h48" stroke="#1E8B4C" stroke-width="6"/><path d="M-24 12h48" stroke="#1B1740" stroke-width="4"/>`,
  chop: `<path d="M-26 -4h52v14a16 16 0 01-16 16h-20a16 16 0 01-16-16z" fill="#C8472B" stroke="#1B1740" stroke-width="3"/><rect x="-30" y="-10" width="60" height="9" rx="4" fill="#F2B33D" stroke="#1B1740" stroke-width="3"/><path d="M-10 -16c-6-8 6-10 0-18M6 -16c-6-8 6-10 0-18" stroke="#1B1740" stroke-width="3" fill="none" stroke-linecap="round" class="m-steam"/>`,
  momo: `<rect x="-26" y="-20" width="52" height="44" rx="6" fill="#1E8B4C" stroke="#1B1740" stroke-width="3"/><rect x="-30" y="-28" width="60" height="10" rx="3" fill="#F2B33D" stroke="#1B1740" stroke-width="3"/><rect x="-16" y="-10" width="18" height="30" rx="4" fill="#1B1740"/><rect x="-13" y="-6" width="12" height="16" rx="2" class="m-win"/><rect x="8" y="-6" width="12" height="14" rx="2" class="m-win"/>`,
  harbour: `<rect x="-6" y="-44" width="14" height="50" fill="#FFF6E3" stroke="#1B1740" stroke-width="3"/><path d="M-8 -44h18l-9-14z" fill="#C8472B" stroke="#1B1740" stroke-width="3"/><rect x="-2" y="-34" width="6" height="6" class="m-win"/><path d="M-40 12h60l-8 12h-44z" fill="#F2B33D" stroke="#1B1740" stroke-width="3"/><path d="M-10 12V-4l18 14z" fill="#FFF6E3" stroke="#1B1740" stroke-width="2"/>`,
  school: `<rect x="-36" y="-18" width="72" height="38" class="m-wall"/><path d="M-42 -18L0 -40L42 -18z" class="m-roof"/><rect x="-8" y="2" width="16" height="18" class="m-door"/><rect x="-28" y="-8" width="12" height="10" class="m-win"/><rect x="16" y="-8" width="12" height="10" class="m-win"/><path d="M0 -40v-14h14l-3 4 3 4H0" class="m-flag"/>`,
  pitch: `<rect x="-40" y="-26" width="80" height="52" rx="4" fill="#3FA76A" stroke="#1B1740" stroke-width="3"/><path d="M0 -26v52" stroke="#fff" stroke-width="3"/><circle r="9" fill="none" stroke="#fff" stroke-width="3"/><rect x="-40" y="-9" width="9" height="18" fill="none" stroke="#fff" stroke-width="3"/><rect x="31" y="-9" width="9" height="18" fill="none" stroke="#fff" stroke-width="3"/>`,
  beach: `<path d="M-38 14h76" stroke="#E8C77A" stroke-width="18" stroke-linecap="round"/><path d="M2 -30v44" stroke="#6B3F1F" stroke-width="4"/><path d="M-28 -22a30 24 0 0160 0z" fill="#C8472B" stroke="#1B1740" stroke-width="3"/><path d="M-2 -22v-3M12 -22l-1-3" stroke="#FFF6E3" stroke-width="3"/><path d="M-38 28q9-8 19 0t19 0t19 0" fill="none" stroke="#2A86C4" stroke-width="4" stroke-linecap="round"/>`,
  home: `<rect x="-26" y="-10" width="52" height="34" class="m-wall"/><path d="M-34 -10L0 -38l34 28z" fill="#6B3FA0" stroke="#1B1740" stroke-width="3"/><rect x="-6" y="6" width="12" height="18" class="m-door"/><rect x="-22" y="-2" width="10" height="9" class="m-win"/><rect x="12" y="-2" width="10" height="9" class="m-win"/><path d="M16 -28v-12h8v18" fill="#fff6e3" stroke="#1B1740" stroke-width="3"/>`,
};

const smooth = (pts) => { const s = pts.map(toSvg); let d = `M${s[0].x} ${s[0].y}`; for (let i = 1; i < s.length - 1; i++) { const mx = (s[i].x + s[i + 1].x) / 2, my = (s[i].y + s[i + 1].y) / 2; d += `Q${s[i].x} ${s[i].y} ${mx} ${my}`; } const l = s[s.length - 1]; return d + `L${l.x} ${l.y}`; };
const shoreFull = [{ x: -10, z: SHORE[0][1] }, ...SHORE.map(([x, z]) => ({ x, z })), { x: 110, z: SHORE[SHORE.length - 1][1] }];
const STARS = [[40, 40], [110, 90], [200, 30], [300, 70], [400, 25], [540, 80], [570, 30], [250, 110], [350, 120], [60, 140]];
const SCENE = scenery(7, { trees: 34, boats: 4, lamps: 0 });
/** Build the SVG. `open(id)` says whether a place is unlocked; `starsAt(id)` is the child's stars there (for the label). */
export function mapSvg({ phase, open, starsAt }) {
  const pins = PLACES.map((p) => {
    const isOpen = open(p.id); const L = pinLayout(p.id, p.short); const label = p.short;
    const aria = `${p.name}. ${p.what}. ${isOpen ? (starsAt(p.id) ? `You have ${starsAt(p.id)} stars here.` : "Open.") : `Locked. Opens at ${p.unlock} stars.`}`;
    return `<a href="#/place/${p.id}" class="pin${isOpen ? "" : " locked"}" aria-label="${esc(aria)}"><circle cx="${L.cx}" cy="${L.cy}" r="${PLATE_R + 8}" class="pin-hit"/><circle cx="${L.cx}" cy="${L.cy}" r="${PLATE_R}" class="pin-plate"/><g transform="translate(${L.cx} ${L.cy - 4}) scale(.76)" class="pin-art">${LAND[p.id]}</g><g class="pin-label"><rect x="${L.label.x}" y="${L.label.y}" width="${L.label.w}" height="${L.label.h}" rx="14" class="lab-bg"/><text x="${L.cx}" y="${L.label.y + 20}" text-anchor="middle">${esc(label)}</text></g>${isOpen ? "" : `<g transform="translate(${L.cx + 28} ${L.cy - 36})"><circle r="13" class="lock-bg"/><path d="M-6 0v-4a6 6 0 0112 0v4M-8 0h16v10h-16z" class="lock-ic"/></g>`}</a>`;
  }).join("");
  const roads = EDGES.map((e) => `<path d="${smooth(edgePoints(e, e.a))}" class="m-road"/>`).join("");
  const trees = SCENE.trees.map((t) => { const s = toSvg(t); return `<circle cx="${s.x}" cy="${s.y}" r="${(7 * t.size).toFixed(1)}"/>`; }).join("");
  const boats = SCENE.boats.map((b) => { const s = toSvg(b); return `<path d="M${s.x - 14} ${s.y}h28l-5 8h-18zM${s.x} ${s.y}v-16l10 14z" fill="#F2B33D" stroke="#1B1740" stroke-width="2"/>`; }).join("");
  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="map phase-${phase}" role="group" aria-label="Illustrated map of Accra, not to scale. Each place is a link.">
<rect width="${MAP_W}" height="${MAP_H}" class="m-sky"/>
<g class="m-stars" aria-hidden="true">${STARS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join("")}</g>
<circle class="m-sun" cx="${phase === "golden" ? 90 : 520}" cy="${phase === "golden" ? 70 : 52}" r="${phase === "night" ? 22 : 30}"/>
<path d="M0 50C80 24 160 40 260 34S470 18 600 44L600 ${toSvg({ x: 110, z: shoreFull.at(-1).z }).y}${smooth([...shoreFull].reverse()).replace(/^M[^QL]*/, "")}L0 ${toSvg({ x: -10, z: shoreFull[0].z }).y}z" class="m-land"/>
<path d="${smooth(shoreFull)}L600 ${MAP_H}L0 ${MAP_H}z" class="m-sea"/>
<path d="M30 850q30-12 60 0t60 0t60 0M330 872q30-12 60 0t60 0t60 0M60 888q30-12 60 0t60 0t60 0" class="m-wave" fill="none" stroke-width="4"/>
<g class="m-roads" aria-hidden="true">${roads}</g>
<g class="m-park" aria-hidden="true">${trees}</g>
<g aria-hidden="true">${boats}</g>
<g class="mv-trotro" aria-hidden="true"><g transform="translate(0 330)"><rect x="-22" y="-10" width="44" height="18" rx="6" fill="#F2B33D" stroke="#1B1740" stroke-width="2"/><rect x="-16" y="-6" width="10" height="7" class="m-win"/><rect x="0" y="-6" width="10" height="7" class="m-win"/><circle cx="-12" cy="9" r="4" fill="#1B1740"/><circle cx="12" cy="9" r="4" fill="#1B1740"/></g></g>
<g class="mv-bird b1" aria-hidden="true"><path d="M0 0q6-8 12 0q6-8 12 0" fill="none" stroke="#1B1740" stroke-width="2.5" stroke-linecap="round" transform="translate(0 100)"/></g>
<g class="mv-bird b2" aria-hidden="true"><path d="M0 0q6-8 12 0q6-8 12 0" fill="none" stroke="#1B1740" stroke-width="2.5" stroke-linecap="round" transform="translate(0 150)"/></g>
${pins}
</svg>`;
}
