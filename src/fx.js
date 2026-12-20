// Small effects: number count-ups, the warm golden reward burst, and page transitions. All are skipped for reduced motion and Light mode, and none
// ever hides information: the final numbers are always in the page text.
import { h } from "./ui.js";
import { lightOn } from "./prefs.js";
import { ctx } from "./ctx.js";

export const motionOk = () => !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) && !(ctx.data && lightOn(ctx.data.settings));
/** Count a number up to `to` (whole numbers) inside `el`, using `fmt` to show it. The first and last texts are exact. */
export function countUp(el, to, fmt = String, ms = 800) {
  el.textContent = fmt(to); if (!motionOk() || to <= 0) return; const t0 = performance.now(); el.textContent = fmt(0);
  const step = (now) => { const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3); el.textContent = fmt(Math.round(to * e)); if (t < 1) requestAnimationFrame(step); else el.textContent = fmt(to); }; requestAnimationFrame(step);
}
/** Warm glowing coins and fireflies rising round a card (decorative). Returns the layer element. */
export function celebrate(host, { coins = 14, flies = 10 } = {}) {
  if (!motionOk()) return null; const layer = h("div", { class: "burst", "aria-hidden": "true" });
  for (let i = 0; i < coins; i++) layer.append(h("i", { class: "bcoin", style: `--x:${Math.round(((i + 0.5) / coins) * 100)}%;--d:${(i % 7) * 0.12}s;--s:${0.8 + (i % 4) * 0.15}` }));
  for (let i = 0; i < flies; i++) layer.append(h("i", { class: "bfly", style: `--x:${Math.round(((i * 37) % 100))}%;--d:${(i % 5) * 0.3}s;--y:${20 + ((i * 13) % 50)}%` }));
  host.append(layer); setTimeout(() => layer.remove(), 4200); return layer;
}
let vt = null;
/** Run `paint` inside a View Transition when the browser has them and motion is welcome, otherwise just run it. */
export function transition(paint, enabled = true) {
  const doc = document;
  if (!enabled || typeof doc.startViewTransition !== "function" || doc.visibilityState !== "visible" || !motionOk()) return paint();
  try { vt?.skipTransition?.(); vt = doc.startViewTransition(() => { paint(); }); const quiet = () => {}; vt.ready.catch(quiet); vt.updateCallbackDone.catch(quiet); vt.finished.catch(quiet).finally(() => { vt = null; }); } catch { paint(); }
}
