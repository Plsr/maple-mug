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
  await page.evaluate(
    ([key, save]) => localStorage.setItem(key, save),
    [saveKey, encode(playtest("italy"))],
  );
  await page.reload();
  await see("First bake • No burn risk");
  await shot("opening");
  // The lifted party overlaps table 1 even when the finger is below it.
  await seatDiner(174, 175);
  await see("Take order");
  await tap(174, 132);
  await see("Start");
  await tap(185, 59);
  await see("Bake 3s");
  await tap(460, 15);
  await see("Shift paused");
  await page.reload();
  await see("Resume");
  await tap(290, 200);
  await see("Pick up");
  await tap(185, 59);
  await see("Serve");
  await tap(174, 132);
  await see("Eating");
  await see("Take payment");
  await tap(174, 132);
  await see("Clear table");

  await page.goto(url + "?demo=italy&shop");
  await see("Second oven");
  await shot("shop");
  await tap(361, 111);
  await see("1100 coins");
  await tap(359, 243);
  await see("Oven 2");
  mouse = true;
  await seatDiner(112, 140);
  await see("Take order");

  await page.goto(url + "?demo=italy&mixed");
  await see("Send tickets");
  await see("Start");
  await tap(185, 59);
  await see("Bake 3s");
  await see("Send tickets");
  await tap(320, 59);
  await see("Prep 3s");
  await shot("mixed");
  await see("Pick up");
  await tap(185, 59);
  await see("Serve");
  await see("At kitchen");
  await tap(320, 59);
  await see("TAP");
  await tap(174, 137);
  await see("Eating");
  await see("Serve");
  await tap(354, 137);
  await see("Take payment");
  // Both inputs can recover from a burn during a birthday order.
  for (const useMouse of [true, false]) {
    mouse = useMouse;
    await page.goto(url + "?demo=italy&rush");
    await see("Pick up 3s");
    await see("Pick up 8s");
    await shot("rush");
    await tap(252, 59);
    await see("Serve");
    await tap(354, 137);
    await see("Eating");
    await see("Remake");
    await shot("remake");
    await tap(185, 59);
    await see("Bake 2s");
    await see("Pick up 8s");
    await tap(185, 59);
    await see("Serve");
    await tap(174, 137);
    await see("Eating");
  }
  await page.goto(url + "?demo=italy&finale");
  await see("Oven 2");
  await shot("restored");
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
