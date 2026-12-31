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
  await page.goto(url + "?demo=gear&venue=moonrise");
  await see("Shoes");
  await see("3000 coins");
  await shot("gear");
  await tap(385, 66);
  await see("2925 coins");
  await tap(386, 96);
  await see("2840 coins");
  await tap(386, 126);
  await see("2810 coins");
  await tap(386, 126);
  await see("2775 coins");
  await tap(386, 156);
  await see("2690 coins");
  await tap(386, 186);
  await see("2635 coins");
  await shot("mid");
  await tap(380, 246);
  await see("Start shift 10");
  await shot("shop");
  await tap(360, 231);
  await see("SHIFT 10 / 10");
  assert.equal(await read(), null);
  await page.goto(url + "?demo=gear&venue=penny&kit=full");
  await see("Penny's counter has no coffee station.");
  await tap(380, 246);
  await see("Start shift 10");
  await tap(360, 231);
  await see("Take order");
  await tap(138, 135);
  await see("Kitchen • Send tickets");
  await see("T");
  await shot("tray");
  await page.goto(url);
  await see("Take order");
  const s = fresh(1);
  s.shopping = true;
  s.career.coins = 75;
  await load(s, "Café upgrades");
  await tap(349, 174);
  await see("Shoes");
  await tap(385, 66);
  await see("0 coins");
  await page.reload();
  await see("Café upgrades");
  assert.equal((await read()).career.shoes, 1);
  await tap(349, 174);
  await see("Walk 20% faster");
  await shot("saved");
  const loss = fresh(1);
  loss.career.completed = 1;
  loss.game.started = loss.game.done = true;
  loss.game.line = [];
  loss.game.arrivals = loss.game.lost = loss.game.shift.sizes.length;
  await load(loss, "Try again");
  await tap(237, 200);
  await see("Shoes");
  await tap(378, 245);
  await see("Café upgrades");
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
