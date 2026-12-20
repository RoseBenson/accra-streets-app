// "Read to me" with the device's LOCAL voices only (localService === true), so nothing is ever sent to a cloud voice. Used for English text only.
// Twi, Ga and Ewe are never spoken by a computer voice: community recordings can be added later (see audio/README.txt). If no local voice exists the button is hidden.
export const supported = () => typeof speechSynthesis !== "undefined" && typeof SpeechSynthesisUtterance !== "undefined";
export const localVoices = () => (supported() ? speechSynthesis.getVoices().filter((v) => v.localService === true) : []);
export const pickVoice = () => { const vs = localVoices(); return vs.find((v) => /^en-GB/i.test(v.lang)) ?? vs.find((v) => /^en-GH|^en-NG/i.test(v.lang)) ?? vs.find((v) => /^en/i.test(v.lang)) ?? null; };
export function whenVoices(ms = 1500) {
  return new Promise((res) => { if (!supported()) return res([]); const have = localVoices(); if (have.length) return res(have); let done = false; const fin = () => { if (!done) { done = true; res(localVoices()); } }; speechSynthesis.addEventListener?.("voiceschanged", fin, { once: true }); setTimeout(fin, ms); });
}
export const stop = () => { if (supported()) speechSynthesis.cancel(); };
export function say(text, rate = 0.95) { const v = pickVoice(); if (!v) return false; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = rate; speechSynthesis.speak(u); return true; }
