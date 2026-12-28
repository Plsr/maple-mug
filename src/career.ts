// Simulation seconds per second of play. Keep one stable speed per shift.
export const shiftPace = (level: number) => (60 + 4 * level) / 100;
export const shifts = [
  { name: "Opening Day", tables: 1, goal: 140, interval: 14, sizes: [2, 1] },
  {
    name: "Early Birds",
    tables: 2,
    goal: 300,
    interval: 13,
    sizes: [2, 1, 2, 2],
  },
  {
    name: "Family Brunch",
    tables: 2,
    goal: 425,
    interval: 12,
    sizes: [2, 4, 1, 3, 2],
  },
  {
    name: "Market Day",
    tables: 3,
    goal: 550,
    interval: 11,
    sizes: [2, 4, 1, 3, 2, 2],
  },
  {
    name: "Coffee Break",
    tables: 3,
    goal: 680,
    interval: 10,
    sizes: [2, 4, 1, 3, 2, 2, 4],
  },
  {
    name: "Lunch Rush",
    tables: 3,
    goal: 800,
    interval: 9,
    sizes: [2, 4, 1, 3, 2, 2, 4, 1],
  },
  {
    name: "Full House",
    tables: 4,
    goal: 1000,
    interval: 8,
    sizes: [2, 4, 1, 3, 2, 2, 4, 1, 3, 2],
  },
  {
    name: "Tea Time",
    tables: 4,
    goal: 1250,
    interval: 6,
    sizes: [3, 2, 1, 4, 2, 3, 2, 1, 4, 2, 1, 3],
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
export function newCareer() {
  return {
    completed: 0,
    coins: 0,
    tables: 1,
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
export type Career = ReturnType<typeof newCareer>;
export type Equipment = Omit<Career, "coins" | "completed">;
export const nextLevel = (career: Career) =>
  Math.min(career.completed, shifts.length - 1);
export const wage = 35;
export const coffeeCost = 2;
export const earnings = (tips: number, cups = 0) =>
  wage + Math.max(0, Math.floor(tips / 10) - cups * coffeeCost);
export const patienceRates = [1.2, 1.9, 1.9, 3.2, 3.6, 4, 4.5, 5];

const equipment = [
  {
    id: "coffee",
    name: "Coffee machine",
    description: "Restore patience • " + coffeeCost + " coins per cup",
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
const tables = [
  { after: 1, cost: 35 },
  { after: 3, cost: 70 },
  { after: 6, cost: 70 },
];

export function spendingMoney(c: Career) {
  const next = tables[c.tables - 1];
  // Leave enough for the mandatory table, counting only guaranteed future wages.
  const reserve = next
    ? Math.max(0, next.cost - wage * Math.max(0, next.after - c.completed))
    : 0;
  return c.coins - reserve;
}
export function furnish(
  c: Career,
  choice: Accent | "Bar" | number,
  slot?: number,
) {
  if (choice === "Bar") {
    if (c.bar || spendingMoney(c) < prices.Bar) return false;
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
    if (
      slot === undefined ||
      c.layout[slot] ||
      spendingMoney(c) < prices[choice]
    )
      return false;
    c.coins -= prices[choice];
    c.layout[slot] = choice;
  }
  return true;
}
export function offers(c: Career) {
  const next = tables[c.tables - 1];
  return [
    {
      id: "tables" as const,
      name: next ? "Table " + (c.tables + 1) : "All four tables",
      description: ["Four seats", "Two seats", "Four seats"][c.tables - 1],
      after: next?.after ?? 0,
      cost: next?.cost ?? 0,
      owned: !next,
    },
    ...repairs.map((item) => ({ ...item, owned: c[item.id], after: 1 })),
    ...equipment.map((item) => ({ ...item, owned: c[item.id] })),
  ].map((item) => ({
    ...item,
    available:
      !item.owned &&
      c.completed >= item.after &&
      (item.id === "tables" ? c.coins : spendingMoney(c)) >= item.cost,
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
