import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../src/save.ts";
import { Game } from "../src/game.ts";
import { playtest } from "../src/playtest.ts";
import { personalities, guestFor } from "../src/guests.ts";

function service(personality, phase = "Pay", equipment = {}) {
  const c = Object.assign(fresh(1).career, { tables: 4 }, equipment);
  const g = new Game(6, c);
  const t = g.tables[0];
  g.started = true;
  g.line = [];
  t.party = {
    id: 0,
    size: 2,
    patience: 100,
    fast: personality === "business",
    personality,
  };
  g.set(t, phase);
  if (phase === "Serve") {
    t.dish = "Pizza";
    g.hands = [{ type: "Meal", dish: t.dish, table: 0 }];
  }
  return { g, t };
}
function pay({ g, t }) {
  g.interact(0);
  assert.equal(t.phase, "Paying");
  g.update(t.duration);
  return g.tips;
}
test("Full House starts frozen and introduces the eight guests in eight arrivals", () => {
  const { game: g } = playtest("guests");
  g.update(30);
  assert.equal(g.elapsed, 0);
  assert.equal(g.line.length, 4);
  const cast = [];
  for (let i = 0; i < 8; i++) {
    if (!g.line.length) g.arrive();
    cast.push(g.line.shift().personality);
  }
  assert.deepEqual(new Set(cast), new Set(personalities));
  for (let level = 0; level < 10; level++)
    for (let id = 0; id < 20; id++)
      assert.ok(
        !["students", "retired", "family", "birthday"].includes(
          guestFor(level, id, 1, true),
        ),
      );
});
test("business parties rush, retirees linger and families need extra cleanup", () => {
  function loss(kind, start = 100) {
    const { g, t } = service(kind);
    t.party.patience = start;
    g.decay(t.party, 1);
    return start - t.party.patience;
  }
  assert.ok(loss("business") > loss());
  assert.ok(loss("retired") < loss());
  assert.equal(loss("family"), loss());
  assert.ok(loss("family", 49) > loss(undefined, 49));
  const duration = (kind, phase) => {
    const { g, t } = service(kind, phase);
    g.interact(0);
    return t.duration;
  };
  assert.equal(duration("retired", "Serve"), 7);
  assert.equal(duration("influencer", "Serve"), 6.5);
  assert.equal(duration("family", "Clear"), 1.95);
  assert.equal(pay(service("business")), 60);
});
test("student payment combos and room upgrades reward different approaches", () => {
  assert.equal(pay(service("students")), 21);
  const combo = service("students");
  combo.g.last = "Pay";
  combo.g.chain = 1;
  assert.equal(pay(combo), 33);
  assert.equal(pay(service("influencer")), 30);
  assert.equal(
    pay(
      service("influencer", "Pay", {
        roof: true,
        decor: true,
        layout: ["Fern"],
      }),
    ),
    42,
  );
});
test("a critic remembers a long wait after recovering patience", () => {
  const slow = service("critic");
  slow.t.party.patience = 59;
  slow.g.decay(slow.t.party, 0);
  slow.t.party.patience = 100;
  assert.equal(pay(slow), 30);
  assert.equal(pay(service("critic")), 55);
});
test("regular loyalty changes once on payment and stays provisional during service", () => {
  const { g, t } = service("regular", "Pay", { loyalty: 2 });
  g.interact(0);
  assert.equal(g.forecast().loyalty, 3);
  assert.equal(g.loyalty, 2);
  g.update(t.duration);
  assert.equal(g.tips, 40);
  assert.equal(g.loyalty, 3);
  assert.equal(g.equipment.loyalty, 2);
  const bad = service("regular", "Pay", { loyalty: 2 });
  bad.t.party.lowest = 45;
  pay(bad);
  assert.equal(bad.g.loyalty, 1);
});
test("birthday dinner needs a cake ticket, kitchen pickup and service before one bill", () => {
  const { g, t } = service("birthday", "Serve");
  g.interact(0);
  g.update(t.duration);
  assert.equal(t.phase, "Clear");
  assert.equal(g.served, 0);
  g.interact(0);
  g.update(t.duration);
  assert.equal(t.phase, "Order");
  assert.equal(t.dish, "Party cake");
  g.interact("Sink");
  g.interact(0);
  g.interact("Kitchen");
  g.update(t.duration);
  g.interact("Kitchen");
  g.interact(0);
  assert.equal(t.phase, "Eating");
  g.update(t.duration);
  assert.equal(t.phase, "Pay");
  assert.equal(pay({ g, t }), 45);
  assert.equal(g.served, 1);
});

test("payments show only the guest bonus, even when room tips apply", () => {
  for (const [kind, bonus] of [
    ["regular", 0],
    ["business", 30],
    ["critic", 25],
    ["students", 0],
    ["influencer", 4],
    ["birthday", 15],
    ["retired", undefined],
    ["family", undefined],
  ]) {
    const { g, t } = service(kind, "Pay", { decor: true });
    const events = [];
    g.onPayment = (table, amount) =>
      events.push([table.party.personality, amount]);
    g.interact(0);
    g.forecast();
    assert.deepEqual(events, []);
    assert.deepEqual(g.bonuses, {});
    g.update(t.duration);
    assert.deepEqual(events, [[kind, bonus]]);
    assert.equal(g.bonuses[kind], bonus);
    assert.equal(g.bonusTotal, bonus ?? 0);
    assert.equal(g.tips, (kind === "students" ? 21 : 30) + 5 + (bonus ?? 0));
  }
});

test("a regular's payout uses the previous loyalty even when the next visit is worth less", () => {
  const { g, t } = service("regular", "Pay", { loyalty: 3 });
  t.party.lowest = 40;
  pay({ g, t });
  assert.equal(g.bonuses.regular, 15);
  assert.equal(g.loyalty, 2);
});
