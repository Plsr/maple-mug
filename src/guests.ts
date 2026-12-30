export const personalities = [
  "business",
  "retired",
  "family",
  "students",
  "influencer",
  "critic",
  "regular",
  "birthday",
] as const;
export type Personality = (typeof personalities)[number];

export const profiles: Record<
  Personality,
  { name: string; hint: string; detail: string }
> = {
  business: {
    name: "Businessperson",
    hint: "In a hurry",
    detail: "Loses patience faster. Tips double.",
  },
  retired: {
    name: "Retired couple",
    hint: "Slow meal",
    detail: "Patient, but takes longer to eat.",
  },
  family: {
    name: "Family",
    hint: "Extra cleanup",
    detail: "Restless below half. More to clear.",
  },
  students: {
    name: "Students",
    hint: "Chain payments",
    detail: "Small tips. Chain bills for +12 tips.",
  },
  influencer: {
    name: "Influencer",
    hint: "Photo stop",
    detail: "Takes photos. Nicer rooms earn tips.",
  },
  critic: {
    name: "Food critic",
    hint: "Keep above 60",
    detail: "Keep patience at 60+ for +25 tips.",
  },
  regular: {
    name: "Regular",
    hint: "Build loyalty",
    detail: "Keep 50+ to earn +5 tips next visit.",
  },
  birthday: {
    name: "Birthday",
    hint: "Extra cake",
    detail: "Clear, take a cake order, then bill.",
  },
};

// Stable casts make a replay learnable. Keep one returning regular and at
// most one cake order. Never assign a group-only role to a lone walk-in.
export function guestFor(
  level: number,
  id: number,
  size: number,
  counter: boolean,
): Personality | undefined {
  if (id === 0) return "regular";
  if (level === 0) return;
  if (counter) {
    if (level >= 4 && id % 3 === 1) return "business";
    if (id % 4 === 2) return "influencer";
    if (level >= 3 && id % 3 === 0) return "critic";
    return;
  }
  if (id === 3 && size >= 2 && [3, 6, 8, 9].includes(level)) return "birthday";
  if (level >= 4 && (id === 1 || (id >= 8 && id % 3 === 1))) return "business";
  if (size === 2 && (id === 1 || id === 4 || id === 9)) return "retired";
  if (size >= 3 && (id === 1 || id === 6 || id === 8)) return "family";
  if (size >= 2 && (id === 3 || id === 5 || id === 7)) return "students";
  if (id === 2 && level >= 2) return "influencer";
  if (level >= 3 && (id === 7 || id === 5 || id === 4 || id === 9))
    return "critic";
  return;
}
