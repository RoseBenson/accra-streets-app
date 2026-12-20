// Mission generators for Arts Centre rhythm (clapping patterns, multiples and fractions of a bar) and for more of the storyteller's tree
// (all ten tales, riddles, finish-the-rhyme and more proverbs). Rhythm questions work with the eyes only, so they never need sound.
import { ALL_STORIES } from "./content/stories.js";
import { ALL_PROVERBS } from "./content/proverbs.js";
import { MORE_PROVERBS, RIDDLES, RHYMES } from "./content/more.js";
import { N, C } from "./gen-util.js";

// ---- Arts Centre rhythm -----------------------------------------------------------------------------------------------------------
const CLAP = "a clap", REST = "a rest";
const ord = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
export const artsRhythm = (r, level) => {
  let unit;
  if (level === 1) unit = [1, 0]; else { do unit = Array.from({ length: level === 2 ? r.int(3, 4) : r.int(4, 5) }, () => (r.next() < 0.5 ? 1 : 0)); while (!unit.includes(1) || !unit.includes(0)); }
  const shown = level === 1 ? 5 : r.int(6, 8); const pos = level === 3 ? r.int(11, 16) : shown + 1; const ans = unit[(pos - 1) % unit.length] ? CLAP : REST;
  const prompt = level === 3 ? `Nana Akua keeps clapping the same pattern. Will beat ${pos} be a clap or a rest?` : "Nana Akua claps a pattern. Look at the beats so far. What comes next?";
  return { type: "choice", prompt, options: [CLAP, REST], answer: ans === CLAP ? 0 : 1, facts: { unit, shown, pos }, hints: ["Find the part that repeats. Say it out loud: clap, rest…", level === 3 ? `Keep counting on until you reach beat ${pos}.` : "The same beats repeat in the same order."], explain: `The pattern repeats every ${unit.length} beats, so beat ${pos} is ${ans}.`, visual: { kind: "beats", seq: Array.from({ length: shown }, (_, k) => unit[k % unit.length]), more: true, numbers: true } };
};
export const artsClap = (r, level) => {
  if (level === 1) { const step = r.pick([2, 5, 10]), n = r.int(3, 8); return N(`Nana Akua claps on every ${ord(step)} beat: beat ${step}, beat ${step * 2}, beat ${step * 3} and so on. On which beat is her ${ord(n)} clap?`, step * n, "count", { kind: "nth", step, n }, [`Count in ${step}s, ${n} times.`, `Multiply ${n} × ${step}.`], `${n} × ${step} = ${step * n}, so her ${ord(n)} clap is on beat ${step * n}.`, null, "(beat number)"); }
  if (level === 2) { const step = r.pick([3, 4, 5, 6]); const mult = step * r.int(2, 6); const wrong = new Set(); while (wrong.size < 3) { const w = r.int(5, 40); if (w % step !== 0 && w !== mult) wrong.add(w); }
    return C(r, `Nana Akua claps on every ${ord(step)} beat. Which of these beats gets a clap?`, String(mult), [...wrong].map(String), { kind: "is", step }, [`Count in ${step}s: ${step}, ${step * 2}, ${step * 3}…`, `A beat gets a clap if it is in the ${step} times table.`], `${mult} is in the ${step} times table (${mult} ÷ ${step} = ${mult / step}).`, null); }
  const [a, b] = r.pick([[2, 3], [3, 4], [4, 6], [2, 5], [3, 5], [4, 5], [6, 8]]); const lcm = (a * b) / (a === b ? a : (function g(x, y) { return y ? g(y, x % y) : x; })(a, b));
  return N(`Kofi claps on every ${ord(a)} beat and Ama claps on every ${ord(b)} beat. On which beat do they first clap together?`, lcm, "count", { kind: "together", a, b }, [`List Kofi's beats: ${a}, ${a * 2}, ${a * 3}… and Ama's beats: ${b}, ${b * 2}, ${b * 3}…`, "Find the first number that is in both lists."], `The first number in both lists is ${lcm}.`, null, "(beat number)");
};
export const artsBeats = (r, level) => {
  if (level === 1) { const beats = r.pick([3, 4]), bars = r.int(2, 6); return N(`Each bar has ${beats} beats and the drummer claps on every beat. How many claps are there in ${bars} bars?`, beats * bars, "count", { kind: "bars", beats, bars }, [`One bar has ${beats} claps. Add ${beats} for each bar.`, `Multiply ${bars} × ${beats}.`], `${bars} × ${beats} = ${beats * bars} claps.`, null, "claps"); }
  const [den, nums] = r.pick([[2, [1]], [4, [1, 2, 3]], [4, [1, 3]]]); const beats = r.pick([8, 12, 16].filter((b) => b % den === 0)); const num = r.pick(nums);
  if (level === 2) return N(`A bar has ${beats} beats. The drummer claps on ${num}/${den} of the beats. How many beats are claps?`, (beats * num) / den, "count", { kind: "part", beats, num, den }, [`Split ${beats} into ${den} equal parts.`, `One part is ${beats / den}.${num > 1 ? ` Take ${num} parts.` : ""}`], `${beats} ÷ ${den} = ${beats / den}${num > 1 ? `, and ${num} × ${beats / den} = ${(beats * num) / den}` : ""} claps.`, null, "beats");
  return N(`A bar has ${beats} beats. The drummer claps on ${num}/${den} of them and rests on the others. How many beats are rests?`, beats - (beats * num) / den, "count", { kind: "rests", beats, num, den }, [`First find ${num}/${den} of ${beats}.`, "The rests are all the other beats."], `${num}/${den} of ${beats} is ${(beats * num) / den}, and ${beats} − ${(beats * num) / den} = ${beats - (beats * num) / den} rests.`, null, "beats");
};

