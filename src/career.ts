export const menu = [
  "Burger",
  "Pizza",
  "Salad",
  "Cake",
  "Soup",
  "Rolls",
  "Shrimp",
  "Fish",
  "Steak",
  "Pasta",
  "Risotto",
  "Tart",
  "Mousse",
  "Sundae",
] as const;
export type Dish = (typeof menu)[number];

// Simulation seconds per second of play. Keep one stable speed per shift.
export const shiftPace = (level: number) => (60 + 4 * level) / 100;
export type Shift = {
  name: string;
  tables: number;
  goal: number;
  interval: number;
  sizes: number[];
  courses?: number;
  pace?: number;
  patience?: number;
};

export const shifts: Shift[] = [
  { name: "Opening Day", tables: 1, goal: 215, interval: 14, sizes: [2, 1, 2] },
  {
    name: "Early Birds",
    tables: 2,
    goal: 365,
    interval: 8,
    sizes: [2, 1, 2, 2],
  },
  {
    name: "Family Brunch",
    tables: 2,
    goal: 530,
    interval: 7.5,
    sizes: [2, 4, 1, 3, 2],
  },
  {
    name: "Market Day",
    tables: 3,
    goal: 550,
    interval: 7,
    sizes: [2, 4, 1, 3, 2, 2],
  },
  {
    name: "Coffee Break",
    tables: 3,
    goal: 680,
    interval: 6.8,
    sizes: [2, 4, 1, 3, 2, 2, 4],
  },
  {
    name: "Lunch Rush",
    tables: 3,
    goal: 800,
    interval: 6.9,
    sizes: [2, 4, 1, 3, 2, 2, 4, 1],
  },
  {
    name: "Full House",
    tables: 4,
    goal: 1000,
    interval: 6.6,
    sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2],
  },
  {
    name: "Tea Time",
    tables: 4,
    goal: 1250,
    interval: 6.3,
    sizes: [3, 2, 1, 4, 2, 3, 2, 1, 4, 2, 1, 3],
  },
];

