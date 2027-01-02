import {
  littleItaly,
  sakuraSushi,
  sunnySide,
  tacoTruck,
  type Career,
  type Equipment,
} from "./career.ts";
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
// The same finishes recur on the map, the service pass and the dining furniture.
export const finishes = [
  {
    wood: "#22666a",
    trim: "#8cd9cd",
    cloth: "#d64843",
    shine: "#ff8963",
    rug: "#9b3242",
    queue: "#236e70",
  },
  {
    wood: "#854233",
    trim: "#ffbf6a",
    cloth: "#de4f3d",
    shine: "#f88257",
    rug: "#b95639",
    queue: "#346456",
  },
  {
    wood: "#234457",
    trim: "#f6b960",
    cloth: "#247986",
    shine: "#55b8ad",
    rug: "#286379",
    queue: "#22586c",
  },
  {
    wood: "#30203f",
    trim: "#f5c379",
    cloth: "#912f56",
    shine: "#d95578",
    rug: "#6d274e",
    queue: "#42315a",
  },
  {
    wood: "#7a4538",
    trim: "#ffc155",
    cloth: "#dd5432",
    shine: "#ff9252",
    rug: "#c35133",
    queue: "#246866",
  },
  {
    wood: "#623338",
    trim: "#ffc062",
    cloth: "#cf4737",
    shine: "#f78d53",
    rug: "#aa6336",
    queue: pine,
  },
  {
    wood: "#71362f",
    trim: "#ffcb79",
    cloth: "#bb3933",
    shine: "#ff9866",
    rug: "#497754",
    queue: "#275948",
  },
  {
    wood: "#542f40",
    trim: "#ffc488",
    cloth: "#ad304b",
    shine: "#f47578",
    rug: "#84324d",
    queue: "#33405a",
  },
];

function diamond(x: number, y: number, size: number, color: string) {
  for (let i = 1 - size; i < size; i++) {
    const half = size - Math.abs(i) - 1;
    r(x - half, y + i, 2 * half + 1, 1, color);
  }
}

// Map sprites fit a box 80 by 54. The door always lands at (x, y).
export function storefront(venue: number, x: number, y: number) {
  if (venue === tacoTruck) {
    box(x - 36, y - 44, 53, 36, "#27b7ac");
    box(x + 14, y - 34, 20, 26, "#48cbb1");
    box(x + 17, y - 31, 14, 12, pine);
    box(x - 31, y - 38, 43, 21, pine);
    text("TACOS", x - 10, y - 26, 14, gold);
    for (let i = -32; i < 13; i += 6)
      r(x + i, y - 41, 6, 6, i % 4 ? cream : "#ec5a38");
    for (const a of [-20, 20]) {
      oval(x + a, y - 15, 16, 16, ink);
      oval(x + a, y - 11, 8, 8, cream);
    }
    return;
  }
  c.save();
  c.translate(Math.round(x), Math.round(y));
  const { wood, trim, cloth, shine } = finishes[venue];
  if (venue === sakuraSushi) {
    // Layered tiled eaves above a split curtain and an oversized nigiri sign.
    box(-28, -34, 56, 33, trim);
    for (let i = -26; i < 27; i += 4) r(i, -29, 1, 26, "#d08a62");
    box(-11, -25, 22, 25, pine);
    r(-1, -22, 2, 22, wood);
    for (const d of [-1, 1]) {
      box(d * 19 - 6, -21, 12, 14, cream);
      r(d * 19 - 5, -15, 10, 2, wood);
      r(d * 19, -20, 1, 12, wood);
      box(d * 28 - 4, -26, 9, 14, "#f04b45");
      r(d * 28 - 2, -24, 2, 9, gold);
      r(d * 28 - 2, -13, 5, 3, ink);
      box(d * 6 - 5, -26, 11, 12, cloth);
      diamond(d * 6, -20, 3, cream);
    }
    for (let j = 0; j < 11; j++) {
      const w = 22 + j;
      r(-w, -40 + j, w * 2, 2, "#34344b");
      for (let i = -w; i < w; i += 6) r(i, -40 + j, 2, 1, "#575679");
    }
    for (let i = -34; i < 34; i++) {
      const dy = Math.max(0, Math.abs(i) - 28);
      r(i, -30 - dy, 1, 5, ink);
      r(i, -28 - dy, 1, 1, gold);
    }
    box(-12, -47, 24, 12, cream);
    box(-16, -51, 32, 10, "#fa6455");
    for (let i = -11; i < 14; i += 6)
      for (let j = 0; j < 7; j++)
        r(i - Math.floor(j / 2), -50 + j, 2, 1, "#ffbe87");
    r(-3, -51, 6, 16, pine);
    r(-2, -49, 2, 8, "#598677");
    c.restore();
    return;
  }
  if (venue === littleItaly) {
    // Tall chimney, a pizza medallion and a tricolore canopy.
    box(-28, -43, 56, 41, wood);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 5; j++)
        r(
          -27 + j * 10 + (i % 2) * 4,
          -42 + i * 5,
          9,
          4,
          i % 2 ? "#b7503a" : "#d06845",
        );
    box(16, -51, 8, 11, wood);
    box(15, -52, 10, 4, cloth);
    box(-30, -44, 60, 5, trim);
    for (const dx of [-17, 17]) {
      box(dx - 7, -23, 14, 17, pine);
      r(dx - 4, -20, 8, 11, trim);
      r(dx - 1, -20, 2, 11, wood);
      r(dx - 4, -16, 8, 2, wood);
      box(dx - 8, -10, 16, 5, cloth);
      for (const d of [-4, 0, 4]) diamond(dx + d, -10, 3, "#84ac3c");
    }
    box(-7, -22, 14, 22, pine);
    r(-4, -19, 8, 9, "#8ac3b4");
    r(3, -9, 2, 2, gold);
    for (let i = 0; i < 9; i++)
      box(-31 + 7 * i, -30, 8, 10, ["#3b9154", cream, cloth][i % 3]);
    oval(0, -53, 25, 24, ink);
    oval(0, -51, 21, 20, trim);
    oval(0, -49, 17, 16, cloth);
    for (const [a, b] of [
      [-4, -44],
      [3, -45],
      [2, -38],
    ])
      diamond(a, b, 3, cream);
    r(-2, -42, 5, 2, "#449540");
    c.restore();
    return;
  }
  const diner = venue === 0;
  const harbor = venue === 2;
  const night = venue === 3;
  const h = diner ? 24 : night ? 39 : 30;
  const facade = [cream, "#e89153", "#92d4cd", "#493756", "#ffd577"][venue];
  const glass = ["#55b6be", "#a3d8ba", "#488da4", "#ff9865", "#8fcfc6"][venue];
  const top = -h;
  oval(0, -6, 79, 6, "#26173165");
  box(-34, top, 68, h - 2, facade);
  for (let dy = top + 2; dy < -4; dy += 4) r(-33, dy, 66, 1, "#52223a35");
  box(-35, -6, 70, 5, wood);
  r(-34, -6, 68, 1, trim);
  if (diner) {
    // Chrome roof and a neon burger on a roadside sign.
    box(-37, -28, 74, 7, cloth);
    r(-35, -27, 70, 2, shine);
    r(-36, -23, 72, 1, cream);
    for (let i = 0; i < 3; i++) {
      r(-28 + i * 3, -38 + i * 3, 56 - i * 6, 2, ink);
      r(-26 + i * 3, -38 + i * 3, 52 - i * 6, 1, trim);
    }
    oval(0, -49, 36, 23, ink);
    oval(0, -48, 34, 21, cloth);
    oval(0, -47, 30, 19, wood);
    oval(0, -44, 17, 10, gold);
    r(-9, -39, 18, 3, "#8ac658");
    r(-9, -37, 18, 3, ink);
    r(-9, -34, 18, 2, gold);
    for (const i of [-5, 0, 4]) r(i, -42, 2, 1, cream);
  } else if (night) {
    // Stepped rooftop crown with a glowing crescent.
    for (const side of [-1, 1]) {
      box(side * 22 - 10, -43, 20, 8, wood);
      r(side * 22 - 9, -42, 18, 2, trim);
    }
    for (let i = 0; i < 3; i++) {
      box(-18 + i * 4, -44 - i * 4, 36 - i * 8, 9, wood);
      r(-17 + i * 4, -43 - i * 4, 34 - i * 8, 1, trim);
    }
    crescent(0, -46, 10);
    for (let i = -14; i <= 14; i += 7) if (i) diamond(i, -36, 2, gold);
    for (let i = -29; i < 30; i += 6) box(i, -33, 5, 10, glass);
    box(-36, -25, 72, 5, wood);
    r(-35, -24, 70, 2, trim);
  } else {
    box(16, -47, 8, 17, wood);
    box(15, -48, 10, 4, cloth);
    for (let row = 0; row < 14; row++) {
      const w = 19 + row;
      r(-w, -45 + row, 2 * w, 1, ink);
      r(-w + 2, -45 + row, 2 * w - 4, 1, row % 4 ? cloth : shine);
    }
    if (venue === sunnySide) {
      oval(0, -54, 28, 21, ink);
      oval(0, -53, 26, 19, cream);
      oval(0, -50, 13, 13, gold);
      r(-3, -48, 4, 2, "#fff4ad");
    } else if (harbor) {
      // A miniature striped beacon set into the gable.
      box(-5, -45, 10, 17, cream);
      r(-4, -39, 8, 4, shine);
      box(-6, -51, 12, 8, gold);
      box(-7, -53, 14, 4, cloth);
      r(0, -50, 1, 6, ink);
      for (const i of [-1, 1]) r(i * 10 - 2, -48, 5, 1, cream);
    } else {
      box(-9, -42, 18, 14, wood);
      cup(0, -32);
      for (const i of [-2, 1]) r(i, -40, 1, 2, cream);
      for (const i of [25, 28]) r(i, i === 25 ? -50 : -53, 3, 2, cream);
    }
  }
  for (const side of [-1, 1]) {
    const a = side * 20 - 10;
    box(a, -20, 20, 15, wood);
    r(a + 2, -18, 16, 11, glass);
    for (const dx of [3, 11]) r(a + dx, -16, 3, 6, "#fff9c571");
    r(a + 9, -18, 2, 11, wood);
    r(a + 2, -11, 16, 1, wood);
    r(a, -7, 20, 2, trim);
    if (night) {
      r(a - 1, -35, 2, 31, trim);
      r(a + 19, -35, 2, 31, trim);
    }
    if (diner)
      for (let i = 0; i < 6; i++) r(a + i * 3, -5 + (i % 2), 3, 2, cream);
  }
  box(-7, -21, 14, 20, wood);
  box(-5, -18, 10, 10, glass);
  r(3, -9, 2, 2, gold);
  r(-9, -2, 18, 2, trim);
  if (!night) {
    const eave = diner ? -22 : -30;
    for (let i = 0; i < 12; i++) {
      const a = i * 6 - 36;
      box(a, eave, 7, 8, i % 2 ? cloth : cream);
      r(a + 1, eave + 1, 5, 2, i % 2 ? shine : "#ffffef");
    }
  }
  for (const i of [-35, 35]) {
    box(i - 3, -8, 6, 7, cloth);
    diamond(i, -11, 5, wood);
    diamond(i - 1, -12, 3, night ? trim : "#89b855");
  }
  c.restore();
}

