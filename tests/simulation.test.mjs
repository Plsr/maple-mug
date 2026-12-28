import { Departures } from "../src/departures.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../src/game.ts";
function tick(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 40); i++) g.update(0.025);
}
function seat(g, index, line = 0) {
  g.select(line);
  g.send(index);
}
test("assignments respect capacity, no sharing, and do not redirect the server", () => {
  const g = new Game(1);
  g.arrive();
  seat(g, 0, 1);
  assert.equal(g.tables[0].phase, "Empty");
  g.send(1);
  tick(g, 6);
  g.send(1);
  seat(g, 1);
  assert.equal(g.line.length, 1);
  g.send(0);
  assert.equal(g.target, 1);
  tick(g, 1);
  assert.equal(g.hands[0].type, "Ticket");
  assert.equal(g.tables[0].phase, "Walking");
});
test("new valid destination replaces the old one; repeated actions score a chain", () => {
  const g = new Game(1);
  g.arrive();
  seat(g, 0);
  seat(g, 1);
  tick(g, 6);
  g.send(0);
  tick(g, 0.1);
  g.send(1);
  tick(g, 1);
  assert.equal(g.tables[0].phase, "Order");
  assert.equal(g.hands.length, 1);
  g.send(0);
  tick(g, 1);
  assert.equal(g.score, 30);
  g.send("Kitchen");
  tick(g, 6);
  g.send("Kitchen");
  tick(g, 1);
  assert.deepEqual(
    g.hands.map((h) => h.type),
    ["Meal", "Meal"],
  );
});
test("free selection, full entrance, and walkouts have distinct effects", () => {
  const g = new Game(1);
  g.score = 90;
  for (let i = 0; i < 4; i++) g.arrive();
  assert.equal(g.missed, 1);
  assert.equal(g.line.length, 4);
  seat(g, 1, 3);
  assert.equal(g.line[0].patience, 100);
  assert.equal(g.score, 90);
  g.line[0].patience = 0.1;
  tick(g, 1);
  assert.equal(g.score, 60);
});
test("coffee restores patience; expired orders release hands", () => {
  const g = new Game(2);
  seat(g, 1);
  tick(g, 6);
  const p = g.tables[1].party;
  p.patience = 30;
  g.send("Coffee");
  tick(g, 2);
  g.send(1);
  tick(g, 2);
  assert.ok(p.patience > 55);
  g.send(1);
  tick(g, 1);
  assert.ok(g.has("Ticket"));
  p.patience = 0.1;
  tick(g, 1);
  assert.equal(g.free, 2);
});
for (const level of [0, 1, 2])
  test("shift " + (level + 1) + " can be won through normal actions", () => {
    const g = new Game(level);
    for (let i = 0; i < 1200 && !g.done; i++) {
      for (let j = g.line.length - 1; j >= 0; j--) {
        const k = [0, 2, 1, 3].find(
          (k) =>
            g.open(k) &&
            !g.tables[k].party &&
            g.tables[k].capacity >= g.line[j].size,
        );
        if (k !== undefined) seat(g, k, j);
      }
      if (!g.route.length) {
        const find = (phase) => g.tables.findIndex((t) => t.phase === phase);
        if (find("Serve") >= 0) g.send(find("Serve"));
        else if (find("Pay") >= 0) g.send(find("Pay"));
        else if (g.free && find("Clear") >= 0) g.send(find("Clear"));
        else if (g.free && find("Order") >= 0) g.send(find("Order"));
        else if (g.has("Ticket") || (g.free && find("Ready") >= 0))
          g.send("Kitchen");
        else if (g.has("Dishes")) g.send("Sink");
      }
      tick(g, 0.25);
      assert.ok(g.free >= 0);
    }
    assert.ok(g.done);
    assert.ok(g.score >= g.shift.goal, g.score + " vs " + g.shift.goal);
    console.log({
      level,
      score: g.score,
      served: g.served,
      seconds: g.elapsed,
    });
  });

test("paid guests keep walking during cleanup and after reseating", () => {
  const g = new Game(1);
  const exits = new Departures();
  g.onPayment = (t) => exits.leave(t);
  g.arrive();
  seat(g, 1, 1);
  g.set(g.tables[1], "Pay");
  g.interact(1);
  assert.equal(exits.walkers.length, 4);
  const paidScore = g.score;
  g.send(1);
  tick(g, 0.5);
  assert.equal(g.tables[1].phase, "Clearing");
  assert.equal(g.score, paidScore);
  assert.equal(g.has("Dishes"), false);
  g.send(1);
  g.send("Sink");
  assert.equal(g.target, undefined);
  g.select(0);
  assert.equal(g.canSeat(1), false);
  tick(g, 1.25);
  assert.equal(g.canSeat(1), true);
  assert.deepEqual(g.hands, [{ type: "Dishes", table: 1 }]);
  assert.equal(g.score, paidScore + 10);
  g.send(1);
  exits.update(0.5);
  assert.equal(exits.walkers.length, 4);
  assert.ok(exits.walkers.every((w) => w.y >= 177));
  exits.update(1);
  assert.ok(exits.walkers.some((w) => w.x === 272 && w.y > 177));
  exits.update(1);
  assert.equal(exits.walkers.length, 0);
  assert.equal(g.tables[1].party.id, 0);
  assert.equal(g.served, 1);
});

test("full hands point to a usable destination before taking another order or meal", () => {
  const g = new Game(1);
  g.arrive();
  g.arrive();
  seat(g, 0);
  seat(g, 1);
  seat(g, 2);
  tick(g, 6);
  g.send(0);
  tick(g, 1);
  g.send(1);
  tick(g, 1);
  assert.equal(g.needsSpace(2), true);
  g.send(2);
  assert.match(g.notice, /Kitchen/);
  assert.equal(g.target, undefined);
  g.send("Kitchen");
  tick(g, 7);
  assert.deepEqual(g.readyMeals, [1, 2]);
  assert.equal(g.canCollect, true);
  g.send("Kitchen");
  tick(g, 1);
  g.send(2);
  assert.match(g.notice, /Serve table 1/);
  g.send(0);
  tick(g, 1);
  assert.equal(g.needsSpace(2), false);
  g.send(2);
  assert.equal(g.target, 2);
});
