import { Departures, seatPosition } from "./departures.ts";
import Phaser from "phaser";
import "@fontsource/jersey-10/latin-400.css";
import { Game, stations, shifts, type Table } from "./game.ts";
import {
  c,
  use,
  r,
  box,
  panel,
  text,
  oval,
  heart,
  coin,
  cup,
  room,
  table,
  person,
  server,
  ink,
  cream,
  gold,
  pine,
} from "./art.ts";

let departures = new Departures();
let g = new Game(),
  paused = false,
  muted = false,
  help = false;
let audio: AudioContext | undefined;
let musicEnabled = true;
let musicVolume: GainNode | undefined;
let loadingMusic = false;

function resumeAudio() {
  // iOS can report "interrupted" after the app returns to the foreground.
  if (audio && audio.state !== "running" && audio.state !== "closed") {
    void audio.resume().catch(() => {
      // If the browser requires a gesture, retry on the next tap.
    });
  }
}

function startAudio() {
  if (!window.AudioContext) return;
  if (!audio) {
    // Request media playback routing for the soundtrack on iOS.
    const { audioSession } = navigator as Navigator & {
      audioSession?: { type: string };
    };
    if (audioSession) {
      try {
        audioSession.type = "playback";
      } catch {
        // Some browsers expose the session but restrict changing its type.
      }
    }
    audio = new AudioContext();
  }
  resumeAudio();
}

async function syncMusic() {
  const ctx = audio;
  if (!ctx || loadingMusic) return;
  const audible = musicEnabled && !muted && !document.hidden;
  if (musicVolume) {
    musicVolume.gain.setTargetAtTime(audible ? 0.22 : 0, ctx.currentTime, 0.03);
    return;
  }
  if (!audible) return;
  loadingMusic = true;
  try {
    const response = await fetch("/maple-morning.mp3");
    if (!response.ok) throw new Error(response.statusText);
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
    const music = ctx.createBufferSource();
    music.buffer = buffer;
    music.loop = true;
    musicVolume = ctx.createGain();
    musicVolume.gain.value = 0;
    music.connect(musicVolume).connect(ctx.destination);
    music.start();
  } catch (error) {
    console.warn("Could not load background music", error);
    return;
  } finally {
    loadingMusic = false;
  }
  // The player may have muted the game during the download.
  void syncMusic();
}

