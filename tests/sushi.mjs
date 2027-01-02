import { chromium } from "playwright";
import assert from "node:assert/strict";
import { encode, saveKey } from "../src/save.ts";
import { playtest } from "../src/playtest.ts";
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
async function seatDiner(x, y) {
  const b = await page.locator("canvas").boundingBox();
  const point = (x, y) => ({
    x: b.x + (b.width * x) / 480,
    y: b.y + (b.height * y) / 270,
  });
  const from = point(32, 101),
    to = point(x, y);
  if (mouse) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 6 });
    await page.mouse.up();
  } else {
    const touch = await page.context().newCDPSession(page);
    for (const [type, touchPoints] of [
      ["touchStart", [from]],
      ["touchMove", [to]],
      ["touchEnd", []],
    ])
      await touch.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch.detach();
  }
}
try {
  await page.goto(url);
  await see("Counter service");
  await page.evaluate(
    ([key, save]) => localStorage.setItem(key, save),
    [saveKey, encode(playtest("sushi"))],
  );
  await page.reload();
  await see("Take order");
  await shot("opening");
  await tap(138, 155);
  await see("To kitchen");
  await tap(264, 48);
  await see("Tap to send");
  await shot("choice");
  await tap(147, 47);
  await see("On belt");
  await shot("belt");
  await tap(459, 15);
  await see("Shift paused");
  await page.reload();
  await see("Resume");
  await tap(290, 200);
  await see("Eating");
  await see("Take payment");
  for (mouse of [false, true]) {
    await page.goto(url + "?demo=sushi&rush");
    await see("Take order");
    await shot("restored");
    await seatDiner(165, 218);
    await see("Seating");
    await tap(138, 151);
    await see("To kitchen");
    await tap(264, 50);
    await see("Tap to send");
    await tap(147, 46);
    await see("On belt");
    await shot("rush");
    await tap(165, 218);
    await see("To kitchen");
    await tap(264, 50);
    await see("Carry by tray");
    await tap(264, 50);
    await see("Serve Nigiri");
    await tap(165, 218);
    await see("Eating");
  }
  await page.goto(url + "?demo=town");
  await see("Sakura Sushi");
  await tap(330, 120);
  await see("Buy for 180 coins");
  await shot("map");
  await tap(370, 230);
  await see("Buy & move in");
  await tap(311, 182);
  await see("Add stool 3");
  await tap(223, 65);
  await see("Mend belt");
  await shot("projects");
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(e);
  console.error(
    errors,
    await page.evaluate(() => [...window.drawn.keys()].slice(-45)),
  );
  await shot("failure");
  throw e;
} finally {
  await browser.close();
}
