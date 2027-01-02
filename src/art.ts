import type { Personality } from "./guests.ts";
import {
  sunnySide,
  sakuraSushi,
  littleItaly,
  tacoTruck,
  spots,
  type Accent,
  type Equipment,
} from "./career.ts";
import { sushiWall, sushiFloor, sushiBooth } from "./sakuraArt.ts";
export { sushiCounter } from "./sakuraArt.ts";
import type { Dish, Table } from "./game.ts";
import { seatPosition } from "./departures.ts";
import {
  c,
  cup,
  r,
  box,
  panel,
  text,
  oval,
  ink,
  cream,
  gold,
  pine,
  finishes,
  breakfastWall,
  trattoriaFloor,
  trattoriaWall,
  truckRoom,
  breakfastFloor,
  griddleHood,
  venueFloor,
  finishedFloor,
  windowFinish,
  ceilingFinish,
  finishedRug,
  venueWall,
  dinerFloor,
  compass,
  pendant,
} from "./venueArt.ts";
export {
  c,
  use,
  cup,
  r,
  box,
  panel,
  text,
  oval,
  ink,
  cream,
  gold,
  pine,
  storefront,
  counterSurface,
} from "./venueArt.ts";

function sprite(x: number, y: number, rows: string[], colors: string[]) {
  rows.forEach((row, j) =>
    [...row].forEach((a, i) => {
      if (a !== ".") r(x + i, y + j, 1, 1, colors[+a]);
    }),
  );
}
export function heart(x: number, y: number) {
  sprite(
    x - 4,
    y - 3,
    [
      ".00..00.",
      "01100110",
      "01211110",
      "01111110",
      ".011110.",
      "..0110..",
      "...00...",
    ],
    [ink, "#f45c58", "#ffdb95"],
  );
}
export function coin(x: number, y: number) {
  box(x - 4, y - 4, 9, 9, "#e28a32");
  box(x - 3, y - 3, 7, 6, gold, "#ffe596");
  r(x, y - 2, 1, 4, "#ce7030");
}
function leaf(x: number, y: number, k: number) {
  const shade = ["#32604b", "#488044", "#77a042"][k % 3];
  box(x, y, 6, 6, shade, "#234539");
  r(x + 1, y + 1, 3, 2, k % 2 ? "#b8cd55" : "#83b94a");
  r(x + 2, y, 2, 2, "#9ccf55");
}
export function plant(x: number, y: number, n = 1) {
  oval(x, y - 1, 18, 4, "#50253254");
  box(x - 6, y - 9, 12, 10, "#b34c37");
  r(x - 4, y - 6, 5, 6, "#ed8750");
  box(x - 8, y - 11, 16, 5, "#ffb25a");
  for (let j = 0; j < n; j++) {
    for (let i = -1; i <= 1; i++)
      leaf(
        x - 3 + i * (5 + (j % 2)),
        y - 14 - j * 5 - Math.abs(i) * 2,
        (j + i + 3) % 3,
      );
  }
  leaf(x - 3, y - 17 - n * 5, 1);
}
function windowPane(x: number) {
  panel(x, 32, 61, 44, "#98543b", "#763c35");
  r(x + 3, 35, 55, 36, "#83cfdf");
  r(x + 3, 45, 55, 19, "#b4e6dc");
  for (let j = 0; j < 3; j++) {
    r(x + 5 + j * 18, 39 + (j % 2) * 4, 11, 2, cream);
    r(x + 8 + j * 18, 38 + (j % 2) * 4, 5, 1, cream);
  }
  for (let i = 0; i < 55; i++) {
    const y = 49 + Math.round(4 * Math.sin(i * 0.18));
    r(x + 3 + i, y, 1, 70 - y, "#62a898");
    r(x + 3 + i, 55 + Math.round(Math.cos(i * 0.28) * 3), 1, 10, "#428879");
  }
  for (let i = 0; i < 12; i++) leaf(x + 3 + i * 4, 60 + (i % 3) * 2, i);
  for (const a of [18, 39]) {
    r(x + a, 35, 3, 34, "#af643b");
    r(x + a, 35, 1, 34, "#ffcc7b");
  }
  r(x + 2, 49, 56, 2, "#a96243");
  r(x + 2, 49, 56, 1, "#ffca78");
  box(x - 2, 68, 65, 5, "#efaa56");
  for (let i = 0; i < 6; i++) {
    box(x + i * 10, 33, 11, 8, i % 2 ? "#e56a49" : "#fff0bb");
    r(x + i * 10 + 1, 34, 9, 2, i % 2 ? "#ff9b60" : "#fffade");
  }
}
function cabinet(x: number, y: number, w: number, venue = 1) {
  if (venue !== 1) {
    const { wood, trim, cloth } = finishes[venue];
    box(x, y + 3, w, 17, wood);
    for (let i = x + 3; i < x + w - 9; i += 12) {
      box(i, y + 6, 10, 12, cloth);
      r(i + 3, y + 8, 4, 1, trim);
    }
    panel(x - 2, y, w + 4, 7, venue === 0 ? "#d1ebd9" : trim, wood);
    return;
  }
  box(x, y + 3, w, 17, "#7c3b34");
  for (let i = x + 3; i < x + w - 7; i += 13) {
    box(i, y + 6, 11, 12, "#b8633f", "#673536");
    r(i + 1, y + 7, 9, 1, "#eb9953");
    r(i + 4, y + 9, 3, 2, gold);
  }
  panel(x - 2, y, w + 4, 7, "#ffc079", "#b46238");
}
function jar(x: number, y: number, k: number) {
  box(x, y, 6, 9, ["#ac6040", "#71b1a3", "#e38447", "#d3443d"][k % 4]);
  r(x + 1, y + 3, 4, 3, cream);
  r(x + 1, y + 1, 1, 2, "#fff9cc");
  box(x, y - 2, 6, 3, "#d58b45");
}
function lamp(x: number) {
  r(x - 1, 30, 2, 15, ink);
  oval(x, 38, 33, 28, "#ffdf6124");
  box(x - 3, 41, 6, 5, "#a4492b");
  box(x - 6, 44, 12, 5, "#de6535");
  box(x - 8, 47, 16, 4, "#ffba43");
  box(x - 4, 50, 8, 4, "#ffef95", "#b95426");
  r(x - 2, 50, 4, 3, "#fffede");
}
// Save progress in the room itself: floor, windows, rugs, then furnishings.
function boardedPane(x: number, shut: boolean) {
  r(x + 3, 35, 55, 33, shut ? "#473844" : "#47384455");
  for (const slope of shut ? [-1, 1] : [1]) {
    for (let i = 0; i < 55; i++) {
      const y = 50 + Math.floor(((i - 27) * slope) / 4);
      r(x + 3 + i, y, 1, 9, ink);
      r(x + 3 + i, y + 1, 1, 7, "#996142");
      r(x + 3 + i, y + 1, 1, 1, "#d09a69");
      if (i % 17 < 10) r(x + 3 + i, y + 5, 1, 1, "#734035");
      if (i === 4 || i === 49) r(x + 3 + i, y + 3, 2, 2, ink);
    }
  }
}

function brokenBoard(x: number, y: number) {
  oval(x, y + 3, 46, 9, "#612f354a");
  r(x - 17, y, 34, 8, "#673735");
  r(x - 14, y, 28, 6, "#392a33");
  for (let i = 0; i < 5; i++) {
    r(x - 18, y + i, 3 + (i % 3) * 3, 1, "#94583c");
    r(x + 15 - i, y + i, 4 + i, 1, "#94583c");
  }
  r(x - 16, y + 7, 32, 1, "#f1ae69");
  for (const dx of [-13, -9, 4, 11])
    r(x + dx, y + 10 + (dx & 3), 5, 2, "#66372c");
}