export const wage = 35;
const starters: Dish[] = ["Salad", "Soup", "Rolls", "Shrimp"];
const mains: Dish[] = ["Fish", "Steak", "Pasta", "Risotto"];
const desserts: Dish[] = ["Cake", "Tart", "Mousse", "Sundae"];
export const venues: {
  name: string;
  price: number;
  wage: number;
  shifts: Shift[];
  counter?: boolean;
  // Indexed by number of courses minus one, then course number minus one.
  menus: Dish[][][];
}[] = [
  {
    name: "Penny's",
    price: 0,
    counter: true,
    menus: [[["Burger", "Salad"]]],
    wage,
    shifts: [
      {
        name: "First Orders",
        tables: 1,
        goal: 170,
        interval: 13,
        sizes: [1, 1, 1],
        pace: 0.65,
        patience: 1.2,
      },
      {
        name: "Morning Regulars",
        tables: 2,
        goal: 270,
        interval: 9,
        sizes: [1, 1, 1, 1],
        pace: 0.7,
        patience: 1.6,
      },
      {
        name: "Lunch Line",
        tables: 2,
        goal: 360,
        interval: 8,
        sizes: [1, 1, 1, 1, 1],
        pace: 0.75,
        patience: 2,
      },
      {
        name: "Last Call",
        tables: 2,
        goal: 455,
        interval: 7,
        sizes: [1, 1, 1, 1, 1, 1],
        pace: 0.8,
        patience: 2.4,
      },
    ],
  },
  {
    name: "Maple & Mug",
    price: 110,
    wage,
    shifts,
    menus: [[["Burger", "Pizza", "Salad", "Cake"]]],
  },
  {
    name: "Harbor Grill",
    price: 210,
    menus: [[["Fish", "Shrimp", "Pasta", "Salad"]], [starters, mains]],
    wage: 60,
    shifts: [
      {
        name: "Dockside",
        tables: 2,
        goal: 540,
        interval: 8,
        sizes: [2, 3, 2, 4, 1],
        pace: 0.8,
        patience: 3.4,
      },
      {
        name: "Ferry Lunch",
        tables: 2,
        goal: 650,
        interval: 7.6,
        sizes: [2, 4, 1, 2, 3, 2],
        pace: 0.82,
        patience: 3.6,
      },
      {
        name: "High Tide",
        tables: 3,
        goal: 800,
        interval: 7,
        sizes: [3, 2, 1, 4, 2, 2, 3],
        pace: 0.84,
        patience: 3.8,
      },
      {
        name: "Two Courses",
        tables: 3,
        goal: 830,
        interval: 10,
        sizes: [2, 4, 1, 3, 2, 2],
        pace: 0.82,
        patience: 3.4,
        courses: 2,
      },
      {
        name: "Sunset Grill",
        tables: 4,
        goal: 990,
        interval: 9.5,
        sizes: [3, 2, 4, 1, 2, 3, 2],
        pace: 0.86,
        patience: 3.6,
        courses: 2,
      },
      {
        name: "Fleet Night",
        tables: 4,
        goal: 1160,
        interval: 9,
        sizes: [2, 4, 2, 3, 2, 4, 1, 3],
        pace: 0.9,
        patience: 3.8,
        courses: 2,
      },
    ],
  },
  {
    name: "Moonrise",
    menus: [[mains], [mains, desserts], [starters, mains, desserts]],
    price: 300,
    wage: 75,
    shifts: [
      {
        name: "Twilight",
        tables: 2,
        goal: 670,
        interval: 12,
        sizes: [2, 3, 2, 4, 1],
        pace: 0.84,
        patience: 3.4,
        courses: 2,
      },
      {
        name: "Reservations",
        tables: 2,
        goal: 805,
        interval: 11.5,
        sizes: [3, 2, 2, 4, 2, 3],
        pace: 0.86,
        patience: 3.6,
        courses: 2,
      },
      {
        name: "Candlelight",
        tables: 3,
        goal: 965,
        interval: 10,
        sizes: [4, 2, 2, 3, 2, 3, 2],
        pace: 0.88,
        patience: 3.8,
        courses: 2,
      },
      {
        name: "Tasting Menu",
        tables: 3,
        goal: 955,
        interval: 14,
        sizes: [3, 2, 4, 1, 2, 3],
        pace: 0.86,
        patience: 3.4,
        courses: 3,
      },
      {
        name: "Chef's Table",
        tables: 4,
        goal: 1130,
        interval: 13,
        sizes: [2, 4, 3, 2, 1, 4, 2],
        pace: 0.9,
        patience: 3.6,
        courses: 3,
      },
      {
        name: "Gala Dinner",
        tables: 4,
        goal: 1310,
        interval: 12,
        sizes: [4, 2, 3, 2, 4, 2, 1, 3],
        pace: 0.94,
        patience: 3.8,
        courses: 3,
      },
    ],
  },
];

