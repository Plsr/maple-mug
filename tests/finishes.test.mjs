import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import {
  buyProject,
  buyVenue,
  sunnySide,
  tacoTruck,
  littleItaly,
  sakuraSushi,
  roomProjects,
  previewRoom,
  repairCount,
  restorationIncome,
  completeShift,
  canStartShift,
  visitVenue,
  venues,
} from "../src/career.ts";

for (const [i, venue] of venues.entries())
  test(
    venue.name + " has two independent, price-based stages per repair",
    () => {
      const c = fresh(i).career;
      for (const id of ["floor", "windows", "rugs", "roof"]) {
        const next = () => roomProjects(c).find((p) => p.id === id);
        const basic = next();
        const preview = previewRoom(c, basic);
        assert.ok(preview[id]);
        assert.equal(c[id], false);
        c.coins = basic.cost;
        assert.ok(buyProject(c, basic));
        const upgrade = next();
        assert.ok(upgrade.finish);
        c.coins = upgrade.cost - 1;
        assert.equal(buyProject(c, upgrade), false);
        c.coins++;
        assert.equal(buyProject(c, basic), false);
        assert.ok(previewRoom(c, upgrade).finishes.includes(id));
        assert.ok(!c.finishes.includes(id));
        const count = repairCount(c);
        assert.ok(buyProject(c, upgrade));
        assert.equal(c.coins, 0);
        assert.equal(repairCount(c), count);
        assert.ok(next().owned);
        c.coins = 1000;
        assert.equal(buyProject(c, upgrade), false);
      }
      assert.equal(c.completed, 0);
      assert.equal(restorationIncome(c), 32);
      assert.equal(completeShift(c, 0, 0), venue.wage + 32);
    },
  );

test("v11 restores structural repairs and optional finishes stay at Penny's", () => {
  const s = fresh(1);
  s.shopping = true;
  Object.assign(s.career.others[0], {
    roof: true,
    windows: true,
    rugs: true,
    floor: true,
    completed: 9,
    tables: 6,
  });
  s.career.coins = 200;
  const old = JSON.parse(encode(s));
  old.version = 11;
  delete old.career.finishes;
  delete old.career.others[0].finishes;
  const loaded = decode(JSON.stringify(old));
  const c = loaded.career;
  assert.ok(visitVenue(c, 0));
  assert.ok(canStartShift(c, 9));
  assert.equal(restorationIncome(c), 24);
  assert.ok(buyProject(c, roomProjects(c)[2]));
  assert.ok(visitVenue(c, 1));
  assert.equal(restorationIncome(c), 0);
  assert.ok(roomProjects(c).every((p) => !p.finish));
  const reloaded = decode(encode(loaded)).career;
  assert.ok(visitVenue(reloaded, 0));
  assert.deepEqual(reloaded.finishes, ["floor"]);
  assert.equal(restorationIncome(reloaded), 26);
});
test("invalid saved finishes cannot grant extra income", () => {
  const raw = JSON.parse(encode(fresh()));
  raw.career.finishes = ["floor"];
  assert.throws(() => decode(JSON.stringify(raw)));
  raw.career.floor = true;
  raw.career.finishes.push("floor");
  assert.throws(() => decode(JSON.stringify(raw)));
});

test("the influencer rewards a finished floor in addition to the basic repair", () => {
  const { game: g, career: c } = fresh(0);
  c.coins = 165;
  for (let stage = 0; stage < 2; stage++)
    assert.ok(buyProject(c, roomProjects(c)[2]));
  const t = g.tables[0];
  t.party.personality = "influencer";
  g.started = true;
  g.set(t, "Pay");
  g.interact(0);
  g.update(t.duration);
  assert.equal(g.bonuses.influencer, 3);
});
test("room improvements persist separately in all restaurants", () => {
  const s = fresh(3);
  s.shopping = true;
  const c = s.career;
  c.coins = 4000;
  c.others[0].completed = 10;
  assert.ok(buyVenue(c, sunnySide));
  assert.ok(buyVenue(c, tacoTruck));
  c.others[1].completed = 10;
  assert.ok(buyVenue(c, littleItaly));
  assert.ok(buyVenue(c, sakuraSushi));
  let previous;
  for (const i of venues.keys()) {
    assert.ok(visitVenue(c, i));
    assert.ok(buyProject(c, roomProjects(c)[0]));
    if (previous) assert.equal(buyProject(c, previous), false);
    previous = roomProjects(c)[0];
    assert.ok(buyProject(c, previous));
    if (i > 0) {
      assert.ok(buyProject(c, roomProjects(c)[((i - 1) % 3) + 1]));
      assert.ok(buyProject(c, roomProjects(c)[((i - 1) % 3) + 1]));
    }
  }
  const restored = decode(encode(s)).career;
  for (const i of venues.keys()) {
    assert.ok(visitVenue(restored, i));
    assert.deepEqual(
      restored.finishes,
      i === 0
        ? ["roof"]
        : ["roof", roomProjects(restored)[((i - 1) % 3) + 1].id],
    );
  }
});