export function room(shop: Equipment) {
  const venue = shop.venue;
  if (venue === tacoTruck) {
    truckRoom(shop);
    shop.layout.forEach((piece, i) => {
      if (piece) accent(spots[i][0], spots[i][1], piece);
    });
    return;
  }
  const { wood, trim, cloth, shine, rug, queue } = finishes[venue];
  const opening = !shop.roof && !shop.windows;
  const boarded = !shop.windows;

  const sunny = venue === sunnySide;
  const italy = venue === littleItaly;
  const sushi = venue === sakuraSushi;
  if (sushi) sushiFloor(shop);
  else if (italy) trattoriaFloor(shop);
  else if (sunny) breakfastFloor(shop);
  else if (venue === 0 || venue === 3) {
    r(0, 0, 480, 270, wood);
    venueFloor(shop);
  } else {
    const deck = venue === 2;
    let seed = 5;
    const rand = (n: number) => {
      seed = (seed * 16807) % 2147483647;
      return seed % n;
    };
    r(0, 0, 480, 270, deck ? "#805748" : "#ad593e");
    for (let y = 80; y < 260; y += 10) {
      for (let x = -rand(48); x < 480; x += 54) {
        r(
          x,
          y,
          53,
          9,
          (deck
            ? ["#ba8359", "#c39669", "#bc8962", "#cca277"]
            : ["#da8854", "#dc9055", "#d58250", "#e19357"])[rand(4)],
        );
        r(x, y, 53, 1, deck ? "#e5bf89" : "#f3ab64");
        for (let i = 0; i < 5; i++)
          r(
            x + rand(39),
            y + rand(7) + 2,
            rand(12) + 2,
            1,
            rand(2) ? "#ffe49140" : "#813a3026",
          );
        r(x + 2, y + 4, 1, 1, "#ad5d41");
      }
    }
    if (!shop.floor) {
      // Worn floorboards, old nail holes and patched planks.
      for (let i = 0; i < 55; i++) {
        const x = 94 + rand(348),
          y = 91 + 10 * rand(15);
        r(x, y, 18, 8, "#72343039");
        r(x + 2, y + 2, 1, 1, ink);
        r(x + 15, y + 2, 1, 1, ink);
        r(x + 4, y + 4, 10, 1, "#783e33");
        r(x + 8, y + 5, 4, 1, "#783e33");
      }
      for (const [x, y] of [
        [121, 100],
        [304, 110],
        [425, 150],
        [127, 180],
        [365, 180],
        [204, 220],
        [442, 230],
      ])
        brokenBoard(x, y);
    }
  }
  if (
    !sushi &&
    !italy &&
    !sunny &&
    venue !== 0 &&
    shop.finishes.includes("floor")
  )
    finishedFloor(venue);
  r(
    0,
    82,
    480,
    166,
    opening ? "#3b344a66" : boarded ? "#50293635" : "#50293610",
  );
  if (!sushi && !italy && !sunny && !shop.roof) {
    // Leave the full counter and its guest aisle unobstructed.
    c.save();
    if (venue === 0) c.translate(-95, 34);
    oval(409, 201, 45, 11, "#4f756e");
    oval(419, 206, 29, 6, "#659292");
    r(395, 204, 8, 1, "#bbe1cf");
    r(420, 208, 6, 1, "#bbe1cf");
    box(399, 188, 16, 17, "#667172");
    box(397, 187, 20, 5, "#b2aa8a");
    r(402, 192, 3, 10, "#989782");
    r(407, 174, 2, 6, "#99e3ea");
    r(406, 177, 4, 3, "#99e3ea");
    c.restore();
  }
  for (const x of opening || sushi
    ? []
    : boarded
      ? [49, 459]
      : [49, 176, 348, 459])
    for (let i = 0; i < 87; i++)
      r(x - i * 0.58, 84 + i, 46, 1, venue === 3 ? "#a7bcff16" : "#fff28d26");
  if (sushi) sushiWall(shop);
  else if (italy) trattoriaWall(shop);
  else if (sunny) breakfastWall(shop);
  else if (venue !== 1) venueWall(shop);
  else {
    // Back wall, windows and kitchen pass
    r(0, 28, 480, 54, "#854638");
    for (let x = 0; x < 480; x += 9) {
      r(x, 29, 8, 48, shop.decor ? "#419081" : "#bb6943");
      r(x, 31, 2, 43, shop.decor ? "#77b79a" : "#d98448");
    }
    box(0, 75, 480, 8, "#894535");
    r(0, 76, 480, 2, "#ffae5d");
    for (const x of [9, 143, 324, 414]) windowPane(x);
    if (boarded) {
      for (const x of [143, 324]) boardedPane(x, opening);
      if (opening) {
        boardedPane(9, false);
        boardedPane(414, false);
        r(0, 32, 480, 44, "#39283946");
      }
    }
    for (const x of [3, 80, 209, 316, 472]) {
      box(x, 29, 8, 55, "#693534");
      r(x + 1, 30, 2, 51, "#aa5c39");
    }
  }
  if (
    !sushi &&
    !italy &&
    !sunny &&
    venue !== 0 &&
    shop.finishes.includes("windows")
  )
    windowFinish(venue);
  if (
    !sushi &&
    !italy &&
    !sunny &&
    venue !== 0 &&
    shop.finishes.includes("roof")
  )
    ceilingFinish(venue);
  for (const x of opening || sushi ? [] : shop.coffee ? [90, 376] : [376]) {
    for (let j = 0; j < 2; j++) {
      box(x, 46 + j * 14, 49, 4, "#ffb65f");
      for (let k = 0; k < 6; k++) jar(x + 2 + 8 * k, 37 + j * 14, k + j);
    }
  }

  if (sushi) {
    // Separate tea counter and sink, aligned to the service aisle.
    cabinet(341, 72, 49, venue);
    box(345, 66, 42, 7, "#76aa87");
    oval(359, 58, 18, 14, ink);
    oval(359, 59, 16, 12, "#43897d");
    box(352, 57, 14, 4, "#9ec78b");
    r(357, 55, 4, 3, gold);
    for (let j = 0; j < 6; j++) r(348 + j, 59 + j, 3, 4, "#4a937e");
    serviceIcon(377, 65, "Tea");
    cabinet(410, 72, 58, venue);
  } else cabinet(377, 72, 59, venue);
  if (shop.coffee) {
    cabinet(88, 72, 61, venue);
    box(93, 56, 24, 17, "#ad3335");
    box(95, 58, 20, 6, "#f55a3c");
    r(98, 64, 14, 7, ink);
    cup(104, 71);
    cup(130, 72);
    cup(139, 72);
  } else {
    box(99, 42, 30, 27, "#935139");
    box(101, 44, 26, 23, pine);
    cup(114, 58);
    r(105, 62, 18, 1, cream);
    r(108, 64, 11, 1, cream);
  }
  if (sushi) {
    c.save();
    c.translate(32, 0);
  }
  box(384, 65, 45, 8, "#65999b");
  box(400, 55, 12, 13, "#cfe6d9");
  r(403, 58, 10, 9, "#bb6943");
  r(409, 58, 3, 4, "#fff1c7");
  for (let j = 0; j < 3; j++) box(415, 62 + j * 3, 11, 4, cream);
  if (sushi) c.restore();
  if (!italy && !sushi) kitchenBackdrop(shop);
  if (venue === 0) dinerFloor(shop.decor);
  if (venue === 2) compass(shop.floor);
  // Exit mat at the foot of the central aisle
  box(239, 230, 50, 22, pine);
  box(241, 232, 46, 18, pine, "#bcad64");
  text("EXIT", 264, 240, 12, cream);
  for (const x of [248, 280]) {
    for (let i = 0; i < 3; i++) r(x - 3 + i, 239 + i, 6 - 2 * i, 1, gold);
  }
  // Waiting alcove
  box(6, 66, 73, 180, wood);
  box(8, 68, 69, 176, queue, trim);
  for (let j = 0; j < 4; j++) {
    const y = 80 + j * 42;
    r(11, y, 63, 1, "#b7b56b");
    r(11, y + 1, 63, 1, "#1e453e");
    for (let x = 15; x < 74; x += 9) r(x, y + 2, 4, 1, "#688962");
    for (const x of [14, 70]) {
      r(x, y + 17, 1, 5, "#94a658");
      r(x - 1, y + 19, 3, 1, "#94a658");
    }
  }
  panel(7, 57, 71, 20, venue === 1 ? "#883d35" : cloth, wood);
  text("WAITING", 42, 67, 13, cream);
  for (let j = 0; j < 5; j++) {
    box(79, 75 + j * 40, 6, 11, "#894135");
    box(78, 73 + j * 40, 8, 6, gold);
  }
  // Woven mats edged with small diamond motifs
  for (const x of [174, 354])
    for (const y of [137, 211]) {
      const index = (y === 137 ? 0 : 2) + (x === 174 ? 0 : 1);
      if (venue === 0 || sunny || sushi) continue;
      if (index >= shop.tables) {
        // Leftover packing crates disappear as the floor is furnished.
        for (let j = 0; j < (index === 1 ? 2 : 1); j++) {
          const a = x - 17 + j * 24,
            b = y - 8 - j * 7;
          oval(a + 14, b + 16, 34, 7, "#461f3444");
          box(a, b, 25, 20, "#8a4c31");
          box(a + 2, b + 2, 21, 16, "#ad6c40");
          for (let k = 0; k < 8; k++) {
            r(a + 3 + k * 2, b + 2 + k * 2, 4, 2, "#e09a57");
            r(a + 17 - k * 2, b + 2 + k * 2, 4, 2, "#d28b4d");
          }
          r(a + 1, b + 1, 23, 2, "#f6ba72");
          r(a + 1, b + 17, 23, 2, "#61352f");
        }
        continue;
      }
      if (!shop.rugs) continue;
      const w = x === 174 ? 86 : 102;
      if (shop.finishes.includes("rugs")) {
        finishedRug(venue, x, y, w);
        continue;
      }
      const a = x - w / 2;
      for (let i = 0; i < 42; i += 3) r(a - 3, y - 17 + i, w + 6, 2, "#fcc474");
      box(a, y - 18, w, 44, trim, wood);
      box(a + 2, y - 16, w - 4, 40, rug, shine);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < w - 9; i += 8) {
          r(a + 5 + i, y - 14 + j * 33, 3, 3, shine);
          r(a + 6 + i, y - 15 + j * 33, 1, 5, trim);
        }
    }
  if (shop.decor) {
    for (const x of [96, 462]) {
      if ((x === 96 && !shop.layout[0]) || (x === 462 && !shop.bar))
        plant(x, 127, 2);
      if (shop.layout[x === 96 ? 2 : 4]) continue;
      plant(x, 245, 4);
      for (let i = 0; i < 4; i++)
        box(
          x - 8 + i * 4,
          218 + (i % 2) * 4,
          5,
          5,
          i % 2 ? gold : cream,
          "#b95939",
        );
    }
    for (let i = 0; i < 9; i++) {
      leaf(459 + (i % 2) * 5, 84 + i * 5, i);
      if (i % 3 === 0) box(462 + (i % 2) * 5, 86 + i * 5, 5, 5, "#fa7848");
    }
  }
  shop.layout.forEach((piece, i) => {
    if (piece) accent(spots[i][0], spots[i][1], piece);
  });
  for (const x of [1, 474]) {
    r(x, 83, 5, 167, venue === 1 ? "#663037" : wood);
    r(x + 1, 84, 2, 165, venue === 1 ? "#bc6740" : trim);
  }
}
function kitchenBackdrop(shop: Equipment) {
  const venue = shop.venue;
  const sunny = venue === sunnySide;
  const { trim, cloth, shine } = finishes[venue];
  box(217, 32, 99, 49, "#542c31");
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 10; i++)
      r(
        218 + i * 9,
        34 + j * 9,
        8,
        8,
        j % 2 === i % 2
          ? ["#55a29e", "#719887", "#407480", "#483646", "#e89d45"][venue]
          : ["#75beb4", "#90b49a", "#609399", "#6d4855", "#ffda86"][venue],
      );
  for (let i = 0; i < 5; i++) jar(220 + 8 * i, 41, i);
  box(218, 50, 45, 4, "#d07a42");
  for (const x of [285, 300]) {
    r(x, 33, 2, 13, ink);
    box(x - 5, 42, 12, 11, "#8e4a32");
    box(x - 4, 43, 9, 8, "#d88348");
    r(x - 2, 44, 4, 1, cream);
  }

  for (const x of [229, 244, 293]) {
    box(x - 6, 63, 12, 6, "#70858d");
    box(x - 7, 61, 14, 4, "#ccd5b9");
    r(x - 1, 59, 3, 2, ink);
  }
  cabinet(211, 68, 107, venue);
  for (let x = 212; x < 317; x += 15) {
    box(x, 29, 16, 10, x % 2 ? (venue === 3 ? trim : cream) : cloth);
    r(x + 1, 32, 14, 2, x % 2 ? cream : shine);
  }
  if (sunny) griddleHood(shop);
  if (shop.stove) {
    for (const x of [227, 241, 291, 305]) {
      box(x - 6, 70, 12, 8, ink);
      r(x - 4, 73, 8, 3, "#f76022");
      r(x - 2, 72, 4, 4, gold);
    }
  }
  if (venue !== 1) {
    const lights = venue === 2 ? [89, 181, 334, 451] : [78, 199, 331, 453];
    for (const x of shop.decor ? lights : [venue === 2 ? 183 : 199])
      pendant(venue, x);
    if (shop.decor) for (const x of [153, 192, 365, 442]) plant(x, 84, 2);
  } else if (shop.decor) {
    for (const x of [78, 199, 331, 453]) lamp(x);
    for (const x of [153, 192, 365, 442]) plant(x, 84, 2);
  } else {
    lamp(199);
    if (shop.windows) {
      lamp(331);
      plant(153, 84, 1);
      plant(365, 84, 1);
    }
  }
}
const palettes = [
  ["#6b3328", "#ad5633", "#ffcc92", "#58aa8b"],
  ["#332234", "#684154", "#d58d62", "#f69f35"],
  ["#6e3629", "#c07040", "#ffca90", "#5d95b7"],
  ["#a64c27", "#f49943", "#ffdbab", "#d95f6e"],
  ["#40263a", "#66364b", "#99573e", "#a993d4"],
  ["#916031", "#ffd26a", "#ffcc9a", "#69954d"],
];
// The server has her own silhouette, with a side part and honey-blonde ends.
const serverColors: Record<string, string> = {
  X: ink,
  b: "#704134",
  m: "#995e40",
  h: "#c58a53",
  g: "#efbb73",
  l: "#ffda91",
  s: "#ffd1aa",
  t: "#eaa27d",
  p: "#f18e78",
  e: "#52605a",
  w: "#fffaf0",
  u: "#ac5447",
};
const serverHairAndFace = [
  ".....XXXXXX.....",
  "...XXmhhmbmXX...",
  "..XmhmmmbbmhX...",
  ".XmhmmmbstbmmX..",
  ".XhmmbtssssthmX.",
  ".XmmbsssssssbmX.",
  ".XmbsbbsssbbsbX.",
  ".XmbsssssssssbX.",
  ".XbswXsssswXsmX.",
  ".XbseXsssseXsmX.",
  ".XmsppssssppshX.",
  ".XhbtssuusssbmX.",
  ".XhmbtsssstbmhX.",
  "XmghmbXttXbmhgX.",
  "XhggbX....XbhgX.",
  ".XghgX....XghlX.",
  ".XlgX......XglgX",
  "..XglX.....XlgX.",
  "...XgX......XX..",
];

