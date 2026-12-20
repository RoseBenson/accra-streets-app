// Which map to show, decided by plain rules with no DOM so it can be tested: the 3D map, or the simple illustrated SVG map.
/** pref is "auto", "3d" or "simple". lightOn is the Light mode state. Returns { mode: "3d" | "simple", reason }. */
export function chooseMap({ pref = "auto", webgl = true, lightOn = false, saveData = false, deviceMemory = 8 } = {}) {
  if (pref === "simple") return { mode: "simple", reason: "chosen" };
  if (!webgl) return { mode: "simple", reason: "no-webgl" };
  if (pref === "3d") return { mode: "3d", reason: "chosen" };
  if (lightOn) return { mode: "simple", reason: "light" };
  if (saveData) return { mode: "simple", reason: "save-data" };
  if (deviceMemory <= 1) return { mode: "simple", reason: "low-memory" };
  return { mode: "3d", reason: "auto" };
}
export const REASONS = { chosen: "You chose this map.", "no-webgl": "This phone cannot draw the 3D map, so the simple map is shown.", light: "Light mode is on, so the simple map is shown.", "save-data": "Data saver is on, so the simple map is shown.", "low-memory": "This phone has little memory, so the simple map is shown.", auto: "", failed: "The 3D map could not start, so the simple map is shown." };
/** How hard to work: frames a second and the largest pixel ratio, lower on low-memory phones. */
export function budget({ deviceMemory = 8, saveData = false, lightOn = false } = {}) {
  const low = deviceMemory <= 2 || saveData || lightOn; return { fps: low ? 30 : 60, idleFps: low ? 12 : 24, dpr: low ? 1 : 1.5 };
}
