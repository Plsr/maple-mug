import type { Equipment } from "./career.ts";
import { r, box, oval, ink, cream, gold, pine } from "./venueArt.ts";

const cedar = "#ffd698";
const lacquer = "#9c2442";

function blossom(x: number, y: number) {
  for (const [dx, dy] of [
    [-3, -1],
    [0, -3],
    [3, -1],
    [-2, 2],
    [2, 2],
  ])
    r(x + dx - 1, y + dy - 1, 3, 3, dy > 0 ? "#ff8ba4" : "#ffd2d4");
  r(x - 1, y - 1, 3, 3, "#f35c88");
  r(x, y, 1, 1, gold);
}

function lantern(x: number, lit: boolean, silk: boolean) {
  r(x - 1, 28, 2, 12, ink);
  if (lit) {
    oval(x, 29, 36, 45, "#ffa75236");
    oval(x, 34, 25, 32, "#ffbe5e42");
  }
  box(x - 5, 36, 11, 27, ink);
  oval(x, 38, 18, 23, ink);
  oval(x, 39, 16, 21, lit ? (silk ? "#ff5277" : "#ef453b") : "#6e3d45");
  oval(x - 1, 40, 9, 18, lit ? (silk ? "#ffbbc2" : "#ffae58") : "#94534d");
  for (let i = 0; i < 5; i++) r(x - 7, 43 + i * 3, 14, 1, "#6e173c66");
  if (silk) {
    blossom(x, 49);
    r(x - 4, 61, 9, 2, gold);
    r(x, 63, 1, 5, ink);
    box(x - 2, 67, 5, 6, "#d6334c");
  } else if (!lit) {
    r(x - 4, 45, 5, 3, ink);
    r(x - 5, 48, 3, 4, ink);
  }
}

export function sushiWall(shop: Equipment) {
  const silk = shop.finishes.includes("roof");
  const screens = shop.finishes.includes("windows");
  r(0, 28, 480, 57, "#392a42");
  for (let x = 2; x < 480; x += 6)
    r(x, 32, 5, 49, shop.roof ? "#985043" : "#624146");
  for (const x of [9, 149, 319, 438]) {
    const w = x === 438 ? 34 : 59;
    box(x, 32, w, 48, shop.windows ? "#374d73" : "#3e354e");
    if (shop.windows) {
      // Lit houses seen through slanting rain, reflected in the canal.
      for (let j = 0; j < w - 10; j += 10) {
        const y = 49 + ((x + j * 5) % 13);
        r(x + j + 2, y, 9, 66 - y, "#252d52");
        r(x + j + 4, y + 1, 2, 4, gold);
        r(x + j + 7, y + 1, 2, 4, "#f58f88");
      }
      r(x + 2, 66, w - 4, 10, "#497992");
      for (let j = 0; j < 20; j++)
        r(
          x + 2 + ((j * 17) % (w - 8)),
          66 + ((j * 3) % 10),
          4,
          1,
          j % 2 ? "#f99083" : "#97c6d3",
        );
      for (let j = 0; j < w; j++) {
        const a = x + 3 + ((j * 23) % (w - 5)),
          b = 35 + ((j * 13) % 36);
        r(a, b, 1, 3, "#a6d9fc88");
        r(a - 1, b + 3, 1, 2, "#bde6fe55");
      }
      r(x + 1, 62, w - 2, 2, ink);
      for (let j = 12; j < w; j += 12) r(x + j, 33, 2, 45, ink);
      if (screens) {
        for (let i = 0; i < w - 3; i++) {
          const y = 38 + Math.floor(i * 0.38);
          r(x + 2 + i, y, 1, 3, ink);
          if (i % 16 === 5) r(x + 2 + i, y - 6, 2, 7, ink);
        }
        for (let i = 5; i < w - 4; i += 8)
          blossom(x + i, 36 + Math.floor(i * 0.38) + (i % 3) * 3);
      }
    } else {
      for (let j = 2; j < w - 4; j += 6) r(x + j, 34, 5, 42, "#5e4852");
      for (let j = 2; j < w - 2; j++) {
        r(x + j, 36 + Math.round((j * 24) / w), 1, 8, "#a27455");
        r(x + j, 62 - Math.round((j * 16) / w), 1, 7, "#856048");
      }
      for (const dx of [5, w - 7])
        r(x + dx, 65 - Math.round((dx * 16) / w), 2, 2, ink);
    }
    box(x - 2, 76, w + 4, 5, shop.windows ? cedar : "#76514b");
  }
  box(0, 28, 480, 7, shop.roof ? lacquer : "#714c46");
  if (shop.roof) r(1, 32, 478, 2, silk ? gold : cedar);
  else
    for (let i = 4; i < 480; i += 27) {
      r(i, 29, 6, 6, ink);
      r(i + 5, 29, 5, 3, "#3d3040");
      r(i + 1, 36, 1, 7, "#a0cdde");
    }
  box(0, 81, 480, 5, "#542d40");
  for (const x of [78, 136, 208, 319, 375, 437]) {
    box(x - 3, 32, 7, 54, shop.roof ? "#953c35" : "#6d4948");
    r(x - 1, 34, 1, 51, shop.roof ? "#f7864f" : "#86635b");
  }
  for (const x of [77, 136, 204, 323, 375, 437])
    lantern(x, shop.roof || shop.decor || x === 204, silk);
  if (shop.decor) {
    for (const x of [28, 53, 172, 349, 457]) lantern(x, true, silk);
    for (const x of [91, 383]) {
      box(x - 6, 33, 12, 29, lacquer);
      blossom(x, 42);
      blossom(x, 53);
    }
  }
  // Chef's pass, a split noren and stacks of glazed plates.
  box(211, 32, 106, 52, "#273c50");
  for (let x = 214; x < 314; x += 9) r(x, 35, 8, 31, "#395766");
  for (let i = 0; i < 7; i++) {
    const x = 211 + 15 * i;
    box(x, 31, 16, 13, i === 3 ? lacquer : "#29304d");
    r(x + 1, 40, 14, 1, cedar);
    if (i % 2) blossom(x + 8, 36);
  }
  box(210, 69, 109, 22, "#733646");
  for (let x = 213; x < 316; x += 7) r(x, 72, 5, 18, "#b35343");
  box(208, 67, 114, 8, cedar);
  r(209, 72, 112, 2, "#c67549");
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < j + 2; i++) {
      const x = 216 + j * 12,
        y = 64 - i * 3;
      box(x, y, 12, 4, shop.finishes.includes("rugs") ? "#dbf4ff" : "#e4c8ad");
      r(
        x + 3,
        y + 1,
        6,
        1,
        shop.finishes.includes("rugs") ? "#3970bf" : "#b68669",
      );
    }
  if (shop.stove)
    for (let j = 0; j < shop.stove; j++) box(215 + j * 10, 78, 8, 7, gold);
}

