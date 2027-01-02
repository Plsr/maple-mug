import { shopIcon } from "./equipment.ts";
import {
  box,
  cream,
  gold,
  ink,
  panel,
  pine,
  r,
  serviceIcon,
  plant,
  coin,
  text,
  type ServiceIcon,
} from "./art.ts";
import { burnSeconds } from "./game.ts";
import { steps, type Section } from "./lessons.ts";
import { star } from "./district.ts";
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
const introductions: Record<Section, [string, string, string]> = {
  Counter: [
    "Make room for two",
    "A longer counter lets you serve more guests at once.",
    "Buy stool 2 to open Shift 2. Replay Shift 1 for more coins.",
  ],
  Reviews: [
    "Hear from your guests",
    "Each review explains a guest’s rating and offers a tip.",
    "Your last five finished shifts shape this restaurant’s reputation.",
  ],
  Projects: [
    "Restore your restaurant",
    "Each repair adds 6 coins to every win here.",
    "Preview a project before buying. Its optional finish adds 2 more.",
  ],
  Equipment: [
    "Speed up service",
    "Buy faster shoes or a bigger tray to use in every restaurant.",
    "Find machines for this restaurant under Upgrades.",
  ],
  Furnish: [
    "Make it yours",
    "Choose a decoration, then tap a + to place it in the room.",
    "Tap a placed item to move it or sell it for a full refund.",
  ],
};

function sectionArt(section: Section) {
  if (section === "Reviews") {
    for (let i = 0; i < 5; i++) star(208 + i * 16, 94, i < 4);
  } else if (section === "Counter") {
    box(204, 83, 72, 10, "#c66340", ink);
    r(205, 83, 70, 3, gold);
    for (const x of [221, 259]) {
      box(x - 3, 94, 6, 13, "#abc9bf", ink);
      box(x - 9, 105, 18, 3, "#abc9bf", ink);
      box(x - 11, 93, 22, 8, "#f28162", ink);
      r(x - 9, 94, 18, 2, cream);
    }
  } else if (section === "Projects") {
    box(219, 78, 42, 30, "#a15338", ink);
    for (const x of [222, 241]) {
      box(x, 81, 17, 24, "#94d4db", ink);
      r(x + 2, 83, 4, 19, cream);
      r(x, 92, 17, 2, ink);
    }
    coin(266, 101);
  } else if (section === "Equipment") {
    shopIcon("shoes", 224, 94);
    shopIcon("tray", 256, 94);
  } else {
    plant(219, 108, 1);
    plant(240, 106, 2);
    plant(261, 108, 1);
  }
}

export function sectionIntro(
  section: Section,
  c: Career,
  button: Button,
  close: () => void,
) {
  const [title, first, second] = introductions[section];
  const hasSeats = section === "Counter" && c.tables > 1;
  r(0, 0, 480, 270, "#1d1326cc");
  panel(53, 38, 374, 194, cream, "#bf8153");
  panel(59, 44, 362, 70, pine, "#14383a");
  text(section, 240, 60, 17, gold);
  sectionArt(section);
  text(hasSeats ? "More seats, more guests" : title, 240, 131, 21, pine);
  text(first, 240, 155, 14, ink);
  text(
    hasSeats
      ? "Check the next shift’s seating needs before you spend."
      : second,
    240,
    173,
    14,
    ink,
  );
  button(175, 196, 130, "Got it", close, true);
}

