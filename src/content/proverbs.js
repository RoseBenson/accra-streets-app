// A few very well-known proverbs, in English only. They are widely shared; the origin of each is NOT claimed here and the wording is
// FLAGGED for a Ghanaian reviewer to confirm. The meanings are plain explanations in our own words. No proverb is invented.
export const PROVERBS = [
  { id: "prov-1", level: 1, text: "The one who asks questions does not lose the way.", meaning: "If you ask when you do not know, you find the right path.", wrong: ["Asking questions is rude.", "Only grown-ups may ask questions."] },
  { id: "prov-2", level: 1, text: "When you pray, move your feet.", meaning: "Hoping is not enough. You must also work for what you want.", wrong: ["You should only pray in the dark.", "Prayers are better when you stand still."] },
  { id: "prov-3", level: 2, text: "It takes a whole village to raise a child.", meaning: "Family, neighbours and teachers all help a child grow up well.", wrong: ["Villages are better than cities.", "Children should be raised by one person only."] },
  { id: "prov-4", level: 2, text: "However long the night, the dawn will break.", meaning: "Hard times do not last for ever. Better days will come.", wrong: ["Nights are always very long.", "You should sleep until the dawn."] },
  { id: "prov-5", level: 3, text: "Wisdom is like a baobab tree: no one person can reach all the way around it.", meaning: "Nobody knows everything, so we learn from each other.", wrong: ["Baobab trees are the biggest trees in the world.", "Wise people should hide what they know."] },
];
import { MORE_PROVERBS } from "./more.js";
/** The five reviewed proverbs plus four more added in round two (awaiting review). */
export const ALL_PROVERBS = [...PROVERBS, ...MORE_PROVERBS];
export const proverbOfTheDay = (iso) => ALL_PROVERBS[Math.abs([...iso].reduce((a, c) => a + c.charCodeAt(0), 0)) % ALL_PROVERBS.length];
