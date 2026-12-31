import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fresh, encode } from "../src/save.ts";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 720 },
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Exercise the original café after moving up from the counter.
  await page.addInitScript(
    (raw) => {
      if (sessionStorage.cafeFixture) return;
      sessionStorage.cafeFixture = "yes";
      localStorage.setItem("maple-mug.save", raw);
    },
    encode(fresh(1)),
  );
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
        timeout: 18000,
      });
    } catch (e) {
      console.error(await page.evaluate(() => window.labels));
      throw e;
    }
  };
  const point = async (x, y) => {
    const b = await canvas.boundingBox();
    return [b.x + (b.width * x) / 480, b.y + (b.height * y) / 270];
  };
  const tap = async (x, y, mouse = false) => {
    const args = await point(x, y);
    if (mouse) await page.mouse.click(...args);
    else await page.touchscreen.tap(...args);
    await page.waitForTimeout(140);
  };
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, [x, y] = []) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x === undefined ? [] : [{ x, y }],
    });
  const drag = async (from, to, input, outcome = "seat") => {
    const start = await point(...from);
    const end = await point(...to);
    if (input === "mouse") {
      await page.mouse.move(...start);
      await page.mouse.down();
      await page.mouse.move(...end, { steps: 6 });
    } else {
      await touch("touchStart", start);
      await touch("touchMove", end);
    }
    if (outcome !== "invalid") await see("Seat here");
    assert.equal(
      await page.evaluate(() => window.labels.includes("Selected")),
      false,
    );
    if (input === "mouse") await page.mouse.up();
    else await touch(outcome === "cancel" ? "touchCancel" : "touchEnd");
    await page.waitForFunction(() => !window.labels.includes("Seat here"));
  };
  const queue = [34, 100],
    table = [174, 135],
    bar = [441, 135];
  await see("Maple & Mug");
  await see("Closes 0:35");
  await page.screenshot({ path: "/tmp/maple.png" });
  await tap(400, 14, true);
  await see("How to play");
  await tap(411, 242, true);
  await page.waitForFunction(() => window.musicDuration > 95);
  await tap(461, 13);
  await see("Music on");
  await tap(170, 175);
  await see("Music off");
  await tap(170, 175);
  await tap(290, 202);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("aside").waitFor();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(500);
  await drag(queue, [250, 190], "mouse", "invalid");
  await drag(queue, table, "touch", "cancel");
  await drag(queue, table, "touch");
  await see("Reading");
  await see("Take order");
  await see("Tap table 1 to take the order");
  await page.screenshot({ path: "/tmp/order.png" });
  await tap(174, 135);

  await see("To kitchen");
  await see("Kitchen • Send tickets");
  await tap(306, 14);
  await see("TIP");
  const dish = await page.evaluate(() =>
    window.labels
      .findLast(
        (s) =>
          s.startsWith("Tap Kitchen to send the ") && s.endsWith(" ticket"),
      )
      ?.split(" ")
      .at(-2),
  );
  assert.ok(["Burger", "Salad", "Cake", "Pizza"].includes(dish));
  await tap(174, 135);
  await see("Tap Kitchen to send the ticket");
  await tap(260, 80);
  await see("Cooking");
  await page.waitForTimeout(300);
  await page.screenshot({ path: "/tmp/mm-chef.png" });
  await page.reload();
  await see("Shift paused");
  await page.screenshot({ path: "/tmp/mm-paused.png" });
  await tap(290, 202);
  await see("Cooking");
  await see("Kitchen • Pick up " + dish);
  await see("At kitchen");
  await page.screenshot({ path: "/tmp/mm-kitchen.png" });
  await tap(174, 135);
  await see("Tap Kitchen to pick up the meal");
  await tap(264, 49);
  await see(dish);
  await see("ACTIVE");
  await see("Serve " + dish);
  await see("Match " + dish + " to its picture at a table");
  await page.screenshot({ path: "/tmp/mm-match.png" });
  await tap(174, 135);
  await see("Eating");
  await see("Take payment");
  await tap(174, 135);
  await see("Paying");
  await see("Taking payment at table 1…");
  await page.screenshot({ path: "/tmp/mm-paying.png" });
  await see("Clear table");
  await tap(174, 135);
  await see("Clearing");
  await see("Collecting dishes from table 1…");
  await tap(410, 49);
  await see("Undo");
  await page.screenshot({ path: "/tmp/mm-clearing.png" });
  await tap(447, 258);
  await see("Dishes");
  await see("Sink • Drop dishes");
  await page.waitForTimeout(720);
  await page.screenshot({ path: "/tmp/guests-leaving.png" });
  await tap(410, 49);
  await see("Served 1/3");

  await page.screenshot({ path: "/tmp/mm-empty.png" });
  await page.waitForTimeout(3400);
  assert.equal(
    await page.evaluate(() => window.labels.includes("Dishes")),
    false,
  );
  for (let party = 2; party <= 3; party++) {
    await drag(queue, table, "mouse");
    await see("Take order");
    await tap(174, 135);
    await tap(264, 80);
    await see("At kitchen");
    await tap(264, 49);
    await page.waitForFunction(() =>
      window.labels.some(
        (l) => l.startsWith("Match ") && l.includes("picture"),
      ),
    );
    await tap(174, 135);
    await see("Take payment");
    await tap(174, 135);
    await see("Paying");
    await tap(174, 135);
    await tap(410, 80);
    if (party === 2) {
      await see("Served 2/3");
      await see("Doors closed");
      await page.waitForTimeout(3000);
    }
  }
  await see("Scoring");
  await tap(390, 243);
  await see("Café upgrades");
  await page.screenshot({ path: "/tmp/mm-shop.png" });
  const progress = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("maple-mug.save")));
  const earned = (await progress()).career.coins;
  assert.ok(earned >= 35);
  await page.reload();
  await see("Café upgrades");
  assert.equal((await progress()).career.coins, earned);
  await see("Shift 2 needs 2 tables • You have 1");
  await tap(343, 232);
  await see("Requires 2 tables");
  await tap(300, 75);
  assert.equal((await progress()).run, null);
  await tap(103, 232);
  await see("Café upgrades");
  await tap(366, 94);
  await see("Start shift 2");
  await page.reload();
  await see("Start shift 2");
  assert.equal((await progress()).career.coins, earned - 35);
  // Give the shop enough spare tips to exercise furnishings on this run.
  await page.addInitScript(() => {
    const key = "maple-mug.save";
    if (!localStorage.getItem(key) || sessionStorage.funded) return;
    sessionStorage.funded = "yes";
    const save = JSON.parse(localStorage.getItem(key));
    save.career.coins = 155;
    localStorage.setItem(key, JSON.stringify(save));
  });
  await page.reload();
  await see("Café upgrades");
  await tap(220, 65);
  await see("Patch the roof");
  await tap(366, 94);
  await see("Projects 1/8");
  await page.screenshot({ path: "/tmp/mm-repairs.png" });
  assert.equal((await progress()).career.roof, true);
  await tap(195, 232);
  await see("Aquarium");
  await tap(117, 25);
  await tap(103, 120);
  await tap(103, 120);
  await tap(103, 170);
  await tap(353, 24);
  await tap(430, 218);
  await tap(440, 171);
  await page.screenshot({ path: "/tmp/mm-design.png" });
  assert.deepEqual((await progress()).career.layout, [
    null,
    "Fern",
    null,
    "Aquarium",
    null,
  ]);
  assert.equal((await progress()).career.coins, 50);
  await tap(430, 25);
  await tap(367, 231);
  await see("SHIFT 2 / 10");
  await page.screenshot({ path: "/tmp/mm-second.png" });
  await drag(queue, bar, "touch");
  await see("Serve drink");
  await tap(440, 172);
  await see("Sipping");
  await page.screenshot({ path: "/tmp/mm-bar.png" });
  await drag(bar, table, "mouse");
  assert.equal((await progress()).run.tables[0].fromBar, true);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(500);
  await tap(461, 13);
  await see("Shift paused");
  await tap(177, 202);
  await see("Served 0/4");
  await tap(461, 13);
  await tap(295, 176);
  await see("Delete entire career?");
  await tap(295, 170);
  assert.equal((await progress()).career.tables, 2);
  await tap(295, 176);
  await tap(166, 170);
  await see("SHIFT 1 / 10");
  assert.equal(await progress(), null);
  await page.reload();
  await see("SHIFT 1 / 10");
  assert.deepEqual(errors, []);
  console.log(
    "Gameplay, hard reload, shop payment, purchase, restart and save deletion passed",
  );
} finally {
  await browser.close();
}
