import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fresh, encode, saveKey } from "../src/save.ts";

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
  console.log(label);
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
try {
  await page.goto(url);
  await see("1 / 7   •   Take the order");
  await shot("first");
  await tap(400, 14);
  await see("How to play");
  await shot("guide");
  await tap(80, 190);
  await see("Coffee at the table");
  await shot("coffee");
  await tap(405, 242);
  await see("Skip tips");
  await tap(138, 138);
  await see("2 / 7   •   Send the ticket");
  await shot("ticket");
  await page.waitForTimeout(1000);
  const frozen = await read();
  await page.waitForTimeout(1000);
  assert.equal((await read()).run.elapsed, frozen.run.elapsed);
  await page.reload();
  await see("Resume");
  await tap(291, 200);
  await see("2 / 7   •   Send the ticket");
  await tap(264, 49);
  await see("3 / 7   •   Pick up the meal");
  await tap(264, 49);
  await see("4 / 7   •   Serve the guest");
  await shot("meal");
  await tap(138, 138);
  await see("5 / 7   •   Take payment");
  await tap(138, 138);
  await see("6 / 7   •   Clear the counter");
  await tap(138, 138);
  await see("7 / 7   •   Wash the dishes");
  await tap(410, 49);
  await see("Served 1/3");
  await see("Take order");
  const old = fresh();
  await load(old, "Take order");
  assert.equal((await read()).guided, false);
  await tap(400, 14);
  await see("Turn tips on");
  await tap(72, 241);
  await see("Turn tips off");
  await tap(405, 242);
  await see("Skip tips");
  await tap(421, 224);
  assert.equal((await read()).guided, false);
  const shop = fresh(0, true);
  shop.shopping = true;
  shop.career.completed = 1;
  shop.career.coins = 41;
  await load(shop, "Make room for two");
  await shot("counter-intro");
  // Buying through the overlay must be impossible.
  await tap(362, 92);
  assert.equal((await read()).career.tables, 1);
  await tap(240, 206);
  await see("Buy  35");
  await see("Neon trim");
  await see("Card reader");
  await see("Dishwasher");
  await see("Equipment");
  await see("Projects 0/8");
  await see("Furnish");
  assert.equal(await page.evaluate(() => window.drawn.has("All tools")), false);
  assert.equal(
    await page.evaluate(() => window.drawn.has("Current service")),
    false,
  );
  await shot("shop");
  await page.reload();
  await see("Buy  35");
  assert.deepEqual((await read()).seenSections, ["Counter"]);
  await tap(362, 92);
  await see("Start shift 2");
  await tap(362, 217);
  await see("Two stools");
  await page.goto(url + "?demo=learn&after=3");
  await see("Projects 0/8");
  await tap(219, 65);
  await see("Restore your restaurant");
  await shot("projects");
  await tap(240, 206);
  await see("Before / After");
  await tap(105, 65);
  await tap(219, 65);
  await see("Before / After");
  assert.equal(await page.evaluate(() => window.drawn.has("Got it")), false);
  await tap(105, 65);

  await see("Equipment");
  await see("Furnish");
  await page.goto(url + "?demo=learn&after=2&reviews");
  await see("Hear from your guests");
  await shot("reviews");
  await tap(240, 206);
  await see("Scoring");
  await page.goto(url + "?demo=learn&after=5");
  await see("Furnish");
  await tap(195, 217);
  await see("Make it yours");
  await shot("furnish");
  await tap(240, 206);
  await see("Done");
  await page.goto(url + "?demo=learn&after=4");
  await see("Equipment");
  await tap(350, 65);
  await see("Speed up service");
  await shot("tools");
  await tap(240, 206);
  await see("Shoes");
  await shot("equipment");
  await tap(216, 65);
  await see("Before / After");
  await tap(350, 65);
  await see("Shoes");
  assert.equal(await page.evaluate(() => window.drawn.has("Got it")), false);
  assert.deepEqual((await read()).seenSections, ["Counter"]);
  assert.deepEqual(errors, []);
} catch (e) {
  await shot("failure");
  console.log(
    errors,
    await page.evaluate(() => [...window.drawn.keys()].slice(-30)),
  );
  throw e;
} finally {
  await browser.close();
}
