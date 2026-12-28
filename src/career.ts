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

export function newCareer() {
  return {
    completed: 0,
    coins: 0,
    tables: 1,
    coffee: false,
    decor: false,
    stove: false,
  };
}
export type Career = ReturnType<typeof newCareer>;
export type Equipment = Pick<Career, "tables" | "coffee" | "decor" | "stove">;
export const nextLevel = (career: Career) =>
  Math.min(career.completed, shifts.length - 1);
export const earnings = (tips: number) => 60 + Math.floor(tips / 5);

const equipment = [
  {
    id: "coffee",
    name: "Coffee machine",
    description: "Restore guest patience",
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
const tables = [
  { after: 1, cost: 60 },
  { after: 3, cost: 120 },
  { after: 6, cost: 120 },
];

export function offers(c: Career) {
  const next = tables[c.tables - 1];
  // Leave enough for the mandatory table, counting only guaranteed future wages.
  const reserve = next
    ? Math.max(0, next.cost - 60 * Math.max(0, next.after - c.completed))
    : 0;
  return [
    {
      id: "tables" as const,
      name: next ? "Table " + (c.tables + 1) : "All four tables",
      description: [
        "Four seats and floor repairs",
        "Two seats and new windows",
        "Four seats and woven rugs",
      ][c.tables - 1],
      after: next?.after ?? 0,
      cost: next?.cost ?? 0,
      owned: !next,
    },
    ...equipment.map((item) => ({ ...item, owned: c[item.id] })),
  ].map((item) => ({
    ...item,
    available:
      !item.owned &&
      c.completed >= item.after &&
      c.coins >= item.cost + (item.id === "tables" ? 0 : reserve),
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