// Time here is in unscaled seconds. Stagger small movements across characters.
function breath(time: number, seed: number) {
  return Math.sin(time * (1.7 + 0.07 * (seed % 5)) + seed * 2.3) > 0.2 ? 1 : 0;
}
function blink(time: number, seed: number) {
  return (time + seed * 1.71 + 0.8) % (3.4 + (seed % 4) * 0.43) < 0.14;
}
export function server(x: number, y: number, step: number, time: number) {
  const rise = step ? 1 : breath(time, 3);
  const closed = blink(time, 3);
  oval(x, y - 2, 15, 4, "#411d304a");
  for (const d of [-1, 1]) {
    const foot = x + (d < 0 ? -4 : 1);
    const lift = Math.max(0, d * step) * 2;
    r(foot, y - 9 - lift, 4, 8, ink);
    r(foot + 1, y - 7 - lift, 2, 4, serverColors.s);
    box(foot - 1, y - 4 - lift, 5, 4, "#424258");
    r(foot, y - 2 - lift, 3, 1, "#a8958b");
  }
  // Tucked tee, indigo shorts and a narrow waistband.
  box(x - 6, y - 19 - rise, 12, 6, "#fffaf0");
  box(x - 5, y - 17 - rise, 10, 8 + rise, "#fffaf0");
  r(x - 4, y - 13, 2, 2, "#e5d7c3");
  box(x - 5, y - 11, 10, 6, "#42658a");
  r(x - 4, y - 10, 8, 1, "#87afc2");
  r(x - 1, y - 10, 2, 1, gold);
  r(x - 1, y - 7, 2, 2, ink);
  for (const d of [-1, 1]) {
    const arm = x + (d < 0 ? -8 : 5);
    const top = y - 16 - rise + step * d;
    box(arm, top, 4, 9, serverColors.s);
    r(arm + 1, top + 1, 2, 3, "#fffaf0");
    if (d === 1) {
      r(arm, top + 5, 4, 2, "#b7762f");
      r(arm + 1, top + 5, 2, 2, gold);
    }
  }
  const top = y - 32 - rise;
  serverHairAndFace.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = serverColors[row[i]];
      if (color) r(x - 8 + i, top + j, 1, 1, color);
    }
  });
  if (closed)
    for (const offset of [-4, 2]) {
      r(x + offset, top + 8, 2, 1, serverColors.s);
      r(x + offset, top + 9, 2, 1, ink);
    }
}

// The same motifs appear in the line, at the table and in the guest guide.
// Keep the guide symbols within 14 × 14 logical pixels, even on a small HUD.
function briefcase(x: number, y: number) {
  box(x - 3, y - 5, 6, 5, "#db9753");
  box(x - 6, y - 3, 12, 9, "#a3472d");
  r(x - 5, y - 2, 10, 3, "#e28b44");
  r(x - 5, y + 1, 10, 1, ink);
  box(x - 2, y, 4, 4, gold);
}
function camera(x: number, y: number) {
  box(x - 4, y - 5, 6, 4, "#e97697");
  box(x - 7, y - 3, 14, 9, "#444263");
  r(x - 6, y - 2, 12, 2, "#f992a7");
  r(x + 4, y - 2, 2, 1, cream);
  box(x - 4, y - 2, 8, 7, "#ade6e2");
  box(x - 3, y - 1, 6, 5, "#5654a6");
  r(x - 2, y, 2, 1, "#fff");
}
export function guestIcon(x: number, y: number, kind: Personality) {
  switch (kind) {
    case "business":
      briefcase(x, y);
      break;
    case "retired":
      r(x - 7, y - 3, 14, 2, ink);
      for (const dx of [-7, 1]) {
        box(x + dx, y - 3, 6, 7, "#80c5ce");
        r(x + dx + 1, y - 2, 3, 2, cream);
        r(x + dx + 1, y, 1, 1, "#fff");
      }
      break;
    case "family":
      for (const dx of [-7, 1]) box(x + dx, y - 6, 6, 6, "#ffad54");
      box(x - 6, y - 4, 12, 10, "#dc833d");
      r(x - 4, y - 4, 8, 2, "#ffb860");
      r(x - 3, y - 1, 1, 2, ink);
      r(x + 2, y - 1, 1, 2, ink);
      r(x - 3, y + 1, 6, 3, cream);
      r(x - 1, y + 1, 2, 2, ink);
      break;
    case "students":
      box(x - 5, y - 2, 10, 7, "#576cc5");
      for (let i = 0; i < 4; i++) {
        r(x - 7 + i * 2, y - 2 - i, 14 - i * 4, 2 + i * 2, ink);
      }
      r(x - 5, y - 1, 10, 1, "#918be9");
      r(x - 3, y - 2, 6, 3, "#918be9");
      r(x - 1, y - 3, 2, 2, "#b8c5ff");
      r(x + 5, y, 2, 6, ink);
      r(x + 5, y, 1, 5, gold);
      break;
    case "influencer":
      camera(x, y);
      break;
    case "critic":
      sprite(
        x - 7,
        y - 6,
        [
          "......00......",
          ".....0110.....",
          ".....0120.....",
          "....011120....",
          ".000011120000.",
          ".012222222220.",
          "..0122222220..",
          "...01222220...",
          "...01222220...",
          "..0122002220..",
          "..0100..0020..",
          "..00......00..",
        ],
        [ink, cream, gold],
      );
      break;
    case "regular":
      sprite(
        x - 6,
        y - 5,
        [
          ".0000..0000.",
          "011110011110",
          "012211111110",
          "012111111110",
          "011111111110",
          ".0111111110.",
          "..01111110..",
          "...011110...",
          "....0110....",
          ".....00.....",
        ],
        [ink, "#ee5366", cream],
      );
      break;
    case "birthday":
      r(x - 1, y - 7, 2, 7, ink);
      r(x - 1, y - 6, 2, 2, gold);
      box(x - 6, y - 2, 12, 8, "#f77c8a");
      r(x - 5, y - 1, 10, 2, cream);
      r(x - 5, y + 3, 10, 1, cream);
      for (const dx of [-5, -1, 3]) r(x + dx, y + 1, 2, 1, cream);
      r(x - 7, y + 5, 14, 1, ink);
      break;
  }
}

// A regular keeps the same face when a different arrival takes their old ID.
function guestPalette(id: number, member: number, kind?: Personality) {
  if (kind === "regular") return palettes[member];
  const base = palettes[id % palettes.length];
  if (kind === "retired") return ["#93889a", "#efe3dc", base[2], "#9868aa"];
  if (kind === "business") return [base[0], base[1], base[2], "#405076"];
  if (kind === "critic") return [base[0], base[1], base[2], "#624052"];
  return base;
}

