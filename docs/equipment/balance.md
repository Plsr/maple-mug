# Equipment playtest

The first target was a winnable tenth shift with time to think between taps. Keep the existing goals, arrival schedules, awards and payouts. Give a player who loses a direct path to Equipment or the shift picker for a replay.

## Shift 10

Wins in 30 attempts per cell. The first table uses an average 0.75 seconds between decisions. Counts in parentheses show three-star runs with the moderate setup.

| Venue | Basic | Previous reader and stove | Budget | Moderate | Full |
| --- | ---: | ---: | ---: | ---: | ---: |
| Penny's | 0 | 4 | 2 | 30 (13) | 30 |
| Maple & Mug | 25 | 29 | 30 | 30 (29) | 30 |
| Harbor Grill | 0 | 11 | 5 | 27 (5) | 30 |
| Moonrise | 5 | 2 | 6 | 30 (7) | 30 |

At an average 0.5 seconds between decisions, the inexpensive reader and dishwasher were often enough.

| Venue | Basic | Previous reader and stove | Budget | Moderate | Full |
| --- | ---: | ---: | ---: | ---: | ---: |
| Penny's | 15 | 30 | 30 | 30 | 30 |
| Maple & Mug | 30 | 30 | 30 | 30 | 30 |
| Harbor Grill | 16 | 28 | 26 | 30 | 30 |
| Moonrise | 9 | 19 | 30 | 30 | 30 |

All four finales can still be won without equipment. At 0.25 seconds, the basic setup won 117 of 120 attempts. At 1.25 seconds, full equipment earned three stars in 118 of 120 attempts. This is the main balance risk to playtest. Check how often human players get three stars with automatic collection before revising prices or award thresholds.

## What travels

In the opening shifts at Maple & Mug, Harbor Grill and Moonrise, taking both portable upgrades from zero to maximum raised mean scores by less than 1% in each restaurant. All opening runs were wins, including without upgrades. Single-table openings give little advantage to a bigger tray.

## Method

Run `npm run balance` to repeat the 2,640 simulations, or `npm run balance -- 5` for a quick check with five trials per cell. The [script](../../scripts/balance.mjs) drives the normal game at 40 updates per second of active play. Thirty timing seeds vary the delay by up to 35% around each target interval. The player seats fitting parties, delivers held meals, takes payments, clears plates, takes orders and visits the kitchen or sink. It never queues multiple stops. It can seat multiple parties in one decision and always matches meals correctly. Different equipment can change the order of actions, so results need not improve on every seed. These are scripted comparisons, not player win rates.

- **Basic** uses the required seating and repairs with no service upgrades. Matched against the original main branch at 0.25, 0.5 and 0.75 seconds, the basic results were unchanged.
- **Previous** models the former half-second reader and single faster stove.
- **Budget** buys the first reader and dishwasher for 43 coins at Penny's or 85 elsewhere.
- **Moderate** adds first-tier shoes, tray and stove and brings the reader to tier two. Total cost is 264 coins at Penny's or 365 elsewhere, including 160 in portable purchases.
- **Full** uses maximum tiers for all five tested upgrades. The script skips optional coffee, lemonade and décor in every group to isolate throughput. Coffee has separate tests for reserves, timing and reloads.

## Manual playtest

On a preview build, open `?demo=gear&venue=moonrise&kit=mid`. Use `penny`, `cafe`, `harbor` or `moonrise` for the venue. Omit the kit to start with basic gear and 3,000 test coins, or use `kit=full` for every upgrade. Choose **Back to shop** and **Start shift 10**. Reload to reset the demo. These fixtures never write to the normal save.
