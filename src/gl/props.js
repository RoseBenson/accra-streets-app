// Procedural props for the 3D map: buildings for every place, trees, lamps, vehicles, people, boats and the child's character.
// Everything is built from boxes, cylinders, cones and spheres by mesh.js. The look is cheerful and low-poly. Cloth uses generic woven strips,
// except the clearly labelled round-four kente-style cloth and adinkra-style items (made-up cartoon versions, flagged for review). Each building faces south (+z), towards the camera's usual side. No DOM, no GL.
import { hex, shade } from "./mesh.js";
import { lookParts } from "../content/look.js";

export const K = { ink: hex("#1b1740"), amber: hex("#f2b33d"), clay: hex("#c8472b"), green: hex("#1e8b4c"), leaf: hex("#3fa76a"), leaf2: hex("#2f8f58"), cream: hex("#fff6e3"), sand: hex("#e8c77a"), wood: hex("#6b3f1f"), wood2: hex("#8a5a33"), stone: hex("#9b94a8"), purple: hex("#6b3fa0"), blue: hex("#2a6fa8"), white: hex("#f4f0e6"), dark: hex("#3a3550"), tomato: hex("#d83a2a"), onion: hex("#a0489a"), orange: hex("#f08a24"), yellow: hex("#f6d65a"), teal: hex("#2a9aa0") };
export const glass = [150, 195, 228, 255]; export const lampCol = [255, 224, 150, 255]; const lamp = lampCol;
export const STRIPES = [K.clay, K.cream, K.amber, K.green, K.ink];