// Face and profile share their hat silhouettes. The origin tracks the top
// of the head, so small gestures and step animation carry accessories along.
function guestStyle(
  x: number,
  top: number,
  kind: Personality,
  member: number,
  view: "front" | "profile" | "back",
) {
  const profile = view === "profile";
  const pupil = top + (profile ? 6 : 9);
  switch (kind) {
    case "business":
      r(x - 4, top - 1, 8, 2, ink);
      r(x + 1, top - 2, 5, 2, ink);
      r(x + 2, top - 1, 3, 1, "#996654");
      if (view === "back") break;
      if (!profile) {
        r(x - 3, top + 14, 6, 2, cream);
        r(x - 2, top + 16, 4, 2, cream);
        r(x - 1, top + 14, 2, 7, "#ed4952");
        r(x - 2, top + 18, 4, 2, "#ed4952");
        briefcase(x - 7, top + 21);
      } else {
        r(x + 1, top + 11, 4, 2, cream);
        r(x + 3, top + 12, 2, 3, "#ed4952");
      }
      break;
    case "retired":
      box(x - 6, top - 2, 9, 4, "#eee2e4");
      r(x - 5, top, 10, 2, "#eee2e4");
      if (view === "back") break;
      if (profile) r(x - 2, pupil - 1, 5, 1, ink);
      else r(x - 1, pupil - 1, 2, 1, ink);
      for (const dx of profile ? [2] : [-6, 1]) {
        box(x + dx, pupil - 2, 5, 5, "#a5e2e2");
        r(x + dx + 1, pupil - 1, 1, 2, "#fff");
        r(x + dx + 2, pupil, 1, 2, ink);
      }
      break;
    case "family":
      if (member >= 2) {
        for (const dx of [-7, 2]) box(x + dx, top - 3, 5, 5, "#f2a04b");
        box(x - 7, top, 14, 5, "#e79146");
        r(x - 3, top + 2, 1, 1, ink);
        r(x + 2, top + 2, 1, 1, ink);
        r(x - 1, top + 2, 2, 2, cream);
      } else {
        r(x - 7, top + 2, 14, 2, "#f39c41");
        box(x - 7, top, 5, 5, gold);
        r(x - 5, top + 2, 1, 1, "#e45538");
      }
      break;
    case "students":
      box(x - 6, top - 2, 12, 5, "#556ac5");
      box(x - 9, top - 1, 18, 3, "#827fe1");
      r(x - 3, top - 2, 6, 2, "#aaacf9");
      r(x - 7, top + 1, 1, 6, gold);
      box(x - 8, top + 5, 3, 5, gold);
      break;
    case "influencer":
      box(x - 7, top - 3, 7, 5, "#f37eab");
      box(x, top - 3, 7, 5, "#f37eab");
      box(x - 2, top - 1, 4, 4, "#ffb6b5");
      r(x - 5, top - 2, 3, 1, cream);
      if (view === "front") camera(x, top + 17);
      break;
    case "critic":
      box(x - 6, top - 4, 12, 7, "#413348");
      r(x - 5, top - 3, 6, 1, "#81607c");
      r(x - 6, top, 12, 2, "#ca4254");
      box(x - 9, top + 2, 18, 3, "#4b3b57");
      r(x - 5, top, 2, 2, gold);
      break;
    case "regular":
      box(x - 7, top - 2, 14, 6, "#249789");
      box(x - 8, top + 2, 16, 4, "#6ee2bc");
      r(x - 5, top - 1, 6, 1, "#8ef6c6");
      heart(x - 4, top + 2);
      break;
    case "birthday":
      for (let i = 0; i < 5; i++) {
        r(x - i - 1, top - 7 + i * 2, 2 * i + 2, 2, ink);
        if (i)
          r(x - i, top - 7 + i * 2, 2 * i, 2, i % 2 ? "#ef5d87" : "#fff2a1");
      }
      r(x - 5, top + 3, 10, 1, ink);
      box(x - 2, top - 9, 4, 4, gold);
      break;
  }
}

export function person(
  x: number,
  y: number,
  k: number,
  step: number,
  time: number,
  chef = false,
  personality?: Personality,
  member = 0,
) {
  const [hair, light, skin, shirt] = guestPalette(k, member, personality);
  const child = personality === "family" && member >= 2;
  oval(x, y - 3, 19, 5, "#411d304a");
  for (const d of [-1, 1]) {
    const a = x + (d < 0 ? -6 : 1);
    box(a, y - 7 + step * d, 5, 7, d < 0 ? "#512f37" : "#663741");
  }
  y -= step ? 0 : breath(time, k);
  box(x - 7, y - 14, 14, 11, shirt);
  for (const d of [-1, 1])
    box(x + (d < 0 ? -9 : 5), y - 12 + step * d, 4, 7, skin);
  if (chef) {
    r(x - 4, y - 12, 8, 8, cream);
    r(x - 5, y - 6, 10, 2, "#fff8df");
    r(x - 2, y - 8, 4, 2, "#e3926b");
  }
  y -= Math.abs(step);
  if (child) y += 4;
  box(x - 8, y - 25, 16, 14, hair);
  box(x - 9, y - 23, 18, 10, hair);
  r(x - 6, y - 21, 12, 9, skin);
  r(x - 4, y - 12, 8, 1, skin);
  r(x - 6, y - 22, 12, 3, light);
  r(x - 5, y - 24, 8, 2, light);
  r(x - 6, y - 21, 3, 4, hair);
  r(x - 3, y - 21, 4, 3, hair);
  r(x + 4, y - 20, 2, 3, hair);
  r(x - 4, y - 23, 4, 1, "#fff9c55c");
  for (const d of [-1, 1]) {
    const closed = blink(time, k);
    r(x + (d < 0 ? -4 : 2), y - (closed ? 16 : 17), 2, closed ? 1 : 3, ink);
    r(x + (d < 0 ? -6 : 4), y - 14, 2, 1, "#ea7957");
  }
  r(x - 1, y - 13, 2, 1, "#994640");
  if (chef) {
    for (const i of [-5, 0, 5])
      box(x + i - 5, y - 31 + Math.abs(i) * 0.45, 10, 8, cream);
    r(x - 7, y - 27, 14, 5, "#fffae5");
    r(x - 7, y - 23, 14, 2, "#dbaf8d");
  } else if (personality) {
    guestStyle(x, y - 25, personality, member, "front");
  } else if (k % 2) {
    box(x - 7, y - 26, 14, 6, shirt);
    box(x - 9, y - 22, 18, 4, shirt);
    r(x - 5, y - 25, 6, 1, cream);
  }
}
export function accent(x: number, y: number, kind: Accent) {
  if (kind === "Fern") return plant(x, y, 2);
  oval(x, y, 26, 5, "#48273555");
  if (kind === "Tulips") {
    box(x - 8, y - 10, 16, 11, "#4ba29a");
    r(x - 6, y - 8, 3, 6, "#a8e7c7");
    for (let i = -1; i <= 1; i++) {
      const a = x + i * 6,
        b = y - 24 + Math.abs(i) * 5;
      r(a, b, 2, y - b - 10, pine);
      leaf(a - 3, b + 6, i);
      box(a - 3, b - 3, 8, 7, i === 0 ? gold : "#ff6373");
      r(a - 1, b - 2, 2, 3, cream);
    }
  } else if (kind === "Lamp") {
    oval(x, y - 20, 44, 40, "#ffe67d42");
    box(x - 6, y - 4, 13, 5, "#bf733f");
    box(x - 2, y - 22, 5, 20, gold);
    for (let j = 0; j < 12; j++) {
      const w = 6 + Math.floor(j / 3);
      r(x - w, y - 29 + j, 2 * w + 1, 1, ink);
      if (j && j < 11)
        r(x - w + 1, y - 29 + j, 2 * w - 1, 1, j < 8 ? "#ffbb52" : "#fff195");
    }
  } else {
    box(x - 12, y - 11, 25, 12, "#984535");
    r(x - 10, y - 7, 20, 2, "#df8341");
    box(x - 13, y - 27, 27, 19, "#4792ae");
    r(x - 12, y - 24, 25, 4, "#83dfdb");
    r(x - 12, y - 11, 25, 2, gold);
    for (const i of [0, 3, 6])
      r(x + 4 + i, y - 15 - (i % 5), 2, 5 + (i % 5), "#94cd4f");
    box(x - 6, y - 20, 10, 7, "#ff8741");
    r(x - 9, y - 19, 4, 5, gold);
    r(x, y - 18, 2, 2, ink);
    r(x + 6, y - 21, 2, 2, cream);
    r(x + 8, y - 24, 1, 1, cream);
  }
}
export function juiceCounter(occupied: boolean, served: boolean) {
  cabinet(415, 135, 56);
  for (const x of [422, 443, 464]) {
    box(x - 2, 153, 5, 9, ink);
    box(x - 7, 155, 15, 6, "#bd473a");
  }
  if (!occupied || served)
    for (const x of [422, 461]) {
      box(x - 4, 124, 10, 12, "#b2ece3");
      r(x - 3, 128, 8, 6, gold);
      r(x, 121, 2, 9, "#f35c41");
      box(x + 2, 124, 5, 5, "#fff181");
    }
}
function candle(x: number, y: number) {
  box(x - 2, y - 5, 4, 6, "#74e3de");
  r(x - 1, y - 3, 2, 1, cream);
  box(x - 2, y - 8, 4, 4, "#ff8b38");
  r(x - 1, y - 7, 2, 2, gold);
}
function maki(x: number, y: number, filling: string) {
  box(x - 4, y - 4, 8, 9, "#1d4543");
  r(x - 3, y - 3, 6, 5, "#fffbea");
  r(x - 2, y - 2, 4, 3, filling);
  r(x - 3, y + 2, 2, 1, "#42837f");
}

function steam(x: number, y: number, phase: number) {
  for (const offset of [-5, 0, 5]) {
    const rise = (phase / Math.PI + offset + 5) % 2;
    r(x + offset + Math.sin(phase), y - rise * 4, 2, 3, "#fffbeaaf");
  }
}

// A curled tongue of flame. Flicker by skipping tip rows and mirroring the curl.
const flame = [
  ".....0...",
  "....00...",
  "...000...",
  "..0010...",
  "..01100..",
  "..01110..",
  "...01110.",
  "..001110.",
  "0.011210.",
  "000112110",
  "001122210",
  "011222210",
  "012232211",
  "112333221",
  ".1223321.",
  "..12221..",
];
const fireColors = ["#fc3924", "#ff7820", "#ffcf31", "#fff4a8"];

