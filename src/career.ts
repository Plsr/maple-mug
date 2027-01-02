import type { Report } from "./reviews.ts";
export const truckDishes = ["Taco", "Salad", "Nachos"] as const;
export const menu = [
  "Burger",
  "Pizza",
  "Salad",
  "Cake",
  "Party cake",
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
  "Pancakes",
  "Eggs",
  "Toast",
  "Waffle",
  "Bacon",
  "Berries",
  "Taco",
  "Bowl",
  "Lime",
  "Nachos",
  "Wrap",
  "Margherita",
  "Mushroom",
  "Maki",
  "Nigiri",
  "Miso",
  "Salmon",
  "Temaki",
  "Uramaki",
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
  {
    name: "Book Club",
    tables: 4,
    goal: 1340,
    interval: 6.2,
    sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2, 2, 4, 1],
  },
  {
    name: "Garden Party",
    tables: 4,
    goal: 1440,
    interval: 6.1,
    sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2, 2, 4, 1, 3],
  },
];

function counterShift(
  name: string,
  tables: number,
  guests: number,
  goal: number,
  interval: number,
  pace: number,
  patience: number,
): Shift {
  return {
    name,
    tables,
    goal,
    interval,
    pace,
    patience,
    sizes: Array(guests).fill(1),
  };
}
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
  branchOf?: number;
  breakfast?: boolean;
  takeaway?: boolean;
  pizzeria?: boolean;
  sushi?: boolean;
  // Indexed by number of courses minus one, then course number minus one.
  menus: Dish[][][];
}[] = [
  {
    name: "Penny's",
    price: 0,
    counter: true,
    menus: [[["Burger", "Salad", "Cake", "Soup", "Pizza", "Sundae"]]],
    wage,
    shifts: [
      counterShift("First Orders", 1, 3, 200, 11, 0.68, 1.3),
      counterShift("Morning Regulars", 2, 4, 300, 7, 0.72, 1.9),
      counterShift("Lunch Line", 2, 6, 460, 5.8, 0.76, 2.4),
      counterShift("Third Stool", 3, 7, 525, 5, 0.8, 2.7),
      counterShift("Matinee", 3, 8, 610, 4.7, 0.84, 2.9),
      counterShift("After School", 4, 9, 685, 4.3, 0.86, 3.1),
      counterShift("Friday Night", 4, 10, 750, 4.1, 0.89, 3.2),
      counterShift("Game Day", 5, 12, 945, 4.2, 0.91, 3.3),
      counterShift("Weekend Rush", 5, 14, 1090, 4.1, 0.94, 3.4),
      counterShift("Six in a Row", 6, 18, 1390, 4, 0.96, 3.6),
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
      {
        name: "Beach Picnic",
        tables: 4,
        goal: 1280,
        interval: 10.4,
        sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3],
        courses: 2,
        pace: 0.91,
        patience: 3.8,
      },
      {
        name: "Regatta",
        tables: 4,
        goal: 1420,
        interval: 10.2,
        sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2],
        courses: 2,
        pace: 0.93,
        patience: 3.9,
      },
      {
        name: "Port of Call",
        tables: 4,
        goal: 1550,
        interval: 10,
        sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2, 2],
        courses: 2,
        pace: 0.95,
        patience: 4.0,
      },
      {
        name: "Harbor Lights",
        tables: 4,
        goal: 1680,
        interval: 9.8,
        sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2, 2, 4],
        courses: 2,
        pace: 0.97,
        patience: 4.1,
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
      {
        name: "Starlight",
        tables: 4,
        goal: 1460,
        interval: 15.5,
        sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3],
        courses: 3,
        pace: 0.91,
        patience: 3.8,
      },
      {
        name: "Midnight Menu",
        tables: 4,
        goal: 1600,
        interval: 15,
        sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2],
        courses: 3,
        pace: 0.93,
        patience: 3.9,
      },
      {
        name: "Opening Act",
        tables: 4,
        goal: 1760,
        interval: 14.8,
        sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2, 2],
        courses: 3,
        pace: 0.95,
        patience: 4.0,
      },
      {
        name: "City of Stars",
        tables: 4,
        goal: 1910,
        interval: 14.5,
        sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2, 2, 4],
        courses: 3,
        pace: 0.97,
        patience: 4.1,
      },
    ],
  },
  {
    name: "Sunny Side",
    price: 85,
    wage: 35,
    counter: true,
    branchOf: 0,
    breakfast: true,
    menus: [[["Pancakes", "Eggs", "Toast", "Waffle", "Bacon", "Berries"]]],
    shifts: [
      counterShift("Early Birds", 2, 4, 270, 9, 0.68, 1.3),
      counterShift("Bus Stop", 2, 5, 360, 7, 0.72, 1.7),
      counterShift("Toast & Jam", 3, 6, 440, 6.1, 0.76, 2.1),
      counterShift("First Express", 3, 7, 520, 5.6, 0.8, 2.3),
      counterShift("Waffle Iron", 4, 8, 600, 5.2, 0.82, 2.5),
      counterShift("Market Morning", 4, 9, 680, 4.9, 0.84, 2.6),
      counterShift("Crispy Bacon", 5, 10, 750, 4.7, 0.86, 2.8),
      counterShift("Double Decker", 5, 11, 830, 4.5, 0.89, 2.9),
      counterShift("Berry Brunch", 6, 13, 970, 4.3, 0.91, 3),
      counterShift("Morning Bus Rush", 6, 16, 1220, 4.1, 0.93, 3.2),
    ],
  },
  {
    name: "Taco Truck",
    price: 95,
    wage: 35,
    counter: true,
    branchOf: 0,
    takeaway: true,
    menus: [[[...truckDishes]]],
    shifts: [
      counterShift("Curbside", 2, 5, 360, 8, 0.7, 1.5),
      counterShift("Salad Days", 2, 6, 450, 6.6, 0.74, 1.8),
      counterShift("Day Crew", 3, 7, 540, 5.7, 0.78, 2.1),
      counterShift("Extra Salsa", 3, 8, 640, 5.2, 0.8, 2.3),
      counterShift("Toolbox Lunch", 3, 9, 735, 4.9, 0.82, 2.5),
      counterShift("Double Crunch", 4, 10, 840, 4.6, 0.84, 2.6),
      counterShift("Shift Change", 4, 11, 945, 4.3, 0.86, 2.7),
      counterShift("Overpass", 4, 12, 1050, 4, 0.88, 2.9),
      counterShift("Block Party", 5, 14, 1240, 3.8, 0.9, 3),
      counterShift("Lunch Break", 5, 16, 1440, 3.6, 0.92, 3.2),
    ],
  },
  {
    name: "Little Italy",
    price: 160,
    wage: 50,
    branchOf: 1,
    pizzeria: true,
    menus: [[["Margherita", "Mushroom", "Salad", "Pasta"]]],
    shifts: [
      {
        name: "First Slice",
        tables: 2,
        goal: 430,
        interval: 10,
        sizes: [2, 3, 1, 2],
        pace: 0.72,
        patience: 2.2,
      },
      {
        name: "Pasta Night",
        tables: 2,
        goal: 580,
        interval: 8,
        sizes: [2, 4, 1, 2, 2],
        pace: 0.75,
        patience: 2.5,
      },
      {
        name: "Family Lunch",
        tables: 3,
        goal: 670,
        interval: 7.6,
        sizes: [2, 4, 2, 2, 1, 3],
        pace: 0.78,
        patience: 2.8,
      },
      {
        name: "Birthday Pie",
        tables: 3,
        goal: 800,
        interval: 7.8,
        sizes: [2, 3, 1, 2, 2, 4, 2],
        pace: 0.8,
        patience: 2.9,
      },
      {
        name: "Piazza Market",
        tables: 3,
        goal: 870,
        interval: 7.2,
        sizes: [2, 1, 4, 2, 2, 1, 3, 2],
        pace: 0.82,
        patience: 3,
      },
      {
        name: "Dinner Bell",
        tables: 4,
        goal: 990,
        interval: 7,
        sizes: [2, 1, 4, 2, 2, 3, 4, 2, 2],
        pace: 0.84,
        patience: 3.2,
      },
      {
        name: "Seven Candles",
        tables: 4,
        goal: 1080,
        interval: 7.1,
        sizes: [2, 1, 3, 4, 2, 2, 3, 2, 2, 1],
        pace: 0.86,
        patience: 3.3,
      },
      {
        name: "Street Music",
        tables: 4,
        goal: 1160,
        interval: 6.7,
        sizes: [2, 1, 4, 2, 2, 3, 4, 2, 1, 2, 2],
        pace: 0.88,
        patience: 3.4,
      },
      {
        name: "Festival Eve",
        tables: 4,
        goal: 1300,
        interval: 6.6,
        sizes: [2, 2, 1, 3, 2, 4, 3, 2, 2, 2, 1, 4],
        pace: 0.91,
        patience: 3.5,
      },
      {
        name: "La Festa",
        tables: 4,
        goal: 1420,
        interval: 6.8,
        sizes: [2, 1, 4, 2, 2, 3, 4, 2, 3, 2, 1, 4, 2],
        pace: 0.94,
        patience: 3.4,
      },
    ],
  },
  {
    name: "Sakura Sushi",
    price: 180,
    wage: 50,
    branchOf: 1,
    counter: true,
    sushi: true,
    menus: [[["Maki", "Nigiri", "Miso", "Salmon", "Temaki", "Uramaki"]]],
    shifts: [
      {
        name: "First Loop",
        tables: 2,
        goal: 290,
        interval: 9,
        sizes: [1, 1, 1, 1],
        pace: 0.68,
        patience: 1.4,
      },
      {
        name: "Maki Morning",
        tables: 2,
        goal: 360,
        interval: 7.8,
        sizes: [1, 1, 1, 1, 1],
        pace: 0.72,
        patience: 1.8,
      },
      {
        name: "Salmon Run",
        tables: 3,
        goal: 450,
        interval: 6.5,
        sizes: [1, 1, 1, 1, 1, 1],
        pace: 0.76,
        patience: 2.1,
      },
      {
        name: "Rainy Lunch",
        tables: 3,
        goal: 540,
        interval: 7.2,
        sizes: [1, 1, 1, 1, 1, 1, 1],
        pace: 0.8,
        patience: 2.35,
      },
      {
        name: "Full Circle",
        tables: 4,
        goal: 620,
        interval: 7,
        sizes: [1, 1, 1, 1, 1, 1, 1, 1],
        pace: 0.83,
        patience: 2.4,
      },
      {
        name: "Table for Two",
        tables: 5,
        goal: 710,
        interval: 9.3,
        sizes: [1, 2, 1, 1, 1, 2, 1, 1],
        pace: 0.85,
        patience: 2.05,
      },
      {
        name: "After Work",
        tables: 5,
        goal: 790,
        interval: 9,
        sizes: [1, 1, 2, 1, 1, 1, 2, 1, 1],
        pace: 0.87,
        patience: 2.15,
      },
      {
        name: "Double Date",
        tables: 6,
        goal: 920,
        interval: 9.1,
        sizes: [1, 2, 1, 1, 2, 1, 1, 2, 1, 1],
        pace: 0.89,
        patience: 1.95,
      },
      {
        name: "Paper Lanterns",
        tables: 6,
        goal: 1000,
        interval: 9,
        sizes: [1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 2],
        pace: 0.91,
        patience: 1.8,
      },
      {
        name: "Blossom Festival",
        tables: 6,
        goal: 1180,
        interval: 9,
        sizes: [1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1],
        pace: 0.93,
        patience: 2,
      },
    ],
  },
];