export function sushiFloor(shop: Equipment) {
  const black = shop.finishes.includes("floor");
  const wood = black
    ? ["#343046", "#39384f", "#403749"]
    : shop.floor
      ? ["#dc985e", "#edaa6c", "#eeae76"]
      : ["#806056", "#715452", "#755757"];
  r(0, 0, 480, 270, ink);
  for (let i = 0; i < 16; i++) {
    const y = 83 + i * 11;
    for (let x = -((i * 37) % 77); x < 480; x += 77) {
      r(x, y, 76, 10, wood[(x + i + 120) % 3]);
      r(x, y, 76, 1, black ? "#70607a" : "#ffdc9c65");
      for (let k = 0; k < 5; k++)
        r(
          x + ((i * 67 + k * 17) % 65),
          y + 2 + ((k * 3) % 7),
          5 + k,
          1,
          "#4c1c3638",
        );
      if (!shop.floor && (x + i) % 4 === 0) {
        box(x + 20, y + 1, 27, 8, "#665054");
        r(x + 23, y + 4, 2, 2, ink);
        r(x + 42, y + 4, 2, 2, ink);
        r(x + 26, y + 3, 12, 1, ink);
      }
    }
  }
  if (black || shop.decor) {
    for (const x of [77, 136, 204, 323, 375, 437])
      for (let j = 0; j < 24; j++) {
        const w = 2 + ((x + j * 7) % 11);
        r(x - w, 89 + j * 3, 2 * w, 2, j % 2 ? "#ff766632" : "#ffc36328");
      }
  }
  if (black) {
    for (const x of [90, 461]) {
      r(x, 86, 2, 162, gold);
      for (let i = 0; i < 9; i++) blossom(x, 95 + i * 18);
    }
    for (let i = 0; i < 20; i++) {
      const x = 110 + ((i * 129) % 322),
        y = 100 + ((i * 27) % 140);
      r(x, y, 3, 2, "#ff9da8");
      r(x + 2, y - 1, 2, 2, "#ffc6c6");
    }
  }
  for (const [i, x] of [165, 365].entries()) {
    if (shop.tables > 4 + i) {
      box(x - 47, 201, 94, 41, black ? gold : cedar);
      box(x - 45, 203, 90, 37, lacquer);
      for (const dx of [-41, 40]) blossom(x + dx, 222);
    } else if (!shop.floor) {
      oval(x, 228, 37, 8, "#35203777");
      box(x - 14, 206, 28, 24, "#a5694d");
      for (let j = 0; j < 20; j++) r(x + 8 - j, 208 + j, 5, 1, "#dd9e68");
      r(x - 13, 208, 26, 2, cedar);
      r(x - 13, 226, 26, 2, ink);
    }
  }
  if (!shop.roof) {
    oval(419, 177, 47, 10, "#568696");
    r(401, 181, 12, 1, "#aed9cc");
    box(410, 163, 16, 19, "#698694");
    box(407, 162, 22, 5, "#c0c8b8");
    r(413, 168, 2, 11, "#abceb9");
    for (let j = 0; j < 3; j++) r(417, 122 + 15 * j, 2, 5, "#addde4");
  }
}

