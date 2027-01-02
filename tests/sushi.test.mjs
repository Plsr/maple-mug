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

function restock(g) {
  g.send("PrepSushi");
  g.send("PrepSushi");
  g.send("Belt");
}

test("prep costs two ingredients on arrival and queued pickup waits for the chef", () => {
  const g = sushi();
  const wallet = g.equipment.coins;
  assert.equal(g.ingredients, 10);
  assert.match(g.plan("Belt"), /Kitchen/);
  restock(g);
  assert.equal(g.ingredients, 10);
  assert.equal(g.forecast().ingredients, 8);
  assert.equal(g.forecast().belt.length, 1);
  g.undo();
  tick(g, 0.5);
  assert.equal(g.server.x, 212);
  assert.ok(g.sushiPrep > 1.8);
  assert.equal(g.stock, 0);
  assert.equal(g.ingredients, 8);
  tick(g, 1.8);
  assert.equal(g.stock, 0);
  assert.equal(g.target, "PrepSushi");
  tick(g, 0.3);
  assert.equal(g.stock, 1);
  assert.equal(g.sushiPrep, -1);
  assert.equal(g.ingredients, 8);
  assert.match(g.plan("PrepSushi"), /Belt/);
  g.send("Belt");
  tick(g, 0.75);
  assert.equal(g.server.x, 127);
  assert.equal(g.ingredients, 8);
  assert.equal(g.belt[0].dish, "Maki");
  tick(g, 0.5);
  assert.equal(g.ingredients, 10);
  assert.equal(g.equipment.coins, wallet);
  assert.equal(g.nextSushi, "Nigiri");
});

test("only the unspent ingredient budget joins a winning shift payout", () => {
  for (const leftover of [false, true]) {
    const g = sushi();
    const c = g.equipment;
    const before = c.coins;
    if (leftover) {
      g.send("PrepSushi");
      tick(g, 0.5);
    }
    assert.equal(c.coins, before);
    const base = completeShift(newCareer(sakuraSushi), 0, 0);
    const earned = completeShift(c, 0, 0, 0, g.ingredients);
    assert.equal(earned, base + (leftover ? 8 : 10));
    assert.equal(c.coins, before + earned);
  }
});

test("canceling a pickup keeps its ingredients committed until the plate is eaten", () => {
  const g = sushi();
  g.equipment.stove = 3;
  g.send("PrepSushi");
  g.send("PrepSushi");
  tick(g, 0.6);
  g.undo();
  tick(g, 1);
  assert.equal(g.sushiPrep, 0);
  assert.equal(g.ingredients, 8);
  assert.equal(g.stock, 0);
  g.send("PrepSushi");
  tick(g, 0.1);
  assert.equal(g.stock, 1);
  assert.equal(g.ingredients, 8);
});

test("green tea restores patience and earns ten tips at most once while hungry or eating", () => {
  for (const phase of ["Hungry", "Eating"]) {
    const g = sushi();
    tick(g, 3);
    const t = g.tables[0];
    const p = t.party;
    p.patience = 30;
    g.send("Tea");
    tick(g, 1);
    assert.equal(g.server.x, 366);
    assert.ok(g.tea);
    if (phase === "Eating") {
      t.plates = 1;
      g.set(t, "Eating", 3);
    }
    assert.equal(g.wantsTea(t), true);
    g.send(0);
    assert.equal(g.forecast().tea, false);
    tick(g, 2);
    assert.ok(p.teaServed);
    assert.ok(p.patience > 50);
    assert.equal(t.phase, phase);
    assert.equal(g.tips, 10);
    assert.equal(g.tea, false);
    g.interact("Tea");
    g.interact(0);
    assert.equal(g.tips, 10);
    assert.equal(g.tea, true);
    assert.equal(g.ingredients, 10);
  }
});

test("a missed tea request cannot deliver to another diner or block kitchen work", () => {
  const g = sushi();
  tick(g, 3);
  g.tables[0].party.patience = 0.1;
  g.send("Tea");
  g.send(0);
  restock(g);
  tick(g, 5);
  assert.equal(g.tea, true);
  assert.equal(g.tips, 0);
  assert.equal(g.loaded, 1);
  g.arrive();
  tick(g, 3);
  assert.equal(g.tables[0].party.id, 1);
  assert.equal(g.wantsTea(g.tables[0]), false);
});

test("stock circulates while no guest is hungry and cannot exceed capacity", () => {
  const g = sushi();
  g.set(g.tables[0], "Walking", 50);
  g.arrivals = g.shift.sizes.length;
  for (let i = 0; i < g.beltCapacity; i++) {
    restock(g);
    tick(g, 4);
  }
  assert.equal(g.belt.length, 3);
  assert.match(g.plan("PrepSushi"), /full/);
  const x = g.beltPosition(g.belt[0]).x;
  tick(g, g.beltSeconds);
  assert.equal(g.belt.length, 3);
  assert.ok(Math.abs(g.beltPosition(g.belt[0]).x - x) < 1);
  assert.equal(g.score, 0);
  g.set(g.tables[0], "Hungry");
  for (let i = 0; i < 150 && !g.tables[0].plates; i++) tick(g, 0.025);
  assert.equal(g.tables[0].plates, 1);
  assert.equal(g.belt.length, 2);
});

