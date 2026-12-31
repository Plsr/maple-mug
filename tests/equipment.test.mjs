import test from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import { gearOffers, upgrade, visitVenue } from "../src/career.ts";

function seated(equipment = {}) {
  const s = fresh(1);
  Object.assign(s.career, equipment);
  s.game.select(0);
  s.game.send(0);
  return s;
}

test("all tiers are priced, never shift gated, and capped at three", () => {
  for (let v = 0; v < 4; v++) {
    const c = fresh(v).career;
    assert.equal(gearOffers(c).length, v ? 6 : 5);
    for (const { id, prices } of gearOffers(c)) {
      for (const [tier, price] of prices.entries()) {
        const cost =
          v === 0 && !["shoes", "tray"].includes(id)
            ? Math.ceil(price / 2)
            : price;
        c.coins = cost - 1;
        assert.equal(upgrade(c, id), false);
        assert.equal(c.coins, cost - 1);
        c.coins++;
        assert.ok(upgrade(c, id));
        assert.equal(c.coins, 0);
        assert.equal(c[id], tier + 1);
      }
      c.coins = 999;
      assert.equal(upgrade(c, id), false);
      assert.equal(c.coins, 999);
    }
  }
});
test("only shoes and tray follow the player across venues and reloads", () => {
  const s = fresh(3);
  s.shopping = true;
  Object.assign(s.career, {
    shoes: 2,
    tray: 3,
    washer: 2,
    reader: 3,
    coffee: 3,
    stove: 1,
  });
  visitVenue(s.career, 0);
  const c = decode(encode(s)).career;
  assert.deepEqual(
    [c.shoes, c.tray, c.washer, c.reader, c.stove, c.coffee],
    [2, 3, 0, 0, 0, 0],
  );
  visitVenue(c, 3);
  assert.deepEqual(
    [c.shoes, c.tray, c.washer, c.reader, c.stove, c.coffee],
    [2, 3, 2, 3, 1, 3],
  );
});
test("v13 purchases retain half-second payments and faster cooking in active and inactive rooms", () => {
  const raw = JSON.parse(encode(fresh(2)));
  raw.version = 13;
  delete raw.career.tray;
  delete raw.career.shoes;
  for (const room of [raw.career, raw.career.others[1]]) {
    Object.assign(room, { reader: true, coffee: true, stove: true });
    delete room.washer;
  }
  const s = decode(JSON.stringify(raw));
  for (const c of [s.career, s.career.others[1]])
    assert.deepEqual([c.reader, c.stove, c.coffee, c.washer], [2, 1, 1, 0]);
  assert.equal(s.game.capacity, 2);
});
test("shoes change walking speed and readers change payment time at every tier", () => {
  for (let tier = 0; tier <= 3; tier++) {
    const { game: g } = seated({ reader: tier, shoes: tier });
    const t = g.tables[0];
    g.set(t, "Pay");
    const { x, y } = g.server;
    g.send(0);
    g.update(0.01);
    assert.ok(
      Math.abs(
        Math.hypot(g.server.x - x, g.server.y - y) - 1.85 * (1 + tier * 0.1),
      ) < 1e-8,
    );
    while (g.target !== undefined) g.update(0.025);
    assert.equal(t.duration, g.pace * (1 - tier * 0.25));
  }
});
test("parallel cooking finishes short dishes first and starts queued dishes without resetting others", () => {
  const s = seated({ tables: 4, stove: 2, tray: 2 });
  const g = s.game;
  for (const [i, t] of g.tables.entries()) {
    t.party = { size: i === 0 ? 2 : 1, patience: 100, id: i, fast: false };
    g.set(t, "Order");
    g.interact(i);
  }
  g.interact("Kitchen");
  assert.deepEqual(
    g.tables.map((t) => t.phase),
    ["Cooking", "Cooking", "Queued", "Queued"],
  );
  const restored = decode(encode(s)).game;
  restored.update(2.2);
  assert.deepEqual(
    restored.tables.map((t) => t.phase),
    ["Cooking", "Ready", "Cooking", "Queued"],
  );
  assert.ok(restored.tables[0].time < 0.6);
  restored.update(0.6);
  assert.equal(restored.tables[3].phase, "Cooking");
  assert.equal(restored.readyMeals.length, 2);
});
test("five-slot tray survives reload, rejects overflow and keeps the selected meal", () => {
  const s = fresh(0);
  const g = s.game;
  Object.assign(s.career, { tables: 6, tray: 3, stove: 3 });
  for (let i = 0; i < 5; i++) {
    const t = g.tables[i];
    t.party = { id: i, patience: 100, size: 1, fast: false };
    g.set(t, "Order");
    g.interact(i);
  }
  g.interact("Kitchen");
  assert.equal(g.tables.filter((t) => t.phase === "Cooking").length, 3);
  g.started = true;
  g.update(1.3);
  g.update(1.3);
  g.interact("Kitchen");
  g.selectMeal(g.hands[4]);
  const restored = decode(encode(s)).game;
  assert.equal(restored.free, 0);
  assert.equal(restored.activeMeal, restored.hands[4]);
  const raw = JSON.parse(encode(s));
  raw.career.tray = 2;
  assert.throws(() => decode(JSON.stringify(raw)));
  raw.career.tray = 4;
  assert.throws(() => decode(JSON.stringify(raw)));
});
test("coffee reserves brew sequentially and preserve a partial brew on reload", () => {
  const s = seated({ coffee: 3 });
  const g = s.game;
  assert.equal(g.readyCups, 2);
  g.interact("Coffee");
  g.drop("Coffee");
  g.update(5 * g.pace);
  assert.equal(g.readyCups, 1);
  const restored = decode(encode(s)).game;
  restored.interact("Coffee");
  assert.equal(restored.coffeeRemaining, 10);
  assert.equal(restored.readyCups, 0);
  restored.update(10 * g.pace);
  assert.equal(restored.readyCups, 1);
  restored.update(15 * g.pace);
  assert.equal(restored.readyCups, 2);
});
test("washing frees tray space and top-tier collection proceeds while walking", () => {
  for (const washer of [1, 2, 3]) {
    const { game: g } = seated({ washer });
    const t = g.tables[0];
    g.set(t, "Pay");
    g.interact(0);
    g.update(g.pace);
    if (washer !== 3) g.interact(0);
    assert.equal(t.duration, 0.75);
    assert.equal(g.busyTable, washer === 3 ? -1 : 0);
    g.update(0.75);
    assert.equal(t.phase, "Empty");
    assert.equal(g.has("Dishes"), washer === 1);
    assert.equal(g.served, 1);
  }
});
test("automatic collection continues a birthday meal before clearing the table", () => {
  const { game: g } = seated({ washer: 3 });
  const t = g.tables[0];
  t.party.personality = "birthday";
  g.set(t, "Eating", 1);
  g.update(1);
  g.update(0.75);
  assert.equal(t.phase, "Order");
  assert.equal(t.course, 2);
  assert.equal(g.served, 0);
  assert.equal(g.hands.length, 0);
});

test("upgrading coffee speeds brewing and lets two cups travel separately", () => {
  const s = seated({ coffee: 1, coins: 255, tray: 1 });
  const g = s.game;
  assert.equal(g.brewSeconds, 20);
  assert.ok(upgrade(s.career, "coffee"));
  assert.equal(g.brewSeconds, 15);
  assert.ok(upgrade(s.career, "coffee"));
  g.interact("Coffee");
  g.interact("Coffee");
  assert.equal(g.readyCups, 0);
  assert.equal(g.hands.length, 2);
  const resumed = decode(encode(s)).game;
  resumed.update(15 * resumed.pace);
  assert.equal(resumed.readyCups, 1);
  resumed.interact("Coffee");
  assert.equal(resumed.readyCups, 1);
  resumed.interact(0);
  assert.equal(resumed.hands.length, 1);
  assert.ok(resumed.has("Coffee"));
  resumed.interact(0);
  assert.equal(resumed.hands.length, 0);
});