export function ovenFire(x: number, y: number, time: number, active: boolean) {
  const tick = Math.floor(time * (active ? 9 : 4));
  oval(x, y - (active ? 16 : 7), 24, active ? 16 : 7, "#ff51223d");
  for (const offset of [-8, 0, 8]) {
    const phase = tick + (offset + 8) / 4;
    const height = active
      ? [16, 15, 13, 14, 16, 14, 12][phase % 7]
      : [3, 5, 4, 3, 2][phase % 5];
    for (let i = 0; i < height; i++) {
      const row = flame[Math.floor((i * flame.length) / height)];
      const direction = phase % 6 < 3 ? 1 : -1;
      for (let j = 0; j < row.length; j++)
        if (row[j] !== ".")
          r(
            x + offset + direction * (j - 4),
            y - 3 - height + i,
            1,
            1,
            fireColors[+row[j]],
          );
    }
    const rise = phase % 10;
    if (rise < 6)
      r(
        x + offset + 2 - (rise % 3),
        y - (active ? 14 : 7) - rise,
        1,
        1,
        rise > 3 ? "#ff632d" : gold,
      );
  }
  for (const dx of [-11, 0]) {
    box(x + dx, y - 4, 12, 4, "#97382b");
    r(x + dx + 2, y - 3, 8, 1, "#e65a22");
    r(x + dx + 3 + ((tick + dx + 11) % 5), y - 3, 2, 1, gold);
    r(x + dx + 1, y - 3, 2, 2, "#f79338");
  }
}

export function kitchenCook(
  x: number,
  y: number,
  time: number,
  cooking: boolean,
) {
  // Keep the familiar chef's face and toque above a miniature prep bench.
  c.save();
  c.beginPath();
  c.rect(x - 15, y - 26, 30, 26);
  c.clip();
  person(x, y + 6, 2, 0, time, true);
  c.restore();
  box(x - 15, y - 4, 30, 4, "#b66441");
  r(x - 13, y - 3, 26, 1, "#ffd586");
  if (!cooking) return;
  const lift = Math.round(1.5 + 1.5 * Math.sin(time * 13));
  box(x - 3, y - 5, 16, 4, cream);
  r(x, y - 6, 5, 3, "#76af43");
  r(x + 6, y - 5, 3, 2, "#df4732");
  box(x + 5, y - 7 - lift, 7, 4, "#c7e9ed");
  box(x + 10, y - 7 - lift, 5, 5, "#ffbf90");
}

export function chef(time: number, prep?: Table) {
  // Start and finish every recipe at the counter, even on a faster stove.
  const progress = prep?.duration ? 1 - prep.time / prep.duration : 0;
  const cycles = prep ? Math.max(1, Math.round(prep.duration)) : 1;
  const phase = progress * cycles * 2 * Math.PI;
  const beat = (1 - Math.cos(phase)) / 2;
  const reach = Math.min(1, progress * 12, (1 - progress) * 12);
  const cx = 265 + Math.round(2 * beat);
  const cy = 78 - Math.round(2 * reach + beat);
  c.save();
  c.beginPath();
  c.rect(252, 43, 26, 25);
  c.clip();
  person(cx, cy, 2, 0, time, true);
  c.restore();
  const cooking = prep?.dish;
  if (!cooking) return;

  // Anchor the grip to the moving chef. Tools bridge the gap to the food.
  const x = 288;
  const gripX = cx + 9 + Math.round(2 * reach);
  let gripY = 65 - Math.round(beat * 4);
  if (cooking === "Burger") {
    box(275, 65, 28, 8, ink);
    for (let i = 0; i < 6; i++) r(277 + i * 4, 68, 2, 2 + (i % 2), "#ff862b");
    const h = Math.round(beat * 12);
    r(gripX, gripY - 1, 12, 3, ink);
    box(281, gripY - 2, 16, 5, "#b5d3d5");
    oval(x, 57 - h, 17, 7, ink);
    oval(x, 58 - h, 15, 5, "#a64527");
    for (const i of [-4, 0, 4]) r(x + i, 59 - h, 2, 3, "#6a2823");
    if (beat < 0.25) r(x - 7, 57 - h, 14, 3, gold);
    serviceIcon(307, 60, "Burger");
  } else if (cooking === "Pizza") {
    const h = Math.round(13 * beat);
    box(279, gripY - 1, 24, 5, "#d07b37");
    r(gripX, gripY, 8, 2, "#eeb05b");
    oval(x, 55 - h, 25, 11, ink);
    oval(x, 56 - h, 23, 9, "#f6a540");
    oval(x, 57 - h, 19, 7, "#ffdf64");
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + phase;
      r(x - 1 + Math.cos(a) * 7, 59 - h + Math.sin(a) * 2, 3, 3, "#ce3525");
    }
  } else if (cooking === "Salad") {
    for (let i = 0; i < 7; i++) {
      const f = (time * 1.1 + i / 7) % 1;
      const a = 279 + f * 19,
        b = 60 - 4 * f * (1 - f) * (10 + (i % 3) * 3);
      if (i % 3 === 0) box(a, b, 5, 5, "#ff5a37");
      else leaf(a, b, i);
    }
    box(275, 62, 27, 5, cream);
    box(278, 65, 21, 7, "#65acc4");
    r(280, 66, 17, 2, "#aceadb");
    gripY -= Math.round(4 * reach);
    for (let i = 0; i < 10; i++)
      r(gripX + i, gripY + ((63 - gripY) * i) / 10, 3, 3, "#ed9f4c");
  } else if (
    cooking === "Fish" ||
    cooking === "Shrimp" ||
    cooking === "Steak"
  ) {
    // Lift the skillet, keeping the handle under the cook's hand.
    box(x - 14, 66, 29, 6, ink);
    for (let i = -11; i < 13; i += 4)
      r(x + i, 67, 2, 2 + (i % 3 === 0 ? 1 : 0), "#ff862b");
    r(gripX, gripY - 1, 14, 3, ink);
    box(x - 9, gripY - 2, 21, 5, "#66748b");
    r(x - 8, gripY - 1, 19, 1, "#c5e0e1");
    const lift = cooking === "Steak" ? 0 : Math.round(beat * 9);
    serviceIcon(x + 1, gripY - 7 - lift, cooking);
    if (cooking === "Steak") steam(x, 51, phase);
  } else if (
    cooking === "Miso" ||
    cooking === "Soup" ||
    cooking === "Risotto" ||
    cooking === "Pasta"
  ) {
    const pasta = cooking === "Pasta";
    const color = pasta
      ? "#ffe36b"
      : cooking === "Risotto"
        ? "#ffe9bd"
        : "#ff8047";
    // A pot with a short ladle. Noodles lift with the fork.
    r(x - 14, 61, 28, 3, ink);
    box(x - 11, 59, 22, 12, cooking === "Soup" ? "#c94035" : "#6c899d");
    r(x - 8, 64, 3, 5, "#ffffff65");
    oval(x, 56, 24, 8, ink);
    oval(x, 57, 20, 5, color);
    steam(x, 55, phase);
    for (let i = 0; i < 4; i++) {
      const a = phase + (i * Math.PI) / 2;
      r(
        x + Math.cos(a) * 7,
        59 + Math.sin(a),
        3,
        2,
        i % 2 ? "#66a847" : "#d55835",
      );
    }
    gripY -= Math.round(5 * reach);
    const spoonX = x + Math.round(4 * Math.sin(phase));
    const spoonY = 60 - Math.round(beat * (pasta ? 10 : 2));
    if (pasta)
      for (const offset of [-2, 1, 4])
        r(spoonX + offset, spoonY, 1, 61 - spoonY, color);
    for (let i = 0; i <= spoonX - gripX; i++)
      r(
        gripX + i,
        gripY + ((spoonY - gripY) * i) / (spoonX - gripX),
        2,
        2,
        "#965333",
      );
    oval(spoonX, spoonY - 1, 6, 3, pasta ? cream : "#b96c3a");
    serviceIcon(307, 60, cooking);
  } else if (
    cooking === "Nigiri" ||
    cooking === "Salmon" ||
    cooking === "Temaki"
  ) {
    box(x - 13, 62, 28, 8, "#f5bb63");
    serviceIcon(x + 6, 60, cooking);
    // Lay a slice of fish on the rice with long wooden chopsticks.
    gripY -= Math.round(9 * reach);
    for (let i = 0; i < 15; i++) {
      r(gripX + i, gripY - 5 + i / 3, 1, 2, ink);
      r(gripX + i, gripY - 2 + i / 5, 1, 2, "#a95535");
    }
    box(gripX + 11, gripY - 2, 8, 4, "#ff8154");
  } else if (
    cooking === "Rolls" ||
    cooking === "Maki" ||
    cooking === "Uramaki"
  ) {
    // Slice the log on a bamboo mat. Finished pieces move to the right.
    box(x - 12, 62, 28, 7, "#f5bb63");
    for (let i = 0; i < 8; i++) r(x - 10 + i * 3, 63, 1, 5, "#b46c3c");
    gripY -= Math.round(5 * reach);
    const cut = Math.min(3, Math.floor(progress * 4));
    box(x - 9, 57, 15 - cut * 3, 8, "#1d4543");
    r(x - 8, 58, 12 - cut * 3, 2, "#408074");
    for (let i = 0; i < cut; i++)
      maki(x + 11 - i * 6, 60, i === 1 ? "#91c548" : "#ff8853");
    box(gripX + 1, gripY - 3, 11, 5, "#cfedf0");
    r(gripX + 2, gripY, 9, 1, cream);
  } else if (
    cooking === "Tart" ||
    cooking === "Sundae" ||
    cooking === "Mousse"
  ) {
    // Bring a fresh garnish down to the dessert on each beat.
    oval(x, 65, 26, 6, ink);
    oval(x, 65, 24, 4, cream);
    serviceIcon(x, 60, cooking);
    gripY = 65 - Math.round(10 * reach);
    const tip = gripY - 3;
    r(gripX, tip, 11, 2, "#b4dce4");
    oval(gripX + 10, tip - 1, 6, 4, cream);
    const topping =
      cooking === "Mousse"
        ? "#633241"
        : cooking === "Tart"
          ? "#cf2852"
          : "#ff92bf";
    if (reach === 1)
      box(gripX + 9, tip - 5 + Math.round(7 * beat), 4, 4, topping);
  } else {
    // Rotate the cake under the piping bag instead of reaching across it.
    oval(x, 65, 30, 6, cream);
    box(277, 58, 23, 10, "#af375a");
    r(278, 63, 21, 2, "#ffd3c2");
    r(278, 59, 21, 3, "#ff85aa");
    const icing = Math.round(18 * Math.min(1, progress * 1.2));
    for (let i = 0; i < icing; i += 3)
      box(278 + icing - i - 1, 56, 5, 5, cream, "#f68bb1");
    if (progress > 0.85) {
      box(x - 2, 52, 6, 6, "#ed364c");
      if (cooking === "Party cake") candle(x - 7, 57);
    }
    gripY = 65 - Math.round(10 * reach);
    for (let i = 0; i < 9; i++)
      r(gripX - 2 + i, gripY - 6 + i, 10 - i, 2, i < 3 ? "#ff82a4" : cream);
  }

  // A short sleeve and cuff keep the elbow below the shoulder.
  const shoulderY = cy - 10 - breath(time, 2);
  const cuffY = Math.round((shoulderY + gripY) / 2);
  box(cx + 4, shoulderY - 3, 7, 7, cream);
  box(cx + 7, cuffY - 3, 6, 7, cream);
  r(cx + 8, cuffY, 2, shoulderY - cuffY + 1, cream);
  r(cx + 8, cuffY + 2, 4, 1, "#e5ba8e");
  box(gripX - 3, gripY - 3, 7, 7, "#ffcb94");
}