test("stools never take orders, eat multiple small plates and pay exactly once", () => {
  const g = sushi();
  const t = g.tables[0];
  tick(g, 3);
  assert.equal(t.phase, "Hungry");
  assert.equal(t.plates, 0);
  assert.equal(t.dish, undefined);
  assert.equal(g.action(0), "");
  g.send(0);
  assert.deepEqual(g.stops, []);
  g.arrivals = g.shift.sizes.length;
  restock(g);
  tick(g, 3.75);
  assert.equal(t.phase, "Eating");
  assert.equal(t.plates, 1);
  assert.equal(t.dish, "Maki");
  assert.equal(g.belt.length, 0);
  tick(g, 2);
  assert.equal(t.phase, "Hungry");
  assert.equal(t.dish, undefined);
  assert.equal(g.served, 0);
  assert.equal(g.tips, 0);
  restock(g);
  tick(g, 6);
  assert.equal(t.phase, "Pay");
  assert.equal(t.plates, 2);
  assert.equal(g.score, 20);
  assert.equal(g.done, false);
  g.send(0);
  g.send(0);
  tick(g, 3);
  assert.equal(g.served, 1);
  assert.equal(g.reviews.length, 1);
  assert.equal(g.done, false);
  assert.equal(t.plates, undefined);
  assert.equal(g.has("Dishes"), true);
  g.send("Sink");
  tick(g, 3);
  assert.equal(g.done, true);
});

test("a three-plate guest waits for the last small dish before paying", () => {
  const g = sushi(3);
  tick(g, 3);
  const t = g.tables[0];
  t.party.id = 2;
  g.arrivals = g.shift.sizes.length;
  for (let n = 1; n <= 3; n++) {
    restock(g);
    tick(g, 6);
    assert.equal(t.plates, n);
    assert.equal(t.phase, n < 3 ? "Hungry" : "Pay");
  }
  assert.equal(g.score, 30);
});

test("a plate passes a diner still eating and feeds the next hungry guest", () => {
  const g = sushi(3);
  g.arrive();
  g.arrive();
  tick(g, 4);
  assert.equal(g.appetite(g.tables[2]), 3);
  g.started = true;
  const t = g.tables[0];
  t.plates = 1;
  g.set(t, "Eating", 1.4 * g.pace);
  g.sushiPrep = 0;
  g.interact("PrepSushi");
  g.interact("Belt");
  tick(g, 1.3);
  assert.equal(t.plates, 1);
  assert.equal(g.tables[1].plates, 1);
  assert.equal(g.tables[2].plates, 0);
  assert.equal(g.belt.length, 0);
  assert.equal(g.score, 10);
});

test("a partial meal resets on walkout and leaves other plates for the next guest", () => {
  const g = sushi();
  tick(g, 3);
  const t = g.tables[0];
  t.plates = 1;
  t.party.patience = 0.01;
  restock(g);
  tick(g, 0.1);
  assert.equal(g.lost, 1);
  assert.equal(t.plates, undefined);
  g.arrive();
  tick(g, 5.2);
  assert.equal(t.party.id, 1);
  assert.equal(t.plates, 1);
  assert.equal(g.served, 0);
});

test("pairs never block solo arrivals and their meals stay on the tray", () => {
  const g = sushi(9);
  g.arrive();
  g.arrive();
  const pair = g.line[0];
  assert.equal(pair.size, 2);
  assert.equal(g.tables[1].party.id, 2);
  assert.equal(g.fits(2, pair), false);
  assert.equal(g.fits(4, pair), true);
  assert.equal(g.fits(5, g.tables[1].party), false);
  g.select(0);
  g.send(4);
  tick(g, 2.5);
  assert.equal(g.tables[4].party, pair);
  assert.equal(g.tables[4].dish, "Nigiri");
  g.interact(4);
  g.interact("Kitchen");
  tick(g, 2);
  g.interact("Kitchen");
  assert.equal(g.activeMeal.table, 4);
  assert.equal(g.stock, 0);
  assert.equal(g.action(0), "");
  g.interact(0);
  assert.equal(g.activeMeal.table, 4);
  assert.equal(g.tables[0].phase, "Hungry");
  restock(g);
  tick(g, 3.75);
  assert.equal(g.activeMeal.table, 4);
  assert.equal(g.tables[0].phase, "Eating");
  g.send(4);
  tick(g, 3.5);
  assert.equal(g.tables[4].phase, "Eating");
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
      if (!g.stops.length && g.busyTable === -1) {
        const find = (phase) => g.tables.findIndex((t) => t.phase === phase);
        if (g.activeMeal) g.send(g.activeMeal.table);
        else if (find("Pay") >= 0) g.send(find("Pay"));
        else if (g.free && find("Clear") >= 0) g.send(find("Clear"));
        else if (g.free && find("Order") >= 0) g.send(find("Order"));
        else if (g.nextKitchen) g.send("Kitchen");
        else if (g.has("Dishes") && !g.free) g.send("Sink");
        else if (
          g.belt.length < g.beltCapacity &&
          (g.arrivals < shift.sizes.length ||
            g.tables.some(
              (t) =>
                t.party && t.capacity === 1 && (t.plates ?? 0) < g.appetite(t),
            ))
        )
          restock(g);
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
