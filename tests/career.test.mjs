import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/game.ts";
import {
  newCareer,
  canStartShift,
  completeShift,
  nextLevel,
  furnish,
  purchase,
  earnings,
  shifts,
  shiftPace,
} from "../src/career.ts";
import { fresh, encode, decode, LocalSave } from "../src/save.ts";

test("guaranteed wages support all ten café shifts with repairs and replays", () => {
  const c = newCareer();
  assert.equal(purchase(c, "tables"), false);
  for (const [level, shift] of shifts.entries()) {
    for (const id of ["rugs", "roof", "windows", "floor"]) {
      if (canStartShift(c, level)) break;
      if (c[id]) continue;
      for (let i = 0; i < 5 && !purchase(c, id); i++) completeShift(c, 0, 0);
    }
    assert.equal(c.tables, shift.tables);
    assert.ok(canStartShift(c, level));
    const game = new Game(level, c);
    assert.equal(game.tables.filter((_, i) => game.open(i)).length, c.tables);

    completeShift(c, level, 0);
    if (shifts[level + 1]?.tables > c.tables)
      for (let i = 0; i < 5 && !purchase(c, "tables"); i++)
        completeShift(c, 0, 0);
    assert.ok(c.coins >= 0);
  }
  assert.equal(c.tables, 4);
});

test("new shifts require their tables and cannot be skipped", () => {
  const c = newCareer();
  Object.assign(c, { roof: true, windows: true, rugs: true, floor: true });
  for (const [level, required] of [1, 2, 2, 3, 3, 3, 4, 4, 4, 4].entries()) {
    c.completed = level;
    for (const tables of [1, 2, 3, 4]) {
      c.tables = tables;
      assert.equal(canStartShift(c, level), c.tables >= required);
      assert.equal(canStartShift(c, level + 1), false);
    }
  }
  for (const invalid of [-1, 1.5, shifts.length])
    assert.equal(canStartShift(c, invalid), false);
});

test("every completed shift pays wages and tips without changing progress", () => {
  for (let completed = 1; completed <= shifts.length; completed++) {
    const c = { ...newCareer(), completed, tables: 4, coins: 5 };
    const next = nextLevel(c);
    for (let level = 0; level < completed; level++) {
      assert.ok(canStartShift(c, level));
      const before = c.coins;
      assert.equal(completeShift(c, level, 49), 39);
      assert.equal(c.coins, before + 39);
      assert.equal(c.completed, completed);
      assert.equal(nextLevel(c), next);
    }
  }
});

test("paid replays can fund the required table after spending all coins", () => {
  for (const [completed, tables] of [
    [1, 1],
    [3, 2],
    [6, 3],
  ]) {
    const c = { ...newCareer(), completed, tables };
    assert.equal(canStartShift(c, completed), false);
    assert.equal(purchase(c, "tables"), false);
    const replays = tables === 1 ? 1 : 2;
    for (let i = 0; i < replays; i++) {
      assert.ok(canStartShift(c, 0));
      completeShift(c, 0, 0);
    }
    assert.equal(canStartShift(c, completed), false);
    assert.ok(purchase(c, "tables"));
    if (completed === 6) {
      assert.ok(!canStartShift(c, completed));
      Object.assign(c, { roof: true, rugs: true });
    }
    assert.ok(canStartShift(c, completed));
    assert.equal(c.coins, 0);
  }
});

test("upgrades can spend the entire balance without a table reservation", () => {
  const c = { ...newCareer(), tables: 3, completed: 6, coins: 140 };
  assert.ok(purchase(c, "decor"));
  assert.equal(c.coins, 0);
  assert.equal(purchase(c, "tables"), false);
});
test("coffee is unavailable until purchased and the stove reduces cooking time", () => {
  const c = { ...newCareer(), tables: 4, completed: 6, coins: 500 };
  const game = new Game(6, c);
  game.send("Coffee");
  assert.equal(game.target, undefined);
  assert.ok(purchase(c, "coffee"));
  game.send("Coffee");
  assert.equal(game.target, "Coffee");
  game.undo();
  assert.ok(purchase(c, "stove"));
  game.select(0);
  game.send(0);
  game.update(2);
  game.update(3);
  game.interact(0);
  game.interact("Kitchen");
  assert.equal(game.tables[0].duration, 3.4 * 0.8);
});

