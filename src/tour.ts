import {
  type Career,
  repairs,
  stars,
  venueProgress,
  venues,
  mainRoute,
  visitVenue,
} from "./career.ts";

export type Tour = { leg: number; score: number };

export function standing(career: Career, index: number) {
  const local = venueProgress(career, index);
  const shifts = venues[index].shifts;
  return {
    completed: local?.completed ?? 0,
    finished: local?.completed === shifts.length,
    stars: shifts.reduce(
      (sum, s, i) => sum + stars(local?.scores[i] ?? 0, s.goal),
      0,
    ),
    repairs: repairs.filter((r) => local?.[r.id]).length,
  };
}

export function tourUnlocked(career: Career) {
  return mainRoute.every((_, i) => standing(career, i).finished);
}

// Each leg uses the actual venue, its installed upgrades and its final shift.
// Keep the circuit separate from normal shift payouts so a retry can't farm coins.
export function beginTour(career: Career): Tour | null {
  if (!tourUnlocked(career) || !visitVenue(career, 0)) return null;
  return { leg: 0, score: 0 };
}

export function finishLeg(career: Career, tour: Tour, score: number) {
  const shifts = venues[career.venue].shifts;
  const final = shifts.length - 1;
  if (tour.leg !== career.venue || score < shifts[final].goal)
    throw Error("Incomplete tour leg");
  career.scores[final] = Math.max(career.scores[final], score);
  const total = tour.score + score;
  if (tour.leg === mainRoute.length - 1) {
    career.tourBest = Math.max(career.tourBest, total);
    return null;
  }
  const leg = tour.leg + 1;
  if (!visitVenue(career, leg)) throw Error("Missing tour venue");
  return { leg, score: total };
}
