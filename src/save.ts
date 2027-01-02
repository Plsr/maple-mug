import { tools, type Section } from "./lessons.ts";
import { comments, historyLimit } from "./reviews.ts";
import { z } from "zod";
import {
  spots,
  styles,
  newCareer,
  nextLevel,
  shifts,
  venues,
  truckDishes,
  mainRoute,
  littleItaly,
  prerequisite,
  venueProgress,
  type Career,
} from "./career.ts";
import {
  Game,
  isPrep,
  isOven,
  isPizza,
  burnSeconds,
  menu,
  maxStops,
  sushiBudget,
  plateCost,
  teaGuest,
} from "./game.ts";
import { Departures } from "./departures.ts";
import { personalities } from "./guests.ts";

export const saveKey = "maple-mug.save";
const version = 22;
// The diner can grow to six stools. Validate the specific room after parsing.
const maxPlaces = 6;
const maxShifts = Math.max(...venues.map((v) => v.shifts.length));
const count = z.int().nonnegative();
const loyalty = count.max(3).default(0);
const personality = z.enum(personalities).optional();
const index = count.max(maxPlaces - 1);
const dish = z.enum(menu);
const point = z.object({ x: z.number(), y: z.number() });
const reviews = z
  .array(
    z.object({
      id: count,
      personality,
      stars: z.int().min(1).max(5),
      reason: z.enum(Object.keys(comments) as (keyof typeof comments)[]),
    }),
  )
  .max(Math.max(...venues.flatMap((v) => v.shifts.map((s) => s.sizes.length))));
