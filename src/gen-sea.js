// Mission generators for Jamestown harbour and the storyteller's tree. Story questions come from content/stories.js (original retellings).
import { DAYS, FISH_KINDS } from "./content/items.js";
import { fmtWeight } from "./money.js";
import { STORIES, RHYME_FAMILIES } from "./content/stories.js";
import { PROVERBS } from "./content/proverbs.js";
import { N, C, T } from "./gen-util.js";

export const harbourGroups = (r, level) => {
  const size = level === 3 ? 100 : 10; const n = level === 1 ? r.int(11, 59) : level === 2 ? r.int(100, 399) : r.int(200, 999); const ask = r.next() < 0.6 ? "boxes" : "left"; const kind = r.pick(FISH_KINDS);
  return N(`Uncle Kojo packs ${n} ${kind} into boxes of ${size}. ${ask === "boxes" ? "How many full boxes can he fill?" : "How many are left over, not in a full box?"}`, ask === "boxes" ? Math.floor(n / size) : n % size, "count", { n, size, ask }, [`Count in ${size}s: ${size}, ${size * 2}, ${size * 3}…`, "Stop before you pass the number of fish."], `${n} has ${Math.floor(n / size)} full box${Math.floor(n / size) === 1 ? "" : "es"} of ${size} and ${n % size} left over.`, n <= 60 ? { kind: "items", n, label: kind, groups: Math.ceil(n / 10) } : null, ask === "boxes" ? "boxes" : kind);
};
const POS = ["ones", "tens", "hundreds", "thousands"];
export const harbourPlace = (r, level) => {
  const digits = level + 1; let n, pos; do { n = r.int(10 ** (digits - 1), 10 ** digits - 1); pos = level === 1 ? r.int(0, 1) : r.int(0, digits - 1); } while (Math.floor(n / 10 ** pos) % 10 === 0);
  const d = Math.floor(n / 10 ** pos) % 10;
  return N(`Uncle Kojo's boat caught ${n} fish this month. What is the value of the digit in the ${POS[pos]} place?`, d * 10 ** pos, "count", { n, pos }, [`Find the ${POS[pos]} column, counting from the right.`, `The digit is ${d}. Multiply it by ${10 ** pos}.`], `In ${n}, the ${POS[pos]} digit is ${d}, which is worth ${d * 10 ** pos}.`, { kind: "digits", n }, "");
};
export const harbourRound = (r, level) => {
  const to = [10, 100, 1000][level - 1]; const n = r.int(to + 1, to * 10 - 1); const ans = Math.round(n / to) * to;
  return N(`Round ${n} to the nearest ${to}.`, ans, "count", { n, to }, ["Look at the digit just to the right of the place you are rounding to.", "If it is 5 or more, round up. If it is less than 5, round down."], `${n} is between ${Math.floor(n / to) * to} and ${Math.floor(n / to) * to + to}. It is closer to ${ans}.`, null, "");
};
export const harbourWeight = (r, level) => {
  if (level === 1) { const n = r.int(2, 5), kg = r.int(2, 9); return N(`${n} baskets of fish each weigh ${kg} kg. What is the total weight in kilograms?`, n * kg, "kg", { kind: "times", n, kg }, [`Add ${kg} again for each basket.`, `Or multiply ${n} × ${kg}.`], `${n} × ${kg} = ${n * kg} kg.`, null, "kg"); }
  if (level === 2) { const w = [r.int(5, 30), r.int(5, 30), r.int(5, 30)]; return N(`Three baskets weigh ${w.join(" kg, ")} kg. What is the total weight in kilograms?`, w[0] + w[1] + w[2], "kg", { kind: "add", w }, ["Add the three weights.", "Add the tens first, then the ones."], `${w.join(" + ")} = ${w[0] + w[1] + w[2]} kg.`, null, "kg"); }
  const kg = r.int(1, 4), g = r.pick([250, 500, 750]), n = r.int(2, 4); const each = kg * 1000 + g;
  return N(`One box of fish weighs ${fmtWeight(each)}. ${n} boxes sit on the scale. What is their total weight in grams?`, each * n, "g", { kind: "grams", kg, g, n }, [`Change ${fmtWeight(each)} into grams first (1 kg = 1000 g).`, `Then multiply by ${n}.`], `${fmtWeight(each)} = ${each} g, and ${n} × ${each} = ${each * n} g.`, null, "grams");
};
export const harbourChart = (r, level) => {
  if (level === 1 && r.next() < 0.5) { const n = r.int(3, 14); return N("Uncle Kojo made tally marks for the boats that came in. Each group of five has a line across it. How many boats came in?", n, "count", { kind: "tally", n }, ["Count the groups of five first.", "Then add the single lines."], `${Math.floor(n / 5)} group${Math.floor(n / 5) === 1 ? "" : "s"} of 5 and ${n % 5} more is ${n}.`, { kind: "tally", n }, "boats"); }
  const values = DAYS.map(() => r.int(2, 20)); const labels = [...DAYS]; const chart = { kind: "bars", labels, values, label: "Boxes of fish caught" };
  if (level === 1) { const i = r.int(0, 4); return N(`The bar chart shows boxes of fish caught each day. How many boxes were caught on ${labels[i]}?`, values[i], "count", { kind: "read", labels, values, i }, ["Find the day along the bottom.", "Follow the bar up and read the number."], `The ${labels[i]} bar reaches ${values[i]}.`, chart, "boxes"); }
  if (level === 2) { let i = r.int(0, 4), j = r.int(0, 4); while (values[i] === values[j]) { j = (j + 1) % 5; if (j === i) { values[i] += 1; } } const hi = Math.max(values[i], values[j]), lo = Math.min(values[i], values[j]); return N(`How many more boxes were caught on the day with the taller bar of ${labels[i]} and ${labels[j]}?`, hi - lo, "count", { kind: "diff", labels, values, i, j }, ["Read both bars.", "Take the smaller number away from the bigger one."], `${hi} − ${lo} = ${hi - lo}.`, { ...chart, values }, "boxes"); }
  return N("How many boxes of fish were caught in all five days?", values.reduce((a, b) => a + b, 0), "count", { kind: "total", labels, values }, ["Read every bar.", "Add all five numbers together."], `${values.join(" + ")} = ${values.reduce((a, b) => a + b, 0)}.`, chart, "boxes");
};

