import { paidReview, walkout, type Review } from "./reviews.ts";
import { guestFor, type Personality } from "./guests.ts";
import {
  repairs,
  patienceRates,
  newCareer,
  shifts,
  shiftPace,
  venues,
  truckDishes,
  type Equipment,
  type Dish,
} from "./career.ts";
export const stations = {
  Kitchen: 264,
  PrepSushi: 212,
  Belt: 127,
  Tea: 366,
  Oven1: 185,
  Oven2: 252,
  Sink: 409,
  Coffee: 120,
  Taco: 149,
  Salad: 244,
  Nachos: 339,
};
const ovenNames = ["Oven1", "Oven2"] as const;
export type Oven = (typeof ovenNames)[number];
export const burnSeconds = 8;
export function isOven(dest: Target): dest is Oven {
  return dest === "Oven1" || dest === "Oven2";
}
export function isPizza(dish?: Dish) {
  return dish === "Margherita" || dish === "Mushroom";
}
type Prep = (typeof truckDishes)[number];
const prepSeconds = { Taco: 2.5, Salad: 2, Nachos: 3 };
export function isPrep(dest: Target): dest is Prep {
  return truckDishes.some((d) => d === dest);
}
type Station = keyof typeof stations;
type Point = { x: number; y: number };
export type Party = {
  wait?: number;
  blocked?: number;
  hadDrink?: boolean;
  id: number;
  size: number;
  fast: boolean;
  personality?: Personality;
  lowest?: number;
  patience: number;
  tipCap?: number;
  comboCoffee?: boolean;
  teaServed?: boolean;
};
export { menu, type Dish } from "./career.ts";
type Phase =
  | "Empty"
  | "Walking"
  | "Hungry"
  | "Reading"
  | "Order"
  | "Ticket"
  | "Queued"
  | "Cooking"
  | "Ready"
  | "Serve"
  | "Eating"
  | "Pay"
  | "Paying"
  | "Clear"
  | "Clearing";
export type Table = Point & {
  capacity: number;
  course?: number;
  phase: Phase;
  plates?: number;
  time: number;
  duration: number;
  party?: Party;
  dish?: Dish;
  from: number;
  fromBar?: boolean;
  oven?: Oven;
  burnRemaining?: number;
  burnt?: boolean;
};
type Meal = { type: "Meal"; dish: Dish; table: number };
type BeltPlate = { dish: Dish; elapsed: number };
export const teaGuest = (id: number) => id % 3 === 0;
export const sushiBudget = 10;
export const plateCost = 2;
const sushiPlates: Dish[] = ["Maki", "Nigiri", "Salmon", "Temaki", "Uramaki"];
const beltSpeed = 72;
const beltLeft = 112;
const beltTop = 133;
const beltDepth = 12;
type Ticket = { type: "Ticket"; dish: Dish; table: number };
export type Item = Meal | Ticket | { type: "Dishes" | "Coffee"; table: number };
export type Target = Station | number;
const tasks = ["Order", "Pay", "Clear"] as const;
export const maxStops = 5;
export type Stop =
  | {
      dest: Station;
      orderId?: number;
      action: "Send" | "Pickup" | "Sink" | "Coffee";
    }
  | {
      dest: number;
      party: number;
      action: (typeof tasks)[number] | "Serve" | "Coffee" | "Tea";
      dish?: Dish;
    };
