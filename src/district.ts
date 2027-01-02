import { reputation } from "./reviews.ts";
import {
  type Career,
  canBuyVenue,
  repairs,
  venueProgress,
  venues,
  townOrder,
  prerequisite,
} from "./career.ts";
import { standing, tourUnlocked } from "./tour.ts";
import {
  box,
  c,
  coin,
  cream,
  gold,
  ink,
  oval,
  panel,
  pine,
  r,
  storefront,
  text,
} from "./art.ts";

export type DistrictView =
  | { page: "map" | "buy"; index: number }
  | { page: "awards" }
  | { page: "celebrate"; total?: number; record?: boolean };

type Controls = {
  go: (v: DistrictView) => void;
  back: () => void;
  enter: (index: number) => void;
  tour: () => void;
  button: (
    x: number,
    y: number,
    w: number,
    label: string,
    fn: () => void,
    primary?: boolean,
  ) => void;
  hit: (x: number, y: number, w: number, h: number, fn: () => void) => void;
};

const descriptions = [
  ["Counter diner", "Grow from one stool to six. Serve solo diners."],
  [
    "Neighborhood café",
    "Drag groups to tables. Unlock coffee and the juice bar.",
  ],
  ["Waterfront bistro", "Serve bigger groups, then clear between two courses."],
  [
    "Rooftop fine dining",
    "Time up to three courses. Collect one payment per party.",
  ],
  ["Breakfast counter", "Two to six stools. Pair coffee with breakfast."],
  ["Street food", "One pickup window and two to five dine-in seats."],
  ["Pizzeria", "Bake pizzas and send other orders to the kitchen."],
  ["Conveyor sushi", "Send sushi by belt. Carry hot soup and booth orders."],
];
const starPixels = [
  "....1....",
  "...121...",
  "...121...",
  "111222111",
  "122222221",
  ".1222221.",
  "..12221..",
  ".1221221.",
  ".111.111.",
];
export function star(x: number, y: number, lit = true) {
  starPixels.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== ".")
        r(
          x + i - 4,
          y + j - 4,
          1,
          1,
          row[i] === "1" ? ink : lit ? gold : "#b69883",
        );
    }
  });
}
export function rating(x: number, y: number, n: number) {
  for (let i = 0; i < 3; i++) star(x + i * 12, y, n > i);
}

