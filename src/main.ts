import { briefings, firstOrder, needsIntro, type Section } from "./lessons.ts";
import { coach, handbook, sectionIntro } from "./handbook.ts";
import {
  equipmentShop,
  shopRowHeight,
  shopIcon,
  shopIconX,
  shopLabelX,
} from "./equipment.ts";
import { recordReviews } from "./reviews.ts";
import { reviewBoard } from "./reviewBoard.ts";
import { guestGuide } from "./guestGuide.ts";
import { profiles, type Personality } from "./guests.ts";
import { district, rating, type DistrictView } from "./district.ts";
import { standing, beginTour, finishLeg, tourUnlocked } from "./tour.ts";
import { LocalSave, fresh } from "./save.ts";
import {
  furnish,
  prices,
  spots,
  styles,
  canStartShift,
  type Accent,
  venues,
  mainRoute,
  availableVenues,
  prerequisite,
  truckDishes,
  visitVenue,
  buyVenue,
  venueProgress,
  stars,
  completeShift,
  repairs,
  repairCount,
  repairBonus,
  finishBonus,
  restorationIncome,
  roomProjects,
  previewRoom,
  buyProject,
  type RoomProject,
  requiredRepairs,
  gearOffers,
  offers,
  purchase,
  nextLevel,
  newCareer,
  type Career,
} from "./career.ts";
import { Departures, seatPosition } from "./departures.ts";
import Phaser from "phaser";
import "@fontsource/jersey-10/latin-400.css";
import {
  Game,
  burnSeconds,
  plateCost,
  sushiBudget,
  isPizza,
  stations,
  type Table,
  type Item,
  type Stop,
} from "./game.ts";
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
  counterSurface,
  sushiCounter,
  table,
  person,
  guestIcon,
  server,
  chef,
  ovenFire,
  kitchenCook,
  accent,
  juiceCounter,
  serviceIcon,
  type ServiceIcon,
  ink,
  cream,
  gold,
  pine,
} from "./art.ts";

import { playtest } from "./playtest.ts";
declare const __PLAYTEST__: boolean;
const query = new URLSearchParams(location.search);
const demoName = __PLAYTEST__ ? query.get("demo") : null;
const demo = __PLAYTEST__ ? playtest(demoName, query) : undefined;
const storage = new LocalSave();
let {
  career,
  guided,
  seenSections,
  receipt,
  shopping: savedShop,
  tour,
  game: g,
  departures,
  muted,
  music: musicEnabled,
} = demo ?? storage.load();
let guestIntro = demoName === "guests";
let guide = guestIntro;
let sampleReviews = demoName === "reviews";
let reviewPage: number | undefined =
  sampleReviews || (demoName === "learn" && savedShop && query.has("reviews"))
    ? 0
    : undefined;
let reviewVenue = venues[career.venue].name;
let reports = sampleReviews
  ? [{ level: g.level, reviews: g.reviews }]
  : career.journal;
let topic = 0;

function openGuide(page = g.breakfast ? 5 : 0) {
  topic = page;
  help = true;
}
let paused = (g.started && !g.done) || !!storage.problem,
  help = false,
  deleting = false;
// Older saves may be between shifts without enough tables. Let active runs finish.
let shopping =
  !!savedShop ||
  !!receipt ||
  (!canStartShift(career, g.level) &&
    (!g.started || (g.done && g.score < g.shift.goal)));
let choosingShift = false;
let view: DistrictView | undefined =
  demo && demoName === "town"
    ? { page: "map", index: career.venue }
    : undefined;
let showcase = false;
let tourIntro = !!tour && !g.started;
let confirmExit = false;
const current = () => venues[career.venue];
const capacityName = () =>
  g.sushi ? "spots" : g.takeaway ? "seats" : g.counter ? "stools" : "tables";