function seatedGuest(t: Table, seat: number, time: number, standing: boolean) {
  const { x, y } = seatPosition(t.x, t.y, t.capacity, seat);
  const party = t.party!;
  const k = party.id + seat;
  const kind = party.personality;
  const [hair, light, skin, shirt] = guestPalette(k, seat, kind);
  const child = kind === "family" && seat >= 2;
  const elapsed = t.duration - t.time;
  const photo =
    kind === "influencer" &&
    seat === 0 &&
    t.phase === "Eating" &&
    elapsed < 1.5;
  const eating = t.phase === "Eating" && !photo;
  const reading = t.phase === "Reading";
  const pair = seat >> 1;
  const right = seat % 2 === 1;
  const partner = party.size > pair * 2 + 1;
  // A pair shares a conversation clock but takes alternating turns.
  const turn = (time + party.id * 0.83 + pair * 1.25) % 4.8;
  const beat = turn % 2.4;
  const myTurn = right ? turn >= 2.4 : turn < 2.4;
  const speaking =
    partner && !reading && !photo && !eating && myTurn && beat < 1.8;
  const nod =
    beat > 1.3 && beat < 1.8 && !speaking && partner && !eating && !reading;
  const bite = (time + 0.76 * k + pair * 0.35) % (2.8 + 0.12 * (k % 4));
  const lift = eating
    ? Math.max(0, Math.min(1, (bite - 0.2) / 0.58, (1.75 - bite) / 0.55))
    : 0;
  const chewing = eating && bite > 1 && bite < 2.5;
  const gesture = speaking ? Math.sin((beat * Math.PI) / 1.8) ** 2 : 0;
  const lean = reading ? 1 : Math.round(lift + gesture);
  const rise = breath(time, k + 1);
  const head = (child ? -16 : -19) - rise + (nod || reading ? 1 : 0);
  const mouth = speaking
    ? Math.sin(time * 16) > 0
    : chewing && Math.sin(time * 12) > 0;
  c.save();
  c.translate(
    x,
    y + (t.capacity === 1 ? -5 : t.capacity === 2 ? 2 : pair ? 3 : 5),
  );
  // The counter runs above the stools. Show the guest from behind,
  // with feet on the stool rest or planted at the takeaway window.
  if (t.capacity === 1) {
    const top = head - (standing ? 3 : 0) + Math.round(lift);
    for (const side of [-1, 1]) {
      const leg = side * (standing ? 3 : 6);
      box(leg - 2, -7, 5, standing ? 11 : 7, "#583742");
      box(leg - 3, standing ? 1 : -2, 6, 4, "#423343");
      const arm = side * 9;
      const reach = side > 0 && eating ? Math.round(lift * 5) : 0;
      box(arm - 2, top + 8, 5, 6, shirt);
      box(arm - 2, top + 4 + reach, 5, 5, skin);
      if (side > 0 && eating) {
        r(arm, top + reach, 2, 5, "#d6eeee");
        box(arm - 1, top - 1 + reach, 4, 3, gold);
      }
    }
    box(-7, top + 9, 15, -top - 10, shirt);
    r(-6, -4, 13, 2, "#531c3844");
    r(-5, top + 11, 10, 1, "#ffffff66");
    box(-9, top + 5, 19, 5, skin);
    box(-7, top, 15, 11, hair);
    box(-8, top + 2, 17, 7, hair);
    r(-6, top + 2, 10, 2, light);
    r(-4, top + 1, 7, 1, light);
    r(-5, top + 8, 11, 2, "#38192d44");
    if (kind) guestStyle(0, top, kind, seat, "back");
    else if (k % 2) {
      box(-7, top - 1, 15, 5, shirt);
      r(-2, top + 2, 5, 2, cream);
    }
    if (kind === "business") briefcase(-12, -2);
    if (reading) {
      box(-15, -22, 8, 11, pine);
      r(-13, -20, 4, 1, cream);
      r(-13, -17, 4, 1, gold);
    }
    if (photo) {
      camera(12, -16 - Math.round(5 * Math.sin((elapsed * Math.PI) / 1.5)));
      if (elapsed > 0.65 && elapsed < 0.92) {
        r(13, -26, 7, 1, cream);
        r(16, -29, 1, 7, cream);
      }
    }
    c.restore();
    return;
  }
  if (right) c.scale(-1, 1);
  // Bent knees and a short seated torso. The feet stay planted.
  box(-4, -5, 12, 6, "#483348");
  box(4, -4, 5, 7, "#583742");
  box(4, 0, 7, 4, "#423343");
  box(-6, -11 - rise, 12, 10 + rise, shirt);
  r(-5, -5, 3, 3, "#531c383b");
  // Draw one profile and mirror it for the opposite side.
  const hx = lean;
  box(hx - 7, head, 14, 12, hair);
  box(hx - 8, head + 2, 16, 8, hair);
  r(hx, head + 3, 7, 7, skin);
  r(hx + 1, head + 10, 5, 1, skin);
  r(hx + 7, head + 6, 2, 2, ink);
  r(hx + 6, head + 6, 2, 1, skin);
  r(hx - 6, head + 2, 9, 2, light);
  r(hx - 4, head + 1, 7, 1, light);
  r(hx - 2, head + 3, 4, 3, hair);
  r(hx - 3, head + 6, 3, 3, skin);
  r(hx - 2, head + 7, 1, 1, "#ba6953");
  const closed = blink(time, k + 1) || nod;
  r(hx + 4, head + (closed ? 6 : 5), 2, closed ? 1 : 2, ink);
  r(hx + 2, head + 7, 2, 1, "#e77b64");
  r(hx + 5, head + 8, 2, mouth ? 2 : 1, mouth ? ink : "#a14c40");
  if (kind) guestStyle(hx, head, kind, seat, "profile");
  else if (k % 2) {
    box(hx - 6, head - 1, 12, 5, shirt);
    box(hx - 8, head + 2, 17, 3, shirt);
    r(hx - 4, head, 4, 1, cream);
  }
  // Raise the forearm from the plate to the mouth, or gesture while talking.
  const handX = Math.round(
    photo ? 10 : reading ? 9 : eating ? 10 - 4 * lift : 6 + 4 * gesture,
  );
  const handY = Math.round(
    photo
      ? -7 - 6 * Math.sin((elapsed * Math.PI) / 1.5)
      : reading
        ? -6
        : eating
          ? -6 - lift - 3 * Math.sin(lift * Math.PI)
          : -5 - 4 * gesture,
  );
  const elbow = -4 - rise;
  for (const edge of [true, false]) {
    const size = edge ? 5 : 3;
    for (let i = 0; i <= handX; i++)
      r(
        i - (edge ? 2 : 1),
        elbow + ((handY - elbow) * i) / handX - (edge ? 2 : 1),
        size,
        size,
        edge ? ink : skin,
      );
  }
  box(-4, -9 - rise, 6, 7, shirt);
  r(-2, -8 - rise, 2, 2, "#ffffff55");
  if (kind === "business" && seat === 0) briefcase(-8, -2);
  if (photo) {
    camera(handX + 1, handY - 2);
    // A single short glint at the top of the lift.
    if (elapsed > 0.65 && elapsed < 0.92) {
      r(handX + 8, handY - 9, 7, 1, cream);
      r(handX + 11, handY - 12, 1, 7, cream);
    }
  } else if (eating) {
    // The spoon angles up as the diner brings a bite to their lips.
    const tipX = Math.round(15 - 6 * lift);
    const tipY = Math.round(
      -12 - lift * (rise - 1) - 3 * Math.sin(lift * Math.PI),
    );
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const sx = handX + (tipX - handX) * u,
        sy = handY - 1 + (tipY - handY + 1) * u;
      r(sx, sy, 2, 2, ink);
      r(sx, sy, 1, 1, "#e1faff");
    }
    if (bite < 1.05) {
      const color =
        t.dish === "Salad"
          ? "#8ccc50"
          : t.dish === "Cake" || t.dish === "Party cake"
            ? "#ff86ae"
            : gold;
      box(tipX - 1, tipY - 2, 4, 4, color);
    }
  } else if (reading) {
    box(9, -13, 6, 10, pine);
    r(10, -11, 4, 1, cream);
    r(10, -9, 3, 1, gold);
    r(8, -7, 3, 3, skin);
  } else if (gesture > 0.5) {
    r(handX, handY - 3, 2, 3, skin);
  }
  c.restore();
}

