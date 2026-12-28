import { chromium } from "playwright";
import { fresh, encode } from "../src/save.ts";
import { Game } from "../src/game.ts";
import assert from "node:assert/strict";

// Deterministic late-shift snapshot with two dishes, simultaneous tasks and a full lobby.
const session = fresh();
Object.assign(session.career, {
  completed: 6,
  tables: 4,
  coffee: true,
  bar: true,
  windows: true,
  roof: true,
  floor: true,
  rugs: true,
});
const g = (session.game = new Game(6, session.career));
for (const [i, phase] of ["Serve", "Bill", "Clear", "Serve"].entries()) {
  if (i) g.arrive();
  g.select(0);
  g.send(i);
  const t = g.tables[i];
  g.set(t, phase);
  t.party.patience = [65, 45, 100, 81][i];
  t.dish = ["Pizza", "Salad", undefined, "Burger"][i];
}
g.elapsed = 46;
for (let i = 0; i < 4; i++) g.arrive();
g.hands = [
  { type: "Meal", table: 3, dish: "Burger" },
  { type: "Meal", table: 0, dish: "Pizza" },
];
const browser = await chromium.launch();
try {
  for (const [width, height] of [
    [568, 320],
    [1280, 720],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 600,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(
      (raw) => localStorage.setItem("maple-mug.save", raw),
      encode(session),
    );
    await page.goto(process.env.GAME_URL ?? "http://127.0.0.1:5187/");
    const canvas = page.locator("canvas");
    await canvas.waitFor();
    const b = await canvas.boundingBox();
    const tap = async (x, y) => {
      const point = [b.x + (b.width * x) / 480, b.y + (b.height * y) / 270];
      if (width < 600) await page.touchscreen.tap(...point);
      else await page.mouse.click(...point);
      await page.waitForTimeout(140);
    };
    const state = () =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem("maple-mug.save")).run,
      );
    const shot = (label) =>
      page.screenshot({
        path:
          "/tmp/" +
          (process.env.PREVIEW ?? "after") +
          "-" +
          width +
          "-" +
          label +
          ".png",
      });
    await page.waitForTimeout(350);
    await tap(290, 202);
    await shot("tray");
    await tap(357, 14);
    assert.equal((await state()).selectedMeal.dish, "Pizza");
    await tap(174, 112);
    await tap(355, 110);
    await tap(180, 82);
    await tap(355, 110);
    await shot("queue");
    await page.waitForTimeout(3200);
    assert.equal((await state()).tables[0].phase, "Eating");
    assert.equal((await state()).served, 1);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
