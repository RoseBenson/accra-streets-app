// Builds the whole static town of the 3D map from the world model (world.js): ground, beach, roads, place pads, every landmark, trees, houses and
// lamp posts, plus soft shadows, night glow and the sea. Pure: it returns typed arrays and a few lists, no GL and no DOM, so tests can check it.
import { POS, EDGES, edgePoints, SHORE, shoreZ, isLand, distToRoads, scenery, NODES } from "../world.js";
import { rng } from "../rng.js";
import { MeshBuilder, hex } from "./mesh.js";
import { K, neem, palm, lampPost, house, umbrella } from "./props.js";
import { BUILD } from "./places3d.js";
import { smoothLine, pointAt, cumulative } from "./path.js";
import { circle, box } from "./walk.js";

const GRASS = ["#9ccb62", "#8fc258", "#a8d06c", "#c9c46a", "#86b955"].map(hex); const SAND = hex("#ecd08a"), WET = hex("#bf9f68"), ASPHALT = hex("#5b5470"), KERB = hex("#b5a690");
export const PAD = { harbour: "#d9c28c", beach: null, pitch: null, home: "#e9d8b4", story: "#c9a56a", school: "#e0cfa8" };
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = ((h ^ (h >> 13)) * 1274126177) >>> 0; return (h ^ (h >> 16)) >>> 0; };
export const PICK = { y: 3.5, r: 7.5 };

