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

export function guestGuide(loyalty: number, intro: boolean, time: number) {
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
    guestIcon(x + 201, y + 12, kind);
    text(detail, x + 42, y + 28, 11, ink, "left");
  });
  text(
    intro
      ? "Drag a party to a table. Tap Guests to reopen this guide."
      : "Regular loyalty here   " +
          loyalty +
          " / 3    •    +" +
          loyalty * 5 +
          " tips per visit",
    30,
    244,
    12,
    pine,
    "left",
  );
}