function showMap(index = career.venue) {
  view = { page: "map", index };
}
function enterVenue(index: number) {
  const available = venueProgress(career, index)
    ? visitVenue(career, index)
    : buyVenue(career, index);
  if (available) openShop();
}
function launchTour() {
  tour = beginTour(career);
  if (tour) start();
}
function settleShift() {
  career.loyalty = g.loyalty;
  if (tour) {
    const total = tour.score + g.score;
    const record = total > career.tourBest;
    tour = finishLeg(career, tour, g.score);
    if (tour) start();
    else {
      openShop();
      view = { page: "celebrate", total, record };
    }
    return;
  }
  const firstClear = g.level === career.completed;
  const ingredients = g.sushi ? g.ingredients : undefined;
  const earned = completeShift(career, g.level, g.tips, g.score, ingredients);
  shopping = true;
  receipt = {
    level: g.level,
    earned,
    ingredients,
    cups: g.cups,
    tips: g.tips,
    bonusTotal: g.bonusTotal,
    score: g.score,
    served: g.served,
  };
  if (firstClear && career.completed === current().shifts.length) {
    if (current().branchOf !== undefined) showcase = true;
    else if (tourUnlocked(career) || career.venue === mainRoute.length - 1)
      view = { page: "celebrate" };
    else showcase = true;
  }
}
let backgroundDirty = true;
let audio: AudioContext | undefined;
function save() {
  if (demo) return;
  storage.write({
    career,
    guided,
    seenSections,
    shopping,
    tour,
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

type BonusLabel = {
  kind: Personality;
  amount: number;
  detail: string;
  x: number;
  y: number;
  life: number;
};
let bonuses: BonusLabel[] = [];

function showBonus(t: Table, amount: number) {
  const kind = t.party?.personality ?? "business";
  const details: Partial<Record<Personality, string>> = {
    regular: "Loyalty " + g.loyalty + "/3   •   Next visit +" + g.loyalty * 5,
    business: t.party?.comboCoffee
      ? "Double tip +12 breakfast"
      : "Double base tip",
    birthday: "Cake served",
    influencer: amount ? "Room and décor" : "Improve the room",
    critic: amount ? "Patience stayed at 60+" : "Patience fell below 60",
    students: amount ? "Payment combo" : "Chain payments to earn +12",
  };
  // Stools share a narrow aisle. Slide earlier notices aside for the latest.
  const x = g.takeaway ? 366 : Math.min(401, t.x);
  const y = g.counter ? 226 : t.y + 16;
  if (g.counter && !g.takeaway) {
    const slots = [x - 154, x + 154, x - 308, x + 308].filter(
      (px) => px >= 79 && px <= 401,
    );
    bonuses = bonuses.slice(-slots.length);
    bonuses.forEach((b, i) => {
      b.x = slots[i];
    });
  }
  bonuses.push({ kind, amount, detail: details[kind] ?? "", x, y, life: 2.6 });
}

function drawBonus({ kind, amount, detail, x, y, life }: BonusLabel) {
  const age = 2.6 - life;
  const cy = Math.round(y + 5 * Math.max(0, 1 - age * 4) ** 2);
  c.save();
  c.globalAlpha = Math.min(1, life * 3);
  panel(x - 74, cy - 14, 148, 28, pine, "#123836");
  box(x - 72, cy - 12, 144, 13, amount ? gold : cream);
  guestIcon(x - 63, cy - 6, kind);
  text(
    kind === "business" ? "Business" : profiles[kind].name,
    x - 53,
    cy - 6,
    13,
    ink,
    "left",
  );
  text(
    amount ? "+" + amount + " bonus tips" : "No bonus",
    x + 68,
    cy - 6,
    13,
    ink,
    "right",
  );
  text(detail, x, cy + 7, 12, cream);
  if (amount && age < 0.65) {
    for (const side of [-1, 1]) {
      const px = x + side * (64 + age * 18),
        py = cy - 10 - age * 15;
      r(px - 3, py, 7, 1, gold);
      r(px, py - 3, 1, 7, gold);
      r(px - 1, py - 1, 3, 3, cream);
    }
  }
  c.restore();
}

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
  view = undefined;
  tourIntro = !!tour;
  confirmExit = false;

  shopping = choosingShift = false;
  shopTab = "Upgrades";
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
  bonuses = [];
  g.onOvenReady = (dest) => beep(dest === "Oven1" ? 880 : 1040);
  g.onPayment = (t, bonus) => {
    departures.leave(t);
    if (bonus !== undefined) showBonus(t, bonus);
  };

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
const dragLift = 25;
function dropTarget(x: number, y: number, party: Party) {
  const seat = at(x, y)?.seat;
  if (seat === "bar") return career.bar && !g.atBar ? seat : undefined;
  if (seat !== undefined && g.fits(seat, party)) return seat;
  // Guests float above the finger. Accept either end of that span near a
  // dining table, keeping the central aisle and other controls clear.
  if (
    (g.counter && !g.sushi) ||
    y < 90 ||
    y >= 247 ||
    (seat === undefined && at(x, y))
  )
    return;
  if (seat !== undefined && Math.abs(y - g.tables[seat].y) < 30) return;
  let closest: number | undefined;
  let distance = Infinity;
  for (const [i, t] of g.tables.entries()) {
    if (
      !g.fits(i, party) ||
      Math.abs(x - t.x) > 67 ||
      y < t.y - 44 ||
      y > t.y + dragLift + 28
    )
      continue;
    const d = Math.abs(y - dragLift / 2 - t.y);
    if (d < distance) {
      closest = i;
      distance = d;
    }
  }
  return closest;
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
      if (party.personality && at(x, y)?.action === party) {
        const { name, detail } = profiles[party.personality];
        g.message(name + " • " + detail);
        return;
      }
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
        ? Math.min(y - dragLift, g.tables[target].y - 54)
        : y - dragLift,
    ),
  );
  if (typeof target === "number" && (!g.counter || g.sushi)) {
    const t = g.tables[target];
    highlight(t.x - 51, t.y - 31, 102, 61, "#a4ff88");
  }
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
    person(
      cx - w / 2 + 10 + i * 12,
      cy + 8,
      party.id + i,
      0,
      time,
      false,
      party.personality,
      i,
    );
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
function highlight(
  x: number,
  y: number,
  w: number,
  h: number,
  color = "#fff37c",
) {
  for (const a of [0, 1])
    for (const b of [0, 1]) {
      r(x + a * (w - 10), y + b * (h - 3), 10, 3, color);
      r(x + a * (w - 3), y + b * (h - 10), 3, 10, color);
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
      if (g.sushi) return "Tap Booths to send the " + item.dish + " ticket";
      if (g.pizzeria && isPizza(item.dish))
        return g.nextOven
          ? "Tap a free oven to start the next pizza"
          : "Collect the pizza at the bell to free the oven";
      return "Tap Kitchen to send the " + item.dish + " ticket";
    case "Meal":
      if (g.sushi)
        return "Serve " + item.dish + " at booth " + (item.table + 1);
      if (g.pizzeria) return "Serve " + item.dish + " at a matching table";
      if (g.takeaway) return "Serve any highlighted " + item.dish + " order";
      return "Match " + item.dish + " to its picture at a table";
    case "Dishes":
      return "Tap Sink to drop off dirty dishes";
    case "Coffee":
      if (g.breakfast)
        return "Tap a cup order for +12 tips, or another guest for patience";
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
  text(current().name, 44, 10, 13, cream);
  text(
    tour
      ? "TOUR " + (tour.leg + 1) + " / " + mainRoute.length
      : "SHIFT " + (g.level + 1) + " / " + current().shifts.length,
    44,
    20,
    10,
    gold,
  );
  if (!tour) hit(4, 3, 80, 24, () => showMap());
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
  const width = Math.floor(132 / g.capacity);
  for (let i = 0; i < g.capacity; i++) {
    const h = g.hands[i],
      x = 258 + i * width;
    const center = x + Math.floor((width - 2) / 2);
    const selected =
      h?.type === "Coffee"
        ? !g.activeMeal
        : h?.type === "Meal" && h === g.activeMeal;
    panel(
      x,
      2,
      width - 3,
      25,
      selected ? gold : h ? cream : "#5e3030",
      selected ? "#df792e" : h ? "#d99a63" : "#492732",
    );
    if (h) {
      hit(x - 1, 0, width, 33, () => {
        if (h.type === "Meal") g.selectMeal(h);
        if (h.type === "Coffee") g.selectCoffee();
        g.message(itemHint(h));
      });
      if (
        h.type === "Ticket" &&
        g.combo(g.tables[h.table]) &&
        !g.tables[h.table].party?.comboCoffee
      ) {
        serviceIcon(center, 10, h.dish);
        text("+ cup", center, 21, 10, ink);
        continue;
      }
      if (g.takeaway && h.type === "Meal") {
        serviceIcon(center, 14, h.dish);
        continue;
      }
      if (g.capacity > 2) {
        serviceIcon(center, 13, "dish" in h ? h.dish : h.type);
        if (h.type === "Ticket") {
          box(x + 1, 3, 9, 10, pine);
          text("T", x + 5, 8, 10, cream);
        }
        if (selected) r(x + 3, 22, width - 9, 2, pine);
        continue;
      }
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
        text(dish, x + 41, 19, dish.length > 8 ? 11 : 13);
      } else text(h.type, x + 40, 14, 13);
    } else {
      // empty carrying slot
      oval(center, 14, 18, 4, "#c18055");
      oval(center, 14, 14, 2, "#733731");
      r(center - 1, 9, 2, 4, "#cb885c");
      r(center - 3, 10, 6, 2, "#cb885c");
    }
  }
  button(391, 5, 25, "?", () => openGuide());
  hit(390, 0, 28, 32, () => openGuide());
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
    if (party.personality) {
      const guest = profiles[party.personality];
      return guest.name + " • " + guest.hint + " • Drop at a highlighted spot";
    }
    if (g.takeaway)
      return g.tables.some((_, i) => g.fits(i, party))
        ? "Drop on a highlighted stool"
        : "All stools are busy";
    if (career.bar && !g.atBar)
      return "Drop at a highlighted table or the juice bar";
    return g.tables.some((_, i) => g.fits(i, party))
      ? "Drop at a highlighted table for " + party.size
      : "No free table fits • Release to cancel";
  }
  if (g.ttl > 0) return g.notice;
  if (g.sushi) {
    if (g.stock) return "Tap Belt to put your plate into circulation";
    const thirsty = g.tables.findIndex((t) => g.wantsTea(t));
    if (g.tea && thirsty >= 0)
      return (
        "Give tea to stool " + (thirsty + 1) + " for +10 tips and patience"
      );
    if (g.sushiPrep === 0)
      return "Sushi ready • Tap Kitchen to collect, then Belt";
    if (g.sushiPrep > 0 && thirsty >= 0)
      return "While the chef works, tap Tea bar then stool " + (thirsty + 1);
    if (g.sushiPrep > 0 && !g.hands.length)
      return "Chef rolling sushi • Collect it at Kitchen when ready";
    if (g.activeMeal) return itemHint(g.activeMeal);
    if (g.has("Ticket")) return "Tap Booths to send the kitchen your tickets";
    if (g.canCollect) return "Tap Booths to collect the meal for your table";
    if (g.line.some((p) => g.tables.some((_, i) => g.fits(i, p))))
      return "Drag the pair to an open booth";
    const waiting = g.tables.filter((t) => t.phase === "Hungry").length;
    const stillEating = g.tables.some(
      (t) =>
        t.capacity === 1 &&
        t.phase === "Eating" &&
        (t.plates ?? 0) < g.appetite(t),
    );
    if (!g.started || waiting + Number(stillEating) > g.belt.length)
      return "Tap Kitchen to start a plate • Cost returns when eaten";
    if (thirsty >= 0) return "Tap Tea bar then the cup request for +10 tips";

    if (
      g.belt.length &&
      !g.hands.length &&
      !g.tables.some((_, i) => g.action(i))
    )
      return "Diners help themselves • Keep the belt stocked";
  }
  if (
    g.takeaway &&
    g.line.length &&
    g.tables.some((_, i) => g.fits(i, g.line[0])) &&
    !g.activeMeal &&
    !g.nextPrep
  )
    return "Drag a dine-in guest to a free stool";
  if (g.busyTable !== -1) {
    const action =
      g.tables[g.busyTable].phase === "Paying"
        ? "Taking payment at"
        : "Collecting dishes from";
    return (
      action +
      (g.sushi || g.takeaway ? " spot " : g.counter ? " stool " : " table ") +
      (g.busyTable + 1) +
      "…"
    );
  }
  const oven = g.pizzeria ? g.nextOven : undefined;
  if (oven) {
    const order = g.ovenOrder(oven);
    if (order?.phase === "Ready")
      return (
        "Tap the " +
        (oven === "Oven1" ? "left" : "right") +
        " oven to collect " +
        order.dish
      );
    if (order?.burnt) return "Tap Remake to bake another pizza for free";
  }
  if (g.pizzeria && g.nextKitchen)
    return g.kitchenTickets.length
      ? "Tap Kitchen to send non-pizza orders"
      : "Tap Kitchen to collect " + g.readyMeals[0];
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
  if (g.nextPrep) {
    const t = g.stationOrder(g.nextPrep)!;
    return (
      "Tap " +
      g.nextPrep +
      " to " +
      (t.phase === "Ready" ? "collect order " : "start order ") +
      (g.tables.indexOf(t) + 1)
    );
  }
  if (oven) return "Tap a free oven to start the next order";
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
    if (i >= 0) {
      if (phase === "Clear" && g.moreCourses(g.tables[i]))
        return "Clear table " + (i + 1) + " to start the next course";
      return (
        (g.sushi || g.takeaway
          ? "Tap spot "
          : g.counter
            ? "Tap stool "
            : "Tap table ") +
        (i + 1) +
        " to " +
        verb
      );
    }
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
  const party =
    !g.counter && g.line.find((p) => g.tables.some((_, i) => g.fits(i, p)));
  if (party) return "Drag the party of " + party.size + " to a free table";
  if (
    g.breakfast &&
    g.readyCups &&
    g.free &&
    g.tables.some(
      (t) =>
        g.combo(t) &&
        !t.party?.comboCoffee &&
        ["Cooking", "Queued", "Eating"].includes(t.phase),
    )
  )
    return "Tap Coffee, then the stool with a cup for +12 bonus tips";
  if (g.tables.some((t) => t.phase === "Cooking"))
    return g.pizzeria && !g.cookingDish
      ? "Tap the oven when the pizza is ready"
      : g.takeaway
        ? "Preparing • Tap the station again when ready"
        : "Chef is cooking • Pick up at Kitchen when ready";
  if (
    career.coffee &&
    g.readyCups &&
    g.free &&
    g.tables.some(
      (t) => t.phase === "Eating" && t.party && t.party.patience < 65,
    )
  )
    return "Tap Coffee, then the table to refill patience while they eat";
  if (g.tables.some((t) => t.phase === "Eating"))
    return "Guests are eating • Visit again when they finish";
  if (g.counter && g.tables.some((t) => t.phase === "Walking"))
    return "Guests are walking to the counter";
  if (g.tables.some((t) => t.phase === "Walking" || t.phase === "Reading"))
    return "Guests are choosing • Wait for Take order";
  return g.done ? "Shift finished" : "Waiting for the next party";
}

const requests: Record<
  Exclude<Table["phase"], "Empty"> | "Coffee",
  [ServiceIcon, string]
> = {
  Walking: ["Clock", "Seating"],
  Hungry: ["Maki", "Hungry"],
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
// Keep each order directly above its stool, with a full-height touch target.
function counterSpot(t: Table, i: number, time: number, planned: Game) {
  const { x, party: p, phase } = t;
  const seconds = time / g.pace;
  table(t, seconds, career.venue, g.takeaway && i === 0);
  if (g.takeaway && i === 0 && p && phase === "Walking") {
    person(
      x,
      197 + (42 * t.time) / t.duration,
      p.id,
      Math.round(Math.sin(time * 14)),
      seconds,
      false,
      p.personality,
      0,
    );
  } else if (p && phase === "Walking") {
    const start = t.from + 12,
      down = (g.sushi ? 193 : 227) - start,
      across = x - 45;
    const distance =
      (down + across + (g.sushi ? 12 : 30)) * (1 - t.time / t.duration);
    person(
      45 + Phaser.Math.Clamp(distance - down, 0, across),
      start + Math.min(distance, down) - Math.max(0, distance - down - across),
      p.id,
      Math.round(Math.sin(time * 14)),
      seconds,
      false,
      p.personality,
      0,
    );
  }
  if (g.sushi) {
    const queued = g.stops.some((s) => s.dest === i);
    const live =
      !!planned.action(i) &&
      (planned.action(i) !== "Serve" || planned.activeMeal?.table === i) &&
      !planned.needsSpace(i) &&
      !queued;
    if (g.target === i) highlight(x - 29, 96, 58, 87);
    if (!p || phase === "Empty") badge(x, 108, "Seat " + (i + 1), false, 44);
    else {
      const [icon, request] = requests[phase];
      const eating = phase === "Hungry" || phase === "Eating";
      const tea = g.wantsTea(t);
      const label = queued
        ? "On route"
        : tea
          ? planned.tea
            ? "Give tea"
            : "Tea +10"
          : planned.needsSpace(i)
            ? "Tray full"
            : phase === "Clear"
              ? "Clear"
              : request;
      panel(
        x - 28,
        96,
        56,
        26,
        live ? gold : pine,
        live ? "#df792e" : "#14353b",
      );
      if (eating) {
        const consumed = t.plates ?? 0;
        text(
          consumed + " / " + g.appetite(t),
          x,
          104,
          14,
          live ? ink : phase === "Hungry" ? gold : cream,
        );
        if (tea) serviceIcon(x - 19, 104, "Tea");
        else if (phase === "Eating" && t.dish) serviceIcon(x - 20, 104, t.dish);
        else {
          oval(x - 20, 102, 12, 6, cream);
          oval(x - 20, 103, 8, 3, "#76918c");
        }
      } else {
        box(x - 25, 99, 11, 11, ink);
        text(String(i + 1), x - 20, 104, 11, cream);
        serviceIcon(x, 104, icon);
      }
      if (p.personality) guestIcon(x + 18, 104, p.personality);
      else if (p.fast) text("!", x + 18, 104, 14, live ? ink : gold);
      text(label, x, 115, label.length > 10 ? 10 : 11, live ? ink : cream);
      if (t.time > 0) bar(x - 20, 121, 40, 1 - t.time / t.duration, "#91cd65");
      if (phase !== "Walking" && phase !== "Clear" && phase !== "Clearing")
        patience(x, 181, p.patience);
    }
    hit(x - 30, 96, 60, 87, () => g.send(i), i);
    return;
  }
  if (g.target === i) highlight(x - 27, 129, 54, 71);
  if (g.takeaway && drag && g.fits(i, drag.party))
    highlight(x - 27, 124, 54, 78);
  if (!p)
    badge(
      x,
      140,
      g.takeaway ? (i === 0 ? "To go" : drag ? "Seat here" : "Seat") : "Open",
      !!drag && g.fits(i, drag.party),
      44,
    );
  else if (phase !== "Empty") {
    const [icon, label] = requests[phase];
    const queued = g.stops.some((s) => s.dest === i);
    const full = planned.needsSpace(i);
    const live =
      !!planned.action(i) &&
      (!g.takeaway ||
        planned.action(i) !== "Serve" ||
        planned.activeMeal?.dish === t.dish) &&
      !queued &&
      !full &&
      phase !== "Paying" &&
      phase !== "Clearing";
    const food =
      t.dish && !["Clear", "Clearing", "Pay", "Paying"].includes(phase);
    const combo =
      g.combo(t) && !["Walking", "Paying", "Clear", "Clearing"].includes(phase);
    const broughtPlate = phase === "Eating" || phase === "Pay";
    const title = queued
      ? "On route"
      : g.takeaway && live && planned.action(i) === "Serve"
        ? i === 0
          ? "Hand over"
          : "Serve"
        : g.takeaway && phase === "Ticket"
          ? "To " + t.dish
          : g.takeaway && phase === "Ready"
            ? "Pick up"
            : g.takeaway && phase === "Cooking"
              ? "Preparing"
              : combo && planned.action(i) === "Coffee"
                ? "Give coffee"
                : combo && phase === "Eating"
                  ? p.comboCoffee
                    ? "Combo +12"
                    : "Add coffee"
                  : full
                    ? "Tray full"
                    : phase === "Clear"
                      ? "Clear spot"
                      : phase === "Serve"
                        ? g.takeaway
                          ? i === 0
                            ? "Hand over"
                            : "Serve"
                          : "Serve"
                        : label;
    panel(
      x - 27,
      120,
      54,
      26,
      live ? gold : pine,
      live ? "#df792e" : "#14353b",
    );
    box(x - 24, 124, 11, 10, ink);
    text(String(i + 1), x - 19, 129, 11, cream);
    if (combo && t.dish) {
      serviceIcon(x - 4, 128, t.dish);
      serviceIcon(x + 15, 128, "Coffee");
      for (const [a, delivered] of [
        [x - 4, broughtPlate],
        [x + 15, p.comboCoffee],
      ] as const) {
        if (delivered) {
          box(a - 7, 121, 15, 14, pine);
          for (let k = 0; k < 4; k++) r(a - 5 + k, 127 + k, 2, 2, "#b6f593");
          for (let k = 0; k < 7; k++) r(a - 2 + k, 130 - k, 2, 2, "#b6f593");
        }
      }
    } else serviceIcon(x, 128, food ? t.dish! : icon);
    text(title, x, 139, title.length > 10 ? 10 : 11, live ? ink : cream);
    if (combo) {
      if (p.comboCoffee) serviceIcon(x - 15, 158, "Coffee");
    } else if (p.personality) guestIcon(x + 18, 129, p.personality);
    else if (p.fast) text("!", x + 18, 129, 14, live ? ink : gold);
    if (t.time > 0) bar(x - 19, 145, 38, 1 - t.time / t.duration, "#91cd65");
    if (phase === "Eating" && t.dish) serviceIcon(x, 162, t.dish);
    if (phase === "Clear" || phase === "Clearing")
      serviceIcon(x, 162, "Dishes");
    else if (phase !== "Walking") patience(x, 202, p.patience);
  }
  hit(x - 28, 109, 56, 101, () => g.send(i), i);
}
function dining(t: Table, i: number, time: number, planned: Game) {
  const { x, y, party: p, phase } = t;
  if (!g.open(i)) return;
  if (g.counter && t.capacity === 1) return counterSpot(t, i, time, planned);
  const paid = !g.moreCourses(t) && (phase === "Clear" || phase === "Clearing");
  table(t, time / g.pace, career.venue);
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
          false,
          p.personality,
          j,
        );
      }
    }
    const action = planned.action(i);
    // Keep the visible request tied to the table. The route forecasts
    // what can be queued next, which can be several steps ahead of it.
    const queued = g.stops.some((stop) => stop.dest === i);
    const offeringCoffee = action === "Coffee" && !queued;
    const [icon, request] = offeringCoffee ? requests.Coffee : requests[phase];
    const label =
      g.sushi && phase === "Ticket"
        ? "To booths"
        : g.sushi && phase === "Ready"
          ? "Pick up"
          : !g.pizzeria || !isPizza(t.dish) || offeringCoffee
            ? request
            : phase === "Ticket"
              ? "To oven"
              : phase === "Ready"
                ? "Pick up"
                : t.burnt
                  ? "Remake"
                  : request;
    const dish = t.dish;
    const serving =
      dish &&
      (g.pizzeria
        ? action === "Serve" && planned.activeMeal?.dish === dish
        : phase === "Serve");
    const blocked = planned.needsSpace(i);
    const actionable =
      !!action &&
      !blocked &&
      !drag &&
      !queued &&
      phase !== "Paying" &&
      (action !== "Serve" || !!serving);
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
      foodPhase && dish && !offeringCoffee ? dish : icon,
      offeringCoffee
        ? label
        : serving
          ? g.pizzeria
            ? "Serve"
            : dish === "Party cake"
              ? "Serve cake"
              : "Serve " + dish
          : phase === "Clear" && !paid
            ? p.personality === "birthday" && (t.course ?? 1) === g.courses
              ? "Cake next"
              : "Next course"
            : phase === "Eating" &&
                p.personality === "influencer" &&
                t.duration - t.time < 1.5
              ? "Photo"
              : label,
      actionable,
      i + 1,
    );
    if (queued) badge(x, y + 3, "On route", false, 42);
    else if (blocked && !drag) badge(x, y + 3, "Tray full", false, 42);
    if (!paid) {
      if (g.courseCount(t) > 1)
        badge(
          x - 44,
          y + 17,
          (t.course ?? 1) + "/" + g.courseCount(t),
          true,
          25,
        );
      patience(x, y + 16, p.patience);
      if (p.personality) {
        panel(x - 66, y - 35, 18, 18, cream, "#c68b57");
        guestIcon(x - 57, y - 26, p.personality);
      }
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
function prepStations(planned?: Game, snapshot = career) {
  for (const dish of truckDishes) {
    const x = stations[dish],
      t = planned ? g.stationOrder(dish) : undefined,
      phase = t?.phase;
    const n = t ? g.tables.indexOf(t) + 1 : 0;
    const ready = phase === "Ready",
      busy = phase === "Cooking";
    const active = planned && typeof planned.plan(dish) !== "string";
    const label = ready
      ? "Pick up " + n
      : busy
        ? "Prep " + n + " • " + Math.ceil(t!.time / g.pace) + "s"
        : n
          ? "Start " + n
          : "Idle";
    const edge = snapshot.finishes.includes("windows") ? "#ffeb71" : ink;
    panel(x - 44, 46, 88, 40, snapshot.windows ? "#1a4c46" : "#513c3b", edge);
    box(x - 41, 49, 26, 32, snapshot.windows ? "#3f8274" : "#765649");
    serviceIcon(x - 28, 65, dish);
    text(dish === "Taco" ? "Tacos" : dish, x + 13, 56, 14, cream);
    box(
      x - 13,
      64,
      54,
      17,
      active ? (ready ? "#a5e287" : gold) : busy ? "#943c25" : "#342536",
    );
    text(label, x + 14, 72, 12, active ? ink : cream);
    if (busy) bar(x - 40, 81, 80, 1 - t!.time / t!.duration, "#95de71");
    if (!planned) continue;
    if (g.target === dish) highlight(x - 44, 46, 88, 40);
    hit(x - 46, 36, 92, 60, () => g.send(dish));
  }
}
// Keep the action above the server's head, even at the pickup point.
function pizzaStations(planned?: Game, snapshot = career, time = 0) {
  for (const dest of ["Oven1", "Oven2", "Kitchen"] as const) {
    const x = g.stationX(dest);
    const kitchen = dest === "Kitchen";
    const title = kitchen ? "Kitchen" : dest === "Oven1" ? "Oven 1" : "Oven 2";
    if (dest === "Oven2" && !snapshot.secondOven) {
      box(x - 32, 34, 64, 48, "#704436");
      for (let y = 36; y < 80; y += 9) box(x - 30, y, 60, 10, "#986146");
      panel(x - 26, 43, 52, 27, cream, "#cf9361");
      text(title, x, 51, 13);
      text("Upgrades", x, 62, 11, pine);
      if (planned)
        hit(x - 33, 32, 66, 58, () =>
          g.message("Buy a second oven in Upgrades between shifts"),
        );
      continue;
    }
    const onRoute = planned && g.stops.some((s) => s.dest === dest);
    const active = planned && typeof planned.plan(dest) !== "string";
    const live = planned && !kitchen ? g.ovenOrder(dest) : undefined;
    const occupied = live?.oven === dest;
    const order = kitchen
      ? undefined
      : occupied
        ? live
        : planned?.ovenOrder(dest);
    const alternate =
      dest === "Oven2" && order && order === planned?.ovenOrder("Oven1");
    const baking = order?.phase === "Cooking";
    const remaining = order?.burnRemaining;
    const urgent = remaining !== undefined && remaining <= 3;
    const ready = kitchen
      ? planned && g.readyMeals.length > 0
      : order?.phase === "Ready";
    const cooking =
      kitchen && planned
        ? g.tables.find((t) => t.phase === "Cooking" && !t.oven)
        : undefined;
    const dish = kitchen
      ? planned &&
        (g.readyMeals[0] ?? cooking?.dish ?? planned.kitchenTickets[0]?.dish)
      : !alternate
        ? order?.dish
        : undefined;
    let label = title;
    if (ready)
      label =
        remaining === undefined
          ? "Pick up"
          : "Pick up " + Math.ceil(remaining) + "s";
    else if (onRoute) label = "On route";
    else if (kitchen && planned?.kitchenTickets.length) label = "Send tickets";
    else if (cooking) label = "Prep " + Math.ceil(cooking.time / g.pace) + "s";
    else if (baking) label = "Bake " + Math.ceil(order.time / g.pace) + "s";
    else if (alternate) label = "Use here";
    else if (order) label = order.burnt ? "Remake" : "Start";
    const stone = snapshot.roof ? "#f5b269" : "#a86951";
    box(x - 32, 34, 64, 48, kitchen ? pine : stone);
    box(
      x - 30,
      36,
      60,
      16,
      urgent
        ? "#bb3025"
        : ready
          ? "#a4e57c"
          : active
            ? gold
            : kitchen
              ? "#31675b"
              : "#61323b",
    );
    text(label, x, 44, 13, urgent || (!ready && !active) ? cream : ink);
    if (!kitchen && !dish) {
      box(x - 28, 58, 56, 22, "#341f32");
      box(x - 21, 53, 42, 26, "#341f32");
      r(x - 26, 59, 52, 19, "#341f32");
      ovenFire(x, 78, time, false);
    } else if (kitchen) {
      kitchenCook(x - 14, 79, time, !!cooking);
    } else {
      box(x - 30, 56, 30, 24, "#341f32");
      box(x - 26, 52, 22, 27, "#341f32");
      r(x - 28, 57, 26, 19, "#341f32");
      ovenFire(x - 15, 78, time, baking);
    }
    if (kitchen || dish)
      box(x + 1, 53, 29, 27, kitchen ? "#16453f" : "#623139");
    if (dish) serviceIcon(x + 15, kitchen ? 65 : 63, dish);
    if (order && !alternate) {
      const index = (occupied ? g : planned!).tables.indexOf(order);
      text("Table " + (index + 1), x + 15, 74, 10, cream);
    } else if (kitchen && !dish) serviceIcon(x + 15, 65, "Pot");
    const timed = baking ? order : cooking;
    if (timed) bar(x - 28, 50, 56, 1 - timed.time / timed.duration, gold);
    if (remaining !== undefined)
      bar(x - 28, 50, 56, remaining / burnSeconds, urgent ? "#ff6339" : gold);
    if (ready || onRoute) highlight(x - 32, 34, 64, 48);
    if (planned) hit(x - 33, 32, 66, 58, () => g.send(dest));
  }
}
function counters(planned: Game, time: number) {
  if (g.takeaway) return prepStations(planned);
  if (g.sushi) return sushiStations(planned, time);
  for (const station of ["Coffee", "Kitchen", "Sink"] as const) {
    if (station === "Kitchen" && (g.pizzeria || g.sushi)) continue;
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
              ? Math.min(planned.free, planned.readyMeals.length) + " meals"
              : planned.readyMeals[0]),
        ];
    }
    if (station === "Sink" && planned.has("Dishes"))
      request = ["Dishes", "Drop dishes"];
    if (request) {
      // Keep the chef visible when another meal is ready for collection.
      const labelX = cooking && !g.sushi ? 194 : x;
      sign(labelX, 49, request[0], station + " • " + request[1], true);
      hit(x - 58, 33, 118, 64, () => g.send(station));
      if (cooking) hit(labelX - 62, 39, 124, 20, () => g.send(station));
    } else {
      const covered =
        Math.abs(g.server.x - x) < 37 && g.server.y < (g.sushi ? 145 : 117);
      const y = covered ? 49 : 82;
      const labelX = cooking && covered ? 231 : x;
      const refilling = station === "Coffee" && g.coffeeRemaining > 0;
      badge(
        labelX,
        y,
        station === "Coffee" && career.coffee === 3 && g.readyCups
          ? g.readyCups + " / 2 cups"
          : refilling
            ? "Brew " + Math.ceil(g.coffeeRemaining) + "s"
            : station === "Coffee"
              ? "Coffee ready"
              : station === "Sink" && g.autoWash
                ? g.autoCollect
                  ? "Auto clear"
                  : "Auto wash"
                : station,
        station === "Coffee" &&
          planned.readyCups > 0 &&
          !!planned.free &&
          typeof planned.plan("Coffee") !== "string",
        station === "Coffee" ? 62 : 54,
      );
      if (refilling)
        bar(
          x - 24,
          y + 9,
          48,
          Math.max(0, 1 - g.coffeeRemaining / g.brewSeconds),
          "#91cd65",
        );
      hit(x - 34, 33, 68, 64, () => g.send(station));
      if (labelX !== x) hit(labelX - 27, y - 9, 54, 18, () => g.send(station));
    }
    if (g.target === station) highlight(x - 31, 60, 62, 33);
  }
  if (g.pizzeria) pizzaStations(planned, career, time);
}

