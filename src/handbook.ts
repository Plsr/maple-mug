import {
  box,
  cream,
  gold,
  ink,
  panel,
  pine,
  r,
  serviceIcon,
  text,
  type ServiceIcon,
} from "./art.ts";
import { steps, tools, shopLesson } from "./lessons.ts";
import type { Career } from "./career.ts";

type Button = (
  x: number,
  y: number,
  w: number,
  label: string,
  action: () => void,
  primary?: boolean,
) => void;
const icons: ServiceIcon[] = [
  "Menu",
  "Ticket",
  "Pot",
  "Burger",
  "Coins",
  "Dishes",
  "Dishes",
];
export function coach(
  step: number,
  dish: ServiceIcon | undefined,
  skip: () => void,
  button: Button,
) {
  panel(17, 207, 446, 38, pine, "#153936");
  box(23, 212, 27, 27, cream, "#cf9260");
  serviceIcon(36, 225, step === 3 && dish ? dish : icons[step]);
  text(step + 1 + " / 7   •   " + steps[step][0], 57, 218, 14, gold, "left");
  text(steps[step][1], 57, 233, 12, cream, "left");
  button(382, 215, 74, "Skip tips", skip);
}
export function shopCard(
  c: Career,
  button: Button,
  expand: () => void,
  openGear: () => void,
  openGuide: () => void,
) {
  const [title, line1, line2] = shopLesson(c);
  box(62, 109, 356, 106, "#c5e3dd", "#639986");
  text(title, 73, 123, 17, pine, "left");
  text(line1, 73, 140, 12, ink, "left");
  text(line2, 73, 154, 12, ink, "left");
  tools.forEach((name, i) => {
    const x = 73 + i * 67,
      shown = i < c.completed;
    box(x, 166, 63, 5, shown ? pine : "#92b5ad");
    text(name, x + 31, 179, 11, shown ? pine : "#625452");
  });
  button(73, 189, 81, "Guide", openGuide);
  button(161, 189, 90, "All tools", expand);
  if (c.completed >= 4) button(278, 189, 129, "Equipment", openGear, true);
  else
    text(
      tools[c.completed] + " after Shift " + (c.completed + 1),
      402,
      199,
      12,
      pine,
      "right",
    );
}

type Row = [ServiceIcon, string, string, string];
const topics: [string, Row[]][] = [
  [
    "Service",
    [
      [
        "Menu",
        "Seat the guests",
        "At Penny’s, guests take a free stool. In other rooms,",
        "drag a party from the line to a table that fits.",
      ],
      [
        "Ticket",
        "Send the order",
        "Tap Take order, then Kitchen to send the ticket.",
        "When the dish is ready, tap Kitchen again.",
      ],
      [
        "Burger",
        "Serve and settle",
        "Match the gold tray dish to a seat. After they eat,",
        "tap to take payment, clear plates, then tap Sink.",
      ],
    ],
  ],
  [
    "Tray & route",
    [
      [
        "Ticket",
        "Read your tray",
        "Tickets go to Kitchen. Meals go to guests.",
        "On larger trays a T marks an order ticket.",
      ],
      [
        "Burger",
        "Pick a dish",
        "Tap a meal on your tray to select it. Match its",
        "picture to the table. A wrong tap keeps the dish.",
      ],
      [
        "Clock",
        "Plan ahead",
        "Tap up to five stops in order. Undo removes the",
        "last one. Repeat a task to build a score chain.",
      ],
    ],
  ],
  [
    "Guests",
    [
      [
        "Clock",
        "Watch the heart",
        "A red bar means patience is low. At zero, guests",
        "leave and you lose 30 points. Seating gives a boost.",
      ],
      [
        "Coins",
        "Learn their habits",
        "Tap Guests to meet all eight types. Keep regulars",
        "at 50 patience or more to grow their next bonus.",
      ],
      [
        "Menu",
        "Read a review",
        "Reviews show one tip per party. Each venue’s last",
        "five finished shifts count toward its rating out of 5.",
      ],
    ],
  ],
  [
    "Upgrades",
    [
      [
        "Coins",
        "Add seats first",
        "Check what the next shift needs before spending.",
        "Replay any won shift to earn more coins.",
      ],
      [
        "Pot",
        "Buy equipment",
        "Shoes speed up walking. Trays hold extra items.",
        "Both follow you. Other equipment stays here.",
      ],
      [
        "Dishes",
        "Speed up service",
        "Readers shorten payment. Stoves cook more at",
        "once. Dishwashers can even collect plates.",
      ],
    ],
  ],
  [
    "Projects",
    [
      [
        "Menu",
        "Repair the room",
        "Open Projects to fix the roof, windows, floor or rugs.",
        "Each repair adds 6 coins to every win here.",
      ],
      [
        "Coins",
        "Choose a finish",
        "After a repair, its optional finish adds 2 more coins",
        "per win. Preview it before spending.",
      ],
      [
        "Menu",
        "Furnish your space",
        "Place or move décor in Furnish. Sell it for a refund.",
        "A nicer room helps reviews and influencer tips.",
      ],
    ],
  ],
  [
    "Table service",
    [
      [
        "Coffee",
        "Coffee at the table",
        "Outside Penny’s, buy a coffee machine. Tap it, then",
        "a table for up to 38 patience, even during a meal.",
      ],
      [
        "Clock",
        "A seat at the bar",
        "Buy a juice bar in Furnish. Drag a waiting party to",
        "it, serve lemonade, then drag them to a table.",
      ],
      [
        "Dishes",
        "Multiple courses",
        "Clear plates and take the next order. Birthdays",
        "add cake. Collect one payment after the last dish.",
      ],
    ],
  ],
  [
    "Career",
    [
      [
        "Clock",
        "Reach the goal",
        "The top bar shows score and target. Closing stops",
        "arrivals. Finish the guests and clean up to win.",
      ],
      [
        "Coins",
        "Earn stars and coins",
        "Meet the target for one star. Beat it by 10% for",
        "two or 25% for three. Spend winnings in the shop.",
      ],
      [
        "Menu",
        "Open another restaurant",
        "Win Shift 10, then buy the next venue on Town map.",
        "Win all 40 shifts to unlock the Grand Tour.",
      ],
    ],
  ],
];
export function handbook(
  page: number,
  choose: (index: number) => void,
  guided: boolean,
  toggle: () => void,
  close: () => void,
  button: Button,
) {
  r(0, 0, 480, 270, "#241727c9");
  panel(15, 7, 450, 256, cream, "#c98e62");
  panel(21, 13, 438, 34, pine, "#14383a");
  text("How to play", 32, 30, 21, cream, "left");
  text("Maple & Mug   /   Field guide", 446, 30, 13, gold, "right");
  topics.forEach(([title], i) =>
    button(24, 52 + i * 25, 103, title, () => choose(i), i === page),
  );
  topics[page][1].forEach(([icon, title, line1, line2], i) => {
    const y = 52 + i * 59;
    box(
      133,
      y,
      323,
      55,
      i % 2 ? "#ffe0b0" : "#d8ecc9",
      i % 2 ? "#d39e67" : "#91b586",
    );
    box(140, y + 13, 26, 27, pine);
    serviceIcon(153, y + 26, icon);
    text(title, 173, y + 11, 15, pine, "left");
    text(line1, 173, y + 27, 12, ink, "left");
    text(line2, 173, y + 41, 12, ink, "left");
  });
  button(24, 232, 103, guided ? "Turn tips off" : "Turn tips on", toggle);
  text("Tips guide your first shifts at Penny’s.", 139, 242, 11, pine, "left");
  button(365, 232, 91, "Back", close, true);
}
