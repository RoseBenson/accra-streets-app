// Mission generators for the Trotro station and the Arts Centre. Times are minutes since midnight in facts; shapes are named, never coloured only.
import { ROUTE } from "./content/items.js";
import { fmt } from "./money.js";
import { N, B, C, clock, tokensFor, pad2 } from "./gen-util.js";

export const trotroFare = (r, level) => {
  const fare = level === 1 ? r.pick([200, 300, 500]) : level === 2 ? r.pick([350, 450, 550, 650, 750]) : r.pick([375, 425, 575, 625, 725, 850]); const n = level === 3 ? r.int(5, 12) : r.int(2, level === 1 ? 5 : 6);
  return N(`The fare is ${fmt(fare)} for each person. ${n} friends get on the trotro. How much do they pay altogether?`, fare * n, "money", { fare, n }, [`Each person pays ${fmt(fare)}. Add it ${n} times.`, `Or multiply ${n} × ${fmt(fare)}.`], `${n} × ${fmt(fare)} = ${fmt(fare * n)}.`, null);
};
export const trotroChange = (r, level) => {
  let fare, n = 1, paid;
  if (level === 1) { fare = r.int(1, 4) * 100; paid = 500; }
  else if (level === 2) { fare = r.int(7, 19) * 50; paid = r.pick([1000, 2000]); }
  else { n = r.int(2, 4); fare = r.pick([375, 425, 450, 525, 650]); paid = 5000; }
  const cost = fare * n; const ch = paid - cost;
  return B(`${n === 1 ? "A passenger pays" : `${n} people ride together and pay`} with ${fmt(paid)}. ${n === 1 ? "The fare" : `Each fare`} is ${fmt(fare)}${n > 1 ? `, so ${fmt(cost)} in all` : ""}. Kofi must give the change.`, ch, tokensFor(level), "money", { paid, cost }, [`Work out ${fmt(paid)} take away ${fmt(cost)}.`, "Count up from the fare to the note, coin by coin."], `${fmt(paid)} − ${fmt(cost)} = ${fmt(ch)}.`, null);
};
export const trotroSeats = (r, level) => {
  if (level === 1) { const a = r.int(3, 6), b = r.int(3, 4); return N(`This trotro has ${a} rows. Each row has ${b} seats. How many seats are there?`, a * b, "count", { kind: "array", a, b }, ["Count the seats in one row, then count the rows.", `Add ${b} again for each row, or multiply ${a} × ${b}.`], `${a} rows of ${b} is ${a} × ${b} = ${a * b}.`, { kind: "array", rows: a, cols: b, label: "seats" }, "seats"); }
  if (level === 2) { const per = r.pick([12, 14, 15, 18]), k = r.int(2, 5); return N(`One trotro carries ${per} people. How many people can ${k} trotros carry?`, per * k, "count", { kind: "groups", per, k }, [`Each trotro carries ${per}. Add ${per} for each trotro.`, `Multiply ${k} × ${per}.`], `${k} × ${per} = ${per * k}.`, null, "people"); }
  const seats = r.pick([12, 14, 15, 18]); const people = r.int(seats + 1, seats * 5); const ans = Math.ceil(people / seats);
  return N(`${people} people want to travel. Each trotro seats ${seats}. How many trotros do they need?`, ans, "count", { kind: "need", people, seats }, [`Divide ${people} by ${seats}. Is there something left over?`, "If some people are left over, they still need one more trotro."], `${people} ÷ ${seats} is ${Math.floor(people / seats)} with ${people % seats} left over. Leftover people need another trotro, so ${ans}.`, null, "trotros");
};
const allTimes = (level) => { const out = []; for (let h = 1; h <= 12; h++) for (const m of level === 1 ? [0, 30] : level === 2 ? [0, 15, 30, 45] : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]) out.push([h, m]); return out; };
export const trotroClock = (r, level) => {
  const [h, m] = r.pick(allTimes(level)); const correct = clock(h, m); const wrong = new Set();
  const cands = [[(h % 12) + 1, m], [((h + 10) % 12) + 1, m], [m === 0 ? 6 : m / 5 || 12, (h % 12) * 5], [h, (m + 30) % 60], [h, (m + 15) % 60], [h, (m + 45) % 60]].map(([a, b]) => [a < 1 ? 12 : a, b]);
  for (const c of r.shuffle(cands)) { const s = clock(...c); if (s !== correct && wrong.size < 3) wrong.add(s); }
  const pool = r.shuffle(allTimes(level)); for (const t of pool) { if (wrong.size >= 3) break; const s = clock(...t); if (s !== correct) wrong.add(s); }
  return C(r, "Look at the trotro station clock. What time does it show?", correct, [...wrong], { h, m }, ["The short hand shows the hour. The long hand shows the minutes.", "When the long hand points to 6 it is half past. At 12 it is o'clock."], `The short hand is near ${h} and the long hand is at ${m / 5}, so it is ${correct}.`, { kind: "clock", h, m });
};
const at = (min) => clock(Math.floor(min / 60) % 12 || 12, min % 60);
export const trotroDuration = (r, level) => {
  if (level === 1) { const h = r.int(5, 10), a = r.int(0, 9) * 5, b = a + r.int(1, (55 - a) / 5) * 5; const from = h * 60 + a, to = h * 60 + b; return N(`The trotro leaves at ${at(from)} and arrives at ${at(to)}. How many minutes is the journey?`, to - from, "min", { from, to }, ["Count on from the first time to the second, in fives.", "Subtract the minutes: the hour is the same."], `${at(to)} is ${to - from} minutes after ${at(from)}.`, null, "minutes"); }
  if (level === 2) { const from = r.int(5, 10) * 60 + r.int(0, 3) * 5; const d = r.int(2, 7) * 5; const to = from + d; const wrong = [to + 5, to - 5, to + 10]; return C(r, `The trotro leaves at ${at(from)}. The journey takes ${d} minutes. What time does it arrive?`, at(to), wrong.map(at), { from, d }, ["Add the minutes to the leaving time.", "Count on in fives from the leaving time."], `${at(from)} plus ${d} minutes is ${at(to)}.`, null); }
  const h = r.int(5, 10), from = h * 60 + r.int(8, 11) * 5, to = (h + 1) * 60 + r.int(1, 7) * 5;
  return N(`The trotro leaves at ${at(from)} and arrives at ${at(to)}. How many minutes is the journey?`, to - from, "min", { from, to }, ["Count up to the next whole hour first.", "Then add the minutes after the hour."], `From ${at(from)} to ${at((h + 1) * 60)} is ${(h + 1) * 60 - from} minutes. Then ${to - (h + 1) * 60} more makes ${to - from}.`, null, "minutes");
};
export const trotroRoute = (r, level) => {
  const maxHops = level === 1 ? 3 : 4; const hops = r.int(1, maxHops); const i = r.int(0, ROUTE.length - 1 - hops); const j = i + hops; const per = level === 1 ? r.int(1, 2) : r.int(2, 5); const back = level === 3;
  return N(`The trotro goes ${ROUTE.join(", ")}. Each part of the route is ${per} km. How far is it from ${ROUTE[i]} to ${ROUTE[j]}${back ? " and back again" : ""}? (This route is invented for practice.)`, hops * per * (back ? 2 : 1), "km", { stops: ROUTE, from: i, to: j, per, back }, [`Count the parts between ${ROUTE[i]} and ${ROUTE[j]}, not the stops.`, `Multiply the parts by ${per}.${back ? " Then double it for the trip back." : ""}`], `${hops} part${hops === 1 ? "" : "s"} × ${per} km = ${hops * per} km${back ? `, and ${hops * per * 2} km there and back` : ""}.`, { kind: "route", stops: ROUTE, from: i, to: j }, "km");
};

