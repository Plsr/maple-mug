import { LocalSave, fresh } from "./save.ts";
import {
  furnish,
  prices,
  spots,
  styles,
  canStartShift,
  type Accent,
  shifts,
  coffeeRefillSeconds,
  completeShift,
  wage,
  repairs,
  offers,
  purchase,
  nextLevel,
} from "./career.ts";
import { Departures, seatPosition } from "./departures.ts";
import Phaser from "phaser";
import "@fontsource/jersey-10/latin-400.css";
import { Game, stations, type Table, type Item, type Stop } from "./game.ts";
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
  room,
  plant,
  table,
  person,
  server,
  chef,
  accent,
  juiceCounter,
  serviceIcon,
  type ServiceIcon,
  ink,
  cream,
  gold,
  pine,
} from "./art.ts";

const storage = new LocalSave();
let {
  career,
  receipt,
  game: g,
  departures,
  muted,
  music: musicEnabled,
} = storage.load();
let paused = (g.started && !g.done) || !!storage.problem,
  help = false,
  deleting = false;
// Older saves may be between shifts without enough tables. Let active runs finish.
let shopping =
  !!receipt ||
  (!canStartShift(career, g.level) &&
    (!g.started || (g.done && g.score < g.shift.goal)));
let choosingShift = false;
let backgroundDirty = true;
let audio: AudioContext | undefined;
function save() {
  storage.write({
    career,
    receipt,
    game: g,
    departures,
    muted,
    music: musicEnabled,
  });
}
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
type FloatLabel = {
  s: string;
  x: number;
  y: number;
  life: number;
  kind?: "patience";
};
let floats: FloatLabel[] = [];

function patiencePopup({ s, x, y, life }: FloatLabel) {
  const age = 1 - life;
  const rise = 1 - (1 - age) ** 3;
  const cy = Math.round(y + 6 - 10 * rise);
  c.save();
  c.globalAlpha = Math.min(1, life * 4);
  panel(x - 36, cy - 8, 72, 16, "#c8f594", "#85c862");
  heart(x - 28, cy);
  text(s, x + 5, cy, 13, "#174539");
  // Pixel glints peel away from the badge as it lifts.
  if (age < 0.55) {
    for (const side of [-1, 1]) {
      const px = x + side * (38 + 12 * age);
      const py = cy - side * 4;
      r(px - 2, py, 5, 1, cream);
      r(px, py - 2, 1, 5, cream);
      r(px, py, 1, 1, gold);
    }
  }
  c.restore();
}

function start(level = nextLevel(career)) {
  if (!canStartShift(career, level)) return;
  shopping = choosingShift = false;
  renovating = false;
  receipt = null;
  g = new Game(level, career);
  departures = new Departures();
  paused = help = deleting = false;
  backgroundDirty = true;
  connectGame();
}
function connectGame() {
  // A selection from an older save has no live pointer to release it.
  g.selected = undefined;
  drag = undefined;
  g.onPayment = (t) => departures.leave(t);

  floats = [];
  g.feedback = (s, x, y, kind) => {
    floats.push({ s, x, y, life: 1, kind });
    if (!kind) beep(740);
  };
}
const portrait = matchMedia("(orientation:portrait)");
type Party = Game["line"][number];
type Seat = number | "bar";
let drag: { party: Party; pointer: number; x: number; y: number } | undefined;
const buttons: {
  x: number;
  y: number;
  w: number;
  h: number;
  action: (() => void) | Party;
  seat?: Seat;
}[] = [];
function hit(
  x: number,
  y: number,
  w: number,
  h: number,
  action: (() => void) | Party,
  seat?: Seat,
) {
  buttons.push({ x, y, w, h, action, seat });
}
function at(x: number, y: number) {
  return buttons.findLast(
    (b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h,
  );
}
function dropTarget(x: number, y: number, party: Party) {
  const seat = at(x, y)?.seat;
  if (seat === "bar") return career.bar && !g.atBar ? seat : undefined;
  return seat !== undefined && g.fits(seat, party) ? seat : undefined;
}

function bindInput(canvas: HTMLCanvasElement) {
  function position(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * 480) / rect.width,
      y: ((e.clientY - rect.top) * 270) / rect.height,
    };
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (portrait.matches || drag || !e.isPrimary || e.button !== 0) return;
    startAudio();
    const { x, y } = position(e);
    const b = at(x, y);
    if (b) {
      if (typeof b.action === "function") {
        const reset = deleting;
        b.action();
        if (!reset) save();
      } else {
        canvas.setPointerCapture(e.pointerId);
        drag = { party: b.action, pointer: e.pointerId, x, y };
        g.ttl = 0;
      }
      beep(490);
    }
    void syncMusic();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag?.pointer === e.pointerId) Object.assign(drag, position(e));
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!drag || drag.pointer !== e.pointerId) return;
    const { party } = drag;
    drag = undefined;
    if (
      paused ||
      portrait.matches ||
      (!g.line.includes(party) && g.atBar !== party)
    )
      return;
    const { x, y } = position(e);
    const seat = dropTarget(x, y, party);
    if (seat === undefined) {
      g.message(
        g.tables.some((_, i) => g.fits(i, party)) || (career.bar && !g.atBar)
          ? "Drag guests to a highlighted spot"
          : "No free table fits this party yet",
      );
      return;
    }
    g.selected = party;
    if (seat === "bar") g.seatAtBar();
    else g.send(seat);
    save();
    beep(490);
  });
  function cancel(e: PointerEvent) {
    if (drag?.pointer === e.pointerId) drag = undefined;
  }
  canvas.addEventListener("pointercancel", cancel);
  canvas.addEventListener("lostpointercapture", cancel);
  window.addEventListener("blur", () => (drag = undefined));
  portrait.addEventListener("change", () => (drag = undefined));
}

