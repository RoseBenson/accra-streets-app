// Stickers and badges with Ghanaian-flavoured names (every name is FLAGGED for review). Earned from a player's own progress, never lost.
import { SKILLS } from "./skills.js";
import { PLACES } from "./content/places.js";
export const BADGES = [
  { id: "b-first", name: "First Steps", desc: "Finish your first mission.", glyph: "foot", needs: (p) => p.missions >= 1 },
  { id: "b-cedi", name: "Cedi Counter", desc: "Earn GH₵ 20 in cedis.", glyph: "coin", needs: (p) => p.cedis >= 2000 },
  { id: "b-mall", name: "Mall Whizz", desc: "Earn 6 stars at Accra Mall.", glyph: "bag", needs: (p) => (p.placeStars.mall ?? 0) >= 6 },
  { id: "b-makola", name: "Makola Maths Star", desc: "Earn 6 stars at Makola Market.", glyph: "heap", needs: (p) => (p.placeStars.makola ?? 0) >= 6 },
  { id: "b-trotro", name: "Trotro Mate", desc: "Earn 6 stars at the Trotro station.", glyph: "bus", needs: (p) => (p.placeStars.trotro ?? 0) >= 6 },
  { id: "b-arts", name: "Weaver's Eye", desc: "Earn 6 stars at the Arts Centre.", glyph: "weave", needs: (p) => (p.placeStars.arts ?? 0) >= 6 },
  { id: "b-chop", name: "Chop Bar Chef", desc: "Earn 6 stars at the Chop bar.", glyph: "pot", needs: (p) => (p.placeStars.chop ?? 0) >= 6 },
  { id: "b-momo", name: "Mobile Money Wise", desc: "Earn 6 stars at the Mobile-money kiosk.", glyph: "phone", needs: (p) => (p.placeStars.momo ?? 0) >= 6 },
  { id: "b-harbour", name: "Harbour Helper", desc: "Earn 6 stars at Jamestown harbour.", glyph: "boat", needs: (p) => (p.placeStars.harbour ?? 0) >= 6 },
  { id: "b-story", name: "Story Keeper", desc: "Earn 6 stars at the storyteller's tree.", glyph: "tree", needs: (p) => (p.placeStars.story ?? 0) >= 6 },
  { id: "b-change", name: "Change Champion", desc: "Reach box 3 in 'Give change'.", glyph: "coin", needs: (p) => (p.skills["mall-change"]?.box ?? 0) >= 3 },
  { id: "b-3day", name: "Three Day Glow", desc: "Play on 3 days in a row.", glyph: "sun", needs: (p) => p.streak.best >= 3 },
  { id: "b-7day", name: "Seven Day Sunrise", desc: "Play on 7 days in a row.", glyph: "sun", needs: (p) => p.streak.best >= 7 },
  { id: "b-explorer", name: "Whole Town Explorer", desc: "Visit every place on the map.", glyph: "map", needs: (p) => Object.keys(p.placeStars).length >= PLACES.length },
  { id: "b-strong", name: "Strong Skill", desc: "Reach box 4 in any skill.", glyph: "star", needs: (p) => SKILLS.some((s) => (p.skills[s.id]?.box ?? 0) >= 4) },
  // added in round two and FLAGGED for review
  { id: "b-school", name: "Classroom Star", desc: "Earn 6 stars at the school.", glyph: "book", needs: (p) => (p.placeStars.school ?? 0) >= 6 },
  { id: "b-pitch", name: "Goal Getter", desc: "Earn 6 stars at the football pitch.", glyph: "ball", needs: (p) => (p.placeStars.pitch ?? 0) >= 6 },
  { id: "b-beach", name: "Sea Breeze Explorer", desc: "Earn 6 stars at the beach.", glyph: "shell", needs: (p) => (p.placeStars.beach ?? 0) >= 6 },
  { id: "b-home", name: "Home Helper", desc: "Earn 6 stars at the family home.", glyph: "house", needs: (p) => (p.placeStars.home ?? 0) >= 6 },
  { id: "b-rhythm", name: "Rhythm Keeper", desc: "Reach box 3 in a rhythm skill.", glyph: "note", needs: (p) => ["arts-rhythm", "arts-clap", "arts-beats"].some((id) => (p.skills[id]?.box ?? 0) >= 3) },
  { id: "b-dayname", name: "My Day Name", desc: "Find your day name at My stickers.", glyph: "calendar", needs: (p) => Number.isInteger(p.born) && p.born >= 0 },
];
export const badgeById = (id) => BADGES.find((b) => b.id === id);
/** Badge ids this player has earned that they do not yet hold. */
export const newBadges = (p) => BADGES.filter((b) => !p.badges.includes(b.id) && b.needs(p)).map((b) => b.id);