// Show the live balance and timer while highlighting actions that can be queued.
function sushiStations(planned: Game, time: number) {
  function control(
    dest: "PrepSushi" | "Belt" | "Kitchen" | "Tea" | "Sink",
    w: number,
    title: string,
    detail: string,
    icon: ServiceIcon,
    active: boolean,
  ) {
    const x = g.stationX(dest);
    const fill = active ? ink : cream;
    panel(
      x - w / 2,
      34,
      w,
      26,
      active ? gold : pine,
      active ? "#df792e" : "#14353b",
    );
    serviceIcon(x - w / 2 + 10, 47, icon);
    text(title, x + 8, 41, 13, fill);
    text(detail, x + 8, 53, 11, fill);
    if (g.target === dest) highlight(x - w / 2, 34, w, 26);
    hit(x - w / 2 - 2, 32, w + 4, 63, () => g.send(dest));
  }
  panel(7, 33, 71, 20, pine, "#133535");
  coin(16, 43);
  text("Budget " + g.ingredients, 48, 43, 12, gold);
  const full = planned.belt.length >= planned.beltCapacity;
  control(
    "Belt",
    76,
    planned.stock ? "Load belt" : "Belt",
    g.belt.length + " / " + g.beltCapacity + " plates",
    planned.stock ? planned.nextSushi : "Dishes",
    !!planned.stock && !full,
  );
  const making = g.sushiPrep > 0;
  const ready = g.sushiPrep === 0;
  const detail = making
    ? "Rolling " + Math.ceil(g.sushiPrep) + "s"
    : ready
      ? "Collect"
      : planned.stock
        ? "To belt"
        : full
          ? "Belt full"
          : "Make • " + plateCost;
  control(
    "PrepSushi",
    86,
    "Kitchen",
    detail,
    g.nextSushi,
    !making && !planned.stock && !full,
  );
  if (making) {
    bar(174, 59, 76, 1 - g.sushiPrep / g.sushiPrepSeconds, "#91cd65");
    // A bamboo rolling mat moves over the rice while the chef prepares a plate.
    box(188, 69, 32, 12, "#4c6542");
    r(191, 71, 26, 8, cream);
    r(191, 74, 26, 2, "#f07856");
    const width = 3 + Math.round(11 * (1 - Math.cos(time * 10)));
    for (let i = 0; i < width; i += 3) r(189 + i, 68, 2, 14, "#d39352");
  } else if (ready) {
    oval(204, 73, 25, 8, cream);
    serviceIcon(204, 72, g.nextSushi);
  }
  if (career.tables >= 5) {
    const tickets = planned.kitchenTickets.length > 0;
    control(
      "Kitchen",
      72,
      "Booths",
      tickets
        ? "Send ticket"
        : planned.canCollect
          ? "Pick up"
          : g.cookingDish
            ? "Cooking"
            : "Orders",
      planned.readyMeals[0] ?? g.cookingDish ?? "Ticket",
      tickets || planned.canCollect,
    );
  }
  const wants = planned.tables.some((t) => planned.wantsTea(t));
  control(
    "Tea",
    58,
    "Tea bar",
    planned.tea ? "In hand" : wants ? "Serve" : "Tea",
    "Tea",
    wants && !planned.tea,
  );
  control(
    "Sink",
    76,
    "Sink",
    planned.has("Dishes")
      ? "Drop dishes"
      : g.autoCollect
        ? "Auto clear"
        : g.autoWash
          ? "Auto wash"
          : "Wash",
    "Dishes",
    planned.has("Dishes"),
  );
}
function stopLabel(stop: Stop) {
  if (stop.dest === "PrepSushi")
    return stop.action === "Send" ? "Make sushi" : "Get sushi";
  if (g.sushi && stop.dest === "Kitchen") return "Booths";
  if (typeof stop.dest === "number") return stop.action + " " + (stop.dest + 1);
  if (stop.action === "Pickup" && stop.dest === "Kitchen") return "Pick up";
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
      person(
        443 + (i - (party.size - 1) / 2) * 13,
        142,
        party.id + i,
        0,
        time,
        false,
        party.personality,
        i,
      );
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
// Render after the section so its controls cannot receive touches through the overlay.
function introduce(section: Section) {
  if (!needsIntro(section, guided, seenSections)) return;
  buttons.length = 0;
  sectionIntro(section, career, button, () => {
    if (!seenSections.includes(section)) seenSections.push(section);
  });
}
function draw(time: number) {
  buttons.length = 0;
  if (help) {
    handbook(
      topic,
      (n) => (topic = n),
      guided,
      () => {
        guided = !guided;
      },
      () => (help = false),
      button,
      g.breakfast,
      g.takeaway,
      g.pizzeria,
      g.sushi,
    );
    return;
  }
  if (reviewPage !== undefined) {
    reviewBoard(
      reviewVenue,
      reports,
      reviewPage,
      (n) => (reviewPage = n),
      () => {
        reviewPage = undefined;
        sampleReviews = false;
      },
      button,
      time / g.pace,
      sampleReviews,
    );
    introduce("Reviews");
    return;
  }
  if (guide) {
    guestGuide(g, guestIntro, time / g.pace);
    button(
      349,
      233,
      103,
      guestIntro ? "Start shift" : "Back to shift",
      () => {
        guide = false;
        guestIntro = false;
      },
      true,
    );
    return;
  }
  if (view) {
    district(
      career,
      view,
      {
        go: (next) => (view = next),
        back: () => (view = undefined),
        enter: enterVenue,
        tour: launchTour,
        button,
        hit,
      },
      time / g.pace,
      !shopping && g.started && !g.done,
    );
    return;
  }
  if (shopping && comparison) {
    emptyRoom(comparison);
    if (comparison.bar) juiceCounter(false, false);
    panel(0, 0, 480, 32, pine, "#133535");
    if (preview) {
      const item = preview;
      text(item.name, 12, 15, 17, gold, "left");
      button(
        180,
        5,
        85,
        "Today",
        () => compareRoom(career),
        comparison === career,
      );
      button(
        270,
        5,
        96,
        "Preview",
        () => inspectProject(item),
        comparison !== career,
      );
      button(372, 5, 98, "Back to shop", () => compareRoom());
      panel(0, 246, 480, 24, pine, "#133535");
      text(
        career.coins +
          " coins    •    " +
          item.cost +
          " to install    •    +" +
          (item.finish ? finishBonus : repairBonus) +
          " per win",
        12,
        258,
        13,
        cream,
        "left",
      );
      if (item.available)
        button(
          355,
          247,
          113,
          "Buy  " + item.cost,
          () => {
            if (buyProject(career, item)) compareRoom();
          },
          true,
        );
      else
        text(
          "Need " + (item.cost - career.coins) + " more",
          464,
          258,
          13,
          gold,
          "right",
        );
      return;
    }
    text(current().name, 12, 15, 17, gold, "left");
    button(
      180,
      5,
      102,
      "Opening day",
      () => compareRoom(newCareer(career.venue)),
      comparison !== career,
    );
    button(
      288,
      5,
      78,
      "Today",
      () => compareRoom(career),
      comparison === career,
    );
    button(372, 5, 98, "Back to shop", () => compareRoom());
    const count = repairCount(comparison);
    panel(0, 247, 480, 23, pine, "#133535");
    text(
      count +
        " / " +
        repairs.length +
        " repairs   •   " +
        comparison.tables +
        " " +
        (comparison.tables === 1
          ? capacityName().slice(0, -1)
          : capacityName()),
      12,
      258,
      13,
      cream,
      "left",
    );
    text(
      comparison.finishes.length +
        " / 4 finishes   •   " +
        "+" +
        restorationIncome(comparison) +
        " coins per win",
      467,
      258,
      13,
      gold,
      "right",
    );
    return;
  }
  if (shopping && showcase) {
    emptyRoom();
    if (!g.takeaway && !g.pizzeria) chef(time / g.pace);
    server(264, g.counter ? 120 : 177, 0, time / g.pace);
    panel(0, 0, 480, 34, pine, "#133535");
    text(current().name + " • Fully restored!", 14, 16, 19, gold, "left");
    text(
      repairCount(career) +
        " repairs   •   " +
        career.tables +
        " " +
        capacityName(),
      465,
      16,
      14,
      cream,
      "right",
    );
    panel(0, 218, 480, 52, pine, "#133535");
    const result = standing(career, career.venue);
    text(
      result.completed + " shifts complete   •   " + result.stars + " stars",
      14,
      233,
      15,
      cream,
      "left",
    );
    const options = availableVenues(career);
    const next =
      options.find((i) => prerequisite(i) === career.venue) ?? options[0];
    text(
      next === undefined
        ? current().name + " restored • Back to town"
        : "Visit " +
            venues[next].name +
            " • " +
            venues[next].price +
            " coins" +
            (options.length > 1 ? " or explore town" : ""),
      14,
      252,
      13,
      gold,
      "left",
    );
    button(263, 233, 90, "Shop", () => (showcase = false));
    button(
      360,
      233,
      106,
      "Town map",
      () => {
        showcase = false;
        showMap(next);
      },
      true,
    );
    return;
  }
  if (shopping && designing) {
    design();
    introduce("Furnish");
    return;
  }
  const seconds = time / g.pace;
  if (!g.takeaway && !g.pizzeria)
    chef(
      seconds,
      g.tables.find((t) => t.phase === "Cooking"),
    );
  if (career.bar) drawBar(seconds);
  if (g.sushi && career.tables >= 5) badge(42, 43, "Waiting", false, 64);
  if (g.takeaway) {
    panel(8, 33, 68, 21, pine, ink);
    text("Dine in", 42, 43, 14, cream);
    if (g.started || g.pickupLine.length) {
      panel(88, 209, 182, 36, "#453241", ink);
      text("To go", 111, 221, 13, gold);
      text("Line", 111, 233, 11, cream);
      if (!g.pickupLine.length) text("No one waiting", 194, 227, 12, cream);
      g.pickupLine.forEach((p, i) => {
        const x = 138 + 33 * i;
        person(x, 237, p.id, 0, seconds, false, p.personality, 0);
        patience(x, 239, p.patience);
      });
    }
  }
  button(7, 56, 71, "Guests  ?", () => (guide = true));
  g.line.forEach((p, i) => {
    const y = 101 + i * 42;
    if (
      (!g.counter || g.takeaway || (g.sushi && p.size === 2)) &&
      (drag ? p === drag.party : !g.started)
    )
      highlight(10, y - 20, 65, 39);
    for (let j = 0; j < p.size; j++)
      person(
        29 + (j - (p.size - 1) / 2) * (p.size > 2 ? 8 : 14),
        y + 10 - (j % 2) * 2,
        p.id + j,
        0,
        seconds,
        false,
        p.personality,
        j,
      );
    const selected = drag?.party === p;
    badge(63, y + 5, "×" + p.size, p.fast || selected, 21);
    if (p.personality) guestIcon(63, y - 10, p.personality);

    if (p.fast) text("!", 13, y - 12, 14, gold);
    patience(40, y + 11, p.patience);
    if (!g.counter || g.takeaway || (g.sushi && p.size === 2))
      hit(5, y - 21, 75, 42, p);
  });
  if (!g.started && !drag && !g.counter) arrow(36, 77 + Math.sin(time * 4) * 2);
  const planned = g.forecast();
  counters(planned, seconds);
  if (g.counter && !g.sushi) counterSurface(career.tables, career);
  else if (!g.counter) g.tables.forEach((t, i) => dining(t, i, time, planned));
  for (const guest of departures.walkers) {
    person(
      guest.x,
      guest.y,
      guest.id,
      Math.round(Math.sin(guest.distance / 6)),
      seconds,
      false,
      guest.personality,
      guest.member,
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
  if (g.sushi && g.tea) serviceIcon(x + 15, y - 14, "Tea");
  if (g.sushi && g.stock) {
    oval(x - 15, y - 11, 19, 7, cream);
    serviceIcon(x - 15, y - 14, g.nextSushi);
  }
  if (g.sushi) sushiCounter(career, seconds);
  if (g.counter) g.tables.forEach((t, i) => dining(t, i, time, planned));
  if (g.sushi) {
    for (const plate of g.belt) {
      const { x, y } = g.beltPosition(plate);
      oval(x, y - 4, 21, 10, ink);
      oval(x, y - 4, 19, 8, cream);
      serviceIcon(x, y - 4, plate.dish);
    }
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
  bonuses.forEach(drawBonus);
  hud();
  panel(3, 248, 474, 20, pine, "#183b3b");
  const step = firstOrder(g, guided, career.completed);
  if (g.stops.length) queueBar();
  else {
    box(6, 250, 42, 16, g.ttl > 0 ? "#ff9865" : gold);
    text(
      g.ttl > 0
        ? "TIP"
        : step !== undefined
          ? "GOAL"
          : g.busyTable !== -1
            ? "NOW"
            : "NEXT",
      27,
      258,
      12,
    );
    text(
      step !== undefined && g.ttl <= 0
        ? "Reach " + g.shift.goal + " points   •   Time waits for your tap"
        : hint(),
      54,
      258,
      12,
      cream,
      "left",
    );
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
  if (step !== undefined && !shopping && !paused && !tour) {
    const kitchen = step === 1 || step === 2;
    const x = kitchen ? 264 : step === 6 ? 409 : 138;
    const y = kitchen || step === 6 ? 34 : 105;
    arrow(x, y + Math.sin(seconds * 5) * 2);
    if (kitchen || step === 6) highlight(x - 64, 37, 128, 24);
    else highlight(x - 29, 117, 58, 87);
    coach(step, g.tables[0].dish, () => (guided = false), button);
  } else if (!g.started && !drag && !shopping && !tour) {
    if (g.sushi) {
      if (career.tables < 5) {
        panel(97, 187, 265, 55, pine, "#133535");
        text("Kitchen • Make, collect, then load Belt", 229, 198, 14, gold);
        text(
          "Start with " +
            sushiBudget +
            " coins • Each plate costs " +
            plateCost +
            " until eaten",
          229,
          214,
          12,
          cream,
        );
        text(
          "Keep the balance on a win • Tea earns +10 tips",
          229,
          229,
          12,
          cream,
        );
      }
    } else if (g.counter) {
      if (!g.pickupLine.length) {
        panel(170, 211, 193, 35, pine, "#133535");
        const brief = g.takeaway
          ? [
              "Two lines • One truck",
              "Drag diners. Spot 1 fills automatically.",
            ]
          : g.breakfast
            ? [
                "Bus combo • +12 tips",
                "Either order works. Coffee is optional.",
              ]
            : guided && g.level > 0
              ? briefings[g.level]
              : undefined;
        text(brief ? brief[0] : "Counter service", 266, 220, 14, gold);
        text(
          brief
            ? brief[1]
            : g.tables[0].phase === "Pay"
              ? g.tables[0].party?.personality === "regular"
                ? "Tap Take payment for a loyalty bonus."
                : "Tap Take payment to finish service."
              : g.tables[0].phase === "Walking"
                ? "Guests walk to a free stool."
                : "Tap Take order, then tap Kitchen.",
          266,
          235,
          12,
          cream,
        );
      }
    } else if (g.pizzeria && career.tables === 2) {
      panel(103, 186, 321, 39, pine, "#133535");
      text(
        g.level ? "Watch the pizza countdown" : "First bake • No burn risk",
        263,
        197,
        15,
        gold,
      );
      text(
        g.level
          ? "Collect pizzas within " +
              burnSeconds +
              "s or tap Remake to bake again."
          : "Send pizzas to the oven and all other tickets to Kitchen.",
        263,
        213,
        13,
        cream,
      );
    } else if (g.courses > 1) {
      panel(117, 40, 246, 27, pine);
      text(
        g.courses + " courses • Clear between courses, then take payment",
        240,
        53,
        12,
        cream,
      );
    }
  }
  if (!g.started && g.counter && !shopping && !tour)
    button(
      g.sushi && career.tables >= 5 ? 221 : 367,
      g.sushi
        ? 216
        : guided && !career.completed && !g.breakfast && !g.takeaway
          ? 174
          : 216,
      82,
      "Town map",
      () => showMap(),
    );
  drawDrag(seconds);
  if (
    tourIntro ||
    paused ||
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
  if (tour && (tourIntro || confirmExit || (g.done && !paused))) {
    panel(78, 39, 324, 192);
    text(
      confirmExit
        ? "Leave the Grand Tour?"
        : tourIntro
          ? "Grand Tour    " + (tour.leg + 1) + " / " + mainRoute.length
          : "Tour over",
      240,
      65,
      21,
      pine,
    );
    text(current().name + "   •   " + g.shift.name, 240, 92, 17);
    text(
      "Total " + tour.score + "   •   Best " + career.tourBest,
      240,
      114,
      14,
    );
    if (tourIntro) {
      text(
        "Goal " +
          g.shift.goal +
          "    •    " +
          (g.counter
            ? "Counter service"
            : g.courses === 1
              ? "Table service"
              : g.courses + " courses"),
        240,
        137,
        14,
      );
      text("One attempt. Tour scores replace coin rewards.", 240, 158, 12);
      button(119, 185, 96, "Leave", openShop);
      button(223, 185, 138, "Start service", () => (tourIntro = false), true);
    } else if (confirmExit) {
      text("This ends your run. Your restaurants are safe.", 240, 143, 13);
      button(119, 185, 108, "Leave tour", openShop);
      button(235, 185, 126, "Keep playing", () => (confirmExit = false), true);
    } else {
      text(
        "Scored " +
          g.score +
          " of " +
          g.shift.goal +
          ". Try again from Penny's.",
        240,
        143,
        13,
      );

      button(119, 185, 108, "Return to shop", openShop);
      button(235, 185, 126, "Restart tour", launchTour, true);
    }
    return;
  }
  if (deleting) {
    panel(93, 61, 294, 145);
    text("Delete entire career?", 240, 86, 22, "#a1332d");
    text("This removes all shifts, coins and upgrades", 240, 114, 13);
    text("from this device. You cannot undo it.", 240, 131, 13);
    button(248, 161, 108, "Keep save", () => (deleting = false), true);
    button(122, 161, 108, "Delete save", () => {
      if (!demo && !storage.clear()) {
        deleting = false;
        return;
      }
      tour = null;
      ({
        career,
        guided,
        seenSections,
        muted,
        music: musicEnabled,
      } = fresh(0, true));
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
    if (shopTab !== "Upgrades") introduce(shopTab);
    else if (career.venue === 0 && career.completed > 0) introduce("Counter");
    return;
  }
  panel(94, 39, 292, 192);
  text(paused ? "Shift paused" : "Try again", 240, 60, 22, pine);
  if (!tour) button(301, 48, 74, "Town map", () => showMap());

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
      : demo
        ? "Preview • Progress resets on reload"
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
  if (tour) button(238, 166, 114, "Leave tour", () => (confirmExit = true));
  else button(238, 166, 114, "Delete save", () => (deleting = true));
  if (paused) {
    if (tour)
      text(
        "Leg " + (tour.leg + 1) + " / " + mainRoute.length,
        178,
        201,
        14,
        pine,
      );
    else if (canStartShift(career, g.level))
      button(128, 191, 99, "Restart shift", () => start(g.level));
    else button(128, 191, 99, "Quit to shop", openShop);
    button(238, 191, 114, "Resume", () => (paused = false), true);
  } else {
    if (!canStartShift(career, g.level)) {
      button(128, 191, 224, "Upgrades", openShop, true);
      return;
    }
    if (career.completed) {
      button(105, 191, 85, "Choose shift", () => (choosingShift = true));
      button(195, 191, 90, "Equipment", () => {
        openShop();
        shopTab = "Equipment";
      });
      button(290, 191, 84, "Retry", () => start(g.level), true);
    } else button(183, 191, 114, "Retry", () => start(g.level), true);
  }
}

let designing = false;
let choice: Accent | number | undefined;
// The opening-day view never replaces the live career or its saved progress.
let comparison: Career | undefined;
let preview: RoomProject | undefined;
function inspectProject(item: RoomProject) {
  preview = item;
  compareRoom(previewRoom(career, item));
}
function compareRoom(snapshot?: Career) {
  if (!snapshot) preview = undefined;
  comparison = snapshot;
  backgroundDirty = true;
}
function emptyRoom(snapshot = career) {
  if (g.takeaway) prepStations(undefined, snapshot);
  if (g.pizzeria) pizzaStations(undefined, snapshot);
  if (g.sushi) sushiCounter(snapshot, 0);
  else if (g.counter) counterSurface(snapshot.tables, snapshot);
  for (let i = 0; i < snapshot.tables + Number(g.takeaway); i++)
    table(
      { ...g.tables[i], phase: "Empty", party: undefined },
      0,
      career.venue,
    );
}
function design() {
  emptyRoom();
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
  if (!g.counter) {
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
  }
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
        : "Pick décor above or tap a piece to move it.";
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

let shopTab: "Upgrades" | "Projects" | "Equipment" =
  demoName === "gear"
    ? "Equipment"
    : demoName?.startsWith("finishes")
      ? "Projects"
      : "Upgrades";
function openShop() {
  receipt = null;
  tour = null;
  view = undefined;
  shopTab = "Upgrades";
  tourIntro = confirmExit = designing = false;
  backgroundDirty = true;
  paused = choosingShift = false;
  shopping = true;
  g = new Game(nextLevel(career), career);
  departures = new Departures();
  connectGame();
}
function repairTarget(level: number) {
  const count = requiredRepairs(level);
  return count + (count === 1 ? " repair" : " repairs");
}
function shiftPicker() {
  const { shifts, wage } = current();
  panel(48, 10, 384, 249);
  panel(55, 17, 370, 38, pine, "#14383a");
  text("Choose a shift", 68, 30, 18, cream, "left");
  text(current().name, 210, 30, 14, gold, "left");
  text(
    "Win a replay for " +
      (wage + restorationIncome(career)) +
      "+ coins. Keep your progress.",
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
    const y = 57 + Math.floor(level / 2) * 33;
    const available = canStartShift(career, level);
    const replay = level < career.completed;
    panel(
      x,
      y,
      178,
      32,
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
          ? career.tables < shift.tables
            ? "Requires " + shift.tables + " " + capacityName()
            : "Needs " + repairTarget(level)
          : "Finish shift " + level;
    const score = career.scores[level];
    if (replay) rating(x + 143, y + 10, stars(score, shift.goal));
    text(
      replay ? "Replay   •   Best " + score : detail,
      x + 35,
      y + 23,
      11,
      available ? pine : "#773833",
      "left",
    );
    if (available)
      text("Goal " + shift.goal, x + 170, y + 23, 11, pine, "right");
    if (available) hit(x, y, 178, 32, () => start(level));
  });
  button(59, 223, 86, "Back", () => (choosingShift = false));
  if (!shopping) button(152, 223, 112, "Upgrades", openShop);
  else text("Tap an unlocked shift to play", 415, 233, 12, pine, "right");
}
function shop() {
  const renovating = shopTab === "Projects";
  const items = renovating
    ? roomProjects(career)
    : shopTab === "Equipment"
      ? []
      : offers(career).filter((item) => !repairs.some((r) => r.id === item.id));
  const gear = renovating
    ? []
    : gearOffers(career).filter(
        (item) => item.portable === (shopTab === "Equipment"),
      );
  const compact = items.length + gear.length > 6;
  const rowHeight = renovating ? 30 : compact ? 22 : shopRowHeight;
  const gearTop = 80 + items.length * rowHeight;
  const footer = renovating
    ? 222
    : gearTop + gear.length * rowHeight + (compact ? 0 : 4);
  const { shifts } = current();
  panel(49, 10, 382, footer + 26);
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
        (receipt.bonusTotal !== undefined
          ? " (incl. " + receipt.bonusTotal + " bonus)"
          : "") +
        (receipt.ingredients !== undefined
          ? "   •   Budget +" + receipt.ingredients
          : "") +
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
    text(current().name, 68, 29, 18, cream, "left");
    text(
      career.completed + " / " + shifts.length + " shifts complete",
      68,
      44,
      12,
      cream,
      "left",
    );
  }
  if (receipt)
    rating(
      274,
      29,
      stars(receipt.score, shifts[receipt.level ?? career.completed - 1].goal),
    );
  coin(342, 34);
  text(career.coins + " coins", 383, 35, 15, gold);
  const completed = repairCount(career);
  button(
    62,
    55,
    115,
    career.venue === 1 ? "Café upgrades" : "Upgrades",
    () => (shopTab = "Upgrades"),
    shopTab === "Upgrades",
  );
  button(
    182,
    55,
    115,
    "Projects " + (completed + career.finishes.length) + "/8",
    () => (shopTab = "Projects"),
    renovating,
  );
  button(
    302,
    55,
    116,
    "Equipment",
    () => (shopTab = "Equipment"),
    shopTab === "Equipment",
  );
  button(9, 15, 32, "?", () => openGuide(renovating ? 4 : 3));
  if (gear.length)
    equipmentShop(
      career,
      gear,
      gearTop,
      rowHeight,
      button,
      () => (backgroundDirty = true),
    );
  items.forEach((item, i) => {
    const y = 80 + i * rowHeight;
    box(
      62,
      y,
      356,
      rowHeight - 1,
      item.owned ? "#dce8b3" : "#ffdc9b",
      "#bc8052",
    );
    shopIcon(item.id, shopIconX, y + (renovating ? 14 : 11));
    text(item.name, shopLabelX, y + (renovating ? 9 : 7), 14, ink, "left");
    if ("finish" in item) {
      const steps = Number(item.finish) + Number(item.owned);
      for (let j = 0; j < 2; j++) {
        box(209 + 15 * j, y + 4, 13, 9, j < steps ? pine : "#bc8052");
        r(211 + 15 * j, y + 6, 9, 5, j < steps ? "#a5eb92" : cream);
      }
      if (!item.owned)
        button(246, y + 4, 63, "Preview", () => inspectProject(item));
    }
    text(
      item.owned
        ? "finish" in item && item.finish
          ? "Fully upgraded"
          : "Installed"
        : item.description,
      shopLabelX,
      y + (renovating ? 21 : 17),
      10,
      pine,
      "left",
    );
    if (
      !item.owned &&
      !item.available &&
      (renovating || item.id === "decor" || item.id === "secondOven")
    ) {
      text(item.cost + " coins", 363, y + (renovating ? 9 : 7), 12, ink);
      text(
        "Need " + (item.cost - career.coins) + " more",
        363,
        y + (renovating ? 20 : 17),
        11,
        "#883d35",
      );
    } else if (item.available)
      button(
        314,
        y + (compact ? 0 : 1),
        98,
        ("finish" in item ? (item.finish ? "Finish  " : "Repair  ") : "Buy  ") +
          item.cost,
        () => {
          if (
            "finish" in item
              ? buyProject(career, item)
              : purchase(career, item.id)
          )
            backgroundDirty = true;
        },
        true,
      );
    else
      text(
        item.owned
          ? "Owned"
          : "after" in item && career.completed < item.after
            ? "After shift " + item.after
            : item.cost + " coins",
        363,
        y + 15,
        12,
        item.owned ? pine : "#883d35",
      );
  });
  const furnishRoom = () => {
    designing = true;
    choice = undefined;
  };
  if (renovating) {
    const label =
      completed +
      "/4 repairs   •   " +
      career.finishes.length +
      "/4 finishes   •   Earning +" +
      restorationIncome(career) +
      " per win";
    text(label, 62, 210, 11, pine, "left");
    button(316, 200, 102, "Before / After", () => compareRoom(career));
  }
  const next = nextLevel(career);
  button(63, footer, 91, "Town map", () => showMap());
  button(158, footer, 72, "Furnish", furnishRoom, true);
  if (storage.problem) text(storage.problem, 240, footer + 27, 11, "#a1332d");
  const locked = !canStartShift(career, next);
  if (locked) {
    button(
      234,
      footer,
      182,
      "Choose a shift to replay",
      () => (choosingShift = true),
      true,
    );
    if (!storage.problem)
      text(
        career.tables >= shifts[next].tables
          ? "Shift " +
              (next + 1) +
              " needs " +
              repairTarget(next) +
              " • Choose a repair in Projects"
          : "Shift " +
              (next + 1) +
              " needs " +
              shifts[next].tables +
              " " +
              capacityName() +
              " • You have " +
              career.tables,
        240,
        footer + 29,
        11,
        "#773833",
      );
  } else {
    const options = availableVenues(career);
    const milestone = shifts.findIndex(
      (_, level) => level >= next && requiredRepairs(level) > completed,
    );
    const goal =
      milestone >= 0
        ? "Shift " +
          (milestone + 1) +
          " needs " +
          repairTarget(milestone) +
          " • Each adds " +
          repairBonus +
          " coins per win"
        : career.completed < shifts.length
          ? "Win shift " + shifts.length + " • " + current().name + " finale"
          : options.length
            ? "Town map • " +
              options.length +
              (options.length === 1 ? " restaurant" : " restaurants") +
              " available from " +
              venues[options[0]].price +
              " coins"
            : tourUnlocked(career)
              ? "Grand Tour unlocked • Town map > Awards"
              : "Town map • Visit another restaurant to continue";
    if (!storage.problem) text(goal, 240, footer + 29, 11, pine);
    button(234, footer, 84, "Shifts", () => (choosingShift = true));
    button(
      322,
      footer,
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
      if (view || guide || reviewPage !== undefined)
        animationTime += dt / g.pace;
      if (
        reviewPage === undefined &&
        !guide &&
        !view &&
        !tourIntro &&
        !paused &&
        !help &&
        !shopping &&
        !portrait.matches
      ) {
        animationTime += dt / g.pace;
        const wasDone = g.done;
        const wasLeaving = departures.walkers.length > 0;
        departures.update(dt);
        // Await a decision during the first order only. Timers and queued stops run normally.
        if (firstOrder(g, guided, career.completed) === undefined) g.update(dt);
        else g.ttl = Math.max(0, g.ttl - dt);
        // The review overlay pauses animation, so open it only on the last exit.
        const finished = g.done && !departures.walkers.length;
        const justFinished = finished && (!wasDone || wasLeaving);
        if (justFinished && g.reviews.length) {
          recordReviews(career, g);
          // A tour can change venue as soon as the leg settles.
          reviewVenue = current().name;
          reports = career.journal;
          reviewPage = 0;
        }
        if (drag && !g.line.includes(drag.party) && g.atBar !== drag.party)
          drag = undefined;
        bonuses = bonuses.filter((b) => (b.life -= dt / g.pace) > 0);
        floats = floats.filter((f) => (f.life -= dt) > 0);
        sinceSave += delta;
        if (finished && g.score >= g.shift.goal) {
          settleShift();
          save();
        } else if (
          justFinished ||
          (g.started && !wasDone && (g.done || sinceSave >= 500))
        ) {
          sinceSave = 0;
          save();
        }
      }
      if (backgroundDirty) {
        use(bg.getContext("2d")!);
        room(comparison ?? career);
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
      if (document.hidden && !shopping && g.started && !g.done) paused = true;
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
