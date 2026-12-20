// The landmark building of each of the twelve places, built from props.js shapes. Each function draws the place at the origin, facing +z, and
// uses the helper `c`: c.shadow(rx, rz, x, z, alpha) adds a soft shadow, c.steam(x, y, z) adds a steam source, c.glow(x, y, z) adds a night light.
// Illustrations only: not accurate models of any real building.
import { K, glass, lampCol, STRIPES, weave, post, umbrella, minibus, person, palm, neem, house, boat } from "./props.js";
import { hex, shade } from "./mesh.js";

const S = (m, ...a) => m.push().translate(...a); // start a placed part
export const BUILD = {
  mall(m, c) {
    m.box(15, 7, 9, K.cream); for (let i = -2; i <= 2; i++) S(m, i * 2.7, 2.6, 4.52).box(1.9, 2.8, 0.06, glass).pop();
    S(m, 0, 7, 0).box(15.6, 0.5, 9.6, K.clay).pop(); S(m, 0, 3.4, 5.4).box(6.5, 0.3, 2.6, K.amber).pop(); for (const x of [-2.9, 2.9]) post(m, x, 6.4, 3.4, K.ink);
    S(m, -9.5, 0, 5.5).box(1, 9, 1, K.ink).translate(0, 7.4, 0.55).box(3.6, 1.4, 0.2, K.clay).pop();
    S(m, 6.5, 7.4, -3).cyl(0.12, 0.12, 6, 5, K.ink).translate(0.1, 5.8, 0).sway(0.9).quad2([0, 0, 0], [2.4, 0, 0], [2.4, -1.4, 0], [0, -1.4, 0], K.amber).pop();
    [[-5, K.clay], [-1.5, K.green], [2, K.amber], [5.5, K.blue]].forEach(([x, col], i) => S(m, x, 0, 9.6 + (i % 2) * 0.8).box(2, 0.8, 4, col).translate(0, 0.8, 0).box(1.7, 0.7, 2.2, shade(col, 1.1)).pop());
    c.shadow(9, 6.5, 0, 0.5, 0.35); return 9;
  },
  makola(m, c) {
    for (let i = 0; i < 6; i++) {
      const x = (i % 3) * 4.6 - 4.6, z = Math.floor(i / 3) * 4.6 - 2.3; S(m, x, 0, z).box(3.2, 1, 2, K.wood2);
      for (let k = 0; k < 3; k++) S(m, -0.9 + k * 0.9, 1.3, 0).sphere(0.34, 5, 3, [K.tomato, K.onion, K.orange][(i + k) % 3]).pop(); m.pop();
      umbrella(m, x, z - 1.2, 3.3, 2.6, i % 2 ? [K.clay, K.cream] : [K.green, K.amber, K.cream]); S(m, x + 2, 0, z + 1.5).box(0.9, 0.7, 0.9, K.wood).pop();
    }
    c.shadow(8.5, 6.5, 0, 0, 0.3); return 5;
  },
  trotro(m, c) {
    S(m, 0, 0.1, 0).box(15, 0.1, 11, K.stone).pop(); [[-4.8, -2.8, K.amber, 0.1], [0.4, -2.6, K.clay, 0], [5, -2.8, K.green, -0.12]].forEach(([x, z, col, r]) => { S(m, x, 0.1, z).rotY(r); minibus(m, col); m.pop(); });
    for (const x of [-5.5, 5.5]) post(m, x, 3, 3.2, K.ink); S(m, 0, 3.2, 3).box(12.4, 0.35, 3.2, K.clay).pop(); S(m, 0, 0.3, 3.4).box(7, 0.35, 0.9, K.wood2).pop();
    S(m, -7.2, 0, 4).cyl(0.1, 0.1, 4.6, 5, K.ink).translate(0, 4.6, 0).box(2.2, 1.1, 0.2, K.amber).pop(); c.shadow(9, 6.5, 0, 0, 0.3); return 5;
  },
  arts(m, c) {
    for (const [x, z] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) post(m, x, z, 4.2);
    for (let i = 0; i < 8; i++) S(m, -6 + i * 1.7, 4.2, 0).box(1.7, 0.3, 9.6, STRIPES[i % STRIPES.length]).pop();
    [[K.clay, K.cream, K.amber, K.green], [K.blue, K.cream, K.amber], [K.purple, K.amber, K.cream], [K.green, K.amber, K.ink]].forEach((cols, i) => { S(m, -3.8 + i * 2.5, 0.8, -3.9); weave(m, 2, 3, cols); m.pop(); });
    S(m, 0, 0, 1.4).box(9, 1, 1.6, K.wood2).pop(); for (let i = 0; i < 9; i++) S(m, -3.6 + i * 0.9, 1.25, 1.4).sphere(0.28, 5, 3, [K.clay, K.amber, K.green, K.blue][i % 4]).pop();
    for (const x of [-4, 4]) S(m, x, 0, 6.4).box(0.9, 0.7, 0.9, K.wood).pop(); c.shadow(8, 6, 0, 0, 0.3); return 5;
  },
  chop(m, c) {
    m.box(9, 3.8, 6, hex("#f1d58f")); S(m, 0, 3.8, 0).prism(10.4, 2.1, 7.2, K.clay).pop(); S(m, -2.6, 0, 3.02).box(1.6, 2.5, 0.08, K.wood).pop(); S(m, 2.2, 1.2, 3.03).box(2.6, 1.5, 0.08, glass).pop();
    S(m, 0, 0, 4.6).box(8, 1.1, 1.3, K.wood2).pop(); S(m, 0, 2.7, 4.2).box(8.6, 0.25, 2.5, K.amber).pop(); post(m, -4, 5.3, 2.7); post(m, 4, 5.3, 2.7);
    S(m, 6.2, 0, 4); for (let i = 0; i < 3; i++) m.push().rotY(i * 2.1).translate(0.8, 0, 0).sphere(0.4, 4, 3, K.stone).pop(); m.translate(0, 0.5, 0).cyl(1.15, 1.45, 1.3, 8, K.ink).translate(0, 1.3, 0).cyl(1.5, 1.2, 0.3, 8, K.cream).pop();
    c.steam(6.2, 2.4, 4); c.steam(6.4, 2.4, 3.8); S(m, -4.5, 0, 2).cyl(0.35, 0.3, 4.6, 5, K.stone).pop(); c.steam(-4.5, 4.7, 2);
    for (const x of [-3, 3]) { S(m, x, 0, 7.2).box(1.5, 0.8, 1.5, K.wood2).pop(); } c.shadow(7, 6, 0.8, 0.5, 0.3); return 6;
  },
  momo(m, c) {
    m.box(5.4, 3.7, 4.2, K.green); S(m, 0, 3.7, 0).box(6, 0.3, 4.8, K.amber).pop(); S(m, -1.2, 1.2, 2.12).box(2.2, 1.5, 0.06, glass).pop(); S(m, 1.7, 0, 2.12).box(1.3, 2.4, 0.06, K.ink).pop();
    S(m, 0, 2.8, 3.5).rotX(-0.25).box(6.2, 0.2, 2.4, K.amber).pop(); post(m, -2.8, 4.7, 2.8, K.ink); post(m, 2.8, 4.7, 2.8, K.ink);
    S(m, 0, 4.1, 0).box(2.2, 1.1, 0.5, K.ink).translate(0, 0.5, 0.3).sphere(0.32, 6, 4, K.amber).pop(); S(m, 3.9, 0, 4).box(0.5, 2.2, 0.05, K.cream).translate(0, 1.3, 0.05).box(0.3, 0.5, 0.05, K.green).pop();
    S(m, -3.4, 0, 5.2).box(1.1, 0.7, 1.1, K.wood2).pop(); S(m, 3.4, 0, 6).box(1.1, 0.7, 1.1, K.wood2).pop(); c.shadow(4.5, 4, 0, 0.5, 0.3); return 4.5;
  },
  harbour(m, c) {
    for (const [y, col] of [[0, K.cream], [3.3, K.clay], [6.6, K.cream]]) S(m, 0, y, -1).cyl(2.1 - y * 0.12, 1.8 - y * 0.12, 3.4, 8, col).pop();
    S(m, 0, 10, -1).cyl(1.7, 1.7, 0.3, 8, K.ink).translate(0, 0.3, 0).sphere(0.9, 6, 4, lampCol).translate(0, 0.7, 0).cone(1.2, 1.1, 8, K.clay).pop(); c.glow(0, 10.6, -1);
    S(m, 5.5, 0.15, 6).box(2.6, 0.3, 14, K.wood2).pop();
    for (const [x, z, col, r] of [[3.2, 12, K.amber, 1.57], [7.8, 11, K.clay, 1.5], [-5.5, 7, K.blue, 0.4]]) { S(m, x, 0.1, z).rotY(r); boat(m, col); m.pop(); }
    for (const x of [-9, -5]) { post(m, x, 2, 3.4); post(m, x + 2.6, 2, 3.4); S(m, x + 1.3, 3.2, 2).box(3.2, 0.14, 0.14, K.wood).pop(); S(m, x + 1.3, 1.4, 2).quad2([-1.3, 0, 0], [1.3, 0, 0], [1.1, 1.8, 0], [-1.1, 1.8, 0], [210, 200, 170]).pop(); }
    for (let i = 0; i < 5; i++) S(m, -9 + i * 0.7, 0, 6.5).box(0.6, 0.5, 0.6, K.wood).pop(); c.shadow(7, 6, 0, 0, 0.3); return 10;
  },
  story(m, c) {
    S(m, 0, 0, 0).cyl(1.1, 0.7, 6, 7, K.wood).pop(); [[0, 8, 0, 4.4, K.leaf2], [-3.4, 7, 0.6, 3.2, K.leaf], [3.4, 7.2, -0.4, 3.3, K.leaf], [0.6, 10, 0.8, 2.8, K.leaf2], [-1.5, 9, -2, 2.6, K.leaf]].forEach(([x, y, z, r, col]) => S(m, x, y, z).sphere(r, 7, 5, col).pop());
    for (const [x, z, r] of [[-4, 3.5, 0.5], [4, 3.5, -0.5], [0, 5.5, 0]]) S(m, x, 0, z).rotY(r).box(3, 0.6, 0.9, K.wood2).translate(0, 0.6, -0.4).box(3, 0.7, 0.14, K.wood2).pop();
    S(m, 0, 0, 2.2).box(1.1, 0.6, 1.1, K.wood).pop(); S(m, 0, 0.6, 2.2).scale(1.25); person(m, { cloth: hex("#2a6fa8"), skin: hex("#5c3a21"), wrap: K.amber }); m.pop();
    for (const [x, z] of [[-2.6, 1.5], [2.6, 1.7]]) { S(m, x, 5.2, z).cyl(0.03, 0.03, 1.2, 3, K.ink).translate(0, -0.2, 0).sphere(0.4, 5, 4, lampCol).pop(); c.glow(x, 4.9, z); }
    S(m, 0, 0.1, 3.4).disc(3.6, 0, 10, hex("#c8472b")).pop(); c.shadow(6.5, 5.5, 0, 0.5, 0.35); return 11;
  },
  school(m, c) {
    m.box(17, 4.6, 6, K.cream); S(m, 0, 4.6, 0).box(17.8, 0.4, 6.8, K.blue).pop(); for (let i = -3; i <= 3; i++) if (i) S(m, i * 2.2, 1.7, 3.02).box(1.2, 1.5, 0.06, glass).pop();
    S(m, 0, 0, 3.02).box(1.8, 2.6, 0.08, K.wood).pop(); S(m, 0, 5.2, 0).box(3.4, 1.3, 2.5, K.cream).translate(0, 1.3, 0).prism(3.8, 1.1, 2.9, K.clay).pop();
    S(m, 10.5, 0, 2.5).cyl(0.14, 0.12, 8, 5, K.ink).translate(0.1, 7.2, 0).sway(0.9).quad2([0, 0, 0], [2.2, 0, 0], [2.2, -1.3, 0], [0, -1.3, 0], K.green).pop();
    S(m, -7, 0.1, 6).disc(2.8, 0, 8, K.sand).pop(); S(m, -7, 0.7, 6).sphere(0.5, 5, 4, K.cream).pop(); S(m, 5.5, 0, 5.5).box(2.6, 0.6, 0.8, K.wood2).pop(); c.shadow(10.5, 6.5, 0, 0.5, 0.3); return 8;
  },
  pitch(m, c) {
    for (let i = 0; i < 8; i++) S(m, -10 + i * 2.5 + 1.25, 0.12, 0).box(2.5, 0.06, 13, i % 2 ? K.leaf : K.leaf2).pop();
    const line = [255, 252, 240], L = (a, b, w) => m.ribbon([a, b], w, 0.2, line); const q = [[-10, -6.5], [10, -6.5], [10, 6.5], [-10, 6.5], [-10, -6.5]].map(([x, z]) => ({ x, z })); m.ribbon(q, 0.2, 0.2, line); L({ x: 0, z: -6.5 }, { x: 0, z: 6.5 }, 0.2);
    m.ribbon(Array.from({ length: 17 }, (_, i) => ({ x: Math.sin((i / 16) * Math.PI * 2) * 2.2, z: Math.cos((i / 16) * Math.PI * 2) * 2.2 })), 0.2, 0.2, line);
    for (const s of [-1, 1]) { S(m, s * 10, 0, 0); for (const z of [-1.8, 1.8]) post(m, 0, z, 2.4, K.cream); S(m, 0, 2.4, 0).box(0.2, 0.2, 3.8, K.cream).pop(); m.quad2([0, 0, -1.8], [0, 0, 1.8], [s * 1.2, 2.3, 1.8], [s * 1.2, 2.3, -1.8], [215, 215, 215]); m.pop(); }
    S(m, 0, 0.3, 0).sphere(0.38, 5, 4, K.cream).pop();
    for (let t = 0; t < 3; t++) S(m, -4, t * 0.6, 8 + t * 0.8).box(8, 0.6, 0.9, [K.clay, K.amber, K.green][t]).pop();
    for (const [x, z] of [[-10.5, -7], [10.5, -7]]) { S(m, x, 0, z).cyl(0.14, 0.14, 7, 5, K.ink).translate(0, 7, 0).box(1.6, 0.7, 0.5, lampCol).pop(); c.glow(x, 7.3, z); }
    c.shadow(11, 8, 0, 1, 0.12); return 4;
  },
  beach(m, c) {
    S(m, 0, 0.12, 0).disc(10.5, 0, 12, K.sand).pop(); [[-5, -1.5, [K.clay, K.cream]], [1, 0.5, [K.blue, K.cream]], [5.5, -2, [K.amber, K.cream]]].forEach(([x, z, cols]) => umbrella(m, x, z, 3.2, 2.5, cols));
    for (const [x, z, col] of [[-5, 1, K.clay], [1, 3.2, K.green], [5.5, 1, K.purple]]) S(m, x, 0.14, z).box(1.1, 0.12, 2.6, col).pop();
    S(m, -2, 0, 5.5).box(3, 1, 1.5, K.wood2).pop(); umbrella(m, -2, 5.5, 2.8, 2.3, [K.green, K.amber]); S(m, 7, 0, 3).rotY(0.4); palm(m, 7, 0.4); m.pop(); S(m, -8, 0, -2).rotY(1); palm(m, 6.2, -0.3); m.pop(); S(m, 0, 0.5, -5).sphere(0.4, 5, 4, K.cream).pop();
    c.shadow(7.5, 6.5, 0, 0, 0.2); return 4;
  },
  home(m, c) {
    const wall = hex("#f5e6c8"); S(m, 0, 0, -1.5).box(8, 3.6, 5.2, wall).translate(0, 3.6, 0).prism(9.2, 2.1, 6.4, K.purple).pop(); S(m, -1, 1, 1.12).box(2.2, 1.6, 0.06, glass).pop(); S(m, 2, 0, 1.12).box(1.5, 2.5, 0.08, K.wood).pop();
    S(m, -7, 0, 2.5).box(4, 3, 3.6, hex("#f1c9a0")).translate(0, 3, 0).prism(5, 1.5, 4.6, K.clay).pop();
    const wl = (x, z, w, d) => S(m, x, 0, z).box(w, 1.1, d, hex("#d9b98a")).pop(); wl(0, -8, 17, 0.5); wl(-8.5, 0, 0.5, 16); wl(8.5, 0, 0.5, 16); wl(-5.5, 8, 6, 0.5); wl(5.5, 8, 6, 0.5);
    for (let i = 0; i < 3; i++) S(m, 3.5, 0, 5).rotY(i * 2.1).translate(0.6, 0, 0).sphere(0.32, 4, 3, K.stone).pop(); S(m, 3.5, 0.45, 5).cyl(0.9, 1.1, 1, 8, K.ink).pop(); c.steam(3.5, 2, 5);
    S(m, 5, 0, -3).cyl(0.07, 0.07, 3, 4, K.wood).pop(); S(m, -3, 0, 4.5).cyl(0.07, 0.07, 3, 4, K.wood).pop(); 
    S(m, 6.5, 2.3, -3).rotY(0.2); weave(m, 2.4, 1.2, [K.clay, K.cream, K.amber, K.blue]); m.pop(); S(m, 6, 0, 6.5).scale(0.8); neem(m, 1); m.pop(); c.shadow(10, 9, 0, 0, 0.25); return 6;
  },
};

