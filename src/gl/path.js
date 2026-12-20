// Moving things along lines (roads), with no DOM: a character walking a route, a trotro driving back and forth, people strolling.
import { dist } from "../world.js";
import { clamp } from "./math.js";

/** Cumulative length at each point of a line of { x, z }. */
export const cumulative = (pts) => { const out = [0]; for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + dist(pts[i - 1], pts[i])); return out; };
export const lineLength = (pts) => (pts.length ? cumulative(pts).at(-1) : 0);
/** The point `d` units along a line (clamped to its ends), and the heading to face (radians, 0 faces +z, so a turn of +pi/2 faces +x). */
export function pointAt(pts, d, cum = cumulative(pts)) {
  if (pts.length === 1) return { x: pts[0].x, z: pts[0].z, heading: 0, seg: 0 };
  const total = cum.at(-1), x = clamp(d, 0, total); let i = 1; while (i < pts.length - 1 && cum[i] < x) i++;
  const a = pts[i - 1], b = pts[i], len = cum[i] - cum[i - 1] || 1, t = (x - cum[i - 1]) / len;
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, heading: Math.atan2(b.x - a.x, b.z - a.z), seg: i - 1 };
}
/** Round the corners of a line (Chaikin cutting), keeping both ends, so a walker turns smoothly. */
export function smoothLine(pts, rounds = 2) {
  let p = pts; for (let r = 0; r < rounds; r++) { if (p.length < 3) break; const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; q.push({ x: a.x * 0.75 + b.x * 0.25, z: a.z * 0.75 + b.z * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, z: a.z * 0.25 + b.z * 0.75 }); } q.push(p.at(-1)); p = q; }
  return p;
}
/** A walk along a route at `speed` units a second, `t` seconds in. A smooth start and stop. { x, z, heading, done, progress } */
export function walkAt(route, speed, t) {
  const cum = cumulative(route), total = cum.at(-1), dur = total / speed, u = dur > 0 ? clamp(t / dur, 0, 1) : 1;
  const ease = 0.05, k = 1 / (1 - ease); // speed up over the first 5% of the time, slow over the last 5%, steady between (distance is continuous)
  const s = u < ease ? (k * u * u) / (2 * ease) : u > 1 - ease ? 1 - (k * (1 - u) * (1 - u)) / (2 * ease) : k * (u - ease / 2);
  const p = pointAt(route, clamp(s, 0, 1) * total, cum); return { x: p.x, z: p.z, heading: p.heading, done: u >= 1, progress: u, duration: dur };
}
/** A vehicle that drives along a line to the end, waits `dwell` seconds, comes back, waits, and repeats. { x, z, heading, stopped } */
export function pingPong(pts, speed, dwell, t) {
  const cum = cumulative(pts), total = cum.at(-1), leg = total / speed, period = 2 * (leg + dwell); const m = ((t % period) + period) % period;
  if (m < dwell) return { ...pointAt(pts, 0, cum), stopped: true };
  if (m < dwell + leg) return { ...pointAt(pts, (m - dwell) * speed, cum), stopped: false };
  if (m < 2 * dwell + leg) { const p = pointAt(pts, total, cum); return { ...p, stopped: true }; }
  const p = pointAt(pts, total - (m - 2 * dwell - leg) * speed, cum); return { ...p, heading: p.heading + Math.PI, stopped: false };
}
/** Cut a route short where it first comes within `r` of the point `c`, so a walker stops at the edge of a place instead of walking into the building.
 * A route that starts inside the circle becomes a single point (no walk). */
export function trimRoute(pts, c, r) {
  if (!pts.length) return pts; if (dist(pts[0], c) <= r) return [pts[0]]; const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i]; if (dist(b, c) > r) { out.push(b); continue; }
    const dx = b.x - a.x, dz = b.z - a.z, fx = a.x - c.x, fz = a.z - c.z, A = dx * dx + dz * dz, B = 2 * (fx * dx + fz * dz), C = fx * fx + fz * fz - r * r, disc = Math.max(0, B * B - 4 * A * C);
    const t = A > 0 ? clamp((-B - Math.sqrt(disc)) / (2 * A), 0, 1) : 1; out.push({ x: a.x + dx * t, z: a.z + dz * t }); break;
  }
  return out;
}
