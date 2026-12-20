// The orbit camera for the 3D map, with no DOM. It looks at a point on the ground (tx, tz) from a distance, a heading (yaw) and a tilt (pitch).
// Pure functions that change a plain state object, so the clamping, panning and inertia can be tested exactly.
import { clamp, lookAt, perspective, multiply } from "./math.js";

export const FOV = (42 * Math.PI) / 180;
export const LIMITS = { x: [-4, 104], z: [-4, 100], pitch: [0.32, 1.25], dist: [16, 150] };
export const HOME = { tx: 50, tz: 52, yaw: 0.28, pitch: 0.95, dist: 112 };
/** The home view for a screen shape: far enough to see most of the town, closer on tall phone screens (where the sides are cropped). */
export const homeFor = (aspect) => ({ ...HOME, dist: clamp(60 / (Math.tan(FOV / 2) * Math.min(Math.max(aspect, 0.5), 1.25)), 96, 140) });
export const newCamera = (o = {}) => ({ ...HOME, vx: 0, vz: 0, vyaw: 0, vzoom: 0, ...o });
/** Keep the camera somewhere the child cannot get lost. Returns the same object. */
export function clampCamera(c) {
  c.tx = clamp(c.tx, ...LIMITS.x); c.tz = clamp(c.tz, ...LIMITS.z); c.pitch = clamp(c.pitch, ...LIMITS.pitch); c.dist = clamp(c.dist, ...LIMITS.dist);
  c.yaw = ((c.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return c;
}
/** Where the camera's eye is, in world space. */
export const eyeOf = (c) => [c.tx + Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist, Math.sin(c.pitch) * c.dist, c.tz + Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist];
export const viewMatrix = (c) => lookAt(eyeOf(c), [c.tx, 0, c.tz]);
export const projMatrix = (c, aspect) => perspective(FOV, aspect, 3, 420);
export const viewProj = (c, aspect) => multiply(projMatrix(c, aspect), viewMatrix(c));
/** Ground units covered by one screen pixel at the target, for a screen `h` pixels high. */
export const unitsPerPixel = (c, h) => (2 * c.dist * Math.tan(FOV / 2)) / Math.max(1, h);
/** Drag the ground by (dx, dy) pixels: the world follows the finger. Also records the speed for inertia (per second, given dt). */
export function panBy(c, dx, dy, h, dt = 0) {
  const s = unitsPerPixel(c, h), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), sy = s / Math.max(0.35, Math.sin(c.pitch));
  const mx = -dx * s * rx + dy * sy * fx, mz = -dx * s * rz + dy * sy * fz; c.tx += mx; c.tz += mz;
  if (dt > 0) { c.vx = mx / dt; c.vz = mz / dt; } return clampCamera(c);
}
/** Turn and tilt by a drag of (dx, dy) pixels. */
export function orbitBy(c, dx, dy) { c.yaw -= dx * 0.006; c.pitch += dy * 0.004; return clampCamera(c); }
/** Zoom by a factor (below 1 comes closer). */
export function zoomBy(c, factor) { c.dist *= factor; return clampCamera(c); }
/** Let a flick keep gliding and slow to a stop. Returns true while it is still moving. */
export function stepInertia(c, dt, friction = 5) {
  const k = Math.exp(-friction * dt); c.tx += c.vx * dt; c.tz += c.vz * dt; c.vx *= k; c.vz *= k; clampCamera(c);
  if (Math.hypot(c.vx, c.vz) < 0.4) { c.vx = c.vz = 0; return false; } return true;
}
const angleDiff = (a, b) => ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
/** Glide the camera towards a goal (any of tx, tz, yaw, pitch, dist), frame-rate independent. `rate` is how quickly (per second). Returns true while still moving. */
export function approach(c, goal, dt, rate = 4) {
  const k = 1 - Math.exp(-rate * dt); let moving = false;
  for (const key of ["tx", "tz", "pitch", "dist"]) if (goal[key] !== undefined) { const d = goal[key] - c[key]; if (Math.abs(d) > 0.01) moving = true; c[key] += d * k; }
  if (goal.yaw !== undefined) { const d = angleDiff(c.yaw, goal.yaw); if (Math.abs(d) > 0.002) moving = true; c.yaw += d * k; }
  clampCamera(c); return moving;
}
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** The camera for the opening fly-in at progress t (0 to 1): high over the sea, sweeping down to the home view. */
export function flyInAt(t, home = HOME) {
  const e = easeInOut(clamp(t, 0, 1)); const from = { tx: 30, tz: 96, yaw: -1.1, pitch: 0.5, dist: 125 };
  return clampCamera(newCamera({ tx: from.tx + (home.tx - from.tx) * e, tz: from.tz + (home.tz - from.tz) * e, yaw: from.yaw + (home.yaw - from.yaw) * e, pitch: from.pitch + (home.pitch - from.pitch) * e, dist: from.dist + (home.dist - from.dist) * e }));
}
/** Keyboard control: returns true when the key was a camera key (so the page can stop it scrolling). Arrow keys pan, + and - zoom, [ and ] turn, Home recentres. */
export function keyMove(c, key, h = 600) {
  const px = 60; switch (key) {
    case "ArrowLeft": panBy(c, px, 0, h); return true; case "ArrowRight": panBy(c, -px, 0, h); return true;
    case "ArrowUp": panBy(c, 0, px, h); return true; case "ArrowDown": panBy(c, 0, -px, h); return true;
    case "+": case "=": zoomBy(c, 0.8); return true; case "-": case "_": zoomBy(c, 1.25); return true;
    case "[": c.yaw += 0.3; clampCamera(c); return true; case "]": c.yaw -= 0.3; clampCamera(c); return true;
    default: return false;
  }
}
/** How big to draw the player's character: a little oversized so it can be found, growing as the camera moves away (map units). */
export const charScale = (dist) => clamp(dist * 0.034, 2.6, 6);
