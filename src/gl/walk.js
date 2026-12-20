// "Walk the town": the maths of walking at eye level, with no DOM and no GL, so it can be tested in Node. A walker is { x, z, yaw, pitch } on the ground
// plane (yaw 0 faces +z, a turn of +pi/2 faces +x, the same as the rest of the 3D map). Buildings, stalls, trees and posts are solid shapes (circles and
// turned boxes). The walker is a small circle that slides along them, cannot leave the map and cannot walk into the sea.
import { POS, shoreZ } from "../world.js";
import { clamp, lookAt, perspective } from "./math.js";

export const EYE = 1.6; // eye height in map units (the character is about 1.8 tall)
export const RADIUS = 0.45, SPEED = 4.2, TURN = 1.7, PITCH_LIMIT = 0.55;
export const WALK_FOV = (62 * Math.PI) / 180; // a calm, ordinary field of view
export const NEAR = 0.2, FAR = 360;
export const ENTER_R = 6, SIGN_R = 42;
/** Where the walker may stand: inside the map edges and on the land, a little back from the water. */
export const insideWorld = (x, z) => x >= 1.5 && x <= 98.5 && z >= 1.5 && z <= shoreZ(x) - 1.5;

// ---- solid shapes -----------------------------------------------------------------------------------------------------------------
export const circle = (x, z, r) => ({ k: "c", x, z, r });
export const box = (x, z, hw, hd, rot = 0) => ({ k: "b", x, z, hw, hd, rot });
/** The solid parts of each place, relative to the place's position (centre x, centre z, half width, half depth) or (x, z, radius). Each place faces +z. */
const SOLID = {
  mall: [[0, 0, 7.8, 4.8], [-2.9, 6.4, 0.3], [2.9, 6.4, 0.3], [-5, 9.6, 1, 2], [-1.5, 10.4, 1, 2], [2, 9.6, 1, 2], [5.5, 10.4, 1, 2], [-9.5, 5.5, 0.6]],
  makola: [[-4.6, -2.3, 1.7, 1.1], [0, -2.3, 1.7, 1.1], [4.6, -2.3, 1.7, 1.1], [-4.6, 2.3, 1.7, 1.1], [0, 2.3, 1.7, 1.1], [4.6, 2.3, 1.7, 1.1], [-2.6, -0.8, 0.5], [2, -0.8, 0.5], [6.6, -0.8, 0.5]],
  trotro: [[-4.8, -2.8, 2.6, 1.15], [0.4, -2.6, 2.6, 1.15], [5, -2.8, 2.6, 1.15], [-5.5, 3.2, 0.3], [5.5, 3.2, 0.3], [0, 3.4, 3.5, 0.5], [-7.2, 4, 0.3]],
  arts: [[-6, -4, 0.3], [6, -4, 0.3], [-6, 4, 0.3], [6, 4, 0.3], [0, 1.4, 4.6, 0.9], [-3.8, -3.9, 1.1, 0.3], [-1.3, -3.9, 1.1, 0.3], [1.2, -3.9, 1.1, 0.3], [3.7, -3.9, 1.1, 0.3], [-4, 6.4, 0.5], [4, 6.4, 0.5]],
  chop: [[0, 0, 5.3, 3.7], [0, 4.6, 4, 0.7], [-4, 5.3, 0.25], [4, 5.3, 0.25], [6.2, 4, 1.5], [-3, 7.2, 0.8], [3, 7.2, 0.8]],
  momo: [[0, 0, 3.05, 2.45], [-2.8, 4.7, 0.25], [2.8, 4.7, 0.25], [-3.4, 5.2, 0.65], [3.4, 6, 0.65]],
  harbour: [[0, -1, 2.3], [-9, 3.4, 0.25], [-6.4, 3.4, 0.25], [-5, 3.4, 0.25], [-2.4, 3.4, 0.25], [-9, 6.5, 0.45], [-8.3, 6.5, 0.45], [-7.6, 6.5, 0.45], [-6.9, 6.5, 0.45], [-6.2, 6.5, 0.45]],
  story: [[0, 0, 1.3], [-4, 3.5, 1.6, 0.55, 0.5], [4, 3.5, 1.6, 0.55, -0.5], [0, 5.5, 1.6, 0.55], [0, 2.2, 0.7]],
  school: [[0, 0, 8.9, 3.4], [10.5, 2.5, 0.3], [5.5, 5.5, 1.4, 0.45]],
  pitch: [[-10, -1.8, 0.3], [-10, 1.8, 0.3], [10, -1.8, 0.3], [10, 1.8, 0.3], [-10.5, -7, 0.3], [10.5, -7, 0.3], [-4, 9.25, 4, 1.25]],
  beach: [[-5, -1.5, 0.2], [1, 0.5, 0.2], [5.5, -2, 0.2], [-2, 5.5, 1.5, 0.75], [7, 3, 0.5], [-8, -2, 0.5]],
  home: [[0, -1.5, 4.7, 3.4], [-7, 2.5, 2.6, 2.4], [0, -8, 8.5, 0.3], [-8.5, 0, 0.3, 8], [8.5, 0, 0.3, 8], [-5.5, 8, 3, 0.3], [5.5, 8, 3, 0.3], [3.5, 5, 1.3], [6, 6.5, 0.5], [5, -3, 0.2], [-3, 4.5, 0.2]],
};
/** Where the "Enter" prompt appears for each place: a spot just outside its entrance, relative to the place's position. */
export const DOOR = { mall: [0.3, 7.4], makola: [0, 6.6], trotro: [0, 5.6], arts: [0, 4.4], chop: [0, 8.9], momo: [0, 5.8], harbour: [0, 3.4], story: [0, 8], school: [0, 5.6], pitch: [4, 8.6], beach: [2.5, 3.4], home: [0, 5.4] };
export const doorOf = (id) => ({ x: POS[id].x + DOOR[id][0], z: POS[id].z + DOOR[id][1] });

