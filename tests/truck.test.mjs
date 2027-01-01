import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import {
  tacoTruck,
  sunnySide,
  gearOffers,
  buyVenue,
  completeShift,
} from "../src/career.ts";

function orders(stove = 0) {
  const s = fresh(tacoTruck),
    g = s.game;
  Object.assign(s.career, { tables: 4, stove });
  g.arrive();
  g.arrive();
  for (let i = 1; i <= 3; i++) {
    g.select(0);
    g.send(i);
  }
  g.update(4);
  g.started = true;
  for (let i = 0; i < 4; i++) g.interact(i);
  return s;
}
test("one operator starts three independent timed stations and collects each bag in person", () => {
  const s = orders(),
    g = s.game;
  assert.equal(g.hands.length, 0);
  g.interact("Kitchen");
  assert.equal(g.tables[0].phase, "Ticket");
  for (const dish of ["Taco", "Salad", "Nachos"]) g.interact(dish);
  g.update(g.pace * 2);
  assert.deepEqual(
    g.tables.slice(0, 4).map((t) => t.phase),
    ["Cooking", "Ready", "Cooking", "Ticket"],
  );
  g.interact("Taco");
  assert.equal(g.hands.length, 0);
  const resumed = decode(encode(s)).game;
  resumed.interact("Salad");
  assert.equal(resumed.activeMeal.table, 1);
  resumed.update(g.pace);
  assert.equal(resumed.tables[2].phase, "Ready");
  resumed.interact("Nachos");
  resumed.interact("Taco");
  assert.equal(resumed.tables[0].phase, "Ready");
  resumed.interact(1);
  resumed.interact("Taco");
  assert.equal(resumed.tables[0].phase, "Serve");
  assert.equal(resumed.tables[3].phase, "Ticket");
});
test("two identical portions can be queued in reverse order across reload", () => {
  const s = orders(3),
    g = s.game;
  for (const i of [0, 3]) {
    g.interact("Taco");
    assert.ok(g.tables[i].duration < 2.5 * g.pace);
    g.update(2 * g.pace);
    g.interact("Taco");
  }
  g.interact(1);
  assert.equal(g.hands.length, 2);
  g.selectMeal(g.hands[1]);
  g.send(3);
  g.selectMeal(g.hands[0]);
  const resumed = decode(encode(s)).game;
  for (let i = 0; i < 40; i++) resumed.update(0.025);
  assert.equal(resumed.tables[3].phase, "Eating");
  resumed.update(4);
  assert.equal(resumed.tables[3].phase, "Pay");
  assert.equal(resumed.activeMeal.table, 0);
  resumed.interact(3);
  resumed.update(resumed.pace);
  assert.equal(resumed.served, 1);
  assert.equal(resumed.has("Dishes"), false);
});
test("walking to a station survives reload and a walkout releases only that guest's order", () => {
  const s = orders(),
    g = s.game;
  g.send("Taco");
  const resumed = decode(encode(s)).game;
  assert.equal(resumed.target, "Taco");
  for (let i = 0; i < 120; i++) resumed.update(0.025);
  assert.equal(resumed.tables[0].phase, "Ready");
  resumed.tables[0].party.patience = 0.001;
  resumed.update(0.05);
  assert.equal(resumed.readyMeals.length, 0);
  assert.equal(resumed.stationOrder("Taco"), resumed.tables[3]);
  resumed.interact("Taco");
  assert.equal(resumed.tables[3].phase, "Cooking");
});
test("v15 keeps Sunny Side, two Penny’s replays fund the truck independently", () => {
  const old = JSON.parse(encode(fresh(sunnySide)));
  old.version = 15;
  old.career.others.length = 5;
  const c = decode(JSON.stringify(old)).career;
  assert.equal(c.venue, sunnySide);
  assert.equal(c.others[tacoTruck], null);
  const p = fresh(0).career;
  Object.assign(p, {
    coins: 95,
    tables: 6,
    roof: true,
    windows: true,
    floor: true,
    rugs: true,
  });
  assert.equal(buyVenue(p, tacoTruck), false);
  p.coins = 0;
  p.completed = 10;
  for (let i = 0; i < 2; i++) completeShift(p, 0, 0);
  assert.ok(buyVenue(p, tacoTruck));
  assert.equal(p.coins, 23);
  assert.equal(p.others[sunnySide], null);
  assert.deepEqual(
    gearOffers(p)
      .filter((o) => !o.portable)
      .map((o) => o.id),
    ["reader", "stove"],
  );
});
test("an earlier truck preview keeps the shift and moves kitchen orders to the matching station", () => {
  const old = JSON.parse(encode(orders()));
  old.run.kitchen = [0];
  old.run.tables[0].phase = "Cooking";
  old.run.tables[0].dish = "Wrap";
  old.run.hands = [{ type: "Ticket", table: 1, dish: "Bowl" }];
  const g = decode(JSON.stringify(old)).game;
  assert.equal(g.hands.length, 0);
  assert.equal(g.stationOrder("Taco").phase, "Ticket");
  g.interact("Taco");
  assert.equal(g.tables[0].phase, "Cooking");
});

