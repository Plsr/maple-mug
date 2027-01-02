import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canStartShift,
  completeShift,
  newCareer,
  purchase,
  sakuraSushi,
  venues,
} from "../src/career.ts";
import { Game } from "../src/game.ts";

function sushi(level = 0) {
  const c = newCareer(sakuraSushi);
  c.tables = venues[sakuraSushi].shifts[level].tables;
  return new Game(level, c);
}

function tick(g, seconds) {
  for (let frame = 0; frame < Math.round(seconds * 40); frame++)
    g.update(0.025 * g.pace);
}

function firstPlate() {
  const g = sushi();
  tick(g, 3);
  assert.equal(g.tables[0].dish, "Maki");
  g.send(0);
  g.send("Kitchen");
  tick(g, 5);
  assert.equal(g.nextBelt, 0);
  return g;
}

test("belt delivery frees the server, reserves one ticket and leaves payment and cleaning to the player", () => {
  const g = firstPlate();
  g.sendBelt();
  g.sendBelt();
  g.send("Kitchen");
  assert.equal(g.nextBelt, undefined);
  assert.equal(g.belt.length, 1);
  assert.deepEqual(g.beltPosition(g.belt[0]), { x: 226, y: 133 });
  assert.equal(g.stops.length, 0);
  assert.deepEqual(g.readyMeals, []);
  assert.match(g.plan(0), /belt/);
  tick(g, 1);
  assert.equal(g.beltPosition(g.belt[0]).y, 133);
  assert.equal(g.tables[0].phase, "Ready");
  tick(g, 1.2);
  assert.equal(g.tables[0].phase, "Eating");
  assert.equal(g.belt.length, 0);
  assert.deepEqual(g.hands, []);
  assert.equal(g.score, 20);
  tick(g, 3);
  assert.equal(g.tables[0].phase, "Pay");
  g.send(0);
  g.send(0);
  g.send("Sink");
  tick(g, 7);
  assert.equal(g.served, 1);
  assert.equal(g.tables[0].party.id, 1);
  assert.deepEqual(g.hands, []);
});

test("hand delivery can beat the belt for a guest about to leave", () => {
  const direct = firstPlate();
  const belt = firstPlate();
  for (const g of [direct, belt]) g.tables[0].party.patience = 1.5;
  direct.send("Kitchen");
  direct.send(0);
  belt.sendBelt();
  tick(direct, 2.3);
  tick(belt, 2.3);
  assert.equal(direct.tables[0].phase, "Eating");
  assert.equal(belt.lost, 1);
  assert.equal(belt.returningPlates.length, 1);
  belt.arrive();
  tick(belt, 2.3);
  assert.equal(belt.tables[0].party.id, 1);
  assert.equal(belt.tables[0].phase, "Order");
  assert.deepEqual(belt.readyMeals, []);
  assert.equal(belt.returningPlates.length, 0);
});

test("unclaimed plates go back to pickup once after a full lap", () => {
  const g = firstPlate();
  g.sendBelt();
  // Simulate an unavailable destination while the original guest still waits.
  g.belt[0].dish = "Nigiri";
  tick(g, g.beltSeconds - 0.1);
  assert.equal(g.readyMeals.length, 0);
  tick(g, 0.2);
  assert.deepEqual(g.readyMeals, ["Maki"]);
  assert.equal(g.belt.length, 0);
});