/** The solid parts of every place, in world positions. */
export function placeSolids() {
  const out = []; for (const [id, list] of Object.entries(SOLID)) for (const s of list) { const x = POS[id].x + s[0], z = POS[id].z + s[1]; out.push(s.length === 3 ? circle(x, z, s[2]) : box(x, z, s[2], s[3], s[4] ?? 0)); } return out;
}
/** Everything solid in the town: the places plus the houses, stalls, trees and lamp posts that the town builder recorded. */
export const allSolids = (citySolids = []) => [...placeSolids(), ...citySolids];

// ---- collision --------------------------------------------------------------------------------------------------------------------
/** Push a walker circle at (x, z) out of one solid. Returns the new { x, z } and whether it moved. */
function pushOut(x, z, r, s) {
  if (s.k === "c") { const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz), need = s.r + r; if (d >= need) return null; if (d < 1e-6) return { x: x + need, z }; return { x: s.x + (dx / d) * need, z: s.z + (dz / d) * need }; }
  const c = Math.cos(s.rot), n = Math.sin(s.rot); const wx = x - s.x, wz = z - s.z; const lx = c * wx - n * wz, lz = n * wx + c * wz; // into the box's own frame (the inverse of rotY)
  const qx = clamp(lx, -s.hw, s.hw), qz = clamp(lz, -s.hd, s.hd); let nx, nz;
  if (Math.abs(lx) <= s.hw && Math.abs(lz) <= s.hd) { const ox = s.hw - Math.abs(lx), oz = s.hd - Math.abs(lz); if (ox < oz) { nx = Math.sign(lx || 1) * (s.hw + r); nz = lz; } else { nx = lx; nz = Math.sign(lz || 1) * (s.hd + r); } }
  else { const dx = lx - qx, dz = lz - qz, d = Math.hypot(dx, dz); if (d >= r) return null; nx = qx + (dx / d) * r; nz = qz + (dz / d) * r; }
  return { x: s.x + c * nx + n * nz, z: s.z - n * nx + c * nz };
}
/** Slide a position out of every solid (a few passes, so a corner between two shapes settles). */
export function resolve(x, z, solids, r = RADIUS) {
  for (let pass = 0; pass < 4; pass++) { let moved = false; for (const s of solids) { const p = pushOut(x, z, r, s); if (p) { x = p.x; z = p.z; moved = true; } } if (!moved) break; }
  return { x, z };
}
export const blocked = (x, z, solids, r = RADIUS) => solids.some((s) => pushOut(x, z, r, s) !== null) || !insideWorld(x, z);
/** The nearest free spot to (x, z), looking outwards in rings. Used to start a walk somewhere sensible. */
export function freeSpot(x, z, solids) {
  if (!blocked(x, z, solids)) return { x, z };
  for (let ring = 1; ring <= 40; ring++) for (let k = 0; k < 12 + ring * 4; k++) { const a = (k / (12 + ring * 4)) * Math.PI * 2, px = x + Math.cos(a) * ring * 0.6, pz = z + Math.sin(a) * ring * 0.6; if (!blocked(px, pz, solids)) return { x: px, z: pz }; }
  return { x, z };
}