function drawDrag(time: number) {
  if (!drag) return;
  const { party, x, y } = drag;
  const target = dropTarget(x, y, party);
  const valid = target !== undefined;
  const cx = Math.round(Phaser.Math.Clamp(x, 35, 445));
  const cy = Math.round(
    Math.max(
      32,
      typeof target === "number"
        ? Math.min(y - 25, g.tables[target].y - 54)
        : y - 25,
    ),
  );
  const w = party.size * 12 + 25;
  panel(
    cx - w / 2,
    cy - 14,
    w,
    26,
    valid ? "#c8f594" : cream,
    valid ? "#85c862" : "#dda567",
  );
  for (let i = 0; i < party.size; i++)
    person(cx - w / 2 + 10 + i * 12, cy + 8, party.id + i, 0, time);
  text("×" + party.size, cx + w / 2 - 11, cy, 13);
  arrow(cx, cy + 14);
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
function itemHint(item: Item) {
  switch (item.type) {
    case "Ticket":
      return "Tap Kitchen to send the " + item.dish + " ticket";
    case "Meal":
      return "Match " + item.dish + " to its picture at a table";
    case "Dishes":
      return "Tap Sink to drop off dirty dishes";
    case "Coffee":
      return g.tables.some((_, i) => g.action(i) === "Coffee")
        ? "Tap a table marked Coffee to restore patience"
        : "Keep coffee until a seated party needs it";
  }
}
function hud() {
  r(0, 0, 480, 32, ink);
  r(0, 1, 480, 28, "#884435");
  r(0, 3, 480, 2, "#ac5939");
  panel(4, 3, 80, 24, pine, "#173937");
  text("Maple & Mug", 44, 10, 13, cream);
  text("SHIFT " + (g.level + 1) + " / " + shifts.length, 44, 20, 10, gold);
  const remaining = g.secondsToClose;
  const clock =
    Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0");
  panel(87, 3, 88, 24, remaining ? cream : "#ffd19a");
  serviceIcon(98, 14, "Clock");
  text(
    remaining ? "Closes " + clock : "Doors closed",
    139,
    remaining ? 11 : 15,
    12,
  );
  if (remaining)
    bar(
      108,
      17,
      60,
      1 - g.elapsed / g.closingTime,
      remaining <= 10 ? "#f27844" : "#85bf4b",
    );
  panel(178, 3, 77, 24);
  coin(187, 14);
  text(g.score + " / " + g.shift.goal, 222, 11, 12);
  bar(195, 17, 54, g.score / g.shift.goal, "#85bf4b");
  for (let i = 0; i < 2; i++) {
    const h = g.hands[i],
      x = 258 + i * 66;
    const selected = h?.type === "Meal" && h === g.activeMeal;
    panel(
      x,
      2,
      63,
      25,
      selected ? gold : h ? cream : "#5e3030",
      selected ? "#df792e" : h ? "#d99a63" : "#492732",
    );
    if (h) {
      hit(x - 1, 0, 66, 33, () => {
        if (h.type === "Meal") g.selectMeal(h);
        g.message(itemHint(h));
      });
      const dish =
        h.type === "Meal" || h.type === "Ticket" ? h.dish : undefined;
      serviceIcon(x + 12, 14, "dish" in h ? h.dish : h.type);
      if (dish) {
        if (selected) box(x + 22, 4, 38, 10, pine);
        text(
          h.type === "Ticket" ? "TICKET" : selected ? "ACTIVE" : "TAP",
          x + 41,
          9,
          10,
          selected ? cream : ink,
        );
        text(dish, x + 41, 19, 13);
      } else text(h.type, x + 40, 14, 13);
    } else {
      // empty carrying slot
      oval(x + 31, 14, 18, 4, "#c18055");
      oval(x + 31, 14, 14, 2, "#733731");
      r(x + 30, 9, 2, 4, "#cb885c");
      r(x + 28, 10, 6, 2, "#cb885c");
    }
  }
  button(391, 5, 25, "?", () => (help = true));
  hit(390, 0, 28, 32, () => (help = true));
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
  if (drag) {
    const party = drag.party;
    if (career.bar && !g.atBar)
      return "Drop at a highlighted table or the juice bar";
    return g.tables.some((_, i) => g.fits(i, party))
      ? "Drop at a highlighted table for " + party.size
      : "No free table fits • Release to cancel";
  }
  if (g.ttl > 0) return g.notice;
  if (g.busyTable !== -1) {
    const action =
      g.tables[g.busyTable].phase === "Paying"
        ? "Taking payment at"
        : "Collecting dishes from";
    return action + " table " + (g.busyTable + 1) + "…";
  }
  if (g.activeMeal)
    return (
      itemHint(g.activeMeal) +
      (g.hands.every((h) => h.type === "Meal") && !g.free
        ? " • Tap a meal to switch"
        : "")
    );
  for (const type of ["Ticket", "Dishes", "Coffee"]) {
    const item = g.hands.find((h) => h.type === type);
    if (
      item &&
      (type !== "Coffee" || g.tables.some((_, i) => g.action(i) === "Coffee"))
    )
      return itemHint(item);
  }
  if (g.canCollect)
    return (
      "Tap Kitchen to pick up " + g.readyMeals.slice(0, g.free).join(" and ")
    );
  for (const [phase, verb] of [
    ["Order", "take the order"],
    ["Pay", "take payment"],
    ["Clear", "clear the dishes"],
  ]) {
    const i = g.tables.findIndex((t) => t.phase === phase);
    if (i >= 0) return "Tap table " + (i + 1) + " to " + verb;
  }
  if (g.atBar && g.tables.some((_, i) => g.fits(i, g.atBar!)))
    return "Drag the bar guests to a fitting table";
  if (g.atBar && !g.lemonade)
    return "Serve lemonade at the bar to slow patience loss";
  if (
    career.bar &&
    !g.atBar &&
    g.line.length &&
    !g.line.some((p) => g.tables.some((_, i) => g.fits(i, p)))
  )
    return "Drag a waiting party to the juice bar";
  const party = g.line.find((p) => g.tables.some((_, i) => g.fits(i, p)));
  if (party) return "Drag the party of " + party.size + " to a free table";
  if (g.tables.some((t) => t.phase === "Cooking"))
    return "Chef is cooking • Pick up at Kitchen when ready";
  if (g.tables.some((t) => t.phase === "Eating"))
    return "Guests are eating • Visit again when they finish";
  if (g.tables.some((t) => t.phase === "Walking" || t.phase === "Reading"))
    return "Guests are choosing • Wait for Take order";
  return g.done ? "Shift finished" : "Waiting for the next party";
}

const requests: Record<
  Exclude<Table["phase"], "Empty"> | "Coffee",
  [ServiceIcon, string]
> = {
  Walking: ["Clock", "Seating"],
  Reading: ["Menu", "Reading"],
  Order: ["Ticket", "Take order"],
  Ticket: ["Ticket", "To kitchen"],
  Queued: ["Clock", "Queued"],
  Cooking: ["Pot", "Cooking"],
  Ready: ["Pot", "At kitchen"],
  Serve: ["Pot", "Waiting"],
  Eating: ["Menu", "Eating"],
  Pay: ["Coins", "Take payment"],
  Paying: ["Coins", "Paying"],
  Clear: ["Dishes", "Clear table"],
  Clearing: ["Dishes", "Clearing"],
  Coffee: ["Coffee", "Coffee"],
};

function sign(
  x: number,
  y: number,
  icon: ServiceIcon,
  label: string,
  active: boolean,
  number?: number,
) {
  const w = number ? 96 : 124;
  panel(
    x - w / 2,
    y - 9,
    w,
    18,
    active ? gold : pine,
    active ? "#df792e" : "#14353b",
  );
  if (number) {
    box(x - 46, y - 7, 15, 14, active ? ink : cream);
    text(String(number), x - 39, y, 14, active ? cream : ink);
    if (active) arrow(x, y + 9);
  }
  serviceIcon(x - (number ? 21 : 50), y, icon);
  text(
    label,
    x + (number ? 17 : 10),
    y,
    number && label.length < 11 ? 13 : 12,
    active ? ink : cream,
  );
}
function dining(t: Table, i: number, time: number, planned: Game) {
  const { x, y, party: p, phase } = t;
  if (!g.open(i)) return;
  const paid = phase === "Clear" || phase === "Clearing";
  table(t, time / g.pace);
  const fits = drag && g.fits(i, drag.party);
  if (drag ? fits : g.target === i) highlight(x - 48, y - 28, 96, 55);
  if (phase === "Empty") {
    if (fits) sign(x, y - 26, "Menu", "Seat here", true, i + 1);
    else badge(x, y + 18, t.capacity + " seats", false, 42);
  } else if (p) {
    if (phase === "Walking") {
      const f = 1 - t.time / t.duration;
      for (let j = 0; j < p.size; j++) {
        const d = Math.max(0, Math.min(1, f * 1.25 - j * 0.075));
        const aisle = y - 29;
        const seat = seatPosition(x, y, t.capacity, j);
        const px =
          (t.fromBar ? 443 : 45) +
          (t.fromBar ? -31 : 67) * Math.min(1, d * 5) +
          (seat.x - (t.fromBar ? 412 : 112)) *
            Phaser.Math.Clamp((d - 0.4) / 0.45, 0, 1);
        const py =
          t.from +
          12 +
          (aisle - t.from - 12) * Phaser.Math.Clamp((d - 0.2) / 0.2, 0, 1) +
          (seat.y - aisle) * Math.max(0, (d - 0.85) / 0.15);
        person(
          px,
          py,
          p.id + j,
          Math.round(Math.sin(time * 14)),
          time / g.pace,
        );
      }
    }
    const action = planned.action(i);
    // Keep the visible request tied to the table. The route forecasts
    // what can be queued next, which can be several steps ahead of it.
    const queued = g.stops.some((stop) => stop.dest === i);
    const [icon, label] =
      action === "Coffee" && !queued ? requests.Coffee : requests[phase];
    const dish = t.dish;
    const serving = phase === "Serve" && dish;
    const blocked = planned.needsSpace(i);
    const actionable =
      !!action &&
      !blocked &&
      !drag &&
      !queued &&
      phase !== "Paying" &&
      (action !== "Serve" || phase === "Serve");
    const foodPhase =
      phase === "Order" ||
      phase === "Ticket" ||
      phase === "Cooking" ||
      phase === "Queued" ||
      phase === "Ready" ||
      phase === "Eating" ||
      phase === "Serve";
    sign(
      x,
      y - 26,
      foodPhase && dish && action !== "Coffee" ? dish : icon,
      serving ? "Serve " + dish : label,
      actionable,
      i + 1,
    );
    if (queued) badge(x, y + 3, "On route", false, 42);
    else if (blocked && !drag) badge(x, y + 3, "Tray full", false, 42);
    if (!paid) {
      patience(x, y + 16, p.patience);
      if (p.fast) badge(x + 54, y - 26, "!", true, 12);
    }
    if (t.time > 0) bar(x - 20, y - 16, 40, 1 - t.time / t.duration, "#91cd65");
    if (phase === "Clearing") {
      const progress = 1 - t.time / t.duration;
      const lift = Math.max(0, (progress - 0.4) / 0.6);
      serviceIcon(
        x + (g.server.x - x) * lift,
        y - 2 + 5 * lift - 8 * Math.sin(lift * Math.PI),
        "Dishes",
      );
    } else if (phase === "Eating" && dish) serviceIcon(x, y - 2, dish);
    else if (
      !queued &&
      !blocked &&
      ["Clear", "Pay", "Paying", "Reading"].includes(phase)
    )
      serviceIcon(x, y - 2, icon);
  }
  hit(x - 55, y - 37, 110, 70, () => g.send(i), i);
}
function counters(planned: Game) {
  for (const station of ["Coffee", "Kitchen", "Sink"] as const) {
    if (station === "Coffee" && !career.coffee) continue;
    const x = stations[station];
    const cooking = station === "Kitchen" && !!g.cookingDish;
    let request: [ServiceIcon, string] | undefined;
    if (station === "Kitchen") {
      if (planned.has("Ticket"))
        request = [
          "Ticket",
          planned.readyMeals.length ? "Send + pick up" : "Send tickets",
        ];
      else if (planned.canCollect)
        request = [
          planned.readyMeals[0],
          "Pick up " +
            (planned.free > 1 && planned.readyMeals.length > 1
              ? "both"
              : planned.readyMeals[0]),
        ];
    }
    if (station === "Sink" && planned.has("Dishes"))
      request = ["Dishes", "Drop dishes"];
    if (request) {
      // Keep the chef visible when another meal is ready for collection.
      const labelX = cooking ? 194 : x;
      sign(labelX, 49, request[0], station + " • " + request[1], true);
      hit(x - 58, 33, 118, 64, () => g.send(station));
      if (cooking) hit(labelX - 62, 39, 124, 20, () => g.send(station));
    } else {
      const covered = Math.abs(g.server.x - x) < 37 && g.server.y < 117;
      const y = covered ? 49 : 82;
      const labelX = cooking && covered ? 231 : x;
      const refilling = station === "Coffee" && g.coffeeRemaining > 0;
      badge(
        labelX,
        y,
        refilling ? "Refill " + Math.ceil(g.coffeeRemaining) + "s" : station,
        station === "Coffee" &&
          planned.coffeeRemaining === 0 &&
          !!planned.free &&
          !planned.has("Coffee"),
        54,
      );
      if (refilling)
        bar(
          x - 24,
          y + 9,
          48,
          1 - g.coffeeRemaining / coffeeRefillSeconds,
          "#91cd65",
        );
      hit(x - 34, 33, 68, 64, () => g.send(station));
      if (labelX !== x) hit(labelX - 27, y - 9, 54, 18, () => g.send(station));
    }
    if (g.target === station) highlight(x - 31, 60, 62, 33);
  }
}
function stopLabel(stop: Stop) {
  if (typeof stop.dest === "number") return stop.action + " " + (stop.dest + 1);
  if (stop.action === "Pickup") return "Pick up";
  return stop.dest;
}

function queueBar() {
  const busy = g.busyTable !== -1;
  text(busy ? g.tables[g.busyTable].phase : "Auto", 27, 258, 13, cream);
  g.stops.forEach((stop, i) => {
    const x = 52 + i * 73;
    const active = !busy && i === 0;
    box(x, 248, 71, 20, active ? gold : cream);
    box(x + 2, 251, 13, 14, pine);
    if (active) {
      for (let j = 0; j < 5; j++) r(x + 6 + j, 253 + j, 1, 10 - 2 * j, cream);
    } else text(String(i + 1), x + 8, 258, 12, cream);
    const dish = "dish" in stop && stop.dish;
    if (dish) serviceIcon(x + 25, 258, dish);
    text(stopLabel(stop), x + (dish ? 51 : 43), 258, 12);
  });
  // Leave the route and Undo visible even after an invalid tap.
  if (g.ttl > 0 || drag || g.activeMeal || g.stops.length > 1) {
    const message =
      g.ttl > 0 || drag
        ? hint()
        : g.stops.length === 5
          ? "Route full • Undo or wait for a stop to finish"
          : "Next tap adds a stop after " + stopLabel(g.stops.at(-1)!);
    box(86, 234, 320, 13, pine);
    text(message, 246, 240, 12, cream);
  } else if (g.stops.length === 1)
    text("Tap to add a stop", 138, 258, 12, cream, "left");
  box(420, 248, 56, 20, "#ffab79");
  text("Undo", 447, 258, 12);
  hit(417, 239, 63, 31, () => g.undo());
}
function drawBar(time: number) {
  const party = g.atBar;
  const active = !!drag && !party;
  if (party) {
    for (let i = 0; i < party.size; i++)
      person(443 + (i - (party.size - 1) / 2) * 13, 142, party.id + i, 0, time);
    patience(444, 111, party.patience);
  }
  juiceCounter(!!party, g.lemonade);
  badge(
    443,
    146,
    party ? "Bar ×" + party.size : active ? "Seat here" : "Juice bar",
    active,
    54,
  );
  if (active) highlight(412, 106, 62, 54);
  hit(
    411,
    103,
    66,
    57,
    party ?? (() => g.message("Drag guests here from the line")),
    "bar",
  );
  if (party && !g.lemonade)
    button(409, 162, 68, "Serve drink", () => g.serveDrink(), true);
  else if (party) badge(443, 172, "Sipping", false, 48);
}
function draw(time: number) {
  buttons.length = 0;
  if (shopping && designing) {
    design();
    return;
  }
  const seconds = time / g.pace;
  chef(
    seconds,
    g.tables.find((t) => t.phase === "Cooking"),
  );
  if (career.bar) drawBar(seconds);
  g.line.forEach((p, i) => {
    const y = 101 + i * 42;
    if (drag ? p === drag.party : !g.started) highlight(10, y - 20, 65, 39);
    for (let j = 0; j < p.size; j++)
      person(
        34 + (j - (p.size - 1) / 2) * (p.size > 2 ? 9 : 14),
        y + 10 - (j % 2) * 2,
        p.id + j,
        0,
        seconds,
      );
    const selected = drag?.party === p;
    badge(61, y - 4, "×" + p.size, p.fast || selected, 22);

    if (p.fast) text("!", 18, y - 5, 16, gold);
    patience(40, y + 11, p.patience);
    hit(5, y - 21, 75, 42, p);
  });
  if (!g.started && !drag) arrow(36, 77 + Math.sin(time * 4) * 2);
  const planned = g.forecast();
  counters(planned);
  g.tables.forEach((t, i) => dining(t, i, time, planned));
  for (const guest of departures.walkers) {
    person(
      guest.x,
      guest.y,
      guest.id,
      Math.round(Math.sin(guest.distance / 6)),
      seconds,
    );
  }
  const { x, y } = g.server;
  server(x, y, g.route.length ? Math.round(Math.sin(time * 16)) : 0, seconds);
  if (g.target !== undefined) arrow(x, y - 39 + Math.sin(time * 4) * 2);
  if (g.hands.length) {
    const w = g.hands.length * 16;
    box(x - w / 2 - 2, y - 8, w + 4, 4, "#cd8750");
    g.hands.forEach((h, i) =>
      serviceIcon(
        x - w / 2 + 8 + i * 16,
        y - 13,
        h.type === "Meal" ? h.dish : h.type,
      ),
    );
  }
  for (const f of floats) {
    if (f.kind === "patience") {
      patiencePopup(f);
      continue;
    }
    const yy = f.y - 2 - 11 * (1 - f.life);
    text(f.s, f.x, yy + 1, 14, ink);
    text(f.s, f.x, yy, 14, "#ffff94");
  }
  hud();
  panel(3, 248, 474, 20, pine, "#183b3b");
  if (g.stops.length) queueBar();
  else {
    box(6, 250, 42, 16, g.ttl > 0 ? "#ff9865" : gold);
    text(g.ttl > 0 ? "TIP" : g.busyTable !== -1 ? "NOW" : "NEXT", 27, 258, 12);
    text(hint(), 54, 258, 12, cream, "left");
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
  }
  drawDrag(seconds);
  if (
    paused ||
    help ||
    deleting ||
    shopping ||
    (g.done && !departures.walkers.length)
  )
    overlay();
  else if (g.done) buttons.length = 0;
}
function overlay() {
  buttons.length = 0;
  r(0, 0, 480, 270, "#221126ac");
  if (deleting) {
    panel(93, 61, 294, 145);
    text("Delete saved café?", 240, 86, 22, "#a1332d");
    text("This removes all shifts, coins and upgrades", 240, 114, 13);
    text("from this device. You cannot undo it.", 240, 131, 13);
    button(248, 161, 108, "Keep save", () => (deleting = false), true);
    button(122, 161, 108, "Delete save", () => {
      if (!storage.clear()) {
        deleting = false;
        return;
      }
      ({ career, muted, music: musicEnabled } = fresh());
      start();
    });
    return;
  }
  if (choosingShift) {
    shiftPicker();
    return;
  }
  if (shopping) {
    shop();
    return;
  }
  panel(94, 39, 292, 192);
  text(
    help ? "How to play" : paused ? "Shift paused" : "Try again",
    240,
    60,
    22,
    pine,
  );
  if (help) {
    const rows = [
      "Drag a party to a fitting table. Release elsewhere to cancel.",
      "Tap up to five stops. Undo removes the last one.",
      "Send tickets at Kitchen. Pick up meals there too.",
      "Match the gold tray dish to its picture at a table.",
      "Tap Take payment once, then Clear table and Sink.",
      career.coffee
        ? "Coffee is free. Refilling takes " + coffeeRefillSeconds + " seconds."
        : "At closing, finish serving the guests already here.",
      career.bar
        ? "Drag guests to the bar. Tap Serve drink, then drag to a table."
        : "Use Furnish between shifts for décor and a juice bar.",
    ];
    rows.forEach((s, i) => text(s.replaceAll("→", ">"), 240, 86 + i * 15, 11));
    button(190, 198, 100, "Got it", () => (help = false), true);
  } else {
    text("Shift " + (g.level + 1) + "   •   " + g.shift.name, 240, 83, 15);
    text(
      "Score  " +
        g.score +
        " / " +
        g.shift.goal +
        "    •    Served  " +
        g.served +
        "/" +
        g.shift.sizes.length,
      240,
      104,
      13,
    );
    coin(199, 124);
    text(career.coins + " coins", 246, 124, 14, pine);
    text(
      storage.problem
        ? storage.problem + " • Saving off"
        : "Autosave on this device",
      240,
      146,
      12,
      storage.problem ? "#a1332d" : pine,
    );
    button(
      128,
      166,
      99,
      musicEnabled ? "Music on" : "Music off",
      () => (musicEnabled = !musicEnabled),
    );
    button(238, 166, 114, "Delete save", () => (deleting = true));
    if (paused) {
      if (canStartShift(career, g.level))
        button(128, 191, 99, "Restart shift", () => start(g.level));
      else button(128, 191, 99, "Quit to shop", openShop);
      button(238, 191, 114, "Resume", () => (paused = false), true);
    } else {
      if (!canStartShift(career, g.level)) {
        button(128, 191, 224, "Café upgrades", openShop, true);
        return;
      }
      if (career.completed)
        button(128, 191, 99, "Choose shift", () => (choosingShift = true));
      button(
        career.completed ? 238 : 183,
        191,
        114,
        "Retry",
        () => start(g.level),
        true,
      );
    }
  }
}

let designing = false;
let choice: Accent | number | undefined;
function design() {
  for (let i = 0; i < career.tables; i++)
    table({ ...g.tables[i], phase: "Empty", party: undefined }, 0);
  const money = career.coins;
  const moving = typeof choice === "number";
  const selected = typeof choice === "number" ? career.layout[choice] : null;
  panel(2, 2, 476, 57, pine, "#133535");
  text("Furnish", 43, 15, 16, cream);
  coin(16, 32);
  text(money + " to spend", 27, 32, 11, gold, "left");

  styles.forEach((kind, i) => {
    const x = 86 + i * 77;
    const active = choice === kind;
    panel(x, 7, 74, 45, active ? gold : cream);
    accent(x + 15, 45, kind);
    text(kind, x + 50, 21, 11);
    coin(x + 42, 36);
    text(
      String(prices[kind]),
      x + 57,
      36,
      12,
      money >= prices[kind] ? pine : "#a1332d",
    );
    hit(x, 7, 74, 45, () => (choice = active ? undefined : kind));
  });
  button(397, 16, 74, "Done", () => (designing = false), true);
  spots.forEach(([x, y], i) => {
    const piece = career.layout[i];
    if (!piece) badge(x, y - 14, "+", !!choice || moving, 24);
    if (choice === i || (choice !== undefined && (!piece || moving)))
      highlight(x - 15, y - 32, 30, 36);
    hit(x - 15, y - 33, 31, 40, () => {
      if (choice === i) choice = undefined;
      else if (choice === undefined || (!moving && piece))
        choice = piece ? i : undefined;
      else if (furnish(career, choice, i)) {
        backgroundDirty = true;
        choice = undefined;
      }
    });
  });
  juiceCounter(false, false);
  badge(443, 146, "Juice bar", false, 54);
  if (!career.bar)
    button(
      409,
      162,
      68,
      money >= prices.Bar
        ? "Buy • " + prices.Bar
        : "Need " + (prices.Bar - money) + " more",
      () => {
        if (furnish(career, "Bar")) choice = undefined;
      },
      money >= prices.Bar,
    );
  else badge(443, 172, "Owned", false, 48);
  panel(2, 244, 476, 24, pine, "#133535");
  const hint =
    typeof choice === "string"
      ? money < prices[choice]
        ? "Save more coins for this item"
        : career.layout.every(Boolean)
          ? "All spots full • Select an item to move or sell"
          : "Tap a + to buy and place your " + choice
      : moving
        ? "Tap a spot to move or swap • Tap again to cancel"
        : "Pick décor above or tap a piece to move it. The juice bar helps one party wait.";
  text(hint, 11, 256, 12, cream, "left");
  if (typeof choice === "number" && selected) {
    const slot = choice;
    button(386, 244, 87, "Sell +" + prices[selected], () => {
      furnish(career, slot);
      choice = undefined;
      backgroundDirty = true;
    });
  }
}
let renovating = false;
function openShop() {
  paused = choosingShift = false;
  shopping = true;
  g = new Game(nextLevel(career), career);
  departures = new Departures();
  connectGame();
}
function shiftPicker() {
  panel(48, 10, 384, 249);
  panel(55, 17, 370, 38, pine, "#14383a");
  text("Choose a shift", 68, 30, 18, cream, "left");
  text(
    "Win a replay for " + wage + "+ coins. Keep your progress.",
    68,
    45,
    12,
    cream,
    "left",
  );
  coin(340, 34);
  text(career.coins + " coins", 383, 35, 15, gold);
  shifts.forEach((shift, level) => {
    const x = 59 + (level % 2) * 184;
    const y = 61 + Math.floor(level / 2) * 39;
    const available = canStartShift(career, level);
    const replay = level < career.completed;
    panel(
      x,
      y,
      178,
      34,
      available ? (replay ? "#ffdc9b" : "#c8f594") : "#d4c3a9",
      available ? "#d99a63" : "#b39a82",
    );
    box(x + 5, y + 5, 23, 23, available ? pine : "#79665c");
    text(String(level + 1), x + 16, y + 16, 16, cream);
    text(shift.name, x + 35, y + 10, 14, ink, "left");
    const detail = replay
      ? "Replay"
      : available
        ? "Start shift"
        : level === career.completed
          ? "Requires " + shift.tables + " tables"
          : "Finish shift " + level;
    text(detail, x + 35, y + 23, 11, available ? pine : "#773833", "left");
    if (available) hit(x, y, 178, 35, () => start(level));
  });
  button(59, 223, 86, "Back", () => (choosingShift = false));
  if (!shopping) button(152, 223, 112, "Café upgrades", openShop);
  else text("Tap an unlocked shift to play", 415, 233, 12, pine, "right");
}
function shop() {
  panel(49, 10, 382, 248);
  panel(55, 16, 370, 38, pine, "#14383a");
  if (receipt) {
    text(
      (receipt.level ?? career.completed - 1) === shifts.length - 1
        ? "Final shift complete!"
        : "Shift " +
            ((receipt.level ?? career.completed - 1) + 1) +
            " complete!",
      68,
      29,
      18,
      cream,
      "left",
    );
    text(
      "Score " +
        receipt.score +
        "   •   Tips " +
        receipt.tips +
        (receipt.cups ? "   •   Cups " + receipt.cups : "") +
        "   •   Earned " +
        receipt.earned,
      68,
      44,
      11,
      cream,
      "left",
    );
  } else {
    text("Café upgrades", 68, 29, 18, cream, "left");
    text(career.completed + " shifts complete", 68, 44, 12, cream, "left");
  }
  coin(342, 34);
  text(career.coins + " coins", 383, 35, 15, gold);
  button(62, 55, 103, "Café upgrades", () => (renovating = false), !renovating);
  const completed = repairs.filter((r) => career[r.id]).length;
  button(
    169,
    55,
    105,
    "Repairs " + completed + "/" + repairs.length,
    () => (renovating = true),
    renovating,
  );
  text(
    storage.problem || "All coins available",
    409,
    69,
    11,
    storage.problem ? "#a1332d" : pine,
    "right",
  );
  offers(career)
    .filter((item) => repairs.some((r) => r.id === item.id) === renovating)
    .forEach((item, i) => {
      const y = 80 + i * (renovating ? 32 : 27);
      box(
        62,
        y,
        356,
        renovating ? 30 : 26,
        item.owned ? "#dce8b3" : "#ffdc9b",
        "#bc8052",
      );
      box(67, y + 2, 25, 23, pine);
      if (renovating) {
        if (item.id === "roof") {
          for (let j = 0; j < 9; j++)
            r(
              77 - j,
              y + 6 + j,
              4 + j * 2,
              3,
              j % 3 === 0 ? "#9f4235" : "#fa8254",
            );
          r(72, y + 17, 15, 5, cream);
        } else if (item.id === "windows") {
          box(70, y + 6, 19, 18, "#74cbdf");
          r(78, y + 7, 2, 16, cream);
          r(71, y + 14, 17, 2, cream);
        } else if (item.id === "floor") {
          for (let j = 0; j < 4; j++)
            box(69, y + 5 + j * 5, 21, 5, j % 2 ? "#de8945" : "#ffba61");
        } else {
          box(69, y + 7, 21, 16, "#bf4f40", gold);
          box(72, y + 10, 15, 10, "#b45141", cream);
          r(78, y + 13, 3, 4, gold);
        }
      } else if (i === 0) {
        box(70, y + 11, 19, 6, "#d7803c");
        for (const x of [72, 84]) r(x, y + 17, 3, 6, "#eeae68");
        r(75, y + 7, 9, 4, cream);
      } else if (item.id === "reader") {
        box(70, y + 6, 19, 14, "#85d5cc");
        r(71, y + 9, 17, 3, ink);
        r(73, y + 14, 5, 3, gold);
      } else if (item.id === "decor") plant(79, y + 25, 1);
      else serviceIcon(79, y + 15, item.id === "coffee" ? "Coffee" : "Pot");
      text(item.name, 99, y + 9, 13, ink, "left");
      text(
        item.owned ? "Installed" : item.description,
        99,
        y + 21,
        10,
        pine,
        "left",
      );
      if (item.available)
        button(
          314,
          y + 1,
          98,
          "Buy  " + item.cost,
          () => {
            if (purchase(career, item.id)) backgroundDirty = true;
          },
          true,
        );
      else
        text(
          item.owned
            ? "Owned"
            : career.completed < item.after
              ? "After shift " + item.after
              : item.cost + " coins",
          363,
          y + 15,
          12,
          item.owned ? pine : "#883d35",
        );
    });
  const next = nextLevel(career);
  button(63, 222, 91, "Delete save", () => (deleting = true));
  button(
    158,
    222,
    72,
    "Furnish",
    () => {
      designing = true;
      choice = undefined;
    },
    true,
  );
  const locked = !canStartShift(career, next);
  if (locked) {
    button(
      234,
      222,
      182,
      "Choose a shift to replay",
      () => (choosingShift = true),
      true,
    );
    text(
      "Shift " +
        (next + 1) +
        " needs " +
        shifts[next].tables +
        " tables • You have " +
        career.tables,
      240,
      251,
      11,
      "#773833",
    );
  } else {
    button(234, 222, 84, "Shifts", () => (choosingShift = true));
    button(
      322,
      222,
      94,
      career.completed === shifts.length
        ? "Replay final"
        : "Start shift " + (next + 1),
      () => start(),
      true,
    );
  }
}
class Cafe extends Phaser.Scene {
  create() {
    connectGame();
    const scene = this.textures.createCanvas("cafe", 960, 540)!;
    const bg = document.createElement("canvas");
    bg.width = 960;
    bg.height = 540;
    let sinceSave = 0;
    let animationTime = 0;
    this.add.image(0, 0, "cafe").setOrigin(0);
    // WebKit may only unlock audio at touchend.
    this.game.canvas.addEventListener("touchend", resumeAudio, {
      passive: true,
    });
    bindInput(this.game.canvas);
    this.events.on("update", (_ms: number, delta: number) => {
      const dt = Math.min(0.05, delta / 1000) * g.pace;
      if (!paused && !help && !shopping && !portrait.matches) {
        animationTime += dt / g.pace;
        const wasDone = g.done;
        departures.update(dt);
        g.update(dt);
        if (drag && !g.line.includes(drag.party) && g.atBar !== drag.party)
          drag = undefined;
        floats = floats.filter((f) => (f.life -= dt) > 0);
        sinceSave += delta;
        if (g.done && !departures.walkers.length && g.score >= g.shift.goal) {
          const earned = completeShift(career, g.level, g.tips);
          shopping = true;
          receipt = {
            level: g.level,
            earned,
            cups: g.cups,
            tips: g.tips,
            score: g.score,
            served: g.served,
          };
          save();
        } else if (g.started && !wasDone && (g.done || sinceSave >= 500)) {
          sinceSave = 0;
          save();
        }
      }
      if (backgroundDirty) {
        use(bg.getContext("2d")!);
        room(career);
        use(scene.context);
        backgroundDirty = false;
      }
      c.drawImage(bg, 0, 0, 480, 270);
      draw(animationTime * g.pace);
      scene.refresh();
      const p = this.input.activePointer;
      const hover = at(p.x / 2, p.y / 2);
      this.game.canvas.style.cursor = drag
        ? "grabbing"
        : !hover
          ? "default"
          : typeof hover.action === "function"
            ? "pointer"
            : "grab";
    });
    window.addEventListener("pagehide", () => {
      if (g.started || receipt) save();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) drag = undefined;
      else resumeAudio();
      void syncMusic();
      if (document.hidden && g.started && !g.done) paused = true;
      if (document.hidden && (g.started || receipt)) save();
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
