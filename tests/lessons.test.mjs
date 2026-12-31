import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, encode, decode } from "../src/save.ts";
import { firstOrder, shopStage, needsIntro, tools } from "../src/lessons.ts";
import { playtest } from "../src/playtest.ts";
import { purchase, canStartShift, upgrade } from "../src/career.ts";

test("tutorial follows the first order, including a queued stop, undo and reload", () => {
  const s = fresh(0, true);
  const g = s.game;
  const step = () => firstOrder(g, true, 0);
  assert.equal(step(), undefined);
  g.update(2);
  assert.equal(step(), 0);
  g.send(0);
  g.send("Kitchen");
  assert.equal(step(), undefined);
  g.undo();
  function advance() {
    for (let i = 0; i < 500 && step() === undefined; i++) g.update(0.025);
  }
  advance();
  assert.equal(step(), 1);
  const restored = decode(encode(s));
  assert.equal(firstOrder(restored.game, restored.guided, 0), 1);
  for (const [dest, next] of [
    ["Kitchen", 2],
    ["Kitchen", 3],
    [0, 4],
    [0, 5],
    [0, 6],
  ]) {
    g.send(dest);
    assert.equal(step(), undefined);
    advance();
    assert.equal(step(), next);
  }
  g.send("Sink");
  for (let i = 0; i < 500; i++) g.update(0.025);
  assert.equal(g.served, 1);
  assert.equal(g.tables[0].party.id, 1);
  assert.equal(step(), undefined);
});
test("a completed shift, disabled tips or a different venue bypasses coaching", () => {
  const s = fresh(0, true);
  s.game.update(2);
  assert.equal(firstOrder(s.game, true, 1), undefined);
  assert.equal(firstOrder(s.game, false, 0), undefined);
  assert.equal(firstOrder(fresh(1).game, true, 0), undefined);
  const raw = JSON.parse(encode(s));
  delete raw.guided;
  assert.equal(decode(JSON.stringify(raw)).guided, false);
  s.guided = false;
  assert.equal(decode(encode(s)).guided, false);
});
test("guided shop follows wins with an immediate override and leaves pricing alone", () => {
  for (let i = 0; i <= 6; i++) {
    const s = playtest("learn", new URLSearchParams({ after: String(i) }));
    const c = s.career;
    assert.equal(shopStage(c, true, false), i);
    assert.equal(shopStage(c, false, false), 6);
    assert.equal(shopStage(c, true, true), 6);
    assert.equal(decode(encode(s)).guided, true);
  }
  const { career: c } = playtest("learn", new URLSearchParams("after=1"));
  assert.equal(canStartShift(c, 1), false);
  assert.ok(purchase(c, "tables"));
  assert.equal(canStartShift(c, 1), true);
  c.coins = 100;
  assert.ok(upgrade(c, "shoes"));
  assert.equal(c.coins, 25);
  assert.equal(shopStage(fresh(1).career, true, false), 6);
});
test("section intros are optional, independent and remembered by each save", () => {
  const s = fresh(0, true);
  for (const section of tools) {
    assert.equal(needsIntro(section, false, s.seenSections), false);
    assert.equal(needsIntro(section, true, s.seenSections), true);
    s.seenSections.push(section);
    assert.equal(
      needsIntro(section, true, decode(encode(s)).seenSections),
      false,
    );
  }
  const raw = JSON.parse(encode(s));
  delete raw.seenSections;
  assert.deepEqual(decode(JSON.stringify(raw)).seenSections, []);
  assert.deepEqual(fresh(0, true).seenSections, []);
});