// ---- More of the storyteller's tree -----------------------------------------------------------------------------------------------
const pool = (level) => { const p = ALL_STORIES.filter((s) => (level === 1 ? s.level === 1 : level === 2 ? s.level <= 2 : s.level >= 2)); return p.length ? p : ALL_STORIES; };
export const taleRead = (r, level) => {
  const s = r.pick(pool(level)); const qi = level === 3 ? 2 : r.int(0, 2); const q = s.questions[qi]; const correct = q.opts[q.a];
  return C(r, q.q, correct, q.opts.filter((_, k) => k !== q.a), { story: s.id, q: qi }, ["Read the story again slowly.", "Look for the part of the story that answers the question."], `The story says: ${correct}.`, { kind: "story", id: s.id });
};
export const taleOrder = (r, level) => {
  const s = r.pick(pool(level)); const idx = level === 1 ? [0, 2, 4] : level === 2 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4]; const seq = idx.map((i) => s.events[i]);
  const options = r.shuffle(seq); const answerOrder = seq.map((e) => options.indexOf(e));
  return { type: "order", prompt: `Put the events from “${s.title}” in the order they happened. Tap them one by one.`, options, answerOrder, answer: answerOrder, facts: { story: s.id, idx }, hints: ["What happened first in the story?", "Ask yourself what happened next, and next."], explain: `The order was: ${seq.join(" ")}`, visual: { kind: "story", id: s.id } };
};
export const taleVocab = (r, level) => {
  const s = r.pick(pool(level)); const v = r.pick(s.vocab); const others = ALL_STORIES.flatMap((x) => x.vocab).filter((x) => x.w !== v.w && x.m !== v.m); const wrong = r.sample(others, 2);
  if (level < 3) return C(r, `In the story “${s.title}”, what does the word “${v.w}” mean?`, v.m, wrong.map((w) => w.m), { word: v.w, mode: "meaning" }, ["Read the sentence where the word appears.", "Which meaning fits the story?"], `“${v.w}” means ${v.m}.`, { kind: "story", id: s.id });
  return C(r, `Which word from “${s.title}” means: ${v.m}?`, v.w, wrong.map((w) => w.w), { word: v.w, mode: "word" }, ["Read the meaning slowly.", "Which of the words matches it?"], `“${v.w}” means ${v.m}.`, null);
};
export const taleSpell = (r, level) => {
  const all = ALL_STORIES.flatMap((s) => s.spell); const p = all.filter((w) => (level === 1 ? w.w.length <= 4 : level === 2 ? w.w.length === 5 : w.w.length >= 6)); const w = r.pick(p.length ? p : all);
  return { type: "text", prompt: `Spell the word from the tales: ${w.clue}. It has ${w.w.length} letters and starts with “${w.w[0]}”.`, answer: w.w, facts: { word: w.w }, hints: ["Say the word slowly and write each sound.", `The first two letters are “${w.w.slice(0, 2)}”.`], explain: `The word is “${w.w}”.`, visual: null };
};
export const storyRiddle = (r, level) => {
  const rd = r.pick(RIDDLES);
  if (level < 3) { const extra = RIDDLES.filter((x) => x.id !== rd.id).map((x) => x.a); const wrong = level === 1 ? rd.wrong : [...rd.wrong, r.pick(extra.filter((a) => !rd.wrong.includes(a) && a !== rd.a))];
    return C(r, `Maame Serwaa asks a riddle: ${rd.q}`, rd.a, wrong, { id: rd.id, mode: "answer" }, ["Think about each word in the riddle, one at a time.", "Which answer fits every part of the riddle?"], `The answer is ${rd.a}.`, null); }
  const others = r.sample(RIDDLES.filter((x) => x.id !== rd.id), 2);
  return C(r, `Which riddle has the answer “${rd.a}”?`, rd.q, others.map((x) => x.q), { id: rd.id, mode: "which" }, [`Think of ${rd.a}. What is it like?`, "Read each riddle and ask: could the answer be this?"], `The riddle for “${rd.a}” is: ${rd.q}`, null);
};
export const storyRhymeFill = (r, level) => {
  const rh = r.pick(RHYMES); const extra = RHYMES.filter((x) => x.id !== rh.id).map((x) => x.a); const wrong = level === 1 ? rh.wrong : [...rh.wrong, r.pick(extra)];
  return C(r, `Finish the rhyme: “${rh.lines[0]} ${rh.lines[1]}”`, rh.a, wrong, { id: rh.id }, ["Say the first line out loud. Listen to the last sound.", "Which word ends with the same sound and makes sense?"], `“${rh.lines[1].replace("___", rh.a)}” rhymes with the first line.`, null);
};
export const storyProverbMore = (r, level) => {
  if (level === 1) { const p = r.pick(ALL_PROVERBS); const others = r.sample(ALL_PROVERBS.filter((x) => x.id !== p.id), 2); return C(r, `Which proverb means: “${p.meaning}”`, p.text, others.map((x) => x.text), { id: p.id, mode: "text" }, ["Read the meaning slowly.", "Which proverb gives that same lesson?"], `The proverb is: ${p.text}`, null); }
  const p = r.pick(level === 2 ? MORE_PROVERBS : ALL_PROVERBS.filter((x) => x.level === 3));
  return C(r, `Maame Serwaa's proverb: “${p.text}” What does it mean?`, p.meaning, p.wrong, { id: p.id, mode: "meaning" }, ["Think about the picture the words make.", "What lesson could it teach?"], `The proverb means: ${p.meaning}`, null);
};
