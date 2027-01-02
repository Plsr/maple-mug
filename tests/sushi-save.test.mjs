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
  if (old.run) delete old.run.belt;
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

function onBelt() {
  const s = fresh(sakuraSushi);
  const g = s.game;
  g.update(5);
  g.started = true;
  g.interact(0);
  g.interact("Kitchen");
  g.update(g.tables[0].time);
  g.sendBelt();
  g.update(0.1 * g.pace);
  assert.equal(g.belt.length, 1);
  return s;
}

test("a plate in transit resumes at the same position and serves its guest exactly once", () => {
  const s = onBelt();
  const g = decode(encode(s)).game;
  assert.deepEqual(g.belt, s.game.belt);
  assert.deepEqual(g.readyMeals, []);
  for (let i = 0; i < 200 && g.onBelt(0); i++) {
    g.update(0.05);
    s.game.update(0.05);
  }
  assert.equal(g.tables[0].phase, "Eating");
  assert.deepEqual(g.tables, s.game.tables);
  assert.equal(g.score, s.game.score);
  assert.deepEqual(g.belt, []);
  assert.deepEqual(g.readyMeals, []);
});

test("incompatible belt reservations never load as deliverable plates", () => {
  const s = onBelt();
  for (const corrupt of [
    (r) => r.belt.push(r.belt[0]),
    (r) => r.ready.push(0),
    (r) => r.hands.push({ type: "Meal", dish: r.belt[0].dish, table: 0 }),
    (r) => r.belt[0].party++,
    (r) => (r.belt[0].elapsed = s.game.beltSeconds),
    (r) => (r.belt[0].dish = r.tables[0].dish = "Miso"),
    (r) => (r.belt[0].table = 4),
    (r) => (r.belt = []),
  ]) {
    const data = JSON.parse(encode(s));
    corrupt(data.run);
    assert.throws(() => decode(JSON.stringify(data)));
  }
  const diner = JSON.parse(encode(fresh()));
  diner.run.belt = s.game.belt;
  assert.throws(() => decode(JSON.stringify(diner)), /Incompatible shift/);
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