export function table(t: Table, time: number, venue = 1, standing = false) {
  const { x, y, capacity: n, party, phase } = t;
  // Between courses the party stays at the table while dishes are cleared.
  const clearing = phase === "Clear" || phase === "Clearing";
  const seated = party && phase !== "Walking" && (!clearing || !!t.dish);
  const w = n <= 2 ? 52 : 68;
  if (venue === sakuraSushi && n === 2) sushiBooth(x, y);
  else if (n !== 1) {
    const { wood, cloth, shine, trim } = finishes[venue];
    oval(x, y + 11, w + 25, 14, "#71323855");
    for (let i = 0; i < n; i++) {
      const a = x + (i % 2 ? 1 : -1) * (w / 2 + 5),
        b = y + (n === 2 ? 4 : i < 2 ? -5 : 13);
      box(a - 7, b - 9, 14, 20, venue === 1 ? "#74373a" : wood);
      box(a - 6, b - 7, 12, 9, venue === 1 ? "#bb623b" : cloth);
      box(a - 8, b + 1, 16, 7, venue === 1 ? "#edac5a" : shine);
      r(a - 5, b + 8, 10, 4, venue === 1 ? "#af5736" : wood);
    }
    for (const d of [-1, 1])
      box(
        x + d * (w / 2 - 6) - 3,
        y + 8,
        6,
        12,
        venue === 1 ? "#9b4e33" : wood,
      );
    if (venue === littleItaly) {
      // The overlapping warp and weft make the dark checks in a gingham cloth.
      box(x - w / 2, y - 13, w, 31, "#ae3837");
      r(x - w / 2 + 1, y - 12, w - 2, 24, "#fff4d5");
      for (let i = 0; i < w - 2; i += 10)
        r(x - w / 2 + 1 + i, y - 12, 5, 28, "#ee9281");
      for (let j = 0; j < 24; j += 10)
        r(x - w / 2 + 1, y - 12 + j, w - 2, 5, "#db30288a");
      r(x - w / 2 + 1, y + 12, w - 2, 1, "#7f352e");
      if (phase === "Empty") {
        oval(x, y + 3, 13, 4, "#9f332b88");
        box(x - 3, y - 5, 7, 10, pine);
        r(x - 1, y - 9, 3, 6, pine);
        r(x - 1, y - 2, 3, 4, cream);
      }
    } else {
      if (venue === 3) {
        panel(x - w / 2, y - 13, w, 29, "#fff1d2", "#cf9294");
        for (let i = 0; i < w - 3; i += 5)
          r(x - w / 2 + 2 + i, y + 9, 2, 6, "#dca494");
        r(x - 11, y - 12, 22, 27, trim);
      } else {
        panel(x - w / 2, y - 12, w, 28, "#dc7946", "#8d4030");
        box(x - w / 2 + 1, y - 13, w - 2, 24, "#ffe09c", "#8b4937");
        for (let i = 0; i < w - 4; i += 5)
          r(x - w / 2 + 2 + i, y - 12, 2, 21, "#f7b76c");
      }
      r(x - 10, y - 12, 20, 27, cloth);
      for (let i = 0; i < 5; i++) r(x - 10 + i * 4, y - 12, 2, 27, shine);
      if (venue === 1)
        for (let i = 0; i < 7; i++)
          r(x - 10, y - 12 + i * 4, 20, 2, "#ffdf9a65");
      if (venue === 2)
        for (const side of [-1, 1]) r(x + side * 7 - 1, y - 12, 2, 27, cream);
    }
    if (venue === 3 && phase === "Empty") {
      oval(x, y + 2, 11, 4, wood);
      box(x - 3, y - 7, 6, 11, cream);
      oval(x, y - 17, 14, 14, "#ffc85342");
      oval(x, y - 13, 5, 7, gold);
      r(x, y - 11, 1, 3, cream);
    }
  }
  // Dishes arrive with the food. Clearing lifts the stack off a bare runner.
  if (
    (venue !== tacoTruck || phase === "Eating") &&
    party &&
    ["Eating", "Pay", "Paying", "Clear"].includes(phase)
  )
    for (let i = 0; i < party.size; i++) {
      const a = n === 1 ? x : x + (i % 2 ? 1 : -1) * (w / 2 - 9),
        b = y + (n <= 2 ? -2 : i < 2 ? -7 : 8);
      oval(a, b - 3, 12, 8, "#a05c42");
      oval(a, b - 4, 12, 8, "#fffee0");
      oval(a, b - 3, 8, 5, "#efbb7f");
      oval(a, b - 3, 6, 4, cream);
    }
  if (seated) {
    for (let i = 0; i < party.size; i++) seatedGuest(t, i, time, standing);
  }
}

// Shared silhouettes for table requests, the tray and the service counters.
export type ServiceIcon =
  | "Tea"
  | "Ticket"
  | Dish
  | "Dishes"
  | "Coffee"
  | "Menu"
  | "Coins"
  | "Clock"
  | "Pot";
