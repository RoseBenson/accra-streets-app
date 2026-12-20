// The language layer. Twi (Akan) greetings and number words shown beside the English. The author is NOT a reliable source for Twi, Ga or Ewe:
// every string here is from memory, uses plain letters only (no special characters, no tone marks), and is FLAGGED for a Ghanaian
// reviewer to correct. Ga and Ewe packs are empty and ready to fill. No text-to-speech is ever used for these languages.
// To add or correct a string, edit it here, keep `needsReview: true` until a reviewer has checked it, then set status to "approved".
export const LANGS = [{ id: "tw", name: "Twi (Akan)" }, { id: "ga", name: "Ga" }, { id: "ee", name: "Ewe" }];
const NOTE = "Written from memory without special letters or tone marks. Please check the spelling, the special letters and the tone marks.";
const s = (id, text, english, extra = {}) => ({ id: "lang-tw-" + id, lang: "tw", text, english, needsReview: true, reviewNote: NOTE, audio: null, ...extra });
// Akan day names, as widely known, in plain letters: [weekday number (0 = Sunday), weekday, boy's name, girl's name]. Added in round two and FLAGGED.
const DAY_ROWS = [[0, "Sunday", "Kwasi", "Akosua"], [1, "Monday", "Kwadwo", "Adwoa"], [2, "Tuesday", "Kwabena", "Abena"], [3, "Wednesday", "Kweku", "Akua"], [4, "Thursday", "Yaw", "Yaa"], [5, "Friday", "Kofi", "Afua"], [6, "Saturday", "Kwame", "Ama"]];
export const STRINGS = [
  s("akwaaba", "Akwaaba", "Welcome"), s("medaase", "Medaase", "Thank you"), s("maakye", "Maakye", "Good morning"),
  s("maaha", "Maaha", "Good afternoon"), s("maadwo", "Maadwo", "Good evening"),
  ...DAY_ROWS.flatMap(([i, d, boy, girl]) => [s("day" + i + "b", boy, "the day name for a boy born on a " + d), s("day" + i + "g", girl, "the day name for a girl born on a " + d)]),
  s("n1", "baako", "one"), s("n2", "mmienu", "two"), s("n3", "mmiensa", "three"), s("n4", "anan", "four"), s("n5", "anum", "five"),
  s("n6", "nsia", "six"), s("n7", "nson", "seven"), s("n8", "nwotwe", "eight"), s("n9", "nkron", "nine"), s("n10", "edu", "ten"),
];
export const PACKS = { tw: STRINGS, ga: [], ee: [] };
export const stringById = (id) => STRINGS.find((x) => x.id === id);
/** Twi number word for 1 to 10, or null. */
export const twiNumber = (n) => (n >= 1 && n <= 10 ? stringById("lang-tw-n" + n) : null);
export const WORDS_OF_THE_DAY = ["lang-tw-akwaaba", "lang-tw-medaase", "lang-tw-maakye"];
/** Greeting for the time of day: Maakye (morning, reviewed), Maaha (afternoon) and Maadwo (evening) are the Twi words, with the English beside them. */
export function greetingFor(hour) { const id = hour < 12 ? "lang-tw-maakye" : hour < 17 ? "lang-tw-maaha" : "lang-tw-maadwo"; const s = stringById(id); return { ...s, id, hello: s.text, english: s.english }; }
/** The Akan day names for a weekday number (0 = Sunday), or null. */
export function dayNames(day) { const r = DAY_ROWS[day]; return r ? { day: r[1], boy: stringById("lang-tw-day" + day + "b"), girl: stringById("lang-tw-day" + day + "g") } : null; }
export const DAY_ROW_COUNT = DAY_ROWS.length;
