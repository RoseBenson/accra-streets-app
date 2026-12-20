// The character editor's choices (skin tones, hair and headwrap styles, clothes colourways, extras, walking trails). Pure data and validation, no DOM,
// shared by the picture drawn in the page and the walker on the 3D map. The plain strip colourways are GENERIC woven-strip colours, not any named
// cloth. A few round-four items are named after real things (kente-style cloth, adinkra-style footprints, a school uniform, a football kit, a boat-
// captain hat): they are made-up cartoon versions and are all flagged needs-review so a Ghanaian reviewer can check names, styles and respect.
// The lists only ever grow at the end, so a saved look (a handful of small numbers) always means the same thing. Which items are free and which
// are earned lives in wardrobe.js.
export const SKINS = ["#8a5a3c", "#6b4226", "#5c3a21", "#a06a46", "#4a2e1a", "#c28a5e"];
export const SKIN_NAMES = ["Warm brown", "Deep brown", "Dark brown", "Light brown", "Rich deepest brown", "Golden brown"];
export const HAIR = [{ id: "short", name: "Short hair" }, { id: "puffs", name: "Two puffs" }, { id: "braids", name: "Braids" }, { id: "wrap", name: "Headwrap" }, { id: "cap", name: "Cap" },
  { id: "afro", name: "Round afro" }, { id: "captain", name: "Boat-captain hat" }, { id: "chef", name: "Chef hat" }, { id: "driver", name: "Trotro driver's cap" }, { id: "scholar", name: "Scholar cap" }, { id: "long", name: "Long hair" }];
export const CLOTHS = [
  { id: "sunrise", name: "Sunrise strips", main: "#c8472b", a: "#f2b33d", b: "#fff6e3" }, { id: "leaf", name: "Leaf strips", main: "#1e8b4c", a: "#f2b33d", b: "#1b1740" },
  { id: "ocean", name: "Ocean strips", main: "#2a6fa8", a: "#fff6e3", b: "#f2b33d" }, { id: "dusk", name: "Dusk strips", main: "#6b3fa0", a: "#f2b33d", b: "#c8472b" },
  { id: "gold", name: "Gold strips", main: "#f2b33d", a: "#1e8b4c", b: "#1b1740" }, { id: "night", name: "Night strips", main: "#1b1740", a: "#f2b33d", b: "#c8472b" },
  { id: "kente", name: "Kente-style cloth", main: "#c8472b", a: "#f2b33d", b: "#1e8b4c", c: "#1b1740", kind: "kente" },
  { id: "school", name: "School uniform", main: "#2a6fa8", a: "#fff6e3", b: "#1b1740", kind: "school" },
  { id: "football", name: "Football kit", main: "#1e8b4c", a: "#fff6e3", b: "#f2b33d", kind: "kit" },
  { id: "captain", name: "Captain's jacket", main: "#1b1740", a: "#f2b33d", b: "#fff6e3", kind: "captain" },
  { id: "festival", name: "Festival cloth", main: "#6b3fa0", a: "#f2b33d", b: "#c8472b", c: "#fff6e3", kind: "kente" },
  { id: "starlight", name: "Starlight cloth", main: "#1b1740", a: "#fff6e3", b: "#f2b33d", kind: "stars" },
];
export const ACCESSORIES = [{ id: "none", name: "Nothing extra" }, { id: "glasses", name: "Round glasses" }, { id: "beads", name: "Bead necklace" }, { id: "bag", name: "School bag" },
  { id: "ball", name: "Football" }, { id: "adinkra", name: "Adinkra-style pendant" }, { id: "medal", name: "Gold star medal" }, { id: "drum", name: "Little drum" }];
/** What the character leaves behind as they walk on the map. */
export const TRAILS = [{ id: "none", name: "No trail" }, { id: "dust", name: "Dust puffs" }, { id: "sparkle", name: "Sparkles" }, { id: "adinkra", name: "Adinkra-style footprints" }];
export const defaultLook = () => ({ skin: 0, hair: 0, cloth: 0, acc: 0, trail: 0 });
const idx = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : 0);
/** Keep only what is understood: five small whole numbers, each in range. Anything else becomes the default. */
export const cleanLook = (x) => (x && typeof x === "object" ? { skin: idx(x.skin, SKINS.length), hair: idx(x.hair, HAIR.length), cloth: idx(x.cloth, CLOTHS.length), acc: idx(x.acc, ACCESSORIES.length), trail: idx(x.trail, TRAILS.length) } : defaultLook());
export const lookParts = (look) => { const l = cleanLook(look); return { skin: SKINS[l.skin], hair: HAIR[l.hair], cloth: CLOTHS[l.cloth], acc: ACCESSORIES[l.acc], trail: TRAILS[l.trail] }; };
/** Ready-made characters to pick from on first use. Every item in them is free from the start, so all ten can be chosen straight away. */
export const PRESETS = [
  { id: "sunny", name: "Sunny walker", look: { skin: 0, hair: 0, cloth: 0, acc: 0, trail: 0 } },
  { id: "festival", name: "Festival day", look: { skin: 1, hair: 3, cloth: 6, acc: 2, trail: 0 } },
  { id: "school", name: "School day", look: { skin: 3, hair: 1, cloth: 7, acc: 3, trail: 0 } },
  { id: "football", name: "Football fan", look: { skin: 4, hair: 5, cloth: 8, acc: 0, trail: 0 } },
  { id: "captain", name: "Boat captain", look: { skin: 2, hair: 6, cloth: 9, acc: 1, trail: 0 } },
  { id: "trader", name: "Market trader", look: { skin: 5, hair: 3, cloth: 1, acc: 3, trail: 0 } },
  { id: "braids", name: "Braids and beads", look: { skin: 1, hair: 2, cloth: 2, acc: 2, trail: 0 } },
  { id: "cap", name: "Cool cap", look: { skin: 0, hair: 4, cloth: 4, acc: 1, trail: 0 } },
  { id: "evening", name: "Evening stroll", look: { skin: 2, hair: 5, cloth: 5, acc: 0, trail: 0 } },
  { id: "dusk", name: "Dusk dancer", look: { skin: 3, hair: 2, cloth: 3, acc: 0, trail: 0 } },
];
