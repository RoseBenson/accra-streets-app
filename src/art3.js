// More pictures drawn in code (SVG strings, no image files): the child's customisable character, the animated vignette at the top of each place,
// and the little progress map that lights up as places are visited. All decorative (aria-hidden) with their own text beside them. Cloth uses generic
// woven strips. Motion is CSS transform and opacity only, and is switched off by reduced motion and Light mode.
import { lookParts } from "./content/look.js";
import { LAND } from "./map.js";
import { PLACES } from "./content/places.js";
import { toSvg, POS, SHORE, MAP_W } from "./world.js";

const INK = "#1B1740";
let clipN = 0;
const BODY = "M16 130c0-28 14-44 34-44s34 16 34 44z";
/** The cloth on the body: the plain strips, or one of the made-up cloths and kits. */
function clothSvg(cloth) {
  const k = cloth.kind ?? "strips"; const id = "lkc" + ++clipN;
  const clip = (inner) => `<clipPath id="${id}"><path d="${BODY}"/></clipPath><path d="${BODY}" fill="${k === "school" ? cloth.a : cloth.main}"/><g clip-path="url(#${id})">${inner}</g><path d="${BODY}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  if (k === "kente") { let q = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) q += `<rect x="${14 + c * 9}" y="${96 + r * 9}" width="9" height="9" fill="${[cloth.a, cloth.b, cloth.c, cloth.a][(r + c) % 4]}"/>`; return clip(q + `<path d="M14 94h72" stroke="${cloth.a}" stroke-width="4"/>`); }
  if (k === "school") return clip(`<path d="M36 86l14 16 14-16z" fill="${cloth.main}"/><rect x="47" y="100" width="6" height="30" fill="${cloth.b}"/><circle cx="68" cy="112" r="5" fill="#F2B33D" stroke="${INK}" stroke-width="1.5"/>`);
  if (k === "kit") return clip([30, 44, 58, 72].map((x) => `<rect x="${x - 3}" y="86" width="6" height="44" fill="${cloth.a}"/>`).join("") + `<path d="M30 86q20 14 40 0" fill="none" stroke="${cloth.b}" stroke-width="7"/><path d="M45 104h12l-6 16" fill="none" stroke="${cloth.b}" stroke-width="4" stroke-linejoin="round"/>`);
  if (k === "captain") return clip(`<path d="M40 86l10 44 10-44z" fill="${cloth.b}"/><rect x="14" y="104" width="72" height="4" fill="${cloth.a}"/>` + [[42, 100], [42, 114], [58, 100], [58, 114]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="${cloth.a}" stroke="${INK}" stroke-width="1"/>`).join(""));
  if (k === "stars") return clip([[28, 104], [44, 96], [60, 112], [72, 100], [36, 122], [54, 124], [76, 124]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 2.2 : 3}" fill="${i % 2 ? cloth.a : cloth.b}"/>`).join(""));
  return `<path d="${BODY}" fill="${cloth.main}" stroke="${INK}" stroke-width="3"/><path d="M16 118h68M20 106h60" stroke="${cloth.a}" stroke-width="5"/><path d="M18 124h64" stroke="${cloth.b}" stroke-width="4"/>`;
}
/** The child's character as a picture, from the editor's choices. */
export function lookSvg(look, size = 120) {
  const { skin, hair, cloth, acc, trail } = lookParts(look); const dark = "#241612"; const st = `stroke="${INK}" stroke-width="3"`;
  const hairBack = hair.id === "puffs" ? `<circle cx="27" cy="31" r="11" fill="${dark}" ${st}/><circle cx="73" cy="31" r="11" fill="${dark}" ${st}/>` : hair.id === "braids" ? [30, 38, 62, 70].map((x) => `<rect x="${x - 4}" y="40" width="8" height="46" rx="4" fill="${dark}" stroke="${INK}" stroke-width="2"/>`).join("") : hair.id === "long" ? `<path d="M25 46c-2-20 9-31 25-31s27 11 25 31l3 44c-3 6-9 7-13 3l-1-30h-28l-1 30c-4 4-10 3-13-3z" fill="${dark}" ${st}/>` : hair.id === "afro" ? `<circle cx="50" cy="38" r="31" fill="${dark}" ${st}/>` : "";
  const cap = "M27 42c0-16 9-24 23-24s23 8 23 24c-6-7-13-9-23-9s-17 2-23 9z";
  const hairTop = {
    long: `<path d="M26 44c0-18 10-27 24-27s24 9 24 27c-5-5-10-9-14-10-6 5-18 5-24 0-4 1-8 5-10 10z" fill="${dark}" ${st}/>`, short: `<path d="${cap}" fill="${dark}" ${st}/>`, puffs: `<path d="M27 42c0-14 9-22 23-22s23 8 23 22c-6-7-13-9-23-9s-17 2-23 9z" fill="${dark}" ${st}/>`, braids: `<path d="${cap}" fill="${dark}" ${st}/>`,
    afro: `<path d="M26 44c0-18 10-27 24-27s24 9 24 27c-7-8-14-10-24-10s-17 2-24 10z" fill="${dark}" ${st}/>`,
    wrap: `<path d="M24 44c0-20 11-30 26-30s26 10 26 30c-7-8-15-10-26-10s-19 2-26 10z" fill="${cloth.a}" ${st}/><path d="M30 30h40M27 37h46" stroke="${cloth.main}" stroke-width="4"/><circle cx="70" cy="20" r="8" fill="${cloth.main}" ${st}/>`,
    cap: `<path d="M26 42c0-17 10-25 24-25s24 8 24 25z" fill="${cloth.b}" ${st}/><path d="M50 40h30" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    captain: `<path d="M25 40c0-14 11-22 25-22s25 8 25 22z" fill="#FFF6E3" ${st}/><rect x="24" y="36" width="52" height="8" rx="3" fill="${INK}"/><path d="M28 44h44" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="26" r="4.5" fill="#F2B33D" stroke="${INK}" stroke-width="1.5"/>`,
    chef: `<circle cx="36" cy="16" r="11" fill="#FFF6E3" ${st}/><circle cx="50" cy="10" r="12" fill="#FFF6E3" ${st}/><circle cx="64" cy="16" r="11" fill="#FFF6E3" ${st}/><rect x="32" y="22" width="36" height="22" rx="3" fill="#FFF6E3" ${st}/><rect x="34" y="20" width="32" height="12" fill="#FFF6E3"/>`,
    driver: `<path d="M26 42c0-17 10-25 24-25s24 8 24 25z" fill="#2A6FA8" ${st}/><path d="M48 41h32" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="27" r="3.5" fill="#F2B33D" stroke="${INK}" stroke-width="1.2"/>`,
    scholar: `<path d="M30 40c0-10 8-16 20-16s20 6 20 16z" fill="${INK}" ${st}/><path d="M14 22l36-12 36 12-36 12z" fill="${INK}" ${st}/><path d="M80 24v18" stroke="#F2B33D" stroke-width="3"/><circle cx="80" cy="44" r="3.5" fill="#F2B33D"/>`,
  }[hair.id];
  const extra = acc.id === "glasses" ? `<circle cx="42" cy="52" r="7" fill="none" stroke="${INK}" stroke-width="2.5"/><circle cx="58" cy="52" r="7" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M49 52h2" stroke="${INK}" stroke-width="2.5"/>`
    : acc.id === "beads" ? [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${34 + i * 5.4}" cy="${76 + Math.sin((i / 6) * Math.PI) * 5}" r="3" fill="${i % 2 ? "#F2B33D" : "#C8472B"}" stroke="${INK}" stroke-width="1"/>`).join("")
    : acc.id === "bag" ? `<path d="M30 80l-6 30M70 80l6 30" stroke="${INK}" stroke-width="3"/><rect x="62" y="96" width="20" height="22" rx="4" fill="#C8472B" stroke="${INK}" stroke-width="2.5"/>`
    : acc.id === "ball" ? `<circle cx="80" cy="110" r="13" fill="#FFF6E3" stroke="${INK}" stroke-width="2.5"/><path d="M80 104l6 4-2 7h-8l-2-7z" fill="${INK}"/>`
    : acc.id === "adinkra" ? `<path d="M36 88q14 14 28 0" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="100" r="9" fill="#F2B33D" stroke="${INK}" stroke-width="2.5"/><path d="M50 93v14M43 100h14M45 95l10 10M55 95l-10 10" stroke="${INK}" stroke-width="1.8"/>`
    : acc.id === "medal" ? `<path d="M42 86l8 14 8-14" fill="#C8472B" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="108" r="9" fill="#F2B33D" stroke="${INK}" stroke-width="2.5"/><path d="M50 102l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z" fill="#C8472B"/>`
    : acc.id === "drum" ? `<path d="M12 100h24l-2 20H14z" fill="#8A5A33" stroke="${INK}" stroke-width="2.5"/><ellipse cx="24" cy="100" rx="12" ry="4" fill="#FFF6E3" stroke="${INK}" stroke-width="2.5"/><path d="M16 104l16 14M32 104L16 118" stroke="${INK}" stroke-width="1.5"/>` : "";
  const trailArt = trail.id === "dust" ? `<g fill="#E8C77A" opacity=".85"><circle cx="8" cy="124" r="5"/><circle cx="16" cy="118" r="3.5"/><circle cx="92" cy="124" r="5"/><circle cx="85" cy="119" r="3"/></g>`
    : trail.id === "sparkle" ? `<g fill="#F2B33D"><path d="M8 112l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M92 104l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/></g>`
    : trail.id === "adinkra" ? `<g fill="none" stroke="#F2B33D" stroke-width="2.2"><path d="M8 116l5 5-5 5-5-5z"/><path d="M8 117v8M4 121h8"/><path d="M92 106l5 5-5 5-5-5z"/></g>` : "";
  return `<svg viewBox="0 0 100 130" width="${size}" height="${size * 1.3}" class="figure lookfig" aria-hidden="true" focusable="false">${trailArt}${clothSvg(cloth)}${hairBack}<rect x="42" y="68" width="16" height="16" rx="6" fill="${skin}"/><circle cx="50" cy="52" r="24" fill="${skin}" stroke="${INK}" stroke-width="3"/>${hairTop}<circle cx="42" cy="54" r="2.8" fill="${INK}"/><circle cx="58" cy="54" r="2.8" fill="${INK}"/><path d="M42 64q8 7 16 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>${extra}</svg>`;
}
const SPECIAL = {
  chop: `<g class="vg-steam"><path d="M60 80c-8-10 8-14 0-26M80 80c-8-10 8-14 0-26" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g>`,
  home: `<g class="vg-steam"><path d="M70 82c-8-10 8-14 0-26" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g>`,
  school: `<g transform="translate(70 70)"><circle r="16" fill="#FFF6E3" stroke="${INK}" stroke-width="3"/><path d="M0 0V-11" class="vg-tick" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M0 0l7 3" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`,
  harbour: `<g class="vg-waves"><path d="M0 142q20-10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/></g>`,
  beach: `<g class="vg-waves"><path d="M0 142q20-10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/></g>`,
  pitch: `<circle class="vg-ball" cx="76" cy="112" r="9" fill="#FFF6E3" stroke="${INK}" stroke-width="3"/>`,
  story: `<g class="vg-fly"><circle cx="40" cy="92" r="3.5" fill="#F2B33D"/><circle cx="96" cy="76" r="3" fill="#F2B33D"/><circle cx="64" cy="58" r="2.5" fill="#F2B33D"/></g>`,
  arts: `<g class="vg-sway"><path d="M62 42v30M72 42v34M82 42v28" stroke="#F2B33D" stroke-width="7"/></g>`,
  mall: `<g class="vg-sway"><path d="M60 50h22l-5 6 5 6H60z" fill="#F2B33D" stroke="${INK}" stroke-width="2.5"/></g>`,
  momo: `<circle class="vg-blink" cx="70" cy="78" r="6" fill="#F2B33D"/>`,
  makola: `<g class="vg-sway"><path d="M52 40l-4 16M66 40v18M80 40l4 16" stroke="#FFF6E3" stroke-width="4"/></g>`,
  trotro: `<g class="vg-drive"><rect x="-30" y="118" width="40" height="18" rx="6" fill="#F2B33D" stroke="${INK}" stroke-width="2.5"/><circle cx="-20" cy="137" r="4" fill="${INK}"/><circle cx="0" cy="137" r="4" fill="${INK}"/></g>`,
};
/** The animated banner at the top of a place: sky, drifting clouds, the landmark and one small moving detail. 400 by 160. */
export function sceneSvg(id) {
  const pl = PLACES.find((p) => p.id === id); const c = pl?.colour ?? "#F2B33D";
  return `<svg viewBox="0 0 400 160" class="vignette" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><linearGradient id="vg-sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc3f4"/><stop offset="1" stop-color="#fbe3b1"/></linearGradient></defs>
<rect width="400" height="160" fill="url(#vg-sky-${id})"/><circle cx="340" cy="36" r="20" fill="#F2B33D" stroke="${INK}" stroke-width="3"/>
<g class="vg-cloud c1"><ellipse cx="60" cy="38" rx="30" ry="11" fill="#fff"/><ellipse cx="82" cy="32" rx="20" ry="10" fill="#fff"/></g><g class="vg-cloud c2"><ellipse cx="220" cy="24" rx="26" ry="9" fill="#fff"/><ellipse cx="240" cy="19" rx="16" ry="8" fill="#fff"/></g>
<path d="M0 118q60-14 120-4t140-2 140 6v42H0z" fill="#8FC258" stroke="${INK}" stroke-width="3"/><path d="M0 140h400v20H0z" fill="${c}" opacity=".35"/>
<g transform="translate(250 88) scale(1.35)">${LAND[id] ?? ""}</g><g transform="translate(180 0)">${SPECIAL[id] ?? ""}</g></svg>`;
}
/** A little map where visited places light up: lit = places with stars, open = places the child can go. */
export function progressSvg(lit, open) {
  const dots = PLACES.map((p) => { const s = toSvg(POS[p.id]); const on = lit.has(p.id), op = open.has(p.id); return `<g transform="translate(${s.x} ${s.y})">${on ? `<circle r="34" fill="#F2B33D" opacity=".35" class="pg-glow"/>` : ""}<circle r="20" fill="${on ? "#F2B33D" : op ? "#FFF6E3" : "#D9D4C7"}" stroke="${INK}" stroke-width="4"/>${on ? `<path d="M-8 0l6 6 11-12" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : op ? "" : `<path d="M-6 -2v-3a6 6 0 0112 0v3M-8 -2h16v10h-16z" fill="none" stroke="${INK}" stroke-width="3"/>`}</g>`; }).join("");
  return `<svg viewBox="0 0 ${MAP_W} 900" class="progmap" aria-hidden="true" focusable="false"><rect width="${MAP_W}" height="900" rx="40" fill="#fdebc4"/><path d="M0 760q150-30 300 0t300-10V900H0z" fill="#2A86C4" opacity=".55"/><path d="${SHORE.map(([x, z], i) => `${i ? "L" : "M"}${toSvg({ x, z }).x} ${toSvg({ x, z }).y}`).join("")}" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>${dots}</svg>`;
}