// ---- Arts Centre ---------------------------------------------------------------------------------------------------------------
export const SHAPES = ["circle", "triangle", "square", "diamond"];
export const artsPattern = (r, level) => {
  const [a, b, c, d] = r.shuffle(SHAPES);
  if (level === 1) { const unit = [a, b]; const shown = 5; return C(r, "Nana Akua is weaving a strip. What shape comes next?", unit[shown % 2], SHAPES.filter((s) => s !== unit[shown % 2]), { unit, shown }, ["Say the pattern out loud from the start.", "The same shapes repeat in the same order."], `The pattern is ${unit.join(", ")} again and again, so next is ${unit[shown % 2]}.`, { kind: "strip", seq: Array.from({ length: shown }, (_, k) => unit[k % 2]), more: true }); }
  if (level === 2) { const unit = r.next() < 0.5 ? [a, b, c] : [a, a, b]; const shown = r.int(5, 7); const nxt = unit[shown % unit.length]; return C(r, "Nana Akua is weaving a strip. What shape comes next?", nxt, SHAPES.filter((s) => s !== nxt), { unit, shown }, ["Find the part that repeats. How many shapes are in it?", "Match the end of the strip to the start of the repeat."], `The repeating part is ${unit.join(", ")}, so next is ${nxt}.`, { kind: "strip", seq: Array.from({ length: shown }, (_, k) => unit[k % unit.length]), more: true }); }
  const unit = r.next() < 0.5 ? [a, b, c] : [a, b, c, d]; const shown = 8; const pos = 11; const ans = unit[(pos - 1) % unit.length];
  return C(r, `Nana Akua keeps weaving the same strip. Which shape will be in position ${pos}?`, ans, SHAPES.filter((s) => s !== ans), { unit, shown, pos }, ["Find the part that repeats, then keep counting on.", `Count ${pos} places along the pattern.`], `The repeating part has ${unit.length} shapes. Position ${pos} is number ${((pos - 1) % unit.length) + 1} of the repeat: ${ans}.`, { kind: "strip", seq: Array.from({ length: shown }, (_, k) => unit[k % unit.length]), more: true, numbers: true });
};
export const artsSkip = (r, level) => {
  const steps = level === 1 ? [2, 5, 10] : level === 2 ? [2, 3, 5, 10] : [3, 4, 6, 25, 50, 100]; const step = r.pick(steps); const dir = level === 3 && r.next() < 0.4 ? -1 : 1;
  const start = dir === -1 ? step * r.int(6, 10) : step * r.int(0, 3); const seq = Array.from({ length: 6 }, (_, k) => start + dir * step * k);
  const miss = level === 1 ? 4 : r.int(1, 5); const shown = seq.map((v, k) => (k === miss ? null : v)); const ans = seq[miss];
  return N(`Count in ${step}s${dir === -1 ? " backwards" : ""}. What number is missing?`, ans, "count", { shown, miss }, [`Look at the gap between two numbers next to each other.`, `The same amount is ${dir === -1 ? "taken away" : "added"} each time.`], `The numbers go ${dir === -1 ? "down" : "up"} by ${step} each time, so the missing number is ${ans}.`, { kind: "numbers", values: shown });
};
export const artsArray = (r, level) => {
  if (level < 3) { const a = level === 1 ? r.int(2, 4) : r.int(3, 6), b = level === 1 ? r.int(2, 5) : r.int(4, 8); return N(`Nana Akua has laid out her beads in ${a} rows of ${b}. How many beads are there?`, a * b, "count", { kind: "mul", a, b }, ["Count one row, then count the rows.", `${a} rows of ${b}: add ${b} for each row.`], `${a} × ${b} = ${a * b}.`, { kind: "array", rows: a, cols: b, label: "beads" }, "beads"); }
  const a = r.int(3, 9), b = r.int(4, 9);
  if (r.next() < 0.5) return N(`Nana Akua threads ${b} beads on each string. She makes ${a} strings. How many beads does she use?`, a * b, "count", { kind: "mul", a, b }, [`Each string has ${b} beads.`, `Multiply ${a} × ${b}.`], `${a} × ${b} = ${a * b}.`, null, "beads");
  return N(`Nana Akua has ${a * b} beads. She puts ${b} on each string. How many strings can she make?`, a, "count", { kind: "div", total: a * b, per: b }, [`How many groups of ${b} fit into ${a * b}?`, `Think: ${b} × ? = ${a * b}.`], `${a * b} ÷ ${b} = ${a}.`, null, "strings");
};
export const SHAPE_DATA = {
  rectangle: { lines: 2, pts: "10,30 90,30 90,70 10,70" }, square: { lines: 4, pts: "20,20 80,20 80,80 20,80" }, "equilateral triangle": { lines: 3, pts: "50,14 88,80 12,80" },
  "isosceles triangle": { lines: 1, pts: "50,12 76,86 24,86" }, kite: { lines: 1, pts: "50,8 80,40 50,92 20,40" }, "regular pentagon": { lines: 5, pts: "50,10 90,40 75,88 25,88 10,40" },
  parallelogram: { lines: 0, pts: "28,28 92,28 72,72 8,72" }, "regular hexagon": { lines: 6, pts: "30,14 70,14 92,50 70,86 30,86 8,50" }, "scalene triangle": { lines: 0, pts: "14,84 86,84 58,16" },
};
const SYM_BY_LEVEL = { 1: ["rectangle", "square", "equilateral triangle"], 2: ["rectangle", "square", "equilateral triangle", "isosceles triangle", "kite", "regular pentagon"], 3: Object.keys(SHAPE_DATA) };
export const artsSymmetry = (r, level) => {
  const name = r.pick(SYM_BY_LEVEL[level]); const lines = SHAPE_DATA[name].lines; const wrong = r.sample([0, 1, 2, 3, 4, 5, 6].filter((n) => n !== lines), 3);
  return C(r, `Nana Akua cuts a cloth in the shape of a ${name}. How many lines of symmetry does it have?`, String(lines), wrong.map(String), { shape: name }, ["A line of symmetry folds the shape so both halves match exactly.", "Picture folding the cloth in different ways."], `A ${name} has ${lines} line${lines === 1 ? "" : "s"} of symmetry.`, { kind: "shape", name, pts: SHAPE_DATA[name].pts }, false);
};
export const artsArea = (r, level) => {
  if (level === 1) { const w = r.int(2, 8), h = r.int(2, 6); return N(`A strip of cloth is ${w} cm long and ${h} cm wide. What is the perimeter (the distance all the way round)?`, 2 * (w + h), "cm", { kind: "perimeter", w, h }, ["Add up all four sides.", `Two sides are ${w} cm and two sides are ${h} cm.`], `${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} cm.`, { kind: "rect", w, h }, "cm"); }
  if (level === 2) { const w = r.int(2, 8), h = r.int(2, 6); return N(`A cloth is ${w} cm long and ${h} cm wide. What is its area in square centimetres?`, w * h, "cm2", { kind: "area", w, h }, ["Area is how many 1 cm squares cover the cloth.", `Multiply the length by the width: ${w} × ${h}.`], `${w} × ${h} = ${w * h} square centimetres.`, { kind: "rect", w, h, grid: true }, "square cm"); }
  const w = r.int(4, 10), h = r.int(3, 8), rate = r.pick([50, 100, 200]);
  return N(`A cloth is ${w} cm long and ${h} cm wide. Each square centimetre costs ${fmt(rate)} (an invented price). How much does the whole cloth cost?`, w * h * rate, "money", { kind: "cost", w, h, rate }, ["First find the area: length × width.", `Then multiply the area by ${fmt(rate)}.`], `Area ${w} × ${h} = ${w * h}. ${w * h} × ${fmt(rate)} = ${fmt(w * h * rate)}.`, { kind: "rect", w, h });
};
