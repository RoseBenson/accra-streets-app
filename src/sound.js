// Warm little sounds made in code (no audio files). OFF until a grown-up or the child turns them on. Silent if the browser has no audio. Everything
// that makes a sound also shows something on screen, so nothing depends on hearing. The volume is a setting from 1 to 5.
let actx = null, vol = 0.6, amb = null;
export const setVolume = (v) => { vol = [0, 0.25, 0.45, 0.7, 0.9, 1.15][Math.max(1, Math.min(5, Math.round(v) || 3))]; if (amb) amb.gain.gain.value = 0.05 * vol; };
const SOUNDS = { right: [[523, 0, 0.14], [659, 0.1, 0.14], [784, 0.2, 0.3]], coin: [[1320, 0, 0.08], [1760, 0.07, 0.2]], soft: [[330, 0, 0.25]], star: [[660, 0, 0.12], [880, 0.12, 0.25]],
  clink: [[2093, 0, 0.05], [2637, 0.03, 0.12], [1568, 0.09, 0.18]], step: [[180, 0, 0.05]], arrive: [[523, 0, 0.12], [784, 0.1, 0.12], [1047, 0.2, 0.4]], pop: [[440, 0, 0.06], [660, 0.04, 0.08]] };
const ctxOk = () => { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null; actx ??= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume?.(); return actx; };
export function play(on, name) {
  if (!on) return; try {
    const a = ctxOk(); if (!a) return; const t0 = a.currentTime;
    for (const [f, at, len] of SOUNDS[name] ?? SOUNDS.soft) { const o = a.createOscillator(), g = a.createGain(); o.type = name === "step" ? "sine" : "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(0.07 * vol * (name === "step" ? 0.6 : 1) + 0.0001, t0 + at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len); o.connect(g).connect(a.destination); o.start(t0 + at); o.stop(t0 + at + len + 0.05); }
  } catch { /* no audio available */ }
}
/** A soft town hum (filtered noise) with a little bird now and then. Returns a function that stops it. */
export function ambient(on) {
  if (!on) return () => {}; let stopped = false, timer = 0; try {
    const a = ctxOk(); if (!a) return () => {}; const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(); src.buffer = buf; src.loop = true; const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380; const g = a.createGain(); g.gain.value = 0.05 * vol; src.connect(lp).connect(g).connect(a.destination); src.start(); amb = { gain: g };
    const chirp = () => { if (stopped) return; const t0 = a.currentTime, o = a.createOscillator(), gg = a.createGain(); o.type = "sine"; o.frequency.setValueAtTime(2400, t0); o.frequency.exponentialRampToValueAtTime(3300, t0 + 0.08); gg.gain.setValueAtTime(0.0001, t0); gg.gain.exponentialRampToValueAtTime(0.02 * vol + 0.0001, t0 + 0.02); gg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12); o.connect(gg).connect(a.destination); o.start(t0); o.stop(t0 + 0.15); timer = setTimeout(chirp, 4000 + Math.random() * 6000); };
    timer = setTimeout(chirp, 2500); return () => { stopped = true; clearTimeout(timer); amb = null; try { src.stop(); g.disconnect(); } catch { /* already stopped */ } };
  } catch { return () => {}; }
}
