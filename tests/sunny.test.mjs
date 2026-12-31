import { Game } from "../src/game.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  sunnySide,
  mainRoute,
  buyVenue,
  visitVenue,
  completeShift,
  upgrade,
  canStartShift,
  newCareer,
} from "../src/career.ts";

import { fresh, encode, decode } from "../src/save.ts";
import { beginTour, tourUnlocked } from "../src/tour.ts";
function until(g, condition) {
  for (let i = 0; i < 1000 && !condition(); i++) g.update(0.025);
  assert.ok(condition());
}
test("optional breakfast opening costs two base replays and leaves the café route open", () => {
  const c = newCareer(0);
  c.coins = 85;
  assert.equal(buyVenue(c, sunnySide), false);
  c.completed = 10;
  c.coins = 0;
  c.roof = c.floor = c.windows = c.rugs = true;
  for (let i = 0; i < 2; i++) completeShift(c, 0, 0);
  assert.ok(buyVenue(c, sunnySide));
  assert.equal(c.coins, 33);
  assert.equal(c.tables, 2);
  assert.equal(c.coffee, 1);
  assert.ok(canStartShift(c, 0));
  assert.equal(c.others[1], null);
  assert.ok(upgrade(c, "reader"));
  assert.ok(visitVenue(c, 0));
  assert.equal(c.reader, 0);
  for (let i = 0; i < 2; i++) completeShift(c, 0, 0);
  assert.ok(buyVenue(c, 1));
  assert.ok(visitVenue(c, sunnySide));
  assert.equal(c.reader, 1);
  assert.equal(tourUnlocked(c), false);
});
test("v14 four-stop tour save gains an empty branch without losing the run or best", () => {
  const s = fresh(3);
  for (const [i, v] of mainRoute.entries()) {
    visitVenue(s.career, i);
    s.career.completed = v.shifts.length;
    s.career.tables = v.shifts.at(-1).tables;
  }
  s.career.tourBest = 6200;
  s.tour = beginTour(s.career);
  s.game = new Game(9, s.career);
  const old = JSON.parse(encode(s));
  old.version = 14;
  old.career.others.length = 4;
  const loaded = decode(JSON.stringify(old));
  assert.equal(loaded.career.others[sunnySide], null);
  assert.equal(loaded.career.tourBest, 6200);
  assert.deepEqual(loaded.tour, s.tour);
  assert.equal(loaded.game.level, 9);
  assert.ok(tourUnlocked(loaded.career));
});
for (const order of ["coffee first", "plate first", "skip"])
  test("one commuter payment • " + order, () => {
    let s = fresh(sunnySide),
      g = s.game;
    until(g, () => g.tables[0].phase === "Order");
    g.started = true;
    assert.ok(g.combo(g.tables[0]));
    assert.ok(["Pancakes", "Eggs"].includes(g.tables[0].dish));
    const coffee = () => {
      g.interact("Coffee");
      g.interact(0);
      assert.equal(g.tables[0].party.comboCoffee, true);
      s = decode(encode(s));
      g = s.game;
      assert.equal(g.tables[0].party.comboCoffee, true);
    };
    if (order === "coffee first") coffee();
    g.interact(0);
    g.interact("Kitchen");
    until(g, () => g.canCollect);
    g.interact("Kitchen");
    g.interact(0);
    if (order === "plate first") coffee();
    if (order === "skip") g.coffeeRemaining = 15;
    until(g, () => g.tables[0].phase === "Pay");
    if (order !== "skip") {
      g.coffeeRemaining = 0;
      g.interact("Coffee");
      assert.equal(g.action(0), "Pay");
    }
    const p = g.tables[0].party;
    const base = Math.round(Math.min(p.patience, p.tipCap ?? 100) * 0.3);
    g.interact(0);
    until(g, () => g.served === 1);
    assert.equal(g.tips, 2 * base + (order === "skip" ? 0 : 12));
    assert.equal(g.reviews.length, 1);
    assert.equal(g.tables[0].phase, "Clear");
    g.interact(0);
    until(g, () => !g.tables[0].party);
    assert.equal(g.served, 1);
  });
test("a walkout drops the combo and its ticket before reseating", () => {
  const g = fresh(sunnySide).game;
  until(g, () => g.tables[0].phase === "Order");
  g.started = true;
  g.interact("Coffee");
  g.interact(0);
  g.interact(0);
  g.tables[0].party.patience = 0.001;
  g.update(0.1);
  assert.equal(g.lost, 1);
  assert.equal(g.hands.length, 0);
  assert.equal(g.tips, 0);
  g.arrive();
  assert.equal(g.tables[0].party.comboCoffee, undefined);
});
