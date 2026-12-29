import { z } from "zod";
import {
  spots,
  styles,
  newCareer,
  nextLevel,
  shifts,
  venues,
  venueProgress,
  type Career,
} from "./career.ts";
import { Game, menu, maxStops } from "./game.ts";
import { Departures } from "./departures.ts";

export const saveKey = "maple-mug.save";
const version = 8;
const count = z.int().nonnegative();
const index = count.max(3);
const dish = z.enum(menu);
const point = z.object({ x: z.number(), y: z.number() });
const party = z.object({
  id: count,
  size: z.int().min(1).max(4),
  fast: z.boolean(),
  patience: z.number(),
  tipCap: z.number().min(0).max(100).optional(),
});
const table = point.extend({
  capacity: z.union([z.literal(1), z.literal(2), z.literal(4)]),
  course: z.int().min(1).max(3).optional(),
  phase: z.enum([
    "Empty",
    "Walking",
    "Reading",
    "Order",
    "Ticket",
    "Queued",
    "Cooking",
    "Ready",
    "Serve",
    "Eating",
    "Pay",
    "Paying",
    "Clear",
    "Clearing",
  ]),
  time: z.number(),
  duration: z.number(),
  from: z.number(),
  fromBar: z.boolean().optional(),
  party: party.optional(),
  dish: dish.optional(),
});
const meal = z.object({ type: z.literal("Meal"), table: index, dish });
const item = z.union([
  meal,
  meal.extend({ type: z.literal("Ticket") }),
  z.object({ type: z.enum(["Dishes", "Coffee"]), table: z.int() }),
]);
const station = z.enum(["Kitchen", "Coffee", "Sink"]);
const stop = z.union([
  z.object({
    dest: station,
    action: z.enum(["Send", "Pickup", "Sink", "Coffee"]),
  }),
  z.object({
    dest: index,
    party: count,
    action: z.enum(["Order", "Pay", "Clear", "Serve", "Coffee"]),
    dish: dish.optional(),
  }),
]);
// Only these fields may be restored onto a fresh simulation. Rebuild callbacks,
// equipment, rules and object references from the current release.
const run = z.object({
  level: count.max(shifts.length - 1),
  line: z.array(party).max(4),
  tables: z.array(table).length(4),
  selected: party.optional(),
  atBar: party.optional(),
  lemonade: z.boolean().default(false),
  hands: z.array(item).max(2),
  selectedMeal: meal.optional(),
  kitchen: z.array(index).max(4),
  ready: z.array(index).max(4),
  choices: z.array(dish).max(4),
  server: point,
  target: z.union([index, station]).optional(),
  stops: z.array(stop).max(maxStops),
  route: z.array(point).max(3),
  elapsed: z.number().nonnegative(),
  arrivals: count,
  served: count,
  lost: count,
  missed: count,
  score: count,
  tips: count,
  cups: count,
  coffeeRemaining: z.number().nonnegative().default(0),
  started: z.boolean(),
  done: z.boolean(),
  chain: count,
  best: count,
  last: z.string(),
});
const walker = point.extend({
  id: count,
  aisle: z.number(),
  exit: z.number(),
  distance: z.number(),
});
const careerSchema = z.object({
  completed: count.max(shifts.length),
  coins: count,
  tables: z.int().min(1).max(4),
  coffee: z.boolean(),
  decor: z.boolean(),
  stove: z.boolean(),
  reader: z.boolean(),
  bar: z.boolean(),
  floor: z.boolean(),
  roof: z.boolean(),
  windows: z.boolean(),
  rugs: z.boolean(),
  layout: z.array(z.enum(styles).nullable()).length(spots.length),
});
const progress = careerSchema.omit({ coins: true }).extend({
  scores: z.array(count).max(shifts.length),
});
const venueIndex = count.max(venues.length - 1);
const careerV8 = progress.extend({
  coins: count,
  venue: venueIndex,
  tourBest: count,
  others: z.array(progress.nullable()).length(venues.length),
});
const schema = z.object({
  version: z.literal(version),
  career: careerV8,
  shopping: z.boolean().optional(),
  tour: z.object({ leg: venueIndex, score: count }).nullable().optional(),
  receipt: z
    .object({
      level: count.max(shifts.length - 1).optional(),
      score: count,
      tips: count,
      earned: count,
      served: count,
      cups: count,
    })
    .nullable(),
  music: z.boolean(),
  muted: z.boolean(),
  run: run.nullable(),
  walkers: z.array(walker),
});

