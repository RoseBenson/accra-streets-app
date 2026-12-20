// Mission generators for Accra Mall and Makola Market. Every function takes a seeded rng and a level (1 to 3) and returns one mission.
// All money is whole pesewas. Prices come from content/items.js, but Makola prices are nudged by the seed so missions vary.
import { MALL_ITEMS, MARKET_ITEMS, KILO_GOODS, SHOP_NAMES, KIDS } from "./content/items.js";
import { fmt, fmtWeight, percentOf, sum } from "./money.js";
import { N, B, C, listText, tokensFor, plural } from "./gen-util.js";

const itemById = (id) => MALL_ITEMS.find((i) => i.id === id);
const WHOLE = MALL_ITEMS.filter((i) => i.price % 100 === 0);
const bill = (lines) => ({ kind: "bill", lines: lines.map((l) => ({ name: l.name, qty: l.qty, price: l.price })) });

export const mallCount = (r, level) => {
  const it = r.pick(MALL_ITEMS);
  if (level === 3) { const g = r.int(2, 6), per = r.int(2, 6); return N(`There are ${g} shelves. Each shelf has ${per} ${it.plural}. How many ${it.plural} are there altogether?`, g * per, "count", { kind: "groups", g, per }, [`Count the ${it.plural} on one shelf first.`, `Add ${per} again for each shelf, or do ${g} × ${per}.`], `${g} shelves with ${per} on each is ${g} × ${per} = ${g * per}.`, { kind: "items", n: g * per, groups: g, label: it.plural }, it.plural);
  }
  const n = level === 1 ? r.int(1, 10) : r.int(11, 30);
  return N(`Maa Efua has put some ${it.plural} in her basket. How many ${it.plural} are there?`, n, "count", { kind: "count", n }, ["Touch each one as you count, one at a time.", "The pictures are in rows of five to help you."], `There are ${n} ${it.plural}.`, { kind: "items", n, label: it.plural }, it.plural);
};
export const mallBasket = (r, level) => {
  const kinds = level === 1 ? r.int(1, 2) : level === 2 ? 3 : 4; const maxq = level === 1 ? 3 : level === 2 ? 4 : 5;
  const chosen = r.sample(MALL_ITEMS, kinds + (level > 1 ? 1 : 0)); const want = chosen.slice(0, kinds); const target = {};
  const lines = want.map((it) => { const qty = r.int(1, maxq); target[it.id] = qty; return { ...it, qty }; });
  return { type: "basket", prompt: `Maa Efua needs ${listText(lines)}. Fill her basket with exactly that.`, target, answer: target, shelf: chosen.map((i) => ({ id: i.id, name: i.name, plural: i.plural, price: i.price })), unit: "count",
    facts: { target }, hints: ["Tap + to put one in the basket and − to take one out.", "Check each kind of thing against the list."], explain: `The list was ${listText(lines)}.`, visual: null };
};
export const mallTotal = (r, level) => {
  const pool = level === 1 ? WHOLE : MALL_ITEMS; const k = level === 1 ? 2 : 3; const its = r.sample(pool, k); let lines;
  for (;;) {
    lines = its.map((it) => ({ ...it, qty: level === 3 ? r.int(2, 4) : 1 })); const t = sum(lines.map((l) => l.price * l.qty));
    if (t <= (level === 1 ? 1000 : level === 2 ? 2000 : 10000)) break; its.splice(0, its.length, ...r.sample(pool, k));
  }
  const total = sum(lines.map((l) => l.price * l.qty));
  return N(`Maa Efua is at the checkout with ${listText(lines)}. What is the total?`, total, "money", { lines: lines.map((l) => ({ id: l.id, price: l.price, qty: l.qty })) }, ["Find the price of each thing, then add the prices up.", level === 3 ? "For more than one of a thing, multiply the price by how many." : "Add the cedis first, then the pesewas."], `Add the prices: ${lines.map((l) => (l.qty > 1 ? `${l.qty} × ${fmt(l.price)}` : fmt(l.price))).join(" + ")} = ${fmt(total)}.`, bill(lines));
};
export const mallPay = (r, level) => {
  const target = level === 1 ? r.int(2, 10) * 100 : level === 2 ? r.int(2, 100) * 50 : r.int(10, 4000) * 5;
  return B(`The bill is ${fmt(target)}. Pay exactly that amount with notes and coins.`, target, tokensFor(level), "money", { target }, ["Start with the biggest note or coin that fits.", "Add the smaller coins until the total matches the bill."], `The bill was ${fmt(target)}, so your money must add up to ${fmt(target)}.`, { kind: "total", value: target });
};
const changeCase = (r, level) => {
  const paid = level === 1 ? 1000 : level === 2 ? 2000 : r.pick([5000, 10000]);
  const cost = level === 1 ? r.int(1, 9) * 100 : level === 2 ? r.int(2, 39) * 50 : r.int(100, Math.floor(paid / 5) - 20) * 5;
  return { paid, cost };
};
export const mallChange = (r, level) => {
  const { paid, cost } = changeCase(r, level); const ch = paid - cost;
  return B(`Kofi pays with ${fmt(paid)} for shopping that costs ${fmt(cost)}. Give him his change.`, ch, tokensFor(level), "money", { paid, cost }, [`Work out ${fmt(paid)} take away ${fmt(cost)}.`, "Or count up from the cost to the note, coin by coin."], `${fmt(paid)} − ${fmt(cost)} = ${fmt(ch)}.`, null);
};
export { changeCase };
export const mallCheaper = (r, level) => {
  if (level === 1) {
    const it = r.pick(WHOLE); let a = r.int(2, 20) * 100, b = r.int(2, 20) * 100; while (a === b) b = r.int(2, 20) * 100;
    return C(r, `A ${it.name} costs ${fmt(a)} at ${SHOP_NAMES[0]} and ${fmt(b)} at ${SHOP_NAMES[1]}. Which shop is cheaper?`, a < b ? SHOP_NAMES[0] : SHOP_NAMES[1], [a < b ? SHOP_NAMES[1] : SHOP_NAMES[0]], { a, b }, ["Cheaper means it costs less.", "Compare the cedis first."], `${fmt(Math.min(a, b))} is less than ${fmt(Math.max(a, b))}, so that shop is cheaper.`, null, true);
  }
  if (level === 2) {
    const it = r.pick(MALL_ITEMS); let u1, u2, n1, n2; do { u1 = r.int(2, 6) * 50; u2 = r.int(2, 6) * 50; n1 = r.pick([2, 3, 4]); n2 = r.pick([1, 2, 3, 4]); } while (u1 === u2 || n1 === n2);
    const p1 = u1 * n1, p2 = u2 * n2; const best = u1 < u2 ? SHOP_NAMES[0] : SHOP_NAMES[1];
    return C(r, `${SHOP_NAMES[0]} sells ${n1} ${it.plural} for ${fmt(p1)}. ${SHOP_NAMES[1]} sells ${n2} ${n2 === 1 ? it.name : it.plural} for ${fmt(p2)}. Which shop gives the cheaper price for each one?`, best, [u1 < u2 ? SHOP_NAMES[1] : SHOP_NAMES[0]], { a: { n: n1, price: p1 }, b: { n: n2, price: p2 } }, ["Work out the price of ONE in each shop.", "Divide the price by how many you get."], `${SHOP_NAMES[0]}: ${fmt(p1)} ÷ ${n1} = ${fmt(u1)} each. ${SHOP_NAMES[1]}: ${fmt(p2)} ÷ ${n2} = ${fmt(u2)} each.`, null, true);
  }
  const it = r.pick(MALL_ITEMS.filter((i) => i.price <= 650)); const budget = r.int(4, 20) * 100; const n = Math.floor(budget / it.price);
  return N(`Maa Efua has ${fmt(budget)}. One ${it.name} costs ${fmt(it.price)}. How many can she buy?`, n, "count", { budget, price: it.price }, ["Keep adding the price until you pass her money.", "Or divide her money by the price and ignore the leftover."], `${fmt(it.price)} × ${n} = ${fmt(it.price * n)}, but ${n + 1} would cost ${fmt(it.price * (n + 1))}, which is too much.`, null, it.plural);
};
export const mallBudget = (r, level) => {
  if (level === 1) { const have = r.int(5, 50) * 100, spent = r.int(1, have / 100 - 1) * 100; return N(`Maa Efua has ${fmt(have)}. She spends ${fmt(spent)}. How much money does she have left?`, have - spent, "money", { have, spent }, ["Left over means take away what she spent.", `Work out ${fmt(have)} take away ${fmt(spent)}.`], `${fmt(have)} − ${fmt(spent)} = ${fmt(have - spent)}.`, null); }
  if (level === 2) { const have = r.int(20, 100) * 50; const s1 = r.int(2, 14) * 50, s2 = r.int(2, 14) * 50; return N(`Maa Efua has ${fmt(have)}. She buys bread for ${fmt(s1)} and then milk for ${fmt(s2)}. How much does she have left?`, have - s1 - s2, "money", { have, spends: [s1, s2] }, ["Add the two things she buys first.", "Then take that away from her money."], `${fmt(s1)} + ${fmt(s2)} = ${fmt(s1 + s2)}. ${fmt(have)} − ${fmt(s1 + s2)} = ${fmt(have - s1 - s2)}.`, null); }
  const its = r.sample(MALL_ITEMS, 3); const lines = its.map((it) => ({ ...it, qty: r.int(1, 3) })); const total = sum(lines.map((l) => l.price * l.qty));
  const budget = Math.max(500, total + r.pick([-300, -150, -50, 0, 50, 200]) ); const ok = total <= budget;
  return C(r, `Maa Efua has ${fmt(budget)}. Her list is ${listText(lines)}. Can she afford everything?`, ok ? "Yes, she has enough" : "No, she is short", [ok ? "No, she is short" : "Yes, she has enough"], { budget, lines: lines.map((l) => ({ price: l.price, qty: l.qty })) }, ["Find the total of the whole list first.", "Then compare the total with her money."], `The list comes to ${fmt(total)}. She has ${fmt(budget)}, so ${ok ? "that is enough" : `she is short by ${fmt(total - budget)}`}.`, bill(lines), true);
};