function crescent(x: number, y: number, size: number) {
  oval(x, y, size, size, "#ffe7a2");
  oval(x + 2, y - 1, size - 2, size - 2, "#30203f");
}
export function cup(x: number, y: number) {
  box(x + 1, y - 5, 6, 5, cream);
  box(x - 4, y - 6, 9, 7, "#fff6d8");
  r(x - 3, y - 5, 7, 2, "#823a2d");
  r(x - 2, y - 2, 5, 2, "#ffc479");
}

// Worn terrazzo and inlaid marble. Keep contrast low behind the guests.
export function venueFloor(shop: Equipment) {
  const night = shop.venue === 3;
  const jade = shop.venue === 0 && shop.finishes.includes("floor");
  const colors = jade
    ? ["#38978c", "#b2e2c6", "#32756e"]
    : night
      ? shop.floor
        ? ["#3b3457", "#47395d", "#5a4567"]
        : ["#443850", "#483b50", "#574557"]
      : shop.floor
        ? ["#7cbeb3", "#f3dfb2", "#618b88"]
        : ["#998979", "#bfab8c", "#746464"];
  const size = night ? 32 : 20;
  r(0, 80, 480, 180, colors[2]);
  for (let y = 80; y < 252; y += size) {
    for (let x = 0; x < 480; x += size) {
      const i = x / size,
        j = (y - 80) / size;
      r(x, y, size - 1, size - 1, colors[(i + j) % 2]);
      r(x, y, size - 1, 1, "#ffffff1c");
      if (jade) {
        // Brass keys join the glazed tiles at each corner.
        r(x, y, size, 1, "#e8c47e");
        r(x, y, 1, size, "#e8c47e");
        r(x + 3, y + 3, 8, 1, "#ffffff55");
        r(x + 3, y + 4, 1, 5, "#ffffff44");
        diamond(x, y, 5, "#205963");
        diamond(x, y, 4, "#ecad54");
        diamond(x, y, 2, "#fff4bf");
      } else if (shop.floor) {
        if (night) {
          for (let k = 0; k < 8; k++)
            r(x + 4 + k * 3, y + 12 - k + (i % 3) * 3, 3, 1, "#ffffff0d");
          diamond(x, y, 4, "#85607a");
          diamond(x, y, 2, "#f1bb85");
        } else if ((i + j) % 2 === 0) {
          r(x + 3, y + 3, 5, 1, "#ffffff4d");
          r(x + 3, y + 4, 2, 2, "#ffffff4d");
        }
      } else {
        const damage = (i * 17 + j * 13 + i * j) % 31;
        if (damage < 5) {
          r(x, y, size - 1, size - 1, "#34253738");
          for (let k = 0; k < size - 2; k++) {
            const offset = Math.round(k * 0.42) + (Math.floor(k / 4) % 2) * 2;
            const dx = damage % 2 ? offset : size - 3 - offset;
            r(x + dx, y + k, 2, 2, "#2b1f3290");
            r(x + dx + 2, y + k, 1, 1, "#eed6be50");
          }
        } else if (damage < 14) {
          r(x + 3, y + damage, damage, 1, "#36293650");
          r(x + 6, y + damage + 2, 4, 1, "#eed6be42");
        }
      }
    }
  }
}

