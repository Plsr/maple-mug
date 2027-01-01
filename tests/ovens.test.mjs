import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import { littleItaly } from "../src/career.ts";
import { Game, burnSeconds } from "../src/game.ts";

function orders(dishes = ["Margherita", "Mushroom"], level = 1, stove = 0) {
  const s = fresh(littleItaly);
  Object.assign(s.career, {
    completed: level,
    stove,
    secondOven: true,
    tables: Math.max(2, dishes.length),
  });
  const g = (s.game = new Game(level, s.career));
  g.line = [];
  g.started = true;
  g.arrivals = g.shift.sizes.length;
  dishes.forEach((dish, id) => {
    const t = g.tables[id];
    t.party = { id, size: 2, fast: false, patience: 100 };
    g.set(t, "Order");
    t.dish = dish;
  });
  return s;
}

test("first bake is safe and shift two still needs a second oven purchase", () => {
  const { game: g } = orders(undefined, 0);
  g.equipment.secondOven = false;
  assert.deepEqual(g.ovens, ["Oven1"]);
  g.interact(0);
  g.interact("Oven2");
  g.interact("Kitchen");
  assert.equal(g.tables[0].phase, "Ticket");
  g.interact("Oven1");
  g.update(4 * g.pace);
  g.update((burnSeconds + 1) * g.pace);
  assert.equal(g.tables[0].phase, "Ready");
  assert.equal(g.tables[0].burnRemaining, undefined);
  const later = orders().game;
  later.equipment.secondOven = false;
  assert.deepEqual(later.ovens, ["Oven1"]);
  assert.equal(typeof fresh(1).game.plan("Oven1"), "string");
});

test("queued visits submit tickets in tray order and keep independent timers through reload", () => {
  const s = orders();
  const g = s.game;
  g.interact(1);
  g.interact(0);
  g.send("Oven2");
  g.send("Oven1");
  assert.equal(g.forecast().ovenOrder("Oven2").dish, "Mushroom");
  assert.equal(g.hands.length, 2);
  const loaded = decode(encode(s));
  const resumed = loaded.game;
  for (let i = 0; i < 50 && resumed.stops.length; i++) resumed.update(0.05);
  assert.equal(resumed.ovenOrder("Oven2"), resumed.tables[1]);
  assert.equal(resumed.ovenOrder("Oven1"), resumed.tables[0]);
  const bells = [];
  resumed.onOvenReady = (dest) => bells.push(dest);
  resumed.update(resumed.tables[1].time);
  assert.deepEqual(bells, ["Oven2"]);
  assert.equal(resumed.tables[0].phase, "Cooking");
  resumed.update(0.5 * resumed.tables[0].time);
  const snapshot = encode(loaded);
  const after = decode(snapshot).game;
  assert.equal(after.tables[1].burnRemaining, resumed.tables[1].burnRemaining);
  assert.equal(after.tables[0].time, resumed.tables[0].time);
  after.update(after.tables[0].time);
  assert.equal(after.nextOven, "Oven2");
  after.interact("Oven2");
  assert.equal(after.nextOven, "Oven1");
  after.interact("Oven1");
  assert.deepEqual(
    after.hands.map((h) => h.dish),
    ["Mushroom", "Margherita"],
  );
  after.selectMeal(after.hands[1]);
  after.interact(0);
  after.interact(1);
  assert.equal(after.tables[1].phase, "Eating");
  assert.equal(after.hands.length, 0);
});

