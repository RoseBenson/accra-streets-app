// The words a child reads in the welcome, the guided first mission, the How to play page and the gentle tips. They live here, in one place,
// so they stay short, warm and plain, and so a test can check the reading level. No jargon. UK English. Pictures are named in `art` and drawn in art2.js.
export const INTRO = [
  { id: "what", art: "map", title: "What is Accra Streets?", body: "It is a game. You walk around Accra. You visit places and do missions. Missions help you learn numbers and reading, with cedis, markets and stories." },
  { id: "how", art: "tap", title: "How do I play?", body: "Tap a place on the map. Meet a friend there. Answer three questions. You earn stars and cedis. Stars open new places." },
  { id: "who", art: "people", title: "Who is it for?", body: "It is for children in Primary 1 to 6. Parents and teachers can use it too. A teacher can print the questions for the board." },
  { id: "net", art: "phone", title: "Does it need internet?", body: "No. Open it once with internet. After that it works without internet, even on a cheap phone." },
  { id: "safe", art: "shield", title: "Is it safe?", body: "Yes. There is no account. You choose a made-up nickname. Nothing leaves your phone." },
];
export const HOWTO = [
  { art: "tap", title: "1. Tap a place", body: "The map shows places in Accra. Tap one to visit. Drag the map to look around, or use the buttons. A friend will say hello." },
  { art: "cards", title: "2. Choose a mission", body: "Each card is a mission. It tells you what you will learn. Tap Start." },
  { art: "question", title: "3. Answer three questions", body: "Read each question. Type, tap or choose your answer. Then tap Check my answer." },
  { art: "hint", title: "4. Hints are your friends", body: "If an answer is not right, you get a hint. You can try again. Nothing is ever taken away." },
  { art: "star", title: "5. Earn stars and cedis", body: "You get stars and cedis when a mission ends. A first try right earns the most." },
  { art: "lock", title: "6. Open new places", body: "Locked places open when you have enough stars. Keep going and the whole town opens up." },
  { art: "sun", title: "7. Come back each day", body: "Play a little each day to keep your streak going. If you miss a day, your streak is safe." },
];
export const TIPS = {
  map: "Tap any place on the map to visit it. A lock means you need more stars.",
  place: "Each card is a mission. Tap Start to try one. You can choose Level 1, 2 or 3.",
  locked: "This place is locked for now. Earn stars at the open places and it will open.",
  wrong: "A wrong answer is fine here. You get a hint, and you can try again.",
};
export const TOUR = {
  map: "Hello! I am Maa Efua. Tap Accra Mall on the map. Come and visit me.",
  place: "Welcome to Accra Mall! Each card is a mission. Tap Start on “Which is cheaper?”",
  wrong: "Let us try a wrong answer on purpose, so you can meet the hints. Choose “{wrong}”. Then tap Check my answer.",
  hint: "See? No telling-off. You get a hint, and you can try again. Now choose “{right}”.",
  right: "Well done! That is how a mission goes. Tap Next question.",
  q2: "One more question. Read it, choose the answer you think is right, and check it.",
  next2: "Good work. Tap See how I did.",
  results: "You earned stars and cedis! Stars open new places. {unlock}",
  end: "You can do it! The map is waiting. Go and meet your other friends.",
  lost: "Want to carry on with the tour? Go back to the map and tap Accra Mall.",
  unlockOpen: "The School is open now. Look for it on the map.",
  unlockMore: "The School opens at 3 stars. You have {stars}.",
};
export const GREET = { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening" };
/** Every string a child reads in these screens, for the reading-level test. */
export const childTexts = () => [...INTRO.flatMap((s) => [s.title, s.body]), ...HOWTO.flatMap((s) => [s.title.replace(/^\d\. /, ""), s.body]), ...Object.values(TIPS), ...Object.values(TOUR).map((t) => t.replace(/\{\w+\}/g, "red"))];
