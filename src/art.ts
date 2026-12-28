import type { Equipment } from "./career.ts";
import type { Dish } from "./game.ts";
import { seatPosition } from "./departures.ts";
// Artwork uses a 480 × 270 grid. Text gets two physical pixels per grid unit.
export let c: CanvasRenderingContext2D;
export function use(ctx: CanvasRenderingContext2D) {
  c = ctx;
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.imageSmoothingEnabled = false;
}
export const ink = "#482735",
  cream = "#fff1c7",
  gold = "#ffc54e",
  pine = "#21534b";
export function r(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function box(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  edge = ink,
) {
  r(x + 1, y, w - 2, h, edge);
  r(x, y + 1, w, h - 2, edge);
  r(x + 1, y + 1, w - 2, h - 2, color);
}
export function panel(
  x: number,
  y: number,
  w: number,
  h: number,
  color = cream,
  shade = "#d99a63",
) {
  box(x, y + 2, w, h, ink);
  box(x, y, w, h, color);
  r(x + 2, y + h - 3, w - 4, 2, shade);
  r(x + 2, y + 1, w - 4, 1, "#ffffff60");
}
export function text(
  s: string,
  x: number,
  y: number,
  size = 10,
  color = ink,
  align: CanvasTextAlign = "center",
) {
  c.font = size + 'px "Jersey 10"';
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(s, x, y + 0.5);
}
export function oval(
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  for (let i = 0; i < h; i++) {
    const dx = Math.round(
      (w * Math.sqrt(1 - (((i + 0.5) * 2) / h - 1) ** 2)) / 2,
    );
    r(x - dx, y + i, 2 * dx, 1, color);
  }
}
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
function cabinet(x: number, y: number, w: number) {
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
export function cup(x: number, y: number) {
  box(x + 1, y - 5, 6, 5, cream);
  box(x - 4, y - 6, 9, 7, "#fff6d8");
  r(x - 3, y - 5, 7, 2, "#823a2d");
  r(x - 2, y - 2, 5, 2, "#ffc479");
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
export function room(shop: Equipment) {
  let seed = 5;
  const rand = (n: number) => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  r(0, 0, 480, 270, "#ad593e");
  for (let y = 80; y < 260; y += 10) {
    for (let x = -rand(48); x < 480; x += 54) {
      r(x, y, 53, 9, ["#da8854", "#dc9055", "#d58250", "#e19357"][rand(4)]);
      r(x, y, 53, 1, "#f3ab64");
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
  if (!shop.decor) {
    // Worn floorboards, old nail holes and patched planks.
    for (let i = 0; i < 36; i++) {
      const x = 94 + rand(348),
        y = 91 + 10 * rand(15);
      r(x, y, 18, 8, "#72343039");
      r(x + 2, y + 2, 1, 1, ink);
      r(x + 15, y + 2, 1, 1, ink);
      r(x + 4, y + 4, 10, 1, "#783e33");
      r(x + 8, y + 5, 4, 1, "#783e33");
    }
    r(0, 82, 480, 166, "#50293625");
  }
  for (const x of [49, 176, 348, 459])
    for (let i = 0; i < 87; i++) r(x - i * 0.58, 84 + i, 46, 1, "#fff28d26");
  // Back wall, windows and kitchen pass
  r(0, 28, 480, 54, "#854638");
  for (let x = 0; x < 480; x += 9) {
    r(x, 29, 8, 48, "#bb6943");
    r(x, 31, 2, 43, "#d98448");
  }
  box(0, 75, 480, 8, "#894535");
  r(0, 76, 480, 2, "#ffae5d");
  for (const x of [9, 143, 324, 414]) windowPane(x);
  for (const x of [3, 80, 209, 316, 472]) {
    box(x, 29, 8, 55, "#693534");
    r(x + 1, 30, 2, 51, "#aa5c39");
  }
  for (const x of shop.coffee ? [90, 376] : [376]) {
    for (let j = 0; j < 2; j++) {
      box(x, 46 + j * 14, 49, 4, "#ffb65f");
      for (let k = 0; k < 6; k++) jar(x + 2 + 8 * k, 37 + j * 14, k + j);
    }
  }

  cabinet(377, 72, 59);
  if (shop.coffee) {
    cabinet(88, 72, 61);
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
  box(384, 65, 45, 8, "#65999b");
  box(400, 55, 12, 13, "#cfe6d9");
  r(403, 58, 10, 9, "#bb6943");
  r(409, 58, 3, 4, "#fff1c7");
  for (let j = 0; j < 3; j++) box(415, 62 + j * 3, 11, 4, cream);
  box(217, 32, 99, 49, "#542c31");
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 10; i++)
      r(218 + i * 9, 34 + j * 9, 8, 8, j % 2 === i % 2 ? "#719887" : "#90b49a");
  for (let i = 0; i < 5; i++) jar(220 + 8 * i, 41, i);
  box(218, 50, 45, 4, "#d07a42");
  for (const x of [285, 300]) {
    r(x, 33, 2, 13, ink);
    box(x - 5, 42, 12, 11, "#8e4a32");
    box(x - 4, 43, 9, 8, "#d88348");
    r(x - 2, 44, 4, 1, cream);
  }
  person(265, 78, 2, 0, true);
  for (const x of [229, 244, 293]) {
    box(x - 6, 63, 12, 6, "#70858d");
    box(x - 7, 61, 14, 4, "#ccd5b9");
    r(x - 1, 59, 3, 2, ink);
  }
  cabinet(211, 68, 107);
  for (let x = 212; x < 317; x += 15) {
    box(x, 29, 16, 10, x % 2 ? cream : "#db4d39");
    r(x + 1, 32, 14, 2, x % 2 ? "#fffadf" : "#fd8450");
  }
  if (shop.stove) {
    for (const x of [227, 241, 291, 305]) {
      box(x - 6, 70, 12, 8, ink);
      r(x - 4, 73, 8, 3, "#f76022");
      r(x - 2, 72, 4, 4, gold);
    }
  }
  if (shop.decor) {
    for (const x of [78, 199, 331, 453]) lamp(x);
    for (const x of [153, 192, 365, 442]) plant(x, 84, 2);
  } else {
    lamp(199);
    for (const x of [147, 332]) {
      box(x, 47, 38, 7, "#754133");
      r(x + 2, 49, 34, 1, "#b77644");
      r(x + 3, 50, 2, 2, ink);
      r(x + 33, 50, 2, 2, ink);
    }
  }
  // Exit mat at the foot of the central aisle
  box(239, 230, 50, 22, pine);
  box(241, 232, 46, 18, pine, "#bcad64");
  text("EXIT", 264, 240, 12, cream);
  for (const x of [248, 280]) {
    for (let i = 0; i < 3; i++) r(x - 3 + i, 239 + i, 6 - 2 * i, 1, gold);
  }
  // Waiting alcove
  box(6, 66, 73, 180, "#854233");
  box(8, 68, 69, 176, "#346456", "#ffbf6a");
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
  panel(7, 57, 71, 20, "#883d35", "#602837");
  text("WAITING", 42, 67, 13, cream);
  for (let j = 0; j < 5; j++) {
    box(79, 75 + j * 40, 6, 11, "#894135");
    box(78, 73 + j * 40, 8, 6, gold);
  }
  // Woven mats edged with small diamond motifs
  for (const x of [174, 354])
    for (const y of [137, 211]) {
      const index = (y === 137 ? 0 : 2) + (x === 174 ? 0 : 1);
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
      if (!shop.decor) continue;
      const w = x === 174 ? 86 : 102;
      const a = x - w / 2;
      for (let i = 0; i < 42; i += 3) r(a - 3, y - 17 + i, w + 6, 2, "#fcc474");
      box(a, y - 18, w, 44, "#e6a457", "#983c30");
      box(a + 2, y - 16, w - 4, 40, "#b95639", "#e3743f");
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < w - 9; i += 8) {
          r(a + 5 + i, y - 14 + j * 33, 3, 3, "#ec9052");
          r(a + 6 + i, y - 15 + j * 33, 1, 5, "#ffb65c");
        }
    }
  if (shop.decor) {
    for (const x of [96, 462]) {
      plant(x, 127, 2);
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
  for (const x of [1, 474]) {
    r(x, 83, 5, 167, "#663037");
    r(x + 1, 84, 2, 165, "#bc6740");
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
  "......XXXXXXXX......",
  "....XXmmhhmbbmXX....",
  "...XmhhmmmbbmhmX....",
  "..XmhmmmbbstbmmmX...",
  "..XhmmbbtssstbmhX...",
  ".XmmbbtsssssssbmmX..",
  ".XhmbssbbsssbbsbmX..",
  ".XmmbssssssssssbmX..",
  ".XmbtswXsssswXstbX..",
  ".XhbsseXsssseXssmX..",
  ".XmbsppssssssppsmX..",
  ".XhmstsssuuusssthX..",
  ".XmhmbtsssssstbmhX..",
  "XhmhmbbttttttbmhmgX.",
  "XghhmbX......XmhghX.",
  ".XghghX......XhggX..",
  ".XhlgX........XglgX.",
  "..XglgX.......XlgX..",
  "...XXgX.......XgX...",
  ".....X.........X....",
];
export function server(x: number, y: number, step: number) {
  oval(x, y - 3, 19, 5, "#411d304a");
  for (const d of [-1, 1]) {
    const foot = x + (d < 0 ? -6 : 1);
    box(foot, y - 7 + step * d, 5, 7, "#394055");
    r(foot + 1, y - 2 + step * d, 3, 1, "#987774");
  }
  box(x - 8, y - 15, 16, 12, "#fffaf0");
  box(x - 7, y - 9, 14, 6, "#42658a");
  r(x - 5, y - 8, 10, 1, "#87afc2");
  r(x - 1, y - 8, 2, 1, gold);
  for (const d of [-1, 1]) {
    const arm = x + (d < 0 ? -10 : 6),
      top = y - 13 + step * d;
    box(arm, top, 5, 9, "#ffd1aa");
    r(arm + 1, top + 1, 3, 3, "#fffaf0");
    if (d === 1) {
      r(arm + 1, top + 5, 3, 2, "#cc822d");
      r(arm + 2, top + 5, 2, 2, gold);
    }
  }
  const top = y - 28 - Math.abs(step);
  serverHairAndFace.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = serverColors[row[i]];
      if (color) r(x - 10 + i, top + j, 1, 1, color);
    }
  });
}
export function person(
  x: number,
  y: number,
  k: number,
  step = 0,
  chef = false,
) {
  const [hair, light, skin, shirt] = palettes[k % 6];
  oval(x, y - 3, 19, 5, "#411d304a");
  for (const d of [-1, 1]) {
    const a = x + (d < 0 ? -6 : 1);
    box(a, y - 7 + step * d, 5, 7, d < 0 ? "#512f37" : "#663741");
  }
  box(x - 7, y - 14, 14, 11, shirt);
  for (const d of [-1, 1])
    box(x + (d < 0 ? -9 : 5), y - 12 + step * d, 4, 7, skin);
  if (chef) {
    r(x - 4, y - 12, 8, 8, cream);
    r(x - 5, y - 6, 10, 2, "#fff8df");
    r(x - 2, y - 8, 4, 2, "#e3926b");
  }
  y -= Math.abs(step);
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
    r(x + (d < 0 ? -4 : 2), y - 17, 2, 3, ink);
    r(x + (d < 0 ? -6 : 4), y - 14, 2, 1, "#ea7957");
  }
  r(x - 1, y - 13, 2, 1, "#994640");
  if (chef) {
    for (const i of [-5, 0, 5])
      box(x + i - 5, y - 31 + Math.abs(i) * 0.45, 10, 8, cream);
    r(x - 7, y - 27, 14, 5, "#fffae5");
    r(x - 7, y - 23, 14, 2, "#dbaf8d");
  } else if (k % 2) {
    box(x - 7, y - 26, 14, 6, shirt);
    box(x - 9, y - 22, 18, 4, shirt);
    r(x - 5, y - 25, 6, 1, cream);
  }
}
export function table(
  x: number,
  y: number,
  n: number,
  id: number,
  count: number,
) {
  const w = n === 2 ? 52 : 68;
  oval(x, y + 11, w + 25, 14, "#71323855");
  for (let i = 0; i < n; i++) {
    const a = x + (i % 2 ? 1 : -1) * (w / 2 + 5),
      b = y + (n === 2 ? 4 : i < 2 ? -5 : 13);
    box(a - 7, b - 9, 14, 20, "#74373a");
    box(a - 6, b - 7, 12, 9, "#bb623b");
    box(a - 8, b + 1, 16, 7, "#edac5a");
    r(a - 5, b + 8, 10, 4, "#af5736");
  }
  for (const d of [-1, 1])
    box(x + d * (w / 2 - 6) - 3, y + 8, 6, 12, "#9b4e33");
  panel(x - w / 2, y - 12, w, 28, "#dc7946", "#8d4030");
  box(x - w / 2 + 1, y - 13, w - 2, 24, "#ffe09c", "#8b4937");
  for (let i = 0; i < w - 4; i += 5)
    r(x - w / 2 + 2 + i, y - 12, 2, 21, "#f7b76c");
  r(x - 10, y - 12, 20, 27, "#de4f3d");
  for (let i = 0; i < 5; i++) r(x - 10 + i * 4, y - 12, 2, 27, "#f88257");
  for (let i = 0; i < 7; i++) r(x - 10, y - 12 + i * 4, 20, 2, "#ffdf9a65");
  for (let i = 0; i < n; i++) {
    const a = x + (i % 2 ? 1 : -1) * (w / 2 - 9),
      b = y + (n === 2 ? -2 : i < 2 ? -7 : 4);
    oval(a, b - 3, 12, 8, "#a05c42");
    oval(a, b - 4, 12, 8, "#fffee0");
    oval(a, b - 3, 8, 5, "#efbb7f");
    oval(a, b - 3, 6, 4, cream);
  }
  for (let i = 0; i < count; i++) {
    const seat = seatPosition(x, y, n, i);
    person(seat.x, seat.y, id + i);
  }
  if (!count) {
    box(x - 4, y - 5, 8, 8, "#5ca9a0");
    r(x - 2, y - 5, 2, 6, "#a4e0b0");
    for (const d of [-1, 1]) {
      leaf(x + d * 3 - 3, y - 10, 1);
      box(x + d * 3 - 2, y - 13, 5, 5, d < 0 ? gold : "#fff1d2", "#ac5837");
    }
  }
}

// Shared silhouettes for table requests, the tray and the service counters.
export type ServiceIcon =
  "Ticket" | Dish | "Dishes" | "Coffee" | "Menu" | "Coins" | "Clock" | "Pot";
export function serviceIcon(x: number, y: number, kind: ServiceIcon) {
  const white = "#fffbea",
    blue = "#86bdc3";
  switch (kind) {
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
