import { playtest } from "../src/playtest.ts";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { encode, saveKey } from "../src/save.ts";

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
async function checkout(won = true) {
  await see("Take payment");
  await tap(138, 135);
  await see("Clear spot");
  await tap(138, 135);
  await see("Clearing");
  await tap(410, 49);
  await see("Continue");
  await see("Older");
  await shot("board");
  await tap(203, 243);
  await see("Newer");
  await tap(287, 243);
  await see("Every party gets a vote");
  await shot("scoring");
  await tap(391, 243);
  await see("Newer");
  await tap(391, 243);
  if (!won) {
    await see("Try again");
    await tap(237, 201);
    await see("Shoes");
    return;
  }
  await see("Upgrades");
  await shot("shop");
  await tap(107, 217);
  await see("Reputation 3.3/5");
  await shot("map");
}
try {
  await page.goto(url + "?demo=reviews");
  await see("Try checkout");
  await shot("sample");
  await tap(390, 243);
  await checkout();
  assert.equal(await read(), null);
  await page.goto(url);
  await see("Take order");
  await load(playtest("reviews"), "Take payment");
  await checkout();
  assert.equal((await read()).career.journal[0].reviews.length, 4);
  await page.reload();
  await see("Equipment");
  assert.equal(await page.evaluate(() => window.drawn.has("Scoring")), false);
  // Auto-clear finishes while the last guest is still crossing the room.
  const quick = playtest("reviews");
  quick.career.washer = 3;
  await load(quick, "Take payment");
  await tap(138, 135);
  await see("Continue");
  const settled = await read();
  assert.equal(settled.shopping, true);
  assert.deepEqual(settled.walkers, []);
  assert.equal(settled.career.journal.length, 1);
  await tap(391, 243);
  await see("Upgrades");
  const loss = playtest("reviews");
  loss.game.score = 0;
  await load(loss, "Take payment");
  await checkout(false);
  assert.equal((await read()).career.journal.length, 1);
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
