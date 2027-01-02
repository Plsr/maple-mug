# Maple & Mug roadmap

[The current game](../README.md) has eight restaurants, 80 shifts and a four-stop Grand Tour. The four remaining additions would bring the total to **12 restaurants and up to 120 shifts** if each earns a full ten-shift chapter.

## Feature status

**3 complete · 2 partial · 5 planned** across the ten original priorities. The order below follows the original brainstorm. The [restaurant release order](#eight-releases-one-at-a-time) is separate.

| Priority | Feature | Status | Shipped or remaining work | Impact | Effort |
| --- | --- | --- | --- | --- | --- |
| 1 | Guest personalities | Complete | All eight types, guide, loyalty and bonus feedback shipped in [#27](https://github.com/Plsr/maple-mug/pull/27). | Very high | Medium |
| 2 | Tiered upgrades | Complete | Two-stage room projects shipped in [#28](https://github.com/Plsr/maple-mug/pull/28). [Equipment tiers and portable upgrades](#upgrade-paths) are playable. | Very high | Medium |
| 3 | Special shifts and events | Planned | Add [event-specific rules and surprises](#special-shifts-and-surprises) beyond the existing rushes and multi-course shifts. | Very high | Medium |
| 4 | Reputation and reviews | Complete | Each restaurant has [guest reviews and a five-shift rating](../README.md#reputation-and-reviews). | High | Medium |
| 5 | Interior customization | Partial | Projects, furnishings and room comparisons are live. [Style choices, naming and a photo album](#making-a-room-your-own) remain. | High | High |
| 6 | Endless mode | Planned | Add [escalating waves and temporary perks](#endgame). | Very high | Medium |
| 7 | Staff | Planned | Let players [hire and assign helpers](#staff-and-ownership). | Very high | High |
| 8 | More restaurants | Partial | [Sunny Side](../README.md#sunny-side), [Taco Truck](../README.md#taco-truck), [Little Italy](../README.md#little-italy) and [Sakura Sushi](../README.md#sakura-sushi) are playable. The Old Oak is next in the [release order](#eight-releases-one-at-a-time). | Very high | High |
| 9 | Daily challenges | Planned | Give everyone [the same daily setup and target](#endgame). | High | Medium |
| 10 | Restaurant empire | Planned | Add [managers, passive income and reinvestment](#staff-and-ownership). | High | High |

[Prestige](#endgame) remains a separate endgame idea outside the original ten priorities.

## How the map grows

Keep the existing route from Penny’s through Maple & Mug and Harbor Grill to Moonrise. Give each location two nearby businesses that players can buy after winning its finale. For example, a player who finishes Penny’s can save for Maple & Mug, open Sunny Side or try takeaway at Taco Truck. Buying one keeps the other choices open.

Give every restaurant a permanent storefront on the same town map. Tap any location directly to see its service style, price and unlock condition. Keep display order separate from save slots.

| Finish | Original route | Additional purchase options |
| --- | --- | --- |
| Penny’s | Maple & Mug | Sunny Side and Taco Truck |
| Maple & Mug | Harbor Grill | Little Italy and Sakura Sushi |
| Harbor Grill | Moonrise | The Old Oak and Sunset Beach |
| Moonrise | Grand Tour after all four original finales | The Dining Car and Grand Royale |

The player carries coins and keeps each room’s equipment, repairs and best scores. Start each purchase with a worn room and a clear visual goal. Keep paid replays available. Test each buy-in against the cost of the next main restaurant so a side trip never strands the player. Preserve the original Grand Tour and its records. A separate twelve-stop tour could be a later reward.

## Eight releases, one at a time

The order below is a recommendation. Sunny Side reuses counter service and coffee refills to introduce breakfast combos. Each linked issue has its own layout, capacity, shift progression and playtest question.

### 1. [Sunny Side #18](https://github.com/Plsr/maple-mug/issues/18)

**Playable · Easy · After Penny’s · 85 coins**

Morning light falls across butter-yellow tiles, chrome stools and a fogged window overlooking a bus stop. Repair the griddle hood and striped awning, then watch the sun catch a polished six-seat counter.

Grow from two stools to six. Start with pancakes and eggs, then pair plates with coffee. Commuters value a complete breakfast before their bus. Reuse the coffee refill timer and show both items on one ticket.

*Do you use the last tray slot for a refill or a new breakfast?*

### 2. [Taco Truck #19](https://github.com/Plsr/maple-mug/issues/19)

**Playable · Medium · After Penny’s · 95 coins**

A dented turquoise van parks beneath a freeway mural. Roll up the serving hatch, repaint the menu board and hang warm bulbs over a fold-out pickup shelf. Customers queue along the curb.

The pickup line advances to one window. Drag solo diners onto two to five stools. One operator takes orders and runs three timed stations for tacos, salad and nachos. Collect payment immediately for takeaway and after the meal for dine-in guests.

*Do you seat a waiting diner or finish a pickup order to advance the line?*

### 3. [Little Italy #20](https://github.com/Plsr/maple-mug/issues/20)

**Playable · Medium · After Maple & Mug · 160 coins**

A narrow brick storefront opens onto red gingham tables and a tiled oven. Patch the cracked mosaic, replace soot-darkened lamps and uncover a second glowing oven mouth.

Grow from two family tables to four. The kitchen prepares salads, pasta and birthday cakes. Bake margheritas and mushroom pizzas in the oven. Buy a second oven for 100 coins to bake in parallel. From shift two, the bell starts an eight-second pickup countdown for pizzas. Miss it and the same order returns for a free remake.

*Do you load both ovens now or stagger them so you can also take payment?*

### 4. [Sakura Sushi #21](https://github.com/Plsr/maple-mug/issues/21)

**Playable · Medium · After Maple & Mug · 180 coins**

A pale cedar counter wraps around a loop of small ceramic plates. Paper lanterns reflect in a rain-streaked shopfront. Restore the lacquer, replace chipped plates and bring the belt back to life section by section.

Begin with two belt seats and grow to four plus two small booths. Serve rolls, nigiri and miso soup. Solo diners take two or three small plates from a shared conveyor. Tap Kitchen once per plate and serve optional green tea while the chef rolls sushi and loads the belt. Each plate ties up 2 of the 10 shift coins until a diner takes it. Win to keep the balance. Collect one payment per diner. Booth guests use familiar tray delivery.

*Do you stock the loop before the next rush or serve a booth first?*

### 5. [The Old Oak #22](https://github.com/Plsr/maple-mug/issues/22)

**Hard · After Harbor Grill**

An old neighborhood pub has a warped oak bar, amber windows and a cold fireplace. Restore brass taps, relight the hearth and fill the walls with framed team photos.

Expand from two snug tables to four, including a long shared bench for one large party. Serve pies, cider and lemonade. Groups linger and may ask for another round. Reuse the course system and keep a single running bill.

*Accept a profitable extra round or close the tab to seat a waiting group?*

### 6. [Sunset Beach #23](https://github.com/Plsr/maple-mug/issues/23)

**Hard · After Harbor Grill**

A sun-bleached boardwalk café faces animated surf. Sand drifts across the deck, umbrellas flap and the sky turns coral at closing. Repair the decking and unfurl a striped canopy over exposed tables.

Start with two sheltered tables and add two terrace tables. Serve grilled fish, fruit and iced drinks. Families prefer shade. Use normal drag seating and mark exposed seats with a weather icon and countdown.

*Fill the terrace now or hold a sheltered table for a large group before the shower?*

### 7. [The Dining Car #24](https://github.com/Plsr/maple-mug/issues/24)

**Hard · After Moonrise**

Narrow booths flank a brass-trimmed aisle. Fields slide past the windows, lamps come on in tunnels and station signs drift into view. Restore velvet seats and a clock above the galley.

Expand from two booths to four. Serve soup, roast dinners and tarts. Tickets show each party’s destination. Use the existing multi-course flow, with station departures adding a shared deadline for some passengers.

*Finish dessert for a high-tipping table or settle two bills before the next platform?*

### 8. [Grand Royale #25](https://github.com/Plsr/maple-mug/issues/25)

**Expert · After Moonrise**

A midnight supper club overlooks a casino floor. Art deco arches, emerald booths and a brass dessert cart frame the dining room. Repair the chandelier and open a velvet-rope alcove for the final gala.

Grow from two dining tables to four, including one reservable booth. Serve seafood starters, steak and elaborate desserts. VIPs have visible arrival windows and course preferences. Regular diners still matter to the score.

*Hold the booth for a reservation or fit in a walk-in who might finish in time?*

## What each release needs

1. **Prototype one shift.** Use the shared kitchen, tray, patience, payment and cleanup rules. Add the venue’s special behavior only where needed. Compare it with the original restaurant in [issue #8](https://github.com/Plsr/maple-mug/issues/8). Ask players which decision they changed during a rush.
2. **Prove the economics.** Teach the mechanic in a quiet opening, introduce a complication midway and test a busy finale with basic and upgraded equipment. Start with the existing repair milestones and six-coin bonus per repair. Check that improvements feel worthwhile before the next purchase.
3. **Protect existing progress.** Saves store progress by index. Append new venues without reordering earlier ones, set the branch prerequisite in `src/career.ts` and keep the original Grand Tour on `mainRoute`. Migrate old saves without moving purchases or scores. Test active shifts, shop receipts and tours.
4. **Review the experience.** Check touch and mouse input, small-screen labels, walkouts, saved timers and duplicate payments. Share a preview and screenshots of the starting and restored rooms. Decide whether to expand the prototype to ten shifts after the playtest.

## Feature details

### Guests and reputation

**Complete.** The [guest guide](../README.md#meet-the-guests) covers the eight playable personalities. Try them together in Full House with `?demo=guests` on a preview build.

| Guest | Behavior and decision |
| --- | --- |
| Businessperson | Short patience and strong tips reward fast service. |
| Retired couple | Patient diners eat slowly. Seat them early or save the table for the rush. |
| Family | Restless children and extra dishes make cleanup timing important. |
| Students | Groups with modest tips reward efficient service chains. |
| Influencer | Takes photos before eating and values the room’s appearance. |
| Food critic | Judges the whole visit, from waiting time through payment. |
| Regular | Returns across shifts and remembers good service. |
| Birthday party | Requests cake after dinner. Leave time for an extra course. |

#### Reputation and reviews

**Complete.** Guests comment on real service events and the state of the room. Each review includes one practical tip. The [review board](../README.md#reputation-and-reviews) keeps the last five finished shifts per venue. Try `?demo=reviews` on a preview build.

**Future idea.** Higher reputation could attract wealthier guests or unlock menu items, events and upgrades. The current rating has no effect on progression.

### Upgrade paths

- [x] Give each restaurant four repairs with a second, optional finish for each. All 64 projects are available through the [Projects shop](../README.md#restaurant-row). Players can buy each repair when they can afford it and then save for its finish.
- [x] Add three tiers for each of the six [equipment upgrades](../README.md#equipment).

Shoes and trays travel between venues. Other equipment stays in the room. Existing half-second readers start at tier two. See the [balance tests](equipment/balance.md).

| Upgrade | First tier | Second tier | Third tier |
| --- | --- | --- | --- |
| Shoes | 10% faster | 20% faster | 30% faster |
| Tray | 3 items | 4 items | 5 items |
| Card reader | 0.75 seconds | 0.5 seconds | 0.25 seconds |
| Dishwasher | Quicker cleanup | Automatic washing | Automatic collection |
| Stove | Faster cooking | Second cooking slot | Third cooking slot |
| Coffee machine | 20s brew | 15s brew | Two cups in reserve |

Comfortable chairs could slow seated patience loss. Benches help the line, air conditioning helps in hot weather and a jukebox periodically restores patience. Better lighting could improve tips, a children’s corner could calm families and luxury tableware could raise spending by wealthy guests.

### Special shifts and surprises

- **Scheduled shifts** could include a concentrated lunch rush, couples on Valentine’s Day, a kids-eat-free cleanup challenge, a food festival, opening night with critics, synchronized courses for a private party and drinks during happy hour.
- **Unexpected events** could include a dishwasher failure, a rainstorm driving people inside, a spill, a tour bus, a surprise VIP or a temporary power outage. Warn players, show a response and allow recovery. Test that an unlucky event cannot make the advertised goal impossible.

### Staff and ownership

A limited staffing budget makes hiring a choice. A busboy clears and carries dishes, a host seats groups, a barista handles drinks, an assistant chef cooks in parallel and a junior waiter takes selected tasks. Give staff individual looks and skills. Check that players still have rewarding work to do after hiring.

Later, managers could generate passive income in completed venues. Test a cap and compare the earnings with an active shift before letting that income affect buy-ins.

### Making a room your own

- [x] Restore rooms with venue-specific flooring, windows, lighting and rugs. Preview changes before buying and compare Opening day with Today.
- [x] Let players place, move, swap and sell furnishings such as plants, lamps and aquariums.
- [ ] Let players name a restaurant and choose between rustic, retro, modern, industrial, luxury and botanical styles. Offer alternative flooring, wallpaper, counters, chairs, tablecloths, lighting, exterior signs and uniforms.
- [ ] Animate the before-and-after transition and preserve milestones in a photo album.

### Endgame

- **Endless service** brings escalating waves to any owned room. Every few waves, pick one of three temporary perks. Candidates include 20% faster eating, double tips, another tray slot, free coffee for every fifth guest and occasional instant cooking.
- **Daily challenges** give everyone the same setup. Try “Penny’s Panic” with six stools, 25 diners, no reader, double tips and a 2,000-point target. Consider leaderboards once scoring is comparable.
- **Prestige** offers an opt-in new career with permanent perks, exclusive decorations and more demanding guests. Protect the original career and explain exactly what resets.
- **Restaurant empire** gives finished venues a continuing role through managers and reinvestment.

### Small improvements worth keeping

- [x] Reward consecutive service actions and show the chain multiplier.
- [x] Animate steam during cooking.
- [x] Track achievements in the Hall of Fame for completing restaurants, restoring rooms and collecting stars.
- [x] Show guest bonuses at payment and include the bonus total in the shift receipt.
- [ ] Add a full pre-shift briefing and expand the receipt into a detailed service report.
- [ ] Animate coins traveling to the balance and celebrate perfect shifts.
- [ ] Add guest reactions or speech bubbles, weather outside the windows and daylight changes during service.
- [ ] Add collectible trophies, unlockable uniforms and optional fast-forward during quiet periods.

## Questions for the next design session

- Should side venues open after a finale or earlier, when a player needs a change of pace?
- Which skills travel with the player without making a worn new restaurant too easy?
- Does Sunny Side feel different enough when coffee is optional, or should a few breakfast tickets require it?
- When does a short specialty chapter work better than ten shifts?
