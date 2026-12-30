import type { Career, Equipment } from "./career.ts";
import type { Party } from "./game.ts";
import type { Personality } from "./guests.ts";

export const historyLimit = 5;
// Save the event, not rendered dialogue. Every quote has a corresponding action.
export const comments = {
  full: [
    "The line was full. I couldn't even get in.",
    "Make space before the next party arrives.",
  ],
  walk: [
    "I gave up waiting and went somewhere else.",
    "Help guests with low patience first.",
  ],
  line: [
    "I never got a seat. I had to leave.",
    "Make space for the longest wait in line.",
  ],
  dirtyWalk: [
    "I left. Nobody cleared those dirty dishes.",
    "Clear paid places before taking more orders.",
  ],
  dirty: [
    "I waited while dirty plates took up a spot.",
    "Clear a paid place that fits the waiting party.",
  ],
  slow: [
    "The wait wore me out.",
    "Queue the next task while the server walks.",
  ],
  critic: [
    "Attentive from arrival to the last bite.",
    "Keep critics at 60 patience or higher.",
  ],
  lapse: [
    "Service slipped partway through my visit.",
    "Watch a critic’s patience from the moment they arrive.",
  ],
  birthday: [
    "They even brought us a birthday cake!",
    "Clear the main course to take the cake order.",
  ],
  coffee: [
    "That coffee made the wait much easier.",
    "Bring coffee to a seated guest who needs a lift.",
  ],
  drink: [
    "The lemonade was a lovely touch while I waited.",
    "Serve a drink to slow patience loss at the bar.",
  ],
  regular: [
    "They took good care of me. I'll be back!",
    "Keep regulars at 50 patience or higher to build loyalty.",
  ],
  business: [
    "I was on a tight schedule. They got me out fast.",
    "Serve business guests early for a bigger tip.",
  ],
  family: [
    "Our kids were still happy when we left.",
    "Help families before their patience drops below half.",
  ],
  students: [
    "They settled our bill right after the last one!",
    "Collect consecutive payments for the student bonus.",
  ],
  retired: [
    "We had a lovely, leisurely meal together.",
    "Seat slow eaters early so they finish before the rush.",
  ],
  photo: [
    "My photos came out beautifully in this room.",
    "Furnishings and finished projects raise influencer tips.",
  ],
  worn: [
    "My photos could use a prettier backdrop.",
    "Try a repair or add a furnishing before the next visit.",
  ],
  room: [
    "I loved the care they put into this place.",
    "Each optional finish improves the room.",
  ],
  prompt: [
    "They never kept me waiting. Even the bill was quick!",
    "Take payment as soon as guests finish eating.",
  ],
  quick: [
    "Hardly had to wait for anything!",
    "Queue stops to keep service moving.",
  ],
  happy: [
    "I left happy and well fed.",
    "Collect the bill while patience is still high.",
  ],
  wait: [
    "The meal was fine. Service took a while.",
    "Pick up ready meals before taking new orders.",
  ],
} as const;

export type Review = {
  id: number;
  personality?: Personality;
  stars: number;
  reason: keyof typeof comments;
};
export type Report = { level: number; reviews: Review[] };

export function reputation(history: Report[]) {
  const entries = history.flatMap((h) => h.reviews);
  return entries.length
    ? (entries.reduce((n, r) => n + r.stars, 0) / entries.length).toFixed(1)
    : undefined;
}

export function recordReviews(
  c: Career,
  run: { done: boolean; level: number; reviews: Review[] },
) {
  if (!run.done || !run.reviews.length) return;
  c.journal = [{ level: run.level, reviews: run.reviews }, ...c.journal].slice(
    0,
    historyLimit,
  );
  run.reviews = [];
}

export function walkout(p: Party, seated: boolean): Review {
  return {
    id: p.id,
    personality: p.personality,
    stars: 1,
    reason: seated ? "walk" : (p.blocked ?? 0) >= 4 ? "dirtyWalk" : "line",
  };
}

export function paidReview(
  p: Party,
  shop: Equipment,
  courses: number,
  bonus?: number,
): Review {
  const low = Math.min(p.lowest ?? 100, p.patience);
  const wait = (p.wait ?? 0) / courses;
  const blocked = (p.blocked ?? 0) >= 4;
  const room =
    Number(!!shop.floor) +
    Number(!!shop.windows) +
    Number(!!shop.rugs) +
    Number(!!shop.roof) +
    (shop.finishes?.length ?? 0) +
    Number(!!shop.decor) * 2 +
    (shop.layout?.filter(Boolean).length ?? 0);
  const comfort = Math.min(1, room / 8);
  const speed = Math.max(0, 1 - wait / 24);
  const satisfaction = (low + p.patience) / 200;
  const score =
    1.6 + 1.9 * satisfaction + speed + 0.6 * comfort - (blocked ? 1 : 0);
  const stars = Math.min(5, Math.max(1, Math.round(score)));
  function reason(): Review["reason"] {
    if (blocked) return "dirty";
    if (p.personality === "critic" && low < 60) return "lapse";
    if (stars <= 2 || p.patience < 35) return "slow";
    if (p.tipCap !== undefined) return "coffee";
    if (p.hadDrink) return "drink";
    if (p.personality === "birthday") return "birthday";
    if (p.personality === "influencer") return room ? "photo" : "worn";
    if (stars <= 3) return "wait";
    switch (p.personality) {
      case "critic":
        return "critic";
      case "business":
        if (wait <= 10) return "business";
        break;
      case "regular":
        if (low >= 50) return "regular";
        break;
      case "retired":
        return "retired";
      case "family":
        if (low >= 50) return "family";
        break;
      case "students":
        if (bonus) return "students";
        break;
    }
    if (room >= 6) return "room";
    if (wait <= 5 && p.id % 2) return "prompt";
    return wait <= 8 ? "quick" : "happy";
  }
  return { id: p.id, personality: p.personality, stars, reason: reason() };
}
