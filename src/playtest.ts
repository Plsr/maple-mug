import { tools } from "./lessons.ts";
import { paidReview, walkout } from "./reviews.ts";
import { fresh } from "./save.ts";
import {
  roomProjects,
  venues,
  mainRoute,
  sunnySide,
  tacoTruck,
  littleItaly,
  sakuraSushi,
  visitVenue,
  completeShift,
} from "./career.ts";
import { Game } from "./game.ts";
import { beginTour } from "./tour.ts";

// Optional shortcuts for preview builds. Play entirely in memory, even on pagehide.
export function playtest(name: string | null, query = new URLSearchParams()) {
  if (name === "town") {
    const s = fresh(1);
    for (const i of [0, 1]) {
      visitVenue(s.career, i);
      const shifts = venues[i].shifts;
      Object.assign(s.career, {
        tables: shifts.at(-1)!.tables,
        roof: true,
        rugs: true,
        floor: true,
        windows: true,
      });
      shifts.forEach((shift, level) =>
        completeShift(s.career, level, 0, shift.goal),
      );
    }
    s.career.coins = 600;
    s.shopping = true;
    s.game = new Game(9, s.career);
    return s;
  }
  if (name === "italy" || name === "sushi") {
    const sushi = name === "sushi";
    const s = fresh(sushi ? sakuraSushi : littleItaly);
    const c = s.career;
    for (const i of [0, 1]) {
      Object.assign(c.others[i]!, {
        completed: venues[i].shifts.length,
        scores: venues[i].shifts.map((v) => v.goal),
        tables: venues[i].shifts.at(-1)!.tables,
        roof: true,
        windows: true,
        floor: true,
        rugs: true,
      });
    }
    c.coins = 1200;
    const rush = query.has("rush") || (sushi && query.has("stocked"));
    if (rush || query.has("finale")) {
      Object.assign(c, {
        secondOven: !sushi,
        completed: 9,
        tables: sushi ? 6 : 4,
        roof: true,
        windows: true,
        floor: true,
        rugs: true,
        finishes: ["roof", "windows", "floor", "rugs"],
        decor: true,
        coffee: sushi ? 0 : 2,
        reader: 1,
        stove: 1,
        tray: 1,
        shoes: 1,
        scores: venues[c.venue].shifts.map((v, i) => (i < 9 ? v.goal : 0)),
      });
    }
    const g = (s.game = new Game(c.completed, c));
    if (sushi) {
      if (rush) {
        while (g.arrivals < 5) g.arrive();
        g.elapsed = g.arrivalTime(4);
        if (query.has("stocked")) {
          // Start with a mix of communal plates spread along both lanes.
          for (const elapsed of [0.2, 1.9, 3.8, 5.6]) {
            g.belt.push({ dish: g.nextSushi, elapsed });
            g.loaded++;
          }
        }
      }
      s.shopping = query.has("shop");
      return s;
    }
    if (query.has("mixed")) {
      g.arrive();
      for (const i of [0, 1]) {
        const t = g.tables[i];
        t.party = g.line.shift()!;
        g.set(t, "Order");
        t.dish = i === 0 ? "Margherita" : "Pasta";
        g.interact(i);
      }
    } else if (rush) {
      // Hold two real oven orders at different stages until the first tap.
      g.arrive();
      for (const i of [0, 1]) {
        const t = g.tables[i];
        t.party = g.line.shift()!;
        if (i === 1)
          Object.assign(t.party, {
            personality: "birthday",
            fast: false,
            size: 3,
          });
        g.set(t, "Order");
        t.dish = i === 0 ? "Margherita" : "Mushroom";
        g.interact(i);
      }
      g.started = true;
      g.interact("Oven1");
      for (let frame = 0; frame < 100; frame++) g.update(0.05 * g.pace);
      g.interact("Oven2");
      for (let frame = 0; frame < 70; frame++) g.update(0.05 * g.pace);
      g.started = false;
    }
    s.shopping = query.has("shop");
    return s;
  }
  if (name === "sunny" || name === "truck") {
    const truck = name === "truck";
    const s = fresh(truck ? tacoTruck : sunnySide);
    const c = s.career;
    const penny = c.others[0]!;
    Object.assign(penny, {
      completed: 10,
      tables: 6,
      roof: true,
      windows: true,
      rugs: true,
      floor: true,
      scores: venues[0].shifts.map((v) => v.goal),
    });
    c.coins = 250;
    if (query.has("rush"))
      Object.assign(c, {
        completed: 9,
        tables: truck ? 5 : 6,
        roof: true,
        windows: true,
        rugs: true,
        floor: true,
        decor: true,
        finishes: ["roof", "windows", "floor", "rugs"],
        coffee: truck ? 0 : 3,
        washer: truck ? 0 : 2,
        stove: 2,
        reader: 2,
        tray: 1,
        shoes: 1,
        scores: venues[c.venue].shifts.map((v, i) => (i < 9 ? v.goal : 0)),
      });
    s.game = new Game(c.completed, c);
    if (truck && query.has("match")) {
      // The fourth arrival also wants tacos. Stage one portion on the tray.
      const g = s.game;
      g.arrive();
      g.arrive();
      g.select(2);
      g.send(1);
      g.update(3);
      g.interact(0);
      g.interact(1);
      g.interact("Taco");
      g.update(2.5 * g.pace);
      g.interact("Taco");
      g.tables[1].party!.patience = 35;
      g.started = false;
    }
    if (truck && query.has("lines") && query.has("rush")) {
      while (s.game.arrivals < 6) s.game.arrive();
      s.game.elapsed = s.game.arrivalTime(5);
    }
    s.shopping = query.has("shop");
    return s;
  }
  if (name === "learn") {
    const s = fresh(0, true);
    const count = Number(query.get("after"));
    if (Number.isInteger(count) && count >= 1 && count <= 6) {
      for (let i = 0; i < count; i++) completeShift(s.career, i, 60);
      s.career.tables = venues[0].shifts[count - 1].tables;
      if (count >= 5) s.career.roof = true;
      s.career.journal = [
        {
          level: count - 1,
          reviews: [
            { id: 0, stars: 4, personality: "regular", reason: "regular" },
          ],
        },
      ];
      s.game = new Game(count, s.career);
      s.shopping = true;
      s.seenSections = tools.slice(0, count - 1);
    }
    return s;
  }
  if (name === "gear") {
    const venue = ["penny", "cafe", "harbor", "moonrise"].indexOf(
      query.get("venue") ?? "",
    );
    const s = fresh(Math.max(0, venue)),
      c = s.career;
    const last = venues[c.venue].shifts.length - 1;
    for (let i = 0; i < last; i++) completeShift(c, i, 0);
    Object.assign(c, {
      tables: venues[c.venue].shifts[last].tables,
      roof: true,
      windows: true,
      rugs: true,
      floor: true,
      coins: 3000,
    });
    if (query.get("kit") === "full")
      Object.assign(c, {
        shoes: 3,
        tray: 3,
        reader: 3,
        stove: 3,
        washer: 3,
        coffee: c.venue ? 3 : 0,
      });
    if (query.get("kit") === "mid")
      Object.assign(c, { shoes: 1, tray: 1, reader: 2, stove: 1, washer: 1 });
    s.shopping = true;
    s.game = new Game(last, c);
    return s;
  }
  if (name === "coffee") {
    const s = fresh(1);
    s.career.coffee = 1;
    const g = s.game;
    g.select(0);
    g.send(0);
    const table = g.tables[0];
    table.party!.patience = 3;
    table.dish = "Burger";
    g.set(table, "Eating", 12);
    return s;
  }
  if (name === "reviews") {
    const s = fresh();
    const c = s.career;
    Object.assign(c, {
      tables: 2,
      completed: 1,
      roof: true,
      windows: true,
      loyalty: 1,
    });
    c.scores[0] = venues[0].shifts[0].goal;
    const g = (s.game = new Game(1, c));
    const regular = g.tables[0].party!;
    g.reviews = [
      paidReview({ ...regular, patience: 96, wait: 3 }, c, 1),
      walkout({ id: 1, size: 1, fast: false, patience: 0, blocked: 7 }, false),
      paidReview(
        {
          id: 2,
          size: 1,
          fast: false,
          patience: 84,
          personality: "influencer",
          wait: 8,
        },
        c,
        1,
      ),
    ];
    Object.assign(g, {
      arrivals: 4,
      served: 2,
      lost: 1,
      tips: 58,
      score: 260,
      bonuses: { influencer: 4 },
    });
    g.tables[0].party = { id: 3, size: 1, fast: false, patience: 94, wait: 3 };
    g.set(g.tables[0], "Pay");
    return s;
  }
  if (name === "guests") {
    const s = fresh(1);
    const c = s.career;
    Object.assign(c, {
      completed: 6,
      tables: 4,
      reader: 2,
      stove: 1,
      coffee: 1,
      bar: true,
      roof: true,
      floor: true,
      rugs: true,
      decor: true,
      loyalty: 1,
    });
    for (let i = 0; i < c.completed; i++)
      c.scores[i] = venues[1].shifts[i].goal;
    s.game = new Game(6, c);
    // Full House naturally casts all eight types. Gather the first four
    // before opening so the player can compare their needs without a timer.
    for (let i = 1; i < 4; i++) s.game.arrive();
    return s;
  }
  if (name === "rush" || name === "workshop" || name === "bonus") {
    const s = fresh();
    const c = s.career;
    const final = name !== "workshop";
    Object.assign(c, {
      tables: final ? 6 : 3,
      completed: final ? 9 : 5,
      coins: 140,
      roof: true,
      windows: final,
      rugs: final,
      floor: final,
      reader: 2,
      decor: final,
      stove: Number(final),
    });
    for (let i = 0; i < c.completed; i++)
      c.scores[i] = venues[0].shifts[i].goal;
    s.shopping = !final;
    if (name === "bonus") c.loyalty = 1;
    s.game = new Game(c.completed, c);
    if (name === "bonus") s.game.set(s.game.tables[0], "Pay");
    return s;
  }
  const finishVenue = [
    "finishes",
    "finishes-cafe",
    "finishes-harbor",
    "finishes-moonrise",
  ].indexOf(name ?? "");
  if (finishVenue >= 0) {
    const s = fresh(finishVenue);
    const c = s.career;
    Object.assign(c, {
      tables: venues[finishVenue].shifts[9].tables,
      roof: true,
      windows: true,
      rugs: true,
      reader: 2,
      stove: 1,
    });
    for (let i = 0; i < 9; i++) completeShift(c, i, 0);
    c.coins =
      roomProjects(c).find((p) => p.id === "floor")!.cost +
      roomProjects({ ...c, floor: true }).reduce((sum, p) => sum + p.cost, 0);
    s.shopping = true;
    s.game = new Game(9, c);
    return s;
  }
  if (name === "restore") {
    const s = fresh();
    const c = s.career;
    Object.assign(c, {
      tables: 6,
      roof: true,
      windows: true,
      floor: true,
      reader: 2,
      stove: 1,
    });
    const finale = venues[0].shifts.length - 1;
    for (let i = 0; i < finale; i++) completeShift(c, i, 0);
    c.coins = 140;
    s.shopping = true;
    s.game = new Game(finale, c);
    return s;
  }
  const destination = ["counter", "cafe", "harbor", "moonrise", "tour"].indexOf(
    name ?? "",
  );
  if (destination < 0) return;
  const session = fresh(Math.min(destination, mainRoute.length - 1));
  const { career } = session;
  for (let i = 0; i < destination; i++) {
    visitVenue(career, i);
    const shifts = venues[i].shifts;
    career.tables = shifts.at(-1)!.tables;
    Object.assign(career, {
      roof: true,
      rugs: true,
      floor: true,
      windows: true,
      reader: 2,
      decor: true,
      stove: 1,
    });
    shifts.forEach((_, level) => completeShift(career, level, 0));
  }
  if (destination === mainRoute.length) {
    session.tour = beginTour(career);
  } else {
    visitVenue(career, destination);
    const shifts = venues[destination].shifts;
    const level = shifts.findIndex(
      (s) => s.courses === (destination === 3 ? 3 : 2),
    );
    for (let i = 0; i < level; i++) completeShift(career, i, 0);
    career.tables = shifts[career.completed].tables;
  }
  session.game = new Game(
    session.tour ? venues[career.venue].shifts.length - 1 : career.completed,
    career,
  );
  return session;
}
