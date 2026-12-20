// Rhythm and clapping game logic for the Arts Centre, with NO DOM and no sound. Beats are numbered from 1. The game works with the eyes alone:
// the page shows big beat markers, and sound (Web Audio, off until the child switches it on) only adds to them.
export const BEATS = 12;
export const STEPS = [2, 3, 4, 5];
/** The beats a clapper claps on when clapping every `step` beats: step, 2×step, 3×step … up to `total`. */
export const targetBeats = (step, total = BEATS) => Array.from({ length: Math.floor(total / step) }, (_, i) => (i + 1) * step);
/** The next beat number, going round from the last beat back to 1. */
export const nextBeat = (beat, total = BEATS) => (beat % total) + 1;
/** Mark a round: which clap beats were hit, missed, or clapped by mistake. Stars: 3 for perfect, 2 for at most one slip, 1 for trying. */
export function scoreRound(step, claps, total = BEATS) {
  const want = new Set(targetBeats(step, total)); const got = new Set(claps.filter((b) => Number.isInteger(b) && b >= 1 && b <= total));
  const hits = [...want].filter((b) => got.has(b)).length, missed = want.size - hits, extra = [...got].filter((b) => !want.has(b)).length;
  const slips = missed + extra; return { hits, missed, extra, perfect: slips === 0, stars: slips === 0 ? 3 : slips <= 1 ? 2 : 1 };
}
/** Fractions of a bar of 4 beats: whole, halves and quarters, as the beats that get a clap. */
export const BAR = 4;
export const FRACTIONS = [{ den: 1, name: "Whole", words: "1 clap in the bar" }, { den: 2, name: "Halves", words: "2 claps in the bar" }, { den: 4, name: "Quarters", words: "4 claps in the bar" }];
export const fractionBeats = (den, bar = BAR) => Array.from({ length: den }, (_, i) => 1 + (i * bar) / den);
/** A sound frequency for a beat (Hz): a plain, warm tone, and a higher one on the first beat of a bar. */
export const toneFor = (beat, bar = BAR) => ((beat - 1) % bar === 0 ? 440 : 330);
