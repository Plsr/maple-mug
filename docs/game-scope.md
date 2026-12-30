# Game scope and roadmap

This document tracks decisions for our game.

## Stage 1 — First playable

### Your decisions from the interview

| Question | Answer |
| --- | --- |
| 1. Art direction | B · Cozy 2D pixel art inspired by Stardew Valley. The later camera decision resolves the initial isometric suggestion. |
| 2. Technology | Phaser and TypeScript for the browser. |
| 3. Perspective | A · Three-quarter top-down with a fixed camera. |
| 4. Devices | C · Desktop, tablet and phone. Mouse and touch offer the same actions. |
| 5. Orientation | Landscape only. Keep the same restaurant geometry across screens. |
| 6. Server controls | A · Tap a target to walk there and perform its contextual action. |
| 7. Action queue | Tap up to five stops including the current walk. The server follows the numbered strip in order. Undo removes the newest stop, including an unfinished walk if it is the only one left. Clearing already in progress finishes before the next stop. |
| 8. Seating | Drag a waiting party to a highlighted table large enough for it or to the juice bar. Drag guests from the bar to a table. |
| 9. Escort | A · Guests walk to their assigned table independently. Seating never interrupts the server. |
| 10. Line order | B · Any waiting party can go first. Others lose patience with time, with no extra penalty for being skipped. |
| 11. Line capacity | A · Four waiting parties. Additional arrivals leave immediately. The only cost is the missed sale. |
| 12. Table sizes | B · Two two-seat and two four-seat tables. Parties of one or two can use either size. Three or four require a large table. One party per table, with no sharing. |

### Implementation decisions I made

These are editable defaults for the first playtest. Numbers continue from the interview. Change the [simulation](../src/game.ts) for rules and tuning, the [scene](../src/main.ts) for controls and feedback, or the [artwork](../src/art.ts) for the room and characters.

| Question | Decision and reason |
| --- | --- |
| 13. How do groups order? | C · One dish, ticket, bill and cleanup per party. Each party chooses a burger, pizza, salad or cake. Active orders have distinct pictures. Larger groups take longer and pay more, keeping interactions manageable on touchscreens. |
| 14. How long do tasks take? | All times are simulation seconds. The game advances 0.60 simulation seconds per real second in shift 1, increasing by 0.04 each shift to 0.88 in shift 8. For a party of N, reading takes 1 + 0.5N seconds, cooking 2 + 0.7N and eating 3 + N. The chef cooks one dish at a time in ticket submission order. |
| 15. What can the server carry? | Two slots, one item per slot. A kitchen visit submits all tickets and collects the oldest ready meals first until full. Match the highlighted meal to the table picture or tap another meal to select it. Wrong deliveries keep the meal and earn no points. Clearing takes 1.25 seconds. One sink visit drops all dishes. |
| 16. How does routing work? | Use a central aisle with a cross aisle at the counter. Actions resolve on arrival. Invalid requests show a hint and preserve the current route. Assigning a party reserves its table immediately. Releasing outside a valid destination cancels seating. |
| 17. How does patience work? | Each party starts at 100. Loss per simulation second across shifts 1–8 is 1.2 (2 after the second arrival), 2.8, 3.1, 3.4, 3.6, 4, 4.2 and 4.4. On shifts 7 and 8, parties waiting in line or at the juice bar lose patience at 60% of the service rate. Lemonade halves that waiting rate again. Only waiting in line or for service costs patience. Walking, reading, cooking and eating are safe. At zero, the group leaves, its items disappear and the score falls by 30 with a floor of zero. |
| 18. How are guests different? | From shift 5 every third party starting with the second is impatient, marked !. They lose patience 45% faster and tip double. This creates a reason to seat guests out of order. |
| 19. What is the recovery tool? | The coffee machine is available to buy after shift 4. Coffee is free. The machine takes 30 seconds of active play to refill after pickup. Serving caps the party’s tip at the pre-refill level. Carry at most one. Give it to a seated party reading, ordering, awaiting kitchen service or requesting payment for up to 38 patience. Coffee takes priority unless matching a meal at a table waiting for food. |
| 20. How is service scored? | Taking an order, serving a meal, collecting payment and clearing earn 10 each before chains. Tap once to collect payment at the table. The server spends one second there, or half a second with a card reader. Guests keep their remaining patience during payment. The route resumes once payment completes. Payment adds 35 per guest and a tip of 30% of remaining patience rounded to the nearest integer, doubled for impatient guests. |
| 21. How do chains work? | From shift 2, repeating a scored task increases its multiplier to a maximum of 4×. Changing scored tasks resets it to 1×. Station visits and seating preserve it. Plan repeated actions to build a chain. |
| 22. When does time run? | Seat the first party to start. The closing clock counts down in real seconds until the final scheduled arrival. Service continues after closing. Help, pause, portrait orientation and a hidden tab suspend play. Returning from a hidden tab requires resuming. |
| 23. How does a shift end? | Finish all arrivals, resolve every party and wash the last dishes. Meet or exceed the goal to advance. The summary shows score, tips, served parties, walkouts and turned-away groups. Retry freely. After a loss, players can retry or choose a completed shift to earn more coins. After a win, visit the upgrade shop. Shift 8 can be replayed. Reloading restores the shop or the current shift from local storage. |
| 24. How does the room fit? | Maple & Mug uses a single 16:9 room with a left waiting area, top service counter and central tables. The Projects tab offers the roof (55 coins), windows (95), floor (150) and rugs (50) independently of seating. Scale uniformly with margins and show a rotation prompt in portrait. |
| 25. What feedback is available? | Highlight fitting tables, label requests, show hearts and timers, display both carrying slots and provide a contextual hint. Use animated steps, floating point awards, brief synthesized sounds and a mute control. Music starts after the first tap. |
| 26. How is it built? | Vite with Phaser 3 and a separate TypeScript simulation. Draw original pixel art and the HUD in the same canvas to keep touch targets aligned. HTML and CSS handle page sizing and the rotation prompt. |
| 27. What counts as playable? | Complete a full service cycle with either input, play eight winnable shifts, retry, pause and inspect results. Test whether a second attempt improves through better scheduling. Human difficulty tuning remains open. |

