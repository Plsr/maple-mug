import test from "node:test";
import assert from "node:assert/strict";
import { playtest } from "../src/playtest.ts";
import { encode, decode } from "../src/save.ts";

function tick(g, seconds) {
  for (let i = 0; i < seconds * 40; i++) g.update(0.025);
}

test("coffee restores patience during service without changing the course or timer", () => {
  for (const phase of [
    "Walking",
    "Reading",
    "Order",
    "Ticket",
    "Queued",
    "Cooking",
    "Ready",
    "Serve",
    "Eating",
    "Pay",
    "Clear",
  ]) {
    const { game: g } = playtest("coffee");
    const t = g.tables[0];
    if (phase === "Clear") t.party.personality = "birthday";
    g.set(t, phase, 4);
    const original = structuredClone(t);
    g.interact("Coffee");
    assert.equal(g.action(0), "Coffee", phase);
    g.interact(0);
    original.party.patience = 41;
    original.party.tipCap = 3;
    assert.deepEqual(t, original, phase);
    assert.equal(g.has("Coffee"), false);
  }
});
test("a queued cup survives reload and arrives while the party is still eating", () => {
  const s = playtest("coffee");
  s.game.send("Coffee");
  s.game.send(0);
  assert.equal(s.game.forecast().tables[0].party.patience, 41);
  assert.equal(s.game.tables[0].party.patience, 3);
  const g = decode(encode(s)).game;
  const cues = [];
  g.feedback = (...args) => cues.push(args);
  tick(g, 4);
  assert.deepEqual(cues, [
    ["+38 Patience", g.tables[0].x, g.tables[0].y, "patience"],
  ]);
  const t = g.tables[0];
  assert.equal(t.phase, "Eating");
  assert.equal(t.party.patience, 41);
  assert.equal(g.cups, 1);
  assert.ok(g.coffeeRemaining > 0);
  tick(g, 9);
  assert.equal(t.phase, "Pay");
  assert.ok(t.party.patience > 30);
});
test("coffee delivery still works if eating ends on the way", () => {
  const { game: g } = playtest("coffee");
  const t = g.tables[0];
  g.interact("Coffee");
  t.time = 0.1;
  g.send(0);
  tick(g, 1);
  assert.equal(t.phase, "Pay");
  assert.ok(t.party.patience > 30);
  assert.equal(g.has("Coffee"), false);
});
test("a meal and coffee can be delivered in either order without retargeting a queued stop", () => {
  for (const first of ["Coffee", "Serve"]) {
    const { game: g } = playtest("coffee");
    const t = g.tables[0];
    g.set(t, "Serve");
    const meal = { type: "Meal", table: 0, dish: t.dish };
    g.hands.push(meal);
    g.interact("Coffee");
    if (first === "Serve") g.selectMeal(meal);
    g.send(0);
    assert.equal(g.stops[0].action, first);
    if (first === "Serve") g.selectCoffee();
    else g.selectMeal(meal);
    g.send(0);
    assert.deepEqual(
      g.stops.map((s) => s.action),
      first === "Serve" ? ["Serve", "Coffee"] : ["Coffee", "Serve"],
    );
    tick(g, 1);
    assert.equal(t.phase, "Eating");
    assert.ok(t.party.patience > 30);
    assert.equal(g.hands.length, 0);
  }
});
test("a paid table still lets the server clear dishes while holding coffee", () => {
  const { game: g } = playtest("coffee");
  const t = g.tables[0];
  g.set(t, "Pay");
  g.interact(0);
  g.interact("Coffee");
  assert.equal(g.action(0), "");
  tick(g, 1.1);
  assert.equal(g.action(0), "Clear");
  g.interact(0);
  tick(g, 2);
  assert.ok(g.has("Coffee"));
  assert.ok(g.has("Dishes"));
});
