// The example: three made-up players with some progress, so a visitor (or a teacher) can look around without playing first.
import { newData, newPlayer, finishMission } from "./core.js";
import { todayIso, addDays } from "./dates.js";
export function exampleData(today = todayIso()) {
  let d = newData(); d.meta.example = true;
  const kids = [["Sunny Drum", "drum", "pex0001"], ["Brave Boat", "boat", "pex0002"], ["Kind Star", "star", "pex0003"]];
  d.players = kids.map(([n, a, id]) => newPlayer(id, n, a)); d.current = d.players[0].id;
  const plan = [[0, "mall-total", 1, [0, 0, 0], 5], [0, "mall-change", 1, [0, 1, 0], 4], [0, "trotro-fare", 1, [0, 0, 1], 3], [0, "story-read", 1, [0, 0, 0], 2], [0, "makola-heaps", 2, [1, 0, 0], 1], [0, "story-vocab", 1, [0, 0, 0], 0],
    [1, "mall-pay", 1, [0, 0, 0], 3], [1, "makola-discount", 1, [3, 1, 0], 2], [1, "chop-bill", 1, [0, 0, 0], 1], [2, "story-spell", 1, [0, 0, 0], 2], [2, "arts-pattern", 1, [0, 0, 0], 1], [2, "trotro-clock", 1, [1, 0, 0], 0]];
  for (const [i, skill, level, tries, ago] of plan) d = finishMission(d, d.players[i].id, { skill, level, tries }, addDays(today, -ago)).data;
  d.players[0].streak = { last: today, count: 3, best: 3 }; return d;
}