function highway(x: number) {
  r(x, 34, 60, 37, "#f89d79");
  r(x, 47, 60, 23, "#ffcf84");
  if (x === 143) oval(x + 21, 39, 13, 13, "#fff4af");
  else
    for (const j of [9, 31]) {
      r(x + j, 39 + (j % 5), 16, 2, "#ffdfa5");
      r(x + j + 4, 37 + (j % 5), 7, 2, "#ffdfa5");
    }
  for (let j = 0; j < 60; j++) {
    const y = 52 + Math.round(3 * Math.cos((x + j) / 6));
    r(x + j, y, 1, 65 - y, "#bc6270");
    r(x + j, 60 + Math.round(2 * Math.sin(j / 6)), 1, 8, "#76516a");
  }
  for (const a of [x + 6, x + 41]) {
    r(a, 49, 2, 17, ink);
    r(a - 4, 50, 10, 1, ink);
  }
  r(x, 65, 60, 5, "#5f5865");
  for (let j = 0; j < 4; j++) r(x + 15 * j, 67, 8, 1, cream);
}

function harborView(x: number) {
  r(x, 34, 60, 38, "#73cbd5");
  r(x, 46, 60, 9, "#ffe4ba");
  for (const k of [6, 33]) {
    r(x + k, 41, 17, 2, cream);
    r(x + k + 4, 39, 8, 2, cream);
    r(x + k + 1, 48, 3, 1, ink);
    r(x + k + 5, 48, 3, 1, ink);
    r(x + k + 4, 49, 1, 1, ink);
  }
  r(x, 54, 60, 17, "#368899");
  r(x, 54, 60, 2, "#a2e3d8");
  for (let k = 0; k < 14; k++)
    r(
      x + ((k * 17) % 53),
      57 + ((k * 5) % 12),
      7,
      1,
      k % 2 ? "#68c5c6" : "#27647f",
    );
  if (x === 324) {
    oval(x + 23, 54, 30, 6, "#275364");
    box(x + 18, 44, 10, 12, cream);
    r(x + 19, 48, 8, 4, "#ea5143");
    box(x + 17, 38, 12, 7, gold);
    box(x + 16, 36, 14, 4, "#df4634");
    r(x + 22, 39, 2, 5, ink);
  } else if (x === 9) {
    oval(x + 25, 42, 11, 11, "#fff8cd");
    r(x + 15, 55, 18, 1, cream);
  } else {
    const mast = x + 25;
    r(mast, 39, 1, 21, ink);
    for (let i = 0; i < 16; i++) {
      r(mast - i, 43 + i, i, 1, cream);
      r(mast + 2, 43 + i, 1 + i / 2, 1, "#f87b53");
    }
    box(mast - 15, 59, 30, 4, ink);
    r(mast - 11, 60, 23, 2, "#fba454");
    r(mast - 12, 63, 26, 1, cream);
  }
}

function skyline(x: number) {
  r(x, 34, 60, 36, "#30203f");
  r(x, 46, 60, 22, "#574176");
  r(x, 55, 60, 13, "#be6381");
  for (let i = 0; i < 11; i++)
    r(x + 1 + ((i * 11) % 55), 35 + ((i * 7) % 14), 1, 1, i % 2 ? gold : cream);
  if (x === 143) crescent(x + 20, 36, 13);
  for (let n = 0; n < 9; n++) {
    const a = x + 7 * n;
    const y = 46 + ((n * 17 + x) % 13);
    const color = n % 2 ? "#293154" : "#3f3563";
    r(a, y, 7, 70 - y, color);
    if (n % 3 === 0) {
      r(a + 3, y - 6, 1, 6, color);
      r(a + 3, y - 6, 1, 1, "#ff7b82");
    }
    for (let j = y + 2; j < 67; j += 4) {
      r(a + 1, j, 2, 2, j % 3 ? gold : "#957ba3");
      r(a + 4, j, 1, 2, j % 4 ? "#dda481" : "#d7e6fb");
    }
  }
}

function ring(x: number, y: number) {
  oval(x, y, 18, 18, ink);
  oval(x, y + 1, 16, 16, "#ee6241");
  r(x - 2, y + 1, 4, 16, cream);
  r(x - 8, y + 7, 16, 4, cream);
  oval(x, y + 5, 8, 8, ink);
  oval(x, y + 6, 6, 6, "#345f6a");
}

export function venueWall(shop: Equipment) {
  const v = shop.venue;
  const { wood, trim, cloth } = finishes[v];
  const wall = v === 0 ? "#a44443" : v === 2 ? "#23616a" : "#392946";
  r(0, 28, 480, 56, wood);
  for (let x = 0; x < 480; x += 8) {
    r(x, 30, 7, 50, shop.decor ? wall : wood);
    r(x, 31, 1, 49, "#ffffff25");
  }
  box(0, 74, 480, 9, wood);
  r(0, 75, 480, 2, trim);
  for (const x of [9, 143, 324, 414]) {
    box(x - 1, 31, 64, 43, wood);
    if (v === 0) highway(x);
    else if (v === 2) harborView(x);
    else skyline(x);
    for (const dx of [0, 57]) {
      r(x + dx, 34, 3, 36, wood);
      r(x + dx + 1, 34, 1, 36, trim);
    }
    r(x + 36, 34, 2, 36, wood);
    r(x + 2, 35, 55, 2, "#131c4f30");
    box(x - 3, 69, 67, 5, trim);
    if (v === 0 && shop.finishes.includes("windows")) {
      // Canvas scallops and a brass rail over each pane.
      r(x, 39, 60, 11, "#60274145");
      for (let j = 0; j < 10; j++) {
        const a = x + j * 6,
          color = j % 2 ? "#fff2c6" : "#ed4b48";
        r(a, 34, 6, 9, color);
        r(a, 40, 6, 2, "#681e373d");
        r(a + 1, 43, 4, 2, color);
      }
      r(x - 1, 33, 62, 2, "#fcbc63");
      for (const a of [x + 4, x + 46]) {
        box(a, 63, 11, 7, "#b6493b");
        r(a - 1, 62, 13, 2, gold);
        for (let i = 0; i < 3; i++) {
          r(a + 1 + i * 3, 58 + (i % 2), 3, 4, "#2b795a");
          diamond(a + 2 + i * 3, 57 + (i % 2), 2, i === 1 ? cream : "#ff5357");
        }
      }
    }
    if (!shop.windows) {
      r(x, 34, 60, 35, "#33273968");
      for (let j = 0; j < 58; j++) {
        const y = 58 + Math.round((j - 29) * (x % 2 ? 0.21 : -0.21));
        r(x + j, y, 1, 7, ink);
        r(x + j, y + 1, 1, 5, "#96614a");
        r(x + j, y + 1, 1, 1, "#d69d64");
        if (j === 5 || j === 50) r(x + j, y + 3, 2, 2, ink);
      }
    }
  }
  if (v === 0) {
    for (let k = 0; k < 120; k++) r(k * 4, 75 + (k % 2) * 4, 4, 4, cream);
  } else if (v === 2) {
    for (const x of [77, 202, 376, 468]) ring(x, 44);
  } else {
    for (const x of [78, 206, 327, 467]) {
      if (shop.decor)
        for (let j = 0; j < 39; j++) {
          const w = Math.round(5 + 11 * (1 - Math.sin(j * 0.06)));
          r(x - w, 33 + j, w * 2, 1, j === 22 ? trim : "#8a294d");
          r(
            x - Math.round(w * 0.66),
            33 + j,
            3,
            1,
            j === 22 ? cream : "#c24b65",
          );
          r(
            x + Math.round(w * 0.6),
            33 + j,
            2,
            1,
            j === 22 ? cream : "#bc466b",
          );
        }
      box(x - 4, 29, 9, 53, wood);
      r(x - 2, 30, 1, 50, trim);
      diamond(x, 56, 4, trim);
    }
  }
  if (shop.decor) {
    r(0, 31, 480, 2, v === 0 ? "#ff8b89" : trim);
    for (let x = 3; x < 480; x += 7) r(x, 32, 2, 2, cream);
  }
  if (v === 0 && shop.finishes.includes("roof")) {
    // Strings of lights follow the curves between the ceiling hooks.
    for (let start = 0; start < 480; start += 80) {
      for (let dx = 0; dx < 80; dx++) {
        const y = 34 + Math.round(11 * Math.sin((Math.PI * dx) / 80));
        r(start + dx, y, 1, 2, ink);
        if (dx % 16 !== 8) continue;
        const x = start + dx;
        oval(x, y - 4, 17, 17, "#ffd54b43");
        r(x - 1, y + 1, 3, 4, ink);
        oval(x, y + 4, 7, 7, "#ac552c");
        oval(x, y + 4, 5, 6, "#ffcc4b");
        r(x - 1, y + 5, 3, 3, "#fffde0");
      }
    }
  }
  if (!shop.roof) {
    for (const x of [74, 192, 361, 458]) {
      r(x - 3, 29, 7, 9, ink);
      r(x - 1, 32, 3, 10, "#462939");
      r(x, 43, 1, 3, cloth);
    }
  }
}

