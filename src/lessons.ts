import type { Game } from "./game.ts";
import type { Career } from "./career.ts";

export const steps = [
  ["Take the order", "Tap stool 1. The guest’s order goes on your tray."],
  ["Send the ticket", "Tap Kitchen to give the chef your ticket."],
  [
    "Pick up the meal",
    "Tap Kitchen again. The gold tray item is ready to serve.",
  ],
  ["Serve the guest", "Tap stool 1 to deliver the matching dish."],
  ["Take payment", "Tap stool 1 once. Happy guests leave bigger tips."],
  ["Clear the counter", "Tap stool 1 again to make room for the next guest."],
  ["Wash the dishes", "Tap Sink to empty your tray. Then you’re on your own!"],
] as const;

// Derive the lesson from the live order so queues, Undo and saved runs stay in sync.
export function firstOrder(g: Game, guided: boolean, completed: number) {
  if (
    !guided ||
    !g.counter ||
    completed ||
    g.level ||
    g.done ||
    g.lost ||
    g.stops.length ||
    g.busyTable !== -1
  )
    return;
  if (g.served === 1 && g.has("Dishes")) return 6;
  const t = g.tables[0];
  if (t.party?.id !== 0) return;
  switch (t.phase) {
    case "Order":
      return 0;
    case "Ticket":
      return 1;
    case "Ready":
      return 2;
    case "Serve":
      return 3;
    case "Pay":
      return 4;
    case "Clear":
      return 5;
  }
}

export const tools = [
  "Counter",
  "Reviews",
  "Projects",
  "Equipment",
  "Furnish",
] as const;
export function shopStage(c: Career, guided: boolean, expanded: boolean) {
  return guided && !expanded && c.venue === 0 && c.completed < 6
    ? c.completed
    : 6;
}
export function shopLesson(c: Career) {
  switch (c.completed) {
    case 0:
      return [
        "First orders",
        "Win a shift to earn coins. You can try again for free.",
        "Tap Start shift 1 to meet your first guest.",
      ];
    case 1:
      return c.tables === 1
        ? [
            "Make room for two",
            "Buy stool 2 above. It extends your counter for Shift 2.",
            "Short on coins? Replay Shift 1 to earn more.",
          ]
        : [
            "Your counter is longer!",
            "Two guests can eat at once. Each stool has its own number.",
            "Tap Start shift 2 to try it out.",
          ];
    case 2:
      return [
        "Read your first reviews",
        "Tap Reviews above to see what your guests noticed.",
        "Each card has a tip. Recent shifts shape your rating.",
      ];
    case 3:
      return [
        "Give Penny’s some care",
        "Open Projects. Each repair adds 6 coins to every win.",
        c.tables >= 3
          ? "You need one repair for Shift 5. Finishes are optional."
          : "Save for stool 3 first. You need a repair for Shift 5.",
      ];
    case 4:
      return [
        "Make service faster",
        "Open Equipment to speed up payments or carry more.",
        "Shoes and trays travel with you. Machines stay here.",
      ];
    default:
      return [
        "Make it yours",
        "Tap Furnish to place decorations or move them around.",
        "A nicer room helps reviews and earns influencer tips.",
      ];
  }
}
export const briefings = [
  ["Counter service", "Guests walk to a free stool."],
  ["Two stools", "Tap a tray dish to select it."],
  ["Plan a route", "Tap up to five stops. Undo drops the last."],
  ["Watch the hearts", "Help critics before patience falls below 60."],
  ["In a hurry", "Business guests lose patience faster."],
  ["Bigger tips", "Keep regulars at half or more for loyalty."],
  ["Chain bonus", "Repeat the same task to earn extra points."],
  ["Keep seats open", "Clear paid spots before the line fills."],
  ["Closing time", "Finish serving everyone after closing."],
  ["Next stop", "Win, then find the café on the town map."],
] as const;
