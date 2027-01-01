import { box, cream, gold, ink, pine, r, serviceIcon, text } from "./art.ts";
import {
  type gearOffers,
  upgrade,
  type GearId,
  type RepairId,
  type Career,
} from "./career.ts";

export const shopRowHeight = 24;
export const shopLabelX = 94;
export const shopIconX = 78;

export function shopIcon(
  id: GearId | RepairId | "tables" | "decor" | "secondOven",
  x: number,
  y: number,
) {
  box(x - 11, y - 9, 22, 19, pine);
  switch (id) {
    case "secondOven":
      box(x - 9, y - 5, 18, 12, "#e68449");
      box(x - 6, y - 7, 12, 5, "#eea35d");
      box(x - 6, y - 3, 12, 9, "#462432");
      r(x - 3, y, 7, 4, "#ee5426");
      r(x - 1, y - 2, 2, 6, gold);
      break;
    case "tables":
      r(x - 4, y - 6, 8, 4, cream);
      for (const dx of [-7, 4]) r(x + dx, y + 2, 3, 5, "#eeae68");
      box(x - 9, y - 3, 18, 6, "#d7803c");
      break;
    case "decor":
      for (const dx of [-5, 0, 5]) {
        const top = y - (dx ? 4 : 7);
        box(x + dx - 3, top, 6, 7, "#689944", "#224834");
        r(x + dx - 2, top + 1, 3, 3, "#a5d359");
      }
      box(x - 5, y + 1, 10, 7, "#ed8750");
      box(x - 7, y, 14, 4, "#ffb25a");
      break;
    case "roof":
      for (let j = 0; j < 8; j++)
        r(
          x - 1 - j,
          y - 6 + j,
          2 + j * 2,
          2,
          j % 3 === 0 ? "#9f4235" : "#fa8254",
        );
      r(x - 6, y + 3, 12, 4, cream);
      break;
    case "windows":
      box(x - 8, y - 7, 16, 15, "#74cbdf");
      r(x - 1, y - 6, 2, 13, cream);
      r(x - 7, y, 14, 1, cream);
      break;
    case "floor":
      for (let j = 0; j < 4; j++)
        box(x - 9, y - 6 + j * 4, 18, 3, j % 2 ? "#de8945" : "#ffba61");
      break;
    case "rugs":
      box(x - 9, y - 6, 18, 13, "#bf4f40", gold);
      box(x - 6, y - 4, 12, 9, "#b45141", cream);
      r(x - 2, y - 1, 4, 3, gold);
      break;
    case "shoes":
      box(x - 8, y - 7, 9, 11, "#ef7753", ink);
      box(x - 8, y, 17, 6, "#ef7753", ink);
      r(x - 7, y + 4, 15, 2, cream);
      for (let j = 0; j < 3; j++) r(x - 4 + j * 2, y - 4 + j * 2, 4, 1, cream);
      break;
    case "tray":
      box(x - 5, y - 6, 9, 9, cream, ink);
      box(x + 3, y - 4, 4, 5, cream, ink);
      r(x - 9, y + 3, 18, 3, gold);
      r(x - 7, y + 6, 14, 1, ink);
      break;
    case "reader":
      box(x - 9, y - 7, 19, 14, "#85d5cc", ink);
      r(x - 8, y - 4, 17, 3, ink);
      r(x - 6, y + 2, 5, 3, gold);
      break;
    default:
      serviceIcon(
        x,
        y,
        id === "coffee" ? "Coffee" : id === "washer" ? "Dishes" : "Pot",
      );
  }
}

export function equipmentShop(
  c: Career,
  rows: ReturnType<typeof gearOffers>,
  top: number,
  rowHeight: number,
  button: (
    x: number,
    y: number,
    w: number,
    label: string,
    fn: () => void,
    primary?: boolean,
  ) => void,
  changed: () => void,
) {
  rows.forEach(({ id, name, portable, level, effects, cost, available }, i) => {
    const y = top + i * rowHeight;
    const max = level === 3;
    box(
      62,
      y,
      356,
      rowHeight - 1,
      max ? "#dce8b3" : portable ? "#c5e3dd" : "#ffdc9b",
      "#bc8052",
    );
    shopIcon(id, shopIconX, y + 11);
    text(name, shopLabelX, y + 7, 14, ink, "left");
    text(
      portable ? "All venues" : "Here only",
      shopLabelX,
      y + 17,
      10,
      pine,
      "left",
    );
    for (let j = 0; j < 3; j++) {
      box(180 + j * 12, y + 5, 10, 8, j < level ? pine : "#b78961");
      r(182 + j * 12, y + 7, 6, 4, j < level ? "#a5eb92" : cream);
    }
    text(
      max ? "Fully upgraded" : "Next   •   Tier " + (level + 1),
      218,
      y + 7,
      11,
      pine,
      "left",
    );
    text(effects[Math.min(level, 2)], 172, y + 17, 12, ink, "left");
    if (available)
      button(
        335,
        y + (rowHeight === 22 ? 0 : 1),
        80,
        "Buy  " + cost,
        () => {
          if (upgrade(c, id)) changed();
        },
        true,
      );
    else if (max) text("Max", 375, y + 11, 14, pine);
    else {
      text(cost + " coins", 375, y + 7, 12, ink);
      text("Need " + (cost - c.coins) + " more", 375, y + 17, 11, "#883d35");
    }
  });
}