export function serviceIcon(x: number, y: number, kind: ServiceIcon) {
  const white = "#fffbea",
    blue = "#86bdc3";
  switch (kind) {
    case "Pancakes":
      oval(x, y + 1, 18, 6, cream);
      for (let j = 0; j < 3; j++) {
        oval(x, y - 1 - j * 2, 15, 6, "#a34a24");
        oval(x, y - 2 - j * 2, 15, 5, "#f1a94a");
      }
      r(x - 5, y - 4, 9, 2, "#b65223");
      r(x + 2, y - 3, 2, 5, "#b65223");
      r(x - 2, y - 6, 5, 3, "#fff285");
      break;
    case "Eggs":
      oval(x - 2, y - 5, 13, 11, white);
      oval(x + 4, y - 3, 9, 9, cream);
      oval(x - 2, y - 3, 7, 7, "#ff9b18");
      r(x - 3, y - 2, 3, 2, gold);
      break;
    case "Toast":
      box(x - 6, y - 4, 12, 11, "#de7c38");
      oval(x, y - 7, 16, 7, "#de7c38");
      r(x - 4, y - 4, 8, 9, cream);
      r(x - 3, y - 2, 6, 5, "#d53e49");
      break;
    case "Waffle":
      box(x - 7, y - 6, 14, 13, "#ffbd48");
      for (let j = -4; j <= 4; j += 4)
        for (let i = -4; i <= 4; i += 4)
          r(x + i - 1, y + j - 1, 2, 2, "#ad5226");
      break;
    case "Bacon":
      for (let i = -6; i < 6; i++)
        for (const j of [-5, 1]) {
          const v = y + j + Math.round(Math.sin(i));
          r(x + i, v, 1, 4, "#e04436");
          r(x + i, v + 1, 1, 1, cream);
        }
      break;
    case "Taco":
      oval(x, y - 5, 17, 11, "#74b942");
      r(x - 7, y - 4, 13, 4, "#ec4e32");
      oval(x, y - 2, 16, 10, gold);
      r(x - 8, y + 3, 16, 3, "#d47927");
      break;
    case "Bowl":
      oval(x, y - 5, 16, 9, "#90ba4c");
      r(x - 4, y - 6, 7, 3, cream);
      r(x + 1, y - 5, 5, 3, "#dc402a");
      box(x - 8, y - 1, 16, 6, "#3accce");
      r(x - 5, y + 5, 10, 2, pine);
      break;
    case "Lime":
      box(x - 5, y - 6, 11, 13, "#95da41");
      r(x - 6, y - 5, 13, 2, cream);
      r(x + 2, y - 9, 2, 6, "#da3640");
      oval(x - 5, y - 8, 6, 6, "#f0fc80");
      break;
    case "Nachos":
      for (const dx of [-5, 4, 0])
        for (let a = 0; a < 8; a++)
          r(
            x + dx - Math.floor(a / 2),
            y - 6 + a + (dx ? 0 : 4),
            a + 1,
            1,
            dx ? gold : "#ef7232",
          );
      break;
    case "Wrap":
      box(x - 5, y - 6, 11, 14, cream);
      r(x - 4, y - 6, 8, 3, "#6dae49");
      r(x, y - 6, 4, 3, "#da4322");
      r(x - 4, y, 9, 6, "#d04035");
      break;
    case "Berries":
      oval(x, y - 4, 16, 10, "#6dc8cf");
      for (const i of [-5, 0, 5])
        oval(x + i, y - 5, 6, 6, i ? "#e63750" : "#774a98");
      r(x - 3, y - 7, 5, 2, "#95c955");
      break;
    case "Ticket":
      box(x - 5, y - 6, 10, 13, white);
      r(x - 3, y - 4, 6, 2, "#e45136");
      for (let j = 0; j < 3; j++)
        r(x - 3, y - 1 + j * 2, j === 2 ? 3 : 6, 1, ink);
      break;
    case "Burger":
      oval(x, y + 1, 16, 6, ink);
      oval(x, y + 1, 14, 4, white);
      box(x - 6, y - 4, 12, 8, "#e8592e");
      r(x - 5, y - 3, 10, 3, "#ffb93d");
      r(x - 4, y - 3, 4, 1, cream);
      r(x - 5, y, 10, 1, "#813333");
      r(x - 4, y + 1, 8, 1, "#88bb46");
      r(x - 1, y - 6, 3, 3, "#398550");
      r(x + 2, y - 5, 2, 2, "#398550");
      break;
    case "Margherita":
    case "Mushroom":
      oval(x, y - 7, 18, 15, ink);
      oval(x, y - 6, 16, 12, gold);
      oval(x, y - 5, 14, 10, kind === "Mushroom" ? "#ffe298" : "#e53321");
      if (kind === "Margherita") {
        for (const [a, b] of [
          [-4, -3],
          [2, -4],
          [0, 1],
        ])
          oval(x + a, y + b, 4, 3, white);
        r(x - 2, y - 5, 2, 3, "#368040");
        r(x + 3, y, 3, 2, pine);
      } else {
        for (const [a, b] of [
          [-4, -4],
          [3, -4],
          [0, 0],
        ]) {
          oval(x + a, y + b, 5, 3, "#834137");
          r(x + a - 1, y + b + 2, 2, 2, ink);
        }
      }
      break;
    case "Pizza":
      sprite(
        x - 8,
        y - 6,
        [
          "..000000000000..",
          ".01111111111110.",
          ".01222222222210.",
          ".03334433334330.",
          "..034443334430..",
          "..033433333330..",
          "...0333353330...",
          "...0333444330...",
          "....03344330....",
          "....0353330.....",
          ".....03330......",
          "......030.......",
          ".......0........",
        ],
        [ink, "#bc5327", "#ff9637", "#ffe14e", "#d92829", pine],
      );
      break;
    case "Salad":
      sprite(
        x - 8,
        y - 6,
        [
          "......000.......",
          "...0001210.00...",
          "..012012100210..",
          ".0112212121210..",
          ".01213321122330.",
          "..0213322121330.",
          ".00000000000000.",
          ".04444444444440.",
          "..054444444450..",
          "..055444444550..",
          "...0555555550...",
          "....00000000....",
        ],
        [ink, "#2cab53", "#b0ec52", "#ff5037", white, "#449bc4"],
      );
      break;
    case "Party cake":
    case "Cake":
      sprite(
        x - 8,
        y - 6,
        [
          ".........00.....",
          "........010.....",
          ".......02220....",
          "......023220....",
          "....0002222000..",
          "..0333333333340.",
          ".03334333343340.",
          ".04444444444440.",
          ".05555555555550.",
          ".03333333333330.",
          ".04444444444440.",
          ".05555555555550.",
          ".00000000000000.",
        ],
        [ink, pine, "#e12138", white, "#ff91bd", "#b73366"],
      );
      if (kind === "Party cake") candle(x - 4, y);
      break;
    case "Soup":
      // Steam over a handled red crock.
      for (const i of [-3, 1]) {
        r(x + i, y - 6, 2, 2, white);
        r(x + i + 1, y - 4, 2, 2, white);
      }
      box(x - 8, y, 16, 5, "#f25537");
      box(x - 6, y - 2, 12, 9, "#b83338");
      r(x - 5, y + 2, 10, 2, "#f04c37");
      r(x - 4, y + 2, 2, 3, "#ff9b5b");
      oval(x, y - 2, 12, 4, ink);
      oval(x, y - 1, 10, 2, gold);
      r(x + 1, y - 1, 3, 1, "#63ad48");
      break;
    case "Nigiri":
    case "Salmon":
      box(x - 6, y - 2, 13, 8, white);
      box(x - 8, y - 5, 17, 7, kind === "Nigiri" ? "#e23860" : "#ff733d");
      for (const i of [-4, 1, 6])
        for (let j = 0; j < 4; j++)
          r(x + i - Math.floor(j / 2), y - 4 + j, 2, 1, "#ffbc8f");
      if (kind === "Nigiri") r(x - 2, y - 5, 5, 11, pine);
      break;
    case "Miso":
      oval(x, y - 3, 16, 10, ink);
      r(x - 4, y + 5, 8, 2, ink);
      r(x - 6, y + 1, 12, 3, "#ca3340");
      oval(x, y - 5, 17, 7, ink);
      oval(x, y - 4, 14, 5, "#db8534");
      r(x - 4, y - 4, 3, 3, cream);
      r(x + 2, y - 2, 3, 2, white);
      r(x - 1, y - 2, 2, 2, "#5da83b");
      r(x + 3, y - 4, 2, 2, pine);
      break;
    case "Temaki":
      sprite(
        x - 7,
        y - 7,
        [
          "........2.....",
          ".....32224.44.",
          "....33133444..",
          "....11111122..",
          "...0113311112.",
          "...001111111..",
          "..000051110...",
          "..00555500....",
          ".00005500.....",
          ".000000.......",
          ".00500........",
          "0000..........",
          "00............",
        ],
        [pine, white, "#95d142", "#ff7540", gold, "#388a7b"],
      );
      break;
    case "Uramaki":
      for (const dx of [-4, 4]) {
        box(x + dx - 4, y - 5, 9, 11, white);
        box(x + dx - 3, y - 4, 7, 7, gold, pine);
        r(x + dx - 2, y - 3, 2, 3, "#82c43a");
        r(x + dx - 2, y + 3, 2, 1, "#c08f54");
      }
      break;
    case "Maki":
    case "Rolls":
      maki(x, y - 2, "#ff8154");
      maki(x - 4, y + 2, "#ff6c47");
      maki(x + 4, y + 2, "#93c944");
      break;
    case "Shrimp":
      sprite(
        x - 8,
        y - 6,
        [
          ".....00000......",
          "...001123300....",
          "..01221332230...",
          ".0122313221230..",
          ".0133000011130..",
          ".0330....01110..",
          "..00....022210..",
          ".......0112110..",
          ".000..0331110...",
          ".01100113300....",
          "..01103300......",
          ".0111000........",
          ".0000...........",
        ],
        [ink, "#ee4f38", "#ffac72", white],
      );
      break;
    case "Fish":
      sprite(
        x - 8,
        y - 6,
        [
          ".......000......",
          ".....001110.....",
          "....02222200..00",
          "..00223232110010",
          ".022322222221210",
          "022002222222220.",
          "022002222222210.",
          "0333333223322210",
          ".033333333330010",
          "..0003311000..00",
          ".....0010.......",
          ".......0........",
        ],
        [ink, "#3678bd", "#62d5e0", white],
      );
      break;
    case "Steak":
      sprite(
        x - 8,
        y - 6,
        [
          "...000000.......",
          "..01111110......",
          ".0122322210.....",
          "0122322232100...",
          "012432232222100.",
          "0122423222232210",
          "0122232422322210",
          "0522322243222210",
          ".052222232224210",
          ".05511111111150.",
          "..005555555550..",
          "....000000000...",
        ],
        [ink, "#ffb77a", "#cf5939", "#7b2c2d", "#ff9761", "#973234"],
      );
      break;
    case "Pasta":
      sprite(
        x - 8,
        y - 6,
        [
          ".....00.00......",
          "....0120210.....",
          "....01221000....",
          "...003333330....",
          "..04335333340...",
          ".0434443345440..",
          ".0454544454540..",
          "044545545544540.",
          "066666666666660.",
          ".0666666666660..",
          "..00000000000...",
        ],
        [ink, pine, "#8ac83b", "#eb3526", "#ffdf4f", "#f59129", white],
      );
      break;
    case "Risotto":
      // Mushrooms and herbs on a mound of rice in a violet dish.
      oval(x, y - 2, 16, 9, ink);
      oval(x, y - 1, 14, 7, "#9374cc");
      oval(x, y - 4, 14, 8, ink);
      oval(x, y - 3, 12, 6, "#ffeab0");
      for (const i of [-4, 1]) {
        r(x + i + 1, y - 3, 2, 3, "#be6c40");
        box(x + i, y - 5, 5, 4, "#ec985d");
        r(x + i, y + 1, 2, 1, "#60a646");
      }
      r(x - 4, y + 4, 8, 1, "#d4b8ff");
      break;
    case "Tart":
      sprite(
        x - 8,
        y - 6,
        [
          "......00..00....",
          "....001100210...",
          "...0322111220...",
          "..032220322220..",
          ".0422220222240..",
          "044442444244440.",
          "055555555555550.",
          ".0565656565650..",
          ".0565656565650..",
          "..05555555550...",
          "...000000000....",
        ],
        [ink, pine, "#d93258", "#ff919d", cream, gold, "#ce722d"],
      );
      break;
    case "Mousse":
      sprite(
        x - 8,
        y - 6,
        [
          ".........00.....",
          ".......00110....",
          "......01110.....",
          ".....022330.....",
          "....02333330....",
          "...0233333440...",
          "...0333344440...",
          "..055555555550..",
          "..055444444550..",
          "...0555555550...",
          "....00055000....",
          "....05555550....",
          ".....000000.....",
        ],
        [ink, "#89c754", "#f5af83", "#ac5a38", "#75353c", "#b2e8ed"],
      );
      break;
    case "Sundae":
      sprite(
        x - 8,
        y - 6,
        [
          ".......00.......",
          "......0110......",
          ".....022220..00.",
          "....02222220030.",
          "...00022200030..",
          "..04440445550...",
          ".0444440555550..",
          ".0444440555550..",
          ".0666666666660..",
          "..06666666660...",
          "...00066000.....",
          ".....06660......",
          "....0000000.....",
        ],
        [ink, "#ec2641", white, gold, "#f687aa", "#81daa5", "#549fd1"],
      );
      break;
    case "Dishes":
      for (const row of [3, 0, -3]) {
        oval(x, y + row - 1, 16, 5, ink);
        oval(x, y + row - 1, 14, 3, blue);
        oval(x, y + row - 1, 12, 2, white);
      }
      r(x - 4, y - 4, 4, 2, "#9f4b29");
      r(x + 2, y - 4, 2, 1, "#9f4b29");
      break;
    case "Tea":
      oval(x, y + 3, 16, 5, ink);
      oval(x, y + 3, 14, 3, white);
      box(x - 6, y - 4, 12, 10, "#86cfad");
      r(x - 5, y - 3, 10, 3, "#355c3e");
      r(x - 4, y - 3, 8, 2, "#b6d84b");
      r(x - 4, y, 2, 4, white);
      r(x + 2, y, 3, 3, "#367967");
      r(x - 2, y - 8, 2, 3, white);
      r(x + 2, y - 7, 1, 2, white);
      break;
    case "Coffee":
      cup(x - 1, y + 4);
      r(x - 2, y - 5, 2, 2, white);
      break;
    case "Coins":
      coin(x + 2, y - 2);
      coin(x - 3, y + 2);
      break;
    case "Menu":
      for (const d of [-7, 0]) {
        box(x + d, y - 5, 8, 11, white);
        r(x + d + 2, y - 3, 4, 2, "#c44c30");
        r(x + d + 2, y, 4, 1, ink);
        r(x + d + 2, y + 2, 3, 1, ink);
      }
      break;
    case "Clock":
      oval(x, y - 6, 12, 13, ink);
      oval(x, y - 5, 10, 11, white);
      r(x - 1, y - 3, 2, 5, ink);
      r(x, y, 3, 2, ink);
      break;
    case "Pot":
      box(x - 6, y - 1, 12, 7, blue);
      r(x - 8, y, 16, 2, ink);
      r(x - 4, y + 2, 2, 2, white);
      box(x - 7, y - 4, 14, 4, white);
      r(x - 2, y - 5, 4, 2, ink);
      break;
  }
}
