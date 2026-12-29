import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buyVenue,
  canBuyVenue,
  canStartShift,
  completeShift,
  earnings,
  furnish,
  newCareer,
  nextLevel,
  offers,
  repairBonus,
  repairCount,
  requiredRepairs,
  purchase,
  stars,
  venueProgress,
  venues,
  visitVenue,
} from "../src/career.ts";
import { fresh, encode, decode } from "../src/save.ts";
import { beginTour, finishLeg, tourUnlocked } from "../src/tour.ts";
import { Game, menu } from "../src/game.ts";

test("new saves open at the counter and unlock a second stool after the first shift", () => {
  const s = fresh();
  const c = s.career;
  assert.equal(c.venue, 0);
  assert.equal(s.game.tables[0].capacity, 1);
  assert.equal(s.game.tables[0].phase, "Walking");
  assert.equal(venueProgress(c, 1), undefined);
  completeShift(c, 0, 0);
  assert.equal(canStartShift(c, 1), false);
  assert.ok(purchase(c, "tables"));
  assert.equal(c.coins, 0);
  assert.ok(canStartShift(c, 1));
  assert.equal(decode(encode(s)).game.tables[0].phase, "Walking");
  c.coins = 500;
  assert.equal(purchase(c, "tables"), false);
  assert.equal(purchase(c, "coffee"), false);
  assert.equal(furnish(c, "Bar"), false);
});

test("venue purchases need a finished predecessor and the full price, even from another shop", () => {
  const c = newCareer(0);
  c.coins = 500;
  assert.equal(visitVenue(c, 1), false);
  assert.equal(buyVenue(c, 1), false);
  assert.equal(c.coins, 500);
  c.completed = 10;
  assert.equal(buyVenue(c, 2), false);
  c.coins = 109;
  assert.equal(buyVenue(c, 1), false);
  c.coins++;
  assert.ok(buyVenue(c, 1));
  assert.equal(c.coins, 0);
  assert.equal(c.venue, 1);
  c.completed = 10;
  c.coins = 210;
  assert.ok(visitVenue(c, 0));
  assert.equal(buyVenue(c, 1), false);
  assert.ok(buyVenue(c, 2));
  assert.equal(c.coins, 0);
  assert.equal(c.venue, 2);
  assert.equal(c.completed, 0);
  assert.equal(c.tables, 2);
});

test("guaranteed wages and replays cover all tables and venues, even with no tips", () => {
  const c = newCareer(0);
  for (const [index, venue] of venues.entries()) {
    assert.equal(c.venue, index);
    for (const [level, shift] of venue.shifts.entries()) {
      for (const id of ["tables", "rugs", "roof", "windows", "floor"]) {
        if (canStartShift(c, level)) break;
        if (id === "tables" ? c.tables >= shift.tables : c[id]) continue;
        for (let i = 0; i < 5 && !purchase(c, id); i++) completeShift(c, 0, 0);
      }
      assert.ok(canStartShift(c, level));
      assert.equal(c.tables, shift.tables);
      assert.equal(
        completeShift(c, level, 0, shift.goal),
        venue.wage + repairBonus * repairCount(c),
      );
    }
    assert.equal(c.completed, venue.shifts.length);
    assert.equal(nextLevel(c), c.completed - 1);
    // Simulate spending everything on optional improvements before moving on.
    c.coins = 0;
    if (index === venues.length - 1) break;
    const runs = Math.ceil(
      venues[index + 1].price / (venue.wage + repairBonus * repairCount(c)),
    );
    for (let i = 0; i < runs; i++) {
      assert.equal(canBuyVenue(c, index + 1), false);
      assert.ok(canStartShift(c, 0));
      completeShift(c, 0, 0);
    }
    assert.ok(buyVenue(c, index + 1));
  }
});