// Save slots are append-only. The original route and tour have fixed stops.
export const mainRoute = venues.filter((v) => v.branchOf === undefined);
export const tacoTruck = venues.findIndex((v) => v.takeaway);
export const sunnySide = venues.findIndex((v) => v.breakfast);
export const sakuraSushi = venues.findIndex((v) => v.sushi);
export const littleItaly = venues.findIndex((v) => v.pizzeria);
export const prerequisite = (index: number) =>
  venues[index].branchOf ?? index - 1;

// Display the town in buy-in order without changing the venue IDs in saves.
export const townOrder = venues
  .map((_, i) => i)
  .sort((a, b) => venues[a].price - venues[b].price);
export function availableVenues(c: Career) {
  return townOrder.filter(
    (i) =>
      i > 0 &&
      !venueProgress(c, i) &&
      venueProgress(c, prerequisite(i))?.completed ===
        venues[prerequisite(i)].shifts.length,
  );
}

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
    loyalty: 0,
    journal: [] as Report[],
    scores: venues[venue].shifts.map(() => 0),
    tables: venues[venue].shifts[0].tables,
    reader: 0,
    washer: 0,
    coffee: venues[venue].breakfast ? 1 : 0,
    decor: false,
    stove: 0,
    secondOven: false,
    bar: false,
    finishes: [] as RepairId[],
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
  shoes: number;
  tray: number;
};
export function newCareer(venue = 1) {
  return {
    ...newVenue(venue),
    shoes: 0,
    tray: 0,
    venue,
    coins: 0,
    tourBest: 0,
    // Keep active progress flat for gameplay. Only inactive venues need a snapshot.
    others: venues.map((_, i): Progress | null =>
      i < venue && i <= prerequisite(venue) ? newVenue(i) : null,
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
  const { venue, coins, tourBest, others, shoes, tray, ...progress } = c;
  others[venue] = progress;
  others[index] = null;
  Object.assign(c, target, { venue: index });
  return true;
}
export function canBuyVenue(c: Career, index: number) {
  return availableVenues(c).includes(index) && c.coins >= venues[index].price;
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
export const repairBonus = 6;
export const finishBonus = 2;
export const restorationIncome = (c: Career) =>
  repairCount(c) * repairBonus + c.finishes.length * finishBonus;
export const repairCount = (c: Career) => repairs.filter((r) => c[r.id]).length;
export function requiredRepairs(level: number) {
  return [4, 6, 8, 9].filter((threshold) => level >= threshold).length;
}
export function canStartShift(c: Career, level: number) {
  const shift = venues[c.venue].shifts[level];
  if (!shift) return false;
  // Completed shifts stay available even if an old save has fewer tables.
  return (
    level < c.completed ||
    (level === c.completed &&
      c.tables >= shift.tables &&
      repairCount(c) >= requiredRepairs(level))
  );
}

export const earnings = (tips: number, venue = 1) =>
  venues[venue].wage + Math.floor(tips / 10);
export function completeShift(
  c: Career,
  level: number,
  tips: number,
  score = 0,
  ingredients = 0,
) {
  const earned =
    earnings(tips, c.venue) +
    restorationIncome(c) +
    (c.venue === sakuraSushi ? ingredients : 0);
  c.scores[level] = Math.max(
    c.scores[level],
    venues[c.venue].shifts[level].goal,
    score,
  );
  c.coins += earned;
  c.completed = Math.max(c.completed, level + 1);
  return earned;
}
export const patienceRates = [1.2, 2.8, 3.1, 3.4, 3.6, 4, 4.2, 4.4, 4.5, 4.6];

export const gear = [
  {
    id: "shoes",
    name: "Shoes",
    prices: [75, 155, 285],
    effects: ["Walk 10% faster", "Walk 20% faster", "Walk 30% faster"],
  },
  {
    id: "tray",
    name: "Tray",
    prices: [85, 175, 310],
    effects: ["Carry 3 items", "Carry 4 items", "Carry 5 items"],
  },
  {
    id: "reader",
    name: "Card reader",
    prices: [30, 35, 110],
    effects: ["Pay in 0.75s", "Pay in 0.5s", "Pay in 0.25s"],
  },
  {
    id: "stove",
    name: "Stove",
    prices: [85, 145, 260],
    effects: [
      "20% shorter cook time",
      "Cook 2 dishes at once",
      "Cook 3 dishes at once",
    ],
  },
  {
    id: "washer",
    name: "Dishwasher",
    prices: [55, 125, 275],
    effects: [
      "Clear 40% faster",
      "Wash without a sink trip",
      "Collect and wash automatically",
    ],
  },
  {
    id: "coffee",
    name: "Coffee machine",
    prices: [60, 95, 160],
    effects: [
      "One cup every 20s",
      "Brew faster • 20s to 15s",
      "Carry 2 cups • 15s each",
    ],
  },
] as const;
export type GearId = (typeof gear)[number]["id"];
export function gearOffers(c: Career) {
  const counter = venues[c.venue].counter;
  return gear
    .filter((item) =>
      c.venue === tacoTruck
        ? !["coffee", "washer"].includes(item.id)
        : !counter || venues[c.venue].breakfast || item.id !== "coffee",
    )
    .map((item) => {
      const level = c[item.id],
        portable = item.id === "shoes" || item.id === "tray";
      const cost = Math.ceil(
        (item.prices[level] ?? 0) * (counter && !portable ? 0.5 : 1),
      );
      const timedStation =
        item.id === "stove" &&
        (c.venue === tacoTruck || c.venue === littleItaly);
      const task = c.venue === tacoTruck ? "prep" : "bake time";
      return {
        ...item,
        name: timedStation
          ? c.venue === tacoTruck
            ? "Prep stations"
            : "Pizza ovens"
          : item.name,
        effects: timedStation
          ? [15, 30, 45].map((percent) => percent + "% shorter " + task)
          : item.effects,
        level,
        portable,
        cost,
        available: level < 3 && c.coins >= cost,
      };
    });
}
export function upgrade(c: Career, id: GearId) {
  const offer = gearOffers(c).find((o) => o.id === id);
  if (!offer?.available) return false;
  c.coins -= offer.cost;
  c[id]++;
  return true;
}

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
    cost: 95,
  },
  {
    id: "floor",
    name: "Lay oak flooring",
    description: "Replace the broken planks",
    cost: 150,
  },
  {
    id: "rugs",
    name: "Woven rugs",
    description: "Add a rug beneath each table",
    cost: 50,
  },
] as const;
// Each project uses the same repair flag as its corresponding room artwork.
const projects = [
  [
    {
      id: "roof",
      name: "Seal the roof",
      description: "Keep rain off the counter",
      cost: 50,
    },
    {
      id: "windows",
      name: "Diner glass",
      description: "Reopen the street windows",
      cost: 75,
    },
    {
      id: "floor",
      name: "Checker tiles",
      description: "Lay a checkered floor",
      cost: 100,
    },
    {
      id: "rugs",
      name: "Cherry mats",
      description: "Bright mats at the counter",
      cost: 35,
    },
  ],
  repairs,
  [
    {
      id: "roof",
      name: "Seal the canopy",
      description: "Keep the harbor spray out",
      cost: 90,
    },
    {
      id: "windows",
      name: "Bay windows",
      description: "Open up the waterfront view",
      cost: 125,
    },
    {
      id: "floor",
      name: "Teak deck",
      description: "Refinish the worn deck",
      cost: 170,
    },
    {
      id: "rugs",
      name: "Nautical mats",
      description: "Fit mats beneath the tables",
      cost: 75,
    },
  ],
  [
    {
      id: "roof",
      name: "Seal the roof",
      description: "Keep the dining room dry",
      cost: 150,
    },
    {
      id: "windows",
      name: "Skyline glass",
      description: "Reveal the city lights",
      cost: 200,
    },
    {
      id: "floor",
      name: "Marble floor",
      description: "Polish the dining room floor",
      cost: 230,
    },
    {
      id: "rugs",
      name: "Velvet rugs",
      description: "Dress each table in velvet",
      cost: 120,
    },
  ],
  [
    {
      id: "roof",
      name: "Griddle hood",
      description: "Replace the rusty extractor",
      cost: 50,
    },
    {
      id: "windows",
      name: "Striped awnings",
      description: "Clear the mist and hang canvas",
      cost: 75,
    },
    {
      id: "floor",
      name: "Butter tiles",
      description: "Replace the cracked floor",
      cost: 105,
    },
    {
      id: "rugs",
      name: "Counter mat",
      description: "Fit a soft breakfast runner",
      cost: 45,
    },
  ],
  [
    {
      id: "roof",
      name: "Lift the hatch",
      description: "Straighten the bent canopy",
      cost: 50,
    },
    {
      id: "windows",
      name: "Repaint menu",
      description: "Replace the peeling sign",
      cost: 75,
    },
    {
      id: "floor",
      name: "Resurface curb",
      description: "Patch the cracked pavement",
      cost: 100,
    },
    {
      id: "rugs",
      name: "Line the shelf",
      description: "Fit a non-slip pickup strip",
      cost: 45,
    },
  ],
  [
    {
      id: "roof",
      name: "Restore lamps",
      description: "Clean soot from the lamps",
      cost: 75,
    },
    {
      id: "windows",
      name: "Repair shutters",
      description: "Reopen the street windows",
      cost: 105,
    },
    {
      id: "floor",
      name: "Patch mosaic",
      description: "Replace the cracked tiles",
      cost: 150,
    },
    {
      id: "rugs",
      name: "Herb mats",
      description: "Lay mats beneath the tables",
      cost: 65,
    },
  ],
  [
    {
      id: "roof",
      name: "Mend eaves",
      description: "Seal the leaking roof",
      cost: 75,
    },
    {
      id: "windows",
      name: "Rain glass",
      description: "Replace the boarded windows",
      cost: 105,
    },
    {
      id: "floor",
      name: "Cedar boards",
      description: "Replace splintered planks",
      cost: 150,
    },
    {
      id: "rugs",
      name: "Mend belt",
      description: "Restore the worn conveyor",
      cost: 65,
    },
  ],
] as const;
const makeovers = [
  { name: "Neon trim", cost: 95 },
  { name: "Café makeover", cost: 140 },
  { name: "Harbor lights", cost: 175 },
  { name: "Chandeliers", cost: 210 },
  { name: "Sunrise lights", cost: 95 },
  { name: "String lights", cost: 95 },
  { name: "Basil garden", cost: 155 },
  { name: "Lantern glow", cost: 155 },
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
      name:
        c.venue === sakuraSushi && c.tables >= 4
          ? expanded
            ? "All seats installed"
            : "Add booth " + (c.tables - 3)
          : counter
            ? expanded
              ? "Full counter"
              : "Add stool " + (c.tables + 1)
            : expanded
              ? "All four tables"
              : "Table " + (c.tables + 1),
      description:
        c.venue === sakuraSushi && c.tables >= 4
          ? expanded
            ? "Four stools and two booths"
            : "Seat a pair for tray service"
          : c.venue === tacoTruck
            ? expanded
              ? "Five dine-in seats"
              : "Seat one more diner"
            : counter
              ? expanded
                ? "Six stools installed"
                : "Extend the counter to " + (c.tables + 1) + " seats"
              : c.tables === 2
                ? "Two seats"
                : "Four seats",
      after: expanded ? 0 : after,
      cost: expanded
        ? 0
        : counter
          ? 30 + c.tables * 5
          : c.tables === 1
            ? 35
            : 70,
      owned: expanded,
    },
    ...(c.venue === littleItaly
      ? [
          {
            id: "secondOven" as const,
            name: "Second oven",
            description: "Bake two pizzas at once",
            cost: 100,
            after: 0,
            owned: c.secondOven,
          },
        ]
      : []),
    ...projects[c.venue].map((item) => ({
      ...item,
      owned: c[item.id],
      after: 0,
    })),
    {
      id: "decor" as const,
      ...makeovers[c.venue],
      after: 0,
      owned: c.decor,
      description:
        c.venue === 1
          ? "Fresh paint and +5 tips per party"
          : c.venue === littleItaly
            ? "Fresh basil and +5 tips per party"
            : "New lighting and +5 tips per party",
    },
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

export type RepairId = (typeof repairs)[number]["id"];
const venueFinishes = [
  {
    roof: {
      name: "Marquee bulbs",
      cost: 40,
      description: "Sealed roof • String warm lights",
    },
    windows: {
      name: "Striped awnings",
      cost: 45,
      description: "New glass • Shade the windows",
    },
    floor: {
      name: "Jade inlay",
      cost: 65,
      description: "Tiles laid • Add brass diamonds",
    },
    rugs: {
      name: "Sunburst runner",
      cost: 30,
      description: "Mats fitted • Weave a gold border",
    },
  },
  {
    roof: {
      name: "Garden garlands",
      cost: 50,
      description: "Hang vines and warm fairy lights",
    },
    windows: {
      name: "Flower boxes",
      cost: 60,
      description: "Plant flowers along the sills",
    },
    floor: {
      name: "Honey parquet",
      cost: 90,
      description: "Set oak in a basket weave",
    },
    rugs: {
      name: "Fern borders",
      cost: 40,
      description: "Weave leaves into mossy rugs",
    },
  },
  {
    roof: {
      name: "Signal flags",
      cost: 65,
      description: "String pennants over the pass",
    },
    windows: {
      name: "Brass portholes",
      cost: 85,
      description: "Frame the sea in riveted brass",
    },
    floor: {
      name: "Yacht decking",
      cost: 110,
      description: "Fit teak with ivory seams",
    },
    rugs: {
      name: "Tide runners",
      cost: 55,
      description: "Add crests of white surf",
    },
  },
  {
    roof: {
      name: "Crystal drops",
      cost: 95,
      description: "Hang prisms on gold chains",
    },
    windows: {
      name: "Gilded arches",
      cost: 120,
      description: "Frame the city in gold",
    },
    floor: {
      name: "Midnight mosaic",
      cost: 150,
      description: "Set stars in midnight stone",
    },
    rugs: {
      name: "Celestial rugs",
      cost: 80,
      description: "Stitch gold stars on plum velvet",
    },
  },
  {
    roof: {
      name: "Brass trim",
      description: "Polish the hood and add brass",
      cost: 40,
    },
    windows: {
      name: "Scalloped valance",
      description: "Finish the awnings with fringe",
      cost: 45,
    },
    floor: {
      name: "Honey diamonds",
      description: "Inlay the butter tiles",
      cost: 65,
    },
    rugs: {
      name: "Sunrise runner",
      description: "Weave a sunrise pattern",
      cost: 35,
    },
  },
  {
    roof: {
      name: "Sunset stripes",
      description: "Stripe the canopy",
      cost: 45,
    },
    windows: {
      name: "Neon menu",
      description: "Frame the menu in neon",
      cost: 55,
    },
    floor: {
      name: "Freeway mural",
      description: "Paint the curb in sunset colors",
      cost: 70,
    },
    rugs: {
      name: "Chrome ledge",
      description: "Polish the pickup shelf",
      cost: 40,
    },
  },
  {
    roof: {
      name: "Brass pendants",
      description: "Fit polished brass shades",
      cost: 60,
    },
    windows: {
      name: "Striped awnings",
      description: "Shade the street windows",
      cost: 75,
    },
    floor: {
      name: "Terrazzo stars",
      description: "Set stars in the mosaic",
      cost: 100,
    },
    rugs: {
      name: "Olive borders",
      description: "Weave an olive leaf trim",
      cost: 45,
    },
  },
  {
    roof: {
      name: "Silk lanterns",
      description: "Hang lanterns from the eaves",
      cost: 60,
    },
    windows: {
      name: "Blossom screens",
      description: "Frame the view with blossoms",
      cost: 75,
    },
    floor: {
      name: "Black lacquer",
      description: "Polish the cedar to a shine",
      cost: 100,
    },
    rugs: {
      name: "Porcelain plates",
      description: "Replace chipped ceramics",
      cost: 45,
    },
  },
] as const;

// Keep structural repairs separate from optional finishes. Only the former
// count toward the next shift and the restoration award.
export function roomProjects(c: Career) {
  return projects[c.venue].map((base) => {
    const id = base.id;
    const finish = c[id];
    const item = finish ? venueFinishes[c.venue][id] : base;
    const owned = finish ? c.finishes.includes(id) : c[id];
    return {
      ...item,
      venue: c.venue,
      id,
      finish,
      owned,
      available: !owned && c.coins >= item.cost,
    };
  });
}
export type RoomProject = ReturnType<typeof roomProjects>[number];
export function previewRoom(c: Career, project: RoomProject): Career {
  return project.finish
    ? { ...c, finishes: [...c.finishes, project.id] }
    : { ...c, [project.id]: true };
}
export function buyProject(c: Career, project: RoomProject) {
  const item = roomProjects(c).find((p) => p.id === project.id);
  if (
    project.venue !== c.venue ||
    !item?.available ||
    item.finish !== project.finish
  )
    return false;
  if (!item.finish) return purchase(c, item.id);
  c.coins -= item.cost;
  c.finishes.push(item.id);
  return true;
}
