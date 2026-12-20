// Day, golden hour and night for the 3D map, from the hour of the day. Pure: colours are [r, g, b] from 0 to 1, no DOM.
import { lerp, clamp, normalize } from "./math.js";
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
// One row per key hour: sky at the top, sky at the horizon, sun colour, sky light (above), ground light (bounce), lamps on (0 to 1), stars (0 to 1).
const KEYS = [
  { h: 0, top: "#0a0a28", hor: "#1b1740", sun: "#6f7fd8", amb: "#3a3f86", gnd: "#1b1740", lamps: 1, stars: 1 },
  { h: 5, top: "#14143a", hor: "#3a2a5a", sun: "#8a86d8", amb: "#454a92", gnd: "#2a2358", lamps: 1, stars: 0.9 },
  { h: 6.5, top: "#5a7fc0", hor: "#f4a266", sun: "#ffb26a", amb: "#8a94b8", gnd: "#7a5a4a", lamps: 0.45, stars: 0.1 },
  { h: 8.5, top: "#4a9be0", hor: "#bfe3ff", sun: "#fff1d0", amb: "#a8c8ee", gnd: "#8a7a5a", lamps: 0, stars: 0 },
  { h: 13, top: "#3f93e6", hor: "#cfeaff", sun: "#fffaf0", amb: "#b4d2f2", gnd: "#8f8160", lamps: 0, stars: 0 },
  { h: 16.5, top: "#4a8fd8", hor: "#f6cf94", sun: "#ffe0a8", amb: "#b8c4dc", gnd: "#8a7050", lamps: 0, stars: 0 },
  { h: 18, top: "#6a6fb8", hor: "#f6934a", sun: "#ff9a4a", amb: "#a898b8", gnd: "#7a4a3a", lamps: 0.35, stars: 0.1 },
  { h: 19.5, top: "#2a2468", hor: "#c8523a", sun: "#c07a8a", amb: "#6a5a98", gnd: "#4a2a3a", lamps: 0.9, stars: 0.6 },
  { h: 21, top: "#0f0f34", hor: "#2a2058", sun: "#6f7fd8", amb: "#3a3f86", gnd: "#1b1740", lamps: 1, stars: 1 },
  { h: 24, top: "#0a0a28", hor: "#1b1740", sun: "#6f7fd8", amb: "#3a3f86", gnd: "#1b1740", lamps: 1, stars: 1 },
].map((k) => ({ h: k.h, top: hex(k.top), hor: hex(k.hor), sun: hex(k.sun), amb: hex(k.amb), gnd: hex(k.gnd), lamps: k.lamps, stars: k.stars }));
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** The light for an hour (0 to 24, fractions allowed): { top, hor, sun, amb, gnd, lamps, stars, sunDir, sunUp, fog } */
export function lightAt(hour) {
  const h = ((hour % 24) + 24) % 24; let i = 1; while (i < KEYS.length - 1 && KEYS[i].h < h) i++;
  const a = KEYS[i - 1], b = KEYS[i], t = clamp((h - a.h) / (b.h - a.h), 0, 1);
  const out = { hour: h, top: mix3(a.top, b.top, t), hor: mix3(a.hor, b.hor, t), sun: mix3(a.sun, b.sun, t), amb: mix3(a.amb, b.amb, t), gnd: mix3(a.gnd, b.gnd, t), lamps: lerp(a.lamps, b.lamps, t), stars: lerp(a.stars, b.stars, t) };
  // The sun rises in the east (+x) at 6, is highest at noon and sets in the west at 18. At night a dim moon takes its place from the west.
  const day = h >= 6 && h <= 18; const ang = day ? ((h - 6) / 12) * Math.PI : ((((h - 18 + 24) % 24) / 12) * Math.PI);
  const el = Math.max(0.12, Math.sin(ang) * 0.95); const az = Math.cos(ang);
  out.sunUp = day; out.sunDir = normalize([day ? az : -az * 0.6, el, 0.45]); out.fog = out.hor; return out;
}
/** Which clock hour the map should show: the child's real time, or a fixed time of day they chose. */
export function hourFor(mapTime, date = new Date()) {
  if (mapTime === "day") return 12; if (mapTime === "golden") return 17.8; if (mapTime === "night") return 22;
  return date.getHours() + date.getMinutes() / 60;
}
export const phaseOfHour = (h) => (h >= 19 || h < 5.5 ? "night" : h >= 17 || h < 7 ? "golden" : "day");
export const toCss = (c) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 1) * 255)).join(",")})`;