export function sushiBooth(x: number, y: number) {
  oval(x, y + 10, 91, 12, "#351c3f77");
  for (const d of [-1, 1]) {
    const a = x + d * 33;
    box(a - 9, y - 12, 19, 29, ink);
    box(a - 8, y - 11, 17, 25, lacquer);
    r(a - 7, y - 10, 15, 2, "#ff8570");
    box(a - 9, y + 2, 19, 11, "#ef6a52");
    r(a - 7, y + 4, 15, 2, cedar);
  }
  box(x - 25, y - 11, 50, 29, "#984535");
  box(x - 25, y - 13, 50, 25, cedar);
  for (let dx = -22; dx <= 22; dx += 5) r(x + dx, y - 12, 1, 23, "#d8874c66");
  r(x - 9, y - 12, 18, 27, "#324661");
  blossom(x, y);
  for (const a of [-20, 14])
    for (const dx of [0, 2]) r(x + a + dx, y - 8, 1, 16, ink);
}

export function sushiCounter(shop: Equipment, time: number) {
  const count = Math.min(shop.tables, 4),
    w = (count - 1) * 62 + 52;
  const fine = shop.finishes.includes("rugs");
  const side = shop.rugs ? lacquer : "#785049";
  const top = shop.rugs ? cedar : "#ce9466";
  box(106, 126, w + 12, 42, side);
  box(106, 126, w + 12, 35, top);
  r(108, 127, w + 8, 2, shop.rugs ? cream : "#ddb77f");
  for (let dx = 0; dx < w; dx += 9) r(112 + dx, 151, 1, 9, "#7d413a40");
  // Two moving slat runs connected by circular turnarounds.
  for (const x of [112, 112 + w]) {
    oval(x, 130, 12, 20, ink);
    oval(x, 132, 9, 16, "#465360");
  }
  r(112, 130, w, 20, ink);
  for (const d of [-1, 1]) {
    const y = d === 1 ? 142 : 131;
    r(112, y, w, 7, shop.rugs ? "#455a6b" : "#60545a");
    const step = Math.floor(time * 24) % 8;
    for (let dx = d === 1 ? step : 7 - step; dx < w; dx += 8)
      r(112 + dx, y, 1, 7, shop.rugs ? "#9ba9ad" : "#96816f");
  }
  r(112, 139, w, 2, fine ? gold : top);
  r(108, 162, w + 8, 1, fine ? gold : "#df8764");
  for (let i = 0; i < count; i++) {
    const x = 138 + 62 * i;
    if (!shop.rugs) {
      r(x + 13, 152, 8, 3, "#754234");
      r(x + 12, 155, 4, 2, "#925335");
      r(x - 24, 164, 9, 3, "#372634");
    }
    if (fine) blossom(x + 21, 161);
    oval(x - 15, 151, 13, 7, ink);
    oval(x - 15, 151, 11, 6, fine ? "#effcff" : "#deb98a");
    oval(x - 15, 152, 8, 4, fine ? "#4d74be" : "#9d5a41");
    oval(x - 15, 153, 6, 2, cream);
    if (!shop.rugs) r(x - 20, 151, 3, 3, top);
    for (const j of [9, 12]) r(x + j, 151, 1, 8, ink);
    oval(x, 176, 26, 5, "#33203277");
    box(x - 7, 170, 14, 10, ink);
    oval(x, 163, 26, 14, ink);
    oval(x, 164, 23, 11, side);
    oval(x, 164, 22, 7, shop.rugs ? "#ff715d" : "#b17456");
    r(x - 6, 165, 10, 1, shop.rugs ? cedar : "#dd9c7d");
  }
}
