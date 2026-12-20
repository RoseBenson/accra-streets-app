// The world model, with NO DOM. A stylised ground plane from 0 to 100 on both axes (x runs west to east, z runs north to south, so the sea
// lies along the south edge, where z is large). It loosely echoes Accra: Jamestown on the south-west coast, Makola near the middle, the
// trotro station north-west of centre, the mall to the north-east, the Arts Centre near the coast east of Makola. It is an illustration, NOT
// a survey: nothing here is to scale or a claim of accuracy. The SVG map draws from it today, and a 3D map can render the same data.
import { rng } from "./rng.js";

export const PLANE = { min: 0, max: 100 };
/** Where each place stands on the plane. */
export const POS = {
  school: { x: 50, z: 10 }, trotro: { x: 18, z: 20 }, mall: { x: 82, z: 14 }, home: { x: 12, z: 42 }, makola: { x: 44, z: 36 }, pitch: { x: 84, z: 36 },
  chop: { x: 22, z: 60 }, story: { x: 56, z: 52 }, momo: { x: 43, z: 68 }, arts: { x: 82, z: 68 }, harbour: { x: 16, z: 84 }, beach: { x: 88, z: 84 },
};
/** Road junctions (not places). */
export const JUNCTIONS = { "j-north": { x: 50, z: 24 }, "j-west": { x: 24, z: 40 }, "j-east": { x: 66, z: 40 }, "j-centre": { x: 50, z: 58 }, "j-south": { x: 60, z: 74 } };
export const NODES = { ...Object.fromEntries(Object.entries(POS).map(([id, p]) => [id, { ...p, kind: "place" }])), ...Object.fromEntries(Object.entries(JUNCTIONS).map(([id, p]) => [id, { ...p, kind: "junction" }])) };
/** Roads: each edge joins two nodes and may bend through waypoints. Roads can be walked both ways. */
export const EDGES = [
  { a: "school", b: "j-north", via: [] }, { a: "trotro", b: "j-north", via: [[32, 22]] }, { a: "mall", b: "j-north", via: [[66, 18]] }, { a: "j-north", b: "makola", via: [] },
  { a: "trotro", b: "j-west", via: [[20, 30]] }, { a: "home", b: "j-west", via: [] }, { a: "chop", b: "j-west", via: [[24, 50]] }, { a: "makola", b: "j-west", via: [] },
  { a: "makola", b: "j-east", via: [] }, { a: "pitch", b: "j-east", via: [] }, { a: "mall", b: "j-east", via: [[76, 28]] }, { a: "story", b: "j-east", via: [[62, 46]] },
  { a: "makola", b: "j-centre", via: [[46, 48]] }, { a: "story", b: "j-centre", via: [] }, { a: "chop", b: "j-centre", via: [[38, 60]] }, { a: "momo", b: "j-centre", via: [] },
  { a: "momo", b: "j-south", via: [] }, { a: "arts", b: "j-south", via: [] }, { a: "story", b: "arts", via: [[70, 60]] }, { a: "beach", b: "arts", via: [[82, 76]] }, { a: "harbour", b: "momo", via: [[28, 78]] },
];
/** The shoreline from west to east: the sea is below (greater z than) this line. */
export const SHORE = [[0, 88], [14, 90], [26, 85], [40, 89], [56, 87], [70, 91], [86, 90], [100, 92]];

export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const pt = (a) => (Array.isArray(a) ? { x: a[0], z: a[1] } : { x: a.x, z: a.z });
/** Length of a line through points (array of {x,z}). */
export const routeLength = (points) => points.reduce((s, p, i) => (i ? s + dist(points[i - 1], p) : 0), 0);
/** The points of one road from node `a` to node `b`, with its bends (in the right order whichever way you walk it). */
export function edgePoints(e, from) {
  const mid = e.via.map(pt); const A = pt(NODES[e.a]), B = pt(NODES[e.b]);
  return from === e.b ? [B, ...[...mid].reverse(), A] : [A, ...mid, B];
}
const ADJ = (() => { const m = {}; for (const id of Object.keys(NODES)) m[id] = []; for (const e of EDGES) { const pts = edgePoints(e, e.a); const len = routeLength(pts); m[e.a].push({ to: e.b, e, len }); m[e.b].push({ to: e.a, e, len }); } return m; })();