test("a waiting pair never blocks a solo walk-in, and booths and miso need the tray", () => {
  const g = sushi(9);
  g.arrive();
  g.arrive();
  assert.equal(g.line.length, 1);
  const pair = g.line[0];
  assert.equal(pair.size, 2);
  assert.equal(g.tables[1].party.id, 2);
  assert.equal(g.fits(2, pair), false);
  assert.equal(g.fits(4, pair), true);
  assert.equal(g.fits(5, g.tables[1].party), false);
  g.select(0);
  g.send(4);
  tick(g, 2);
  assert.equal(g.tables[4].party, pair);
  assert.equal(g.tables[1].dish, "Miso");
  g.interact(1);
  g.interact(4);
  g.interact("Kitchen");
  tick(g, 4);
  assert.deepEqual(g.readyMeals, ["Miso", "Nigiri"]);
  assert.equal(g.nextBelt, undefined);
  g.interact("Kitchen");
  g.send(1);
  g.send(4);
  tick(g, 4.3);
  assert.equal(g.tables[4].phase, "Eating");
  assert.equal(g.tables[1].phase, "Pay");
  assert.deepEqual(g.hands, []);
});

test("Sakura can fund all ten shifts with only required seating and repairs", () => {
  const c = newCareer(sakuraSushi);
  for (const [level, shift] of venues[sakuraSushi].shifts.entries()) {
    for (const id of ["tables", "rugs", "roof", "windows", "floor"]) {
      if (canStartShift(c, level)) break;
      if (id === "tables" ? c.tables >= shift.tables : c[id]) continue;
      for (let retry = 0; retry < 3 && !purchase(c, id); retry++)
        completeShift(c, level - 1, 0);
    }
    assert.ok(canStartShift(c, level), shift.name);
    const g = new Game(level, c);
    for (let i = 0; i < 800 && !g.done; i++) {
      const pair = g.line.findIndex((p) => p.size === 2);
      if (pair !== -1) {
        const seat = g.tables.findIndex((_, j) => g.fits(j, g.line[pair]));
        if (seat >= 0) {
          g.select(pair);
          g.send(seat);
        }
      }
      if (g.nextBelt !== undefined) g.sendBelt();
      if (!g.stops.length && g.busyTable === -1) {
        const find = (phase) => g.tables.findIndex((t) => t.phase === phase);
        if (g.activeMeal) g.send(g.activeMeal.table);
        else if (find("Pay") >= 0) g.send(find("Pay"));
        else if (g.free && find("Clear") >= 0) g.send(find("Clear"));
        else if (g.free && find("Order") >= 0) g.send(find("Order"));
        else if (g.nextKitchen) g.send("Kitchen");
        else if (g.has("Dishes")) g.send("Sink");
      }
      tick(g, 0.25);
    }
    assert.ok(g.done, shift.name);
    assert.ok(g.score >= shift.goal, shift.name + " " + g.score);
    completeShift(c, level, g.tips, g.score);
  }
  assert.equal(c.completed, 10);
  assert.equal(c.tables, 6);
});

test("the last belt order leaves the shift open through payment, clearing and the sink", () => {
  const g = firstPlate();
  g.arrivals = g.shift.sizes.length;
  const paid = [];
  g.onPayment = (t) => paid.push(t.party.id);
  g.sendBelt();
  tick(g, 6);
  assert.equal(g.tables[0].phase, "Pay");
  g.send(0);
  tick(g, 1.25);
  assert.equal(g.tables[0].phase, "Paying");
  assert.equal(g.done, false);
  tick(g, 1);
  assert.equal(g.tables[0].phase, "Clear");
  assert.deepEqual(paid, [0]);
  assert.equal(g.done, false);
  g.send(0);
  tick(g, 1.25);
  assert.equal(g.has("Dishes"), true);
  assert.equal(g.done, false);
  g.send("Sink");
  tick(g, 3);
  assert.equal(g.done, true);
  assert.equal(g.reviews.length, 1);
  assert.deepEqual(paid, [0]);
});

test("dispatching during a queued pickup cannot put the same plate on the tray", () => {
  const g = firstPlate();
  g.send("Kitchen");
  g.send(0);
  g.sendBelt();
  tick(g, 2.4);
  assert.equal(g.tables[0].phase, "Eating");
  assert.equal(g.stops.length, 0);
  assert.equal(g.hands.length, 0);
  assert.equal(g.score, 20);
});