test("a burnt birthday order keeps its ticket, remakes for free and bills once after cake", () => {
  const s = orders(["Mushroom"], 3);
  const g = s.game;
  g.tables[0].party.personality = "birthday";
  g.interact(0);
  const initial = g.score;
  g.interact("Oven2");
  g.update(4 * g.pace);
  g.update((burnSeconds - 0.1) * g.pace);
  g.send("Oven2");
  g.update(0.2 * g.pace);
  assert.equal(g.tables[0].burnt, true);
  const after = decode(encode(s)).game;
  const t = after.tables[0];
  for (let i = 0; i < 50 && after.stops.length; i++) after.update(0.05);
  assert.equal(t.phase, "Queued");
  assert.equal(t.oven, undefined);
  assert.equal(after.readyMeals.length, 0);
  after.interact("Oven1");
  after.update(t.time);
  assert.equal(t.burnt, undefined);
  after.interact("Oven1");
  assert.equal(after.score, initial);
  after.interact(0);
  after.update(t.time);
  after.interact(0);
  after.update(t.time);
  assert.equal(t.dish, "Party cake");
  assert.equal(after.served, 0);
  after.interact("Sink");
  after.interact(0);
  assert.equal(after.nextOven, undefined);
  after.interact("Kitchen");
  after.update(t.time);
  assert.equal(t.burnRemaining, undefined);
  after.interact("Kitchen");
  after.interact(0);
  after.update(t.time);
  let paid = 0;
  after.onPayment = () => paid++;
  after.interact(0);
  after.update(t.time);
  assert.equal(paid, 1);
  assert.equal(after.served, 1);
  assert.equal(after.reviews.length, 1);
  after.interact(0);
  after.update(t.time);
  after.interact("Sink");
  after.update(0.05);
  assert.ok(after.done);
});

test("walkouts release only the affected oven and leave salad safe", () => {
  const s = orders(["Mushroom", "Salad"]);
  const g = s.game;
  g.interact(0);
  g.interact(1);
  g.interact("Oven2");
  g.interact("Kitchen");
  g.update(4 * g.pace);
  g.tables[0].party.patience = 0.001;
  g.update(0.1);
  assert.equal(g.lost, 1);
  assert.equal(g.ovenOrder("Oven2"), undefined);
  const after = decode(encode(s)).game;
  after.update((burnSeconds + 1) * after.pace);
  assert.deepEqual(after.readyMeals, ["Salad"]);
  assert.equal(after.nextOven, undefined);
  assert.ok(after.nextKitchen);
});

test("serving a matching table preserves the other pizza's countdown", () => {
  const s = orders(["Margherita", "Margherita"]);
  const g = s.game;
  g.interact(0);
  g.interact(1);
  g.interact("Oven1");
  g.interact("Oven2");
  g.update(4 * g.pace);
  g.interact("Oven1");
  g.update(g.pace);
  g.interact(1);
  const after = decode(encode(s)).game;
  assert.equal(after.tables[1].phase, "Eating");
  assert.equal(after.ovenOrder("Oven2"), after.tables[0]);
  assert.equal(after.tables[0].burnRemaining, burnSeconds - 1);
  assert.equal(after.tables[1].burnRemaining, undefined);
});

test("all oven upgrades shorten baking but keep both pickup windows at eight seconds", () => {
  for (let stove = 0; stove <= 3; stove++) {
    const { game: g } = orders(undefined, 1, stove);
    g.interact(0);
    g.interact("Oven1");
    assert.equal(g.tables[0].duration, 3.5 * g.pace * (1 - 0.15 * stove));
    g.update(g.tables[0].duration);
    assert.equal(g.tables[0].burnRemaining, burnSeconds);
    assert.equal(g.ovens.length, 2);
  }
});

test("a full tray can leave tickets while picking up a pizza", () => {
  const s = orders(["Mushroom", "Salad", "Margherita"], 3);
  const g = s.game;
  g.interact(0);
  g.interact("Oven1");
  g.interact(2);
  g.interact(1);
  assert.equal(g.free, 0);
  g.update(4 * g.pace);
  assert.equal(g.nextOven, "Oven1");
  g.interact("Oven1");
  assert.equal(g.activeMeal.dish, "Mushroom");
  assert.equal(g.ovenOrder("Oven2"), g.tables[2]);
  assert.equal(g.tables[1].phase, "Ticket");
  assert.equal(g.kitchenTickets[0].dish, "Salad");
});

test("reject saves that assign the same oven twice or discard a pizza countdown", () => {
  const s = orders();
  const g = s.game;
  g.interact(0);
  g.interact(1);
  g.interact("Oven1");
  g.interact("Oven2");
  g.update(4 * g.pace);
  const raw = JSON.parse(encode(s));
  raw.run.tables[1].oven = "Oven1";
  assert.throws(() => decode(JSON.stringify(raw)), /Incompatible shift/);
  raw.run.tables[1].oven = "Oven2";
  delete raw.run.tables[1].burnRemaining;
  assert.throws(() => decode(JSON.stringify(raw)), /Incompatible shift/);
});