export function pendant(venue: number, x: number) {
  const { wood, trim, cloth } = finishes[venue];
  oval(x, 35, 35, 31, "#ffcd6630");
  r(x - 1, 29, 2, 14, wood);
  if (venue === 3) {
    for (const i of [-8, -4, 0, 4, 8]) {
      const y = 50 - Math.abs(i);
      r(x + i, 39, 1, y - 38, trim);
      diamond(x + i, y, 3, cream);
    }
    r(x - 9, 38, 19, 2, gold);
    diamond(x, 36, 3, gold);
  } else if (venue === 2) {
    box(x - 6, 42, 12, 14, wood);
    r(x - 4, 44, 8, 10, gold);
    r(x - 2, 45, 4, 8, cream);
    for (const y of [41, 48, 55]) r(x - 7, y, 14, 2, wood);
    r(x - 4, 40, 8, 1, trim);
  } else {
    oval(x, 40, 18, 14, cloth);
    box(x - 11, 47, 22, 5, trim);
    r(x - 5, 52, 10, 2, cream);
    r(x - 4, 42, 5, 2, "#ffa06a");
  }
}

// A single length of laminate. Only its end caps move as new stools are added.
export function counterSurface(tables: number, career: Career) {
  if (career.venue === tacoTruck) {
    const chrome = career.finishes.includes("rugs") ? "#b7ffff" : "#a16448";
    box(110, 151, 56, 22, "#cc5135");
    box(112, 153, 52, 16, gold);
    text("1  TO GO", 138, 161, 12, ink);
    box(169, 151, 58 * tables - 4, 22, chrome);
    box(171, 153, 58 * tables - 8, 14, career.rugs ? "#135253" : "#da9562");
    if (!career.rugs) {
      for (let i = 0; i <= tables; i++) {
        const x = 138 + 58 * i;
        for (const side of [-1, 1]) {
          r(x + side * 22 - 2, 154, 5, 4, "#864437");
          r(x + side * 22, 157, 3, 4, "#ac6344");
          r(x + side * 18, 168, 6, 4, "#59383a");
        }
      }
    }
    for (let i = 1; i <= tables; i++) {
      const x = 138 + 58 * i;
      box(x - 10, 153, 20, 15, cream);
      text(String(i + 1), x, 161, 13, ink);
      for (const dx of [-24, 21]) r(x + dx, 166, 3, 7, ink);
      oval(x, 192, 28, 8, "#42253588");
      box(x - 4, 178, 8, 18, "#b2d1c9");
      box(x - 10, 193, 20, 4, "#9fbdba");
      oval(x, 173, 29, 14, ink);
      oval(x, 174, 25, 11, "#be4631");
      oval(x, 174, 23, 7, "#ff9953");
    }
    return;
  }
  const x = 109,
    width = 58 * tables;
  const { decor, floor, windows, rugs } = career;
  const chrome = windows ? "#bcf4ee" : "#91afa8";
  const sunny = career.venue === sunnySide;
  const vinyl = sunny
    ? decor
      ? "#ff823e"
      : "#c96832"
    : decor
      ? "#f24749"
      : "#b44344";
  const mint = sunny ? "#f8b840" : decor ? "#59d1be" : "#569e95";
  if (rugs) {
    // One long cherry runner, matching the front panels.
    box(x - 3, 172, width + 6, 30, "#8c2f42");
    box(x, 174, width, 26, "#b44344", "#ffc27d");
    for (let i = 0; i < tables; i++)
      for (const dx of [-20, 20])
        diamond(x + 29 + i * 58 + dx, 191, 3, "#ffb662");
  }
  if (career.finishes.includes("rugs")) {
    box(x - 6, 171, width + 12, 30, "#99354e", "#4f293f");
    box(x - 4, 173, width + 8, 26, "#dc4546", "#ffcd6a");
    r(x - 3, 196, width + 6, 1, cream);
    for (let a = x; a < x + width; a += 5) r(a, 200, 3, 3, "#f4af53");
    for (let i = 0; i <= tables; i++) {
      const a = x + i * 58;
      for (let k = -2; k <= 2; k++) {
        const h = 7 - Math.abs(k) * 2;
        r(a + 4 * k - 1, 193 - h, 3, h, gold);
      }
      diamond(a, 193, 5, "#893449");
      diamond(a, 193, 3, cream);
      diamond(a, 193, 2, "#36c1ae");
    }
  }
  r(x + 2, 170, width - 2, 18, "#41213455");
  box(x + 3, 163, width - 6, 21, "#255559");
  for (let i = 6; i < width - 6; i += 4) r(x + i, 170, 2, 11, mint);
  r(x + 4, 172, width - 8, 3, "#341c4066");
  // Polished foot rail and continuous chrome band below the red lip.
  box(x + 2, 180, width - 4, 4, chrome);
  box(x, 151, width, 22, chrome);
  r(x + 1, 167, width - 2, 4, vinyl);
  r(x + 1, 167, width - 2, 1, decor ? "#ffa072" : "#df7a59");
  r(x + 1, 152, width - 2, 14, floor ? "#fff6d8" : "#d1ceae");
  r(x + 2, 153, width - 4, 2, windows ? "#ffffff" : "#e4deb7");
  if (sunny && floor) {
    r(x + 1, 152, width - 2, 14, "#fff2cb");
    for (let i = 8; i < width - 10; i += 58)
      for (let j = 0; j < 12; j++) r(x + i + j, 165 - j, 5, 1, "#ffffff96");
  }
  if (decor) {
    for (let i = 2; i < width - 4; i += 6) {
      r(x + i, 153, 3, 2, vinyl);
      r(x + i + 3, 155, 3, 2, vinyl);
    }
    r(x + 1, 171, width - 2, 1, "#bffff0");
    r(x + 4, 173, width - 8, 4, "#83fff16e");
  }
  for (let i = 0; i < tables; i++) {
    const cx = x + 29 + i * 58;
    // Place setting and a folded napkin. Condiments alternate with dispensers.
    r(cx - 13, 157, 26, 9, decor ? "#8bd7c5" : "#97b3a5");
    r(cx - 13, 157, 26, 1, mint);
    r(cx - 11, 159, 4, 6, cream);
    r(cx - 10, 159, 2, 4, chrome);
    if (i % 2 === 0) {
      for (const j of [0, 1]) {
        const a = cx + 14 + 6 * j;
        box(a, 150, 6, 10, j ? gold : "#e34c45");
        box(a + 1, 147, 4, 4, cream);
        r(a + 1, 154, 4, 3, cream);
      }
    } else {
      box(cx + 15, 150, 10, 10, chrome);
      r(cx + 17, 152, 6, 5, ink);
      r(cx + 18, 153, 4, 5, cream);
    }
    if (!floor) {
      r(cx - 22, 161, 5, 1, "#b49879");
      r(cx - 19, 160, 2, 1, "#b49879");
    }
    oval(cx, 193, 25, 5, "#36203660");
    oval(cx, 191, 18, 6, ink);
    oval(cx, 192, 16, 3, chrome);
    box(cx - 4, 181, 8, 13, chrome);
    r(cx - 2, 184, 1, 8, cream);
    oval(cx, 175, 24, 14, ink);
    oval(cx, 176, 22, 12, chrome);
    oval(cx, 176, 22, 10, "#982c3a");
    oval(cx, 176, 20, 7, vinyl);
    r(cx - 6, 177, 7, 1, decor ? cream : "#ff9b71");
    if (decor) diamond(cx, 180, 2, gold);
  }
}