// ---- moving -----------------------------------------------------------------------------------------------------------------------
export const newWalker = (x, z, yaw = Math.PI) => ({ x, z, yaw, pitch: 0, step: 0 });
/** The unit vectors for forward and right on the ground. */
export const forwardOf = (yaw) => [Math.sin(yaw), Math.cos(yaw)];
export const rightOf = (yaw) => [-Math.cos(yaw), Math.sin(yaw)];
/**
 * Advance a walker by `dt` seconds. `input`: { fwd, strafe, turn } each from -1 to 1 (turn positive turns left), plus optional `lookX` and `lookY`
 * in radians from a drag. `reduced` slows turning. Returns a new walker. The walker slides along solids and never leaves the land.
 */
export function stepWalk(w, input, dt, solids, reduced = false) {
  dt = clamp(dt, 0, 0.1); const turnRate = reduced ? TURN * 0.5 : TURN;
  const yaw = w.yaw - 0 + (input.turn ?? 0) * turnRate * dt + (input.lookX ?? 0); const pitch = clamp(w.pitch + (input.lookY ?? 0), -PITCH_LIMIT, PITCH_LIMIT);
  const f = forwardOf(yaw), r = rightOf(yaw); let mx = f[0] * (input.fwd ?? 0) + r[0] * (input.strafe ?? 0), mz = f[1] * (input.fwd ?? 0) + r[1] * (input.strafe ?? 0); const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; } const sp = SPEED * dt; let x = w.x + mx * sp, z = w.z + mz * sp;
  ({ x, z } = resolve(x, z, solids));
  if (!insideWorld(x, z)) { if (insideWorld(x, w.z)) z = w.z; else if (insideWorld(w.x, z)) x = w.x; else { x = w.x; z = w.z; } }
  const moved = Math.hypot(x - w.x, z - w.z);
  return { x, z, yaw: ((yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, pitch, step: w.step + moved };
}

/** Turn the held keys and the round pad into a walking input. W or Up walks forward, S or Down back, A and D step sideways, Left and Right (or Q and E) turn. The pad's y counts down the screen. */
export function inputFrom(keys, joy = { x: 0, y: 0 }) {
  const k = (...n) => n.some((x) => keys.has(x)); const one = (v) => clamp(v, -1, 1);
  return { fwd: one((k("w", "arrowup") ? 1 : 0) - (k("s", "arrowdown") ? 1 : 0) - joy.y), strafe: one((k("d") ? 1 : 0) - (k("a") ? 1 : 0) + joy.x), turn: (k("arrowleft", "q") ? 1 : 0) - (k("arrowright", "e") ? 1 : 0) };
}

// ---- the camera at eye level -----------------------------------------------------------------------------------------------------
/** A very small up and down sway while walking (none when reduced motion is on). Returns the extra height. */
export const bobAt = (step, reduced) => (reduced ? 0 : Math.sin(step * 2.6) * 0.03);
/** The eye position and the point it looks at. */
export function eyeCamera(w, reduced = false) {
  const eye = [w.x, EYE + bobAt(w.step, reduced), w.z]; const cp = Math.cos(w.pitch);
  const dir = [Math.sin(w.yaw) * cp, Math.sin(w.pitch), Math.cos(w.yaw) * cp]; return { eye, target: [eye[0] + dir[0], eye[1] + dir[1], eye[2] + dir[2]], dir };
}
export const walkView = (w, reduced) => { const c = eyeCamera(w, reduced); return lookAt(c.eye, c.target); };
export const walkProj = (aspect) => perspective(WALK_FOV, aspect, NEAR, FAR);

// ---- places nearby ----------------------------------------------------------------------------------------------------------------
/** The place whose door is nearest, if the walker is within `ENTER_R` of it: { id, d } or null. */
export function nearDoor(x, z) {
  let best = null; for (const id of Object.keys(DOOR)) { const p = doorOf(id), d = Math.hypot(p.x - x, p.z - z); if (d <= ENTER_R && (!best || d < best.d)) best = { id, d }; } return best;
}
/** Places within `SIGN_R` of the walker, nearest first: [{ id, d }]. */
export const placesNear = (x, z, r = SIGN_R) => Object.keys(POS).map((id) => ({ id, d: Math.hypot(POS[id].x - x, POS[id].z - z) })).filter((p) => p.d <= r).sort((a, b) => a.d - b.d);
/** Where a walk starts for a place: a free spot a little in front of its door, looking at the building. */
export function startFor(id, solids) { const d = doorOf(id); const s = freeSpot(d.x, d.z + 2.5, solids); return newWalker(s.x, s.z, Math.PI); }
/** A walk that starts where the character stands (moved to the nearest free spot) and looks towards the place `faceId`. */
export function startAt(x, z, faceId, solids) { const s = freeSpot(x, z, solids); const f = POS[faceId] ?? { x: s.x, z: s.z + 1 }; return newWalker(s.x, s.z, Math.atan2(f.x - s.x, f.z - s.z)); }