// ---- Storyteller -------------------------------------------------------------------------------------------------------------------
const storyPool = (level) => { const p = STORIES.filter((s) => (level === 1 ? s.level === 1 : level === 2 ? s.level <= 2 && s.level >= 1 : s.level >= 2)); return p.length ? p : STORIES; };
export const storyRead = (r, level) => {
  const s = r.pick(storyPool(level)); const qi = level === 3 ? 2 : r.int(0, 2); const q = s.questions[qi]; const correct = q.opts[q.a];
  return C(r, q.q, correct, q.opts.filter((_, k) => k !== q.a), { story: s.id, q: qi }, ["Read the story again slowly.", "Look for the part of the story that answers the question."], `The story says: ${correct}.`, { kind: "story", id: s.id });
};
export const storyOrder = (r, level) => {
  const s = r.pick(storyPool(level)); const idx = level === 1 ? [0, 2, 4] : level === 2 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4]; const seq = idx.map((i) => s.events[i]);
  const options = r.shuffle(seq); const answerOrder = seq.map((e) => options.indexOf(e));
  return { type: "order", prompt: `Put the events from “${s.title}” in the order they happened. Tap them one by one.`, options, answerOrder, answer: answerOrder, facts: { story: s.id, idx }, hints: ["What happened first in the story?", "Ask yourself what happened next, and next."], explain: `The order was: ${seq.join(" ")}`, visual: { kind: "story", id: s.id } };
};
export const storyVocab = (r, level) => {
  const s = r.pick(storyPool(level)); const v = r.pick(s.vocab); const others = STORIES.flatMap((x) => x.vocab).filter((x) => x.w !== v.w);
  if (level < 3) { const wrong = r.sample(others, 2); return C(r, `In the story “${s.title}”, what does the word “${v.w}” mean?`, v.m, wrong.map((w) => w.m), { word: v.w, mode: "meaning" }, ["Read the sentence where the word appears.", "Which meaning fits the story?"], `“${v.w}” means ${v.m}.`, { kind: "story", id: s.id }); }
  const wrong = r.sample(others, 2); return C(r, `Which word from “${s.title}” means: ${v.m}?`, v.w, wrong.map((w) => w.w), { word: v.w, mode: "word" }, ["Read the meaning slowly.", "Which of the words matches it?"], `“${v.w}” means ${v.m}.`, null);
};
export const storySpell = (r, level) => {
  const all = STORIES.flatMap((s) => s.spell); const pool = all.filter((w) => (level === 1 ? w.w.length <= 4 : level === 2 ? w.w.length === 5 : w.w.length >= 6)); const w = r.pick(pool.length ? pool : all);
  return T(`Spell the word that fits: ${w.clue}. It has ${w.w.length} letters and starts with “${w.w[0]}”.`, w.w, { word: w.w }, [`Say the word slowly and write each sound.`, `The first two letters are “${w.w.slice(0, 2)}”.`], `The word is “${w.w}”.`, null);
};
export const storyProverb = (r, level) => {
  const p = r.pick(PROVERBS.filter((x) => x.level <= level && (level === 3 ? x.level >= 2 : level === 2 ? x.level >= 1 : true)));
  return C(r, `Maame Serwaa's proverb: “${p.text}” What does it mean?`, p.meaning, p.wrong, { id: p.id }, ["Think about the picture the words make.", "What lesson could it teach?"], `The proverb means: ${p.meaning}`, null);
};
export const storyRhyme = (r, level) => {
  const fams = RHYME_FAMILIES.filter((f) => f.level === level); const fam = r.pick(fams); const word = r.pick(fam.words); const correct = r.pick(fam.words.filter((w) => w !== word));
  const others = RHYME_FAMILIES.filter((f) => f !== fam && f.level <= level).flatMap((f) => f.words); const wrong = r.sample(others, 2);
  return C(r, `Which word rhymes with “${word}”?`, correct, wrong, { word, correct, family: fam.words }, ["Say each word out loud. Listen to the ending.", "Rhyming words end with the same sound."], `“${word}” and “${correct}” end with the same sound.`, null);
};
