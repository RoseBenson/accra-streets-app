// Applies look-and-feel choices to the page: theme, text size, Light mode (animation off), and the map's time of day. Pure attribute setting.
import { setVolume } from "./sound.js";
export const SIZES = [0.9, 1, 1.12, 1.28, 1.45];
export const lightOn = (settings) => settings.light === "on" || (settings.light === "auto" && ((navigator.deviceMemory ?? 8) <= 2 || navigator.connection?.saveData === true));
export function mapPhase(settings, date = new Date()) {
  if (settings.mapTime === "day") return "day"; if (settings.mapTime === "night") return "night"; if (settings.mapTime === "golden") return "golden";
  const h = date.getHours() + date.getMinutes() / 60; return h >= 19 || h < 5.5 ? "night" : h >= 17 || h < 7 ? "golden" : "day";
}
/** The theme to paint: "auto" (Golden hour) follows the clock, so evenings turn warm and nights turn dark. */
export const resolvedTheme = (settings, date = new Date()) => (settings.theme === "auto" ? { day: "day", golden: "golden", night: "night" }[mapPhase({ mapTime: "auto" }, date)] : settings.theme);
export function applyPrefs(data) {
  const r = document.documentElement; const s = data.settings;
  r.dataset.theme = resolvedTheme(s); setVolume(s.volume); r.dataset.light = lightOn(s) ? "on" : "off"; r.style.setProperty("--ts", String(SIZES[(s.size ?? 3) - 1] ?? 1.12)); r.dataset.reviewer = s.reviewer ? "on" : "off";
}
