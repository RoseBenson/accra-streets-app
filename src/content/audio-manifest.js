// Community recordings, added later. Put an audio file in the audio/ folder and list it here by the language string's id, for example:
//   "lang-tw-akwaaba": { file: "audio/tw-akwaaba.mp3", by: "Name of the speaker", consent: true }
// The app plays it beside the word when it is listed. NO recordings are included yet, and no computer voice is ever used for Twi, Ga or Ewe.
export const AUDIO = {};
export const audioFor = (id) => (Object.hasOwn(AUDIO, id) && /^audio\/[\w.-]+\.(mp3|ogg|m4a|wav)$/.test(AUDIO[id]?.file ?? "") ? AUDIO[id] : null);