function ground(m) {
  const xs = [-160, -70, -25, -8]; for (let x = -4; x <= 104; x += 5) xs.push(x); xs.push(108, 125, 170, 260); const N = 10;
  const rowZ = (x, k) => { const s = shoreZ(x); if (k === 0) return -170; if (k <= N + 1) return -6 + ((s - 6 + 6) / N) * (k - 1); return k === N + 2 ? s - 1 : s + 3.5; }; // k: 0 far north, 1..N+1 land rows to shore-6, N+2 sand end, N+3 under water
  const rowY = (k) => (k >= N + 3 ? -0.9 : 0); const kmax = N + 3;
  for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < kmax; k++) {
    const x0 = xs[i], x1 = xs[i + 1], A = [x0, rowY(k), rowZ(x0, k)], B = [x1, rowY(k), rowZ(x1, k)], C = [x1, rowY(k + 1), rowZ(x1, k + 1)], D = [x0, rowY(k + 1), rowZ(x0, k + 1)];
    const col = k < N + 1 ? GRASS[hash(i, k) % GRASS.length] : k === N + 1 ? SAND : WET; m.quad(D, C, B, A, col);
  }
}
function roads(m) {
  const asphalt = ASPHALT; const dash = [236, 226, 196];
  for (const e of EDGES) {
    const pts = smoothLine(edgePoints(e, e.a), 2); m.ribbon(pts, 3.3, 0.09, KERB); m.ribbon(pts, 2.6, 0.11, asphalt);
    const cum = cumulative(pts), len = cum.at(-1); for (let s = 1.5; s < len - 1.5; s += 3.4) { const a = pointAt(pts, s, cum), b = pointAt(pts, s + 1.5, cum); m.ribbon([a, b], 0.22, 0.13, dash); }
  }
  for (const [id, n] of Object.entries(NODES)) if (n.kind === "junction") m.push().translate(n.x, 0, n.z).disc(1.9, 0.115, 10, asphalt).pop();
}
/** All the geometry of the town. `seed` only changes the scenery (which trees go where). */
export function buildCity(seed = 7) {
  const main = new MeshBuilder(), shad = new MeshBuilder(), glow = new MeshBuilder(), sea = new MeshBuilder(); const out = { places: {}, steam: [], glows: [], lamps: [], solids: [] }; // solids: what a walker at eye level cannot walk through (see walk.js)
  ground(main); roads(main);
  const SH = [20, 15, 30], GL = [255, 200, 110];
  const shadow = (x, z, rx, rz, a = 0.3) => shad.push().translate(x, 0.2, z).blob(rx, rz, 0, SH, Math.round(a * 255), 10).pop();
  for (const [id, p] of Object.entries(POS)) {
    if (PAD[id] !== null) main.push().translate(p.x, 0, p.z).disc(8.6, 0.13, 14, hex(PAD[id] ?? "#dccfae")).pop();
    main.push().translate(p.x, 0, p.z); const c = { shadow: (rx, rz, ox = 0, oz = 0, a = 0.3) => shadow(p.x + ox, p.z + oz, rx, rz, a), steam: (x, y, z) => out.steam.push({ x: p.x + x, y, z: p.z + z }), glow: (x, y, z) => out.glows.push({ x: p.x + x, y, z: p.z + z }) };
    const h = BUILD[id](main, c); main.pop(); out.places[id] = { x: p.x, z: p.z, h };
  }
  const sc = scenery(seed, { trees: 52, boats: 5, lamps: 26 }); const r = rng(Number(seed) * 31 + 5); out.boats = sc.boats;
  for (const t of sc.trees) { out.solids.push(circle(t.x, t.z, 0.6)); main.push().translate(t.x, 0, t.z).rotY(r.next() * 6.28); if (t.z > 58 && r.next() < 0.6) palm(main, 5.5 + t.size * 2, (r.next() - 0.5) * 0.7); else neem(main, t.size * 0.95); main.pop(); shadow(t.x + 0.6, t.z + 0.6, 2.6 * t.size, 2.2 * t.size, 0.28); }
  for (const s of sc.stalls) { const ry = r.next() * 6.28; out.solids.push(box(s.x, s.z, 1.2, 0.8, ry)); main.push().translate(s.x, 0, s.z).rotY(ry).box(2.2, 0.9, 1.4, K.wood2).pop(); umbrella(main, s.x, s.z, 2.6, 2, [[K.clay, K.cream], [K.green, K.amber], [K.blue, K.cream]][hash(s.x * 10, s.z * 10) % 3]); shadow(s.x, s.z, 2.4, 2, 0.2); }
  const away = (x, z, d) => Object.values(POS).every((q) => Math.hypot(q.x - x, q.z - z) > d); const WALL = ["#f5e6c8", "#f1c9a0", "#e9d0a6", "#d9e6d2", "#f3d3c4"].map(hex), ROOF = [K.clay, K.blue, K.purple, K.green, K.amber];
  let houses = 0; for (let tries = 0; houses < 26 && tries < 2500; tries++) { const x = 4 + r.next() * 92, z = 4 + r.next() * 78; if (!isLand(x, z) || z > shoreZ(x) - 7 || !away(x, z, 13) || distToRoads(x, z) < 5.5 || sc.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 4)) continue;
    const ry = Math.floor(r.next() * 4) * 1.5708 + (r.next() - 0.5) * 0.3, hw = 3.4 + r.next() * 2, hd = 3 + r.next() * 1.6; out.solids.push(box(x, z, hw / 2 + 0.4, hd / 2 + 0.4, ry)); main.push().translate(x, 0, z).rotY(ry); house(main, hw, hd, WALL[houses % WALL.length], ROOF[(houses * 3) % ROOF.length]); main.pop(); shadow(x + 0.5, z + 0.5, 4, 3.4, 0.25); houses++; }
  out.houses = houses;
  for (const l of sc.lamps) { out.solids.push(circle(l.x, l.z, 0.25)); main.push().translate(l.x, 0, l.z); lampPost(main); main.pop(); out.lamps.push({ x: l.x, z: l.z }); glow.push().translate(l.x, 0.16, l.z).blob(3.4, 3.4, 0, GL, 110, 10).pop(); }
  for (const g of out.glows) glow.push().translate(g.x, 0.17, g.z).blob(4, 4, 0, GL, 60, 8).pop();
  // the sea: a grid whose heights the vertex shader moves, lighter near the shore
  const sx = []; for (let x = -240; x < -30; x += 70) sx.push(x); for (let x = -30; x <= 130; x += 4) sx.push(x); for (let x = 170; x <= 330; x += 70) sx.push(x);
  const sz = []; for (let z = 80; z < 134; z += 3) sz.push(z); for (let z = 134; z <= 340; z += 26) sz.push(z); const SEA_Y = -0.2;
  const tone = (x, z) => { const d = Math.max(0, Math.min(1, (z - shoreZ(x)) / 40)); return [Math.round(70 - 36 * d), Math.round(180 - 78 * d), Math.round(196 - 28 * d)]; };
  for (let i = 0; i < sx.length - 1; i++) for (let j = 0; j < sz.length - 1; j++) { const x0 = sx[i], x1 = sx[i + 1], z0 = sz[j], z1 = sz[j + 1]; if (z1 < shoreZ(x0) - 2 && z1 < shoreZ(x1) - 2) continue;
    sea.triC([x0, SEA_Y, z1], [x1, SEA_Y, z1], [x1, SEA_Y, z0], [tone(x0, z1), tone(x1, z1), tone(x1, z0)]).triC([x0, SEA_Y, z1], [x1, SEA_Y, z0], [x0, SEA_Y, z0], [tone(x0, z1), tone(x1, z0), tone(x0, z0)]); }
  for (let x = -20; x < 120; x += 4) { const a = { x, z: shoreZ(x) + 1.3 }, b = { x: x + 3, z: shoreZ(x + 3) + 1.3 }; sea.ribbon([a, b], 0.9, SEA_Y + 0.05, [244, 250, 255]); }
  const fin = (b) => b.finish();
  return { main: fin(main), shadow: fin(shad), glow: fin(glow), sea: fin(sea), ...out, stats: { vertices: main.vertexCount + shad.vertexCount + glow.vertexCount + sea.vertexCount } };
}
export const placeSpheres = (city) => Object.entries(city.places).map(([id, p]) => ({ id, c: [p.x, PICK.y, p.z], r: PICK.r }));
export { SHORE };
