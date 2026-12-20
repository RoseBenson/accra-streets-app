// Places on the map. Every fact is short and conservative and is FLAGGED for review by a Ghanaian educator (the original eight were approved on
// 2026-12-19; the four added in round two, School, Football pitch, Beach and Family home, are awaiting review). The position of each place comes from
// the world model (src/world.js), which echoes Accra's layout in a stylised way. `unlock` is the number of stars needed before a place opens.
import { POS, toSvg } from "../world.js";
const at = (id) => toSvg(POS[id]);
export const PLACES = [
  { id: "mall", name: "Accra Mall", short: "Accra Mall", what: "The supermarket", ...at("mall"), unlock: 0, who: "efua", colour: "#C8472B", facts: [{ id: "fact-mall-1", text: "Accra Mall is a large shopping mall in Accra, with a big supermarket." }] },
  { id: "trotro", name: "Trotro station", short: "Trotro station", what: "Circle, where the trotros wait", ...at("trotro"), unlock: 0, who: "kofi", colour: "#F2B33D", facts: [{ id: "fact-trotro-1", text: "A trotro is a shared minibus that people use all over Ghana." }, { id: "fact-trotro-2", text: "Circle is a busy place in Accra where many trotros and buses meet." }] },
  { id: "makola", name: "Makola Market", short: "Makola Market", what: "Heaps, tins and kilograms", ...at("makola"), unlock: 0, who: "adwoa", colour: "#1E8B4C", facts: [{ id: "fact-makola-1", text: "Makola is one of Accra's largest markets." }] },
  { id: "story", name: "The storyteller's tree", short: "Storyteller's tree", what: "Tales, proverbs and spelling", ...at("story"), unlock: 0, who: "serwaa", colour: "#6B3FA0", facts: [{ id: "fact-story-1", text: "Telling stories out loud is a much-loved tradition across Ghana." }] },
  { id: "school", name: "The school", short: "School", what: "Times tables, bonds and spelling", ...at("school"), unlock: 3, who: "aba", colour: "#2A6FA8", facts: [{ id: "fact-school-1", text: "At school, children learn together with their teacher." }] },
  { id: "arts", name: "Arts Centre", short: "Arts Centre", what: "Patterns, beads and cloth", ...at("arts"), unlock: 6, who: "akua", colour: "#C8472B", facts: [{ id: "fact-arts-1", text: "The Arts Centre in Accra is known for its craft stalls." }] },
  { id: "home", name: "Family home", short: "Family home", what: "Sharing, budgets and calendars", ...at("home"), unlock: 8, who: "yaa", colour: "#6B3FA0", facts: [{ id: "fact-home-1", text: "Sharing food is an important part of family life." }] },
  { id: "chop", name: "Chop bar", short: "Chop bar", what: "Menus, portions and bills", ...at("chop"), unlock: 10, who: "abena", colour: "#F2B33D", facts: [{ id: "fact-chop-1", text: "A chop bar is a small local restaurant that serves Ghanaian dishes." }] },
  { id: "pitch", name: "The football pitch", short: "Football pitch", what: "Goals, tallies and tables", ...at("pitch"), unlock: 13, who: "yaw", colour: "#1E8B4C", facts: [{ id: "fact-pitch-1", text: "Football is a much-loved sport in Ghana." }] },
  { id: "momo", name: "Mobile-money kiosk", short: "Mobile-money kiosk", what: "Sending, receiving and staying safe", ...at("momo"), unlock: 16, who: "kwesi", colour: "#1E8B4C", facts: [{ id: "fact-momo-1", text: "Many people in Ghana use mobile money to send and receive money with a phone." }] },
  { id: "beach", name: "The beach", short: "The beach", what: "Measuring, tides and sharing", ...at("beach"), unlock: 19, who: "araba", colour: "#2A6FA8", facts: [{ id: "fact-beach-1", text: "Accra is on the coast, so the sea is never far away." }] },
  { id: "harbour", name: "Jamestown harbour", short: "Jamestown harbour", what: "Fish, tens and hundreds", ...at("harbour"), unlock: 22, who: "kojo", colour: "#2A6FA8", facts: [{ id: "fact-harbour-1", text: "Jamestown is an old fishing community in Accra, with a lighthouse by the sea." }] },
];
export const MAP_NOTE = "An illustrated map, not to scale.";
/** The original eight places, reviewed on 2026-12-19. The other four are new in round two. */
export const ORIGINAL_PLACE_IDS = ["mall", "trotro", "makola", "story", "arts", "chop", "momo", "harbour"];
export const placeById = (id) => PLACES.find((p) => p.id === id);