test("the walk-up line advances independently and only diners can be dragged onto stools", () => {
  const s = fresh(tacoTruck),
    g = s.game;
  for (let i = 2; i <= 4; i++) g.arrive();
  g.update(2);
  assert.equal(g.tables[0].party.id, 0);
  assert.equal(g.open(2), true);
  assert.equal(g.open(3), false);
  assert.deepEqual(
    g.line.map((p) => p.id),
    [1, 2, 3],
  );
  assert.deepEqual(
    g.pickupLine.map((p) => p.id),
    [4],
  );
  assert.equal(g.fits(0, g.line[0]), false);
  assert.equal(g.fits(1, g.pickupLine[0]), false);
  g.select(1);
  g.send(2);
  assert.equal(g.tables[2].party.id, 2);
  g.set(g.tables[0], "Pay");
  g.interact(0);
  const resumed = decode(encode(s)).game;
  resumed.update(resumed.pace);
  assert.equal(resumed.tables[0].party.id, 4);
  assert.equal(resumed.tables[0].phase, "Walking");
  assert.equal(resumed.tables[1].phase, "Empty");
  assert.deepEqual(
    resumed.line.map((p) => p.id),
    [1, 3],
  );
  assert.ok(!resumed.done);
});

test("pickup goes straight to payment while a seated guest must finish eating", () => {
  const g = orders().game;
  g.interact("Taco");
  g.interact("Salad");
  g.update(2);
  g.interact("Taco");
  g.interact(0);
  g.interact("Salad");
  g.interact(1);
  assert.equal(g.tables[0].phase, "Pay");
  assert.equal(g.tables[1].phase, "Eating");
  g.update(4);
  assert.equal(g.tables[1].phase, "Pay");
});

for (const phase of ["Ticket", "Cooking", "Ready"]) {
  test("serve a diner first while the other taco is in " + phase, () => {
    const s = orders(),
      g = s.game;
    g.interact("Taco");
    g.update(2);
    g.interact("Taco");
    if (phase !== "Ticket") g.interact("Taco");
    if (phase === "Ready") g.update(2);
    const second = g.tables[3];
    second.party.patience = 23;
    const { time, duration } = second;
    assert.equal(second.phase, phase);
    g.send(3);
    const forecast = g.forecast();
    assert.equal(forecast.tables[0].phase, phase);
    assert.equal(forecast.tables[0].time, time);
    assert.equal(forecast.tables[0].duration, duration);
    assert.equal(g.tables[0].phase, "Serve");
    assert.equal(g.hands.length, 1);
    const resumed = decode(encode(s)).game;
    for (let i = 0; i < 36; i++) resumed.update(0.025);
    assert.equal(resumed.tables[3].phase, "Eating");
    assert.equal(resumed.tables[0].phase, phase);
    assert.equal(resumed.hands.length, 0);
    assert.ok(resumed.tables[0].party.patience > 80);
    if (phase === "Ticket") resumed.interact("Taco");
    resumed.update(2);
    assert.deepEqual(resumed.readyMeals, ["Taco"]);
    resumed.interact("Taco");
    resumed.interact(0);
    assert.equal(resumed.tables[0].phase, "Pay");
    assert.equal(resumed.readyMeals.length, 0);
  });
}
test("a walkout leaves a carried taco available for another taco order", () => {
  const g = orders().game;
  g.interact("Taco");
  g.update(2);
  g.interact("Taco");
  g.tables[0].party.patience = 0.01;
  g.update(0.1);
  assert.equal(g.activeMeal.table, 3);
  g.interact(3);
  assert.equal(g.tables[3].phase, "Eating");
  assert.equal(g.hands.length, 0);
});