export class Game {
  level: number;
  shift: (typeof venues)[number]["shifts"][number];
  line: Party[] = [];
  pickupLine: Party[] = [];
  tables: Table[];
  selected?: Party;
  atBar?: Party;
  lemonade = false;
  hands: Item[] = [];
  // Table indices in submission order, independent of seating position.
  private kitchen: number[] = [];
  private pizzaQueue: number[] = [];
  private ready: number[] = [];
  private choices: Dish[] = [];
  private selectedMeal?: Meal;
  server = { x: 264, y: 177 };
  target?: Target;
  readonly stops: Stop[] = [];
  route: Point[] = [];
  elapsed = 0;
  arrivals = 0;
  served = 0;
  reviews: Review[] = [];
  lost = 0;
  missed = 0;
  score = 0;
  tips = 0;
  // Amounts already included in tips. Zero records a missed opportunity.
  bonuses: Partial<Record<Personality, number>> = {};
  get bonusTotal() {
    return Object.values(this.bonuses).reduce((sum, amount) => sum + amount, 0);
  }
  loyalty: number;
  cups = 0;
  coffeeRemaining = 0;
  // A full machine has no timer. During brewing, a second slot may still hold a cup.
  reserveCup = false;
  get brewSeconds() {
    return this.equipment.coffee >= 2 ? 15 : 20;
  }
  get readyCups() {
    if (!this.equipment.coffee) return 0;
    return this.coffeeRemaining > 0
      ? Number(this.reserveCup)
      : this.equipment.coffee === 3
        ? 2
        : 1;
  }
  get capacity() {
    return 2 + (this.equipment.tray ?? 0);
  }
  get autoWash() {
    return this.equipment.washer >= 2;
  }
  get autoCollect() {
    return this.equipment.washer === 3;
  }
  started = false;
  done = false;
  chain = 0;
  best = 0;
  last = "";
  notice = "";
  ttl = 0;
  onOvenReady = (dest: Oven) => {};
  onPayment = (table: Table, bonus?: number) => {};
  feedback = (text: string, x: number, y: number, kind?: "patience") => {};
  private restorePatience(party: Party, amount: number, x: number, y: number) {
    const gain = Math.min(amount, 100 - party.patience);
    if (gain <= 0) return;
    party.patience += gain;
    const label = gain < 1 ? "<1" : Math.round(gain);
    this.feedback(`+${label} Patience`, x, y, "patience");
  }
  equipment: Equipment;
  constructor(
    level = 0,
    equipment: Equipment = {
      ...newCareer(1),
      tables: shifts[level].tables,
    },
  ) {
    this.equipment = equipment;
    this.loyalty = equipment.loyalty ?? 0;
    this.level = level;
    this.shift = venues[equipment.venue ?? 1].shifts[level];
    const counter = this.counter;
    this.tables = Array.from({ length: counter ? 6 : 4 }, (_, i) => ({
      x: counter ? 138 + i * 58 : i % 2 ? 354 : 174,
      y: counter ? 167 : i < 2 ? 137 : 211,
      capacity: counter ? 1 : i % 2 ? 4 : 2,
      phase: "Empty",
      time: 0,
      duration: 0,
      from: 0,
    }));
    if (this.sushi) {
      this.tables.forEach((t, i) => {
        t.x = i < 4 ? 138 + i * 62 : i === 4 ? 165 : 365;
        t.y = i < 4 ? 154 : 218;
        t.capacity = i < 4 ? 1 : 2;
      });
    }
    if (counter) this.server.y = this.sushi ? 95 : 120;
    this.arrive();
    if (this.takeaway) this.arrive();
  }
  get sushi() {
    return !!venues[this.equipment.venue ?? 1].sushi;
  }
  belt: BeltPlate[] = [];
  // One dedicated hand for stock keeps belt food out of the booth ticket queue.
  stock = 0;
  loaded = 0;
  tea = false;
  sushiPrep = -1; // Idle at -1, counting down in real seconds, ready at 0.
  get sushiPrepSeconds() {
    return 2 * (1 - 0.15 * this.equipment.stove);
  }
  get ingredients() {
    // Every prepared but uneaten plate ties up the same two credits,
    // whether it is at the pass, in hand or on the belt.
    const committed =
      Number(this.sushiPrep >= 0) + this.stock + this.belt.length;
    return this.sushi ? sushiBudget - plateCost * committed : 0;
  }
  wantsTea(t: Table) {
    return (
      this.sushi &&
      t.capacity === 1 &&
      !!t.party &&
      teaGuest(t.party.id) &&
      !t.party.teaServed &&
      (t.phase === "Hungry" || t.phase === "Eating")
    );
  }
  get nextSushi() {
    return sushiPlates[this.loaded % sushiPlates.length];
  }
  get beltCapacity() {
    return this.sushi ? Math.min(4, this.equipment.tables) + 1 : 0;
  }
  appetite(t: Table) {
    return this.level >= 3 && t.party?.id !== undefined && t.party.id % 3 === 2
      ? 3
      : 2;
  }
  private get beltWidth() {
    return (
      this.tables[Math.min(4, this.equipment.tables) - 1].x + 26 - beltLeft
    );
  }
  get beltSeconds() {
    return (2 * (this.beltWidth + beltDepth)) / beltSpeed;
  }
  beltPosition(plate: BeltPlate) {
    const d = plate.elapsed * beltSpeed;
    const w = this.beltWidth;
    const end = beltLeft + w;
    if (d < w) return { x: beltLeft + d, y: beltTop + beltDepth };
    if (d < w + beltDepth) return { x: end, y: beltTop + beltDepth - (d - w) };
    if (d < 2 * w + beltDepth)
      return { x: end - (d - w - beltDepth), y: beltTop };
    return { x: beltLeft, y: beltTop + d - 2 * w - beltDepth };
  }
  private loadPlate() {
    // Use the nearest open space behind the loading point. A full lap can
    // bring an untouched plate back just as another one goes on.
    const lap = this.beltSeconds;
    const spacing = 23 / beltSpeed;
    let elapsed = 0;
    for (let i = 0; i < this.belt.length; i++) {
      const overlaps = this.belt.some((p) => {
        const gap = Math.abs(p.elapsed - elapsed);
        return Math.min(gap, lap - gap) < spacing;
      });
      if (!overlaps) break;
      elapsed = lap - (i + 1) * spacing;
    }
    this.belt.push({ dish: this.nextSushi, elapsed });
    this.loaded++;
    this.stock = 0;
  }
  private advanceBelt(dt: number) {
    const lap = this.beltSeconds;
    this.belt = this.belt.filter((plate) => {
      // Intersect the distance swept this frame, including the wraparound.
      // Guests can only take food from the near side of the loop.
      for (const t of this.tables) {
        if (t.phase !== "Hungry" || !t.party) continue;
        const seat = (t.x - beltLeft) / beltSpeed;
        const untilSeat = (seat - plate.elapsed + lap) % lap;
        if (untilSeat > dt) continue;
        t.dish = plate.dish;
        t.plates = (t.plates ?? 0) + 1;
        this.set(t, "Eating", 1.5 * this.pace);
        this.score += 10;
        this.feedback("+10", t.x, t.y);
        return false;
      }
      plate.elapsed = (plate.elapsed + dt) % lap;
      return true;
    });
  }
  get pizzeria() {
    return !!venues[this.equipment.venue ?? 1].pizzeria;
  }
  get ovens(): readonly Oven[] {
    if (!this.pizzeria) return [];
    return this.equipment.secondOven ? ovenNames : ["Oven1"];
  }
  stationX(dest: Station) {
    if (this.sushi && dest === "Kitchen") return 299;
    if (this.sushi && dest === "Sink") return 439;
    return this.pizzeria && dest === "Kitchen" ? 320 : stations[dest];
  }
  get pizzaTickets() {
    return this.hands.filter(
      (h): h is Ticket =>
        h.type === "Ticket" && this.pizzeria && isPizza(h.dish),
    );
  }
  get kitchenTickets() {
    return this.hands.filter(
      (h): h is Ticket =>
        h.type === "Ticket" && !(this.pizzeria && isPizza(h.dish)),
    );
  }
  get nextKitchen() {
    return (
      !this.takeaway && (this.kitchenTickets.length > 0 || this.canCollect)
    );
  }
  // An idle oven offers the oldest submitted ticket, then the next tray ticket.
  ovenOrder(dest: Oven): Table | undefined {
    if (!this.ovens.includes(dest)) return;
    const occupied = this.tables.find((t) => t.oven === dest);
    if (occupied) return occupied;
    const next = this.pizzaQueue[0] ?? this.pizzaTickets[0]?.table;
    if (next !== undefined) return this.tables[next];
  }
  get nextOven(): Oven | undefined {
    let next: Oven | undefined;
    let priority = Infinity;
    for (const dest of this.ovens) {
      const t = this.ovenOrder(dest);
      if (!t || typeof this.plan(dest) === "string") continue;
      const urgency =
        t.phase === "Ready"
          ? (t.burnRemaining ?? burnSeconds + 1)
          : burnSeconds + 2;
      if (urgency < priority) {
        next = dest;
        priority = urgency;
      }
    }
    return next;
  }
  get takeaway() {
    return !!venues[this.equipment.venue ?? 1].takeaway;
  }
  get lunchStart() {
    return this.shift.sizes.length - (this.level < 4 ? 3 : 4);
  }
  get counter() {
    return !!venues[this.equipment.venue ?? 1].counter;
  }
  get breakfast() {
    return !!venues[this.equipment.venue ?? 1].breakfast;
  }
  combo(t: Table) {
    return this.breakfast && t.party?.personality === "business";
  }
  get courses() {
    return this.shift.courses ?? 1;
  }
  courseCount(t: Table) {
    return (
      this.courses +
      Number(!this.counter && t.party?.personality === "birthday")
    );
  }
  moreCourses(t: Table) {
    return (t.course ?? 1) < this.courseCount(t);
  }
  get pace() {
    return this.shift.pace ?? shiftPace(this.level);
  }
  arrivalTime(id: number) {
    const first = this.shift.interval;
    if (this.level === 0 && this.equipment.venue === 1)
      return id === 0 ? 0 : first + (id - 1) * 7;
    if (this.takeaway) {
      if (id < 2) return 0;
      // Pairs of workers, then the whole lunch crew leaves the site together.
      const start = Math.min(id, this.lunchStart);
      return (start - 0.65 * (start % 2)) * first + (id - start) * 1.25;
    }
    if (this.counter) return id * first;
    // Compress the last two gaps into a closing rush.
    const short = Math.max(0, id - (this.shift.sizes.length - 3));
    return first * (id - 0.3 * short);
  }
  get closingTime() {
    return this.arrivalTime(this.shift.sizes.length - 1);
  }
  get secondsToClose() {
    return Math.max(
      0,
      Math.ceil((this.closingTime - this.elapsed) / this.pace - 1e-9),
    );
  }
  private chooseDish(t: Table): Dish {
    if (this.takeaway)
      return truckDishes[(t.party!.id + this.level) % truckDishes.length];
    if ((t.course ?? 1) > this.courses) return "Party cake";
    // A shuffled menu gives variety without two live orders looking identical.
    const available = (dish: Dish) => !this.tables.some((t) => t.dish === dish);
    const menuForCourse =
      venues[this.equipment.venue ?? 1].menus[this.courses - 1][
        (t.course ?? 1) - 1
      ];
    if (this.sushi) {
      const first = t.party!.id % menuForCourse.length;
      const rotation = [
        ...menuForCourse.slice(first),
        ...menuForCourse.slice(0, first),
      ];
      return rotation.find(available) ?? rotation[0];
    }
    if (this.pizzeria) {
      // Start with a pizza and prefer dishes that are not already on order.
      const options = menuForCourse.filter(available);
      const rotation = options.length ? options : menuForCourse;
      if (t.party!.id === 0 && rotation.includes("Margherita"))
        return "Margherita";
      return rotation[(t.party!.id + this.level) % rotation.length];
    }
    const dishes = this.breakfast
      ? menuForCourse.slice(
          0,
          Math.max(this.equipment.tables, this.shift.tables),
        )
      : menuForCourse;
    this.choices = this.choices.filter((dish) => dishes.includes(dish));
    if (!this.choices.some(available)) this.choices = dishes.filter(available);
    let options = this.choices.filter(available);
    if (t.party?.personality === "birthday" && options.includes("Cake")) {
      // Leave the cake for the celebration when another dish is free.
      const alternatives = dishes.filter((d) => d !== "Cake" && available(d));
      if (alternatives.length) options = alternatives;
    }
    // Keep a queued next course stable as the route is forecast each frame.
    const dish = t.dish
      ? options[0]
      : options[Math.floor(Math.random() * options.length)];
    this.choices = this.choices.filter((d) => d !== dish);
    return dish;
  }
  selectCoffee() {
    if (this.has("Coffee")) this.selectedMeal = undefined;
  }
  get activeMeal() {
    if (!this.selectedMeal && this.has("Coffee")) return undefined;
    return (
      this.selectedMeal ??
      this.hands.find((item): item is Meal => item.type === "Meal")
    );
  }
  selectMeal(meal: Meal) {
    if (this.hands.includes(meal)) this.selectedMeal = meal;
  }
  get cookingDish() {
    return this.tables[this.kitchen[0]]?.dish;
  }
  private startCooking() {
    // Queue order determines when dishes start. A small dish can finish first.
    const slots = this.pizzeria ? 1 : this.equipment.stove || 1;
    for (const i of this.kitchen.slice(0, slots)) {
      const t = this.tables[i];
      if (t.phase !== "Queued") continue;
      const duration = this.pizzeria
        ? this.pace * (t.dish === "Pasta" ? 3 : 1.5)
        : (this.counter ? 1.5 : 2 + t.party!.size * 0.7) *
          (this.equipment.stove ? 0.8 : 1);
      this.set(t, "Cooking", duration);
    }
  }
  // Only unserved, confirmed tickets can share a prepared dish.
  private pendingPrep(t: Table) {
    return ["Ticket", "Queued", "Cooking", "Ready"].includes(t.phase);
  }
  private removeFromQueues(i: number) {
    this.kitchen = this.kitchen.filter((index) => index !== i);
    this.pizzaQueue = this.pizzaQueue.filter((index) => index !== i);
    this.ready = this.ready.filter((index) => index !== i);
    this.drop("Ticket", i);
  }
  private cancelOrder(i: number) {
    // A walkout should not discard a carried meal another guest can use.
    if ((this.takeaway || this.pizzeria) && this.tables[i].phase === "Serve") {
      const meal = this.hands.find((h) => h.type === "Meal" && h.table === i);
      const waiting = this.tables.filter(
        (t) => this.pendingPrep(t) && t.dish === this.tables[i].dish,
      );
      const next = waiting.find((t) => t.phase === "Ticket") ?? waiting[0];
      if (meal && next) {
        meal.table = this.tables.indexOf(next);
        this.removeFromQueues(meal.table);
        this.set(next, "Serve");
      }
    }
    this.removeFromQueues(i);
    this.drop("Meal", i);
  }
  arrive() {
    const id = this.arrivals++;
    if (this.takeaway && id === this.lunchStart)
      this.message("Lunch break • Final crew arriving!");
    // The truck has one automatic walk-up window and a manual seating line.
    const queue =
      this.takeaway && (id % 5 === 0 || id % 5 === 4)
        ? this.pickupLine
        : this.line;
    if (queue.length === 4) {
      this.missed++;
      this.reviews.push({ id, stars: 1, reason: "full" });
      this.message("Line full • A party left");
      return;
    }
    const size =
      this.counter && !this.sushi
        ? 1
        : this.equipment.tables === 1
          ? Math.min(2, this.shift.sizes[id])
          : this.shift.sizes[id];
    const guest = guestFor(this.level, id, size, this.counter);
    // One introductory combo, then commuter groups at increasingly short intervals.
    const commuter = id % (this.level < 3 ? 4 : this.level < 7 ? 3 : 2) === 0;
    let personality = guest;
    if (this.breakfast) {
      if (commuter) personality = "business";
      else if (id === 1) personality = "regular";
      else if (guest === "business") personality = undefined;
    }
    queue.push({
      id,
      size,
      ...(personality ? { personality } : {}),
      fast: personality === "business",
      patience: 100,
    });
    if (this.counter) this.fillCounter();
  }
  private fillCounter() {
    const queue = this.takeaway ? this.pickupLine : this.line;
    const limit = this.takeaway
      ? 1
      : this.sushi
        ? Math.min(4, this.equipment.tables)
        : this.equipment.tables;
    for (let i = 0; i < limit && queue.length; i++) {
      const t = this.tables[i];
      if (t.phase !== "Empty") continue;
      // Booth parties wait for a drag even when a solo diner arrives behind them.
      const next = this.sushi ? queue.findIndex((p) => p.size === 1) : 0;
      if (next < 0) return;
      t.party = queue.splice(next, 1)[0];
      if (this.takeaway) {
        this.set(t, "Walking", 0.7);
        return;
      }
      t.from = 99 + next * 42;
      // Walk from the head of the line, along the front aisle, then up to the stool.
      const distance = 227 - (t.from + 12) + (t.x - 45) + 30;
      this.set(t, "Walking", distance / 155);
    }
  }
  message(text: string) {
    this.notice = text;
    this.ttl = 1.6;
  }
  seatAtBar() {
    const party = this.selected;
    if (
      !this.equipment.bar ||
      this.atBar ||
      !party ||
      !this.line.includes(party)
    )
      return;
    this.line.splice(this.line.indexOf(party), 1);
    this.atBar = party;
    this.started = true;
    this.selected = undefined;
    this.lemonade = false;
    this.message("Tap Serve drink to help this party wait");
  }
  serveDrink() {
    if (!this.atBar || this.lemonade) return;
    const gain = Math.min(35, 100 - this.atBar.patience);
    this.atBar.patience += gain;
    this.lemonade = true;
    this.atBar.hadDrink = true;
    this.feedback(gain < 1 ? "Cheers!" : "+" + Math.round(gain), 443, 115);
    this.message("Lemonade • Patience now falls half as fast");
  }
  selectBar() {
    this.selected = this.selected === this.atBar ? undefined : this.atBar;
    this.ttl = 0;
  }
  select(i: number) {
    if (
      this.counter &&
      !this.takeaway &&
      !(this.sushi && this.line[i]?.size === 2)
    )
      return;
    this.selected = this.selected === this.line[i] ? undefined : this.line[i];
    this.ttl = 0;
  }
  open(i: number) {
    return (
      i >= 0 &&
      i < this.equipment.tables + Number(this.takeaway) &&
      i < this.tables.length
    );
  }
  set(t: Table, phase: Phase, time = 0) {
    if (phase === "Order") t.dish = this.chooseDish(t);
    if (phase === "Empty" || (phase === "Clear" && !this.moreCourses(t)))
      t.dish = undefined;
    if (phase === "Empty") {
      t.course = undefined;
      t.plates = undefined;
    }
    if (phase === "Hungry") {
      t.dish = undefined;
      t.plates ??= 0;
    }
    if (phase !== "Cooking" && phase !== "Ready") delete t.oven;
    if (phase !== "Ready") delete t.burnRemaining;
    if (phase !== "Queued") delete t.burnt;
    t.phase = phase;
    t.time = t.duration = time;
  }
  fits(i: number, party: Party) {
    if (this.sushi && (party.size !== 2 || i < 4)) return false;
    const t = this.tables[i];
    if (
      this.takeaway &&
      (i === 0 || party.size !== 1 || this.pickupLine.includes(party))
    )
      return false;
    return this.open(i) && t.phase === "Empty" && t.capacity >= party.size;
  }
  canSeat(i: number) {
    return !!this.selected && this.fits(i, this.selected);
  }
  // Tickets stay at the spot. A finished bag holds its station until collected.
  stationOrder(dish: Prep) {
    const matches = this.tables.filter((t) => t.party && t.dish === dish);
    return (
      matches.find((t) => t.phase === "Cooking" || t.phase === "Ready") ??
      matches
        .filter((t) => t.phase === "Ticket")
        .sort((a, b) => a.party!.id - b.party!.id)[0]
    );
  }
  get nextPrep() {
    if (!this.takeaway) return;
    const available = truckDishes.filter((d) => this.stationOrder(d));
    return (
      (this.free &&
        available.find((d) => this.stationOrder(d)?.phase === "Ready")) ||
      available.find((d) => this.stationOrder(d)?.phase === "Ticket")
    );
  }
  get readyMeals() {
    return this.ready.map((i) => this.tables[i].dish!);
  }
  get canCollect() {
    return this.free > 0 && this.ready.length > 0;
  }
  get fullHint() {
    const meal = this.hands.find((h) => h.type === "Meal");
    if (meal) return "Hands full • Match the highlighted meal first";
    if (this.has("Ticket"))
      return this.pizzaTickets.length
        ? "Hands full • Send tickets at an oven"
        : "Hands full • Send tickets at Kitchen";
    return "Hands full • Take dishes to Sink";
  }
  needsSpace(i: number) {
    const action = this.action(i);
    return (
      !this.free &&
      ((action === "Order" && !this.takeaway) ||
        (action === "Clear" && !this.autoWash))
    );
  }
  get busyTable() {
    return this.tables.findIndex(
      (t) =>
        (t.phase === "Clearing" && !this.autoCollect) || t.phase === "Paying",
    );
  }
  get free() {
    return this.capacity - this.hands.length;
  }
  has(type: Item["type"]) {
    return this.hands.some((h) => h.type === type);
  }
  action(i: number, servingMeal = !!this.activeMeal) {
    const t = this.tables[i];
    if (this.tea && this.wantsTea(t)) return "Tea";
    if ((this.takeaway || this.pizzeria) && servingMeal)
      return t.phase === "Serve" || this.pendingPrep(t)
        ? "Serve"
        : (tasks.find((task) => task === t.phase) ?? "");
    if (
      servingMeal &&
      !(this.sushi && t.capacity === 1) &&
      ["Queued", "Cooking", "Ready", "Serve"].includes(t.phase)
    )
      return "Serve";
    // A party stays through intermediate clears, but leaves when payment finishes.
    if (
      this.has("Coffee") &&
      t.party &&
      t.phase !== "Paying" &&
      !t.party.comboCoffee &&
      ((t.phase !== "Clear" && t.phase !== "Clearing") || this.moreCourses(t))
    )
      return "Coffee";
    return tasks.find((task) => task === t.phase) ?? "";
  }
  private waitHint(t: Table) {
    if (this.pizzeria && isPizza(t.dish)) {
      if (t.phase === "Ticket" || t.phase === "Queued")
        return "Tap a free oven to start the next ticket";
      if (t.phase === "Ready") return "Collect at the lit oven";
      if (t.phase === "Cooking") return "Wait for the oven bell";
    }
    if (this.takeaway && t.dish) {
      if (t.phase === "Ticket") return "Tap the " + t.dish + " station";
      if (t.phase === "Cooking") return t.dish + " is still preparing";
      if (t.phase === "Ready") return "Pick up at " + t.dish;
    }
    if (this.wantsTea(t)) return "Tap Tea, then this guest for +10 tips";
    if (this.sushi && t.capacity === 1 && t.phase !== "Eating")
      return this.stock
        ? "Tap Belt to add the plate"
        : "Tap Kitchen to collect sushi for the belt";
    switch (t.phase) {
      case "Empty":
        if (this.sushi && t.capacity === 2) return "Drag a pair to this booth";
        if (this.takeaway)
          return t === this.tables[0]
            ? "To-go guests line up automatically"
            : "Drag a diner onto this stool";
        return this.counter
          ? "Walk-ins order here automatically"
          : "Drag a waiting party here";
      case "Ticket":
        return "Tap Kitchen to send the ticket";
      case "Ready":
        return this.free ? "Tap Kitchen to pick up the meal" : this.fullHint;
      case "Queued":
        return "Order queued • The chef cooks one dish at a time";
      case "Cooking":
        return "Still cooking • Pick up at Kitchen when ready";
      case "Eating":
        if (
          this.sushi &&
          t.capacity === 1 &&
          (t.plates ?? 0) < this.appetite(t)
        )
          return "They’ll take another plate from the belt";
        return this.moreCourses(t)
          ? "Still eating • Clear dishes for the next course"
          : "Still eating • Collect payment when they finish";
      default:
        return "Wait for the guests to choose their order";
    }
  }
  plan(dest: Target): Stop | string {
    if (typeof dest === "number") {
      const t = this.tables[dest];
      const action = this.action(dest);
      if (!action || !t.party) return this.waitHint(t);
      if (
        (this.takeaway || this.pizzeria) &&
        action === "Serve" &&
        this.activeMeal?.dish !== t.dish
      )
        return "They ordered " + t.dish;
      if (this.needsSpace(dest)) return this.fullHint;
      return {
        dest,
        party: t.party.id,
        action,
        dish: action === "Serve" ? this.activeMeal?.dish : undefined,
      };
    }
    if (dest === "Tea") {
      if (!this.sushi) return "No tea bar here";
      if (this.tea) return "Serve your green tea to a guest asking for it";
      return { dest, action: "Pickup" };
    }
    if (dest === "PrepSushi" || dest === "Belt") {
      if (!this.sushi) return "No sushi belt here";
      if (this.belt.length >= this.beltCapacity)
        return "Belt full • Wait for diners to take a plate";
      if (dest === "PrepSushi") {
        if (this.stock) return "Tap Belt to add the plate";
        if (this.sushiPrep >= 0) return { dest, action: "Pickup" };
        if (this.ingredients < plateCost)
          return "Wait for diners to free up ingredients";
        return { dest, action: "Send" };
      }
      return this.stock
        ? { dest, action: "Send" }
        : "Tap Kitchen to collect a plate first";
    }
    if (isOven(dest)) {
      if (!this.ovens.includes(dest)) return "Oven unavailable";
      const t = this.ovenOrder(dest);
      if (!t)
        return this.kitchenTickets.length
          ? "Bring these tickets to Kitchen"
          : "Take a pizza order first";
      if (t.phase === "Cooking") return "Wait for the oven bell";
      if (t.phase === "Ready" && !this.free && !this.pizzaTickets.length)
        return this.fullHint;
      return {
        dest,
        orderId: t.party!.id,
        action: t.phase === "Ready" ? "Pickup" : "Send",
      };
    }
    if (isPrep(dest)) {
      if (!this.takeaway) return "No prep stations here";
      const t = this.stationOrder(dest);
      if (!t) return "Take a " + dest + " order first";
      if (t.phase === "Cooking") return dest + " is still preparing";
      if (t.phase === "Ready" && !this.free) return this.fullHint;
      return {
        dest,
        orderId: t.party!.id,
        action: t.phase === "Ready" ? "Pickup" : "Send",
      };
    }
    if (this.takeaway) return "Tap the matching prep station";
    if (dest === "Kitchen") {
      if (this.kitchenTickets.length) return { dest, action: "Send" };
      if (this.canCollect) return { dest, action: "Pickup" };
      if (this.pizzaTickets.length) return "Bring pizza tickets to an oven";
      return this.ready.length
        ? this.fullHint
        : "Bring tickets here or collect ready meals";
    }
    if (dest === "Sink")
      return this.has("Dishes")
        ? { dest, action: "Sink" }
        : "Bring dirty dishes here";
    if (!this.equipment.coffee) return "Buy a coffee machine between shifts";
    if (!this.readyCups)
      return "Coffee refilling • " + Math.ceil(this.coffeeRemaining) + "s left";
    if (!this.free) return "Free a tray slot for coffee";
    const limit = this.equipment.coffee === 3 ? 2 : 1;
    if (this.hands.filter((h) => h.type === "Coffee").length >= limit)
      return limit === 2
        ? "Already carrying two cups"
        : "Serve your coffee first";
    return { dest, action: "Coffee" };
  }
  // Validate the original intent, even if a table has since been reseated.
  private valid(stop: Stop) {
    // Tray selection can change while the server is walking.
    if ("party" in stop && this.tables[stop.dest].party?.id !== stop.party)
      return false;
    if ("party" in stop && stop.action === "Coffee")
      return this.action(stop.dest, false) === "Coffee";
    if ("party" in stop && stop.action === "Serve")
      return (
        this.action(stop.dest, true) === "Serve" &&
        (!(this.takeaway || this.pizzeria) ||
          this.tables[stop.dest].dish === stop.dish) &&
        this.hands.some((h) => h.type === "Meal" && h.dish === stop.dish)
      );
    const current = this.plan(stop.dest);
    return (
      typeof current !== "string" &&
      current.action === stop.action &&
      (!("orderId" in stop) ||
        ("orderId" in current && current.orderId === stop.orderId))
    );
  }
  private perform(stop: Stop) {
    if ("party" in stop && stop.action === "Coffee") this.selectCoffee();
    if ("dish" in stop && stop.dish) {
      const meal = this.hands.find(
        (h) => h.type === "Meal" && h.dish === stop.dish,
      );
      if (meal?.type === "Meal") this.selectMeal(meal);
    }
    this.interact(stop.dest);
  }
  // Replay only service transitions, without advancing clocks, scoring the
  // real game, or triggering visual callbacks. This reserves future tray slots.
  forecast(): Game {
    if (!this.stops.length && this.busyTable === -1) return this;
    const future = new Game(this.level, this.equipment);
    future.loyalty = this.loyalty;
    future.pickupLine = this.pickupLine.map((p) => ({ ...p }));
    future.line = this.line.map((party) => ({ ...party }));
    future.choices = [...this.choices];
    future.tables = this.tables.map((t) => ({
      ...t,
      party: t.party && { ...t.party },
    }));
    future.coffeeRemaining = this.coffeeRemaining;
    future.reserveCup = this.reserveCup;
    future.hands = [...this.hands];
    future.selectedMeal = this.selectedMeal;
    future.ready = [...this.ready];
    future.tea = this.tea;
    future.sushiPrep = this.sushiPrep;
    future.stock = this.stock;
    future.loaded = this.loaded;
    future.belt = this.belt.map((plate) => ({ ...plate }));
    future.kitchen = [...this.kitchen];
    future.pizzaQueue = [...this.pizzaQueue];
    if (this.busyTable !== -1) future.finishTimedService(this.busyTable);
    for (const stop of this.stops) {
      if (!future.valid(stop)) continue;
      // A queued pickup waits at the pass until prep finishes.
      if (stop.dest === "PrepSushi" && stop.action === "Pickup")
        future.sushiPrep = 0;
      future.perform(stop);
      if (stop.action === "Clear" || stop.action === "Pay")
        future.finishTimedService(stop.dest);
    }
    return future;
  }
  send(dest: Target) {
    this.ttl = 0;
    if (typeof dest === "number" && this.selected) {
      const t = this.tables[dest];
      if (!this.canSeat(dest))
        return this.message("Drag guests to a free table that fits");
      t.fromBar = this.selected === this.atBar;
      t.from = t.fromBar ? 128 : 92 + this.line.indexOf(this.selected) * 42;
      t.party = this.selected;
      this.restorePatience(t.party, 15, t.x, t.y);
      if (t.fromBar) {
        this.atBar = undefined;
        this.lemonade = false;
      } else this.line.splice(this.line.indexOf(this.selected), 1);
      this.selected = undefined;
      this.started = true;
      this.set(
        t,
        "Walking",
        this.takeaway
          ? (227 - (t.from + 12) + t.x - 45 + 30) / 175
          : 1.2 + (dest % 2) * 0.75,
      );
      return;
    }
    if (this.stops.length >= maxStops)
      return this.message("Queue full • Undo the last stop or let one finish");
    const stop = this.forecast().plan(dest);
    if (typeof stop === "string") return this.message(stop);
    this.stops.push(stop);
    if (this.counter || this.pizzeria) this.started = true;
    this.startNext();
  }
  undo() {
    this.ttl = 0;
    this.stops.pop();
    if (!this.stops.length) {
      this.route = [];
      this.target = undefined;
    }
  }
  private startNext() {
    if (this.target !== undefined || this.busyTable !== -1) return;
    while (this.stops.length && !this.valid(this.stops[0])) {
      this.stops.shift();
      this.message("Skipped a stop that is no longer available");
    }
    if (!this.stops.length) return;
    const dest = this.stops[0].dest;
    if (this.sushi && typeof dest === "number" && dest >= 4) {
      // Reach booths around the end of the belt, never through the counter.
      this.route = [
        { x: this.tables[dest].x + (dest === 4 ? 56 : -56), y: 207 },
      ];
      if (this.server.y < 180)
        this.route.unshift({ x: 385, y: 95 }, { x: 385, y: 188 });
    } else if (this.counter) {
      // The service side of the counter is one unobstructed aisle.
      this.route = [
        typeof dest === "number"
          ? { x: this.tables[dest].x, y: this.sushi ? 95 : 120 }
          : {
              x: this.stationX(dest),
              y: this.sushi ? 95 : this.takeaway ? 118 : 103,
            },
      ];
      if (this.sushi && this.server.y > 95) {
        this.route.unshift({ x: 385, y: 188 }, { x: 385, y: 95 });
      }
    } else if (typeof dest === "number") {
      const t = this.tables[dest];
      this.route = [{ x: dest % 2 ? 300 : 228, y: t.y + 13 }];
    } else {
      this.route = [{ x: this.stationX(dest), y: 103 }];
      // Already on the counter aisle? Move straight to the chosen station.
      if (this.server.y !== 103) this.route.unshift({ x: 264, y: 103 });
    }
    // Return along the counter before entering the central aisle.
    if (
      !this.counter &&
      typeof dest === "number" &&
      (this.server.x < 228 || this.server.x > 300)
    )
      this.route.unshift({ x: 264, y: 103 });
    this.target = dest;
  }
  drop(type: Item["type"], i?: number) {
    this.hands = this.hands.filter(
      (h) => h.type !== type || (i !== undefined && h.table !== i),
    );
    if (this.selectedMeal && !this.hands.includes(this.selectedMeal))
      this.selectedMeal = undefined;
  }
  private submitTickets(tickets: Ticket[], queue: number[]) {
    for (const h of tickets) {
      this.set(this.tables[h.table], "Queued");
      queue.push(h.table);
      this.drop("Ticket", h.table);
    }
  }
  interact(dest: Target) {
    if (dest === "Tea" || dest === "PrepSushi" || dest === "Belt") {
      const plan = this.plan(dest);
      if (typeof plan === "string") return this.message(plan);
      if (dest === "Tea") this.tea = true;
      else if (dest === "Belt") this.loadPlate();
      else if (plan.action === "Send") this.sushiPrep = this.sushiPrepSeconds;
      else if (this.sushiPrep === 0) {
        this.sushiPrep = -1;
        this.stock = 1;
      }
      return;
    }
    if (isOven(dest)) {
      const plan = this.plan(dest);
      if (typeof plan === "string") return this.message(plan);
      // Either oven accepts all pizza tickets, including during pickup.
      // Other dishes stay on the tray until the next kitchen visit.
      this.submitTickets(this.pizzaTickets, this.pizzaQueue);
      const t = this.ovenOrder(dest)!;
      if (plan.action === "Send") {
        this.pizzaQueue.shift();
        const seconds = t.dish === "Mushroom" ? 4 : 3.5;
        this.set(
          t,
          "Cooking",
          this.pace * seconds * (1 - 0.15 * this.equipment.stove),
        );
        t.oven = dest;
      } else {
        const table = this.tables.indexOf(t);
        this.set(t, "Serve");
        this.hands.push({ type: "Meal", dish: t.dish!, table });
      }
      return;
    }
    if (isPrep(dest)) {
      const plan = this.plan(dest);
      if (typeof plan === "string") return this.message(plan);
      const t = this.stationOrder(dest)!;
      if (plan.action === "Send") {
        this.set(
          t,
          "Cooking",
          this.pace * prepSeconds[dest] * (1 - 0.15 * this.equipment.stove),
        );
      } else {
        const table = this.tables.indexOf(t);
        this.ready = this.ready.filter((i) => i !== table);
        this.set(t, "Serve");
        this.hands.push({ type: "Meal", dish: dest, table });
      }
      return;
    }
    if (this.takeaway && typeof dest === "string") return;
    if (dest === "Sink") {
      this.drop("Dishes");
      return;
    }
    if (dest === "Coffee") {
      if (typeof this.plan(dest) === "string") return;
      this.cups++;
      this.reserveCup = this.readyCups === 2;
      if (!this.coffeeRemaining) this.coffeeRemaining = this.brewSeconds;
      this.hands.push({ type: "Coffee", table: -1 });
      this.selectCoffee();
      return;
    }
    if (dest === "Kitchen") {
      this.submitTickets(this.kitchenTickets, this.kitchen);
      this.startCooking();
      while (this.free && this.ready.length) {
        const table = this.ready.shift()!;
        const t = this.tables[table];
        this.set(t, "Serve");
        this.hands.push({ type: "Meal", dish: t.dish!, table });
      }
      return;
    }
    const t = this.tables[dest],
      p = t.party,
      a = this.action(dest);
    if (!p || !a) return;
    if (
      a === "Serve" &&
      ((!(this.takeaway || this.pizzeria) && t.phase !== "Serve") ||
        t.dish !== this.activeMeal?.dish)
    ) {
      this.message("Wrong dish • They ordered " + t.dish + ". Try again!");
      return;
    }
    if (a === "Tea") {
      this.tea = false;
      p.teaServed = true;
      this.tips += 10;
      this.score += 10;
      this.message("Green tea • +10 tips");
      this.restorePatience(p, 25, t.x, t.y);
      return;
    }
    if (a === "Coffee") {
      this.hands.splice(
        this.hands.findIndex((h) => h.type === "Coffee"),
        1,
      );
      if (this.combo(t)) {
        p.comboCoffee = true;
        this.message(
          t.phase === "Eating" || t.phase === "Pay"
            ? "Breakfast complete • +12 tips"
            : "Coffee served • Plate still needed",
        );
      }
      p.tipCap = Math.min(p.tipCap ?? 100, p.patience);
      this.restorePatience(p, 38, t.x, t.y);
      return;
    }
    if (a === "Pay") {
      // Table timers run in shift time. Payment takes one real second at any pace.
      this.set(
        t,
        "Paying",
        this.pace * (1 - (this.equipment.reader || 0) * 0.25),
      );
      return;
    }
    if (a === "Clear") {
      this.set(t, "Clearing", this.clearTime(t));
      return;
    }
    this.completeService(dest, a);
  }
  private clearTime(t: Table) {
    return (
      (this.counter ? 0.65 : t.party?.personality === "family" ? 1.95 : 1.25) *
      (this.equipment.washer ? 0.6 : 1)
    );
  }
  private platesReady(t: Table) {
    if (this.autoCollect) this.set(t, "Clearing", this.clearTime(t));
    else this.set(t, "Clear");
  }
  private finishTimedService(i: number) {
    this.completeService(
      i,
      this.tables[i].phase === "Paying" ? "Pay" : "Clear",
    );
  }
  private completeService(
    dest: number,
    a: "Order" | "Serve" | "Pay" | "Clear",
  ) {
    const t = this.tables[dest],
      p = t.party!;
    if (this.level > 0) {
      this.chain = this.last === a ? Math.min(4, this.chain + 1) : 1;
      this.best = Math.max(this.best, this.chain);
      this.last = a;
    }
    let points = 10 * Math.max(1, this.chain);
    if (a === "Order") {
      if (!this.takeaway)
        this.hands.push({ type: "Ticket", dish: t.dish!, table: dest });
      this.set(t, "Ticket");
    }
    if (a === "Serve") {
      // Each carried portion still accounts for one open ticket. If we serve
      // another guest first, move their remaining work, never their patience.
      if ((this.takeaway || this.pizzeria) && t.phase !== "Serve") {
        const source = this.activeMeal!.table;
        const other = this.tables[source];
        this.set(other, t.phase, t.time);
        other.duration = t.duration;
        this.ready = this.ready.map((i) => (i === dest ? source : i));
        if (this.pizzeria) {
          other.oven = t.oven;
          other.burnRemaining = t.burnRemaining;
          other.burnt = t.burnt;
          this.kitchen = this.kitchen.map((i) => (i === dest ? source : i));
          this.pizzaQueue = this.pizzaQueue.map((i) =>
            i === dest ? source : i,
          );
          this.hands = this.hands.map((h) =>
            h.type === "Ticket" && h.table === dest
              ? { ...h, table: source }
              : h,
          );
        }
        this.drop("Meal", source);
      } else this.drop("Meal", dest);
      this.ttl = 0;
      const extra =
        p.personality === "retired"
          ? 2
          : p.personality === "influencer"
            ? 1.5
            : 0;
      if (this.takeaway && dest === 0) this.set(t, "Pay");
      else this.set(t, "Eating", (this.counter ? 2 : 3 + p.size) + extra);
    }
    if (a === "Pay") {
      const base = Math.round(Math.min(p.patience, p.tipCap ?? 100) * 0.3);
      let tip = base + (this.equipment.decor ? 5 : 0);
      const low = Math.min(p.lowest ?? 100, p.patience);
      let bonus: number | undefined;
      switch (p.personality) {
        case "students":
          tip -= Math.round(base * 0.3);
          bonus = this.chain >= 2 ? 12 : 0;
          break;
        case "critic":
          bonus = low >= 60 ? 25 : 0;
          break;
        case "influencer":
          bonus =
            2 * repairs.filter((r) => this.equipment[r.id]).length +
            (this.equipment.finishes?.length ?? 0) +
            (this.equipment.decor ? 4 : 0) +
            (this.equipment.layout?.filter(Boolean).length ?? 0);
          break;
        case "regular":
          bonus = this.loyalty * 5;
          this.loyalty = Math.max(
            0,
            Math.min(3, this.loyalty + (low >= 50 ? 1 : -1)),
          );
          break;
        case "birthday":
          bonus = 15;
          break;
        default:
          if (p.fast) bonus = base;
      }
      if (p.comboCoffee && this.combo(t)) bonus = (bonus ?? 0) + 12;
      if (bonus !== undefined) {
        tip += bonus;
        const kind = p.personality ?? "business"; // legacy impatient diners
        this.bonuses[kind] = (this.bonuses[kind] ?? 0) + bonus;
      }
      points += p.size * 35 + tip;
      this.tips += tip;
      this.served++;
      this.reviews.push(
        paidReview(p, this.equipment, this.courseCount(t), bonus),
      );
      this.onPayment(t, bonus);
      if (this.takeaway) {
        t.party = undefined;
        this.set(t, "Empty");
        this.fillCounter();
      } else this.platesReady(t);
    }
    if (a === "Clear") {
      if (!this.autoWash) this.hands.push({ type: "Dishes", table: dest });
      if (this.moreCourses(t)) {
        t.course = (t.course ?? 1) + 1;
        this.restorePatience(p, 30, t.x, t.y);
        this.set(t, "Order");
      } else {
        t.party = undefined;
        this.set(t, "Empty");
        if (this.counter) this.fillCounter();
      }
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
      p.patience -
        dt *
          (this.shift.patience ??
            (this.level === 0 && this.arrivals >= 2
              ? 2
              : patienceRates[this.level])) *
          (p.fast
            ? 1.45
            : p.personality === "retired"
              ? 0.65
              : p.personality === "family" && p.patience < 50
                ? 1.35
                : 1),
    );
    p.lowest = Math.min(p.lowest ?? 100, p.patience);
    if (p.patience > 0) return false;
    if (p.personality === "regular")
      this.loyalty = Math.max(0, this.loyalty - 1);
    this.lost++;
    this.reviews.push(
      walkout(
        p,
        this.tables.some((t) => t.party === p),
      ),
    );
    this.score = Math.max(0, this.score - 30);
    this.message("Walkout • −30");
    if (this.selected === p) this.selected = undefined;
    return true;
  }
  update(dt: number) {
    this.ttl -= dt;
    if (this.done) return;
    if (!this.started) {
      // The first guest can arrive before the first tap. Keep the clock,
      // patience and subsequent arrivals frozen until service begins.
      if (this.counter) {
        for (const t of this.tables) {
          if (t.phase === "Walking" && (t.time -= dt) <= 1e-8)
            this.set(t, this.sushi && t.capacity === 1 ? "Hungry" : "Order");
        }
      }
      return;
    }
    this.elapsed += dt;
    if (this.sushiPrep > 0) {
      this.sushiPrep -= dt / this.pace;
      if (this.sushiPrep < 1e-8) this.sushiPrep = 0;
    }
    // The refill lasts the same amount of active play time on every shift.
    if (this.coffeeRemaining > 0) {
      this.coffeeRemaining -= dt / this.pace;
      if (this.coffeeRemaining < 1e-8) {
        if (this.equipment.coffee === 3 && !this.reserveCup) {
          this.reserveCup = true;
          this.coffeeRemaining += this.brewSeconds;
        } else {
          this.reserveCup = false;
          this.coffeeRemaining = 0;
        }
      }
    }
    if (
      this.arrivals < this.shift.sizes.length &&
      this.elapsed >= this.arrivalTime(this.arrivals)
    )
      this.arrive();
    // Let guests wait longer for multi-course tables and the late café rushes.
    const waitingTime =
      this.equipment.venue === 1 && this.level >= 6
        ? dt * 0.6
        : dt / this.courses;
    // Count only time the player can influence, excluding cooking and eating.
    const waiting = (p: Party) => {
      p.wait = (p.wait ?? 0) + dt;
      if (
        !this.tables.some((_, i) => this.fits(i, p)) &&
        this.tables.some(
          (t) =>
            t.phase === "Clear" && !this.moreCourses(t) && t.capacity >= p.size,
        )
      )
        p.blocked = (p.blocked ?? 0) + dt;
    };
    this.pickupLine.forEach(waiting);
    this.pickupLine = this.pickupLine.filter(
      (p) => !this.decay(p, waitingTime),
    );
    this.line.forEach(waiting);
    if (this.atBar) waiting(this.atBar);
    this.line = this.line.filter((p) => !this.decay(p, waitingTime));
    if (
      this.atBar &&
      this.decay(this.atBar, waitingTime * (this.lemonade ? 0.5 : 1))
    ) {
      this.atBar = undefined;
      this.lemonade = false;
    }
    // Start the next order after the tick so table position cannot change cook time.
    this.tables.forEach((t, i) => {
      if (!t.party) return;
      if (
        t.time <= 0 &&
        t.phase !== "Queued" &&
        (t.phase !== "Clear" || this.moreCourses(t))
      )
        t.party.wait = (t.party.wait ?? 0) + dt;
      if (t.burnRemaining !== undefined) {
        t.burnRemaining -= dt / this.pace;
        if (t.burnRemaining <= 1e-8) {
          this.pizzaQueue.push(i);
          this.set(t, "Queued");
          t.burnt = true;
          this.message("Pizza burnt • Remake table " + (i + 1) + " for free");
        }
      }
      if (t.time > 0) {
        t.time -= dt;
        if (t.time <= 1e-8) {
          if (t.phase === "Walking") {
            if (this.sushi && t.capacity === 1) this.set(t, "Hungry");
            else if (this.counter) this.set(t, "Order");
            else this.set(t, "Reading", 1 + t.party.size * 0.5);
          } else if (t.phase === "Reading") this.set(t, "Order");
          else if (t.phase === "Eating") {
            if (
              this.sushi &&
              t.capacity === 1 &&
              (t.plates ?? 0) < this.appetite(t)
            )
              this.set(t, "Hungry");
            else if (this.moreCourses(t)) this.platesReady(t);
            else this.set(t, "Pay");
          } else if (t.phase === "Clearing" || t.phase === "Paying")
            this.finishTimedService(i);
          else if (t.phase === "Cooking") {
            this.set(t, "Ready");
            if (t.oven) {
              if (this.level > 0) t.burnRemaining = burnSeconds;
              this.onOvenReady(t.oven);
            } else {
              this.kitchen = this.kitchen.filter((index) => index !== i);
              this.ready.push(i);
            }
          }
        }
      } else if (
        (t.phase !== "Clear" || this.moreCourses(t)) &&
        this.decay(t.party, dt)
      ) {
        this.cancelOrder(i);
        if (this.target === i) {
          this.target = undefined;
          this.route = [];
        }
        for (let j = this.stops.length - 1; j >= 0; j--)
          if (this.stops[j].dest === i) this.stops.splice(j, 1);
        this.set(t, "Empty");
        t.party = undefined;
      }
    });
    if (this.sushi && this.belt.length) this.advanceBelt(dt / this.pace);
    if (this.counter) this.fillCounter();
    if (this.kitchen.length) this.startCooking();
    this.startNext();
    const next = this.route[0];
    if (next) {
      const s = this.server,
        dx = next.x - s.x,
        dy = next.y - s.y,
        d = Math.hypot(dx, dy),
        step = dt * 185 * (1 + (this.equipment.shoes ?? 0) * 0.1);
      if (d <= step) {
        Object.assign(s, next);
        // Keep the pickup in the queue, including its route, until the
        // chef finishes. Undo and saving work while waiting at the pass.
        if (!(
          this.target === "PrepSushi" &&
          this.stops[0].action === "Pickup" &&
          this.sushiPrep > 0 &&
          this.route.length === 1
        ))
          this.route.shift();
        if (!this.route.length) {
          const stop = this.stops.shift()!;
          this.target = undefined;
          if (this.valid(stop)) this.perform(stop);
          else this.message("Skipped a stop that is no longer available");
          this.startNext();
        }
      } else {
        s.x += (dx * step) / d;
        s.y += (dy * step) / d;
      }
    }
    this.done =
      this.arrivals === this.shift.sizes.length &&
      !this.line.length &&
      !this.pickupLine.length &&
      !this.atBar &&
      this.tables.every((t) => !t.party) &&
      !this.has("Dishes");
  }
}
