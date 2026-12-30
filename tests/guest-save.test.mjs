import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import { visitVenue } from "../src/career.ts";
import { Game } from "../src/game.ts";

test("v9 keeps an impatient guest's pending payment without assigning a new personality", () => {
  const s = fresh(1);
  const old = JSON.parse(encode(s));
  old.version = 9;
  for (const venue of [old.career, ...old.career.others]) {
    if (venue) delete venue.loyalty;
  }
  const run = old.run;
  delete run.loyalty;
  run.started = true;
  run.arrivals = s.game.shift.sizes.length;
  run.line = [];
  run.served = run.arrivals - 1;
  Object.assign(run.tables[0], {
    phase: "Paying",
    party: { id: 2, size: 2, fast: true, patience: 80 },
    time: 0.1,
    duration: s.game.pace,
  });
  const loaded = decode(JSON.stringify(old));
  const game = loaded.game;
  assert.equal(loaded.career.loyalty, 0);
  assert.equal(loaded.career.others[0].loyalty, 0);
  assert.equal(game.loyalty, 0);
  assert.equal(game.tables[0].party.personality, undefined);
  assert.equal(game.tables[0].party.fast, true);
  game.update(0.1);
  assert.equal(game.tips, 48);
  assert.equal(game.tables[0].phase, "Clear");
  game.send(0);
  game.send("Sink");
  for (let i = 0; i < 200 && !game.done; i++) game.update(0.05);
  assert.equal(game.done, true);
  assert.equal(game.served, 3);
  assert.equal(JSON.parse(encode(loaded)).version, 11);
});

test("in-shift loyalty stays separate from settled progress in each venue", () => {
  const s = fresh(2);
  s.career.loyalty = 1;
  s.career.others[1].loyalty = 3;
  s.game.loyalty = 2;
  const loaded = decode(encode(s));
  assert.equal(loaded.game.loyalty, 2);
  assert.equal(loaded.career.loyalty, 1);
  loaded.shopping = true;
  assert.ok(visitVenue(loaded.career, 1));
  const shop = decode(encode(loaded));
  assert.equal(shop.game.loyalty, 3);
  assert.equal(shop.career.others[2].loyalty, 1);
});

test("bar, line and departing family keep guest identities when restored", () => {
  const s = fresh(1);
  s.career.bar = true;
  const g = s.game;
  Object.assign(g.line[0], { personality: "critic", lowest: 47 });
  g.select(0);
  g.seatAtBar();
  g.arrive();
  Object.assign(g.line[0], { personality: "regular" });
  g.select(0);
  s.departures.leave({
    ...g.tables[1],
    party: { id: 2, size: 4, personality: "family" },
  });
  const loaded = decode(encode(s));
  assert.equal(loaded.game.atBar.lowest, 47);
  assert.equal(loaded.game.atBar.personality, "critic");
  assert.equal(loaded.game.selected.personality, "regular");
  assert.equal(loaded.game.selected, loaded.game.line[0]);
  assert.deepEqual(
    loaded.departures.walkers.map((w) => [w.personality, w.member]),
    [0, 1, 2, 3].map((i) => ["family", i]),
  );
});

test("only birthdays can resume a fourth course in a three-course shift", () => {
  const s = fresh(3);
  Object.assign(s.career, { completed: 9, tables: 4 });
  const g = (s.game = new Game(9, s.career));
  Object.assign(g.line[0], { personality: "birthday" });
  g.select(0);
  g.send(1);
  const t = g.tables[1];
  t.course = 4;
  g.set(t, "Order");
  assert.equal(t.dish, "Party cake");
  g.send(1);
  const loaded = decode(encode(s));
  assert.equal(loaded.game.tables[1].course, 4);
  assert.equal(loaded.game.tables[1].dish, "Party cake");
  assert.equal(loaded.game.tables[1].party.personality, "birthday");
  assert.equal(loaded.game.stops[0].dest, 1);
  const resumed = loaded.game;
  resumed.send("Kitchen");
  for (let i = 0; i < 140; i++) resumed.update(0.05);
  assert.equal(resumed.tables[1].phase, "Ready");
  resumed.send("Kitchen");
  resumed.send(1);
  for (let i = 0; i < 180; i++) resumed.update(0.05);
  assert.equal(resumed.tables[1].phase, "Pay");
  assert.equal(resumed.served, 0);
  const bad = JSON.parse(encode(s));
  bad.run.tables[1].party.personality = "regular";
  assert.throws(() => decode(JSON.stringify(bad)), /Incompatible shift/);
  const counter = JSON.parse(encode(fresh()));
  counter.run.tables[0].party.personality = "birthday";
  counter.run.tables[0].course = 2;
  assert.throws(() => decode(JSON.stringify(counter)), /Incompatible shift/);
});

test("unknown personalities, invalid loyalty and patience minima fail validation", () => {
  const data = JSON.parse(encode(fresh(1)));
  data.run.line[0].personality = "unknown";
  assert.throws(() => decode(JSON.stringify(data)));
  data.run.line[0].personality = "regular";
  data.run.line[0].lowest = -1;
  assert.throws(() => decode(JSON.stringify(data)));
  data.run.line[0].lowest = 80;
  data.career.loyalty = 4;
  assert.throws(() => decode(JSON.stringify(data)));
});

test("the bonus breakdown survives reload, while v10 keeps tips without invented bonuses", () => {
  const s = fresh();
  s.game.tips = 88;
  s.game.bonuses = { regular: 5, business: 23, critic: 0 };
  const loaded = decode(encode(s));
  assert.deepEqual(loaded.game.bonuses, s.game.bonuses);
  assert.equal(loaded.game.bonusTotal, 28);
  const old = JSON.parse(encode(s));
  old.version = 10;
  delete old.run.bonuses;
  const previous = decode(JSON.stringify(old));
  assert.equal(previous.game.tips, 88);
  assert.equal(previous.game.bonusTotal, 0);
});