test("restore selection, queue, kitchen, tray and cleanup without losing object references", () => {
  let session = fresh(1);
  session.career = { ...newCareer(), tables: 2, completed: 2 };
  let g = (session.game = new Game(2, session.career));
  const reload = () => {
    session = decode(encode(session));
    g = session.game;
    g.onPayment = (t) => session.departures.leave(t);
  };
  const tick = (seconds) => {
    for (let i = 0; i < seconds * 40; i++) g.update(0.025);
  };
  g.arrive();
  g.select(0);
  reload();
  assert.equal(g.selected, g.line[0]);
  g.send(0);
  g.select(0);
  g.send(1);
  tick(6);
  g.send(1);
  g.send(0);
  g.send("Kitchen");
  tick(0.1);
  reload();
  assert.equal(g.stops.length, 3);
  tick(2);
  reload();
  assert.equal(g.tables[1].phase, "Cooking");
  assert.equal(g.tables[0].phase, "Queued");
  tick(10);
  reload();
  g.interact("Kitchen");
  g.selectMeal(g.hands[1]);
  reload();
  assert.equal(g.activeMeal, g.hands[1]);
  g.send(0);
  g.send(1);
  tick(10);
  g.send(0);
  g.send(0);
  g.send("Sink");
  tick(1.5);
  reload();
  assert.equal(g.tables[0].phase, "Clearing");
  assert.equal(session.departures.walkers.length, 2);
  tick(4);
  assert.equal(g.stops.length, 0);
  assert.equal(g.tables[0].phase, "Empty");
  assert.equal(g.hands.length, 0);
});

test("version 1 progress migrates to the current format", () => {
  const s = decode(
    JSON.stringify({
      version: 1,
      coins: 50,
      completed: 2,
      tables: 2,
      coffee: false,
    }),
  );
  assert.equal(s.game.level, 2);
  assert.equal(s.career.decor, false);
  assert.equal(JSON.parse(encode(s)).version, 12);
  assert.equal(decode(encode(s)).career.coins, 50);
});

test("unreadable and future saves are protected from automatic writes", () => {
  for (const raw of ["{", '{"version":100}', '{"version":2}']) {
    let stored = raw;
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: () => stored,
        setItem: (_, s) => (stored = s),
        removeItem: () => (stored = null),
      },
    });
    try {
      const storage = new LocalSave();
      const session = storage.load();
      assert.equal(storage.problem, "Incompatible save");
      storage.write(session);
      assert.equal(stored, raw);
      assert.ok(storage.clear());
      assert.equal(stored, null);
    } finally {
      delete globalThis.localStorage;
    }
  }
});

test("opening pace is 20% quicker and every later shift speeds up", () => {
  assert.equal(shiftPace(0), 0.5 * 1.2);
  for (let i = 1; i < shifts.length; i++)
    assert.ok(shiftPace(i) > shiftPace(i - 1));
});
test("door countdown starts with seating, survives a reload and ends with the final arrival", () => {
  const session = fresh(1);
  const g = session.game;
  g.update(3);
  assert.equal(g.secondsToClose, 35);
  g.select(0);
  g.send(0);
  for (let i = 0; i < 100; i++) g.update(g.pace / 10);
  assert.equal(g.secondsToClose, 25);
  const loaded = decode(encode(session)).game;
  assert.equal(loaded.secondsToClose, 25);
  for (let i = 0; i < 251; i++) loaded.update(loaded.pace / 10);
  assert.equal(loaded.secondsToClose, 0);
  assert.equal(loaded.arrivals, 3);
  assert.equal(loaded.done, false);
});

