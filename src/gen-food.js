// Mission generators for the Chop bar and the Mobile-money kiosk. The kiosk fee rules are INVENTED practice rules and the prompts say so.
import { MENU, KIDS } from "./content/items.js";
import { fmt, percentOf, sum } from "./money.js";
import { N, C, plural } from "./gen-util.js";

const WHOLE_MENU = MENU.filter((m) => m.price % 100 === 0);
const lineText = (ls) => { const p = ls.map((l) => (l.qty > 1 ? `${l.qty} × ${l.name}` : l.name)); return p.length < 2 ? p[0] : p.slice(0, -1).join(", ") + " and " + p[p.length - 1]; };
export const chopBill = (r, level) => {
  const pool = level === 1 ? WHOLE_MENU : MENU; const its = r.sample(pool, level === 1 ? 2 : 3); const lines = its.map((m) => ({ ...m, qty: level === 3 ? r.int(1, 3) : 1 })); const total = sum(lines.map((l) => l.price * l.qty));
  return N(`Auntie Abena's menu: ${MENU.map((m) => `${m.name} ${fmt(m.price)}`).join(", ")}. A table orders ${lineText(lines)}. What is the bill?`, total, "money", { lines: lines.map((l) => ({ id: l.id, price: l.price, qty: l.qty })) }, ["Find the price of each thing on the menu.", level === 3 ? "Multiply the price by how many, then add." : "Add the prices together."], `Bill: ${lines.map((l) => (l.qty > 1 ? `${l.qty} × ${fmt(l.price)}` : fmt(l.price))).join(" + ")} = ${fmt(total)}.`, { kind: "menu", items: MENU.map((m) => ({ name: m.name, price: m.price })) });
};
export const chopShare = (r, level) => {
  let k, n, ask = "each"; const who = level === 3 ? "children" : "friends";
  if (level === 1) { k = r.pick([2, 4]); n = k * r.int(2, 5); } else if (level === 2) { k = r.int(3, 8); n = k * r.int(2, 9); } else { k = r.int(3, 8); do { n = r.int(k + 2, k * 9); } while (n % k === 0); ask = r.next() < 0.5 ? "each" : "left"; }
  return N(`Auntie Abena has ${n} pieces of fish to share fairly between ${k} ${who}. ${ask === "each" ? "How many pieces does each one get?" + (level === 3 ? " (Leftovers stay in the pot.)" : "") : "How many pieces are left over?"}`, ask === "each" ? Math.floor(n / k) : n % k, "count", { n, k, ask }, [`Share them out one at a time, round and round.`, `Think: ${k} × ? is close to ${n}.`], `${n} ÷ ${k} = ${Math.floor(n / k)}${n % k ? ` with ${n % k} left over` : ""}.`, null, "pieces");
};
export const chopFraction = (r, level) => {
  if (level === 1) { const a = r.int(2, 4), f = r.int(2, 4); return N(`One family's pot of rice needs ${a} cups of rice. How many cups for ${f} families?`, a * f, "count", { kind: "times", a, f }, [`Each family needs ${a} cups.`, `Multiply ${f} × ${a}.`], `${f} × ${a} = ${a * f} cups.`, null, "cups"); }
  if (level === 2) { const den = r.pick([2, 4]); const qty = den * r.int(1, 4) * 2; return N(`A big pot for 8 people needs ${qty} cups of water. How many cups for ${8 / den} people?`, qty / den, "count", { kind: "part", qty, den }, [`${8 / den} people is ${den === 2 ? "half" : "a quarter"} of 8 people.`, `Divide ${qty} by ${den}.`], `${qty} ÷ ${den} = ${qty / den} cups.`, null, "cups"); }
  const den = r.pick([2, 3, 4, 5]); const num = r.int(1, den - 1); const n = den * r.int(2, 4); const kid = r.pick(KIDS);
  return N(`There are ${n} pieces of kelewele on the plate. ${kid} eats ${num}/${den} of them. How many pieces does ${kid} eat?`, (n / den) * num, "count", { kind: "fraction", n, num, den }, [`Split ${n} into ${den} equal groups.`, `One group is ${n / den}. Take ${num} group${num === 1 ? "" : "s"}.`], `${n} ÷ ${den} = ${n / den}, and ${num} × ${n / den} = ${(n / den) * num}.`, null, "pieces");
};
export const chopMeasure = (r, level) => {
  if (level === 1) { const k = r.int(2, 4); return N(`A cup holds 250 ml of sobolo. How many millilitres are in ${k} cups?`, 250 * k, "ml", { kind: "cups", k }, ["Add 250 again for each cup.", `Or multiply ${k} × 250.`], `${k} × 250 = ${250 * k} ml.`, null, "ml"); }
  if (level === 2) { const l = r.int(1, 5), half = r.next() < 0.5 ? 500 : 0; return N(`A jug holds ${l} litre${l === 1 ? "" : "s"}${half ? " and 500 millilitres" : ""}. How many millilitres is that?`, l * 1000 + half, "ml", { kind: "litres", l, extra: half }, ["1 litre is 1000 millilitres.", "Multiply the litres by 1000, then add any extra."], `${l} × 1000${half ? " + 500" : ""} = ${l * 1000 + half} ml.`, null, "ml"); }
  const litres = r.int(1, 5), cup = r.pick([250, 500]);
  return N(`Auntie Abena fills ${cup} ml cups from a ${litres} litre jug. How many full cups does she fill?`, (litres * 1000) / cup, "count", { kind: "fill", litres, cup }, [`${litres} litres is ${litres * 1000} ml.`, `Divide ${litres * 1000} by ${cup}.`], `${litres * 1000} ÷ ${cup} = ${(litres * 1000) / cup} cups.`, null, "cups");
};
export const chopMenu = (r, level) => {
  const menu = { kind: "menu", items: MENU.map((m) => ({ name: m.name, price: m.price })) };
  if (level === 1) { const set = r.sample(MENU, 3); const cheapest = r.next() < 0.5; const sorted = [...set].sort((a, b) => a.price - b.price); const ans = cheapest ? sorted[0] : sorted[2]; return C(r, `Look at the menu. Which of these costs the ${cheapest ? "least" : "most"}?`, ans.name, set.filter((m) => m !== ans).map((m) => m.name), { prices: set.map((m) => m.price), cheapest }, ["Compare the prices on the menu.", cheapest ? "Least means the smallest price." : "Most means the biggest price."], `${ans.name} costs ${fmt(ans.price)}, which is the ${cheapest ? "smallest" : "biggest"} of the three.`, menu); }
  if (level === 2) { const target = r.pick(MENU); return C(r, `Which dish costs exactly ${fmt(target.price)}?`, target.name, r.sample(MENU.filter((m) => m !== target), 3).map((m) => m.name), { price: target.price }, ["Read down the prices on the menu.", "Find the one that matches exactly."], `${target.name} costs ${fmt(target.price)}.`, menu); }
  const drink = MENU.find((m) => m.id === "sobolo"); const dishes = MENU.filter((m) => m.id !== "sobolo" && m.id !== "kelewele").sort((a, b) => a.price - b.price); const ci = r.int(0, 2); const good = dishes[ci]; const extra = r.pick([0, 50]); const budget = good.price + drink.price + extra;
  const bad = dishes.filter((d) => d.price > good.price + extra); const wrong = r.sample(bad, 3);
  return C(r, `Kojo has ${fmt(budget)}. He wants one dish and a cup of sobolo (${fmt(drink.price)}). Which dish can he afford?`, good.name, wrong.map((d) => d.name), { budget, drink: drink.price, dishes: dishes.map((d) => d.price), pick: good.price }, ["Take the cost of the sobolo away from his money first.", "Then find a dish that costs that much or less."], `${fmt(budget)} − ${fmt(drink.price)} leaves ${fmt(budget - drink.price)}. ${good.name} costs ${fmt(good.price)}, so he can afford it. The others cost more.`, menu);
};