export type Receipt = z.infer<typeof schema>["receipt"];
export type Session = {
  career: Career;
  receipt: Receipt;
  shopping?: boolean;
  tour?: { leg: number; score: number } | null;
  music: boolean;
  muted: boolean;
  game: Game;
  departures: Departures;
};
export function fresh(venue = 0): Session {
  const career = newCareer(venue);
  return {
    career,
    receipt: null,
    music: true,
    muted: false,
    game: new Game(0, career),
    departures: new Departures(),
  };
}

export function encode(s: Session) {
  const shopping = !!(s.shopping || s.receipt);
  return JSON.stringify({
    version,
    shopping,
    tour: s.tour ?? null,
    career: s.career,
    receipt: s.receipt,
    music: s.music,
    muted: s.muted,
    run: shopping ? null : run.parse(s.game),
    walkers: shopping ? [] : s.departures.walkers,
  });
}

// Restore repairs bundled with tables before version 4. Version 1 is the progress-only
// format. Unknown versions must never be treated as an empty café.
function migrateCafe(data: unknown): unknown {
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 1
  ) {
    const legacy = careerSchema
      .pick({ completed: true, coins: true, tables: true, coffee: true })
      .parse(data);
    return migrateCafe({
      version: 3,
      career: { ...newCareer(), ...legacy },
      receipt: null,
      music: true,
      muted: false,
      run: null,
      walkers: [],
    });
  }
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 2 &&
    "career" in data
  ) {
    const legacy = careerSchema
      .omit({
        reader: true,
        bar: true,
        layout: true,
        roof: true,
        windows: true,
        floor: true,
        rugs: true,
      })
      .parse(data.career);
    return migrateCafe({
      ...data,
      version: 3,
      career: { ...newCareer(), ...legacy },
    });
  }
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 3
  ) {
    const legacy = schema
      .extend({
        version: z.literal(3),
        career: careerSchema.omit({
          reader: true,
          roof: true,
          windows: true,
          floor: true,
          rugs: true,
        }),
        run: run.omit({ cups: true }).nullable(),
        receipt: schema.shape.receipt.unwrap().omit({ cups: true }).nullable(),
      })
      .parse(data);
    const c = legacy.career;
    const repaired = c.tables >= 2 || c.decor;
    return {
      ...legacy,
      version: 7,
      career: {
        ...c,
        reader: false,
        floor: repaired,
        roof: repaired,
        windows: c.tables >= 3,
        rugs: c.tables === 4 || c.decor,
      },
      run: legacy.run && { ...legacy.run, cups: 0 },
      receipt: legacy.receipt && { ...legacy.receipt, cups: 0 },
    };
  }
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    data.version === 4 &&
    "career" in data
  ) {
    const old = careerSchema.omit({ reader: true }).parse(data.career);
    return { ...data, version: 7, career: { ...old, reader: false } };
  }
  if (
    data &&
    typeof data === "object" &&
    "version" in data &&
    (data.version === 5 || data.version === 6) &&
    "run" in data
  ) {
    if (!data.run) return { ...data, version: 7 };
    const previous = run
      .extend({
        tables: z.array(
          table.extend({
            phase: table.shape.phase.or(z.enum(["Bill", "Print"])),
          }),
        ),
        target: run.shape.target.or(z.literal("Cashier")),
        stops: z
          .array(
            stop
              .or(
                z.object({
                  dest: z.literal("Cashier"),
                  action: z.literal("Print"),
                }),
              )
              .or(
                z.object({
                  dest: index,
                  party: count,
                  action: z.literal("Bill"),
                }),
              ),
          )
          .max(maxStops),
      })
      .parse(data.run);
    for (const t of previous.tables)
      if (t.phase === "Bill" || t.phase === "Print") t.phase = "Pay";
    // Preserve explicit payment order. A lone bill request becomes a direct payment.
    previous.stops = previous.stops
      .filter(
        (s) =>
          s.action !== "Print" &&
          !(
            s.action === "Bill" &&
            previous.stops.some(
              (p) => p.action === "Pay" && p.party === s.party,
            )
          ),
      )
      .map((s) => (s.action === "Bill" ? { ...s, action: "Pay" as const } : s));
    if (previous.target !== previous.stops[0]?.dest) {
      previous.target = undefined;
      previous.route = [];
    }
    return { ...data, version: 7, run: previous };
  }
  return data;
}