const party = z.object({
  wait: z.number().nonnegative().optional(),
  blocked: z.number().nonnegative().optional(),
  hadDrink: z.boolean().optional(),
  id: count,
  size: z.int().min(1).max(4),
  fast: z.boolean(),
  personality,
  lowest: z.number().min(0).max(100).optional(),
  patience: z.number(),
  comboCoffee: z.boolean().optional(),
  teaServed: z.boolean().optional(),
  tipCap: z.number().min(0).max(100).optional(),
});
const oven = z.enum(["Oven1", "Oven2"]);
const table = point.extend({
  oven: oven.optional(),
  burnRemaining: z.number().positive().max(burnSeconds).optional(),
  burnt: z.boolean().optional(),
  capacity: z.union([z.literal(1), z.literal(2), z.literal(4)]),
  plates: count.max(3).optional(),
  course: z.int().min(1).max(4).optional(),
  phase: z.enum([
    "Empty",
    "Walking",
    "Reading",
    "Hungry",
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
const station = z.enum([
  "Kitchen",
  "PrepSushi",
  "Tea",
  "Belt",
  ...oven.options,
  "Coffee",
  "Sink",
  "Taco",
  "Salad",
  "Nachos",
]);
const stop = z.union([
  z.object({
    dest: station,
    orderId: count.optional(),
    action: z.enum(["Send", "Pickup", "Sink", "Coffee"]),
  }),
  z.object({
    dest: index,
    party: count,
    action: z.enum(["Order", "Pay", "Clear", "Serve", "Coffee", "Tea"]),
    dish: dish.optional(),
  }),
]);
// Only these fields may be restored onto a fresh simulation. Rebuild callbacks,
// equipment, rules and object references from the current release.
const run = z.object({
  reviews: reviews.default([]),
  level: count.max(maxShifts - 1),
  loyalty,
  bonuses: z.partialRecord(z.enum(personalities), count).default({}),
  line: z.array(party).max(4),
  pickupLine: z.array(party).max(4).default([]),
  tables: z.array(table).min(4).max(maxPlaces),
  selected: party.optional(),
  atBar: party.optional(),
  lemonade: z.boolean().default(false),
  hands: z.array(item).max(5),
  selectedMeal: meal.optional(),
  kitchen: z.array(index).max(maxPlaces),
  pizzaQueue: z.array(index).max(maxPlaces).default([]),
  sushiPrep: z.union([z.literal(-1), z.number().nonnegative()]).default(-1),
  tea: z.boolean().default(false),
  stock: count.max(1).default(0),
  loaded: count.default(0),
  belt: z
    .array(z.object({ dish, elapsed: z.number().nonnegative() }))
    .max(5)
    .default([]),
  ready: z.array(index).max(maxPlaces),
  choices: z.array(dish).max(maxPlaces),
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
  reserveCup: z.boolean().default(false),
  coffeeRemaining: z.number().nonnegative().default(0),
  started: z.boolean(),
  done: z.boolean(),
  chain: count,
  best: count,
  last: z.string(),
});
const walker = point.extend({
  id: count,
  personality,
  member: count.max(3).optional(),
  aisle: z.number(),
  exit: z.number(),
  distance: z.number(),
});
const tier = count.max(3);
// Original readers already paid in half a second, equivalent to tier two.
const legacyTier = (owned: number) =>
  z.union([tier, z.boolean().transform((v) => (v ? owned : 0))]);
const careerSchema = z.object({
  completed: count.max(shifts.length),
  coins: count,
  tables: z.int().min(1).max(4),
  coffee: legacyTier(1),
  decor: z.boolean(),
  stove: legacyTier(1),
  reader: legacyTier(2),
  bar: z.boolean(),
  floor: z.boolean(),
  roof: z.boolean(),
  windows: z.boolean(),
  rugs: z.boolean(),
  layout: z.array(z.enum(styles).nullable()).length(spots.length),
});
const progress = careerSchema.omit({ coins: true }).extend({
  washer: tier.default(0),
  secondOven: z.boolean().default(false),
  journal: z
    .array(
      z.object({ level: count.max(maxShifts - 1), reviews: reviews.min(1) }),
    )
    .max(historyLimit)
    .default([]),
  finishes: z
    .array(z.enum(["floor", "roof", "windows", "rugs"]))
    .max(4)
    .default([]),
  loyalty,
  tables: z.int().min(1).max(maxPlaces),
  completed: count.max(maxShifts),
  scores: z.array(count).max(maxShifts),
});
const venueIndex = count.max(venues.length - 1);
const careerSchemaCurrent = progress.extend({
  shoes: tier.default(0),
  tray: tier.default(0),
  coins: count,
  venue: venueIndex,
  tourBest: count,
  others: z.array(progress.nullable()).length(venues.length),
});
const schema = z.object({
  version: z.literal(version),
  career: careerSchemaCurrent,
  shopping: z.boolean().optional(),
  guided: z.boolean().default(false),
  seenSections: z.array(z.enum(tools)).max(tools.length).default([]),
  tour: z.object({ leg: venueIndex, score: count }).nullable().optional(),
  receipt: z
    .object({
      level: count.max(maxShifts - 1).optional(),
      score: count,
      tips: count,
      bonusTotal: count.optional(),
      earned: count,
      ingredients: count.max(sushiBudget).optional(),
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
  guided: boolean;
  seenSections: Section[];
  tour?: { leg: number; score: number } | null;
  music: boolean;
  muted: boolean;
  game: Game;
  departures: Departures;
};
export function fresh(venue = 0, guided = false): Session {
  const career = newCareer(venue);
  return {
    career,
    guided,
    seenSections: [],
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
    guided: s.guided,
    seenSections: s.seenSections,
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
  if (!data || typeof data !== "object" || !("version" in data)) return data;
  if (
    typeof data.version === "number" &&
    data.version >= 8 &&
    data.version < version &&
    "career" in data
  ) {
    const old = data.career as { others?: unknown[] };
    if (Array.isArray(old?.others) && old.others.length >= 4)
      while (old.others.length < venues.length) old.others.push(null);
  }
  if (data.version === 19 || data.version === 20 || data.version === 21) {
    const previous = schema
      .extend({ version: z.literal(data.version) })
      .parse(data);
    const { career, run: saved } = previous;
    if (saved && venues[career.venue].sushi) {
      // The first preview reserved plates for individual stools.
      if (data.version === 19) shareBelt(new Game(saved.level, career), saved);
      // A finished plate from an old save goes onto the belt on the next tick.
      if (saved.stock) {
        if (saved.sushiPrep >= 0) throw Error("Duplicate sushi plate");
        saved.sushiPrep = 0;
        saved.stock = 0;
      }
      saved.stops = saved.stops.filter((stop) => {
        if (stop.dest === "Belt") return false;
        if (stop.dest !== "PrepSushi") return true;
        if (data.version === 21) return stop.action === "Send";
        stop.action = "Send";
        return true;
      });
      // Re-route in-flight trips to their new station coordinates.
      if (typeof saved.target === "string") {
        delete saved.target;
        saved.route = [];
      }
    }
    return { ...previous, version };
  }
  if (data.version === 18) return { ...data, version };
  if (data.version === 17) {
    const legacy = schema.extend({ version: z.literal(17) }).parse(data);
    const italy = venueProgress(legacy.career, littleItaly);
    // Shift two used to unlock a second oven for free, even if the player
    // subsequently moved to another restaurant.
    if (italy && italy.completed > 0) italy.secondOven = true;
    if (legacy.career.venue === littleItaly && legacy.run)
      splitStations(legacy.run);
    return { ...legacy, version };
  }
  if (data.version === 16) return { ...data, version };
  if (data.version === 15) return { ...data, version };
  if (data.version === 14) return { ...data, version };
  if (data.version === 13) return { ...data, version };
  if (data.version === 12) return { ...data, version };
  // Preserve all v11 repairs. Each venue defaults to no optional finishes.
  if (data.version === 11) return { ...data, version };
  // Old payments stay in the tip total. Only new ones have an itemized bonus.
  if (data.version === 10) return { ...data, version };
  // Keep the original guests and their fast flags mid-shift. Loyalty starts
  // at zero in every venue. Future arrivals use the current guest rules.
  if (data.version === 9) return { ...data, version };
  if (data.version === 8) {
    const legacy = schema.extend({ version: z.literal(8) }).parse(data);
    const { career } = legacy;
    const formerShiftCounts = [4, 8, 6, 6];
    for (const [i, venue] of venues.entries()) {
      const state = venueProgress(career, i);
      if (!state) continue;
      if (
        state.scores.length !== formerShiftCounts[i] ||
        state.completed > state.scores.length ||
        state.tables > (venue.counter ? 2 : 4)
      )
        throw Error("Invalid v8 venue");
      // Keep old wins even when a rebalanced target now exceeds the old best.
      state.scores = venue.shifts.map(({ goal }, level) =>
        Math.max(state.scores[level] ?? 0, level < state.completed ? goal : 0),
      );
    }
    // Old routes point to disconnected counters. Rebuild that room in the shop.
    // Other venues can resume the same shift, including former tour legs,
    // but no longer qualify for a tour until the new finales are cleared.
    if (venues[career.venue].counter && legacy.run) {
      legacy.run = null;
      legacy.walkers = [];
      legacy.shopping = true;
    }
    return { ...legacy, version, tour: null };
  }
  if (data.version !== 7) return data;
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

// In v17 both ovens made all dishes. Keep timers and the order of each
// queue, moving non-pizza orders to the kitchen without restarting them.
function splitStations(saved: z.infer<typeof run>) {
  const pizza = (i: number) => isPizza(saved.tables[i]?.dish);
  saved.pizzaQueue = saved.kitchen.filter(pizza);
  saved.ready = saved.ready.filter((i) => !pizza(i));
  const cooking: number[] = [];
  for (const [i, t] of saved.tables.entries()) {
    if (pizza(i)) continue;
    delete t.oven;
    if (t.phase === "Cooking") cooking.push(i);
  }
  saved.kitchen = [...cooking, ...saved.kitchen.filter((i) => !pizza(i))];
  for (const stop of saved.stops) {
    if (!("orderId" in stop) || !isOven(stop.dest)) continue;
    const t = saved.tables.find((t) => t.party && t.party.id === stop.orderId);
    if (t && !isPizza(t.dish)) {
      stop.dest = "Kitchen";
      delete stop.orderId;
    }
  }
  // The ovens moved. Let the simulation route the next stop from here.
  if (saved.target !== undefined && isOven(saved.target)) {
    saved.target = undefined;
    saved.route = [];
  }
}

function validOvens(game: Game, saved: z.infer<typeof run>) {
  if (
    saved.stops.some(({ dest }) => isOven(dest) && !game.ovens.includes(dest))
  )
    return false;
  if (!game.pizzeria)
    return (
      !saved.pizzaQueue.length &&
      !saved.tables.some(
        (t) => t.oven || t.burnt || t.burnRemaining !== undefined,
      )
    );

  for (const queue of [saved.kitchen, saved.pizzaQueue, saved.ready]) {
    if (
      new Set(queue).size !== queue.length ||
      queue.some((i) => !saved.tables[i]?.party)
    )
      return false;
  }
  const occupied = new Set<string>();
  for (const [i, t] of saved.tables.entries()) {
    const pizza = isPizza(t.dish);
    const cooking = t.phase === "Cooking";
    const ready = t.phase === "Ready";
    const queued = t.phase === "Queued";
    const hot = game.level > 0 && pizza;
    if (
      (pizza && (cooking || ready)) !== !!t.oven ||
      (pizza && queued) !== saved.pizzaQueue.includes(i) ||
      (!pizza && (queued || cooking)) !== saved.kitchen.includes(i) ||
      (!pizza && ready) !== saved.ready.includes(i) ||
      (hot && ready) !== (t.burnRemaining !== undefined) ||
      (t.burnt && (!hot || !queued))
    )
      return false;
    if (t.oven) {
      if (!game.ovens.includes(t.oven) || occupied.has(t.oven)) return false;
      occupied.add(t.oven);
    }
  }
  return true;
}

function shareBelt(game: Game, saved: z.infer<typeof run>) {
  // Preserve booth service, payments and clearing. Only pending counter
  // orders move to the new self-service flow.
  saved.kitchen = saved.kitchen.filter((i) => i >= 4);
  saved.ready = saved.ready.filter((i) => i >= 4);
  saved.hands = saved.hands.filter((h) => h.table >= 4 || h.type === "Dishes");
  if (saved.selectedMeal && saved.selectedMeal.table < 4)
    delete saved.selectedMeal;
  saved.stops = saved.stops.filter(
    (s) =>
      typeof s.dest !== "number" ||
      s.dest >= 4 ||
      s.action === "Pay" ||
      s.action === "Clear",
  );
  if (saved.stops[0]?.dest !== saved.target) {
    delete saved.target;
    saved.route = [];
  }
  for (const t of saved.tables.slice(0, 4)) {
    if (!t.party || t.phase === "Walking") continue;
    if (["Eating", "Pay", "Paying", "Clear", "Clearing"].includes(t.phase)) {
      t.plates = game.appetite(t);
      continue;
    }
    t.phase = "Hungry";
    t.plates = t.time = t.duration = 0;
    delete t.dish;
  }
  for (const plate of saved.belt) plate.elapsed %= game.beltSeconds;
  saved.loaded = saved.belt.length;
}

function validBelt(game: Game, saved: z.infer<typeof run>) {
  const stockStation = (dest: unknown) =>
    dest === "PrepSushi" || dest === "Belt" || dest === "Tea";
  if (
    saved.line.some((p) => p.teaServed) ||
    saved.pickupLine.some((p) => p.teaServed) ||
    saved.atBar?.teaServed
  )
    return false;
  if (!game.sushi)
    return (
      saved.sushiPrep === -1 &&
      !saved.tea &&
      !saved.stock &&
      !saved.loaded &&
      !saved.belt.length &&
      !stockStation(saved.target) &&
      !saved.stops.some((s) => stockStation(s.dest) || s.action === "Tea") &&
      saved.tables.every(
        (t) =>
          t.phase !== "Hungry" && t.plates === undefined && !t.party?.teaServed,
      )
    );
  const dishes = venues[game.equipment.venue].menus[0][0];
  const ready = new Set(saved.ready);
  if (
    ready.size !== saved.ready.length ||
    saved.line.some((p) => p.size > 2) ||
    saved.belt.length + Number(saved.sushiPrep >= 0) > game.beltCapacity ||
    saved.sushiPrep > game.sushiPrepSeconds ||
    saved.stock ||
    saved.target === "Belt" ||
    (saved.belt.length + Number(saved.sushiPrep >= 0)) * plateCost >
      sushiBudget ||
    saved.belt.some(
      (p) =>
        p.dish === "Miso" ||
        !dishes.includes(p.dish) ||
        p.elapsed >= game.beltSeconds,
    ) ||
    saved.hands.some((h) => h.table < 4 && h.type !== "Dishes") ||
    (saved.selectedMeal && saved.selectedMeal.table < 4) ||
    saved.kitchen.some((i) => i < 4) ||
    saved.ready.some((i) => i < 4) ||
    saved.stops.some(
      (s) =>
        s.dest === "Belt" ||
        (s.dest === "Tea" && s.action !== "Pickup") ||
        (s.dest === "PrepSushi" && s.action !== "Send") ||
        (s.action === "Tea" && s.dest >= 4) ||
        (typeof s.dest === "number" &&
          s.dest < 4 &&
          s.action !== "Tea" &&
          s.action !== "Pay" &&
          s.action !== "Clear"),
    )
  )
    return false;
  return saved.tables.every((t, i) => {
    if (
      (t.party?.teaServed &&
        (i >= 4 || t.phase === "Walking" || !teaGuest(t.party.id))) ||
      (t.dish && !dishes.includes(t.dish)) ||
      (t.party && t.party.size !== t.capacity)
    )
      return false;
    if (i >= 4)
      return (
        t.phase !== "Hungry" &&
        t.plates === undefined &&
        (t.phase === "Ready") === ready.has(i) &&
        (!ready.has(i) ||
          (!saved.kitchen.includes(i) &&
            !saved.hands.some(
              (h) =>
                h.table === i && (h.type === "Meal" || h.type === "Ticket"),
            )))
      );
    const taken = t.plates ?? 0;
    if (!t.party || t.phase === "Walking") return !taken && !t.dish;
    const goal = game.appetite(t);
    if (t.phase === "Hungry") return !t.dish && taken < goal;
    if (t.phase === "Eating") return !!t.dish && taken > 0 && taken <= goal;
    return (
      ["Pay", "Paying", "Clear", "Clearing"].includes(t.phase) && taken === goal
    );
  });
}

export function decode(raw: string): Session {
  const {
    career,
    receipt,
    guided,
    seenSections,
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
      (state.finishes.length > 0 &&
        (new Set(state.finishes).size !== state.finishes.length ||
          state.finishes.some((id) => !state[id]))) ||
      (state.secondOven && !venue.pizzeria) ||
      state.completed > venue.shifts.length ||
      state.scores.length !== venue.shifts.length ||
      (venue.counter
        ? state.bar ||
          (venue.sushi && state.tables < 2) ||
          (venue.takeaway &&
            (state.tables < 2 || state.tables > 5 || state.washer)) ||
          (venue.breakfast ? !state.coffee || state.tables < 2 : state.coffee)
        : state.tables > 4) ||
      (i > 0 && !venueProgress(career, prerequisite(i)))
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
      tour.leg >= mainRoute.length ||
      !mainRoute.every(
        (v, i) => venueProgress(career, i)?.completed === v.shifts.length,
      ))
  )
    throw Error("Invalid tour");
  if (
    receipt &&
    (!career.completed || saved || (receipt.level ?? 0) >= career.completed)
  )
    throw Error("Invalid shop save");

  const game = new Game(level, career);
  const departures = new Departures();
  if (saved) {
    // The first truck preview routed paper tickets to a shared kitchen.
    // Preserve the shift and paid work, returning unfinished prep to the operator.
    if (
      game.takeaway &&
      (saved.kitchen.length ||
        saved.hands.some((h) => h.type === "Ticket") ||
        saved.stops.some((s) => s.dest === "Kitchen") ||
        saved.tables.some(
          (t) => t.dish && !truckDishes.some((d) => d === t.dish),
        ))
    ) {
      saved.kitchen = [];
      saved.ready = [];
      saved.choices = [];
      saved.route = [];
      saved.target = undefined;
      saved.stops = [];
      saved.hands = saved.hands.filter((h) => h.type === "Meal");
      for (const [i, t] of saved.tables.entries()) {
        if (!t.party || !t.dish) continue;
        t.dish = truckDishes[(t.party.id + level) % truckDishes.length];
        if (["Queued", "Cooking", "Ready"].includes(t.phase)) {
          t.phase = "Ticket";
          t.time = t.duration = 0;
        }
        for (const h of saved.hands)
          if (h.type === "Meal" && h.table === i) h.dish = t.dish;
      }
    }
    if (
      !validOvens(game, saved) ||
      !validBelt(game, saved) ||
      (saved.pickupLine.length > 0 && !game.takeaway) ||
      (game.takeaway &&
        [...saved.line, ...saved.pickupLine].some((p) => p.size !== 1)) ||
      (saved.atBar &&
        (!career.bar || saved.line.some((p) => p.id === saved.atBar?.id))) ||
      (saved.lemonade && !saved.atBar) ||
      saved.stops.some(
        (s) => typeof s.dest === "string" && isPrep(s.dest) !== game.takeaway,
      ) ||
      saved.arrivals > game.shift.sizes.length ||
      saved.tables.length !== game.tables.length ||
      (typeof saved.target === "number" && !game.open(saved.target)) ||
      saved.stops.some(
        (s) => typeof s.dest === "number" && !game.open(s.dest),
      ) ||
      saved.hands.length > game.capacity ||
      (saved.reserveCup && career.coffee !== 3) ||
      saved.hands.some((h) => h.type !== "Coffee" && !game.open(h.table)) ||
      (saved.selectedMeal && !game.open(saved.selectedMeal.table)) ||
      saved.tables.some(
        (t, i) =>
          (t.phase === "Empty") !== !t.party ||
          (t.party && !game.open(i)) ||
          (t.party?.comboCoffee && !game.combo(t)) ||
          (t.course ?? 1) > game.courseCount(t) ||
          t.capacity !== game.tables[i].capacity,
      ) ||
      saved.kitchen.some((i) => !saved.tables[i]?.party) ||
      saved.ready.some((i) => saved.tables[i]?.phase !== "Ready") ||
      (saved.target !== saved.stops[0]?.dest && saved.route.length > 0)
    )
      throw Error("Incompatible shift");
    const { selected, selectedMeal, stock: _legacyStock, ...fields } = saved;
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
  return {
    career,
    guided,
    seenSections,
    receipt,
    shopping,
    tour,
    music,
    muted,
    game,
    departures,
  };
}

export class LocalSave {
  problem = "";
  load() {
    let raw: string | null;
    try {
      raw = localStorage.getItem(saveKey);
    } catch {
      this.problem = "Storage unavailable";
      return fresh(0, true);
    }
    if (raw === null) return fresh(0, true);
    try {
      return decode(raw);
    } catch {
      this.problem = "Incompatible save";
      return fresh(0, true);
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
