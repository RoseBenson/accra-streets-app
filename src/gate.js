// The grown-up check: a spoken or written sum. It is a speed bump for small children, NOT a security feature.
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export const numberWord = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""));
/** A fresh sum such as "What is seventeen plus twenty-six?" `rnd` is a function returning a number in [0,1). */
export function makeSum(rnd = Math.random) {
  const a = 12 + Math.floor(rnd() * 28), b = 11 + Math.floor(rnd() * 28); return { text: `What is ${numberWord(a)} plus ${numberWord(b)}?`, answer: a + b };
}
export const checkSum = (sum, input) => /^\s*\d{1,3}\s*$/.test(String(input)) && Number(input) === sum.answer;
export const GATE_MINUTES = 10;