test("visits and shop reloads preserve local projects and share only money and tour best", () => {
  const s = fresh(3);
  const c = s.career;
  c.coins = 2000;
  c.tourBest = 4700;
  const projects = new Set();
  for (const [i, id] of ["roof", "windows", "floor", "rugs"].entries()) {
    assert.ok(visitVenue(c, i));
    completeShift(c, 0, 50, 900 + i);
    projects.add(offers(c).find((o) => o.id === "floor").name);
    assert.ok(purchase(c, id));
    assert.ok(furnish(c, "Fern", i));
    if (i === 2) assert.ok(furnish(c, "Bar"));
  }
  assert.equal(projects.size, 4);
  s.shopping = true;
  const restored = decode(encode(s));
  assert.ok(restored.shopping);
  assert.equal(restored.receipt, null);
  assert.equal(restored.game.started, false);
  assert.equal(restored.game.level, 1);
  for (const [i, id] of ["roof", "windows", "floor", "rugs"].entries()) {
    const active = restored.career;
    assert.ok(visitVenue(active, i));
    assert.equal(active.tourBest, 4700);
    assert.equal(active.coins, c.coins);
    assert.equal(active.scores[0], 900 + i);
    assert.equal(active.layout[i], "Fern");
    assert.equal(active.layout.filter(Boolean).length, 1);
    assert.equal(active.bar, i === 2);
    for (const flag of ["roof", "windows", "floor", "rugs"])
      assert.equal(active[flag], flag === id);
  }
});

test("best scores never decrease, and integer star thresholds apply to every shift", () => {
  let total = 0;
  for (const [i, venue] of venues.entries()) {
    const c = newCareer(i);
    for (const [level, { goal }] of venue.shifts.entries()) {
      const two = Math.ceil((goal * 11) / 10);
      const three = Math.ceil((goal * 5) / 4);
      assert.equal(stars(goal - 1, goal), 0);
      assert.equal(stars(goal, goal), 1);
      assert.equal(stars(two - 1, goal), 1);
      assert.equal(stars(two, goal), 2);
      assert.equal(stars(three - 1, goal), 2);
      completeShift(c, level, 0, three);
      completeShift(c, level, 0, goal);
      assert.equal(c.scores[level], three);
      total += stars(c.scores[level], goal);
    }
  }
  assert.equal(total, 120);
});

test("v7 café saves keep runs, equipment, settings, and completed stars without paying twice", () => {
  const s = fresh(1);
  Object.assign(s.career, { completed: 6, tables: 4, coins: 27, stove: true });
  s.game = new Game(6, s.career);
  s.game.select(0);
  s.game.send(1);
  s.game.update(0.25);
  s.muted = true;
  const old = JSON.parse(encode(s));
  old.version = 7;
  for (const key of ["venue", "scores", "others", "tourBest"])
    delete old.career[key];
  delete old.tour;
  delete old.shopping;
  const restored = decode(JSON.stringify(old));
  assert.equal(restored.career.venue, 1);
  assert.equal(restored.game.level, 6);
  assert.equal(restored.game.elapsed, 0.25);
  assert.equal(restored.game.tables[1].party.id, 0);
  assert.equal(restored.game.equipment.stove, true);
  assert.ok(restored.muted);
  assert.deepEqual(
    restored.career.scores,
    venues[1].shifts.map((shift, i) => (i < 6 ? shift.goal : 0)),
  );
  old.run = null;
  old.receipt = {
    level: 2,
    earned: earnings(190),
    tips: 190,
    score: 777,
    served: 5,
    cups: 0,
  };
  const shop = decode(encode(decode(JSON.stringify(old))));
  assert.equal(shop.receipt.score, 777);
  assert.equal(shop.career.scores[2], 777);
  assert.equal(shop.career.coins, 27);
  assert.ok(visitVenue(shop.career, 0));
  assert.equal(shop.career.completed, 0);
  assert.equal(shop.career.stove, false);
  assert.ok(visitVenue(shop.career, 1));
  assert.equal(shop.career.completed, 6);
});

test("a saved tour resumes its current course, score, and venue", () => {
  const s = fresh(3);
  for (const [i, venue] of venues.entries()) {
    visitVenue(s.career, i);
    s.career.completed = venue.shifts.length;
    s.career.tables = venue.shifts.at(-1).tables;
  }
  s.game = new Game(9, s.career);
  s.game.select(0);
  s.game.send(1);
  const t = s.game.tables[1];
  t.course = 3;
  s.game.set(t, "Order");
  s.tour = { leg: 3, score: 3621 };
  const loaded = decode(encode(s));
  assert.deepEqual(loaded.tour, s.tour);
  assert.equal(loaded.game.tables[1].course, 3);
  assert.equal(loaded.game.shift, venues[3].shifts[9]);
  s.tour.leg = 0;
  assert.throws(() => decode(encode(s)), /Invalid tour/);
});

