import test from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import { Game } from "../src/game.ts";
import {
  littleItaly,
  sakuraSushi,
  mainRoute,
  venueProgress,
  venues,
} from "../src/career.ts";

function fromV18(session) {
  const old = JSON.parse(encode(session));
  old.version = 18;
  old.career.others.length = 7;
  if (old.run) {
    delete old.run.belt;
    delete old.run.stock;
    delete old.run.loaded;
  }
  const migrated = decode(JSON.stringify(old));
  assert.equal(venueProgress(migrated.career, sakuraSushi), undefined);
  assert.deepEqual(JSON.parse(encode(migrated)), JSON.parse(encode(session)));
}

test("v18 adds an unowned sushi shop without disturbing service, receipts or a Grand Tour", () => {
  const italy = fresh(littleItaly);
  Object.assign(italy.career, { coins: 73, secondOven: true, completed: 1 });
  const g = italy.game;
  g.select(0);
  g.send(0);
  g.update(0.1);
  fromV18(italy);
  italy.receipt = {
    level: 0,
    score: 460,
    tips: 70,
    earned: 57,
    served: 4,
    cups: 0,
  };
  italy.shopping = true;
  fromV18(italy);
  const tour = fresh(3);
  mainRoute.forEach((v, i) => {
    const local = venueProgress(tour.career, i);
    local.completed = v.shifts.length;
    local.tables = v.shifts.at(-1).tables;
    local.scores = v.shifts.map((s) => s.goal);
  });
  tour.tour = { leg: 3, score: 4200 };
  tour.game = new Game(venues[3].shifts.length - 1, tour.career);
  fromV18(tour);
});

function advanceUntil(g, condition) {
  for (let i = 0; i < 500 && !condition(); i++) g.update(0.025 * g.pace);
  assert.ok(condition());
}

function onBelt() {
  const s = fresh(sakuraSushi);
  const g = s.game;
  g.send("PrepSushi");
  advanceUntil(g, () => g.belt.length === 1);
  return s;
}

test("a kitchen trip, a circulating plate and a partly finished meal resume in place", () => {
  const s = fresh(sakuraSushi);
  const g = s.game;
  g.send("PrepSushi");
  const queued = decode(encode(s));
  assert.deepEqual(queued.game.stops, g.stops);
  advanceUntil(queued.game, () => queued.game.belt.length === 1);
  const circulating = decode(encode(queued));
  assert.deepEqual(circulating.game.belt, queued.game.belt);
  assert.equal(circulating.game.nextSushi, queued.game.nextSushi);
  advanceUntil(
    circulating.game,
    () => circulating.game.tables[0].phase === "Eating",
  );
  const eating = decode(encode(circulating));
  assert.equal(eating.game.tables[0].plates, 1);
  assert.deepEqual(eating.game.belt, []);
  advanceUntil(eating.game, () => eating.game.tables[0].phase === "Hungry");
  const hungry = decode(encode(eating));
  assert.equal(hungry.game.tables[0].plates, 1);
  assert.equal(hungry.game.tables[0].phase, "Hungry");
});

test("stock and hunger data must match the venue and meal", () => {
  const s = onBelt();
  for (const corrupt of [
    (r) => (r.stock = 2),
    (r) => (r.sushiPrep = -0.5),
    (r) => (r.sushiPrep = s.game.sushiPrepSeconds + 0.1),
    (r) => {
      r.sushiPrep = 0;
      r.stock = 1;
    },
    (r) => r.stops.push({ dest: "Tea", action: "Send" }),
    (r) => r.stops.push({ dest: 4, party: 1, action: "Tea" }),
    (r) => (r.belt[0].dish = "Miso"),
    (r) => (r.belt[0].dish = "Nachos"),
    (r) => (r.belt[0].elapsed = s.game.beltSeconds),
    (r) => (r.belt = Array(s.game.beltCapacity + 1).fill(r.belt[0])),
    (r) => r.hands.push({ type: "Meal", dish: "Maki", table: 0 }),
    (r) => (r.tables[0].phase = "Order"),
    (r) => Object.assign(r.tables[0], { phase: "Hungry", plates: 3 }),
    (r) => r.stops.push({ dest: "PrepSushi", action: "Sink" }),
  ]) {
    const data = JSON.parse(encode(s));
    corrupt(data.run);
    assert.throws(() => decode(JSON.stringify(data)));
  }
  for (const corrupt of [
    (r) => (r.stock = 1),
    (r) => (r.sushiPrep = 0),
    (r) => (r.tea = true),
    (r) => (r.tables[0].party.teaServed = true),
    (r) => (r.belt = s.game.belt),
    (r) => (r.tables[0].phase = "Hungry"),
    (r) => r.stops.push({ dest: "Belt", action: "Send" }),
  ]) {
    const diner = JSON.parse(encode(fresh()));
    corrupt(diner.run);
    assert.throws(() => decode(JSON.stringify(diner)), /Incompatible shift/);
  }
});

