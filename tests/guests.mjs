import { chromium } from "playwright";
import assert from "node:assert/strict";
import { saveKey } from "../src/save.ts";
import { profiles } from "../src/guests.ts";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({
    viewport: { width: 960, height: 540 },
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript((key) => {
    localStorage.setItem(key, "untouched");
    const draw = CanvasRenderingContext2D.prototype.fillText;
    window.drawn = new Set();
    CanvasRenderingContext2D.prototype.fillText = function (s, ...args) {
      window.drawn.add(s);
      return draw.call(this, s, ...args);
    };
  }, saveKey);
  await page.goto(
    new URL("?demo=guests", process.env.GAME_URL ?? "http://127.0.0.1:5173/")
      .href,
  );
  const see = async (label) => {
    console.log(label);
    await page.waitForFunction((t) => window.drawn.has(t), label, {
      timeout: 30000,
    });
  };
  const snap = async (name) =>
    page.screenshot({
      path: (process.env.SHOTS ?? "/tmp") + "/" + name + ".png",
    });
  const tap = async (x, y) => {
    await page.evaluate(() => window.drawn.clear());
    await page.touchscreen.tap(x * 2, y * 2);
  };
  await see("Meet the guests");
  for (const { name } of Object.values(profiles)) await see(name);
  await snap("guide");
  await tap(400, 243);
  await see("Guests  ?");
  await snap("queue");
  await tap(32, 143);
  await see("Businessperson • " + profiles.business.detail);
  await page.mouse.move(64, 454);
  await page.mouse.down();
  await page.mouse.move(708, 274, { steps: 10 });
  await page.mouse.up();

  await see("Take order");
  await see("1/2");
  await snap("seated");
  await tap(35, 65);
  await see("Service paused");
  await tap(400, 243);
  await see("Take order");
  await page.goto(new URL("?demo=bonus", page.url()).href);
  await see("Tap Take payment for a loyalty bonus.");
  await tap(138, 138);
  await see("+5 bonus tips");
  await see("Loyalty 2/3   •   Next visit +10");
  await snap("bonus");
  await tap(35, 65);
  await see("+5 tips");
  await see("Bonuses +5 tips   •   Loyalty 2/3   •   Next regular +10");
  await snap("breakdown");
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  assert.equal(
    await page.evaluate((key) => localStorage.getItem(key), saveKey),
    "untouched",
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