export function dinerFloor(neon: boolean) {
  const red = neon ? "#ed4e54" : "#954a41",
    lit = neon ? "#98fff2" : "#a69b78";
  // The floor emblem stays clear of the stool row and its patience meters.
  c.save();
  c.globalAlpha = neon ? 0.9 : 0.6;
  for (let i = 0; i < 3; i++) {
    r(128 + i * 5, 223 + i * 4, 88 - i * 10, 3, red);
    r(128 + i * 5, 223 + i * 4, 88 - i * 10, 1, cream);
  }
  oval(172, 214, 65, 27, ink);
  oval(172, 215, 63, 25, cream);
  oval(172, 217, 59, 21, red);
  oval(172, 219, 55, 17, "#22666a");
  text("Penny's", 172, 227, 16, cream);
  c.restore();

  // An arched jukebox with a vinyl record and backlit grille.
  c.save();
  c.translate(368, 241);
  c.scale(0.75, 0.75);
  oval(0, -5, 50, 10, "#36203660");
  if (neon) oval(0, -55, 62, 60, "#ffdf6124");
  for (let k = 0; k < 4; k++) {
    const d = 19 - k * 2;
    const shade = [ink, red, lit, ink][k];
    oval(0, -29 - d, 2 * d, 2 * d, shade);
    r(-d, -29, 2 * d, 28, shade);
  }
  oval(0, -39, 19, 19, "#35505a");
  oval(0, -36, 13, 13, ink);
  oval(0, -33, 7, 7, red);
  r(0, -31, 1, 2, cream);
  box(-13, -28, 26, 8, cream);
  for (let i = -10; i < 12; i += 4) r(i, -26, 2, 4, red);
  for (let i = -10; i <= 10; i += 4) r(i, -19, 2, 15, lit);
  for (const i of [-18, 12]) {
    box(i, -31, 6, 26, red);
    r(i + 2, -29, 2, 21, neon ? gold : "#b78355");
  }
  box(-21, -6, 42, 6, red);
  r(-18, -5, 36, 1, lit);
  c.restore();
}

// A faded compass in the deck, clear of the two server lanes.
export function compass(polished: boolean) {
  c.save();
  c.translate(264, 207);
  c.globalAlpha = polished ? 0.68 : 0.33;
  const brass = "#f7cf82",
    blue = "#244858";
  oval(0, -18, 36, 36, blue);
  oval(0, -16, 32, 32, brass);
  oval(0, -14, 28, 28, "#ae895f");
  for (let turn = 0; turn < 4; turn++) {
    c.rotate(Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      r(-i, -19 + i * 3, i + 1, 3, cream);
      r(1, -19 + i * 3, i, 3, blue);
    }
    diamond(10, 10, 2, blue);
  }
  diamond(0, 0, 6, blue);
  diamond(0, 0, 4, brass);
  c.restore();
}

// These details sit below furniture, guests and service labels.
function star(x: number, y: number, color: string) {
  r(x - 4, y, 9, 1, color);
  r(x, y - 5, 1, 11, color);
  diamond(x, y, 3, color);
  diamond(x, y, 1, cream);
}

export function finishedFloor(v: number) {
  if (v === 1) {
    for (let y = 80; y < 250; y += 24)
      for (let x = 0; x < 480; x += 24) {
        const upright = (x / 24 + (y - 80) / 24) % 2 === 0;
        for (let k = 0; k < 4; k++) {
          const a = x + (upright ? k * 6 : 0),
            b = y + (upright ? 0 : k * 6);
          const w = upright ? 6 : 24,
            h = upright ? 24 : 6;
          r(a, b, w, h, "#9f5536");
          r(
            a,
            b,
            w - 1,
            h - 1,
            ["#dd9353", "#e6a860", "#d78541", "#efb26b"][
              (k + (upright ? 2 : 0)) % 4
            ],
          );
          r(a, b, w - 1, 1, "#ffdf925c");
          r(a + 2, b + 2, upright ? 1 : 13, upright ? 13 : 1, "#ad562637");
        }
      }
  } else if (v === 2) {
    for (let x = 0; x < 480; x += 16) {
      r(x, 80, 16, 170, "#ffe5ac");
      r(x + 1, 80, 15, 170, "#7f4e3b");
      r(x + 2, 80, 14, 170, x % 32 ? "#ab6645" : "#bc7850");
      for (let y = 80 + (x % 48); y < 250; y += 48) {
        r(x + 1, y, 15, 1, "#663d34");
        for (const a of [4, 12]) r(x + a, y + 2, 2, 2, "#f7b672");
        r(x + 6, y + 9, 1, 24, "#86422166");
        r(x + 11, y + 17, 1, 27, "#ffca7955");
      }
    }
    for (const x of [88, 444]) {
      r(x, 83, 13, 170, "#19465a");
      for (let y = 86; y < 250; y += 12) diamond(x + 6, y, 4, "#f1bc72");
    }
  } else if (v === 3) {
    r(0, 80, 480, 172, "#302b53");
    for (let x = 0; x < 510; x += 40)
      for (let y = 80; y < 270; y += 32) {
        for (let i = 0; i < 32; i++) {
          const dx = Math.round(Math.abs(16 - i) * 1.25);
          r(x - dx, y + i, dx * 2, 1, "#49416c");
          r(x - dx, y + i, 1, 1, "#a4777c");
          r(x + dx, y + i, 1, 1, "#a4777c");
        }
        star(x, y + 16, "#d4ad75");
        diamond(x + 20, y + 16, 2, "#9b95c1");
      }
  }
}