test("furnishing supports swaps and refunds without reserving coins", () => {
  const c = { ...newCareer(), coins: 65, completed: 1 };
  assert.ok(furnish(c, "Bar"));
  assert.ok(furnish(c, "Fern", 0));
  assert.equal(purchase(c, "tables"), false);
  assert.ok(furnish(c, 0));
  assert.ok(purchase(c, "tables"));
  c.coins = 20;
  assert.ok(furnish(c, "Fern", 0));
  assert.ok(furnish(c, "Aquarium", 1));
  assert.equal(furnish(c, "Bar"), false);
  assert.ok(furnish(c, 1, 0));
  assert.equal(c.layout[0], "Aquarium");
  assert.ok(furnish(c, 0));
  assert.equal(c.coins, 15);
  assert.ok(furnish(c, 1, 4));
  assert.equal(c.layout[4], "Fern");
});

test("bar service persists and seating leaves the regular queue untouched", () => {
  const s = fresh(1),
    g = s.game;
  g.select(0);
  g.seatAtBar();
  assert.equal(g.line.length, 1);
  s.career.bar = true;
  g.seatAtBar();
  assert.ok(g.started);
  g.arrive();
  g.atBar.patience = 40;
  g.serveDrink();
  g.serveDrink();
  assert.equal(g.atBar.patience, 75);
  g.update(1);
  assert.equal(g.atBar.patience, 74);
  g.selectBar();
  const restored = decode(encode(s)).game;
  assert.equal(restored.selected, restored.atBar);
  assert.ok(restored.lemonade);
  restored.send(0);
  assert.equal(restored.tables[0].party.id, 0);
  assert.equal(restored.atBar, undefined);
  assert.equal(restored.line[0].id, 1);
  assert.equal(restored.lemonade, false);
});

test("last bar guests keep service open until seated or lost", () => {
  const s = fresh(1),
    g = s.game;
  s.career.bar = true;
  g.select(0);
  g.seatAtBar();
  g.arrivals = g.shift.sizes.length;
  g.update(1);
  assert.equal(g.done, false);
  g.selectBar();
  g.atBar.patience = 0.1;
  g.update(1);
  assert.equal(g.done, true);
  assert.equal(g.lost, 1);
  assert.equal(g.selected, undefined);
});

test("version 2 shifts gain an empty layout and keep progress", () => {
  const old = JSON.parse(encode(fresh(1)));
  old.version = 2;
  delete old.career.bar;
  delete old.career.layout;
  delete old.run.lemonade;
  delete old.run.cups;
  old.run.score = 45;
  const s = decode(JSON.stringify(old));
  assert.equal(s.game.score, 45);
  assert.equal(s.career.bar, false);
  assert.deepEqual(s.career.layout, newCareer().layout);
});

test("repairs are independent, permanent, and compete with tables", () => {
  const c = { ...newCareer(), completed: 1, coins: 89 };
  assert.ok(purchase(c, "roof"));
  assert.equal(purchase(c, "tables"), false);
  assert.equal(c.floor, false);
  assert.equal(c.roof, true);
  c.coins++;
  assert.ok(purchase(c, "tables"));
  assert.equal(c.coins, 0);
  assert.equal(c.windows, false);
  c.coins = 295;
  c.completed = 9;
  assert.equal(purchase(c, "roof"), false);
  for (const id of ["floor", "windows", "rugs"]) assert.ok(purchase(c, id));
  assert.equal(c.coins, 0);
});

test("v3 shop keeps old bundled renovations and original payout", () => {
  const s = fresh(1);
  Object.assign(s.career, { tables: 3, completed: 3, coins: 12 });
  s.receipt = { earned: 82, score: 710, served: 5, tips: 110 };
  const old = JSON.parse(encode(s));
  old.version = 3;
  for (const id of ["floor", "windows", "roof", "rugs"]) delete old.career[id];
  const restored = decode(JSON.stringify(old));
  assert.equal(restored.receipt.earned, 82);
  assert.equal(restored.receipt.cups, 0);
  assert.equal(restored.career.coins, 12);
  assert.ok(
    restored.career.floor && restored.career.roof && restored.career.windows,
  );
  assert.equal(restored.career.rugs, false);
});

