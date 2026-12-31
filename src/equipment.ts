import {
  box,
  coin,
  cream,
  gold,
  ink,
  panel,
  pine,
  r,
  serviceIcon,
  text,
} from "./art.ts";
import {
  gearOffers,
  upgrade,
  venues,
  type GearId,
  type Career,
} from "./career.ts";

function icon(id: GearId, x: number, y: number) {
  box(x - 12, y - 12, 24, 24, pine);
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
export function equipmentShop(
  c: Career,
  button: (
    x: number,
    y: number,
    w: number,
    label: string,
    fn: () => void,
    primary?: boolean,
  ) => void,
  back: () => void,
  changed: () => void,
) {
  const rows = gearOffers(c);
  panel(30, 6, 420, 258);
  panel(36, 12, 408, 37, pine, "#14383a");
  text("Equipment", 47, 24, 18, cream, "left");
  text(venues[c.venue].name, 47, 40, 12, gold, "left");
  coin(331, 30);
  text(c.coins + " coins", 429, 30, 15, gold, "right");
  rows.forEach(({ id, name, portable, level, effects, cost, available }, i) => {
    const y = 52 + i * 30;
    const max = level === 3;
    box(
      37,
      y,
      406,
      29,
      max ? "#dce8b3" : portable ? "#c5e3dd" : "#ffdc9b",
      "#bc8052",
    );
    icon(id, 54, y + 14);
    text(name, 73, y + 9, 14, ink, "left");
    text(portable ? "All venues" : "Here only", 73, y + 21, 10, pine, "left");
    for (let j = 0; j < 3; j++) {
      box(157 + j * 12, y + 5, 10, 8, j < level ? pine : "#b78961");
      r(159 + j * 12, y + 7, 6, 4, j < level ? "#a5eb92" : cream);
    }
    text(
      max ? "Fully upgraded" : "Next   •   Tier " + (level + 1),
      201,
      y + 9,
      11,
      pine,
      "left",
    );
    text(effects[Math.min(level, 2)], 157, y + 21, 12, ink, "left");
    if (available)
      button(
        344,
        y + 4,
        92,
        "Buy  " + cost,
        () => {
          if (upgrade(c, id)) changed();
        },
        true,
      );
    else if (max) text("Max", 390, y + 15, 14, pine);
    else {
      text(cost + " coins", 390, y + 9, 12, ink);
      text("Need " + (cost - c.coins) + " more", 390, y + 21, 11, "#883d35");
    }
  });
  if (rows.length === 5)
    text("Penny's counter has no coffee station.", 240, 216, 12, pine);
  text("Shoes and tray travel with you.", 42, 246, 13, pine, "left");
  button(327, 235, 114, "Back to shop", back, true);
}
