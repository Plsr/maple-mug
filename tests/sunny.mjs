import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fresh, encode, saveKey } from "../src/save.ts";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const page = await browser.newPage({
  viewport: { width: 800, height: 390 },
  hasTouch: true,
  deviceScaleFactor: 1,
});
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const url = process.env.GAME_URL ?? "http://127.0.0.1:5173/";
const out = process.env.SHOTS ?? "/tmp";
await page.addInitScript(() => {
  const draw = CanvasRenderingContext2D.prototype.fillText;
  window.drawn = new Map();
  CanvasRenderingContext2D.prototype.fillText = function (s, ...args) {
    window.drawn.set(s, performance.now());
    return draw.call(this, s, ...args);
  };
});
async function see(s) {
  console.log(s);
  await page.waitForFunction(
    (label) => performance.now() - window.drawn.get(label) < 400,
    s,
    { timeout: 30000 },
  );
}
const shot = (label) => page.screenshot({ path: out + "/" + label + ".png" });
let mouse = false;
async function tap(x, y) {
  const b = await page.locator("canvas").boundingBox();
  await page.evaluate(() => window.drawn.clear());
  const point = [b.x + (b.width * x) / 480, b.y + (b.height * y) / 270];
  if (mouse) await page.mouse.click(...point);
  else await page.touchscreen.tap(...point);
  await page.waitForTimeout(140);
}
try {
  await page.goto(url + "?demo=sunny");
  await see("Take order");
  await shot("opening");
  await tap(400, 14);
  await see("Complete a combo");
  await shot("guide");
  await tap(405, 242);
  await tap(138, 135);
  await see("To kitchen");
  await tap(264, 49);
  await see("Cooking");
  await tap(120, 58);
  await see("Give coffee");
  await tap(138, 135);
  await see("At kitchen");
  await shot("coffee-first");
  await tap(264, 49);
  await see("Serve");
  await tap(138, 135);
  await see("Combo +12");
  await see("Take payment");
  await tap(138, 135);
  await see("Clear spot");
  await shot("bonus");
  mouse = true;
  await page.goto(url + "?demo=sunny&rush");
  await see("Take order");
  await shot("restored");
  await tap(138, 135);
  await see("To kitchen");
  await tap(264, 49);
  await see("At kitchen");
  await tap(264, 49);
  await see("Serve");
  await tap(138, 135);
  await see("Add coffee");
  await tap(120, 61);
  await see("Give coffee");
  await tap(138, 135);
  await see("Take payment");
  await tap(138, 135);
  await see("Clear spot");
  await shot("rush");
  await page.goto(url);
  const session = fresh();
  session.shopping = true;
  Object.assign(session.career, {
    tables: 6,
    completed: 10,
    coins: 85,
    roof: true,
    windows: true,
    rugs: true,
    floor: true,
  });
  await page.evaluate(
    ([key, save]) => localStorage.setItem(key, save),
    [saveKey, encode(session)],
  );
  await page.reload();
  await see("Replay final");
  await tap(103, 217);
  await see("Sunny Side  >");
  await shot("map");
  await tap(218, 227);
  await see("Buy for 85 coins");
  await shot("branch");
  await tap(371, 228);
  await see("Buy & move in");
  await tap(310, 181);
  await see("Start shift 1");
  await shot("shop");
  await tap(235, 65);
  await see("Griddle hood");
  await shot("projects");
  await tap(100, 65);
  await tap(365, 240);
  await see("Take order");
  await tap(138, 135);
  await see("To kitchen");
  await page.reload();
  await see("Resume");
  await tap(290, 200);
  await see("To kitchen");
  assert.deepEqual(errors, []);
} catch (e) {
  await shot("failure");
  console.log(
    errors,
    await page.evaluate(() => [...window.drawn.keys()].slice(-22)),
  );
  throw e;
} finally {
  await browser.close();
}