test("every course offers distinct dishes for a full room and survives a reload", () => {
  for (const [venue, v] of venues.entries()) {
    for (const [level, shift] of v.shifts.entries()) {
      const s = fresh(venue);
      s.career.tables = v.shifts.at(-1).tables;
      s.career.completed = level;
      const game = (s.game = new Game(level, s.career));
      for (let course = 1; course <= game.courses; course++) {
        const allowed = v.menus[game.courses - 1][course - 1];
        const tables = game.tables.slice(0, s.career.tables);
        for (const table of tables) {
          table.party = {
            id: game.tables.indexOf(table),
            size: 1,
            fast: false,
            patience: 100,
          };
          table.course = course;
          game.set(table, "Order");
          assert.ok(
            menu.includes(table.dish) && allowed.includes(table.dish),
            shift.name,
          );
        }
        assert.equal(new Set(tables.map((t) => t.dish)).size, tables.length);
        assert.deepEqual(
          decode(encode(s)).game.tables.map((t) => t.dish),
          game.tables.map((t) => t.dish),
        );
      }
    }
  }
});

test("Grand Tour requires every win, keeps the high score and never duplicates wages", () => {
  const c = newCareer(3);
  assert.equal(beginTour(c), null);
  for (const [i, v] of venues.entries()) {
    visitVenue(c, i);
    v.shifts.forEach((_, level) => completeShift(c, level, 0));
  }
  assert.ok(tourUnlocked(c));
  const balance = c.coins;
  let record = 0;
  for (const bonus of [200, 0]) {
    let tour = beginTour(c);
    assert.throws(() => finishLeg(c, tour, 0));
    let total = 0;
    for (const [i, v] of venues.entries()) {
      assert.equal(c.venue, i);
      const score = v.shifts.at(-1).goal + bonus;
      total += score;
      tour = finishLeg(c, tour, score);
    }
    assert.equal(tour, null);
    record = Math.max(record, total);
    assert.equal(c.tourBest, record);
    assert.equal(c.coins, balance);
  }
});

test("repair milestones pay back locally and always leave a replay available", () => {
  for (const [venue, v] of venues.entries()) {
    const c = newCareer(venue);
    c.tables = v.shifts.at(-1).tables;
    c.coins = 1000;
    for (const [i, level] of [4, 6, 8, 9].entries()) {
      c.completed = level;
      assert.equal(requiredRepairs(level), i + 1);
      assert.equal(canStartShift(c, level), false);
      assert.equal(canStartShift(c, level - 1), true);
      assert.ok(purchase(c, ["floor", "rugs", "windows", "roof"][i]));
      assert.ok(canStartShift(c, level));
      assert.equal(completeShift(c, level - 1, 20), v.wage + 2 + 6 * (i + 1));
    }
    if (venue) {
      visitVenue(c, 0);
      assert.equal(completeShift(c, 0, 0), venues[0].wage);
    }
  }
});

test("saving coins cannot finish the room early and replaying never grants an extra repair", () => {
  for (const [venue, v] of venues.entries()) {
    const c = newCareer(venue);
    c.coins = 5000;
    c.tables = v.shifts.at(-1).tables;
    const choices = ["floor", "rugs", "windows", "roof"];
    for (const level of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      assert.equal(c.completed, level);
      const project = choices[repairCount(c)];
      const unlocked = [1, 5, 7, 9].includes(level);
      assert.equal(purchase(c, project), unlocked);
      assert.equal(repairCount(c), [0, 1, 1, 1, 1, 2, 2, 3, 3, 4][level]);
      assert.equal(canStartShift(c, level), true);
      assert.equal(purchase(c, "decor"), level === 8);
      if (level && repairCount(c) < 4) {
        completeShift(c, 0, 500);
        const before = c.coins;
        assert.equal(purchase(c, choices[repairCount(c)]), false);
        assert.equal(c.coins, before);
      }
      completeShift(c, level, 0);
    }
  }
});

test("rooms from earlier saves keep every early purchase and the corresponding wages", () => {
  const session = fresh(0);
  Object.assign(session.career, {
    completed: 4,
    tables: 3,
    decor: true,
    roof: true,
    windows: true,
    rugs: true,
    coins: 900,
  });
  session.shopping = true;
  const c = decode(encode(session)).career;
  assert.equal(repairCount(c), 3);
  assert.equal(c.decor, true);
  assert.equal(purchase(c, "floor"), false);
  assert.equal(canStartShift(c, 4), true);
  assert.equal(completeShift(c, 4, 0), venues[0].wage + 18);
  c.completed = 9;
  assert.ok(purchase(c, "floor"));
});
