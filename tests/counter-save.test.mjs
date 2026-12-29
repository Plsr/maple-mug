import test from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import { Game } from "../src/game.ts";
import { venueProgress, venues } from "../src/career.ts";

function oldSession(venue) {
  const data = JSON.parse(encode(fresh(venue)));
  data.version = 8;
  data.career.coins = 73;
  data.career.tourBest = 5432;
  for (const [i, n] of [4, 8, 6, 6].entries()) {
    const local = venueProgress(data.career, i);
    if (!local) continue;
    local.completed = n;
    local.tables = i === 0 ? 2 : 4;
    local.floor = true;
    local.scores = Array(n).fill(1800);
  }
  return data;
}

test("v8 counter service returns to the shop with its money, repairs and won shifts", () => {
  const data = oldSession(0);
  data.run.tables.length = 4;
  data.run.tables[0].x = 174;
  data.run.tables[0].y = 137;
  data.run.tables[0].phase = "Order";
  data.run.tables[0].dish = "Burger";
  data.career.scores = [170, 300, 450, 500];
  const s = decode(JSON.stringify(data));
  assert.equal(s.shopping, true);
  assert.equal(s.career.coins, 73);
  assert.equal(s.career.completed, 4);
  assert.equal(s.career.tables, 2);
  assert.ok(s.career.floor);
  assert.equal(s.game.tables.length, 6);
  assert.equal(s.game.tables[0].x, 138);
  assert.equal(s.game.started, false);
  assert.deepEqual(
    s.career.scores,
    venues[0].shifts.map((shift, i) =>
      i < 4 ? Math.max(shift.goal, data.career.scores[i]) : 0,
    ),
  );
  assert.equal(decode(encode(s)).career.coins, 73);
});

test("v8 counter receipts survive the new targets without another payout", () => {
  const data = oldSession(0);
  data.run = null;
  data.shopping = true;
  data.receipt = {
    level: 3,
    earned: 47,
    score: 490,
    tips: 120,
    served: 6,
    cups: 0,
  };
  const migrated = decode(JSON.stringify(data));
  const loaded = decode(encode(migrated));
  assert.deepEqual(loaded.receipt, data.receipt);
  assert.equal(loaded.career.coins, 73);
  assert.equal(loaded.game.level, 4);
  assert.ok(loaded.shopping);
});

test("v8 retains all owned venues and resumes a former tour leg as ordinary service", () => {
  const data = oldSession(3);
  data.run.level = 5;
  data.run.started = true;
  data.run.elapsed = 1.5;
  data.tour = { leg: 3, score: 4000 };
  const s = decode(JSON.stringify(data));
  assert.equal(s.tour, null);
  assert.equal(s.career.tourBest, 5432);
  assert.equal(s.game.level, 5);
  assert.equal(s.game.elapsed, 1.5);
  for (const [i, n] of [4, 8, 6, 6].entries()) {
    const local = venueProgress(s.career, i);
    assert.ok(local.floor);
    assert.equal(local.completed, n);
    assert.deepEqual(
      local.scores,
      venues[i].shifts.map((_, j) => (j < n ? 1800 : 0)),
    );
  }
});

test("v9 restores a walking guest, then a six-place counter and a stop for stool six", () => {
  const s = fresh();
  s.career.completed = 9;
  s.career.tables = 6;
  s.game = new Game(9, s.career);
  s.game.update(0.25);
  const loaded = decode(encode(s));
  assert.equal(loaded.game.tables[0].phase, "Walking");
  assert.equal(loaded.game.tables[0].time, s.game.tables[0].time);
  const g = loaded.game;
  for (let i = 1; i < 6; i++) g.arrive();
  g.update(5);
  assert.equal(new Set(g.tables.map((t) => t.dish)).size, 6);
  g.send(5);
  const queued = decode(encode(loaded));
  assert.equal(queued.game.stops[0].dest, 5);
  assert.deepEqual(queued.game.tables, g.tables);
  assert.equal(queued.game.level, 9);
});

test("six-place saves cannot add seats or stops to the four-table café", () => {
  const data = JSON.parse(encode(fresh(1)));
  data.career.tables = 6;
  assert.throws(() => decode(JSON.stringify(data)), /Invalid venue progress/);
  data.career.tables = 4;
  data.run.stops = [{ dest: 5, party: 0, action: "Order" }];
  assert.throws(() => decode(JSON.stringify(data)), /Incompatible shift/);
});
