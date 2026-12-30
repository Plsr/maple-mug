import test from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import { Game } from "../src/game.ts";
import { visitVenue } from "../src/career.ts";
import { playtest } from "../src/playtest.ts";
import { paidReview, recordReviews, reputation } from "../src/reviews.ts";

test("service, patience and restoration each affect stars", () => {
  const c = fresh().career;
  const rate = (stats = {}, courses = 1) =>
    paidReview(
      { id: 0, size: 1, fast: false, patience: 100, ...stats },
      c,
      courses,
    );
  assert.equal(rate().stars, 5);
  assert.equal(rate({ blocked: 4 }).stars, 4);
  assert.equal(rate({ wait: 24 }).stars, 4);
  assert.equal(rate({ lowest: 20 }).stars, 4);
  assert.equal(rate({ wait: 20 }, 2).stars, rate({ wait: 10 }).stars);
  assert.equal(rate({ personality: "influencer" }).reason, "worn");
  Object.assign(c, {
    floor: true,
    roof: true,
    rugs: true,
    windows: true,
    finishes: ["floor", "roof", "rugs", "windows"],
  });
  assert.equal(rate({ wait: 10 }).stars, 5);
  assert.equal(rate({ personality: "influencer" }).reason, "photo");
});
test("comments reflect the guest and the service they received", () => {
  const c = fresh(1).career;
  for (const [personality, stats, reason] of [
    ["regular", {}, "regular"],
    ["regular", { tipCap: 70 }, "coffee"],
    ["critic", { lowest: 59 }, "lapse"],
    ["family", { hadDrink: true }, "drink"],
    ["birthday", {}, "birthday"],
    ["business", { blocked: 5 }, "dirty"],
    ["students", {}, "students"],
  ]) {
    assert.equal(
      paidReview(
        { id: 1, size: 2, fast: false, patience: 90, personality, ...stats },
        c,
        1,
        12,
      ).reason,
      reason,
    );
  }
});
test("full line and walkouts produce one review each", () => {
  const g = new Game(6, fresh(1).career);
  for (let i = 0; i < 4; i++) g.arrive();
  assert.equal(g.missed, 1);
  g.started = true;
  g.line[0].patience = 0.001;
  g.update(0.1);
  g.update(0.1);
  assert.deepEqual(
    g.reviews.map((r) => [r.reason, r.stars]),
    [
      ["full", 1],
      ["line", 1],
    ],
  );
});
test("dirty dishes only count when no fitting place is free", () => {
  for (const tables of [1, 2]) {
    const c = fresh(1).career;
    c.tables = tables;
    const g = new Game(0, c);
    g.started = true;
    const t = g.tables[0];
    t.party = { id: 99, patience: 100, size: 2, fast: false };
    g.set(t, "Clear");
    g.update(4.5);
    g.line[0].patience = 0.001;
    g.update(0.1);
    assert.equal(g.reviews[0].reason, tables === 1 ? "dirtyWalk" : "line");
  }
});
test("payment, forecast and reload leave one review per party", () => {
  const s = decode(encode(playtest("reviews")));
  const g = s.game;
  assert.equal(g.tables[0].party.wait, 3);
  g.started = true;
  g.interact(0);
  g.forecast();
  assert.equal(g.reviews.length, 3);
  g.update(g.tables[0].duration);
  assert.equal(g.reviews.length, 4);
  recordReviews(s.career, g);
  assert.equal(s.career.journal.length, 0);
  g.interact(0);
  g.update(g.tables[0].duration);
  g.interact("Sink");
  g.update(0.1);
  assert.ok(g.done);
  recordReviews(s.career, g);
  recordReviews(s.career, g);
  assert.equal(s.career.journal.length, 1);
  assert.equal(reputation(decode(encode(s)).career.journal), "3.3");
});
test("losses count, ratings stay local, and the sixth shift replaces the oldest", () => {
  const s = fresh(3);
  const c = s.career;
  assert.equal(reputation(c.journal), undefined);
  for (let i = 0; i < 6; i++) {
    const g = new Game(0, c);
    g.done = true;
    g.reviews = [{ id: 0, stars: i ? 4 : 1, reason: i ? "happy" : "line" }];
    recordReviews(c, g);
    if (i === 1) assert.equal(reputation(c.journal), "2.5");
  }
  assert.equal(c.journal.length, 5);
  visitVenue(c, 0);
  assert.equal(reputation(c.journal), undefined);
  const restored = decode(encode({ ...s, shopping: true })).career;
  visitVenue(restored, 3);
  assert.equal(reputation(restored.journal), "4.0");
});
test("v12 saves start unrated and invalid reviews are rejected", () => {
  const raw = JSON.parse(encode(fresh()));
  raw.version = 12;
  delete raw.career.journal;
  delete raw.run.reviews;
  const s = decode(JSON.stringify(raw));
  assert.deepEqual(s.career.journal, []);
  assert.deepEqual(s.game.reviews, []);
  raw.run.reviews = [{ id: 1, stars: 6, reason: "happy" }];
  assert.throws(() => decode(JSON.stringify(raw)));
});
