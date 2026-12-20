// The mastery model, a transparent Leitner box system, one box (1 to 5) per skill. A right first try moves a skill up a box and out of the
// way for longer; a miss moves it down one box and never out of the game. Nothing is ever taken away. Boxes map to a mission level.
import { addDays } from "./dates.js";
export const BOX_DAYS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 };
export const MAX_BOX = 5;
export const nextBox = (box, correct) => (correct ? Math.min(MAX_BOX, box + 1) : Math.max(1, box - 1));
export const dueFor = (box, todayIso) => addDays(todayIso, BOX_DAYS[box] ?? 1);
export const review = (box, correct, todayIso) => { const b = nextBox(box, correct); return { box: b, due: dueFor(b, todayIso) }; };
/** Mission level (1 to 3) suggested by a box: boxes 1-2 start easy, 3-4 medium, 5 hard. */
export const levelForBox = (box) => (box >= 5 ? 3 : box >= 3 ? 2 : 1);
export const boxName = (box) => ["", "Just starting", "Getting going", "Growing", "Strong", "Mastered for now"][box] ?? "Just starting";
export const pickDue = (items, todayIso, max = 3) => items.filter((x) => x.due <= todayIso).sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box || a.key.localeCompare(b.key)).slice(0, max);