/** A strip-woven cloth hanging flat on the front (x by y), made of vertical stripes of generic colours. */
export function weave(m, w, h, cols = STRIPES, sway = 0.6) { m.push().sway(sway); const n = cols.length * 2; for (let i = 0; i < n; i++) { const x0 = -w / 2 + (w / n) * i, x1 = x0 + w / n; m.quad2([x0, 0, 0], [x1, 0, 0], [x1, h, 0], [x0, h, 0], cols[i % cols.length]); } m.pop(); }
export const post = (m, x, z, h, c = K.wood) => m.push().translate(x, 0, z).cyl(0.18, 0.18, h, 5, c).pop();
/** A market-style umbrella: a pole and a striped cone. */
export function umbrella(m, x, z, h, r, cols) { m.push().translate(x, 0, z).cyl(0.08, 0.08, h, 4, K.wood).translate(0, h, 0).cone(r, r * 0.4, 8, cols).pop(); }
export function minibus(m, col) {
  m.push(); m.translate(0, 0.45, 0).box(4.8, 1.25, 2, col).translate(0, 1.25, 0).box(3.9, 0.95, 1.9, col, shade(col, 1.1));
  for (const s of [-1, 1]) { m.push().translate(0.2, 1.5, s * 0.97).box(3.3, 0.55, 0.06, glass).pop(); m.push().translate(0, 0, s * 1.01).box(4.8, 0.22, 0.04, K.clay).pop(); }
  m.push().translate(2.45, 0.3, 0).box(0.06, 0.55, 1.4, glass).pop(); m.pop();
  for (const x of [-1.6, 1.6]) for (const s of [-1, 1]) m.push().translate(x, 0.45, s * 0.95).rotX(Math.PI / 2).translate(0, -0.15, 0).cyl(0.45, 0.45, 0.3, 8, K.ink).pop();
}
export function person(m, { cloth = K.clay, skin = hex("#7a4a2c"), hair = K.ink, wrap = null, s = 1 } = {}) {
  m.push().scale(s); for (const x of [-0.17, 0.17]) m.push().translate(x, 0, 0).box(0.26, 0.75, 0.3, K.dark).pop();
  m.push().translate(0, 0.72, 0).box(0.74, 0.95, 0.46, cloth).pop(); m.push().translate(0, 1.4, 0).sphere(0.3, 6, 4, skin).pop();
  m.push().translate(0, 1.58, 0).scale(1, 0.62, 1).sphere(0.33, 6, 3, wrap ?? hair).pop(); for (const x of [-0.46, 0.46]) m.push().translate(x, 0.78, 0).box(0.14, 0.7, 0.2, skin).pop(); m.pop();
}
/** The child's character, from the options chosen in the editor. About 1.8 units tall (hats add a little). Every cloth, hat and extra in content/look.js has its own shape here. */
export function character(m, look) {
  const { skin: sk, hair, cloth, acc } = lookParts(look); const skin = hex(sk), c = { main: hex(cloth.main), a: hex(cloth.a), b: hex(cloth.b), c: hex(cloth.c ?? cloth.main) }, dark = hex("#241612"), kind = cloth.kind ?? "strips";
  const legs = kind === "school" ? c.b : kind === "kit" ? c.a : kind === "captain" ? c.b : K.ink;
  for (const x of [-0.18, 0.18]) m.push().translate(x, 0, 0).box(0.28, 0.72, 0.32, legs).pop();
  if (kind === "kit") for (const x of [-0.18, 0.18]) m.push().translate(x, 0, 0).box(0.3, 0.3, 0.34, c.main).pop();
  const body = kind === "school" ? c.a : c.main;
  m.push().translate(0, 0.7, 0).box(0.8, 1, 0.5, body);
  if (kind === "strips") { m.push().translate(0, 0.62, 0.255).box(0.8, 0.13, 0.02, c.a).pop(); m.push().translate(0, 0.38, 0.255).box(0.8, 0.13, 0.02, c.b).pop(); }
  else if (kind === "kente") for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) for (const z of [0.255, -0.255]) m.push().translate(-0.3 + q * 0.2, 0.1 + r * 0.22, z).box(0.18, 0.2, 0.02, [c.a, c.b, c.c, c.a][(r + q) % 4]).pop();
  else if (kind === "school") { m.push().translate(0, 0.78, 0.255).box(0.5, 0.2, 0.02, c.main).pop(); m.push().translate(0, 0.3, 0.26).box(0.1, 0.5, 0.02, c.b).pop(); m.push().translate(0.22, 0.62, 0.26).box(0.16, 0.16, 0.02, K.amber).pop(); }
  else if (kind === "kit") { for (const x of [-0.22, 0.22]) for (const z of [0.255, -0.255]) m.push().translate(x, 0.05, z).box(0.14, 0.9, 0.02, c.a).pop(); m.push().translate(0, 0.92, 0).box(0.84, 0.1, 0.54, c.b).pop(); m.push().translate(0, 0.3, -0.26).box(0.28, 0.34, 0.02, c.b).pop(); }
  else if (kind === "captain") { for (const x of [-0.14, 0.14]) for (const y of [0.2, 0.45, 0.7]) m.push().translate(x, y, 0.27).sphere(0.05, 4, 3, c.a).pop(); for (const x of [-0.46, 0.46]) m.push().translate(x, 0.88, 0).box(0.2, 0.08, 0.3, c.a).pop(); m.push().translate(0, 0.9, 0.2).box(0.4, 0.08, 0.1, c.b).pop(); }
  else if (kind === "stars") for (let i = 0; i < 9; i++) m.push().translate(-0.3 + ((i * 37) % 7) * 0.1, 0.12 + ((i * 53) % 8) * 0.1, 0.27).sphere(0.04, 4, 3, i % 2 ? c.a : c.b).pop();
  m.pop();
  for (const x of [-0.5, 0.5]) m.push().translate(x, 0.78, 0).box(0.16, 0.75, 0.22, kind === "kit" || kind === "school" ? skin : skin).pop();
  if (kind === "captain" || kind === "school") for (const x of [-0.5, 0.5]) m.push().translate(x, 1.1, 0).box(0.18, 0.42, 0.24, body).pop();
  m.push().translate(0, 1.5, 0).sphere(0.36, 7, 5, skin).pop();
  for (const x of [-0.12, 0.12]) m.push().translate(x, 1.54, 0.3).sphere(0.05, 4, 3, dark).pop();
  const y = 1.6, cream = K.cream, ink = K.ink;
  if (hair.id === "short") m.push().translate(0, y + 0.04, -0.02).scale(1, 0.55, 1).sphere(0.38, 7, 4, dark).pop();
  else if (hair.id === "puffs") { for (const x of [-0.3, 0.3]) m.push().translate(x, y + 0.2, 0).sphere(0.2, 6, 4, dark).pop(); m.push().translate(0, y + 0.02, -0.02).scale(1, 0.5, 1).sphere(0.37, 7, 4, dark).pop(); }
  else if (hair.id === "long") { m.push().translate(0, y + 0.04, -0.02).scale(1, 0.55, 1).sphere(0.38, 7, 4, dark).pop(); m.push().translate(0, 1.18, -0.24).box(0.66, 0.8, 0.14, dark).pop(); for (const x of [-0.3, 0.3]) m.push().translate(x, 1.3, -0.1).box(0.1, 0.55, 0.2, dark).pop(); }
  else if (hair.id === "braids") { m.push().translate(0, y + 0.03, -0.02).scale(1, 0.55, 1).sphere(0.38, 7, 4, dark).pop(); for (const x of [-0.3, -0.15, 0.15, 0.3]) m.push().translate(x, 1.0, -0.2).cyl(0.05, 0.04, 0.6, 4, dark).pop(); }
  else if (hair.id === "wrap") { m.push().translate(0, y + 0.0, 0).scale(1, 0.62, 1).sphere(0.42, 8, 4, c.a).pop(); m.push().translate(0.18, y + 0.2, 0.1).sphere(0.17, 5, 3, c.main).pop(); }
  else if (hair.id === "afro") m.push().translate(0, y + 0.12, -0.04).scale(1, 0.85, 1).sphere(0.52, 8, 5, dark).pop();
  else if (hair.id === "captain") { m.push().translate(0, y + 0.1, -0.02).cyl(0.4, 0.38, 0.32, 8, cream).pop(); m.push().translate(0, y + 0.04, 0.02).cyl(0.42, 0.42, 0.1, 8, ink).pop(); m.push().translate(0, y + 0.02, 0.34).box(0.5, 0.05, 0.3, ink).pop(); m.push().translate(0, y + 0.2, 0.4).sphere(0.07, 4, 3, K.amber).pop(); }
  else if (hair.id === "chef") { m.push().translate(0, y + 0.02, 0).cyl(0.36, 0.38, 0.5, 8, cream).pop(); m.push().translate(0, y + 0.62, 0).sphere(0.46, 8, 5, cream).pop(); }
  else if (hair.id === "driver") { m.push().translate(0, y + 0.04, -0.02).scale(1, 0.55, 1).sphere(0.4, 7, 4, K.blue).pop(); m.push().translate(0, y + 0.04, 0.36).box(0.5, 0.05, 0.34, K.blue).pop(); m.push().translate(0, y + 0.14, 0.2).sphere(0.06, 4, 3, K.amber).pop(); }
  else if (hair.id === "scholar") { m.push().translate(0, y + 0.02, 0).cyl(0.34, 0.34, 0.16, 8, ink).pop(); m.push().translate(0, y + 0.18, 0).box(0.8, 0.05, 0.8, ink).pop(); m.push().translate(0.36, y + 0.0, 0.3).cyl(0.03, 0.03, 0.3, 4, K.amber).pop(); }
  else { m.push().translate(0, y + 0.02, 0).scale(1, 0.5, 1).sphere(0.4, 7, 4, c.b).pop(); m.push().translate(0, y + 0.06, 0.28).box(0.5, 0.05, 0.3, c.b).pop(); }
  if (acc.id === "glasses") for (const x of [-0.12, 0.12]) m.push().translate(x, 1.53, 0.34).rotX(Math.PI / 2).cyl(0.09, 0.09, 0.03, 6, K.ink).pop();
  if (acc.id === "beads") for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI - Math.PI; m.push().translate(Math.sin(a) * 0.3, 1.18 - Math.cos(a) * 0.04 - 0.02, 0.27).sphere(0.06, 4, 3, i % 2 ? K.amber : K.clay).pop(); }
  if (acc.id === "bag") m.push().translate(0, 0.7, -0.38).box(0.5, 0.6, 0.22, K.clay).pop();
  if (acc.id === "ball") { m.push().translate(0.62, 0.5, 0.2).sphere(0.28, 7, 5, cream).pop(); m.push().translate(0.62, 0.62, 0.38).sphere(0.1, 4, 3, ink).pop(); m.push().translate(0.78, 0.42, 0.2).sphere(0.09, 4, 3, ink).pop(); }
  if (acc.id === "adinkra") { m.push().translate(0, 1.0, 0.3).rotX(Math.PI / 2).cyl(0.14, 0.14, 0.04, 8, K.amber).pop(); m.push().translate(0, 1.0, 0.33).box(0.05, 0.2, 0.02, ink).pop(); m.push().translate(0, 1.0, 0.33).box(0.2, 0.05, 0.02, ink).pop(); }
  if (acc.id === "medal") { m.push().translate(0, 1.0, 0.28).box(0.08, 0.3, 0.02, K.clay).pop(); m.push().translate(0, 0.84, 0.3).rotX(Math.PI / 2).cyl(0.12, 0.12, 0.04, 8, K.amber).pop(); }
  if (acc.id === "drum") { m.push().translate(-0.62, 0.4, 0.15).cyl(0.22, 0.2, 0.36, 8, K.wood2).pop(); m.push().translate(-0.62, 0.76, 0.15).disc(0.22, 0, 8, cream).pop(); }
}
export function bird(m) { m.push().scale(0.5, 0.4, 1.2).sphere(0.5, 5, 3, K.ink).pop(); m.tri([0, 0.05, 0], [1.3, 0.3, 0.3], [0, 0.05, 0.5], K.ink).tri([0, 0.05, 0], [0, 0.05, 0.5], [-1.3, 0.3, 0.3], K.ink).tri([0, 0.05, 0], [0.3, 0.3, 1.3], [0, 0.05, 0.5], K.ink); }
export function boat(m, col) {
  m.push().translate(0, 0.1, 0); m.tri([-2.4, 0.9, 0.8], [2.8, 1.1, 0], [-2.4, 0.9, -0.8], col); m.quad([-2.2, 0, 0.7], [2.0, 0, 0.5], [2.8, 1.1, 0], [-2.4, 0.9, 0.8], col); m.quad([2.0, 0, -0.5], [-2.2, 0, -0.7], [-2.4, 0.9, -0.8], [2.8, 1.1, 0], col);
  m.quad([-2.2, 0, 0.7], [-2.2, 0, -0.7], [2.0, 0, -0.5], [2.0, 0, 0.5], shade(col, 0.7)); m.push().translate(0, 0.45, 0).box(1.2, 0.12, 1.2, K.wood2).pop(); m.push().translate(0.4, 0.5, 0).cyl(0.07, 0.07, 2.2, 4, K.wood).pop(); m.pop();
  m.push().translate(0.4, 1.9, 0).quad2([0, 0, 0], [0, 1.5, 0], [-1.5, 0.2, 0], [-1.5, 0, 0], K.cream).pop();
}
/** The glow under the character (an amber ring with a pale middle) and a bobbing arrow above the head, at unit size. Fully opaque, drawn unlit. */
export function marker(m) { m.push().translate(0, 0.08, 0).cyl(1.5, 1.5, 0.08, 16, [255, 190, 60, 255]).pop(); m.push().translate(0, 0.14, 0).cyl(1.2, 1.2, 0.08, 16, [255, 246, 227, 255]).pop(); m.push().translate(0, 5.9, 0).rotX(Math.PI).cone(0.8, 1.5, 6, [255, 190, 60, 255]).pop(); }
export function palm(m, h = 7, lean = 0.3) {
  m.push(); const seg = 4; for (let i = 0; i < seg; i++) { m.cyl(0.4 - i * 0.04, 0.34 - i * 0.04, h / seg + 0.1, 5, K.wood2); m.translate(lean, h / seg, 0); }
  for (let i = 0; i < 7; i++) { m.push().rotY((i / 7) * Math.PI * 2).sway(0.5).tri([0, 0, -0.3], [0, 0, 0.3], [3.4, -1.1, 0], i % 2 ? K.leaf : K.leaf2).tri([0, 0, 0.3], [0, 0, -0.3], [3.4, -1.1, 0], shade(K.leaf2, 0.85)).pop(); }
  m.push().translate(0, -0.2, 0.3).sphere(0.28, 5, 3, K.wood).pop(); m.pop();
}
export function neem(m, s = 1) {
  m.push().scale(s).cyl(0.5, 0.35, 3.2, 6, K.wood); for (const [x, y, z, r, c] of [[0, 4.6, 0, 2.4, K.leaf2], [1.6, 3.8, 0.4, 1.7, K.leaf], [-1.6, 3.9, -0.3, 1.8, K.leaf], [0.2, 6, 0.2, 1.5, K.leaf]]) m.push().translate(x, y, z).sphere(r, 6, 4, c).pop(); m.pop();
}
export function lampPost(m) { m.push().cyl(0.12, 0.1, 3.8, 5, K.ink).translate(0, 3.8, 0).sphere(0.4, 5, 4, lamp).pop(); }
export function house(m, w, d, wall, roof) {
  m.box(w, 2.6, d, wall); m.push().translate(0, 2.6, 0).prism(w + 0.8, 1.3, d + 0.8, roof).pop(); m.push().translate(0, 0, d / 2).box(0.8, 1.6, 0.06, K.wood).pop(); m.push().translate(w * 0.25, 1.1, d / 2).box(0.8, 0.8, 0.06, glass).pop();
}