export function windowFinish(v: number) {
  for (const x of [9, 143, 324, 414]) {
    if (v === 1) {
      box(x + 3, 64, 54, 10, "#ad543b");
      r(x + 3, 65, 54, 2, "#ffb35e");
      for (let i = 0; i < 9; i++) {
        const a = x + 6 + i * 6,
          b = 57 + (i % 3) * 2;
        r(a, b, 2, 65 - b, "#295237");
        diamond(a - 1, 63, 4, "#558638");
        diamond(a + 2, 62, 3, "#86bc4c");
        diamond(a, b, 4, ["#e34d56", "#fff2b6", "#ff9345"][i % 3]);
        diamond(a, b, 2, gold);
      }
    } else if (v === 2) {
      // A brass rim leaves the harbor scene visible through the glass.
      for (const a of [x + 15, x + 44]) {
        for (let i = 0; i < 64; i++) {
          const t = (i * Math.PI) / 32,
            dx = Math.round(13 * Math.cos(t)),
            dy = Math.round(14 * Math.sin(t));
          r(a + dx - 2, 51 + dy, 5, 5, "#663f34");
        }
        for (let i = 0; i < 64; i++) {
          const t = (i * Math.PI) / 32;
          r(
            a + Math.round(13 * Math.cos(t)) - 1,
            52 + Math.round(14 * Math.sin(t)),
            3,
            3,
            i > 32 ? "#ffe09b" : "#d99347",
          );
        }
        for (let i = 0; i < 8; i++)
          diamond(
            a + Math.round(13 * Math.cos((i * Math.PI) / 4)),
            53 + Math.round(14 * Math.sin((i * Math.PI) / 4)),
            2,
            "#825130",
          );
      }
    } else if (v === 3) {
      for (const a of [x + 15, x + 44]) {
        for (let i = -13; i <= 13; i++) {
          const b = 49 - Math.round(Math.sqrt(169 - i * i));
          r(a + i, 33, 1, b - 33, "#392946");
          r(a + i, b, 1, 3, "#e8ae63");
          r(a + i, b, 1, 1, cream);
        }
        for (const side of [-13, 13]) r(a + side - 1, 49, 3, 21, gold);
        r(a, 38, 1, 12, gold);
        star(a, 50, "#ffe2a5");
      }
    }
  }
}

export function ceilingFinish(v: number) {
  for (let x = 0; x < 480; x++) {
    const y = 33 + Math.round(9 * Math.abs(Math.sin((x * Math.PI) / 80)));
    r(x, y, 1, 2, v === 1 ? "#284f36" : v === 2 ? cream : gold);
    if (v === 1 && x % 5 === 0) {
      diamond(x, y + 2, 4, x % 10 ? "#60934b" : "#376b44");
      if (x % 15 === 0) {
        oval(x, y + 3, 12, 12, "#ffd4624a");
        r(x, y + 3, 1, 5, ink);
        diamond(x, y + 9, 4, gold);
        diamond(x, y + 9, 2, cream);
      }
    } else if (v === 2 && x % 16 === 8) {
      for (let k = 0; k < 11; k++) {
        const half = 6 - Math.floor(k / 2);
        r(
          x - half,
          y + 2 + k,
          half * 2 + 1,
          1,
          ["#ef5d43", "#ffe6ad", "#3199af", "#fdb344"][Math.floor(x / 16) % 4],
        );
      }
    } else if (v === 3 && x % 12 === 6) {
      const h = x % 24 === 6 ? 6 : 13;
      r(x, y + 2, 1, h, gold);
      diamond(x, y + h, 5, "#b494e3");
      diamond(x, y + h - 1, 3, "#fff9e4");
      r(x, y + h + 3, 1, 4, cream);
    }
  }
}

export function finishedRug(v: number, x: number, y: number, width: number) {
  const half = width / 2 + 6;
  const color =
    v === littleItaly ? "#234c41" : ["", "#326051", "#205276", "#682959"][v];
  box(x - half, y - 21, half * 2, 49, color, ink);
  box(
    x - half + 2,
    y - 19,
    half * 2 - 4,
    45,
    color,
    v === 2 ? "#8ee1d9" : gold,
  );
  for (const b of [y - 15, y + 21]) {
    for (let a = x - half + 8; a < x + half - 4; a += 12) {
      if (v === 1 || v === littleItaly) {
        diamond(a - 2, b + 1, 3, "#91c465");
        diamond(a + 2, b - 1, 3, "#d5e897");
        r(a, b, 1, 3, gold);
      } else if (v === 2) {
        for (let i = -6; i < 6; i++)
          r(
            a + i,
            b + Math.round(2 * Math.sin((i * Math.PI) / 6)),
            1,
            2,
            cream,
          );
      } else star(a, b, gold);
    }
  }
  for (const a of [x - half + 6, x + half - 6])
    for (const b of [y - 5, y + 5, y + 13])
      diamond(a, b, 3, v === 2 ? cream : gold);
}

// Breakfast service shares the counter footprint. The street runs behind the pass.
export function breakfastFloor(shop: Equipment) {
  r(0, 0, 480, 270, "#ab7143");
  const inlay = shop.finishes.includes("floor");
  for (let y = 81; y < 260; y += 18)
    for (let x = 0; x < 480; x += 18) {
      const light = ((x + y - 81) / 18) % 2;
      r(
        x,
        y,
        17,
        17,
        shop.floor
          ? light
            ? "#fff0c1"
            : "#ffcc57"
          : light
            ? "#dbb477"
            : "#bf9665",
      );
      r(x + 1, y + 1, 15, 1, "#fff9c388");
      if (inlay) diamond(x, y, 4, "#c36428");
      if (!shop.floor && (x * 3 + y * 7) % 11 === 0)
        for (let k = 0; k < 12; k++)
          r(x + k, y + 3 + Math.floor(k / 2) + (k % 4), 2, 1, "#865335");
    }
  for (const x of [166, 343, 433])
    for (let i = 0; i < 150; i++) {
      const a = x - Math.floor(i * 0.49);
      r(a, 84 + i, 23, 1, "#fffcc646");
      r(a + 28, 84 + i, 14, 1, "#fffcc646");
    }
  oval(134, 218, 68, 28, "#98422c");
  oval(134, 219, 64, 24, "#f59435");
  text("Sunny Side", 134, 231, 14, cream);
  // A tiled sun fills the open end until the last stools arrive.
  if (shop.tables <= 4) {
    const x = 388,
      y = 165;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      for (let j = 25; j < 34; j++)
        r(x + Math.cos(a) * j, y + Math.sin(a) * j, 3, 3, "#c27936");
    }
    oval(x, y - 21, 45, 45, "#a95435");
    oval(x, y - 19, 41, 41, "#e99743");
    oval(x, y - 16, 35, 35, "#ffe483");
    oval(x - 5, y - 11, 13, 9, "#fff9c6");
  }
}
export function breakfastWall(shop: Equipment) {
  r(0, 28, 480, 55, "#a55333");
  for (let x = 0; x < 480; x += 9) r(x + 1, 30, 8, 49, "#ffc558");
  for (const x of [8, 142, 322, 412]) {
    box(x, 31, 65, 46, "#7c422f");
    r(x + 2, 33, 61, 40, "#9fdddf");
    oval(x + 43, 36, 15, 15, "#fff6ac");
    r(x + 2, 51, 61, 18, "#ffeab0");
    for (let j = 0; j < 7; j++) {
      const h = 5 + ((j * 11 + x) % 12);
      r(x + 2 + j * 9, 65 - h, 7, h, j % 2 ? "#da9f7b" : "#b27b62");
      r(x + 4 + j * 9, 67 - h, 3, 2, cream);
    }
    r(x + 2, 65, 61, 7, "#76615e");
    if (x === 142 || x === 322) {
      box(x + 5, 51, 38, 16, "#ed6c36");
      r(x + 6, 53, 36, 6, cream);
      for (let j = 0; j < 5; j++) r(x + 7 + j * 7, 53, 5, 5, "#347075");
      for (const dx of [13, 35]) {
        oval(x + dx, 64, 7, 6, ink);
        r(x + dx - 1, 66, 2, 2, cream);
      }
      r(x + 49, 48, 2, 22, ink);
      box(x + 44, 46, 12, 10, pine);
      text("B", x + 50, 51, 10, cream);
    }
    if (!shop.windows) {
      r(x + 2, 33, 61, 39, "#ccdeda99");
      for (let j = 0; j < 9; j++)
        r(x + 5 + j * 6, 39 + (j % 3) * 5, 2, 8 + (j % 4) * 3, "#f1faf69b");
      for (let j = 0; j < 5; j++) r(x + 25 + j, 33 + j * 3, 2, 4, ink);
    } else {
      for (let j = 0; j < 10; j++) {
        const a = x + 2 + j * 6,
          shade = j % 2 ? cream : "#ec5a31";
        r(a, 32, 6, 10, shade);
        r(a, 41, 6, 2, "#64333144");
        if (shop.finishes.includes("windows")) {
          oval(a + 3, 40, 6, 6, shade);
          r(a + 1, 45, 4, 1, gold);
        }
      }
    }
    r(x + 1, 71, 63, 3, cream);
  }
  r(0, 77, 480, 5, "#9c452f");
  r(0, 78, 480, 2, "#ffda88");
}
export function griddleHood(shop: Equipment) {
  const trim = shop.finishes.includes("roof");
  for (let y = 0; y < 11; y++)
    r(222 - y, 29 + y, 84 + y * 2, 1, shop.roof ? "#bbd7d2" : "#935641");
  box(210, 38, 108, 5, trim ? gold : shop.roof ? "#e5f4e3" : "#703931");
  for (let i = 0; i < 18; i++)
    r(224 + i * 5, 31, 2, 5, shop.roof ? "#427778" : "#643931");
  if (trim) for (let x = 215; x < 317; x += 9) r(x, 39, 4, 2, cream);
  if (!shop.roof)
    for (const x of [223, 226, 272, 283, 303])
      r(x, 39, 3, 4 + (x % 6), "#9d5328");
}