function beep(hz: number) {
  if (muted || !audio) return;
  const o = audio.createOscillator(),
    v = audio.createGain();
  o.type = "triangle";
  o.frequency.value = hz;
  o.connect(v);
  v.connect(audio.destination);
  v.gain.setValueAtTime(0.08, audio.currentTime);
  v.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
  o.start();
  o.stop(audio.currentTime + 0.13);
}
let floats: { s: string; x: number; y: number; life: number }[] = [];
function start(level: number) {
  g = new Game(level);
  departures = new Departures();
  g.onPayment = (t) => departures.leave(t);
  paused = help = false;
  floats = [];
  g.feedback = (s, x, y) => {
    floats.push({ s, x, y, life: 1 });
    beep(740);
  };
}
const portrait = matchMedia("(orientation:portrait)");
const buttons: {
  x: number;
  y: number;
  w: number;
  h: number;
  fn: () => void;
}[] = [];
function hit(x: number, y: number, w: number, h: number, fn: () => void) {
  buttons.push({ x, y, w, h, fn });
}
function at(x: number, y: number) {
  return buttons.findLast(
    (b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h,
  );
}
function button(
  x: number,
  y: number,
  w: number,
  label: string,
  fn: () => void,
  primary = false,
) {
  panel(
    x,
    y,
    w,
    20,
    primary ? "#448255" : cream,
    primary ? "#245046" : "#d99a63",
  );
  text(label, x + w / 2, y + 10, 12, primary ? cream : ink);
  hit(x, y, w, 22, fn);
}
function bar(x: number, y: number, w: number, value: number, color: string) {
  box(x, y, w, 5, "#713c3d");
  r(x + 1, y + 1, Math.round((w - 2) * Math.min(1, value)), 3, color);
}
function patience(x: number, y: number, value: number) {
  heart(x - 14, y + 2);
  bar(
    x - 9,
    y,
    27,
    value / 100,
    value > 50 ? "#8ccc50" : value > 25 ? gold : "#f35e42",
  );
}
function highlight(x: number, y: number, w: number, h: number) {
  for (const a of [0, 1])
    for (const b of [0, 1]) {
      r(x + a * (w - 10), y + b * (h - 3), 10, 3, "#fff37c");
      r(x + a * (w - 3), y + b * (h - 10), 3, 10, "#fff37c");
    }
}
function badge(x: number, y: number, label: string, active = false, w = 44) {
  panel(
    x - w / 2,
    y - 7,
    w,
    14,
    active ? gold : cream,
    active ? "#e77c33" : "#d49c6a",
  );
  text(label, x, y, 11);
}
function arrow(x: number, y: number) {
  for (let i = 0; i < 6; i++) r(x - 6 + i, y + i, 12 - i * 2, 1, ink);
  for (let i = 0; i < 4; i++) r(x - 4 + i, y + i, 8 - i * 2, 1, gold);
}
function hud() {
  r(0, 0, 480, 32, ink);
  r(0, 1, 480, 28, "#884435");
  r(0, 3, 480, 2, "#ac5939");
  panel(4, 3, 103, 24, pine, "#173937");
  cup(15, 18);
  text("Maple & Mug", 62, 15, 16, cream);
  panel(110, 3, 65, 24);
  text("SHIFT " + (g.level + 1) + " / 3", 142, 15, 13);
  panel(178, 3, 98, 24);
  coin(189, 14);
  text(g.score + " / " + g.shift.goal, 232, 11, 12);
  bar(200, 17, 68, g.score / g.shift.goal, "#85bf4b");
  panel(279, 3, 108, 24, "#854232", "#602c2b");
  for (let i = 0; i < 2; i++) {
    const h = g.hands[i],
      x = 282 + i * 51;
    box(x, 6, 49, 17, h ? cream : "#5e3030");
    if (h)
      text(
        h.type +
          (h.type === "Ticket" || h.type === "Meal" ? " " + (h.table + 1) : ""),
        x + 24,
        14,
        10,
      );
    else {
      // empty carrying slot
      oval(x + 24, 14, 18, 4, "#c18055");
      oval(x + 24, 14, 14, 2, "#733731");
      r(x + 23, 9, 2, 4, "#cb885c");
      r(x + 21, 10, 6, 2, "#cb885c");
    }
  }
  button(391, 5, 25, "?", () => (help = true));
  panel(420, 5, 25, 20);
  r(425, 13, 4, 5, ink);
  for (let i = 0; i < 4; i++) r(428 + i, 13 - i, 1, 5 + 2 * i, ink);
  if (!muted) {
    r(434, 13, 2, 5, ink);
    r(438, 11, 2, 9, ink);
  } else text("×", 437, 15, 14, "#ad392a");
  hit(418, 2, 29, 28, () => (muted = !muted));
  panel(449, 5, 26, 20);
  r(457, 10, 4, 10, ink);
  r(464, 10, 4, 10, ink);
  hit(447, 1, 32, 30, () => (paused = true));
}
function hint() {
  if (g.ttl > 0) return g.notice;
  if (g.selected)
    return (
      "Choose a highlighted table for " +
      g.selected.size +
      "  •  Tap the party again to cancel"
    );
  if (!g.started)
    return g.level === 0
      ? "Tap the waiting party to seat your first guests"
      : g.level === 1
        ? "Seat a party  •  Repeat service actions for bonus points"
        : "Seat a party  •  Guests marked ! lose patience faster";
  if (g.target !== undefined)
    return (
      "Walking to " +
      (typeof g.target === "number" ? "table " + (g.target + 1) : g.target) +
      "…"
    );
  if (g.has("Coffee") && g.tables.some((_, i) => g.action(i) === "Coffee"))
    return "Tap a seated party to give them coffee";
  if (g.has("Meal"))
    return "Tap Serve at the matching table to deliver the meal";
  if (g.has("Ticket")) return "Tap Kitchen to send in your order";
  if (!g.free && g.has("Dishes")) return "Tap Sink to drop off dirty dishes";
  if (g.tables.some((t) => t.phase === "Ready"))
    return "Food is ready! Tap Kitchen to collect it";
  if (g.tables.some((t) => t.phase === "Order"))
    return "Tap Order to take a ticket";
  if (g.tables.some((t) => t.phase === "Pay"))
    return "Tap Pay to collect the bill and tip";
  if (g.tables.some((t) => t.phase === "Clear"))
    return "Tap Clear to pick up the dishes";
  if (g.has("Dishes")) return "Tap Sink to drop off dirty dishes";
  if (g.line.length) return "Seat a waiting party while you have a moment";
  if (g.tables.some((t) => t.phase === "Cooking"))
    return "The chef is cooking. Watch for the ready sign!";
  return g.level === 2
    ? "Coffee restores patience  •  Guests marked ! tip double"
    : g.level === 1
      ? "Repeat the same service action to earn a chain bonus"
      : "Watch the tables for the next request";
}
function dining(t: Table, i: number, time: number) {
  const { x, y, party: p, phase } = t;
  table(
    x,
    y,
    t.capacity,
    p?.id ?? 0,
    p && phase !== "Clear" && phase !== "Walking" ? p.size : 0,
  );
  if (!g.open(i)) {
    badge(x, y, "Closed", false, 37);
    return;
  }
  if (g.canSeat(i) || g.target === i) highlight(x - 48, y - 28, 96, 55);
  if (phase === "Empty") {
    badge(x, y + 18, t.capacity + " seats", g.canSeat(i), 38);
  } else if (p) {
    if (phase === "Walking") {
      const f = 1 - t.time / t.duration;
      for (let j = 0; j < p.size; j++) {
        const d = Math.max(0, Math.min(1, f * 1.25 - j * 0.075));
        const aisle = y - 29;
        const seat = seatPosition(x, y, t.capacity, j);
        const px =
          45 +
          67 * Math.min(1, d * 5) +
          (seat.x - 112) * Phaser.Math.Clamp((d - 0.4) / 0.45, 0, 1);
        const py =
          t.from +
          12 +
          (aisle - t.from - 12) * Phaser.Math.Clamp((d - 0.2) / 0.2, 0, 1) +
          (seat.y - aisle) * Math.max(0, (d - 0.85) / 0.15);
        person(px, py, p.id + j, Math.round(Math.sin(time * 14)));
      }
    }
    const label =
      g.action(i) === "Coffee"
        ? "Coffee"
        : phase === "Ticket"
          ? "To kitchen"
          : phase === "Ready"
            ? "Ready!"
            : phase;
    badge(x, y - 25, label, !!g.action(i) || phase === "Ready", 54);
    if (phase !== "Clear") {
      patience(x, y + 16, p.patience);
      if (p.fast) badge(x + 34, y - 25, "!", true, 12);
    }
    if (t.time > 0) bar(x - 16, y - 16, 32, 1 - t.time / t.duration, "#91cd65");
    if (phase === "Eating" || phase === "Clear") {
      oval(x, y - 2, 19, 8, ink);
      oval(x, y - 3, 19, 8, cream);
      if (phase === "Eating") {
        oval(x, y - 6, 14, 8, "#a23829");
        oval(x, y - 6, 12, 6, gold);
        r(x - 2, y - 6, 4, 3, "#4e8d42");
      }
    }
  }
  if (p) {
    box(x - 6, y + 4, 12, 10, pine);
    text(String(i + 1), x, y + 9, 10, cream);
  }
  hit(x - 51, y - 33, 102, 64, () => g.send(i));
}
function draw(time: number) {
  buttons.length = 0;
  g.line.forEach((p, i) => {
    const y = 101 + i * 42;
    if (p === g.selected || !g.started) highlight(10, y - 20, 65, 39);
    for (let j = 0; j < p.size; j++)
      person(
        34 + (j - (p.size - 1) / 2) * (p.size > 2 ? 9 : 14),
        y + 10 - (j % 2) * 2,
        p.id + j,
      );
    badge(61, y - 4, "×" + p.size, p.fast, 18);
    if (p.fast) text("!", 18, y - 5, 16, gold);
    patience(40, y + 11, p.patience);
    hit(5, y - 21, 75, 42, () => g.select(i));
  });
  if (!g.started) arrow(36, 77 + Math.sin(time * 4) * 2);
  for (const station of ["Kitchen", "Coffee", "Sink"] as const) {
    const x = stations[station],
      ready =
        station === "Kitchen" && g.tables.some((t) => t.phase === "Ready");
    const active =
      station === "Kitchen"
        ? ready || g.has("Ticket")
        : station === "Sink"
          ? g.has("Dishes")
          : g.level === 2;
    badge(x, 82, ready ? "Ready!" : station, active, 54);
    if (station === "Coffee" && g.level < 2) {
      box(x + 16, 80, 7, 6, "#a45741");
      box(x + 17, 77, 5, 5, "#e39757");
    }
    if (g.target === station) highlight(x - 31, 55, 62, 38);
    hit(x - 34, 50, 68, 46, () => g.send(station));
  }
  g.tables.forEach((t, i) => dining(t, i, time));
  for (const guest of departures.walkers) {
    person(
      guest.x,
      guest.y,
      guest.id,
      Math.round(Math.sin(guest.distance / 6)),
    );
  }
  const { x, y } = g.server;
  server(x, y, g.route.length ? Math.round(Math.sin(time * 16)) : 0);
  if (g.target !== undefined) arrow(x, y - 39 + Math.sin(time * 4) * 2);
  if (g.hands.length) {
    r(x - 10, y - 9, 20, 2, ink);
    g.hands.forEach((h, i) => {
      const a = x - 6 + 11 * i;
      if (h.type === "Coffee") cup(a, y - 9);
      else if (h.type === "Ticket") {
        box(a - 3, y - 17, 7, 8, cream);
        r(a - 1, y - 14, 4, 1, ink);
      } else {
        oval(a, y - 12, 11, 4, cream);
        if (h.type === "Meal") oval(a, y - 15, 9, 5, gold);
      }
    });
  }
  for (const f of floats) {
    const yy = f.y - 26 - 18 * (1 - f.life);
    text(f.s, f.x, yy + 1, 14, ink);
    text(f.s, f.x, yy, 14, "#ffff94");
  }
  hud();
  panel(3, 248, 474, 20, pine, "#183b3b");
  text(hint(), 12, 258, 11, cream, "left");
  text(
    g.chain > 1
      ? "Chain ×" + g.chain
      : "Served " + g.served + "/" + g.shift.sizes.length,
    466,
    258,
    11,
    gold,
    "right",
  );
  if (paused || help || (g.done && !departures.walkers.length)) overlay();
  else if (g.done) buttons.length = 0;
}
function overlay() {
  buttons.length = 0;
  r(0, 0, 480, 270, "#221126ac");
  panel(94, 39, 292, 192);
  const pass = g.score >= g.shift.goal;
  text(
    help
      ? "How to play"
      : paused
        ? "Shift paused"
        : pass
          ? g.level === 2
            ? "Café complete!"
            : "Shift complete!"
          : "Try again",
    240,
    61,
    23,
    pine,
  );
  if (help) {
    const rows = [
      "Tap a party, then a fitting table. Guests walk alone.",
      "Order → Kitchen → collect at Kitchen → Serve.",
      "Pay → Clear → Sink. You can carry two items.",
      "A new destination replaces your current one.",
      "Keep hearts high for tips. Walkouts cost 30.",
      "Shift 2: repeat a task for bonus points.",
      "Shift 3: tap Coffee, then a waiting seated guest.",
    ];
    rows.forEach((s, i) => text(s.replaceAll("→", ">"), 240, 86 + i * 15, 11));
    button(190, 198, 100, "Got it", () => (help = false), true);
  } else {
    text("Shift " + (g.level + 1) + "   •   " + g.shift.name, 240, 88, 15);
    text(
      "Score  " + g.score + " / " + g.shift.goal + "     Tips  " + g.tips,
      240,
      112,
      14,
    );
    text(
      "Served  " +
        g.served +
        "     Walkouts  " +
        g.lost +
        "     Turned away  " +
        g.missed,
      240,
      134,
      12,
    );
    text(
      g.level
        ? "Best chain  ×" + g.best
        : "Serve each party and wash the last dishes",
      240,
      155,
      12,
    );
    if (paused)
      button(190, 166, 100, musicEnabled ? "Music on" : "Music off", () => {
        musicEnabled = !musicEnabled;
      });
    if (paused || pass)
      button(128, 191, 99, "Restart shift", () => start(g.level));
    button(
      paused || pass ? 238 : 183,
      191,
      114,
      paused
        ? "Resume"
        : pass
          ? g.level === 2
            ? "Play again"
            : "Next shift"
          : "Retry",
      () => {
        if (paused) paused = false;
        else start(pass ? (g.level + 1) % shifts.length : g.level);
      },
      true,
    );
  }
}
class Cafe extends Phaser.Scene {
  create() {
    start(0);
    const scene = this.textures.createCanvas("cafe", 960, 540)!;
    const bg = document.createElement("canvas");
    bg.width = 960;
    bg.height = 540;
    use(bg.getContext("2d")!);
    room();
    use(scene.context);
    this.add.image(0, 0, "cafe").setOrigin(0);
    // Phaser handles touchstart as pointerdown. WebKit may only unlock
    // audio at touchend, so retry synchronously inside the native gesture.
    this.game.canvas.addEventListener("touchend", resumeAudio, {
      passive: true,
    });
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (portrait.matches) return;
      startAudio();
      const b = at(p.x / 2, p.y / 2);
      if (b) {
        b.fn();
        beep(490);
      }
      void syncMusic();
    });
    this.events.on("update", (ms: number, delta: number) => {
      const dt = Math.min(0.05, delta / 1000);
      if (!paused && !help && !portrait.matches) {
        departures.update(dt);
        g.update(dt);
        floats = floats.filter((f) => (f.life -= dt) > 0);
      }
      c.drawImage(bg, 0, 0, 480, 270);
      draw(ms / 1000);
      scene.refresh();
      const p = this.input.activePointer;
      this.game.canvas.style.cursor = at(p.x / 2, p.y / 2)
        ? "pointer"
        : "default";
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) resumeAudio();
      void syncMusic();
      if (document.hidden && g.started && !g.done) paused = true;
    });
  }
}
await document.fonts.load('24px "Jersey 10"');
new Phaser.Game({
  type: Phaser.CANVAS,
  parent: "game",
  width: 960,
  height: 540,
  pixelArt: true,
  scene: Cafe,
  scale: { mode: Phaser.Scale.NONE },
  audio: { noAudio: true },
  banner: false,
});