export const spots = [
  [103, 133],
  [103, 181],
  [103, 232],
  [429, 232],
  [460, 232],
] as const;
export const styles = ["Fern", "Tulips", "Lamp", "Aquarium"] as const;
export type Accent = (typeof styles)[number];
export const prices = { Fern: 5, Tulips: 8, Lamp: 10, Aquarium: 15, Bar: 30 };
function newVenue(venue: number) {
  return {
    completed: 0,
    scores: venues[venue].shifts.map(() => 0),
    tables: venues[venue].shifts[0].tables,
    reader: false,
    coffee: false,
    decor: false,
    stove: false,
    bar: false,
    floor: false,
    roof: false,
    windows: false,
    rugs: false,
    layout: spots.map((): Accent | null => null),
  };
}
type Progress = ReturnType<typeof newVenue>;
export type Equipment = Omit<Progress, "scores" | "completed"> & {
  venue: number;
};
export function newCareer(venue = 1) {
  return {
    ...newVenue(venue),
    venue,
    coins: 0,
    tourBest: 0,
    // Keep active progress flat for gameplay. Only inactive venues need a snapshot.
    others: venues.map((_, i): Progress | null =>
      i < venue ? newVenue(i) : null,
    ),
  };
}
export type Career = ReturnType<typeof newCareer>;
export function venueProgress(c: Career, index: number): Progress | undefined {
  return c.venue === index ? c : (c.others[index] ?? undefined);
}
export function visitVenue(c: Career, index: number) {
  if (index === c.venue) return true;
  const target = c.others[index];
  if (!target) return false;
  const { venue, coins, tourBest, others, ...progress } = c;
  others[venue] = progress;
  others[index] = null;
  Object.assign(c, target, { venue: index });
  return true;
}
export function canBuyVenue(c: Career, index: number) {
  if (!venues[index] || index < 1 || venueProgress(c, index)) return false;
  return (
    venueProgress(c, index - 1)?.completed ===
      venues[index - 1].shifts.length && c.coins >= venues[index].price
  );
}
export function buyVenue(c: Career, index: number) {
  if (!canBuyVenue(c, index)) return false;
  c.coins -= venues[index].price;
  c.others[index] = newVenue(index);
  return visitVenue(c, index);
}
export function stars(score: number, goal: number) {
  if (score >= Math.ceil(goal * 1.25)) return 3;
  if (score * 10 >= goal * 11) return 2;
  return score >= goal ? 1 : 0;
}
export const nextLevel = (career: Career) =>
  Math.min(career.completed, venues[career.venue].shifts.length - 1);
export function canStartShift(c: Career, level: number) {
  const shift = venues[c.venue].shifts[level];
  if (!shift) return false;
  // Completed shifts stay available even if an old save has fewer tables.
  return (
    level < c.completed || (level === c.completed && c.tables >= shift.tables)
  );
}
export const coffeeRefillSeconds = 30;
export const earnings = (tips: number, venue = 1) =>
  venues[venue].wage + Math.floor(tips / 10);
export function completeShift(
  c: Career,
  level: number,
  tips: number,
  score = 0,
) {
  const earned = earnings(tips, c.venue);
  c.scores[level] = Math.max(
    c.scores[level],
    venues[c.venue].shifts[level].goal,
    score,
  );
  c.coins += earned;
  c.completed = Math.max(c.completed, level + 1);
  return earned;
}
export const patienceRates = [1.2, 2.8, 3.1, 3.4, 3.6, 4, 4.2, 4.4];

const equipment = [
  {
    id: "reader",
    name: "Card reader",
    description: "Cut payment time from 1s to 0.5s",
    after: 3,
    cost: 65,
  },
  {
    id: "coffee",
    name: "Coffee machine",
    description: "Free coffee • " + coffeeRefillSeconds + "s refill",
    after: 4,
    cost: 60,
  },
  {
    id: "decor",
    name: "Café makeover",
    description: "Fresh paint and +5 tips per party",
    after: 5,
    cost: 90,
  },
  {
    id: "stove",
    name: "New stove",
    description: "Cook meals 20% faster",
    after: 6,
    cost: 120,
  },
] as const;
export const repairs = [
  {
    id: "roof",
    name: "Patch the roof",
    description: "Stop the leak and clear the puddle",
    cost: 55,
  },
  {
    id: "windows",
    name: "Replace windows",
    description: "Remove boards and let the sun in",
    cost: 75,
  },
  {
    id: "floor",
    name: "Lay oak flooring",
    description: "Replace the broken planks",
    cost: 100,
  },
  {
    id: "rugs",
    name: "Woven rugs",
    description: "Add a rug beneath each table",
    cost: 45,
  },
] as const;
// Each project uses the same repair flag as its corresponding room artwork.
const projects = [
  [
    {
      id: "roof",
      name: "Seal the roof",
      description: "Keep rain off the counter",
      cost: 15,
    },
    {
      id: "windows",
      name: "Diner glass",
      description: "Reopen the street windows",
      cost: 20,
    },
    {
      id: "floor",
      name: "Checker tiles",
      description: "Lay a checkered floor",
      cost: 25,
    },
    {
      id: "rugs",
      name: "Cherry mats",
      description: "Bright mats at the counter",
      cost: 15,
    },
  ],
  repairs,
  [
    {
      id: "roof",
      name: "Seal the canopy",
      description: "Keep the harbor spray out",
      cost: 60,
    },
    {
      id: "windows",
      name: "Bay windows",
      description: "Open up the waterfront view",
      cost: 80,
    },
    {
      id: "floor",
      name: "Teak deck",
      description: "Refinish the worn deck",
      cost: 110,
    },
    {
      id: "rugs",
      name: "Nautical mats",
      description: "Fit mats beneath the tables",
      cost: 50,
    },
  ],
  [
    {
      id: "roof",
      name: "Seal the roof",
      description: "Keep the dining room dry",
      cost: 75,
    },
    {
      id: "windows",
      name: "Skyline glass",
      description: "Reveal the city lights",
      cost: 95,
    },
    {
      id: "floor",
      name: "Marble floor",
      description: "Polish the dining room floor",
      cost: 130,
    },
    {
      id: "rugs",
      name: "Velvet rugs",
      description: "Dress each table in velvet",
      cost: 70,
    },
  ],
] as const;
const decorNames = [
  "Neon trim",
  "Café makeover",
  "Harbor lights",
  "Chandeliers",
];

