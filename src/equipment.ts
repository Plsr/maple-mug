import { box, cream, gold, ink, pine, r, serviceIcon, text } from "./art.ts";
import {
  type gearOffers,
  upgrade,
  type GearId,
  type Career,
} from "./career.ts";

export function gearIcon(id: GearId, x: number, y: number) {
  box(x - 11, y - 11, 22, 22, pine);
  switch (id) {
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
export const gearRowHeight = 23;
export function equipmentShop(
  c: Career,
  rows: ReturnType<typeof gearOffers>,
  top: number,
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
    const y = top + i * gearRowHeight;
    const max = level === 3;
    box(
      62,
      y,
      356,
      22,
      max ? "#dce8b3" : portable ? "#c5e3dd" : "#ffdc9b",
      "#bc8052",
    );
    gearIcon(id, 74, y + 11);
    text(name, 90, y + 7, 14, ink, "left");
    text(portable ? "All venues" : "Here only", 90, y + 17, 10, pine, "left");
    for (let j = 0; j < 3; j++) {
      box(175 + j * 12, y + 5, 10, 8, j < level ? pine : "#b78961");
      r(177 + j * 12, y + 7, 6, 4, j < level ? "#a5eb92" : cream);
    }
    text(
      max ? "Fully upgraded" : "Next   •   Tier " + (level + 1),
      218,
      y + 7,
      11,
      pine,
      "left",
    );
    text(effects[Math.min(level, 2)], 164, y + 17, 12, ink, "left");
    if (available)
      button(
        335,
        y + 1,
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
