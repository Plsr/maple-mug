// Fixed decision intervals with seeded jitter. Only use normal player inputs.
import { Game } from "../src/game.ts";
import { venues, newCareer, stars } from "../src/career.ts";

function play(venue, level, gear, seconds, seed) {
  const c = newCareer(venue);
  const shift = venues[venue].shifts[level];
  Object.assign(c, { tables: shift.tables, completed: level, ...gear });
  if (level === venues[venue].shifts.length - 1)
    Object.assign(c, { roof: true, rugs: true, windows: true, floor: true });
  const g = new Game(level, c);
  for (let turn = 0; !g.done && turn < 1600; turn++) {
    if (g.sushi) {
      const pair = g.line.findIndex((p) => p.size === 2);
      if (pair >= 0) {
        const seat = g.tables.findIndex((_, i) => g.fits(i, g.line[pair]));
        if (seat >= 0) {
          g.select(pair);
          g.send(seat);
        }
      }
    }
    if (g.takeaway && g.line.length) {
      const seat = g.tables.findIndex((_, i) => g.fits(i, g.line[0]));
      if (seat >= 0) {
        g.select(0);
        g.send(seat);
      }
    }
    for (let j = g.line.length - 1; !g.counter && j >= 0; j--) {
      const i = [0, 2, 1, 3].find((k) => g.fits(k, g.line[j]));
      if (i !== undefined) {
        g.select(j);
        g.send(i);
      }
    }
    if (!g.stops.length && g.busyTable === -1) {
      const find = (phase) => g.tables.findIndex((t) => t.phase === phase);
      if (g.activeMeal) g.send(g.activeMeal.table);
      else if (g.nextOven) g.send(g.nextOven);
      else if (g.nextPrep) g.send(g.nextPrep);
      else if (find("Pay") >= 0) g.send(find("Pay"));
      else if ((g.free || c.washer >= 2) && find("Clear") >= 0)
        g.send(find("Clear"));
      else if (g.free && find("Order") >= 0) g.send(find("Order"));
      else if (g.nextKitchen) g.send("Kitchen");
      else if (g.has("Dishes") && !g.free) g.send("Sink");
      else if (
        g.sushi &&
        g.belt.length < g.beltCapacity &&
        (g.tables.some((t) => t.phase === "Hungry") ||
          g.arrivals < g.shift.sizes.length ||
          g.line.length ||
          g.tables.some(
            (t) =>
              t.phase === "Walking" ||
              (t.phase === "Eating" && t.plates < g.appetite(t)),
          ))
      ) {
        g.send("PrepSushi");
        g.send("PrepSushi");
        g.send("Belt");
      } else if (g.has("Dishes")) g.send("Sink");
    }
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const frames = Math.round(40 * seconds * (0.65 + (0.7 * seed) / 2 ** 32));
    for (let f = 0; f < frames && !g.done; f++) g.update(0.025 * g.pace);
  }
  if (!g.done) throw Error(shift.name + " stalled");
  return {
    stars: stars(g.score, shift.goal),
    score: g.score,
    lost: g.lost + g.missed,
    time: g.elapsed / g.pace,
  };
}
const profiles = {
  basic: {},
  previous: { reader: 2, stove: 1 },
  budget: { reader: 1, washer: 1 },
  moderate: { shoes: 1, tray: 1, reader: 2, stove: 1, washer: 1 },
  full: { shoes: 3, tray: 3, reader: 3, stove: 3, washer: 3 },
};
const n = Number(process.argv[2] ?? 30);
console.log(
  "venue | shift | seconds | profile | wins | three stars | mean score | lost | seconds played",
);
for (const [v, venue] of venues.entries()) {
  const finale = venue.shifts.length - 1;
  for (const level of venue.pizzeria || venue.sushi
    ? venue.shifts.keys()
    : [0, finale]) {
    // Compare the second oven alone with an unupgraded room on every shift.
    const setups = { basic: {} };
    if (level === 0) setups.portable = { shoes: 3, tray: 3 };
    if (level === finale) Object.assign(setups, profiles);
    if (venue.pizzeria) {
      setups.twoOvens = { secondOven: true };
      if (setups.full) setups.full = { ...setups.full, secondOven: true };
    }
    const delays =
      level === finale ? [0.25, 0.5, 0.75, 1.25] : [level === 0 ? 0.5 : 0.75];
    for (const delay of delays) {
      for (const [name, gear] of Object.entries(setups)) {
        const runs = Array.from({ length: n }, (_, i) =>
          play(v, level, gear, delay, i + 1),
        );
        const mean = (k) =>
          (runs.reduce((sum, r) => sum + r[k], 0) / n).toFixed(1);
        console.log(
          [
            venue.name,
            level + 1,
            delay,
            name,
            runs.filter((r) => r.stars).length,
            runs.filter((r) => r.stars === 3).length,
            mean("score"),
            mean("lost"),
            mean("time"),
          ].join(" | "),
        );
      }
    }
  }
}