export function furnish(
  c: Career,
  choice: Accent | "Bar" | number,
  slot?: number,
) {
  if (choice === "Bar") {
    if (venues[c.venue].counter || c.bar || c.coins < prices.Bar) return false;
    c.bar = true;
    c.coins -= prices.Bar;
    return true;
  }
  if (slot !== undefined && !spots[slot]) return false;
  if (typeof choice === "number") {
    const piece = c.layout[choice];
    if (!piece) return false;
    if (slot === undefined) {
      c.coins += prices[piece];
      c.layout[choice] = null;
    } else {
      c.layout[choice] = c.layout[slot];
      c.layout[slot] = piece;
    }
  } else {
    if (slot === undefined || c.layout[slot] || c.coins < prices[choice])
      return false;
    c.coins -= prices[choice];
    c.layout[slot] = choice;
  }
  return true;
}
export function offers(c: Career) {
  const counter = venues[c.venue].counter;
  // Unlock the next table immediately before the first shift that needs it.
  const after = venues[c.venue].shifts.findIndex((s) => s.tables > c.tables);
  const expanded = after === -1;
  return [
    {
      id: "tables" as const,
      name: counter
        ? expanded
          ? "Both spots"
          : "Counter spot 2"
        : expanded
          ? "All four tables"
          : "Table " + (c.tables + 1),
      description: counter
        ? "Serve two walk-ins at once"
        : c.tables === 2
          ? "Two seats"
          : "Four seats",
      after: expanded ? 0 : after,
      cost: expanded ? 0 : c.tables === 1 ? 35 : 70,
      owned: expanded,
    },
    ...projects[c.venue].map((item) => ({
      ...item,
      owned: c[item.id],
      after: 1,
    })),
    ...equipment
      .filter((item) => !counter || item.id !== "coffee")
      .map((item) => ({
        ...item,
        name: item.id === "decor" ? decorNames[c.venue] : item.name,
        description:
          item.id === "decor" && c.venue !== 1
            ? "New lighting and +5 tips per party"
            : item.description,
        owned: c[item.id],
        after:
          c.venue === 1
            ? item.after
            : Math.min(item.after - 2, venues[c.venue].shifts.length - 1),
        cost: counter ? Math.ceil(item.cost / 2) : item.cost,
      })),
  ].map((item) => ({
    ...item,
    available: !item.owned && c.completed >= item.after && c.coins >= item.cost,
  }));
}
export function purchase(
  c: Career,
  id: ReturnType<typeof offers>[number]["id"],
) {
  const offer = offers(c).find((o) => o.id === id);
  if (!offer?.available) return false;
  c.coins -= offer.cost;
  if (id === "tables") c.tables++;
  else c[id] = true;
  return true;
}
