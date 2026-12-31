import { box, cream, gold, ink, panel, person, pine, r, text } from "./art.ts";
import { star } from "./district.ts";
import { profiles } from "./guests.ts";
import { comments, reputation, type Report } from "./reviews.ts";

type Button = (
  x: number,
  y: number,
  w: number,
  label: string,
  action: () => void,
  primary?: boolean,
) => void;

export function reviewBoard(
  name: string,
  history: Report[],
  page: number,
  setPage: (page: number) => void,
  close: () => void,
  button: Button,
  time: number,
  sample: boolean,
) {
  const entries = history.flatMap((h, age) =>
    h.reviews
      .slice()
      .reverse()
      .map((review) => ({ review, level: h.level, age })),
  );
  const average = reputation(history);
  const pages = Math.ceil(entries.length / 3);
  r(0, 0, 480, 270, "#241727c9");
  panel(16, 6, 448, 258, cream, "#c98e62");
  panel(21, 11, 438, 44, pine, "#123836");
  text(name + "   /   Reviews", 32, 24, 19, cream, "left");
  text(
    sample
      ? "Sample reviews   •   One bill left"
      : entries.length
        ? entries.length +
          " " +
          (entries.length === 1 ? "review" : "reviews") +
          "   •   Last " +
          history.length +
          (history.length === 1 ? " shift" : " shifts")
        : "No reviews yet",
    32,
    42,
    12,
    gold,
    "left",
  );
  text("Reputation", 447, 22, 13, cream, "right");
  if (average) {
    for (let i = 0; i < 5; i++)
      star(326 + 14 * i, 40, i < Math.round(Number(average)));
    text(average + " / 5", 447, 40, 17, gold, "right");
  } else text("Unrated", 447, 40, 15, gold, "right");
  if (page < 0) {
    const rows = [
      [
        "Every party gets a vote",
        "Each party counts once. Walkouts and full-line departures give one star.",
      ],
      [
        "Keep service moving",
        "Short waits and high patience earn stars. Cooking and eating time are excluded.",
      ],
      [
        "Make room",
        "Dirty dishes cost a star if they block a suitable seat for four seconds.",
      ],
      [
        "Make it inviting",
        "Repairs, finishes and furnishings help guests give higher ratings.",
      ],
      [
        "You can recover",
        "Only the last five finished shifts here count, including losses.",
      ],
    ];
    rows.forEach(([title, detail], i) => {
      text(title, 34, 69 + i * 34, 15, pine, "left");
      text(detail, 34, 84 + i * 34, 12, ink, "left");
    });
    button(331, 233, 121, "Back", () => setPage(-page - 1), true);
    return;
  }
  if (!entries.length) {
    person(240, 118, 0, 0, time, false, "regular");
    text("What will your guests say?", 240, 139, 19, pine);
    text("Finish a shift to collect your first reviews.", 240, 159, 14);
    text("Service, clean tables and décor all count.", 240, 178, 13);
  }
  entries
    .slice(page * 3, page * 3 + 3)
    .forEach(({ review: v, level, age }, i) => {
      const y = 59 + i * 56,
        good = v.stars >= 4;
      panel(
        23,
        y,
        434,
        53,
        good ? "#d8ecc9" : "#ffe0b0",
        good ? "#91b586" : "#dc9c65",
      );
      box(27, y + 4, 39, 43, good ? "#498579" : "#b95d41");
      person(46, y + 44, v.id, 0, time, false, v.personality);
      text(
        v.personality ? profiles[v.personality].name : "Guest",
        74,
        y + 10,
        14,
        pine,
        "left",
      );
      text(
        (history.length > 1 && age === 0 ? "Latest   •   " : "") +
          "Shift " +
          (level + 1),
        365,
        y + 10,
        11,
        ink,
        "right",
      );
      for (let j = 0; j < 5; j++) star(384 + j * 14, y + 10, j < v.stars);
      const [quote, action] = comments[v.reason];
      text("“" + quote + "”", 74, y + 25, 14, ink, "left");
      text("Tip   •   " + action, 74, y + 40, 12, pine, "left");
    });
  if (sample)
    text(
      "Tap Take payment, clear the dishes, then tap Sink.",
      30,
      243,
      12,
      pine,
      "left",
    );
  else if (pages > 1) {
    if (page > 0) button(27, 233, 74, "Newer", () => setPage(page - 1));
    text(page + 1 + " / " + pages, 135, 243, 13, pine);
    if (page + 1 < pages)
      button(169, 233, 74, "Older", () => setPage(page + 1));
  } else
    text(
      "Reputation uses your last five finished shifts.",
      29,
      243,
      12,
      pine,
      "left",
    );
  if (!sample) button(249, 233, 76, "Scoring", () => setPage(-page - 1));
  button(331, 233, 121, sample ? "Try checkout" : "Continue", close, true);
}