// ---- Makola Market -------------------------------------------------------------------------------------------------------------
export const makolaHeaps = (r, level) => {
  if (level === 3) {
    const [a, b] = r.sample(MARKET_ITEMS, 2); const n1 = r.int(2, 5), n2 = r.int(2, 5);
    return N(`Auntie Adwoa sells a ${a.name} for ${fmt(a.price)} and a ${b.name} for ${fmt(b.price)}. You buy ${n1} of the first and ${n2} of the second. How much is that?`, n1 * a.price + n2 * b.price, "money", { lines: [{ qty: n1, price: a.price }, { qty: n2, price: b.price }] }, ["Do each kind separately: heaps × price.", "Then add the two answers."], `${n1} × ${fmt(a.price)} = ${fmt(n1 * a.price)} and ${n2} × ${fmt(b.price)} = ${fmt(n2 * b.price)}. Together: ${fmt(n1 * a.price + n2 * b.price)}.`, null);
  }
  const it = r.pick(MARKET_ITEMS); const price = level === 1 ? it.price : it.price + 50; const n = level === 1 ? r.int(2, 5) : r.int(3, 8);
  return N(`At Makola, a ${it.name} costs ${fmt(price)}. How much do ${n} cost?`, n * price, "money", { n, price }, [`Add ${fmt(price)} again and again, ${n} times.`, `Or multiply ${n} × ${fmt(price)}.`], `${n} × ${fmt(price)} = ${fmt(n * price)}.`, null);
};
export const makolaFraction = (r, level) => {
  const good = r.pick(KILO_GOODS);
  let price, num, den, text;
  if (level === 1) { price = r.int(1, 10) * 200; num = 1; den = 2; text = "half a kilogram"; }
  else if (level === 2) { price = r.int(1, 5) * 400; num = 1; den = 4; text = "a quarter of a kilogram"; }
  else if (r.next() < 0.5) { price = r.int(1, 5) * 400; num = 3; den = 4; text = "three quarters of a kilogram"; }
  else { price = r.int(1, 10) * 200; num = 3; den = 2; text = "one and a half kilograms"; }
  const ans = (price * num) / den;
  return N(`One kilogram of ${good} costs ${fmt(price)}. How much is ${text}?`, ans, "money", { price, num, den }, [`Split the price into ${den === 2 ? "2 equal parts" : "4 equal parts"}.`, `Take ${num} of those parts.`], `${fmt(price)} ÷ ${den} = ${fmt(price / den)}, and ${num} of those is ${fmt(ans)}.`, null);
};
export const makolaWeigh = (r, level) => {
  const set = level === 1 ? [1000, 2000, 5000] : level === 2 ? [500, 1000, 2000, 5000] : [100, 250, 500, 1000, 2000, 5000];
  const k = level === 1 ? r.int(1, 3) : r.int(2, 4); let target = 0; for (let i = 0; i < k; i++) target += r.pick(set);
  const good = r.pick(KILO_GOODS);
  return B(`Auntie Adwoa needs ${fmtWeight(target)} of ${good}. Load the scale with weights until it balances.`, target, set, "g", { target }, ["Start with the heaviest weight that is not too heavy.", "Remember: 1 kg is 1000 g, and 500 g is half a kilogram."], `${fmtWeight(target)} is ${target} grams in all.`, { kind: "scale", value: target });
};
export const makolaDiscount = (r, level) => {
  if (level === 1) { const price = r.int(5, 30) * 100, off = r.int(1, Math.min(10, price / 100 - 1)) * 100; return N(`A cloth costs ${fmt(price)}. Auntie Adwoa takes ${fmt(off)} off. How much do you pay?`, price - off, "money", { kind: "off", price, off }, ["Take away the cedis she takes off.", `Work out ${fmt(price)} − ${fmt(off)}.`], `${fmt(price)} − ${fmt(off)} = ${fmt(price - off)}.`, null); }
  if (level === 2) { const price = r.int(2, 20) * 200; return N(`A bag costs ${fmt(price)}. Today it is half price. How much do you pay?`, price / 2, "money", { kind: "half", price }, ["Half means split into 2 equal parts.", `${fmt(price)} ÷ 2`], `Half of ${fmt(price)} is ${fmt(price / 2)}.`, null); }
  const price = r.int(1, 5) * 2000, pct = r.pick([10, 20, 25, 50]); const off = percentOf(pct, price);
  return N(`A dress costs ${fmt(price)}. There is ${pct}% off. How much do you pay?`, price - off, "money", { kind: "pct", price, pct }, [`${pct}% means ${pct} out of every 100. First find the discount.`, `Discount = ${fmt(price)} × ${pct} ÷ 100, then take it away.`], `${pct}% of ${fmt(price)} is ${fmt(off)}. ${fmt(price)} − ${fmt(off)} = ${fmt(price - off)}.`, null);
};
export const makolaProfit = (r, level) => {
  let n, cost, sell;
  if (level === 1) { n = 1; cost = r.int(2, 15) * 100; sell = cost + r.int(1, 6) * 100; }
  else if (level === 2) { n = 1; cost = r.int(4, 30) * 50; do { sell = cost + r.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) * 50; } while (sell <= 0); }
  else { n = r.int(2, 6); cost = r.int(4, 20) * 50; do { sell = cost + r.pick([-4, -3, -2, -1, 1, 2, 3, 4, 5]) * 50; } while (sell <= 0); }
  const diff = (sell - cost) * n; const profit = diff > 0;
  const story = n === 1 ? `Auntie Adwoa buys a bag of onions for ${fmt(cost)} and sells it for ${fmt(sell)}.` : `Auntie Adwoa buys ${n} bags of onions for ${fmt(cost)} each and sells each one for ${fmt(sell)}.`;
  return N(`${story} How much ${profit ? "profit does she make" : "does she lose"}${n > 1 ? " altogether" : ""}?`, Math.abs(diff), "money", { cost, sell, n }, ["Profit is selling price take away buying price. If the answer is below zero, it is a loss.", n > 1 ? "Work out one bag first, then multiply by how many." : "Compare what she paid with what she got."], `Selling ${fmt(sell)} against buying ${fmt(cost)}${n > 1 ? ` for each of ${n} bags` : ""} gives a ${profit ? "profit" : "loss"} of ${fmt(Math.abs(diff))}.`, null);
};
export const KIDS_LIST = KIDS;
