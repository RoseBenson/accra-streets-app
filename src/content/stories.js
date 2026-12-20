// Four ORIGINAL retellings built on traditional trickster-tale themes (a clever, greedy spider who learns a lesson). The words are our own,
// not copied from any published text. The spider is the traditional character; the traditional name is Ananse. All are FLAGGED for review.
// `events` are in the right order. `vocab` and `spell` words all appear in the story. `level` is the difficulty (1 to 3).
export const STORIES = [
  { id: "story-beans", level: 1, title: "The Spider and the Beans",
    text: ["Spider was very hungry. In the village, a pot of beans was cooking on the fire.", "The beans were for everyone, to share at sunset. But Spider wanted them all.", "So he ran to the village and shouted, “Come quickly! There is a big snake by the river!” Everyone ran to look.", "Spider crept back to the pot and began to eat. But the beans were hot, very hot! “Ow!” he cried, and he jumped into the river to cool his mouth.", "When the village came back, they saw an empty pot and a wet, grumbling spider. “Next time,” said the oldest woman, “come to the sharing, and you will have a fair bowl.”"],
    questions: [
      { q: "What was cooking on the fire?", opts: ["Beans", "Fish", "Rice"], a: 0 },
      { q: "Why did Spider shout about a snake?", opts: ["He was frightened", "So everyone would leave the pot", "He wanted to play a game"], a: 1 },
      { q: "What happened when Spider ate the beans?", opts: ["They were too hot", "They were too salty", "They were too cold"], a: 0 }],
    events: ["Spider smelled the beans.", "Spider shouted about a snake.", "Everyone ran to look.", "Spider ate the hot beans.", "Spider jumped in the river."],
    vocab: [{ w: "village", m: "a small place where people live close together" }, { w: "crept", m: "moved quietly and slowly" }, { w: "share", m: "to give a part to other people" }, { w: "sunset", m: "the time when the sun goes down" }],
    spell: [{ w: "beans", clue: "small seeds that Spider wanted to eat" }, { w: "river", clue: "moving water that Spider jumped into" }, { w: "snake", clue: "the long animal that Spider made up" }, { w: "fire", clue: "the pot sat on this" }] },
  { id: "story-drum", level: 1, title: "The Borrowed Drum",
    text: ["Spider wanted to be the best drummer in the village. He had no drum, so he borrowed one from his neighbour, the hen.", "“Please look after it,” said the hen. “It is old and its skin is thin.” Spider promised.", "That night he played so hard and so loud that the drum went CRACK. Spider was frightened. He hid the drum under his bed and told nobody.", "In the morning the hen came to ask for her drum. Spider’s legs shook. At last he told the truth and said sorry.", "The hen was sad, but she smiled. “Thank you for telling me,” she said. “Together we can mend it.” They fixed it with a patch of leaf and tree glue, and the drum sang again, softer but sweet."],
    questions: [
      { q: "Who did Spider borrow the drum from?", opts: ["The hen", "The goat", "The fisher"], a: 0 },
      { q: "What did Spider do after the drum cracked?", opts: ["He threw it away", "He hid it under his bed", "He ran to the river"], a: 1 },
      { q: "Why did the hen smile at the end?", opts: ["Spider told the truth and said sorry", "The drum was new", "She did not like the drum"], a: 0 }],
    events: ["Spider borrowed the drum.", "Spider played too hard and the drum cracked.", "Spider hid the drum under his bed.", "Spider told the truth and said sorry.", "Spider and the hen mended the drum."],
    vocab: [{ w: "borrow", m: "to take something and give it back later" }, { w: "neighbour", m: "a person who lives near you" }, { w: "mend", m: "to fix something that is broken" }, { w: "promise", m: "to say you will definitely do something" }],
    spell: [{ w: "drum", clue: "an instrument you beat with your hands" }, { w: "hen", clue: "a mother bird that lays eggs" }, { w: "truth", clue: "what is real and honest" }, { w: "mend", clue: "to fix something broken" }] },
  { id: "story-fish", level: 2, title: "The Spider and the Fish Board",
    text: ["Every Friday the fishing boats came home. Spider always reached the shore first.", "He saw a huge pile of fish and thought, “If I say it is all mine, nobody will argue.” So he wrote SPYDUR’S FISH on a board and pushed it into the sand.", "A fisher girl read it and laughed. “Who is Spydur?” she asked. Spider went red with shame, because he could not spell his own name.", "Then the tide came in, and the sea carried the board away. “The fish belong to the people who caught them,” said the girl, “but there is plenty to share if you help us carry the baskets.”", "Spider carried baskets all morning. At sunset he went home with a heavy bag of fish and a lesson: honest work is better than a clever trick."],
    questions: [
      { q: "What did Spider write on the board?", opts: ["SPIDER’S FISH", "SPYDUR’S FISH", "MY FISH"], a: 1 },
      { q: "Why did the fisher girl laugh?", opts: ["The name was spelled wrongly", "The board was too big", "Spider fell over"], a: 0 },
      { q: "How did Spider get his fish in the end?", opts: ["He took them in the night", "He helped carry the baskets", "He bought them at the market"], a: 1 }],
    events: ["The boats came home.", "Spider put up a board.", "The fisher girl laughed at the spelling.", "The tide took the board away.", "Spider carried baskets and got his fish."],
    vocab: [{ w: "shore", m: "the land beside the sea" }, { w: "tide", m: "the sea moving in and out each day" }, { w: "basket", m: "a woven container for carrying things" }, { w: "honest", m: "telling the truth and not cheating" }],
    spell: [{ w: "shore", clue: "the land at the edge of the sea" }, { w: "basket", clue: "you carry fish in this" }, { w: "tide", clue: "the sea comes in and goes out with this" }, { w: "honest", clue: "someone who tells the truth is this" }] },
  { id: "story-wisdom", level: 3, title: "The Pot of Wisdom",
    text: ["Long ago, Spider decided to gather all the wisdom in the world, so that nobody else would ever be clever. He collected ideas from every corner of the land and put them into a great clay pot.", "“Now I must hide it where no one can reach it,” he said. He chose the top of the tallest tree. He tied the pot to his belly and began to climb, but the pot kept bumping against the trunk, and he slipped back again and again.", "His young son watched from below. “Father,” he said gently, “why not tie the pot to your back? Then your hands and feet can climb.”", "Spider stopped. He realised that his child had just shared a piece of wisdom that was not in the pot. He was so angry and ashamed that he let go. The pot fell and cracked, and the wisdom scattered in every direction.", "People all over the land picked up the pieces. That is why everyone has a little wisdom, and why nobody has all of it."],
    questions: [
      { q: "Why did Spider want to gather all the wisdom?", opts: ["So that nobody else would be clever", "So that he could sell it", "So that he could give it away"], a: 0 },
      { q: "Why was Spider slipping as he climbed?", opts: ["The tree was wet", "The pot on his belly bumped the trunk", "He was too tired"], a: 1 },
      { q: "What does the ending of the story teach us?", opts: ["Nobody has all the wisdom, so we learn from each other", "Trees are dangerous to climb", "Pots break easily"], a: 0 }],
    events: ["Spider gathered wisdom into a pot.", "Spider chose the tallest tree.", "The pot on his belly made him slip.", "His son said to tie it to his back.", "The pot fell and the wisdom scattered."],
    vocab: [{ w: "wisdom", m: "knowing what is wise and true" }, { w: "gather", m: "to bring things together in one place" }, { w: "realise", m: "to suddenly understand something" }, { w: "scatter", m: "to throw or spread in many directions" }],
    spell: [{ w: "wisdom", clue: "knowing what is wise and true" }, { w: "gather", clue: "to bring things together" }, { w: "clay", clue: "the pot was made of this" }, { w: "scatter", clue: "to spread in every direction" }] },
];
import { MORE_STORIES } from "./more.js";
/** The four reviewed stories plus the six added in round two (awaiting review). */
export const ALL_STORIES = [...STORIES, ...MORE_STORIES];
export const storyById = (id) => ALL_STORIES.find((s) => s.id === id);
export const RHYME_FAMILIES = [
  { level: 1, words: ["cat", "hat", "mat", "bat"] }, { level: 1, words: ["fish", "dish", "wish"] }, { level: 1, words: ["tree", "bee", "key", "sea"] },
  { level: 1, words: ["day", "play", "say", "stay"] }, { level: 2, words: ["light", "night", "bright", "right"] }, { level: 2, words: ["boat", "coat", "goat", "float"] },
  { level: 2, words: ["rain", "train", "plain", "drain"] }, { level: 2, words: ["round", "sound", "ground", "found"] }, { level: 3, words: ["blue", "shoe", "two", "new"] },
  { level: 3, words: ["door", "floor", "more", "four"] }, { level: 3, words: ["fair", "bear", "chair", "stair"] }, { level: 3, words: ["knows", "nose", "rose", "goes"] },
];