// A curbside truck seen from the pickup line.
export function truckRoom(shop: Equipment) {
  const body = shop.windows ? "#26bdad" : "#777c70",
    pavement = shop.floor ? "#d19e73" : "#827278";
  r(0, 0, 480, 270, "#f89d66");
  oval(437, 33, 42, 42, "#ffe37d");
  for (let i = 0; i < 480; i += 19) r(i, 43 + (i % 23), 18, 42, "#a55b64");
  for (let x = 10; x < 480; x += 78) box(x, 64, 15, 66, "#714156");
  box(0, 58, 480, 13, "#844854");
  r(0, 70, 480, 89, "#524251");
  r(0, 159, 480, 111, pavement);
  for (let x = 0; x < 480; x += 40) {
    r(x, 159, 28, 3, gold);
    r(x, 210, 39, 1, "#43283b55");
    r(x, 211, 1, 39, "#43283b55");
    if (!shop.floor)
      for (let k = 0; k < 6; k++)
        r(x + 4 + k * 2, 176 + (x % 59) + k * 2, 3, 3, "#544152");
  }
  if (!shop.floor) {
    for (const [x, y] of [
      [101, 219],
      [304, 188],
      [438, 231],
    ]) {
      oval(x, y, 45, 13, "#aa8d7a");
      oval(x, y - 2, 42, 12, "#4c3b48");
      oval(x + 3, y, 30, 6, "#63515a");
      for (let j = 0; j < 8; j++) {
        r(x + 14 + j * 3, y - 3 - j * 2, 4, 2, "#4c3b48");
        if (j > 2) r(x + 23 + j, y - 9 - j * 2, 2, 3, "#4c3b48");
      }
      r(x - 17, y + 8, 6, 3, "#584652");
      r(x + 12, y + 6, 4, 3, "#584652");
    }
  }
  if (shop.finishes.includes("floor")) {
    for (let i = 0; i < 480; i += 16) {
      diamond(i, 236, 10, "#ad4642");
      diamond(i, 236, 6, gold);
      diamond(i + 8, 225, 5, pine);
    }
  }
  for (const x of [126, 418]) {
    oval(x, 142, 46, 43, ink);
    oval(x, 149, 32, 29, "#514050");
    oval(x, 154, 21, 19, "#d1c5a5");
    oval(x, 158, 12, 11, ink);
  }
  box(88, 31, 309, 124, body);
  box(394, 63, 59, 90, body);
  box(403, 69, 44, 37, pine);
  r(405, 71, 40, 9, "#528995");
  r(409, 71, 3, 32, "#b7eee8");
  box(445, 105, 24, 44, body);
  box(456, 111, 12, 10, gold);
  box(450, 139, 23, 10, "#cabdb0");
  box(406, 112, 15, 5, ink);
  r(90, 140, 377, 5, gold);
  r(90, 145, 377, 4, "#e84b38");
  if (!shop.windows) {
    // Mismatched sheet metal, worn paint and a taped cab window.
    for (let x = 91; x < 390; x += 50) {
      r(x, 91, 48, 62, x % 100 < 50 ? "#7c8073" : "#626965");
      r(x, 91, 1, 62, "#464048");
      for (let y = 95; y < 153; y += 17) r(x + 2, y, 2, 2, "#c8ac83");
    }
    for (const [x, y, w] of [
      [92, 94, 34],
      [137, 137, 19],
      [169, 92, 42],
      [221, 141, 25],
      [306, 120, 31],
      [352, 95, 34],
      [397, 131, 23],
      [428, 114, 12],
      [444, 141, 19],
    ]) {
      r(x, y, w, 5, "#a35b3d");
      r(x + 4, y - 2, w - 6, 10, "#854137");
      r(x + 6, y, w - 9, 5, "#5b3738");
      r(x + 4, y + 6, 3, 7, "#a35b3d");
      r(x + w - 4, y + 4, 2, 6, "#a35b3d");
      r(x + 1, y + 7, 2, 2, "#d39054");
    }
    for (const [x, y] of [
      [114, 107],
      [193, 98],
      [340, 126],
    ]) {
      box(x, y, 29, 17, "#9f9282", "#563e41");
      r(x + 2, y + 2, 24, 1, "#d5bb93");
      for (const dx of [3, 24])
        for (const dy of [3, 12]) r(x + dx, y + dy, 2, 2, ink);
    }
    for (let i = 0; i < 8; i++) {
      r(416 + i * 3, 84 + i * 2, 4, 2, "#b8c5a6");
      r(427 + i * 2, 92 - i * 3, 2, 4, "#b8c5a6");
    }
    r(450, 139, 17, 5, "#836558");
    r(457, 112, 10, 8, "#9e7b5a");
  }
  box(103, 42, 283, 48, "#633038");
  r(103, 87, 283, 4, shop.windows ? cream : "#a26b4a");
  for (const x of [195, 290]) r(x, 44, 3, 44, ink);
  for (let i = 0; i < 24; i++) {
    const x = 100 + i * 12;
    const y = shop.roof ? 30 : 30 + Math.round(4 * Math.sin(i / 2));
    box(
      x,
      y,
      13,
      12,
      shop.finishes.includes("roof")
        ? i % 2
          ? cream
          : "#f84d36"
        : shop.roof
          ? "#feae42"
          : "#956250",
    );
    if (shop.decor && i % 2) {
      r(x + 3, y + 10, 2, 4, ink);
      oval(x + 4, y + 9, 12, 9, "#ffc34955");
      oval(x + 4, y + 10, 6, 5, "#ffed7d");
    }
  }
  if (!shop.roof) {
    // Splintered fascia with dangling ends and crude timber braces.
    for (const x of [97, 185, 302, 379]) {
      r(x, 33, 6, 10, "#59383a");
      r(x, 39, 3, 6, "#b88157");
      r(x + 8, 35, 7, 2, "#56383a");
    }
    for (const x of [92, 389]) {
      box(x, 41, 6, 66, "#9d6142");
      for (let j = 0; j < 15; j++)
        r(x + (x < 200 ? j : -j), 104 - j, 6, 5, "#c08c5b");
      r(x + 2, 103, 2, 2, ink);
    }
    for (const x of [135, 267, 349]) {
      for (let j = 0; j < 9; j++) r(x + j * 3, 31 + j, 4, 4, "#dfb374");
      for (const j of [1, 7]) r(x + j * 3, 32 + j, 2, 2, ink);
    }
  }
  box(6, 66, 72, 180, "#475363");
  for (let y = 81; y < 245; y += 42)
    for (let x = 10; x < 73; x += 10) r(x, y, 6, 2, gold);
}
// Terracotta tiles with green corner tesserae and a central terrazzo rosette.
export function trattoriaFloor(shop: Equipment) {
  const marble = shop.finishes.includes("floor");
  r(0, 0, 480, 270, shop.floor ? "#ad6c52" : "#75534d");
  for (let y = 84; y < 256; y += 16) {
    for (let x = 0; x < 480; x += 16) {
      const odd = (x + y) % 32 === 4;
      r(
        x,
        y,
        15,
        15,
        shop.floor
          ? odd
            ? "#f5c485"
            : "#f0ac70"
          : odd
            ? "#ad8871"
            : "#aa7b63",
      );
      r(x + 1, y, 13, 1, "#fff8c755");
      r(x + 1, y + 14, 13, 1, "#802f392b");
      diamond(x - 1, y - 1, 3, shop.floor ? "#5d7551" : "#725953");
      if (marble) {
        diamond(x - 1, y - 1, 2, "#fbd699");
        r(x + 4, y + 3, 2, 1, "#bd684f77");
        r(x + 9, y + 10, 1, 2, "#fff6bb");
      }
    }
  }
  if (!shop.floor) {
    for (const [x, y] of [
      [96, 100],
      [224, 116],
      [400, 100],
      [128, 164],
      [288, 164],
      [432, 180],
      [192, 228],
      [368, 228],
    ]) {
      c.save();
      c.translate(x + 7.5, y + 7.5);
      c.rotate(((((x + y) % 48) - 4) * Math.PI) / 32);
      c.translate(-x - 7.5, -y - 7.5);
      r(x, y, 15, 15, "#5a3f40");
      r(x + 2, y, 13, 3, "#40333d");
      for (let i = 0; i < 8; i++) {
        r(x, y + i + 7, i + 2, 1, "#976954");
        r(x + 14 + i * 2, y + 5 - i, 3, 2, "#523a3f");
        r(x + 18 + i, y + 4 + i, 2, 2, "#634342");
      }
      r(x + 4, y + 11, 7, 3, "#c18665");
      r(x + 11, y + 17, 4, 3, "#74514a");
      c.restore();
    }
  }
  if (marble) {
    for (const [size, color] of [
      [72, "#a35635"],
      [68, cream],
      [64, pine],
      [54, "#45916e"],
    ] as const)
      oval(264, 168 - size / 2, size, size, color);
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * i) / 4;
      for (let j = 5; j < 25; j++) {
        const half = Math.floor((25 - j) / 4);
        for (let d = -half; d <= half; d++)
          r(
            264 + j * Math.cos(angle) - d * Math.sin(angle),
            168 + j * Math.sin(angle) + d * Math.cos(angle),
            2,
            2,
            d < 0 ? "#f59750" : cream,
          );
      }
      diamond(
        264 + Math.round(30 * Math.cos(angle)),
        168 + Math.round(30 * Math.sin(angle)),
        2,
        gold,
      );
    }
    diamond(264, 168, 8, "#a63732");
    diamond(264, 168, 5, gold);
  }
}

