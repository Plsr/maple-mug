export const shifts = [
  { name: "Early Birds", goal: 360, interval: 15, sizes: [2, 1, 2, 2] },
  {
    name: "Lunch Rush",
    goal: 850,
    interval: 9,
    sizes: [2, 4, 1, 3, 2, 2, 4, 1],
  },
  {
    name: "Tea Time",
    goal: 1250,
    interval: 6,
    sizes: [3, 2, 1, 4, 2, 3, 2, 1, 4, 2, 1, 3],
  },
];
export const stations = { Kitchen: 264, Sink: 409, Coffee: 124 };
type Station = keyof typeof stations;
type Point = { x: number; y: number };
type Party = { id: number; size: number; fast: boolean; patience: number };
type Phase =
  | "Empty"
  | "Walking"
  | "Reading"
  | "Order"
  | "Ticket"
  | "Cooking"
  | "Ready"
  | "Serve"
  | "Eating"
  | "Pay"
  | "Clear"
  | "Clearing";
export type Table = Point & {
  capacity: number;
  phase: Phase;
  time: number;
  duration: number;
  party?: Party;
  from: number;
};
export type Item = {
  type: "Ticket" | "Meal" | "Dishes" | "Coffee";
  table: number;
};
export type Target = Station | number;
const tasks = ["Order", "Serve", "Pay", "Clear"];
export class Game {
  level: number;
  shift: (typeof shifts)[number];
  line: Party[] = [];
  tables: Table[] = [0, 1, 2, 3].map((i) => ({
    x: i % 2 ? 354 : 174,
    y: i < 2 ? 137 : 211,
    capacity: i % 2 ? 4 : 2,
    phase: "Empty",
    time: 0,
    duration: 0,
    from: 0,
  }));
  selected?: Party;
  hands: Item[] = [];
  server = { x: 264, y: 177 };
  target?: Target;
  route: Point[] = [];
  elapsed = 0;
  arrivals = 0;
  served = 0;
  lost = 0;
  missed = 0;
  score = 0;
  tips = 0;
  started = false;
  done = false;
  chain = 0;
  best = 0;
  last = "";
  notice = "";
  ttl = 0;
  onPayment = (table: Table) => {};
  feedback = (text: string, x: number, y: number) => {};
  constructor(level = 0) {
    this.level = level;
    this.shift = shifts[level];
    this.arrive();
  }
  arrive() {
    const id = this.arrivals++;
    if (this.line.length === 4) {
      this.missed++;
      this.message("Line full • A party left");
      return;
    }
    this.line.push({
      id,
      size: this.shift.sizes[id],
      fast: this.level === 2 && id % 3 === 1,
      patience: 100,
    });
  }
  message(text: string) {
    this.notice = text;
    this.ttl = 1.6;
  }
  select(i: number) {
    this.selected = this.selected === this.line[i] ? undefined : this.line[i];
    this.ttl = 0;
  }
  open(i: number) {
    return i < 2 || this.level > 0;
  }
  set(t: Table, phase: Phase, time = 0) {
    t.phase = phase;
    t.time = t.duration = time;
  }
  fits(i: number, party: Party) {
    const t = this.tables[i];
    return this.open(i) && t.phase === "Empty" && t.capacity >= party.size;
  }
  canSeat(i: number) {
    return !!this.selected && this.fits(i, this.selected);
  }
  get readyMeals() {
    return this.tables.flatMap((t, i) => (t.phase === "Ready" ? [i + 1] : []));
  }
  get canCollect() {
    return this.free > 0 && this.readyMeals.length > 0;
  }
  get fullHint() {
    const meal = this.hands.find((h) => h.type === "Meal");
    if (meal) return "Hands full • Serve table " + (meal.table + 1) + " first";
    if (this.has("Ticket")) return "Hands full • Send tickets at Kitchen";
    return "Hands full • Take dishes to Sink";
  }
  needsSpace(i: number) {
    const action = this.action(i);
    return !this.free && (action === "Order" || action === "Clear");
  }
  get clearing() {
    return this.tables.findIndex((t) => t.phase === "Clearing");
  }
  get free() {
    return 2 - this.hands.length;
  }
  has(type: Item["type"]) {
    return this.hands.some((h) => h.type === type);
  }
  action(i: number) {
    const t = this.tables[i];
    if (
      this.has("Coffee") &&
      t.party &&
      !["Walking", "Clear", "Clearing", "Eating", "Serve"].includes(t.phase)
    )
      return "Coffee";
    return tasks.includes(t.phase) ? t.phase : "";
  }
  private waitHint(phase: Phase) {
    switch (phase) {
      case "Empty":
        return "Select a waiting party first";
      case "Ticket":
        return "Tap Kitchen to send the ticket";
      case "Ready":
        return this.free ? "Tap Kitchen to pick up the meal" : this.fullHint;
      case "Cooking":
        return "Still cooking • Pick up at Kitchen when ready";
      case "Eating":
        return "Still eating • Collect payment when they finish";
      default:
        return "Wait for the guests to choose their order";
    }
  }
  send(dest: Target) {
    this.ttl = 0;
    if (
      this.clearing !== -1 &&
      !(typeof dest === "number" && this.canSeat(dest))
    )
      return;
    if (typeof dest === "number") {
      const t = this.tables[dest];
      if (this.selected) {
        if (!this.canSeat(dest))
          return this.message(
            "Choose a free table or tap the selected party to cancel",
          );
        t.from = 92 + this.line.indexOf(this.selected) * 42;
        t.party = this.selected;
        this.line.splice(this.line.indexOf(this.selected), 1);
        this.selected = undefined;
        this.started = true;
        this.set(t, "Walking", 1.2 + (dest % 2) * 0.75);
        return;
      }
      if (!this.action(dest)) return this.message(this.waitHint(t.phase));
      if (this.needsSpace(dest)) return this.message(this.fullHint);
      this.route = [{ x: dest % 2 ? 300 : 228, y: t.y + 13 }];
    } else {
      if (dest === "Kitchen" && !this.has("Ticket") && !this.canCollect)
        return this.message(
          this.readyMeals.length
            ? this.fullHint
            : "Bring tickets here or collect ready meals",
        );
      if (dest === "Sink" && !this.has("Dishes"))
        return this.message("Bring dirty dishes here");
      if (
        dest === "Coffee" &&
        (this.level < 2 || !this.free || this.has("Coffee"))
      )
        return this.message(
          this.level < 2
            ? "Coffee opens in shift 3"
            : "Carry one coffee in a free hand",
        );
      this.route = [
        { x: 264, y: 103 },
        { x: stations[dest], y: 103 },
      ];
    }
    // Return along the counter before entering the central aisle.
    if (this.server.x < 228 || this.server.x > 300)
      this.route.unshift({ x: 264, y: 103 });
    this.target = dest;
  }
  drop(type: Item["type"], i?: number) {
    this.hands = this.hands.filter(
      (h) => h.type !== type || (i !== undefined && h.table !== i),
    );
  }
  interact(dest: Target) {
    if (dest === "Sink") {
      this.drop("Dishes");
      return;
    }
    if (dest === "Coffee") {
      this.hands.push({ type: "Coffee", table: -1 });
      return;
    }
    if (dest === "Kitchen") {
      for (const h of this.hands)
        if (h.type === "Ticket") {
          const t = this.tables[h.table];
          this.set(t, "Cooking", 2 + t.party!.size * 0.7);
        }
      this.drop("Ticket");
      this.tables.forEach((t, i) => {
        if (this.free && t.phase === "Ready") {
          this.set(t, "Serve");
          this.hands.push({ type: "Meal", table: i });
        }
      });
      return;
    }
    const t = this.tables[dest],
      p = t.party,
      a = this.action(dest);
    if (!p || !a) return;
    if (a === "Coffee") {
      this.drop("Coffee");
      p.patience = Math.min(100, p.patience + 38);
      this.feedback("+38 ♥", t.x, t.y);
      return;
    }
    if (a === "Clear") {
      this.set(t, "Clearing", 1.25);
      return;
    }
    this.completeService(dest, a);
  }
  private completeService(dest: number, a: string) {
    const t = this.tables[dest],
      p = t.party!;
    if (this.level > 0) {
      this.chain = this.last === a ? Math.min(4, this.chain + 1) : 1;
      this.best = Math.max(this.best, this.chain);
      this.last = a;
    }
    let points = 10 * Math.max(1, this.chain);
    if (a === "Order") {
      this.hands.push({ type: "Ticket", table: dest });
      this.set(t, "Ticket");
    }
    if (a === "Serve") {
      this.drop("Meal", dest);
      this.set(t, "Eating", 3 + p.size);
    }
    if (a === "Pay") {
      const tip = Math.round(p.patience * 0.3) * (p.fast ? 2 : 1);
      points += p.size * 35 + tip;
      this.tips += tip;
      this.served++;
      this.onPayment(t);
      this.set(t, "Clear");
    }
    if (a === "Clear") {
      this.hands.push({ type: "Dishes", table: dest });
      t.party = undefined;
      this.set(t, "Empty");
    }
    this.score += points;
    this.feedback(
      "+" + points + (this.chain > 1 ? "  ×" + this.chain : ""),
      t.x,
      t.y,
    );
  }
  decay(p: Party, dt: number) {
    p.patience = Math.max(
      0,
      p.patience - dt * (p.fast ? 3.5 : this.level === 0 ? 1.2 : 1.9),
    );
    if (p.patience > 0) return false;
    this.lost++;
    this.score = Math.max(0, this.score - 30);
    this.message("Walkout • −30");
    if (this.selected === p) this.selected = undefined;
    return true;
  }
  update(dt: number) {
    this.ttl -= dt;
    if (!this.started || this.done) return;
    this.elapsed += dt;
    if (
      this.arrivals < this.shift.sizes.length &&
      this.elapsed >= this.arrivals * this.shift.interval
    )
      this.arrive();
    this.line = this.line.filter((p) => !this.decay(p, dt));
    this.tables.forEach((t, i) => {
      if (!t.party) return;
      if (t.time > 0) {
        t.time -= dt;
        if (t.time <= 0) {
          if (t.phase === "Walking")
            this.set(t, "Reading", 1 + t.party.size * 0.5);
          else if (t.phase === "Reading") this.set(t, "Order");
          else if (t.phase === "Eating") this.set(t, "Pay");
          else if (t.phase === "Clearing") this.completeService(i, "Clear");
          else if (t.phase === "Cooking") this.set(t, "Ready");
        }
      } else if (t.phase !== "Clear" && this.decay(t.party, dt)) {
        this.drop("Ticket", i);
        this.drop("Meal", i);
        if (this.target === i) {
          this.target = undefined;
          this.route = [];
        }
        this.set(t, "Empty");
        t.party = undefined;
      }
    });
    const next = this.route[0];
    if (next) {
      const s = this.server,
        dx = next.x - s.x,
        dy = next.y - s.y,
        d = Math.hypot(dx, dy),
        step = dt * 185;
      if (d <= step) {
        Object.assign(s, next);
        this.route.shift();
        if (!this.route.length) {
          this.interact(this.target!);
          this.target = undefined;
        }
      } else {
        s.x += (dx * step) / d;
        s.y += (dy * step) / d;
      }
    }
    this.done =
      this.arrivals === this.shift.sizes.length &&
      !this.line.length &&
      this.tables.every((t) => !t.party) &&
      !this.has("Dishes");
  }
}
