import { Departures } from "../src/departures.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  shifts,
  venues,
  mainRoute,
  sunnySide,
  tacoTruck,
  littleItaly,
  newCareer,
  completeShift,
  purchase,
  canStartShift,
  buyVenue,
  canBuyVenue,
} from "../src/career.ts";
import { Game } from "../src/game.ts";
function tick(g, seconds) {
  for (let i = 0; i < Math.round(seconds * 40); i++) g.update(0.025);
}
function seat(g, index, line = 0) {
  g.select(line);
  g.send(index);
}
test("assignments respect capacity, no sharing, and do not redirect the server", () => {
  const g = new Game(6);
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
test("only successful dining table assignments restore patience, up to 100", () => {
  const g = new Game(7);
  const party = g.line[0];
  const cues = [];
  g.feedback = (...args) => cues.push(args);
  party.patience = 90;
  seat(g, 0); // Three guests cannot fit at a two-seat table.
  assert.equal(party.patience, 90);
  assert.deepEqual(cues, []);
  g.send(1);
  assert.equal(party.patience, 100);
  const { x, y } = g.tables[1];
  assert.deepEqual(cues, [["+10 Patience", x, y, "patience"]]);
});
test("seating at full patience shows no gain", () => {
  const g = new Game();
  g.feedback = () => assert.fail("unexpected feedback");
  seat(g, 0);
  assert.equal(g.tables[0].party.patience, 100);
});
test("a long-waiting party gets one boost from either the queue or the bar", () => {
  for (const fromBar of [false, true]) {
    const g = new Game(7);
    g.equipment.bar = true;
    g.arrive();
    const party = g.line[1];
    const cues = [];
    g.feedback = (...args) => cues.push(args);
    party.patience = 1;
    g.select(1);
    if (fromBar) {
      g.seatAtBar();
      assert.equal(party.patience, 1);
      g.selectBar();
    }
    g.send(0);
    assert.equal(party.patience, 16);
    const table = g.tables[0];
    g.update(table.time);
    g.update(table.time);
    assert.equal(table.phase, "Order");
    assert.equal(party.patience, 16);
    assert.deepEqual(cues, [["+15 Patience", table.x, table.y, "patience"]]);
    tick(g, 0.75);
    g.send(0);
    tick(g, 1);
    assert.equal(table.phase, "Ticket");
    assert.ok(party.patience < 16);
  }
});
test("two orders and a kitchen visit run in tap order and preserve the chain", () => {
  const g = new Game(6);
  g.arrive();
  seat(g, 0);
  seat(g, 1);
  tick(g, 6);
  g.send(0);
  g.send(1);
  g.send("Kitchen");
  assert.deepEqual(
    g.stops.map((s) => s.dest),
    [0, 1, "Kitchen"],
  );
  assert.equal(g.target, 0);
  assert.equal(g.hands.length, 0);
  tick(g, 0.35);
  assert.equal(g.tables[0].phase, "Ticket");
  assert.equal(g.target, 1);
  tick(g, 1);
  assert.equal(g.score, 30);
  assert.equal(g.tables[0].phase, "Cooking");
  assert.equal(g.tables[1].phase, "Queued");
  assert.equal(g.stops.length, 0);
  assert.equal(g.cookingDish, g.tables[0].dish);
  tick(g, 4);
  assert.equal(g.cookingDish, g.tables[1].dish);
  tick(g, 6);
  assert.equal(g.cookingDish, undefined);
  g.send("Kitchen");
  tick(g, 1);
  assert.deepEqual(
    g.hands.map((h) => h.type),
    ["Meal", "Meal"],
  );
});
test("free selection, full entrance, and walkouts have distinct effects", () => {
  const g = new Game(6);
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
  const g = new Game(7, {
    tables: 4,
    coffee: true,
    decor: false,
    stove: false,
  });
  seat(g, 1);
  tick(g, 6);
  const p = g.tables[1].party;
  p.patience = 30;
  g.send("Coffee");
  tick(g, 2);
  g.send(1);
  tick(g, 2);
  assert.equal(g.cups, 1);
  assert.ok(p.patience > 45 && p.patience <= 68);
  g.send(1);
  tick(g, 1);
  assert.ok(g.has("Ticket"));
  p.patience = 0.1;
  tick(g, 1);
  assert.equal(g.free, 2);
});
function playShift(g, step) {
  for (let i = 0; i < 1200 && !g.done; i++) {
    if (g.takeaway && g.line.length) {
      const seat = g.tables.findIndex((_, i) => g.fits(i, g.line[0]));
      if (seat >= 0) {
        g.select(0);
        g.send(seat);
      }
    }
    for (let j = g.line.length - 1; !g.counter && j >= 0; j--) {
      const k = [0, 2, 1, 3].find(
        (k) =>
          g.open(k) &&
          !g.tables[k].party &&
          g.tables[k].capacity >= g.line[j].size,
      );
      if (k !== undefined) seat(g, k, j);
    }
    if (!g.stops.length && g.busyTable === -1) {
      const find = (phase) => g.tables.findIndex((t) => t.phase === phase);
      if (g.activeMeal) g.send(g.activeMeal.table);
      else if (g.nextOven) g.send(g.nextOven);
      else if (g.nextPrep) g.send(g.nextPrep);
      else if (find("Pay") >= 0) g.send(find("Pay"));
      else if (g.free && find("Clear") >= 0) g.send(find("Clear"));
      else if (g.free && find("Order") >= 0) g.send(find("Order"));
      else if (g.nextKitchen) g.send("Kitchen");
      else if (g.has("Dishes")) g.send("Sink");
    }
    tick(g, step);
    assert.ok(g.free >= 0);
  }
  assert.ok(g.done);
  assert.ok(
    g.score >= g.shift.goal,
    g.shift.name + ": " + g.score + " vs " + g.shift.goal,
  );
}

for (const level of shifts.keys())
  test("shift " + (level + 1) + " can be won through normal actions", () => {
    playShift(new Game(level), 0.25);
  });

for (const level of [6, 7])
  for (const tables of [2, 3])
    test(`shift ${level + 1} with ${tables} tables and no upgrades`, () => {
      playShift(new Game(level, { ...newCareer(1), tables }), 0.5);
    });

test("buying seating first and investing spare coins in repairs can finish all 40 shifts without replays", () => {
  const c = newCareer(0);
  for (const [index, venue] of mainRoute.entries()) {
    assert.equal(c.venue, index);
    for (const [level, shift] of venue.shifts.entries()) {
      if (c.tables < shift.tables) assert.ok(purchase(c, "tables"), shift.name);
      // Buy affordable projects early to collect the extra wages every shift.
      for (const id of ["rugs", "roof", "windows", "floor"]) {
        if (!c[id] && !purchase(c, id)) break;
      }
      assert.ok(canStartShift(c, level), venue.name + " / " + shift.name);
      if (level === 4)
        assert.equal(c.floor, false, venue.name + " finished too early");
      const g = new Game(level, c);
      playShift(g, 0.25);
      completeShift(c, level, g.tips, g.score);
    }
    if (index + 1 === mainRoute.length) break;
    assert.ok(canBuyVenue(c, index + 1), venue.name);
    assert.ok(buyVenue(c, index + 1));
  }
});

test("counter service waits for the first tap, then fills cleared spots in arrival order", () => {
  const g = new Game(0, newCareer(0));
  const t = g.tables[0];
  assert.equal(t.capacity, 1);
  assert.equal(t.phase, "Walking");
  tick(g, 2);
  assert.equal(t.phase, "Order");
  assert.equal(t.party.size, 1);
  tick(g, 60);
  assert.equal(g.elapsed, 0);
  g.send(0);
  g.send("Kitchen");
  tick(g, 4);
  assert.equal(t.phase, "Ready");
  g.arrive();
  assert.equal(g.line[0].id, 1);
  g.send("Kitchen");
  g.send(0);
  tick(g, 3);
  g.send(0);
  g.send(0);
  g.send("Sink");
  assert.equal(g.forecast().tables[0].party.id, 1);
  assert.equal(g.line.length, 1);
  tick(g, 5);
  assert.equal(g.served, 1);
  assert.equal(t.phase, "Order");
  assert.equal(t.party.id, 1);
  assert.equal(g.free, 2);
});

test("clearing between courses keeps guests, reserves tray space and pays only at the end", () => {
  const level = venues[3].shifts.findIndex((s) => s.courses === 3);
  const g = new Game(level, newCareer(3));
  const paid = [];
  g.onPayment = (t) => paid.push(t.party.id);
  seat(g, 1);
  const t = g.tables[1];
  const party = t.party;
  tick(g, 6);
  for (let course = 1; course <= 3; course++) {
    assert.equal(t.course ?? 1, course);
    const dish = t.dish;
    g.send(1);
    g.send("Kitchen");
    tick(g, 6);
    assert.equal(t.phase, "Ready");
    g.send("Kitchen");
    g.send(1);
    tick(g, 8);
    assert.deepEqual(paid, []);
    assert.equal(g.tips, 0);
    if (course === 3) break;
    assert.equal(t.phase, "Clear");
    party.patience = 45;
    g.send(1);
    const future = g.forecast();
    assert.equal(future.tables[1].phase, "Order");
    assert.equal(future.free, 1);
    assert.equal(future.tables[1].party.patience, 75);
    assert.equal(party.patience, 45);
    g.send("Sink");
    tick(g, 3);
    assert.equal(g.free, 2);
    assert.equal(t.party, party);
    assert.equal(t.phase, "Order");
    assert.notEqual(t.dish, dish);
    assert.equal(t.dish, future.tables[1].dish);
    assert.ok(party.patience > 45 && party.patience < 100);
  }
  assert.equal(t.phase, "Pay");
  g.send(1);
  g.send(1);
  g.send("Sink");
  tick(g, 5);
  assert.deepEqual(paid, [party.id]);
  assert.equal(g.served, 1);
  assert.ok(g.tips > 0);
  assert.equal(t.phase, "Empty");
  assert.equal(t.course, undefined);
});

test("two tables can order different courses on the same kitchen trip", () => {
  const g = new Game(0, newCareer(3));
  const [first, second] = g.tables;
  seat(g, 0);
  tick(g, 4);
  g.send(0);
  g.send("Kitchen");
  tick(g, 5);
  g.send("Kitchen");
  g.send(0);
  tick(g, 6);
  seat(g, 1);
  g.send(0);
  g.send("Sink");
  g.send(0);
  tick(g, 5);
  assert.equal(first.course, 2);
  assert.equal(first.phase, "Ticket");
  assert.equal(second.course ?? 1, 1);
  assert.equal(second.phase, "Order");
  assert.notEqual(first.dish, second.dish);
  g.send(1);
  g.send("Kitchen");
  tick(g, 10);
  g.send("Kitchen");
  g.send(0);
  g.send(1);
  tick(g, 8);
  assert.equal(first.phase, "Pay");
  assert.equal(second.phase, "Clear");
  assert.equal(g.served, 0);
});

test("late shifts ease waiting in line and at the bar, with lemonade still halving loss", () => {
  for (const [level, rate] of [
    [5, 4],
    [6, 2.52],
    [7, 2.64],
  ]) {
    const g = new Game(level);
    g.equipment.bar = true;
    g.select(0);
    g.seatAtBar();
    g.arrive();
    g.arrive();
    const regular = g.line[1];
    g.update(1);
    assert.ok(Math.abs(100 - regular.patience - rate) < 1e-8);
    assert.equal(g.atBar.patience, regular.patience);
    g.serveDrink();
    g.update(1);
    assert.ok(Math.abs(100 - g.atBar.patience - rate / 2) < 1e-8);
  }
});

test("paid guests keep walking during cleanup and after reseating", () => {
  const g = new Game(6);
  const exits = new Departures();
  g.onPayment = (t) => exits.leave(t);
  g.arrive();
  seat(g, 1, 1);
  g.set(g.tables[1], "Pay");
  g.interact(1);
  assert.equal(exits.walkers.length, 0);
  g.update(g.pace);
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
  const g = new Game(6);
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
  tick(g, 10);
  assert.deepEqual(g.readyMeals, [g.tables[0].dish, g.tables[1].dish]);
  assert.equal(g.canCollect, true);
  g.send("Kitchen");
  tick(g, 1);
  g.send(2);
  assert.match(g.notice, /Match the highlighted meal/);
  g.send(0);
  tick(g, 1);
  assert.equal(g.needsSpace(2), false);
  g.send(2);
  assert.equal(g.target, 2);
});

function twoOrders() {
  const g = new Game(6);
  g.arrive();
  seat(g, 0);
  seat(g, 1);
  tick(g, 6);
  // Submit the larger party first, in reverse table order.
  for (const i of [1, 0]) {
    g.send(i);
    tick(g, 1);
  }
  assert.notEqual(g.tables[1].dish, g.tables[0].dish);
  assert.deepEqual(
    g.hands.map((h) => h.dish),
    [g.tables[1].dish, g.tables[0].dish],
  );
  g.send("Kitchen");
  tick(g, 1);
  return g;
}

test("kitchen cooks and releases in ticket order even when both plates wait for pickup", () => {
  const g = twoOrders();
  const [second, first] = g.tables;
  assert.equal(first.phase, "Cooking");
  assert.equal(second.phase, "Queued");
  tick(g, 5);
  assert.deepEqual(g.readyMeals, [first.dish]);
  assert.equal(second.phase, "Cooking");
  tick(g, 4);
  g.send("Kitchen");
  tick(g, 1);
  assert.deepEqual(
    g.hands.map((h) => h.dish),
    [first.dish, second.dish],
  );
  assert.equal(g.activeMeal.dish, first.dish);
  const score = g.score;
  g.send(0);
  tick(g, 1);
  assert.match(g.notice, /Wrong dish/);
  assert.equal(g.score, score);
  assert.equal(g.hands.length, 2);
  assert.equal(second.phase, "Serve");
  g.selectMeal(g.hands[1]);
  g.send(0);
  tick(g, 1);
  assert.equal(second.phase, "Eating");
  assert.equal(g.activeMeal.dish, first.dish);
  g.send(1);
  tick(g, 1);
  assert.equal(first.phase, "Eating");
  assert.equal(g.hands.length, 0);
});

test("wrong delivery to a cooking table keeps the plate and the kitchen timer", () => {
  const g = twoOrders();
  tick(g, 5);
  g.send("Kitchen");
  tick(g, 0.2);
  assert.equal(g.action(0), g.action(1));
  assert.equal(g.action(0), "Serve");
  const meal = g.activeMeal;
  g.send(0);
  tick(g, 0.6);
  assert.match(g.notice, /Wrong dish/);
  assert.equal(g.activeMeal, meal);
  assert.equal(g.tables[0].phase, "Cooking");
  tick(g, 3);
  assert.deepEqual(g.readyMeals, [g.tables[0].dish]);
});

test("walkouts release queued, plated and carried orders", () => {
  const g = twoOrders();
  g.tables[0].party.patience = 0.01;
  tick(g, 6);
  assert.deepEqual(g.readyMeals, [g.tables[1].dish]);
  g.tables[1].party.patience = 0.01;
  tick(g, 1);
  assert.deepEqual(g.readyMeals, []);
  const other = twoOrders();
  tick(other, 10);
  other.interact("Kitchen");
  other.selectMeal(other.hands[1]);
  other.tables[0].party.patience = 0.01;
  tick(other, 1);
  assert.equal(other.hands.length, 1);
  assert.equal(other.activeMeal.dish, other.tables[1].dish);
});

test("one free slot takes only the earliest plate and leaves the next ready", () => {
  const g = twoOrders();
  tick(g, 10);
  g.hands.push({ type: "Dishes", table: 2 });
  g.interact("Kitchen");
  assert.equal(g.free, 0);
  assert.equal(g.activeMeal.dish, g.tables[1].dish);
  assert.deepEqual(g.readyMeals, [g.tables[0].dish]);
  g.interact(1);
  g.interact("Kitchen");
  assert.equal(g.activeMeal.dish, g.tables[0].dish);
  assert.equal(g.readyMeals.length, 0);
});

test("four simultaneous orders show four distinct dishes", () => {
  const g = new Game(6);
  for (let i = 0; i < 4; i++) {
    if (i > 0) g.arrive();
    seat(g, i);
  }
  tick(g, 6);
  assert.deepEqual(
    new Set(g.tables.map((t) => t.dish)),
    new Set(["Burger", "Cake", "Pizza", "Salad"]),
  );
});

test("pay, clear and wash wait for the clearing timer before heading to the sink", () => {
  const g = new Game();
  seat(g, 0);
  g.set(g.tables[0], "Pay");
  g.send(0);
  g.send(0);
  g.send("Sink");
  assert.deepEqual(
    g.stops.map((s) => s.action),
    ["Pay", "Clear", "Sink"],
  );
  assert.equal(g.served, 0);
  tick(g, 0.5);
  assert.equal(g.served, 0);
  assert.equal(g.tables[0].phase, "Paying");
  assert.equal(g.target, undefined);
  assert.equal(g.forecast().tables[0].phase, "Empty");
  tick(g, g.pace);
  assert.equal(g.served, 1);
  assert.equal(g.tables[0].phase, "Clearing");
  assert.equal(g.busyTable, 0);
  assert.equal(g.target, undefined);
  assert.equal(g.hands.length, 0);
  tick(g, 1.25);
  assert.equal(g.target, "Sink");
  assert.equal(g.has("Dishes"), true);
  tick(g, 2);
  assert.equal(g.hands.length, 0);
  assert.equal(g.stops.length, 0);
});

test("queued pickup and both deliveries preserve FIFO and the chosen dishes", () => {
  const g = twoOrders();
  tick(g, 10);
  g.send("Kitchen");
  g.send(1);
  g.send(0);
  assert.equal(g.hands.length, 0);
  assert.deepEqual(
    g.stops.slice(1).map((s) => s.dish),
    g.readyMeals,
  );
  tick(g, 0.15);
  g.selectMeal(g.hands[1]);
  tick(g, 1.2);
  assert.equal(g.tables[1].phase, "Eating");
  assert.equal(g.tables[0].phase, "Eating");
  assert.equal(g.hands.length, 0);
});

test("undo removes one stop at a time without committing its effects", () => {
  const g = new Game();
  seat(g, 0);
  seat(g, 1);
  tick(g, 6);
  g.send(0);
  g.send("Kitchen");
  g.undo();
  assert.equal(g.target, 0);
  g.undo();
  tick(g, 1);
  assert.equal(g.target, undefined);
  assert.equal(g.score, 0);
  assert.equal(g.tables[0].phase, "Order");
});

test("walkouts skip a queued table and leave valid kitchen work intact", () => {
  const g = new Game(6);
  g.arrive();
  seat(g, 0);
  seat(g, 1);
  tick(g, 6);
  g.send(0);
  g.send(1);
  g.send("Kitchen");
  g.tables[1].party.patience = 0.01;
  tick(g, 1);
  assert.equal(g.tables[1].phase, "Empty");
  assert.equal(g.tables[0].phase, "Cooking");
  assert.equal(g.stops.length, 0);
});

test("five-stop limit and future capacity prevent overbooking the tray", () => {
  const g = new Game(6);
  for (let i = 0; i < 4; i++) {
    if (i) g.arrive();
    seat(g, i);
  }
  tick(g, 6);
  g.send(1);
  g.send(0);
  g.send(2);
  assert.equal(g.stops.length, 2);
  assert.match(g.notice, /full/);
  g.send("Kitchen");
  g.send(2);
  g.send(3);
  g.send("Kitchen");
  assert.match(g.notice, /Queue full/);
  assert.equal(g.stops.length, 5);
  tick(g, 3);
  assert.deepEqual(
    g.hands.map((h) => h.table),
    [2, 3],
  );
});

test("the final diner rush uses all six stools and sends the server to the chosen guest", () => {
  const game = new Game(9, { ...newCareer(0), tables: 6 });
  tick(game, 2);
  game.send(0);
  game.send("Kitchen");
  tick(game, 24);
  assert.deepEqual(
    game.tables.map((t) => t.party?.id),
    [0, 1, 2, 3, 4, 5],
  );
  assert.equal(new Set(game.tables.map((t) => t.dish)).size, 6);
  game.send(5);
  tick(game, 1);
  assert.equal(game.tables[5].phase, "Ticket");
  assert.equal(game.server.x, game.tables[5].x);
  assert.ok(game.server.y < game.tables[5].y);
});

test("Sunny Side can finish all ten shifts with no coffee bonuses and funded repairs", () => {
  const c = newCareer(sunnySide);
  for (const [level, shift] of venues[sunnySide].shifts.entries()) {
    for (const id of ["tables", "rugs", "roof", "windows", "floor"]) {
      if (canStartShift(c, level)) break;
      if (id === "tables" ? c.tables >= shift.tables : c[id]) continue;
      for (let retry = 0; retry < 5 && !purchase(c, id); retry++)
        completeShift(c, level - 1, 0);
    }
    assert.ok(canStartShift(c, level));
    const game = new Game(level, c);
    playShift(game, 0.25);
    assert.equal(game.cups, 0);
    completeShift(c, level, game.tips, game.score);
  }
  assert.equal(c.completed, 10);
  assert.equal(c.tables, 6);
});
test("Taco Truck can finish all ten shifts with no upgrades and funded repairs", () => {
  const c = newCareer(tacoTruck);
  for (const [level, shift] of venues[tacoTruck].shifts.entries()) {
    for (const id of ["tables", "rugs", "roof", "windows", "floor"]) {
      if (canStartShift(c, level)) break;
      if (id === "tables" ? c.tables >= shift.tables : c[id]) continue;
      for (let retry = 0; retry < 5 && !purchase(c, id); retry++)
        completeShift(c, level - 1, 0);
    }
    assert.ok(canStartShift(c, level));
    const game = new Game(level, c);
    playShift(game, 0.25);
    assert.equal(game.cups, 0);
    completeShift(c, level, game.tips, game.score);
  }
  assert.equal(c.completed, 10);
  assert.equal(c.tables, 5);
});

for (const count of [1, 2])
  test(`Little Italy can fund all ten shifts with ${count === 1 ? "one oven" : "two ovens"}`, () => {
    const c = newCareer(littleItaly);
    if (count === 2) {
      // Spend savings before the first shift, leaving the same starting cash.
      c.coins = 100;
      assert.ok(purchase(c, "secondOven"));
      assert.equal(c.coins, 0);
    }
    for (const [level, shift] of venues[littleItaly].shifts.entries()) {
      if (c.tables < shift.tables) assert.ok(purchase(c, "tables"), shift.name);
      for (const id of ["rugs", "roof", "windows", "floor"]) {
        if (canStartShift(c, level)) break;
        if (!c[id]) assert.ok(purchase(c, id), shift.name);
      }
      assert.ok(canStartShift(c, level));
      const game = new Game(level, c);
      assert.equal(game.ovens.length, count);
      playShift(game, 0.25);
      completeShift(c, level, game.tips, game.score);
    }
    assert.equal(c.completed, 10);
    assert.equal(c.tables, 4);
  });
