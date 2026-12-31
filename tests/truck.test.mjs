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

function packed(stove = 2) {
  const s = fresh(tacoTruck),
    g = s.game;
  Object.assign(s.career, { tables: 3, stove, tray: 1 });
  g.arrive();
  g.update(3);
  g.started = true;
  for (let i = 0; i < 3; i++) g.interact(i);
  g.interact("Kitchen");
  g.update(1.3);
  return s;
}
test("a full shelf pauses the third order and walkouts release only the matching bag", () => {
  const s = packed();
  const g = decode(encode(s)).game;
  assert.deepEqual(g.readySpots, [0, 1]);
  assert.equal(g.tables[2].phase, "Queued");
  g.tables[0].party.patience = 0.01;
  g.update(0.1);
  assert.deepEqual(g.readySpots, [1]);
  assert.equal(g.tables[2].phase, "Cooking");
  g.update(1.3);
  g.interact("Kitchen");
  assert.deepEqual(
    g.hands.map((h) => h.table),
    [1, 2],
  );
  g.tables[1].party.patience = 0.01;
  g.update(0.1);
  assert.deepEqual(
    g.hands.map((h) => h.table),
    [2],
  );
  g.interact(2);
  assert.equal(g.tables[2].phase, "Pay");
});
test("the top stove has three shelf spaces and settlement needs no wash or clear", () => {
  const s = packed(3),
    g = s.game;
  assert.deepEqual(g.readySpots, [0, 1, 2]);
  g.interact("Kitchen");
  g.interact(2);
  assert.equal(g.hands.length, 3);
  g.interact(0);
  g.interact(0);
  assert.equal(g.tables[0].phase, "Paying");
  const resumed = decode(encode(s)).game;
  resumed.update(resumed.pace);
  assert.equal(resumed.tables[0].phase, "Empty");
  assert.equal(resumed.served, 1);
  assert.equal(resumed.has("Dishes"), false);
  assert.equal(resumed.reviews.length, 1);
});
test("v15 keeps Sunny Side, two Penny’s replays fund the truck independently", () => {
  const old = JSON.parse(encode(fresh(sunnySide)));
  old.version = 15;
  old.career.others.pop();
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
