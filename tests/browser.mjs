import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 720 },
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) window.musicDuration = this.buffer.duration;
      return start.apply(this, args);
    };
    const proto = CanvasRenderingContext2D.prototype,
      draw = proto.fillText;
    window.labels = [];
    proto.fillText = function (s, ...args) {
      if (s === "Maple & Mug") window.labels = window.labels.slice(-28);
      window.labels.push(s);
      return draw.call(this, s, ...args);
    };
  });
  await page.goto(process.env.GAME_URL ?? "http://127.0.0.1:5173/");
  const canvas = page.locator("canvas");
  await canvas.waitFor({ timeout: 6000 });
  const see = async (label) => {
    try {
      await page.waitForFunction((s) => window.labels.includes(s), label, {
        timeout: 10000,
      });
    } catch (e) {
      console.error(await page.evaluate(() => window.labels));
      throw e;
    }
  };
  const tap = async (x, y, mouse = false) => {
    const b = await canvas.boundingBox();
    const args = [b.x + (b.width * x) / 480, b.y + (b.height * y) / 270];
    if (mouse) await page.mouse.click(...args);
    else await page.touchscreen.tap(...args);
    await page.waitForTimeout(140);
  };
  await see("Maple & Mug");
  await page.screenshot({ path: "/tmp/maple.png" });
  await tap(400, 14, true);
  await see("How to play");
  await tap(240, 207, true);
  await page.waitForFunction(() => window.musicDuration > 95);
  await tap(461, 13);
  await see("Music on");
  await tap(240, 175);
  await see("Music off");
  await tap(240, 175);
  await tap(290, 202);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("aside").waitFor();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(500);
  await tap(34, 100);
  await tap(174, 135);
  await see("Order");
  await page.screenshot({ path: "/tmp/order.png" });
  await tap(174, 135);
  await see("Ticket 1");
  await tap(260, 80);
  await see("Ready!");
  await tap(264, 80);
  await see("Meal 1");
  await tap(174, 135);
  await see("Pay");
  await tap(174, 135);
  await see("Clear");
  await tap(174, 135);
  await see("Dishes");
  await page.waitForTimeout(720);
  await page.screenshot({ path: "/tmp/guests-leaving.png" });
  await tap(410, 80);
  await see("Served 1/4");
  await page.waitForTimeout(1750);
  assert.equal(
    await page.evaluate(() => window.labels.includes("Dishes")),
    false,
  );
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(500);
  await tap(461, 13);
  await see("Shift paused");
  await tap(177, 202);
  await see("Served 0/4");
  assert.deepEqual(errors, []);
  console.log(
    "Desktop help, portrait guard, phone touch service, tablet pause and restart passed",
  );
} finally {
  await browser.close();
}
