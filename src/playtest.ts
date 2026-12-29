import { fresh } from "./save.ts";
import { venues, visitVenue, completeShift } from "./career.ts";
import { Game } from "./game.ts";
import { beginTour } from "./tour.ts";

// Optional shortcuts for preview builds. Play entirely in memory, even on pagehide.
export function playtest(name: string | null) {
  const destination = ["counter", "cafe", "harbor", "moonrise", "tour"].indexOf(
    name ?? "",
  );
  if (destination < 0) return;
  const session = fresh(Math.min(destination, venues.length - 1));
  const { career } = session;
  for (let i = 0; i < destination; i++) {
    visitVenue(career, i);
    const shifts = venues[i].shifts;
    career.tables = shifts.at(-1)!.tables;
    shifts.forEach((_, level) => completeShift(career, level, 0));
  }
  if (destination === venues.length) {
    session.tour = beginTour(career);
  } else {
    visitVenue(career, destination);
    const shifts = venues[destination].shifts;
    const level = shifts.findIndex(
      (s) => s.courses === (destination === 3 ? 3 : 2),
    );
    for (let i = 0; i < level; i++) completeShift(career, i, 0);
    career.tables = shifts[career.completed].tables;
  }
  session.game = new Game(
    session.tour ? venues[career.venue].shifts.length - 1 : career.completed,
    career,
  );
  return session;
}
