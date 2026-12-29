import type { Table } from "./game.ts";
import type { Personality } from "./guests.ts";

export function seatPosition(
  x: number,
  y: number,
  capacity: number,
  guest: number,
) {
  if (capacity === 1) return { x, y: y + 30 };
  return {
    x: x + (guest % 2 ? 1 : -1) * (capacity <= 2 ? 32 : 40),
    y: y + (capacity <= 2 ? 10 : guest < 2 ? 0 : 20),
  };
}

// A guest owns their route so clearing or reseating the table cannot remove them.
export class Departures {
  walkers: {
    id: number;
    personality?: Personality;
    member?: number;
    x: number;
    y: number;
    aisle: number;
    exit: number;
    distance: number;
  }[] = [];

  leave(table: Table) {
    const { x, y, capacity, party } = table;
    if (!party) return;
    for (let i = 0; i < party.size; i++) {
      const seat = seatPosition(x, y, capacity, i);
      this.walkers.push({
        ...seat,
        id: party.id + i,
        ...(party.personality
          ? { personality: party.personality, member: i }
          : {}),
        aisle: capacity === 1 ? 227 : y + (y < 180 ? 40 : 35),
        exit: x < 264 ? 256 : 272,
        distance: 0,
      });
    }
  }

  update(dt: number) {
    for (const guest of this.walkers) {
      // Step down from the chair, follow the aisle, then leave through the mat.
      const stride = 110 * dt;
      const down = Math.min(stride, Math.max(0, guest.aisle - guest.y));
      const dx = guest.exit - guest.x;
      const across = Math.min(stride - down, Math.abs(dx));
      guest.x += Math.sign(dx) * across;
      guest.y += stride - across;
      guest.distance += stride;
    }
    this.walkers = this.walkers.filter((guest) => guest.y < 278);
  }
}
