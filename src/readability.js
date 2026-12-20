// A simple Flesch-Kincaid grade level, with no DOM. It counts sentences, words and syllables (by a common rule of thumb), so child-facing text
// can be kept easy. It is a rough guide, not a promise.
export const words = (s) => String(s).toLowerCase().match(/[a-z']+/g) ?? [];
export function syllables(w) {
  w = w.toLowerCase().replace(/[^a-z]/g, ""); if (!w) return 0; if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, ""); const m = w.match(/[aeiouy]{1,2}/g); return Math.max(1, m ? m.length : 1);
}
export const sentences = (s) => Math.max(1, (String(s).match(/[.!?]+(\s|$)/g) ?? []).length);
/** Flesch-Kincaid grade level: 0.39 × words per sentence + 11.8 × syllables per word − 15.59. */
export function fkGrade(text) {
  const w = words(text); if (!w.length) return 0; const syl = w.reduce((a, x) => a + syllables(x), 0);
  return 0.39 * (w.length / sentences(text)) + 11.8 * (syl / w.length) - 15.59;
}
