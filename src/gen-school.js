// Mission generators for the School and the Football pitch (round two). Every answer is a whole number or whole pesewas, and each mission
// carries the plain facts it was built from so the tests can re-compute the answer independently. Team names are made up.
import { SCHOOL_WORDS } from "./content/more.js";
import { TEAMS } from "./content/items.js";
import { fmt } from "./money.js";
import { N, C, T, clock } from "./gen-util.js";

// ---- School -----------------------------------------------------------------------------------------------------------------------
export const schoolTables = (r, level) => {
  const tables = level === 1 ? [2, 5, 10] : level === 2 ? [3, 4, 6] : [7, 8, 9, 11, 12]; const a = r.pick(tables), b = r.int(2, 12); const p = a * b;
  const kind = level === 1 ? "product" : r.pick(level === 2 ? ["product", "missing"] : ["product", "missing", "divide"]);
  if (kind === "product") return N(`Madam Aba asks: what is ${a} × ${b}?`, p, "count", { kind, a, b }, [`Count in ${a}s, ${b} times.`, `Try ${a} × ${b - 1} first, then add ${a} more.`], `${a} × ${b} = ${p}.`, null);
  if (kind === "missing") return N(`Madam Aba asks: ${a} × ? = ${p}. What is the missing number?`, b, "count", { kind, a, p }, [`Count in ${a}s until you reach ${p}.`, `Or ask: how many ${a}s make ${p}?`], `${a} × ${b} = ${p}, so the missing number is ${b}.`, null);
  return N(`Madam Aba asks: what is ${p} ÷ ${a}?`, b, "count", { kind, a, p }, [`Think: ${a} × ? = ${p}.`, `Count in ${a}s until you reach ${p}.`], `${a} × ${b} = ${p}, so ${p} ÷ ${a} = ${b}.`, null);
};
export const schoolArray = (r, level) => {
  if (level < 3) { const rows = level === 1 ? r.int(2, 4) : r.int(3, 6), cols = level === 1 ? r.int(2, 5) : r.int(4, 8); return N(`The classroom has desks in ${rows} rows of ${cols}. How many desks are there?`, rows * cols, "count", { kind: "mul", rows, cols }, ["Count the desks in one row, then count the rows.", `Add ${cols} again for each row, or multiply ${rows} × ${cols}.`], `${rows} × ${cols} = ${rows * cols}.`, { kind: "array", rows, cols, label: "desks" }, "desks"); }
  const per = r.int(4, 9), rows = r.int(3, 8), total = per * rows;
  return N(`There are ${total} chairs in the school hall, set out in equal rows of ${per}. How many rows are there?`, rows, "count", { kind: "rows", total, per }, [`Share ${total} chairs into rows of ${per}.`, `Think: ${per} × ? = ${total}.`], `${total} ÷ ${per} = ${rows} rows.`, null, "rows");
};
export const schoolBonds = (r, level) => {
  const total = level === 1 ? 10 : level === 2 ? 20 : r.pick([100, 100, 1000]); const a = level === 3 ? (total === 100 ? r.int(1, 19) * 5 + r.int(0, 1) * 3 : r.int(1, 19) * 50) : r.int(1, total - 1); const ans = total - a;
  return N(`Number bonds: ${a} + ? = ${total}. What is the missing number?`, ans, "count", { kind: "bond", a, total }, [`How far is it from ${a} up to ${total}?`, `Take ${a} away from ${total}.`], `${a} + ${ans} = ${total}.`, null);
};
export const schoolWord = (r, level) => {
  if (level === 1) { const a = r.int(6, 20), b = r.int(2, 5); return r.next() < 0.5 ? N(`Madam Aba has ${a} pencils. She gives out ${b} more. How many pencils does she have now?`, a + b, "count", { kind: "add", a, b }, ["Does the number get bigger or smaller?", `Add ${b} to ${a}.`], `${a} + ${b} = ${a + b}.`, null, "pencils") : N(`Madam Aba has ${a} pencils. She gives ${b} to the class. How many pencils does she have left?`, a - b, "count", { kind: "sub", a, b }, ["Does the number get bigger or smaller?", `Take ${b} away from ${a}.`], `${a} − ${b} = ${a - b}.`, null, "pencils"); }
  if (level === 2) { const g = r.int(3, 8), per = r.int(3, 9); return r.next() < 0.5 ? N(`The class makes ${g} groups with ${per} children in each group. How many children are there?`, g * per, "count", { kind: "groups", g, per }, [`${g} groups of ${per}: add ${per} for each group.`, `Multiply ${g} × ${per}.`], `${g} × ${per} = ${g * per}.`, null, "children") : N(`${g * per} children sit in ${g} equal groups. How many children are in each group?`, per, "count", { kind: "share", total: g * per, g }, [`Share ${g * per} equally between ${g} groups.`, `Think: ${g} × ? = ${g * per}.`], `${g * per} ÷ ${g} = ${per}.`, null, "children"); }
  if (r.next() < 0.5) { const n = r.int(3, 6), price = r.int(2, 8) * 100, extra = r.pick([50, 150, 250]); return N(`Kwame buys ${n} exercise books at ${fmt(price)} each and a pencil for ${fmt(extra)}. How much does he spend in all?`, n * price + extra, "money", { kind: "two", n, price, extra }, [`First find the cost of the ${n} books.`, "Then add the price of the pencil."], `${n} × ${fmt(price)} = ${fmt(n * price)}, and ${fmt(n * price)} + ${fmt(extra)} = ${fmt(n * price + extra)}.`, null); }
  const rows = r.int(3, 6), per = r.int(5, 8), broken = r.int(2, 6);
  return N(`The classroom has ${rows} rows of ${per} desks. ${broken} desks are broken. How many desks can still be used?`, rows * per - broken, "count", { kind: "rowsminus", rows, per, broken }, [`First find all the desks: ${rows} × ${per}.`, `Then take away the ${broken} broken ones.`], `${rows} × ${per} = ${rows * per}, and ${rows * per} − ${broken} = ${rows * per - broken}.`, null, "desks");
};
export const schoolSpell = (r, level) => {
  const pool = SCHOOL_WORDS.filter((w) => (level === 1 ? w.w.length <= 4 : level === 2 ? w.w.length === 5 : w.w.length >= 6)); const w = r.pick(pool);
  return T(`Spelling bee! Spell the word that fits: ${w.clue}. It has ${w.w.length} letters and starts with “${w.w[0]}”.`, w.w, { word: w.w }, ["Say the word slowly and write each sound.", `The first two letters are “${w.w.slice(0, 2)}”.`], `The word is “${w.w}”.`, null);
};
const at = (min) => clock(Math.floor(min / 60) % 12 || 12, min % 60);
export const schoolTime = (r, level) => {
  if (level === 1) { const h = r.int(7, 10), d = r.int(1, 3); const from = h * 60, to = from + d * 60; const wrong = [to + 60, to - 60, to + 120].filter((x) => x !== to);
    return C(r, `Madam Aba's lesson starts at ${at(from)} and lasts ${d} hour${d === 1 ? "" : "s"}. What time does it end?`, at(to), wrong.map(at), { from, d: d * 60 }, [`Add ${d} hour${d === 1 ? "" : "s"} to ${at(from)}.`, "Each hour moves the short hand on by one number."], `${at(from)} plus ${d} hour${d === 1 ? "" : "s"} is ${at(to)}.`, { kind: "clock", h: h % 12 || 12, m: 0 }); }
  if (level === 2) { const from = r.int(7, 10) * 60 + r.pick([0, 15, 30, 45]), d = r.pick([15, 30, 45]); const to = from + d; const wrong = [to + 15, to - 15, to + 30].filter((x) => x !== to);
    return C(r, `Break time starts at ${at(from)} and lasts ${d} minutes. What time does it end?`, at(to), wrong.map(at), { from, d }, [`Count on ${d} minutes from ${at(from)}.`, "There are 60 minutes in an hour. Go past the hour if you need to."], `${at(from)} plus ${d} minutes is ${at(to)}.`, null); }
  const from = r.int(8, 10) * 60 + r.int(0, 11) * 5, to = from + r.int(4, 18) * 5;
  return N(`Maths class starts at ${at(from)} and ends at ${at(to)}. How many minutes long is the class?`, to - from, "min", { from, to }, ["Count on from the start time to the end time, in fives.", "If you pass a whole hour, count the minutes up to the hour first."], `From ${at(from)} to ${at(to)} is ${to - from} minutes.`, null, "minutes");
};