test("coffee is free, refills after pickup and cannot inflate a tip", () => {
  const s = fresh(1);
  s.career.coffee = true;
  const g = s.game;
  g.select(0);
  g.send(0);
  g.send("Coffee");
  g.forecast();
  g.undo();
  assert.equal(g.cups, 0);
  assert.equal(g.coffeeRemaining, 0);
  g.send("Coffee");
  for (let i = 0; i < 160; i++) g.update(0.025);
  assert.equal(g.cups, 1);
  const t = g.tables[0];
  g.set(t, "Pay");
  t.party.patience = 30;
  g.interact(0);
  assert.equal(t.party.patience, 68);
  const restored = decode(encode(s)).game;
  restored.interact(0);
  assert.equal(restored.coffeeRemaining, g.coffeeRemaining);
  restored.update(restored.pace);
  assert.equal(restored.tips, 9);
  assert.equal(restored.cups, 1);
  assert.equal(earnings(100, restored.equipment.venue), 45);
  assert.ok(restored.coffeeRemaining > 23);
  restored.send("Coffee");
  assert.equal(restored.stops.length, 0);
  assert.match(restored.notice, /refilling/);
});

test("service patience loss ramps every shift", () => {
  const rates = shifts.map((_, i) => {
    const game = new Game(i);
    const p = game.line[0];
    game.decay(p, 10);
    return 100 - p.patience;
  });
  assert.deepEqual(rates, [12, 28, 31, 34, 36, 40, 42, 44, 45, 46]);
});

test("payment holds the server, survives a reload and settles once", () => {
  const s = fresh(1);
  Object.assign(s.career, { tables: 2, completed: 1 });
  let g = (s.game = new Game(1, s.career));
  g.arrive();
  for (const i of [0, 1]) {
    g.select(0);
    g.send(i);
    g.set(g.tables[i], "Eating", 0.01);
  }
  g.update(0.02);
  assert.equal(g.tables[0].phase, "Pay");
  g.send(0);
  g.send(1);
  for (let i = 0; i < 100 && g.target === 0; i++) g.update(0.025);
  assert.equal(g.tables[0].phase, "Paying");
  const patience = g.tables[0].party.patience;
  g.update(g.pace * 0.4);
  g = decode(encode(s)).game;
  g.update(g.pace * 0.59);
  assert.equal(g.forecast().tables[1].phase, "Clear");
  assert.equal(g.tables[0].party.patience, patience);
  assert.equal(g.served, 0);
  assert.equal(g.target, undefined);
  assert.equal(g.score, 0);
  g.update(g.pace * 0.01);
  assert.equal(g.served, 1);
  assert.equal(g.target, 1);
  for (let i = 0; i < 120; i++) g.update(0.025);
  assert.equal(g.served, 2);
  assert.equal(g.stops.length, 0);
});

test("v6 cashier routes become direct table payments without duplicates", () => {
  const s = fresh(1);
  const g = s.game;
  g.select(0);
  g.send(0);
  const old = JSON.parse(encode(s));
  old.version = 6;
  const r = old.run;
  Object.assign(r.tables[0], { phase: "Print", time: 0, duration: 0 });
  r.target = "Cashier";
  r.route = [{ x: 180, y: 103 }];
  r.stops = [
    { dest: "Cashier", action: "Print" },
    { dest: 0, party: 0, action: "Pay" },
    { dest: 0, party: 0, action: "Clear" },
  ];
  const restored = decode(JSON.stringify(old)).game;
  assert.equal(restored.target, undefined);
  assert.deepEqual(restored.route, []);
  assert.deepEqual(
    restored.stops.map((s) => s.action),
    ["Pay", "Clear"],
  );
  for (let i = 0; i < 120; i++) restored.update(0.025);
  assert.equal(restored.served, 1);
  assert.equal(restored.tables[0].phase, "Empty");
  r.target = 0;
  r.route = [{ x: 228, y: 150 }];
  r.tables[0].phase = "Bill";
  r.stops.unshift({ dest: 0, party: 0, action: "Bill" });
  assert.deepEqual(
    decode(JSON.stringify(old)).game.stops.map((s) => s.action),
    ["Pay", "Clear"],
  );
  r.stops.length = 1;
  assert.equal(decode(JSON.stringify(old)).game.stops[0].action, "Pay");
});

