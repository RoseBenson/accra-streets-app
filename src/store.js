// Browser storage. Everything stays in this browser; nothing is sent anywhere. If the browser blocks storage the app still works for the visit.
import { newData, parseImport, exportJson } from "./core.js";
export const KEY = "accrastreets.v1";
let memory = null;
export let persistent = true;
function read() { try { const raw = localStorage.getItem(KEY); if (!raw) return newData(); const r = parseImport(raw); return r.ok ? r.data : newData(); } catch { return null; } }
export function load() { if (memory) return memory; const s = read(); if (s) return (memory = s); persistent = false; return (memory = newData()); }
export function save(data) { memory = data; if (!persistent) return false; try { localStorage.setItem(KEY, exportJson(data)); return true; } catch { persistent = false; return false; } }
export function wipe() { memory = newData(); try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } return memory; }