/** The shortest walk between two nodes (place ids or junction ids) along the roads: { ids, points, length }, or null if there is none. */
export function shortestPath(from, to) {
  if (!NODES[from] || !NODES[to]) return null;
  const best = Object.fromEntries(Object.keys(NODES).map((k) => [k, Infinity])); const prev = {}; const done = new Set(); best[from] = 0;
  while (true) {
    let u = null; for (const k of Object.keys(best)) if (!done.has(k) && best[k] < Infinity && (u === null || best[k] < best[u])) u = k;
    if (u === null || u === to) break; done.add(u);
    for (const n of ADJ[u]) if (best[u] + n.len < best[n.to]) { best[n.to] = best[u] + n.len; prev[n.to] = { from: u, e: n.e }; }
  }
  if (best[to] === Infinity) return null;
  const ids = [to]; const legs = []; for (let c = to; c !== from; c = prev[c].from) { ids.unshift(prev[c].from); legs.unshift({ e: prev[c].e, from: prev[c].from }); }
  const points = []; for (const l of legs) { const ps = edgePoints(l.e, l.from); points.push(...(points.length ? ps.slice(1) : ps)); }
  if (!points.length) points.push(pt(NODES[from]));
  return { ids, points, length: routeLength(points) };
}
/** The place (not junction) closest to a point on the plane: { id, dist }. */
export function nearestPlace(x, z) {
  let best = null; for (const [id, p] of Object.entries(POS)) { const d = Math.hypot(p.x - x, p.z - z); if (!best || d < best.dist || (d === best.dist && id < best.id)) best = { id, dist: d }; } return best;
}
/** The shoreline's z at a given x (straight lines between the shoreline points). */
export function shoreZ(x) {
  const c = Math.min(100, Math.max(0, x)); for (let i = 1; i < SHORE.length; i++) { const [x0, z0] = SHORE[i - 1], [x1, z1] = SHORE[i]; if (c <= x1) return z0 + ((z1 - z0) * (c - x0)) / (x1 - x0 || 1); } return SHORE[SHORE.length - 1][1];
}
export const isLand = (x, z) => x >= 0 && x <= 100 && z >= 0 && z < shoreZ(x);
/** How far a point is from the nearest road line (plane units). */
export function distToRoads(x, z) {
  let best = Infinity; for (const e of EDGES) { const ps = edgePoints(e, e.a); for (let i = 1; i < ps.length; i++) { const a = ps[i - 1], b = ps[i]; const dx = b.x - a.x, dz = b.z - a.z; const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(x - (a.x + t * dx), z - (a.z + t * dz))); } }
  return best;
}
/** Seeded scenery anchors: trees on land away from roads and places, stalls beside Makola and the Arts Centre, boats at sea, lamp posts along the roads. */
export function scenery(seed, { trees = 40, boats = 7, lamps = 24 } = {}) {
  const r = rng(Number(seed) * 7919 + 13); const away = (x, z, d) => Object.values(POS).every((p) => Math.hypot(p.x - x, p.z - z) > d);
  const out = { trees: [], stalls: [], boats: [], lamps: [] };
  for (let tries = 0; out.trees.length < trees && tries < 4000; tries++) { const x = r.int(3, 97) + r.next(), z = r.int(3, 84) + r.next(); if (isLand(x, z) && z < shoreZ(x) - 3 && away(x, z, 9) && distToRoads(x, z) > 4) out.trees.push({ x: +x.toFixed(2), z: +z.toFixed(2), size: +(0.8 + r.next() * 0.6).toFixed(2) }); }
  for (const id of ["makola", "arts", "beach", "mall"]) for (let k = 0; k < 3; k++) { const a = r.next() * Math.PI * 2, d = 7 + r.next() * 3; const x = POS[id].x + Math.cos(a) * d, z = POS[id].z + Math.sin(a) * d; if (isLand(x, z) && z < shoreZ(x) - 1) out.stalls.push({ x: +x.toFixed(2), z: +z.toFixed(2), near: id }); }
  for (let tries = 0; out.boats.length < boats && tries < 400; tries++) { const x = r.int(4, 96) + r.next(), z = r.int(90, 99) + r.next(); if (z > shoreZ(x) + 2 && z <= 100) out.boats.push({ x: +x.toFixed(2), z: +z.toFixed(2), heading: +(r.next() * Math.PI * 2).toFixed(2) }); }
  const spots = []; for (const e of EDGES) { const ps = edgePoints(e, e.a); const len = routeLength(ps); for (let s = 6; s < len - 3; s += 12) { let acc = 0; for (let i = 1; i < ps.length; i++) { const seg = dist(ps[i - 1], ps[i]); if (acc + seg >= s) { const t = (s - acc) / seg; spots.push({ x: ps[i - 1].x + (ps[i].x - ps[i - 1].x) * t + 1.6, z: ps[i - 1].z + (ps[i].z - ps[i - 1].z) * t + 1.6 }); break; } acc += seg; } } }
  for (const s of r.sample(spots, Math.min(lamps, spots.length))) out.lamps.push({ x: +s.x.toFixed(2), z: +s.z.toFixed(2) });
  return out;
}

// ---- how the SVG map draws this plane (600 by 900, an illustration not to scale) -----------------------------------------------------
export const MAP_W = 600, MAP_H = 900;
export const toSvg = (p) => ({ x: +(40 + p.x * 5.2).toFixed(1), y: +(80 + p.z * 8.2).toFixed(1) });
export const PLATE_R = 44;
/** The plate (circle) and label (rectangle) a place occupies on the SVG map, so overlaps can be tested without a browser. */
export function pinLayout(id, label) {
  const c = toSvg(POS[id]); const w = Math.round(label.length * 11.5 + 28);
  return { id, cx: c.x, cy: c.y, r: PLATE_R, label: { x: c.x - w / 2, y: c.y + PLATE_R + 6, w, h: 28 } };
}
const rectHitsRect = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const rectHitsCircle = (r, c) => { const nx = Math.max(r.x, Math.min(c.cx, r.x + r.w)), ny = Math.max(r.y, Math.min(c.cy, r.y + r.h)); return Math.hypot(nx - c.cx, ny - c.cy) < c.r; };
/** True when two pins (plates and labels) would overlap on the SVG map. */
export function pinsOverlap(a, b) {
  return Math.hypot(a.cx - b.cx, a.cy - b.cy) < a.r + b.r + 6 || rectHitsRect(a.label, b.label) || rectHitsCircle(a.label, b) || rectHitsCircle(b.label, a);
}
/** An SVG path (string) for a polyline of plane points. */
export const svgPath = (points) => points.map((p, i) => { const s = toSvg(p); return `${i ? "L" : "M"}${s.x} ${s.y}`; }).join("");