// A strip of old brick with shuttered windows looking out over the town.
export function trattoriaWall(shop: Equipment) {
  r(0, 28, 480, 56, "#734138");
  for (let y = 28; y < 82; y += 6)
    for (let x = y % 12 === 4 ? -8 : 0; x < 480; x += 16) {
      r(
        x,
        y,
        15,
        5,
        ["#bd5840", "#d26d4a", "#ab4739"][Math.abs((x + y * 5) % 3)],
      );
      r(x + 1, y, 13, 1, "#ffe67f40");
    }
  box(0, 76, 480, 9, "#693635");
  r(1, 77, 478, 2, "#e39755");
  for (const x of [16, 340, 434]) {
    const open = shop.windows;
    box(x, 36, 39, 39, open ? "#ffbd73" : "#4e3940");
    if (open) {
      r(x + 2, 38, 35, 34, "#92d7d0");
      for (let j = 0; j < 4; j++) {
        const a = x + 2 + j * 9,
          b = 58 - (j % 3) * 5;
        r(a, b, 8, 72 - b, j % 2 ? "#ffe09c" : "#f1985a");
        r(a, b - 2, 8, 3, "#b94435");
        r(a + 3, b + 3, 2, 5, pine);
      }
      r(x + 18, 36, 3, 37, "#88483b");
      r(x + 2, 53, 35, 2, "#88483b");
    } else {
      for (let i = 0; i < 5; i++) r(x + 2 + i * 7, 38, 6, 34, "#73534a");
      for (let j = 0; j < 35; j++) {
        r(x + 2 + j, 40 + Math.floor(j / 2), 1, 7, "#b37a52");
        r(x + 2 + j, 63 - Math.floor(j / 3), 1, 7, "#946744");
      }
      for (const dx of [5, 32]) r(x + dx, 65 - Math.floor(dx / 3), 2, 2, ink);
    }
    box(x - 2, 72, 43, 5, open ? cream : "#a07761");
    if (shop.finishes.includes("windows")) {
      for (let j = 0; j < 7; j++) {
        const a = x - 2 + 6 * j;
        box(a, 32, 7, 12, j % 2 ? cream : "#df3a31");
        r(a + 1, 34, 5, 2, j % 2 ? "#fff" : "#ff8b57");
      }
    }
  }
  for (const x of [76, 150, 370, 428]) {
    const brass = shop.finishes.includes("roof");
    r(x - 1, 28, 2, 16, ink);
    if (shop.roof) {
      oval(x, 34, 36, 43, "#fff59730");
      oval(x, 42, 23, 22, "#fff59755");
      oval(x, 47, 10, 9, "#fffbd9");
    } else {
      oval(x, 31, 23, 30, "#412d3755");
      r(x + 3, 42, 3, 17, "#38293391");
      r(x - 6, 43, 2, 12, "#38293391");
    }
    box(x - 4, 38, 8, 7, shop.roof ? gold : "#594446");
    box(x - 8, 43, 16, 6, shop.roof ? (brass ? "#f19a36" : pine) : "#584845");
    box(x - 10, 47, 20, 4, shop.roof ? (brass ? gold : "#92be59") : "#6c534a");
    if (brass) {
      r(x - 5, 44, 3, 4, cream);
      for (const dx of [-8, 8]) r(x + dx, 50, 1, 5, gold);
    }
  }
  if (!shop.roof) r(0, 28, 480, 56, "#281f373b");
  if (shop.decor) {
    for (const x of [58, 345, 358, 442, 460]) {
      box(x - 5, 68, 11, 8, "#e45a38");
      box(x - 6, 66, 13, 4, "#f39343");
      for (const dx of [-4, 0, 4]) {
        diamond(x + dx, 59 + Math.abs(dx), 5, pine);
        diamond(x + dx - 1, 58 + Math.abs(dx), 3, "#9fcb48");
      }
    }
  }
}
