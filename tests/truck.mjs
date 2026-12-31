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
async function seatDiner() {
  const b = await page.locator("canvas").boundingBox();
  const point = (x, y) => ({
    x: b.x + (b.width * x) / 480,
    y: b.y + (b.height * y) / 270,
  });
  const from = point(32, 101),
    to = point(196, 162);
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
  for (const rush of [false, true]) {
    mouse = rush;
    await page.goto(url + "?demo=truck" + (rush ? "&rush" : ""));
    await see("Take order");
    await page.waitForTimeout(1100);
    await shot(rush ? "restored" : "opening");
    await seatDiner();
    await tap(138, 135);
    await see("Start 1");
    await tap(149, 60);
    await see("Preparing");
    await see("Take order");
    await tap(196, 135);
    await see("Start 2");
    await tap(244, 60);
    await see("Pick up 1");
    await tap(460, 15);
    await see("Shift paused");
    await tap(290, 200);
    await see("Pick up 2");
    await shot(rush ? "lunch" : "full");
    await tap(149, 60);
    await see("Hand over");
    await shot("bags");
    await tap(138, 135);
    await see("Take payment");
    await tap(138, 135);
    await see("Paying");
    await see("To go");
    await tap(244, 60);
    await see("Serve");
    await tap(196, 135);
    await see("Eating");
    await shot("dining");
    await see("Take payment");
  }
  await page.goto(url + "?demo=truck&match");
  await see("Hand over");
  await see("Serve");
  await shot("match");
  await tap(196, 135);
  await see("Eating");
  await see("Start 1");
  await page.goto(url + "?demo=truck&rush&lines");
  await see("Take order");
  await shot("lines");
  await page.goto(url);
  const session = fresh();
  session.shopping = true;
  Object.assign(session.career, {
    tables: 6,
    completed: 10,
    coins: 95,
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
  await see("Taco Truck  >");
  await shot("map");
  await tap(218, 247);
  await see("Buy for 95 coins");
  await shot("branch");
  await tap(371, 228);
  await see("Buy & move in");
  await tap(310, 181);
  await see("Start shift 1");
  await shot("shop");
  await tap(235, 65);
  await see("Lift the hatch");
  await shot("projects");
  await tap(100, 65);
  await tap(365, 190);
  await see("Take order");
  await tap(138, 135);
  await see("Start 1");
  await page.reload();
  await see("Resume");
  await tap(290, 200);
  await see("Start 1");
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
