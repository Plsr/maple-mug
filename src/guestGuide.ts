import {
  guestIcon,
  person,
  text,
  panel,
  box,
  cream,
  gold,
  ink,
  pine,
  r,
} from "./art.ts";
import { personalities, profiles } from "./guests.ts";

import type { Game } from "./game.ts";
export function guestGuide(game: Game, intro: boolean, time: number) {
  const { loyalty, bonuses, bonusTotal } = game;
  r(0, 0, 480, 270, "#241727c9");
  panel(16, 6, 448, 258, cream, "#c98e62");
  panel(21, 11, 438, 34, pine, "#123836");
  text("Meet the guests", 32, 27, 22, cream, "left");
  text(
    intro ? "Full House   /   Maple & Mug" : "Service paused",
    446,
    27,
    13,
    gold,
    "right",
  );
  personalities.forEach((kind, i) => {
    const x = 23 + (i % 2) * 219,
      y = 49 + Math.floor(i / 2) * 45;
    const { name, detail } = profiles[kind];
    const warm = (Math.floor(i / 2) + i) % 2 === 0;
    panel(
      x,
      y,
      215,
      42,
      warm ? "#ffdfa6" : "#cfe8c4",
      warm ? "#da9e62" : "#8bb988",
    );
    box(x + 3, y + 3, 33, 35, warm ? "#c47147" : "#468373");
    person(x + 19, y + 37, i, 0, time, false, kind);
    text(name, x + 42, y + 12, 15, pine, "left");
    if (bonuses[kind] !== undefined) {
      box(x + 145, y + 5, 46, 14, pine);
      text("+" + bonuses[kind] + " tips", x + 168, y + 12, 11, gold);
    }
    guestIcon(x + 201, y + 12, kind);
    text(detail, x + 42, y + 28, 11, ink, "left");
  });
  text(
    intro
      ? "Drag a party to a table. Tap Guests to reopen this guide."
      : "Bonuses +" +
          bonusTotal +
          " tips   •   Loyalty " +
          loyalty +
          "/3   •   Next regular +" +
          loyalty * 5,
    30,
    244,
    12,
    pine,
    "left",
  );
}