function migrate(raw: unknown) {
  const data = migrateCafe(raw);
  if (
    !data ||
    typeof data !== "object" ||
    !("version" in data) ||
    data.version !== 7
  )
    return data;
  const legacy = schema
    .extend({ version: z.literal(7), career: careerSchema })
    .parse(data);
  const career = { ...newCareer(1), ...legacy.career };
  // Older saves recorded wins, but only retained the score on the last receipt.
  for (let i = 0; i < career.completed; i++) career.scores[i] = shifts[i].goal;
  if (legacy.receipt) {
    const level = legacy.receipt.level ?? career.completed - 1;
    if (level >= 0 && level < career.completed)
      career.scores[level] = Math.max(
        career.scores[level],
        legacy.receipt.score,
      );
  }
  return { ...legacy, version, career, shopping: !!legacy.receipt, tour: null };
}

export function decode(raw: string): Session {
  const {
    career,
    receipt,
    shopping,
    tour,
    music,
    muted,
    run: saved,
    walkers,
  } = schema.parse(migrate(JSON.parse(raw)));
  if (career.others[career.venue]) throw Error("Duplicate venue");
  for (const [i, venue] of venues.entries()) {
    const state = venueProgress(career, i);
    if (!state) continue;
    if (
      state.completed > venue.shifts.length ||
      state.scores.length !== venue.shifts.length ||
      (venue.counter && (state.tables > 2 || state.bar || state.coffee)) ||
      (i > 0 && !venueProgress(career, i - 1))
    )
      throw Error("Invalid venue progress");
  }
  const level = saved?.level ?? nextLevel(career);
  if (level > nextLevel(career) || (shopping && saved))
    throw Error("Invalid shift");
  if (
    tour &&
    (!saved ||
      tour.leg !== career.venue ||
      level !== venues[career.venue].shifts.length - 1 ||
      !venues.every(
        (v, i) => venueProgress(career, i)?.completed === v.shifts.length,
      ))
  )
    throw Error("Invalid tour");
  if (receipt && (!career.completed || saved)) throw Error("Invalid shop save");

  const game = new Game(level, career);
  const departures = new Departures();
  if (saved) {
    if (
      (saved.atBar &&
        (!career.bar || saved.line.some((p) => p.id === saved.atBar?.id))) ||
      (saved.lemonade && !saved.atBar) ||
      saved.arrivals > game.shift.sizes.length ||
      saved.tables.some(
        (t, i) =>
          (t.phase === "Empty") !== !t.party ||
          (t.party && !game.open(i)) ||
          (t.course ?? 1) > (game.shift.courses ?? 1) ||
          t.capacity !== game.tables[i].capacity,
      ) ||
      saved.kitchen.some((i) => !saved.tables[i].party) ||
      saved.ready.some((i) => saved.tables[i].phase !== "Ready") ||
      (saved.target !== saved.stops[0]?.dest && saved.route.length > 0)
    )
      throw Error("Incompatible shift");
    const { selected, selectedMeal, ...fields } = saved;
    Object.assign(game, fields);
    game.selected =
      game.atBar?.id === selected?.id && selected
        ? game.atBar
        : game.line.find((p) => p.id === selected?.id);
    const active = game.hands.find(
      (h) => h.type === "Meal" && h.table === selectedMeal?.table,
    );
    if (active?.type === "Meal") game.selectMeal(active);
    departures.walkers = walkers;
  }
  return { career, receipt, shopping, tour, music, muted, game, departures };
}

export class LocalSave {
  problem = "";
  load() {
    let raw: string | null;
    try {
      raw = localStorage.getItem(saveKey);
    } catch {
      this.problem = "Storage unavailable";
      return fresh();
    }
    if (raw === null) return fresh();
    try {
      return decode(raw);
    } catch {
      this.problem = "Incompatible save";
      return fresh();
    }
  }
  write(s: Session) {
    if (this.problem) return;
    try {
      localStorage.setItem(saveKey, encode(s));
    } catch {
      this.problem = "Save failed";
    }
  }
  clear() {
    try {
      localStorage.removeItem(saveKey);
      this.problem = "";
      return true;
    } catch {
      this.problem = "Cannot delete save";
      return false;
    }
  }
}