test("reader halves payment to half a second and stays purchased after reload", () => {
  const s = fresh(1);
  Object.assign(s.career, { completed: 2, coins: 65 });
  assert.equal(purchase(s.career, "reader"), false);
  s.career.completed++;
  assert.ok(purchase(s.career, "reader"));
  const g = decode(encode(s)).game;
  g.select(0);
  g.send(0);
  g.set(g.tables[0], "Eating", 0.01);
  g.update(0.02);
  assert.equal(g.action(0), "Pay");
  g.send(0);
  for (let i = 0; i < 100 && g.target === 0; i++) g.update(0.025);
  g.update(g.pace * 0.49);
  assert.equal(g.served, 0);
  g.update(g.pace * 0.01);
  assert.equal(g.served, 1);
});

test("v4 players keep every replay even with too few tables for a new shift", () => {
  const s = fresh(1);
  const old = JSON.parse(encode(s));
  old.version = 4;
  delete old.career.reader;
  old.career.completed = 3;
  old.career.coins = 55;
  old.run = null;
  const migrated = decode(JSON.stringify(old));
  assert.equal(migrated.career.reader, false);
  assert.ok(purchase(migrated.career, "roof"));
  assert.equal(migrated.career.coins, 0);
  assert.equal(canStartShift(migrated.career, 3), false);
  for (const level of [0, 1, 2])
    assert.ok(canStartShift(migrated.career, level));
  migrated.game = new Game(2, migrated.career);
  const replay = decode(encode(migrated));
  assert.equal(replay.game.level, 2);
  completeShift(replay.career, replay.game.level, 0);
  assert.equal(replay.career.coins, 41);
  assert.equal(replay.career.completed, 3);
  assert.equal(canStartShift(replay.career, 3), false);
});

test("queued service cannot reserve a second coffee during refill", () => {
  const g = new Game(4);
  g.equipment.coffee = true;
  g.select(0);
  g.send(0);
  g.update(2);
  g.send("Coffee");
  g.send(0);
  g.send("Coffee");
  assert.deepEqual(
    g.stops.map((s) => s.dest),
    ["Coffee", 0],
  );
  assert.equal(g.coffeeRemaining, 0);
  assert.match(g.notice, /refilling/);
  for (let i = 0; i < 130; i++) g.update(0.025);
  assert.equal(g.cups, 1);
  assert.equal(g.has("Coffee"), false);
  g.send(0);
  g.send("Coffee");
  assert.equal(g.stops.length, 1);
  assert.match(g.notice, /refilling/);
});

test("refill lasts 30 seconds of active play across shift speeds", () => {
  for (const level of [0, 4, 7]) {
    const g = new Game(level);
    g.equipment.coffee = true;
    g.select(0);
    g.send(1 === g.equipment.tables ? 0 : 1);
    g.interact("Coffee");
    g.drop("Coffee");
    for (let i = 0; i < 299; i++) g.update(g.pace / 10);
    g.send("Coffee");
    assert.equal(g.target, undefined);
    g.update(g.pace / 10);
    g.send("Coffee");
    assert.equal(g.target, "Coffee");
  }
});

test("v5 saves resume without a coffee charge or pending refill", () => {
  const s = fresh(1);
  s.career.coffee = true;
  const old = JSON.parse(encode(s));
  old.version = 5;
  old.run.cups = 2;
  delete old.run.coffeeRemaining;
  const restored = decode(JSON.stringify(old));
  assert.equal(restored.game.coffeeRemaining, 0);
  assert.equal(restored.game.cups, 2);
  assert.ok(restored.career.coffee);
});