// ---- Football pitch ---------------------------------------------------------------------------------------------------------------
const short = (t) => t.split(" ")[0];
export const pitchTally = (r, level) => {
  if (level === 1) { const n = r.int(3, 14); return N("Coach Yaw made tally marks for the goals in a match. Each group of five has a line across it. How many goals were scored?", n, "count", { kind: "tally", n }, ["Count the groups of five first.", "Then add the single lines."], `${Math.floor(n / 5)} group${Math.floor(n / 5) === 1 ? "" : "s"} of 5 and ${n % 5} more is ${n}.`, { kind: "tally", n }, "goals"); }
  if (level === 2) { const n1 = r.int(5, 15), n2 = r.int(3, 12), [A, B] = r.sample(TEAMS, 2); return N(`The tally shows the goals scored by the ${A}. The ${B} scored ${n2} goals. How many goals did both teams score altogether?`, n1 + n2, "count", { kind: "tallyadd", n1, n2 }, [`Count the tally first: groups of five, then single lines.`, `Then add the ${B}'s ${n2} goals.`], `${n1} + ${n2} = ${n1 + n2}.`, { kind: "tally", n: n1 }, "goals"); }
  const n = r.int(16, 34); return N("Coach Yaw kept a tally of every goal scored in the school league this term. How many goals is that?", n, "count", { kind: "tally", n }, ["Count the groups of five. Count in fives: 5, 10, 15…", "Then add the single lines."], `${Math.floor(n / 5)} groups of 5 is ${Math.floor(n / 5) * 5}, and ${n % 5} more is ${n}.`, { kind: "tally", n }, "goals");
};
const chartOf = (r, level) => { const teams = r.sample(TEAMS, 5); const values = teams.map(() => r.int(2, 18)); return { teams, labels: teams.map(short), values }; };
export const pitchBars = (r, level) => {
  const { teams, labels, values } = chartOf(r, level); const chart = { kind: "bars", labels, values, label: "Goals scored by each team" };
  if (level === 1) { const i = r.int(0, 4); return N(`The bar chart shows the goals each team scored this term. How many goals did the ${teams[i]} score?`, values[i], "count", { kind: "read", labels, values, i }, ["Find the team along the bottom.", "Follow the bar up and read the number."], `The ${labels[i]} bar reaches ${values[i]}.`, chart, "goals"); }
  if (level === 2) { let i = r.int(0, 4), j = r.int(0, 4); if (i === j) j = (i + 1) % 5; if (values[i] === values[j]) values[j] += 1; const hi = Math.max(values[i], values[j]), lo = Math.min(values[i], values[j]); return N(`How many more goals did the team with the taller bar score, the ${teams[i]} or the ${teams[j]}?`, hi - lo, "count", { kind: "diff", labels, values, i, j }, ["Read both bars.", "Take the smaller number away from the bigger one."], `${hi} − ${lo} = ${hi - lo}.`, { ...chart, values }, "goals"); }
  const top = [...values].sort((a, b) => b - a); return N("How many goals did the two best-scoring teams score altogether?", top[0] + top[1], "count", { kind: "top2", labels, values }, ["Find the two tallest bars.", "Read their numbers and add them."], `The two tallest bars are ${top[0]} and ${top[1]}, and ${top[0]} + ${top[1]} = ${top[0] + top[1]}.`, chart, "goals");
};
export const pitchHeights = (r, level) => {
  const scale = level === 1 ? 1 : level === 2 ? 2 : 5; let values, heights, correct, w;
  do {
    values = Array.from({ length: 5 }, () => r.int(1, level === 3 ? 8 : level === 2 ? 6 : 9) * scale); heights = values.map((v) => v / scale); correct = heights.join(", ");
    const sw = [...heights]; [sw[0], sw[1]] = [sw[1], sw[0]]; w = [...new Set([[...heights].reverse().join(", "), [...heights].sort((a, b) => a - b).join(", "), sw.join(", "), values.join(", ")])].filter((x) => x !== correct);
  } while (w.length < 2); const prompt = level === 1 ? `A team scored ${values.join(", ")} goals in five matches. You draw one bar for each match. Which list gives the heights of the bars, in order?` : `A team scored ${values.join(", ")} goals in five matches. On your chart each square stands for ${scale} goals. How many squares tall is each bar, in order?`;
  return C(r, prompt, correct, r.sample(w, 2), { values, scale }, level === 1 ? ["Each bar is as tall as the number of goals.", "Keep the matches in the same order as the goals."] : [`Divide each number of goals by ${scale} to get squares.`, "Keep the matches in the same order."], `${values.join(", ")} divided by ${scale} gives ${correct}.`, null);
};
const pts = (w, d) => 3 * w + d;
export const pitchLeague = (r, level) => {
  const [A, B] = r.sample(TEAMS, 2);
  if (level < 3) { const w = level === 1 ? r.int(1, 4) : r.int(3, 9), d = level === 1 ? r.int(0, 3) : r.int(1, 5), l = r.int(0, 4); return N(`League rules: a win is 3 points, a draw is 1 point and a loss is 0. The ${A} had ${w} wins, ${d} draw${d === 1 ? "" : "s"} and ${l} loss${l === 1 ? "" : "es"}. How many points do they have?`, pts(w, d), "count", { kind: "pts", w, d, l }, ["Each win is worth 3 points. Multiply the wins by 3.", "Then add 1 point for each draw."], `${w} × 3 = ${w * 3}, and ${w * 3} + ${d} = ${pts(w, d)} points.`, null, "points"); }
  let a, b; do { a = { w: r.int(2, 9), d: r.int(0, 5) }; b = { w: r.int(2, 9), d: r.int(0, 5) }; } while (pts(a.w, a.d) === pts(b.w, b.d));
  return N(`A win is 3 points and a draw is 1 point. The ${A} have ${a.w} wins and ${a.d} draws. The ${B} have ${b.w} wins and ${b.d} draws. How many points apart are they?`, Math.abs(pts(a.w, a.d) - pts(b.w, b.d)), "count", { kind: "gap", a, b }, ["Work out each team's points first.", "Then take the smaller number away from the bigger one."], `${pts(a.w, a.d)} and ${pts(b.w, b.d)}: the gap is ${Math.abs(pts(a.w, a.d) - pts(b.w, b.d))}.`, null, "points");
};
export const pitchStats = (r, level) => {
  if (level === 1) { const values = Array.from({ length: 5 }, () => r.int(1, 9)); const range = Math.max(...values) - Math.min(...values); return N(`The goals scored in five matches were ${values.join(", ")}. What is the range (the biggest number take away the smallest)?`, range, "count", { kind: "range", values }, ["Find the biggest and the smallest number.", "Take the smallest away from the biggest."], `${Math.max(...values)} − ${Math.min(...values)} = ${range}.`, null); }
  if (level === 2) { const n = 4, m = r.int(2, 7); const values = [m, m, m, m]; for (let k = 0; k < 6; k++) { const i = r.int(0, 3), j = (i + 1) % 4; if (values[j] > 0 && values[i] < 12) { values[i]++; values[j]--; } } return N(`The goals scored in four matches were ${values.join(", ")}. What is the mean (the equal share)?`, m, "count", { kind: "mean", values }, ["Add up all the goals.", `Share the total equally between ${n} matches.`], `${values.join(" + ")} = ${m * n}, and ${m * n} ÷ ${n} = ${m}.`, null); }
  const n = 4, m = r.int(3, 8), known = [r.int(1, m + 3), r.int(1, m + 3), r.int(1, m + 3)]; const miss = m * n - known.reduce((a, b) => a + b, 0);
  if (miss < 1) return pitchStats(r, level);
  return N(`In three matches a team scored ${known.join(", ")} goals. After a fourth match the mean is ${m}. How many goals did they score in the fourth match?`, miss, "count", { kind: "missing", known, mean: m, n }, [`If the mean is ${m} over ${n} matches, the total is ${n} × ${m}.`, "Take away the goals you already know about."], `${n} × ${m} = ${n * m}, and ${n * m} − ${known.join(" − ")} = ${miss}.`, null);
};
export const pitchFraction = (r, level) => {
  const den = r.pick(level === 1 ? [2] : [3, 4, 5]); const pool = [40, 60, 80, 90, 120].filter((d) => d % den === 0); const d = r.pick(pool);
  if (level < 3) { const num = level === 1 ? 1 : r.int(1, den - 1); const name = den === 2 ? "half" : `${num}/${den}`; return N(`A football match lasts ${d} minutes. How many minutes is ${den === 2 ? "one half" : `${num}/${den} of the match`}?`, (d * num) / den, "min", { kind: "part", d, num, den }, [`Split ${d} into ${den} equal parts.`, `One part is ${d / den} minutes.${num > 1 ? ` Take ${num} parts.` : ""}`], `${d} ÷ ${den} = ${d / den}${num > 1 ? `, and ${num} × ${d / den} = ${(d * num) / den}` : ""} minutes.`, null, "minutes"); }
  const num = r.int(1, den - 1); return N(`A match lasts ${d} minutes. The players have played ${num}/${den} of it. How many minutes are left to play?`, d - (d * num) / den, "min", { kind: "left", d, num, den }, [`First find ${num}/${den} of ${d}.`, "Then take that away from the whole match."], `${num}/${den} of ${d} is ${(d * num) / den}, and ${d} − ${(d * num) / den} = ${d - (d * num) / den} minutes.`, null, "minutes");
};