// ---- Mobile-money kiosk --------------------------------------------------------------------------------------------------------
export const momoBalance = (r, level) => {
  if (level === 1) { const have = r.int(10, 50) * 100, sent = r.int(1, have / 100 - 1) * 100; return N(`Ama's mobile-money balance is ${fmt(have)}. She sends ${fmt(sent)} to her aunt. What is her balance now?`, have - sent, "money", { have, sent, received: 0 }, ["Sending takes money away from the balance.", `Work out ${fmt(have)} − ${fmt(sent)}.`], `${fmt(have)} − ${fmt(sent)} = ${fmt(have - sent)}.`, { kind: "phone", lines: [`Balance: ${fmt(have)}`, `Send ${fmt(sent)}?`] }); }
  if (level === 2) { const have = r.int(20, 160) * 50, sent = r.int(2, have / 50 - 1) * 50; return N(`Ama's mobile-money balance is ${fmt(have)}. She sends ${fmt(sent)}. What is her balance now?`, have - sent, "money", { have, sent, received: 0 }, ["Take what she sends away from what she has.", "Do the cedis first, then the pesewas."], `${fmt(have)} − ${fmt(sent)} = ${fmt(have - sent)}.`, { kind: "phone", lines: [`Balance: ${fmt(have)}`, `Send ${fmt(sent)}?`] }); }
  const have = r.int(10, 100) * 50, received = r.int(4, 60) * 50, sent = r.int(2, (have + received) / 50 - 1) * 50;
  return N(`Ama has ${fmt(have)}. Her uncle sends her ${fmt(received)}. Then she sends ${fmt(sent)} to her friend. What is her balance now?`, have + received - sent, "money", { have, sent, received }, ["Add what she receives, then take away what she sends.", `${fmt(have)} + ${fmt(received)}, then − ${fmt(sent)}.`], `${fmt(have)} + ${fmt(received)} = ${fmt(have + received)}. ${fmt(have + received)} − ${fmt(sent)} = ${fmt(have + received - sent)}.`, { kind: "phone", lines: [`Balance: ${fmt(have)}`, `Received ${fmt(received)}`, `Sent ${fmt(sent)}`] });
};
export const momoAdd = (r, level) => {
  const k = level + 1; const amounts = Array.from({ length: k }, () => (level === 1 ? r.int(5, 30) * 100 : r.int(10, level === 2 ? 100 : 300) * 50)); const total = sum(amounts);
  return N(`In one week Yaw receives ${amounts.map((a) => fmt(a)).join(", ")} by mobile money. How much does he receive altogether?`, total, "money", { amounts }, ["Add the amounts one at a time.", "Add the cedis first, then the pesewas."], `${amounts.map((a) => fmt(a)).join(" + ")} = ${fmt(total)}.`, null);
};
export const momoFee = (r, level) => {
  if (level === 1) { const k = r.int(1, 4); const amount = k * 10000; return N(`Practice rule (invented, not a real fee): sending money costs GH₵ 1 for every GH₵ 100 sent. Ama sends ${fmt(amount)}. What is the fee?`, k * 100, "money", { kind: "flat", amount, per: 10000, fee: 100 }, ["How many lots of GH₵ 100 are in the amount?", "Each lot costs GH₵ 1."], `${fmt(amount)} has ${k} lots of GH₵ 100, so the fee is ${k} × GH₵ 1 = ${fmt(k * 100)}.`, null); }
  const pct = level === 2 ? 1 : r.pick([2, 5, 10]); const amount = r.int(1, 8) * 5000;
  return N(`Practice rule (invented, not a real fee): the fee is ${pct}% of the amount sent. Ama sends ${fmt(amount)}. What is the fee?`, percentOf(pct, amount), "money", { kind: "pct", pct, amount }, [`${pct}% means ${pct} out of every 100.`, `Work out ${fmt(amount)} × ${pct} ÷ 100.`], `${pct}% of ${fmt(amount)} is ${fmt(percentOf(pct, amount))}.`, null);
};
export const SAFETY = [
  { id: "safe-1", level: 1, text: "Someone phones and says, “Tell me your PIN so I can send you a prize.” What should you do?", opts: ["Hang up and keep your PIN secret", "Tell them the PIN", "Tell them half of the PIN"], why: "Your PIN is only for you. Nobody who is honest will ask for it." },
  { id: "safe-2", level: 1, text: "Your friend asks, “What is your PIN? I want to see it.” What is the best answer?", opts: ["Say no kindly. A PIN is never shared", "Whisper it quietly", "Write it on their hand"], why: "Even a friend should not know your PIN. Keep it in your head." },
  { id: "safe-3", level: 1, text: "You have just chosen a new PIN. Where is the safest place to keep it?", opts: ["Only in your head", "Written on your phone case", "On a note in your school bag"], why: "A PIN that is only in your head cannot be found by anyone else." },
  { id: "safe-4", level: 2, text: "A message says, “You won GH₵ 500! Send GH₵ 20 to claim it.” What should you do?", opts: ["Ignore it and tell a grown-up", "Send the GH₵ 20 quickly", "Reply with your PIN"], why: "Real prizes never ask you to send money first. It is a trick." },
  { id: "safe-5", level: 2, text: "A stranger at the kiosk says, “Give me your phone and I will press the buttons for you.” What is safest?", opts: ["Say no and ask the kiosk agent or a grown-up you trust", "Hand over the phone and the PIN", "Let them hold it for a moment"], why: "Keep your phone and PIN to yourself, and ask someone you know and trust for help." },
  { id: "safe-6", level: 2, text: "A text says your account will close unless you click a link and type your PIN. What should you do?", opts: ["Do not click. Show a grown-up", "Click and type the PIN fast", "Forward it to all your friends"], why: "Links like this are tricks to steal PINs. Show a grown-up instead." },
  { id: "safe-7", level: 3, text: "Someone says they sent you money by mistake and asks you to send it back now. What is the safest thing to do?", opts: ["Do not send anything. Show a grown-up and the mobile-money company", "Send it back at once", "Send half back and keep half"], why: "This is a common trick. A grown-up can check with the company before any money moves." },
  { id: "safe-8", level: 3, text: "A code arrives on your phone and a stranger asks you to read it out to them. What should you do?", opts: ["Never read codes to anyone. Tell a grown-up", "Read it out because they said please", "Read out only the last digits"], why: "Codes work like a second key. Never give them to anyone." },
  { id: "safe-9", level: 3, text: "Your cousin says, “Lend me your phone and PIN so I can send money. I will give it back.” What is the best reply?", opts: ["Offer to send the money yourself, and keep your PIN", "Give them the PIN to be kind", "Write the PIN down for them"], why: "You can still be kind without sharing your PIN. Send it yourself instead." },
];
export const momoSafety = (r, level) => {
  const sc = r.pick(SAFETY.filter((s) => s.level === level)); const correct = sc.opts[0];
  return C(r, sc.text, correct, sc.opts.slice(1), { scenario: sc.id }, ["Remember the rule: never share your PIN or any code.", "Would an honest person ever need your PIN?"], sc.why, { kind: "phone", lines: ["Keep your PIN secret", "Not even with friends"] });
};
export const momoCheck = (r, level) => {
  if (level === 1) { const sent = r.int(1, 30) * 100, now = r.int(1, 40) * 100; return N(`After Ama sent ${fmt(sent)}, her balance is ${fmt(now)}. How much did she have before?`, now + sent, "money", { now, sent, received: 0 }, ["Go backwards: put back what she sent.", `${fmt(now)} + ${fmt(sent)}`], `${fmt(now)} + ${fmt(sent)} = ${fmt(now + sent)}.`, null); }
  if (level === 2) { const sent = r.int(2, 60) * 50, now = r.int(2, 80) * 50; return N(`After Ama sent ${fmt(sent)}, her balance is ${fmt(now)}. How much did she have before?`, now + sent, "money", { now, sent, received: 0 }, ["Go backwards: put back what she sent.", `${fmt(now)} + ${fmt(sent)}`], `${fmt(now)} + ${fmt(sent)} = ${fmt(now + sent)}.`, null); }
  const start = r.int(4, 80) * 50, received = r.int(2, 40) * 50, sent = r.int(2, (start + received) / 50 - 1) * 50, now = start + received - sent;
  return N(`Ama received ${fmt(received)} and sent ${fmt(sent)}. Her balance is now ${fmt(now)}. How much did she have at the start?`, now + sent - received, "money", { now, sent, received }, ["Work backwards: undo the receiving and the sending.", `Add back what she sent and take away what she received.`], `Start = ${fmt(now)} + ${fmt(sent)} − ${fmt(received)} = ${fmt(now + sent - received)}.`, null);
};
export const _ = { plural };