### Shift tuning

| Shift | Required tables | Parties | Arrival gaps in seconds (early → late) | Goal | Purchase available after shift |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 · Opening Day | 1 | 3 | 23.3 → 11.7 | 215 | Table 2 · 35 coins |
| 2 · Early Birds | 2 | 4 | 12.5 → 8.8 | 365 | Repairs and furnishings |
| 3 · Family Brunch | 2 | 5 | 11.0 → 7.7 | 530 | Table 3 · 70 coins, reader · 65 coins |
| 4 · Market Day | 3 | 6 | 9.7 → 6.8 | 550 | Coffee machine · 60 coins |
| 5 · Coffee Break | 3 | 7 | 8.9 → 6.3 | 680 | Save for table 4 |
| 6 · Lunch Rush | 3 | 8 | 8.6 → 6.0 | 800 | Table 4 · 70 coins, stove · 120 coins |
| 7 · Full House | 4 | 10 | 7.9 → 5.5 | 1,000 | Remaining upgrades |
| 8 · Tea Time | 4 | 12 | 7.2 → 5.0 | 1,250 | Replay the final shift |

Each win earns 35 coins plus one per ten tip points. A new shift requires enough tables and a win on the preceding shift. The shift picker keeps all completed shifts available, including those won before table requirements were introduced. With one table, parties are capped at two. Players can spend freely and earn coins on replays without losing progress. The stove cuts cooking time by 20%.

## Stage 2 — Strategic depth

**Playtest — action queueing.** Stops account for earlier actions and available tray slots. Pickups can be planned once food is ready. A delivery remembers the chosen dish. If guests leave, their stops are removed. A stop that no longer works is skipped without changing the order of the rest. Seating stays immediate.

Other candidates include seating bonuses, additional customer personalities, critics, special requests, more challenging arrival patterns, expert scores and new layouts.

## Stage 3 — Wider game

The [career](../README.md#restaurant-row) links a counter diner, neighborhood café, waterfront grill and rooftop restaurant. The original balance table above covers the first eight shifts at Maple & Mug. Each restaurant now has ten shifts. Penny’s grows from a single stool to six along one continuous counter. Later shifts mix impatient walk-ins with regulars. Players can buy repairs in any order and purchase the optional makeover whenever they can afford it. The shop shows the price and the remaining savings needed. Each restaurant requires one completed repair before shift 5, two before shift 7, three before shift 9 and all four before shift 10. A repair earns six extra coins per win in that restaurant. Each repair in every venue also offers an optional second stage worth two more coins per win. Players can preview each change before buying. Completing the final shift unlocks the next purchase.

Keep service rules in `src/game.ts`. All restaurants share one simulation, route forecast, kitchen queue, tray, patience system, payment timer and cleanup logic. Configure each venue’s shifts, service mode, menu by course count, equipment and prices in `src/career.ts`. A menu needs as many distinct dishes as there are open spots. Art lives in `src/art.ts` and `src/venueArt.ts`. The map and awards use `src/district.ts`. The Grand Tour reuses each final shift through `src/tour.ts`.

Playtest the transition from automatic seating to manual seating, the time it takes to afford the next restaurant after optional repairs, and whether players notice they can queue dishes and the next ticket together. Scripted wins establish reachability. They do not measure how difficult the pacing feels on a phone.