test("v19 counter tickets become hungry guests while unassigned plates keep circulating", () => {
  const s = fresh(sakuraSushi);
  const old = JSON.parse(encode(s));
  old.version = 19;
  delete old.run.stock;
  delete old.run.loaded;
  const r = old.run;
  const t = r.tables[0];
  Object.assign(t, { phase: "Ready", time: 0, duration: 0, dish: "Maki" });
  r.belt = [{ table: 0, party: t.party.id, dish: "Maki", elapsed: 0.2 }];
  r.tables[1] = {
    ...r.tables[1],
    phase: "Ticket",
    party: { ...t.party, id: 1 },
    dish: "Nigiri",
  };
  r.hands = [{ type: "Ticket", table: 1, dish: "Nigiri" }];
  r.arrivals = 2;
  r.started = true;
  r.score = 40;
  const migrated = decode(JSON.stringify(old));
  const g = migrated.game;
  assert.equal(g.score, 40);
  assert.deepEqual(g.belt, [{ dish: "Maki", elapsed: 0.2 }]);
  assert.deepEqual(g.hands, []);
  for (const t of g.tables.slice(0, 2)) assert.equal(t.phase, "Hungry");
  advanceUntil(g, () => g.tables[0].phase === "Eating");
  assert.deepEqual(g.belt, []);
  assert.equal(decode(encode(migrated)).game.tables[0].plates, 1);
});

test("the selected pair and a queued booth stop survive reloading a busy room", () => {
  const s = fresh(sakuraSushi);
  Object.assign(s.career, { tables: 6, completed: 9 });
  s.game = new Game(9, s.career);
  s.game.arrive();
  s.game.select(0);
  const resumed = decode(encode(s));
  const g = resumed.game;
  assert.equal(g.selected.size, 2);
  assert.equal(g.selected, g.line[0]);
  g.send(5);
  g.update(2);
  g.send(5);
  assert.equal(g.target, 5);
  const restored = decode(encode(resumed)).game;
  assert.deepEqual(restored.route, g.route);
  for (let i = 0; i < 100 && restored.stops.length; i++) restored.update(0.05);
  assert.equal(restored.tables[5].phase, "Ticket");
  assert.equal(restored.tables[5].party.size, 2);
});

function fromV20(session) {
  const old = JSON.parse(encode(session));
  old.version = 20;
  if (old.run) {
    delete old.run.sushiPrep;
    delete old.run.tea;
  }
  return decode(JSON.stringify(old));
}

test("v20 sushi plates count against the budget once, including a queued restock", () => {
  const s = fresh(sakuraSushi);
  const g = s.game;
  g.send("PrepSushi");
  // The old stop was an instant pickup, with no preceding prep action.
  g.stops[0].action = "Pickup";
  g.stops.push({ dest: "Belt", action: "Send" });
  const migrated = fromV20(s);
  assert.deepEqual(
    migrated.game.stops.map((stop) => stop.action),
    ["Send"],
  );
  assert.equal(migrated.game.ingredients, 10);
  advanceUntil(migrated.game, () => migrated.game.belt.length === 1);
  const circulating = fromV20(migrated);
  assert.equal(circulating.game.ingredients, 8);
  advanceUntil(
    circulating.game,
    () => circulating.game.tables[0].phase === "Eating",
  );
  assert.equal(circulating.game.ingredients, 10);
  const cafe = fresh(1);
  assert.deepEqual(JSON.parse(encode(fromV20(cafe))), JSON.parse(encode(cafe)));
});

test("v21 ready and carried plates load once without a return trip", () => {
  for (const stock of [0, 1]) {
    const s = fresh(sakuraSushi);
    s.game.send("PrepSushi");
    const old = JSON.parse(encode(s));
    old.version = 21;
    old.run.stock = stock;
    old.run.sushiPrep = stock ? -1 : 0;
    old.run.stops = [{ dest: "Belt", action: "Send" }];
    if (!stock) old.run.stops.unshift({ dest: "PrepSushi", action: "Pickup" });
    old.run.target = old.run.stops[0].dest;
    const g = decode(JSON.stringify(old)).game;
    assert.deepEqual(g.stops, []);
    assert.equal(g.ingredients, 8);
    advanceUntil(g, () => g.loaded === 1);
    assert.equal(g.ingredients, 8);
    assert.equal(g.belt.length, 1);
  }
});

test("prep retains stove timing and ingredient charges through auto-loading", () => {
  const s = fresh(sakuraSushi);
  s.career.stove = 2;
  s.game.send("PrepSushi");
  advanceUntil(s.game, () => s.game.sushiPrep > 0);
  s.game.update(0.25 * s.game.pace);
  const cooking = decode(encode(s));
  assert.equal(cooking.game.sushiPrep, s.game.sushiPrep);
  assert.equal(cooking.game.ingredients, 8);
  advanceUntil(cooking.game, () => cooking.game.belt.length === 1);
  assert.equal(decode(encode(cooking)).game.ingredients, 8);
  const receipt = {
    level: 0,
    tips: 0,
    score: 400,
    served: 4,
    earned: 58,
    cups: 0,
    ingredients: 8,
  };
  s.career.completed = 1;
  s.career.coins = 58;
  s.receipt = receipt;
  const shop = decode(encode(s));
  assert.deepEqual(shop.receipt, receipt);
  assert.equal(shop.career.coins, 58);
});

test("held tea and a queued handoff survive reload without duplicating tips", () => {
  const s = fresh(sakuraSushi);
  advanceUntil(s.game, () => s.game.tables[0].phase === "Hungry");
  assert.ok(s.game.wantsTea(s.game.tables[0]));
  s.game.send("Tea");
  const pickingUp = decode(encode(s));
  advanceUntil(pickingUp.game, () => pickingUp.game.tea);
  const held = decode(encode(pickingUp));
  held.game.send(0);
  const delivering = decode(encode(held));
  assert.equal(delivering.game.stops[0].action, "Tea");
  advanceUntil(delivering.game, () => !delivering.game.tea);
  const paid = decode(encode(delivering)).game;
  assert.equal(paid.tables[0].party.teaServed, true);
  assert.equal(paid.tips, 10);
  assert.equal(paid.wantsTea(paid.tables[0]), false);
});
