// Round two content for the storyteller, all ORIGINAL text written for this game and all FLAGGED for review (status "needs-review"):
// six more short stories (themes: a trickster spider, everyday kindness, honest counting, patience, teamwork), four more proverbs (very
// well-known ones, English only, origin not claimed), original riddles and rhymes, and the school spelling-bee word lists.
// Stories follow the same shape as content/stories.js: `events` are in order; `vocab` and `spell` words appear in the text.
export const MORE_STORIES = [
  { id: "story-rain", level: 1, title: "The Spider and the Rain Pot",
    text: ["It had not rained for many days, and the village was dry. Spider had a big clay pot, and he had an idea.", "“When the rain comes, I will catch every drop,” he said. “Then everyone must ask me for water.” He set his pot in the middle of the road.", "Soon dark clouds rolled in, and the rain came down hard. Plink, plonk, splash! The pot filled up in no time, and then it overflowed.", "Spider was too slow to see the flood. The water ran down the road, past the houses and into the dry gardens, and the whole village cheered.", "Spider sat in a puddle beside his silly plan. “Rain was never mine to keep,” he sighed. After that he shared his pot, and everyone gave him a seat at the table."],
    questions: [
      { q: "What did Spider want to do with the rain?", opts: ["Catch it all in his pot", "Dance in it", "Sell umbrellas"], a: 0 },
      { q: "What happened to the pot?", opts: ["It overflowed", "It broke", "It floated away"], a: 0 },
      { q: "What did Spider learn?", opts: ["Rain is for everyone to share", "Clay pots are heavy", "Clouds are dangerous"], a: 0 }],
    events: ["The village was dry.", "Spider put his pot in the road.", "The rain came down.", "The pot overflowed and the water ran to the gardens.", "Spider learned to share."],
    vocab: [{ w: "clay", m: "soft earth that is baked hard to make pots" }, { w: "overflowed", m: "went over the top because it was too full" }, { w: "cheered", m: "shouted happily" }, { w: "drop", m: "a tiny round bit of water" }],
    spell: [{ w: "rain", clue: "water that falls from the clouds" }, { w: "pot", clue: "Spider put this in the road" }, { w: "cloud", clue: "a grey or white shape in the sky" }, { w: "garden", clue: "a place where people grow plants" }] },
  { id: "story-goat", level: 1, title: "Kofi and the Lost Goat",
    text: ["Kofi was walking home from school when he heard a small cry: “Meh-eh!” A little goat was standing alone by the road.", "The goat had a red string around its neck. “You belong to someone,” said Kofi. “Let us find them.”", "He asked the bread seller. He asked the man mending shoes. At last a girl called out, “That is Mama's goat! It ran away this morning.”", "She led Kofi to a small yard. Her mother was so happy that she laughed out loud.", "“Thank you for asking everyone,” she said. Kofi felt warm inside. He knew that a good deed is its own small gift."],
    questions: [
      { q: "What did Kofi hear?", opts: ["A small cry", "A drum", "A bell"], a: 0 },
      { q: "What was around the goat's neck?", opts: ["A red string", "A blue ribbon", "A bell"], a: 0 },
      { q: "How did Kofi find the goat's owner?", opts: ["He asked people nearby", "He followed a map", "He sent a letter"], a: 0 }],
    events: ["Kofi heard a small cry.", "Kofi saw the red string on the goat.", "Kofi asked the people nearby.", "A girl knew whose goat it was.", "The goat went home."],
    vocab: [{ w: "belong", m: "to be owned by someone" }, { w: "yard", m: "a small space of ground beside a house" }, { w: "mending", m: "fixing something that is broken" }, { w: "deed", m: "something a person does" }],
    spell: [{ w: "goat", clue: "a small animal that says meh-eh" }, { w: "road", clue: "cars and trotros drive on this" }, { w: "string", clue: "a thin cord, like the red one on the goat" }, { w: "school", clue: "where Kofi was coming home from" }] },
  { id: "story-count", level: 2, title: "The Market Day Count",
    text: ["On Saturday, Ama went to the market with her grandmother. Grandmother sold tomatoes, and Ama's job was to count the money.", "A customer bought three heaps and handed over a note. Ama counted the change twice, slowly, and gave it back with a smile.", "Later a man in a hurry gave Ama a note and rushed away. Ama counted the money carefully and saw that he had paid too much. She ran after him.", "“You gave me too much,” she said, holding out the coins. The man was surprised. “Few people would have noticed,” he said.", "At the end of the day Grandmother counted the heaps and the coins. Everything matched. “Honest counting,” she said, “is better than a full basket.”"],
    questions: [
      { q: "What was Ama's job at the market?", opts: ["To count the money", "To carry baskets", "To call out prices"], a: 0 },
      { q: "Why did Ama run after the man?", opts: ["He had paid too much", "He forgot his bag", "He wanted to buy more"], a: 0 },
      { q: "What did Grandmother mean by honest counting?", opts: ["Counting fairly is worth more than a full basket", "Counting is slow", "Baskets are heavy"], a: 0 }],
    events: ["Ama went to the market with her grandmother.", "Ama counted the change for a customer.", "A man in a hurry paid too much.", "Ama ran after him with the coins.", "Grandmother and Ama counted everything at the end of the day."],
    vocab: [{ w: "customer", m: "a person who buys things" }, { w: "hurry", m: "to move fast because you have little time" }, { w: "surprised", m: "feeling a little shock because you did not expect it" }, { w: "carefully", m: "slowly, with great attention" }],
    spell: [{ w: "heaps", clue: "piles of tomatoes for sale" }, { w: "money", clue: "cedis and pesewas" }, { w: "honest", clue: "someone who tells the truth and does not cheat" }, { w: "counted", clue: "said the numbers one by one, in the past" }] },
  { id: "story-moon", level: 2, title: "The Spider and the Moon Cloth",
    text: ["Spider wanted to weave a cloth as bright as the moon. “Everyone will stop and stare,” he said. He sat at his loom and began to work.", "But Spider was impatient. He pulled the threads too fast, and the cloth came out crooked, with holes like a fishing net.", "Old Tortoise passed by. “Weaving is slow work,” he said. “One thread, then the next, and the cloth grows.” Spider rolled his eyes and kept hurrying.", "By the third day his cloth was a tangled mess. Spider groaned, unpicked it, and started again, this time pulling each thread gently.", "A week later the cloth was finished, soft and even, and it shone in the evening light. “Patience,” said Spider, “is the best thread of all.”"],
    questions: [
      { q: "What did Spider want to make?", opts: ["A cloth as bright as the moon", "A fishing net", "A drum"], a: 0 },
      { q: "Why was the first cloth crooked?", opts: ["Spider hurried", "The thread was too short", "Tortoise broke it"], a: 0 },
      { q: "What lesson does Spider learn?", opts: ["Patience makes good work", "Moons are bright", "Looms are heavy"], a: 0 }],
    events: ["Spider began to weave.", "Spider hurried and the cloth came out crooked.", "Old Tortoise gave advice.", "Spider unpicked the cloth and started again.", "The finished cloth shone in the evening light."],
    vocab: [{ w: "loom", m: "a frame that holds threads for weaving cloth" }, { w: "impatient", m: "not willing to wait" }, { w: "tangled", m: "twisted together in a knot" }, { w: "patience", m: "staying calm while you wait or work" }],
    spell: [{ w: "cloth", clue: "what Spider wove" }, { w: "weave", clue: "to make cloth from threads" }, { w: "thread", clue: "a thin line used in weaving" }, { w: "gently", clue: "softly and with care" }] },
  { id: "story-net", level: 2, title: "The Fisherman's Net",
    text: ["Every morning, Uncle Kwame and his two nephews pushed their boat into the sea. One morning, a big wave tore a hole in their net.", "“We cannot fish with a hole,” said the younger boy. “Let us buy a new net.” But the new nets cost too much.", "Uncle Kwame sat on the sand and picked up the cord. “We will mend it ourselves,” he said. “Each of you takes one side, and I will take the middle.”", "They worked all afternoon, tying each knot tight. Neighbours came to help, and by sunset the net was whole again.", "The next day the boat came back full of fish. “A net,” said Uncle Kwame, “is just many knots. Tied together, they hold the sea.”"],
    questions: [
      { q: "What tore the net?", opts: ["A big wave", "A hungry fish", "A rock"], a: 0 },
      { q: "How did they fix the net?", opts: ["They mended it together", "They bought a new one", "They gave up"], a: 0 },
      { q: "What did the boat bring back the next day?", opts: ["Plenty of fish", "Nothing at all", "A broken oar"], a: 0 }],
    events: ["The boat went out to sea.", "A wave tore a hole in the net.", "Uncle Kwame decided to mend it.", "Neighbours came to help.", "The next day the boat came back full of fish."],
    vocab: [{ w: "tore", m: "pulled apart, making a hole" }, { w: "mend", m: "to fix something that is broken" }, { w: "cord", m: "a thin, strong rope" }, { w: "neighbours", m: "people who live near you" }],
    spell: [{ w: "wave", clue: "a moving ridge of sea water" }, { w: "boat", clue: "it carries fishers on the sea" }, { w: "knot", clue: "what you tie in a rope" }, { w: "sunset", clue: "when the sun goes down" }] },
  { id: "story-hen", level: 3, title: "The Hen Who Counted Her Chicks",
    text: ["Mother Hen had seven chicks, and every evening she counted them before bed. But tonight she counted only six.", "“Oh no! One chick is lost!” she cried. She ran to the fence, the well and the mango tree, calling and calling, and her chicks ran behind her in a happy line.", "A wise old goat watched her run in circles. “Mother Hen,” he said kindly, “please stand still and count slowly, one chick at a time, and point as you go.”", "Mother Hen stood still. She pointed to each chick with her wing: one, two, three, four, five, six, and there, sitting on her own back, was number seven, fast asleep.", "Everyone laughed, including Mother Hen. “When I am worried, I forget to look,” she said. “Next time I will slow down first and count carefully.”"],
    questions: [
      { q: "How many chicks did Mother Hen have?", opts: ["Seven", "Six", "Eight"], a: 0 },
      { q: "Why did Mother Hen run in circles?", opts: ["She thought a chick was lost", "She was playing a game", "She was hungry"], a: 0 },
      { q: "Where was the seventh chick?", opts: ["Asleep on her back", "By the well", "Up the mango tree"], a: 0 }],
    events: ["Mother Hen counted only six chicks.", "She ran around looking for the lost chick.", "The goat told her to stand still and count slowly.", "She counted again, pointing at each one.", "She found the seventh chick asleep on her back."],
    vocab: [{ w: "worried", m: "feeling that something bad may happen" }, { w: "wise", m: "knowing a lot and giving good advice" }, { w: "circles", m: "round paths that go round and round" }, { w: "kindly", m: "in a gentle and caring way" }],
    spell: [{ w: "chicks", clue: "baby hens" }, { w: "counted", clue: "said the numbers one by one, in the past" }, { w: "worried", clue: "feeling that something is wrong" }, { w: "goat", clue: "the wise old animal in the story" }] },
];
export const MORE_PROVERBS = [
  { id: "prov-6", level: 2, text: "Wisdom is like a goatskin bag: every person carries their own.", meaning: "Everyone has some wisdom of their own, so we should listen to each other.", wrong: ["Goatskin bags are the best bags.", "Only old people carry bags."] },
  { id: "prov-7", level: 3, text: "Rain beats the leopard's skin, but it does not wash out the spots.", meaning: "A person's true self stays the same, even when life is hard.", wrong: ["Leopards do not like rain.", "Spots wash out in water."] },
  { id: "prov-8", level: 3, text: "It is the calm and silent water that drowns a man.", meaning: "Something that looks gentle can still be strong, so think carefully before you judge.", wrong: ["You should only swim in calm water.", "Noisy water is the safest."] },
  { id: "prov-9", level: 3, text: "A bird that flies off the earth and lands on an anthill is still on the ground.", meaning: "However high you rise, stay humble, because you are still the same person.", wrong: ["Birds love anthills.", "Anthills are very tall."] },
];
export const RIDDLES = [
  { id: "riddle-1", q: "I have four legs but I cannot walk. You put your plate on me when you eat. What am I?", a: "a table", wrong: ["a goat", "a drum"] },
  { id: "riddle-2", q: "I have a face and two hands, but I never wash. I tell you when it is time for school. What am I?", a: "a clock", wrong: ["a book", "a bell"] },
  { id: "riddle-3", q: "The more you take away from me, the bigger I get. What am I?", a: "a hole", wrong: ["a basket", "a pot"] },
  { id: "riddle-4", q: "I rise in the morning, I am warm and bright, and I help the plants to grow. What am I?", a: "the sun", wrong: ["the moon", "a lamp"] },
  { id: "riddle-5", q: "I have many knots and I catch fish, but I am not a fish. What am I?", a: "a net", wrong: ["a boat", "a rope"] },
  { id: "riddle-6", q: "I have teeth, but I never bite. I make your hair neat. What am I?", a: "a comb", wrong: ["a saw", "a brush"] },
];
/** Two-line rhymes. The child picks the word that finishes the second line. */
export const RHYMES = [
  { id: "rhyme-1", lines: ["The fisher's boat goes out to sea,", "And brings back fish for you and ___."], a: "me", wrong: ["sand", "net"] },
  { id: "rhyme-2", lines: ["I count my coins, one, two, three, four,", "Then count them all and then count ___."], a: "more", wrong: ["coin", "ten"] },
  { id: "rhyme-3", lines: ["The trotro rolls along the road,", "Carrying a heavy ___."], a: "load", wrong: ["bus", "seat"] },
  { id: "rhyme-4", lines: ["The drum goes boom, the drum goes beat,", "Come and clap with happy ___."], a: "feet", wrong: ["hands", "sound"] },
  { id: "rhyme-5", lines: ["In the market, bright and loud,", "Auntie smiles at every ___."], a: "crowd", wrong: ["stall", "heap"] },
  { id: "rhyme-6", lines: ["The sun goes down, the sky turns red,", "It is time for us to go to ___."], a: "bed", wrong: ["school", "play"] },
];
export const ALL_STORIES_ORDER = ["story-beans", "story-drum", "story-rain", "story-goat", "story-fish", "story-count", "story-moon", "story-net", "story-wisdom", "story-hen"];
/** The school spelling bee: everyday words from the stories and from daily life. Clue and word; the number of letters picks the level. */
export const SCHOOL_WORDS = [
  { w: "book", clue: "you read this" }, { w: "fish", clue: "it swims in the sea" }, { w: "coin", clue: "a small round piece of money" }, { w: "ball", clue: "you kick this in football" },
  { w: "farm", clue: "a place where food is grown" }, { w: "sand", clue: "it covers the beach" }, { w: "drum", clue: "you beat this to make music" }, { w: "bread", clue: "a loaf you can buy and slice" },
  { w: "money", clue: "cedis and pesewas" }, { w: "clock", clue: "it tells the time" }, { w: "plant", clue: "it grows in a garden" }, { w: "price", clue: "how much something costs" },
  { w: "river", clue: "moving water that flows to the sea" }, { w: "sugar", clue: "something sweet for your tea" }, { w: "market", clue: "a busy place to buy and sell" }, { w: "tomato", clue: "a red fruit used in stew" },
  { w: "plantain", clue: "a cooking banana" }, { w: "teacher", clue: "the person who helps you learn" }, { w: "football", clue: "a game played with a round ball" }, { w: "kitchen", clue: "the room where food is cooked" },
  { w: "journey", clue: "a long trip from one place to another" }, { w: "cassava", clue: "a root that is cooked and eaten" },
];
