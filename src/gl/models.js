// The things that move on the 3D map (trotros, people, birds, boats, the child's character) and the routes they follow. Pure: it builds typed arrays
// and plain route lists, so tests can check them. The scene draws each model many times with a different position.
import { MeshBuilder, hex } from "./mesh.js";
import { K, minibus, person, bird, boat, character, marker } from "./props.js";
import { EDGES, edgePoints, shortestPath, NODES } from "../world.js";
import { smoothLine } from "./path.js";
import { rng } from "../rng.js";

const build = (fn) => { const m = new MeshBuilder(); fn(m); return m.finish(); };
export const TROTRO_COLOURS = [K.amber, K.clay, K.green];
export const PERSON_STYLES = [{ cloth: K.clay, skin: hex("#7a4a2c"), wrap: K.amber }, { cloth: K.blue, skin: hex("#5c3a21"), hair: K.ink }, { cloth: K.purple, skin: hex("#8a5a3c"), wrap: K.cream }, { cloth: K.green, skin: hex("#6b4226"), hair: K.ink }];
export const BOAT_COLOURS = [K.amber, K.clay, K.blue, K.green];
export function buildModels(look) {
  return { trotro: TROTRO_COLOURS.map((c) => build((m) => minibus(m, c))), person: PERSON_STYLES.map((s) => build((m) => person(m, s))), bird: build(bird), boat: BOAT_COLOURS.map((c) => build((m) => boat(m, c))), marker: build(marker), character: buildCharacter(look) };
}
export const buildCharacter = (look) => build((m) => character(m, look));
const offsetLine = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; return { x: p.x + (-dz / l) * d, z: p.z + (dx / l) * d }; });
/** The three trotro lines: each drives between two places along the roads, waiting at the ends. */
export function trotroRoutes() {
  return [["trotro", "makola"], ["mall", "trotro"], ["makola", "arts"]].map(([a, b], i) => ({ pts: offsetLine(smoothLine(shortestPath(a, b).points, 2), 0.7), colour: i, phase: i * 11 }));
}
/** A few people strolling beside the roads, chosen with a seed. */
export function walkerRoutes(seed = 3, n = 9) {
  const r = rng(seed); const long = EDGES.filter((e) => edgePoints(e, e.a).length >= 2); const out = [];
  for (let i = 0; i < n; i++) { const e = r.pick(long); out.push({ pts: offsetLine(smoothLine(edgePoints(e, e.a), 1), (r.next() < 0.5 ? -1 : 1) * 2.1), style: i % PERSON_STYLES.length, phase: r.next() * 60, speed: 1.3 + r.next() * 0.6 }); }
  return out;
}
export const birdPaths = (seed = 5, n = 4) => { const r = rng(seed); return Array.from({ length: n }, () => ({ cx: 20 + r.next() * 60, cz: 15 + r.next() * 55, rad: 12 + r.next() * 22, h: 22 + r.next() * 10, speed: 0.12 + r.next() * 0.1, phase: r.next() * 6.28 })); };
export { NODES };
