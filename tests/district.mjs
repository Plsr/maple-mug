import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fresh, encode, saveKey } from "../src/save.ts";
import { Game } from "../src/game.ts";
import {
  venues,
  littleItaly,
  mainRoute,
  completeShift,
  visitVenue,
} from "../src/career.ts";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const errors = [];
const url = process.env.GAME_URL ?? "http://127.0.0.1:5173/";
const out = process.env.SHOTS ?? "/tmp";
const page = await browser.newPage({
  viewport: { width: 960, height: 540 },
  hasTouch: true,
});
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript((key) => {
  if (sessionStorage.seed) {
    localStorage.setItem(key, sessionStorage.seed);
    sessionStorage.removeItem("seed");
  }
  const draw = CanvasRenderingContext2D.prototype.fillText;
  window.drawn = new Map();
  CanvasRenderingContext2D.prototype.fillText = function (s, ...args) {
    window.drawn.set(s, performance.now());
    return draw.call(this, s, ...args);
  };
}, saveKey);
async function see(label) {
  await page.waitForFunction(
    (t) => performance.now() - window.drawn.get(t) < 350,
    label,
    { timeout: 45000 },
  );
}
const shot = (label) => page.screenshot({ path: out + "/" + label + ".png" });
async function load(s, label) {
  await page.evaluate((raw) => (sessionStorage.seed = raw), encode(s));
  await page.reload();
  await see(label);
}
const read = () =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey);
async function tap(x, y) {
  await page.evaluate(() => window.drawn.clear());
  await page.touchscreen.tap(x * 2, y * 2);
  await page.waitForTimeout(140);
}
function portfolio() {
  const s = fresh(3);
  for (const [i, v] of mainRoute.entries()) {
    visitVenue(s.career, i);
    s.career.tables = i === 0 ? 6 : 4;
    for (const [level, shift] of v.shifts.entries())
      completeShift(s.career, level, 0, Math.ceil(shift.goal * 1.12));
  }
  s.shopping = true;
  return s;
}
try {
  await page.goto(url);
  await see("Counter service");
  await shot("walking");
  await see("Take order");
  await shot("counter");
  await tap(400, 184);
  await see("Restaurant row");
  for (const venue of venues) await see(venue.name);
  await shot("town");
  for (const [x, description] of [
    [90, "Two to six stools. Pair coffee with breakfast."],
    [150, "One pickup window and two to five dine-in seats."],
    [210, "Drag groups to tables. Unlock coffee and the juice bar."],
    [270, "Bake pizzas and send other orders to the kitchen."],
    [330, "Send sushi by belt. Carry hot soup and booth orders."],
    [390, "Serve bigger groups, then clear between two courses."],
    [446, "Time up to three courses. Collect one payment per party."],
    [34, "Grow from one stool to six. Serve solo diners."],
  ]) {
    await tap(x, 140);
    await see(description);
  }
  await tap(270, 85);
  await see("Finish Maple & Mug to unlock");
  await shot("locked");
  await tap(430, 14);
  await see("Hall of fame");
  await shot("awards");
  await tap(33, 14);
  await see("Take order");
  await tap(138, 130);
  await see("To kitchen");
  await tap(264, 80);
  await see("At kitchen");
  await tap(264, 49);
  await see("ACTIVE");
  await tap(138, 135);
  await see("Take payment");
  await tap(138, 135);
  await see("Clear spot");
  await tap(138, 135);
  await see("Clearing");
  await tap(410, 49);
  await see("Served 1/3");
  const s = fresh();
  s.career.tables = 6;
  Object.assign(s.career, {
    roof: true,
    rugs: true,
    floor: true,
    windows: true,
  });
  for (let i = 0; i < 10; i++) completeShift(s.career, i, 0);
  s.career.coins = 109;
  s.shopping = true;
  await load(s, "Replay final");
  await tap(107, 217);
  await tap(210, 126);
  await see("Earn 1 more coin on replays");
  await tap(380, 225);
  await see("Replay final");
  await tap(280, 217);
  await see("Choose a shift");
  await shot("shift-list");
  await tap(100, 75);
  assert.equal((await read()).run.level, 0);
  s.career.coins = 120;
  await load(s, "Replay final");
  await tap(107, 217);
  await tap(210, 126);
  await tap(380, 225);
  await see("Buy & move in");
  await shot("buy");
  await tap(311, 181);
  await see("Café upgrades");
  const bought = await read();
  assert.equal(bought.career.venue, 1);
  assert.equal(bought.career.coins, 10);
  assert.equal(bought.career.tables, 1);
  assert.equal(bought.career.others[0].completed, 10);
  await page.reload();
  await see("Café upgrades");
  await shot("cafe-shop");
  await tap(110, 240);
  await tap(30, 106);
  await see("Visit Penny's");
  await tap(355, 227);
  await see("Replay final");
  assert.equal((await read()).career.tables, 6);
  const cafe = portfolio();
  visitVenue(cafe.career, 1);
  cafe.career.coins = venues[littleItaly].price;
  await load(cafe, "Café upgrades");
  await tap(107, 237);
  await see("Little Italy");
  await tap(270, 90);
  await see("Buy for 160 coins");
  await shot("little-italy-map");
  await tap(380, 225);
  await see("Buy Little Italy?");
  await tap(311, 181);
  await see("Pizza ovens");
  await shot("little-italy-shop");
  await page.reload();
  await see("Start shift 1");
  const pizzeria = (await read()).career;
  assert.equal(pizzeria.venue, littleItaly);
  assert.equal(pizzeria.coins, 0);
  assert.equal(pizzeria.tables, 2);
  await tap(107, 237);
  await tap(210, 90);
  await see("Visit Maple & Mug");
  await tap(380, 225);
  await see("Café upgrades");
  const end = portfolio();
  await load(end, "Replay final");
  await tap(107, 238);
  await see("Restaurant row");
  await shot("full-town");
  await tap(431, 14);
  await see("Start Grand Tour");
  await shot("tour-unlocked");
  await tap(235, 229);
  await see("Start service");
  await shot("leg");
  await page.reload();
  await see("Start service");
  await tap(280, 194);
  await see("Take order");
  assert.equal((await read()).tour.leg, 0);
  await tap(460, 15);
  await tap(304, 176);
  await see("Leave the Grand Tour?");
  await tap(169, 194);
  await see("Replay final");
  assert.equal((await read()).tour, null);
  // Check the last of six hit areas and the restoration screen using real saved states.
  const diner = fresh();
  Object.assign(diner.career, {
    tables: 6,
    completed: 9,
    coins: 80,
    scores: venues[0].shifts.map((shift, i) => (i < 9 ? shift.goal : 0)),
    roof: true,
    windows: true,
    rugs: true,
    floor: true,
    reader: true,
    decor: true,
    stove: true,
  });
  const rush = (diner.game = new Game(9, diner.career));
  for (let i = 1; i < 6; i++) rush.arrive();
  rush.started = true;
  rush.update(3.6);
  await load(diner, "Shift paused");
  await tap(295, 200);
  await see("Take order");
  await shot("full-counter");
  await tap(428, 180);
  await see("To kitchen");
  for (const table of rush.tables) {
    table.party = undefined;
    rush.set(table, "Empty");
  }
  Object.assign(rush, {
    arrivals: rush.shift.sizes.length,
    score: 1800,
    served: rush.shift.sizes.length,
    hands: [{ type: "Dishes", table: 0 }],
  });
  await load(diner, "Shift paused");
  await tap(295, 200);
  await tap(410, 65);
  await see("Penny's • Fully restored!");
  await shot("restored");
  await tap(414, 241);
  await see("Restaurant row");
  assert.equal((await read()).career.completed, 10);
  // Resume a saved final payment cleanup on each leg. No test hooks in the game.
  for (let leg = 0; leg < 4; leg++) {
    const t = portfolio();
    visitVenue(t.career, leg);
    t.shopping = false;
    t.tour = { leg, score: leg * 2000 };
    const g = (t.game = new Game(venues[leg].shifts.length - 1, t.career));
    Object.assign(g, {
      started: true,
      arrivals: g.shift.sizes.length,
      score: 2000,
      served: g.shift.sizes.length,
      line: [],
      hands: [{ type: "Dishes", table: 0 }],
    });
    for (const table of g.tables) {
      table.party = undefined;
      g.set(table, "Empty");
    }
    await load(t, "Shift paused");
    await tap(295, 200);
    await tap(410, 65);
    if (leg < 3) {
      await see("Start service");
      assert.deepEqual((await read()).tour, {
        leg: leg + 1,
        score: (leg + 1) * 2000,
      });
    } else {
      await see("Grand Tour complete!");
      await shot("finished");
      assert.equal((await read()).career.tourBest, 8000);
      assert.equal((await read()).tour, null);
    }
  }
  if (process.env.CHECK_DEMOS) {
    const original = await read();
    await page.goto(new URL("?demo=workshop", url).href);
    await see("Add stool 4");
    await shot("workshop");
    await tap(360, 91);
    await see("Start shift 6");
    await tap(220, 65);
    await see("Diner glass");
    await tap(360, 124);
    await see("Projects 2/8");
    await see("Need 80 more");
    await shot("repairs");
    await tap(364, 210);
    await see("2 / 4 repairs   •   4 stools");
    await tap(230, 15);
    await see("0 / 4 repairs   •   1 stool");
    await tap(327, 15);
    await see("2 / 4 repairs   •   4 stools");
    await tap(421, 15);
    await see("Projects 2/8");
    await tap(370, 232);
    await see("Take order");
    await shot("four");
    await page.goto(new URL("?demo=restore", url).href);
    await see("Projects 3/8");
    await tap(360, 117);
    await see("45 coins");
    await tap(220, 65);
    await see("Cherry mats");
    await tap(360, 187);
    await see("Start shift 10");
    await tap(364, 210);
    await see("4 / 4 repairs   •   6 stools");
    await shot("restored");
    await tap(230, 15);
    await see("0 / 4 repairs   •   1 stool");
    await shot("opening-day");
    await page.goto(new URL("?demo=finishes", url).href);
    await see("Checker tiles");
    await see("Projects 3/8");
    await shot("projects");
    await tap(275, 158);
    await see("Back to shop");
    await tap(210, 15);
    await see("Today");
    await shot("cracked");
    await tap(317, 15);
    await see("Buy  100");
    await shot("fixed");
    await tap(402, 255);
    await see("Jade inlay");
    await see("180 coins");
    await tap(275, 158);
    await see("Buy  65");
    await shot("inlay");
    await tap(410, 15);
    await see("180 coins");
    for (const [y, coins] of [
      [158, 115],
      [93, 75],
      [125, 30],
      [189, 0],
    ]) {
      await tap(359, y);
      await see(coins + " coins");
    }
    await see("Fully upgraded");
    await see("Projects 8/8");
    await shot("completed");
    await tap(364, 210);
    await see("4 / 4 finishes   •   +32 coins per win");
    await shot("finished-diner");
    await tap(423, 15);
    await see("Start shift 10");
    await tap(363, 232);
    await see("Take order");
    await shot("service");
    for (const [name, floor] of [
      ["cafe", "Honey parquet"],
      ["harbor", "Yacht decking"],
      ["moonrise", "Midnight mosaic"],
    ]) {
      await page.goto(new URL("?demo=finishes-" + name, url).href);
      await see("Projects 3/8");
      await tap(360, 158);
      await see(floor);
      await shot(name + "-projects");
      for (const [index, y] of [93, 125, 158, 189].entries()) {
        await tap(276, y);
        await see("Back to shop");
        await tap(220, 15);
        await see("Today");
        const room = { clip: { x: 0, y: 66, width: 960, height: 420 } };
        const before = await page.screenshot(room);
        await tap(315, 15);
        await see("Preview");
        assert.ok(
          !before.equals(await page.screenshot(room)),
          name + " project " + index,
        );
        await tap(408, 257);
        await see("Projects " + (5 + index) + "/8");
      }
      await see("0 coins");
      await tap(364, 210);
      await see("4 / 4 finishes   •   +32 coins per win");
      await shot(name + "-finished");
      await tap(423, 15);
      await see("Start shift 10");
      await tap(363, 232);
      await see("Guests  ?");
      await shot(name + "-service");
    }
    await page.goto(new URL("?demo=rush", url).href);
    await see("SHIFT 10 / 10");
    await see("Take order");
    await shot("rush");
    await tap(138, 180);
    await see("To kitchen");
    await tap(264, 80);
    await see("At kitchen");
    await see("Seating");
    await shot("rush-walk");

    for (const [venue, count] of [
      ["harbor", 2],
      ["moonrise", 3],
    ]) {
      await page.goto(new URL("?demo=" + venue, url).href);
      await see(count + " courses • Clear between courses, then take payment");
      await page.mouse.move(68, 200);
      await page.mouse.down();
      await page.mouse.move(708, 270, { steps: 5 });
      await page.mouse.up();
      await see("Take order");
      await shot(venue);
      await tap(354, 135);
      await tap(264, 80);
      await see("Cooking");
      await shot(venue + "-kitchen");
    }
    await page.goto(new URL("?demo=tour", url).href);
    await see("Start service");
    assert.deepEqual(await read(), original);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Counter service, map, venue purchases, revisits, tour and reloads passed",
  );
} catch (e) {
  console.error(
    errors,
    await page.evaluate(() => [...window.drawn.keys()].slice(-28)),
  );
  await shot("district-error");
  throw e;
} finally {
  await browser.close();
}