function skyline(time: number, night: boolean) {
  // Distant hills, lit windows and a moving ferry behind the row of shops.
  const sky = night
    ? ["#282342", "#41325b", "#6e4969", "#985671"]
    : ["#659db2", "#83bbc2", "#ffcd98", "#f8a673"];
  for (let i = 0; i < 4; i++) r(0, i * 27, 480, 27, sky[i]);
  oval(391, 37, 33, 33, night ? "#fff1c7" : "#ffe590");
  if (night) oval(397, 34, 27, 27, sky[1]);
  for (let i = 0; i < 10; i++) {
    const x = ((i * 173 + time * (1 + (i % 3))) % 560) - 56,
      y = 32 + ((i * 19) % 35);
    if (night) {
      r(x, y, 2, 2, cream);
      continue;
    }
    r(x, y, 41, 3, "#ffe5bd");
    r(x + 7, y - 3, 26, 4, "#ffe5bd");
    r(x + 12, y - 6, 13, 4, "#ffe5bd");
  }
  for (let i = 0; i < 60; i++) {
    const top = 68 + Math.round(Math.sin(i * 0.22) * 9 + Math.cos(i * 0.5) * 3);
    r(i * 8, top, 8, 110 - top, night ? "#503855" : "#a88382");
  }
  for (let i = 0; i < 34; i++) {
    const y = 65 + ((i * 17) % 32);
    r(i * 15, y, 14, 106 - y, night ? "#383052" : "#697785");
    r(i * 15 + 2, y - 2, 9, 2, night ? "#383052" : "#697785");
    for (let j = 0; j < 3; j++)
      r(i * 15 + 2 + j * 4, y + 4, 2, 3, (i + j) % 3 ? gold : "#d1936e");
  }
  r(0, 104, 480, 26, night ? "#384066" : "#488797");
  for (let i = 0; i < 85; i++)
    r(
      (i * 33 + time * 5) % 480,
      105 + ((i * 19) % 20),
      3 + (i % 11),
      1,
      i % 4 ? "#83b0ae" : "#ffcf91",
    );
  const x = ((time * 11) % 530) - 40;
  r(x, 111, 25, 4, ink);
  r(x + 3, 108, 16, 3, cream);
  r(x + 9, 104, 3, 4, ink);
  r(x - 10, 115, 31, 1, cream);
  r(0, 122, 480, 37, "#9d624c");
  r(0, 125, 480, 3, "#e09a67");
  for (let i = 0; i < 40; i++) r(i * 12, 125, 1, 3, ink);
  r(0, 158, 480, 112, ink);
}
function cup(x: number, y: number) {
  for (const a of [-1, 1]) {
    box(x + a * 16 - 7, y + 3, 14, 16, gold);
    box(x + a * 16 - 4, y + 6, 8, 9, pine);
  }
  box(x - 3, y + 22, 6, 9, gold);
  box(x - 10, y + 29, 20, 5, gold);
  box(x - 15, y, 30, 15, gold);
  box(x - 12, y + 11, 24, 9, gold);
  box(x - 8, y + 18, 16, 6, gold);
  r(x - 10, y + 5, 3, 9, cream);
  r(x - 13, y + 1, 26, 2, cream);
  star(x + 1, y + 10);
}
function confetti(t: number) {
  for (let i = 0; i < 48; i++) {
    const x = (i * 79 + Math.sin(t * 3 + i) * 8 + 480) % 480;
    const y = (i * 113 + t * (16 + (i % 25))) % 269;
    if (x < 54 || x > 426 || y < 28)
      r(x, y, 2 + (i % 3), 3, [gold, cream, "#f18570", "#7ddea9"][i % 4]);
  }
}
export function district(
  career: Career,
  view: DistrictView,
  controls: Controls,
  time: number,
  locked: boolean,
) {
  const { button, hit, go, enter, back } = controls;
  skyline(time, view.page === "awards" || view.page === "celebrate");
  const map = (index = career.venue) => go({ page: "map", index });
  const all = venues.map((_, i) => standing(career, i));
  const finished = all.filter((s) => s.finished).length;
  const earned = all.reduce((n, s) => n + s.stars, 0);
  const max = venues.reduce((n, v) => n + v.shifts.length * 3, 0);
  const restored = all.reduce((n, s) => n + s.repairs, 0);
  if (view.page === "celebrate") {
    const tour = view.total !== undefined;
    panel(54, 24, 372, 222, pine, "#133535");
    cup(240, 41);
    text(
      tour ? "Grand Tour complete!" : "A table among the stars",
      240,
      97,
      26,
      gold,
    );
    text(
      tour
        ? "Four kitchens, one tour. You served the whole town."
        : "You made it from a roadside counter to the rooftop.",
      240,
      119,
      14,
      cream,
    );
    panel(84, 135, 312, 51);
    text(
      tour
        ? "Tour score  " + view.total + "    •    Best  " + career.tourBest
        : earned + " / " + max + " stars    •    " + restored + " renovations",
      240,
      151,
      16,
    );
    text(
      tour
        ? view.record
          ? "New personal best!"
          : "Replay the tour to beat your best."
        : tourUnlocked(career)
          ? "The Grand Tour is now open!"
          : "Finish the four main venues to open the Grand Tour.",
      240,
      172,
      13,
      pine,
    );
    button(87, 204, 142, "Back to the shop", back);
    button(241, 204, 152, "View awards", () => go({ page: "awards" }), true);
    confetti(time);
    return;
  }
  panel(0, 0, 480, 30, pine, "#133535");
  button(6, 4, 58, "Back", back);
  text(
    view.page === "awards" ? "Hall of fame" : "Restaurant row",
    78,
    15,
    19,
    cream,
    "left",
  );
  star(243, 14);
  text(earned + " / " + max, 254, 15, 13, cream, "left");
  coin(318, 14);
  text(String(career.coins), 330, 15, 14, gold, "left");
  if (view.page === "awards") {
    button(393, 4, 80, "Town", () => map());
    panel(32, 40, 416, 220, pine, "#113332");
    cup(78, 55);
    text("The Grand Tour", 116, 61, 23, gold, "left");
    text(
      "Play the four main finales in order. One run.",
      116,
      81,
      13,
      cream,
      "left",
    );
    text(
      "Miss a goal and the tour ends. Your career is safe.",
      116,
      95,
      12,
      cream,
      "left",
    );
    const awards = [
      ["Restaurateur", finished, venues.length],
      ["Restoration expert", restored, venues.length * repairs.length],
      ["Star collector", earned, max],
    ] as const;
    awards.forEach(([label, n, goal], i) => {
      const y = 114 + i * 23;
      star(58, y + 4, n === goal);
      text(label, 71, y + 4, 13, cream, "left");
      box(197, y, 153, 9, "#14383a");
      r(199, y + 2, Math.round((149 * n) / goal), 5, gold);
      text(n + " / " + goal, 424, y + 4, 13, cream, "right");
    });
    text(
      "Earn stars at 100%, 110% and 125% of each goal.",
      240,
      185,
      12,
      "#f9d793",
    );
    text("Best tour score   " + (career.tourBest || "—"), 240, 202, 15, cream);
    if (!tourUnlocked(career))
      text("Complete all four main restaurants to unlock", 240, 231, 15, gold);
    else if (locked)
      text("Finish this shift before starting a tour", 240, 231, 14, gold);
    else button(123, 219, 234, "Start Grand Tour", controls.tour, true);
    return;
  }
  button(393, 4, 80, "Awards", () => go({ page: "awards" }));
  const { index } = view;
  const width = 480 / townOrder.length;
  townOrder.forEach((i, slot) => {
    const v = venues[i];
    const left = Math.round(slot * width);
    const right = Math.round((slot + 1) * width);
    const x = Math.round((left + right) / 2);
    const half = Math.floor(width / 2) - 1;
    const selected = i === index;
    const owned = !!venueProgress(career, i);
    const unlocked = owned || all[prerequisite(i)].finished;
    if (selected) {
      r(left + 1, 34, right - left - 2, 92, "#fff8bc55");
      for (const sign of [-1, 1]) {
        r(x + sign * (half - 1) - 1, 34, 2, 92, cream);
        r(x + sign * (half - 6) - 6, 34, 12, 2, cream);
      }
    }
    const label = all[i].finished
      ? "Complete"
      : owned
        ? all[i].completed + " / " + v.shifts.length + " shifts"
        : v.price + " coins";
    box(x - half, 40, half * 2, 16, unlocked ? pine : ink);
    if (!unlocked) {
      box(x - 26, 42, 7, 8, cream);
      r(x - 24, 44, 3, 5, ink);
      r(x - 27, 47, 9, 6, gold);
      r(x - 23, 49, 1, 3, ink);
    }
    text(label, unlocked ? x : x + 5, 48, 12, owned ? cream : gold);
    c.save();
    c.translate(x, 123);
    const scale = Math.min(0.8, (width - 3) / 78);
    c.scale(scale, scale);
    storefront(i, 0, 0);
    c.restore();
    panel(
      x - half,
      130,
      half * 2,
      21,
      selected ? gold : cream,
      selected ? "#d4863f" : "#cc966d",
    );
    text(v.name, x, 140, v.name.length > 9 ? 12 : 13);
    if (view.page === "map") hit(left, 31, right - left, 126, () => map(i));
  });
  const v = venues[index],
    owned = venueProgress(career, index),
    stats = all[index];
  panel(6, 159, 468, 104);
  const [type, desc] = descriptions[index];
  text(v.name, 18, 176, 20, pine, "left");
  text(
    type +
      "   •   " +
      v.shifts.length +
      " shifts   •   " +
      v.wage +
      "+ coins per win",
    461,
    176,
    12,
    ink,
    "right",
  );
  text(desc, 18, 194, 13, ink, "left");
  const average = owned && reputation(owned.journal);
  if (average)
    text("Reputation " + average + "/5", 461, 194, 12, pine, "right");
  const ready = index === 0 || all[prerequisite(index)].finished;
  const detail = owned
    ? stats.stars +
      " / " +
      v.shifts.length * 3 +
      " stars    •    " +
      stats.repairs +
      " / 4 repairs"
    : !ready
      ? "Finish " + venues[prerequisite(index)].name + " to unlock"
      : career.coins < v.price
        ? "Earn " +
          (v.price - career.coins) +
          " more coin" +
          (v.price - career.coins === 1 ? "" : "s") +
          " on replays"
        : "Ready to buy for " + v.price + " coins";
  text(detail, 18, 219, 14, pine, "left");
  text(
    owned
      ? stats.finished
        ? "Every shift complete"
        : "Next up • " + v.shifts[stats.completed].name
      : "Starts worn, with basic equipment",
    18,
    243,
    12,
    ink,
    "left",
  );
  if (locked) button(283, 217, 176, "Return to shift", back, true);
  else if (owned)
    button(
      283,
      217,
      176,
      index === career.venue ? "Open shop" : "Visit " + v.name,
      () => enter(index),
      true,
    );
  else if (canBuyVenue(career, index))
    button(
      283,
      217,
      176,
      "Buy for " + v.price + " coins",
      () => go({ page: "buy", index }),
      true,
    );
  else button(283, 217, 176, "Back to my shop", () => enter(career.venue));
  if (view.page === "buy") {
    r(0, 0, 480, 270, "#25192eb0");
    panel(73, 52, 334, 167);
    text("Buy " + v.name + "?", 240, 78, 21, pine);
    text(
      "Spend " +
        v.price +
        " coins. You will have " +
        (career.coins - v.price) +
        " left.",
      240,
      104,
      14,
    );
    text("Your other restaurants keep all their upgrades.", 240, 125, 13);
    text("You can return to them at any time.", 240, 141, 13);
    hit(0, 0, 480, 270, () => map(index));
    button(91, 172, 137, "Cancel", () => map(index));
    button(248, 172, 137, "Buy & move in", () => enter(index), true);
  }
}
