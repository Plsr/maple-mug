import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fresh, encode, saveKey } from "../src/save.ts";
import { Game } from "../src/game.ts";
import { venues, completeShift, visitVenue } from "../src/career.ts";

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
    { timeout: 16000 },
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
  for (const [i, v] of venues.entries()) {
    visitVenue(s.career, i);
    s.career.tables = i === 0 ? 2 : 4;
    for (const [level, shift] of v.shifts.entries())
      completeShift(s.career, level, 0, Math.ceil(shift.goal * 1.12));
  }
  s.shopping = true;
  return s;
}
try {
  await page.goto(url);
  await see("Counter service");
  await shot("counter");
  await tap(400, 213);
  await see("Restaurant row");
  await shot("town");
  await tap(304, 85);
  await see("Finish Maple & Mug to unlock");
  await shot("locked");
  await tap(430, 14);
  await see("Hall of fame");
  await shot("awards");
  await tap(33, 14);
  await see("Take order");
  await tap(174, 130);
  await see("To kitchen");
  await tap(264, 80);
  await see("At kitchen");
  await tap(264, 49);
  await see("ACTIVE");
  await tap(174, 135);
  await see("Take payment");
  await tap(174, 135);
  await see("Clear spot");
  await tap(174, 135);
  await see("Clearing");
  await tap(410, 49);
  await see("Served 1/3");
  const s = fresh();
  s.career.tables = 2;
  for (let i = 0; i < 4; i++) completeShift(s.career, i, 0);
  s.career.coins = 109;
  s.shopping = true;
  await load(s, "Replay final");
  await tap(107, 232);
  await tap(180, 126);
  await see("Earn 1 more coin on replays");
  await tap(380, 225);
  await see("Replay final");
  await tap(280, 231);
  await see("Choose a shift");
  await shot("shift-list");
  await tap(100, 75);
  assert.equal((await read()).run.level, 0);
  s.career.coins = 120;
  await load(s, "Replay final");
  await tap(107, 232);
  await tap(180, 126);
  await tap(380, 225);
  await see("Buy & move in");
  await shot("buy");
  await tap(311, 181);
  await see("Café upgrades");
  const bought = await read();
  assert.equal(bought.career.venue, 1);
  assert.equal(bought.career.coins, 10);
  assert.equal(bought.career.tables, 1);
  assert.equal(bought.career.others[0].completed, 4);
  await page.reload();
  await see("Café upgrades");
  await shot("cafe-shop");
  await tap(110, 231);
  await tap(60, 106);
  await tap(355, 227);
  await see("Replay final");
  assert.equal((await read()).career.tables, 2);
  const end = portfolio();
  await load(end, "Replay final");
  await tap(107, 232);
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