type Row = [ServiceIcon, string, string, string];
const topics: [string, Row[]][] = [
  [
    "Service",
    [
      [
        "Menu",
        "Seat the guests",
        "Guests take a free stool at counters. In other rooms,",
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
        "Both travel with you to every restaurant.",
      ],
      [
        "Dishes",
        "Speed up service",
        "In Upgrades, buy a card reader for faster payment",
        "or a stove to cook more dishes at once.",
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
        "Tap Coffee, then a guest for up to 38 patience.",
        "Tier 2 brews in 15s. Tap twice at tier 3 for two.",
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
        "Win 40 main shifts to unlock the Grand Tour.",
      ],
    ],
  ],
];
const breakfastTopic: [string, Row[]] = [
  "Sunny Side",
  [
    [
      "Pancakes",
      "Breakfast by the bus stop",
      "Finish Penny’s, then tap Sunny Side on the map.",
      "Open Sunny Side for 85 coins. Coffee is included.",
    ],
    [
      "Coffee",
      "Complete a combo",
      "A plate and a cup on one ticket means +12 tips",
      "for both. Either order works. Ticks mark deliveries.",
    ],
    [
      "Coins",
      "Keep the line moving",
      "If coffee is brewing, take payment after the meal.",
      "Skip the extra tips to free a stool for the next bus.",
    ],
  ],
];
const truckTopic: [string, Row[]] = [
  "Taco Truck",
  [
    [
      "Taco",
      "Two lines",
      "To-go guests walk up to spot 1 automatically.",
      "Drag each dine-in guest onto a free stool.",
    ],
    [
      "Salad",
      "Work on another dish",
      "Take an order and tap its station to start prep.",
      "Tap again to collect. All three can run at once.",
    ],
    [
      "Nachos",
      "Match the dish",
      "Serve any matching order. Collect payment",
      "at once for to-go orders, after eating for diners.",
    ],
  ],
];
const truckTray: [string, Row[]] = [
  "Tray & route",
  [
    [
      "Ticket",
      "Tickets stay at the counter",
      "Start the next order at its matching station.",
      "Only finished dishes take up tray space.",
    ],
    [
      "Taco",
      "Two orders for the same dish",
      "Both guests light up. Serve either one first.",
      "The other guest keeps their place in prep.",
    ],
    topics[1][1][2],
  ],
];
export function handbook(
  page: number,
  choose: (index: number) => void,
  guided: boolean,
  toggle: () => void,
  close: () => void,
  button: Button,
  breakfast: boolean,
  takeaway: boolean,
  pizzeria: boolean,
  sushi: boolean,
) {
  const pages: [string, Row[]][] = sushi
    ? [
        [
          "Sakura Sushi",
          [
            [
              "Maki",
              "Make a plate",
              "Tap Kitchen once per plate. The chef rolls sushi",
              "and loads the belt. Diners take two or three plates.",
            ],
            [
              "Coins",
              "Watch the budget",
              "Each plate costs 2 of your 10 shift coins until eaten.",
              "Win to keep the balance. Leftovers cost you coins.",
            ],
            [
              "Tea",
              "Tea while you wait",
              "Tap Tea bar, then a cup request for 10 extra tips",
              "and up to 25 patience. Tea is optional.",
            ],
          ],
        ],
        [
          "Tray & route",
          [
            [
              "Miso",
              "Booth orders",
              "Drag pairs to booths. Take orders and tap Booths",
              "to send tickets. Collect there and serve by tray.",
            ],
            [
              "Dishes",
              "Settle up",
              "Take one payment per party. Tap again to clear",
              "and bring dishes to the sink.",
            ],
            topics[1][1][2],
          ],
        ],
        ...topics.slice(2),
      ]
    : pizzeria
      ? [
          [
            "Little Italy",
            [
              [
                "Margherita",
                "Load a free oven",
                "Take an order, then tap a free oven to start",
                "the next pizza. Tap Remake after a burn.",
              ],
              [
                "Clock",
                "Listen for the bell",
                "Tap again to collect, then serve a matching table.",
                "From shift 2, collect pizzas within " +
                  burnSeconds +
                  " seconds.",
              ],
              [
                "Pasta",
                "Use the kitchen",
                "Take pasta, salad and cake tickets to Kitchen.",
                "Tap again to pick up. These dishes never burn.",
              ],
            ],
          ],
          [
            "Tray & route",
            [
              [
                "Ticket",
                "Split your tickets",
                "Each stop takes only its own tickets. Queue",
                "both stops to cook pizza and pasta together.",
              ],
              topics[1][1][1],
              topics[1][1][2],
            ],
          ],
          topics[2],
          [
            "Upgrades",
            [
              ...topics[3][1].slice(0, 2),
              [
                "Clock",
                "Two pizzas at once",
                "Buy a second oven to bake in parallel.",
                "Oven speed tiers cut baking time by 15% each.",
              ],
            ],
          ],
          ...topics.slice(4),
        ]
      : takeaway
        ? [
            truckTopic,
            truckTray,
            topics[2],
            [
              "Upgrades",
              [
                ...topics[3][1].slice(0, 2),
                [
                  "Clock",
                  "Faster service",
                  "Upgrade prep stations for shorter timers.",
                  "The card reader speeds up payments.",
                ],
              ],
            ],
            topics[4],
            ...topics.slice(6),
          ]
        : breakfast
          ? topics.map((topic) =>
              topic[0] === "Table service" ? breakfastTopic : topic,
            )
          : topics;
  r(0, 0, 480, 270, "#241727c9");
  panel(15, 7, 450, 256, cream, "#c98e62");
  panel(21, 13, 438, 34, pine, "#14383a");
  text("How to play", 32, 30, 21, cream, "left");
  text("Maple & Mug   /   Field guide", 446, 30, 13, gold, "right");
  pages.forEach(([title], i) =>
    button(24, 52 + i * 25, 103, title, () => choose(i), i === page),
  );
  pages[page][1].forEach(([icon, title, line1, line2], i) => {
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