test("mixed tickets and pickups stay at their own stations across reload", () => {
  const s = orders(["Pasta", "Mushroom", "Salad", "Margherita"]);
  const g = s.game;
  g.interact(0);
  g.interact(1);
  g.interact("Kitchen");
  assert.equal(g.cookingDish, "Pasta");
  assert.equal(g.pizzaTickets.length, 1);
  g.interact("Oven1");
  g.interact(2);
  g.interact(3);
  g.interact("Kitchen");
  g.update(4 * g.pace);
  assert.deepEqual(g.readyMeals, ["Pasta"]);
  g.interact("Oven1");
  assert.equal(g.activeMeal.dish, "Mushroom");
  const loaded = decode(encode(s)).game;
  assert.equal(loaded.cookingDish, "Salad");
  assert.equal(loaded.ovenOrder("Oven2").dish, "Margherita");
  loaded.interact("Kitchen");
  assert.deepEqual(
    loaded.hands.map((h) => h.dish),
    ["Mushroom", "Pasta"],
  );
  loaded.interact("Oven2");
  assert.equal(loaded.tables[3].phase, "Cooking");
  loaded.update(4 * loaded.pace);
  const again = decode(encode({ ...s, game: loaded })).game;
  assert.equal(again.ovenOrder("Oven2").phase, "Ready");
  assert.deepEqual(again.readyMeals, ["Salad"]);
});

test("picking up at the same oven never sends the server back down the aisle", () => {
  for (const dest of ["Oven1", "Oven2"]) {
    const g = orders().game;
    g.interact(0);
    g.send(dest);
    for (let i = 0; i < 100 && g.stops.length; i++) g.update(0.05);
    g.update(g.tables[0].time);
    const before = { ...g.server };
    assert.equal(before.x, g.stationX(dest));
    g.send(dest);
    g.update(0.01);
    assert.deepEqual(g.server, before);
    assert.equal(g.activeMeal.dish, "Margherita");
  }
});

test("v17 split preserves food, countdowns, queued kitchen pickup and the free second oven", () => {
  const old = JSON.parse(
    encode(orders(["Margherita", "Salad", "Mushroom", "Party cake"])),
  );
  old.version = 17;
  delete old.career.secondOven;
  const r = old.run;
  delete r.pizzaQueue;
  Object.assign(r.tables[0], {
    phase: "Ready",
    oven: "Oven1",
    burnRemaining: 3,
  });
  Object.assign(r.tables[1], {
    phase: "Cooking",
    oven: "Oven2",
    time: 0.8,
    duration: 1,
  });
  r.tables[2].phase = r.tables[3].phase = "Queued";
  r.kitchen = [3, 2];
  r.ready = [0];
  const s = decode(JSON.stringify(old));
  assert.equal(s.career.secondOven, true);
  assert.equal(s.game.ovenOrder("Oven1").burnRemaining, 3);
  assert.equal(s.game.ovenOrder("Oven2"), s.game.tables[2]);
  assert.equal(s.game.tables[1].time, 0.8);
  assert.equal(s.game.tables[1].oven, undefined);
  assert.equal(s.game.cookingDish, "Salad");
  s.game.update(0.8);
  assert.equal(s.game.cookingDish, "Party cake");
  assert.deepEqual(s.game.readyMeals, ["Salad"]);

  Object.assign(r.tables[1], { phase: "Ready", time: 0 });
  r.ready.push(1);
  r.target = "Oven2";
  r.route = [{ x: 295, y: 103 }];
  r.stops = [{ dest: "Oven2", action: "Pickup", orderId: 1 }];
  const g = decode(JSON.stringify(old)).game;
  assert.equal(g.stops[0].dest, "Kitchen");
  for (let i = 0; i < 50 && g.stops.length; i++) g.update(0.05);
  assert.equal(g.activeMeal.dish, "Salad");
  assert.equal(g.ovenOrder("Oven1").phase, "Ready");
});
