import { webkit, devices } from "playwright";

const browser = await webkit.launch();
try {
  const page = await browser.newPage(devices["iPhone 13 landscape"]);
  await page.addInitScript(() => {
    // Desktop WebKit can autoplay. Model a device requiring an activated gesture.
    let tapEnded = false;
    addEventListener(
      "touchend",
      () => {
        tapEnded = true;
      },
      true,
    );
    window.AudioContext = class extends AudioContext {
      constructor(...args) {
        super(...args);
        window.ctx = this;
        if (!tapEnded) void this.suspend();
      }
      resume() {
        if (!tapEnded) return Promise.resolve();
        return super.resume();
      }
    };
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (target, ...args) {
      if (this instanceof AudioBufferSourceNode && this.loop) {
        window.meter = this.context.createAnalyser();
        connect.call(target, window.meter);
      }
      return connect.call(this, target, ...args);
    };
  });
  await page.goto(process.env.GAME_URL ?? "http://127.0.0.1:5173/");
  await page.locator("canvas").waitFor();
  const expectMusic = () =>
    page.waitForFunction(
      () => {
        if (!window.meter || window.ctx.state !== "running") return false;
        const samples = new Float32Array(2048);
        window.meter.getFloatTimeDomainData(samples);
        return samples.some((value) => Math.abs(value) > 0.0001);
      },
      null,
      { timeout: 10000 },
    );
  await page.touchscreen.tap(420, 190);
  await expectMusic();
  console.log("WebKit music audible in the audio graph after one tap");
  await page.evaluate(async () => {
    await window.ctx.suspend();
    Object.defineProperty(window.ctx, "state", {
      configurable: true,
      value: "interrupted",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    delete window.ctx.state;
  });
  await expectMusic();
  console.log("Music resumed after simulated iOS interruption");
} finally {
  await browser.close();
}
