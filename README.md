# Maple & Mug

[Play Maple & Mug](https://maple-mug.vercel.app)

A pixel-art restaurant career with 80 shifts for landscape browsers. See the [game design decisions](docs/game-scope.md) and [proposed restaurants and feature roadmap](docs/restaurant-roadmap.md).

## Learning the game

New players start with a [guided order](docs/learn/first.png) at Penny’s. Follow the gold corners from the first stool to the kitchen and back, then collect payment, clear the stool and drop the plates at the sink. The clock and patience wait for your tap during these seven decisions. Walking, cooking, eating and queued actions continue normally. After that first order, the rest of the shift runs in real time.

Open **?** during service or in the shop to read the [field guide](docs/learn/guide.png). It explains service, the tray, routes, guest behavior, reviews, upgrades, restoration, table service and career goals. Service pauses while you read. **Skip tips** or **Turn tips off** disables the walkthrough and section introductions. Turn tips back on in the guide. Older saves start with tips off.

The [shop](docs/learn/shop.png) shows all three tabs from the first visit. Use **Upgrades** to expand seating, improve the room and install machines, **Projects** to restore it and **[Equipment](docs/learn/equipment.png)** for shoes and trays that travel with you. **Furnish** opens the decorating view. With tips on, each section gets a [short introduction](docs/learn/projects.png) on first visit. Tap **Got it** to dismiss it for the rest of that career, even across reloads.

## Restaurant row

[View the town map](docs/career/town.png) · [See the finished six-stool counter](docs/career/full-counter.png) · [Compare the renovations](docs/career/venue-comparison.png)

Start with a single stool at Penny’s. Walk-ins seat themselves. Tap **Take order** to begin, then use the kitchen, payment and cleanup controls below. Extend the counter after shifts 1, 3, 5, 7 and 9. Each purchase adds a stool and lengthens the same worktop. The finale brings in 18 diners for six stools. Tap the restaurant name or **Town map** to browse the neighborhood. All eight restaurants have their own storefronts in buy-in order. Tap any building or nameplate to see progress, unlock conditions or purchase options. Try `?demo=town` on a preview build to browse with the first two finales completed.

| Restaurant | Buy-in | Shifts | Base wage | Service |
| --- | ---: | ---: | ---: | --- |
| Penny’s | Free | 10 | 35 | Counter service for solo diners |
| Maple & Mug | 110 | 10 | 35 | Seat groups and manage the waiting line |
| Harbor Grill | 210 | 10 | 60 | Seafood and two-course dinners |
| Moonrise | 300 | 10 | 75 | Rooftop dining with up to three courses |
| Sunny Side | 85 | 10 | 35 | Optional breakfast counter after Penny’s |
| Taco Truck | 95 | 10 | 35 | Optional pickup and dine-in service after Penny’s |
| Little Italy | 160 | 10 | 50 | Optional pizzeria after Maple & Mug |
| Sakura Sushi | 180 | 10 | 50 | Conveyor sushi and two-person booths after Maple & Mug |

### Sunny Side

Win Penny’s last shift, open **Town map**, then tap **Sunny Side**. You can buy the breakfast counter or keep saving for Maple & Mug. The other route stays open. Two replays at a fully repaired Penny’s cover the 85-coin price even without tips.

Start with two stools, a coffee machine and a choice of pancakes or eggs. Expand to six seats as the menu grows. Commuters order a plate and coffee on one ticket. A check mark replaces each delivered item. Serve both in either order for 12 extra tips at payment. If the machine is brewing, take payment after the plate and skip the bonus. The machine uses the usual refill timer.

[Opening shift](docs/sunny/opening.png) · [Coffee delivered first](docs/sunny/coffee-first.png) · [Restored counter](docs/sunny/restored.png)

### Taco Truck

After winning Penny’s last shift, select **Taco Truck** on the town map. Spot 1 is the pickup window. The to-go line advances automatically. Drag solo guests from the dine-in line to a free stool. Expand from two stools to five over ten shifts.

You run the truck solo. Take an order and tap its station to start preparation. Salad takes 2 seconds, tacos 2.5 seconds and nachos 3 seconds. All three stations can work at once. Tap a station again to collect the order and serve any guest with a matching order. If two guests want the same dish, both light up. You can serve the less patient guest first without losing progress on the other order. Take payment immediately at the pickup window or after a seated guest finishes eating. Each station holds one order until collection. Upgrade prep stations to cut all three timers by 15%, 30% or 45%.

Try `?demo=truck&match` for two taco orders with one portion ready, `?demo=truck&rush&lines` for both queues, or `?demo=truck`, `?demo=truck&rush` or `?demo=truck&shop` in preview builds. Run `node tests/truck.mjs` against a local dev server to check touch, mouse, purchase and reload.

[Opening shift](docs/truck/opening.png) · [Both queues](docs/truck/lines.png) · [Dine-in service](docs/truck/dining.png) · [Ready for pickup](docs/truck/lunch.png) · [Restored truck](docs/truck/restored.png)

### Little Italy

After winning the Maple & Mug finale, choose **Town map → Little Italy**. Grow from two gingham tables to four. The pizzeria costs 160 coins. Three replays of a fully repaired café cover that even without tips. Harbor Grill remains available.

Take orders and send pizzas to a free oven. Send pasta, salad and birthday cake to the kitchen. Each stop takes only its own tickets. Queue both stops to cook in parallel. Tap a station again to collect ready dishes. Serve a matching table, take payment and clear plates as usual. On birthdays, clear the plates and take the cake order before payment.

- Start with one oven. Buy a second for 100 coins in Upgrades whenever you can afford it. Both ovens draw from the same pizza queue. Pizzas cannot burn during shift 1.
- Margherita takes 3.5 seconds and mushroom pizza takes 4. Collect each within 8 seconds of the bell. The countdown turns red for the last 3 seconds. A burnt pizza returns to the queue for a free remake.
- The chef makes pasta in 3 seconds and salad or birthday cake in 1.5 seconds. Kitchen dishes never burn. Local oven upgrades shorten pizza baking times by 15%, 30% or 45%. The pickup window stays the same.

Preview builds support `?demo=italy`, `?demo=italy&mixed` (one pizza and one pasta ticket), `?demo=italy&rush` (two ready pizzas), `?demo=italy&finale` and `?demo=italy&shop`. Run `node tests/italy.mjs` against the dev server for touch and mouse checks.

[Opening shift](docs/italy/opening.png) · [Pizza and pasta](docs/italy/mixed.png) · [Two ready pizzas](docs/italy/rush.png) · [Restored dining room](docs/italy/restored.png)

### Sakura Sushi

Win the Maple & Mug finale, then tap **Sakura Sushi** on the town map. Three replays at a fully repaired Maple & Mug cover the 180 coins even without tips. Open with two stools, extend the belt to four and add booths before shifts 6 and 8.

Tap **Kitchen** to start a plate. The chef takes two seconds, less with stove upgrades. The chef automatically puts the finished plate on the belt. You can leave immediately to serve tea or take payments. Spare plates keep circulating. The belt holds one more plate than the number of stools.

Each shift starts with a separate 10-coin budget. Starting a plate costs 2 coins. You get them back when a diner takes the plate. Win the shift to keep the remaining budget as extra earnings. Leftovers in the kitchen or on the belt each cost you 2 coins of that bonus.

For a **Tea +10** request, tap **Tea bar** and then the diner while they wait or eat. Optional green tea earns 10 tips and restores up to 25 patience once per requesting diner.

Solo diners seat themselves and take the next passing plate whenever they are hungry. The counter shows how many plates each diner has taken. Everyone starts with two plates, and from shift 4 some diners want three. Collect one payment and clear the spot after the last plate.

Drag pairs to booths and take their orders. Tap **Booths** to send tickets and collect meals, then deliver by tray. The chef can roll sushi while booth orders cook.

On preview builds, try `?demo=sushi` for opening day, `?demo=sushi&shop` for upgrades, `?demo=sushi&finale` for the restored restaurant, `?demo=sushi&rush` for a busy opening with two pairs waiting, or `?demo=sushi&stocked` to see diners share a loaded conveyor. Run `node tests/sushi.mjs` against the dev server to check touch, mouse and reloads.

[Opening day](docs/sushi/opening.png) · [Rolling sushi](docs/sushi/prep.png) · [Stocked belt](docs/sushi/stocked.png) · [Evening rush](docs/sushi/rush.png)

### Restaurant projects

Buy any repair or makeover as soon as you can afford it. The shop shows how much you still need. Savings carry over, so you can renovate a new restaurant immediately. Open **Projects → Before / After** to compare opening day with your room today.

| Restaurant | Roof | Windows | Floor | Mats or rugs | All four | Optional makeover |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Penny’s | 50 | 75 | 100 | 35 | 260 | 95 |
| Taco Truck | 50 | 75 | 100 | 45 | 270 | 95 |
| Sunny Side | 50 | 75 | 105 | 45 | 275 | 95 |
| Maple & Mug | 55 | 95 | 150 | 50 | 350 | 140 |
| Little Italy | 75 | 105 | 150 | 65 | 395 | 155 |
| Sakura Sushi | 75 | 105 | 150 | 65 | 395 | 155 |
| Harbor Grill | 90 | 125 | 170 | 75 | 460 | 175 |
| Moonrise | 150 | 200 | 230 | 120 | 700 | 210 |

Each repair opens a second project. Each optional finish adds two coins per win and one tip point from influencers. Only the four base repairs count toward shift requirements. Preview a project in your current room and toggle **Today** to compare without spending.

| Restaurant | Roof finish | Window finish | Floor finish | Rug finish |
| --- | --- | --- | --- | --- |
| Taco Truck | Sunset stripes (45) | Neon menu (55) | Freeway mural (70) | Chrome ledge (40) |
| Sunny Side | Brass trim (40) | Scalloped valance (45) | Honey diamonds (65) | Sunrise runner (35) |
| Penny’s | Marquee bulbs (40) | Striped awnings (45) | Jade inlay (65) | Sunburst runner (30) |
| Maple & Mug | Garden garlands (50) | Flower boxes (60) | Honey parquet (90) | Fern borders (40) |
| Little Italy | Brass pendants (60) | Striped awnings (75) | Terrazzo stars (100) | Olive borders (45) |
| Sakura Sushi | Silk lanterns (60) | Blossom screens (75) | Black lacquer (100) | Porcelain plates (45) |
| Harbor Grill | Signal flags (65) | Brass portholes (85) | Yacht decking (110) | Tide runners (55) |
| Moonrise | Crystal drops (95) | Gilded arches (120) | Midnight mosaic (150) | Celestial rugs (80) |

In a preview build, open `?demo=finishes`, `?demo=finishes-cafe`, `?demo=finishes-harbor` or `?demo=finishes-moonrise` to try both floor stages and all four finishes. Open `?demo=workshop` to choose between seating and repairs. Try `?demo=restore` to buy neon trim and the final repair at Penny’s.

Shifts 5, 7, 9 and 10 require one, two, three and four completed repairs respectively. Each repair adds six coins to every future win here, including replays. All four repairs earn 24 extra coins per win. With all four finishes, that rises to 32.

Finish a restaurant’s last shift to unlock the next purchase. Coins travel with you. Each restaurant starts worn and keeps its own tables, machines, repairs, furnishings and results. Visit an earlier restaurant to earn more coins. Replays always pay on a win.

For multiple courses, tap **Next course** to clear plates while the guests stay seated. The small counter beside the patience bar shows the course. Take the next order and take payment only after the final course.

Finish the 40 main shifts from Penny’s through Moonrise and open **Town map → Awards** to take the **Grand Tour**. Play the four final shifts in order with each restaurant’s upgrades. Miss a goal and the tour ends. The best complete tour score stays on the board. Tour legs improve shift records but pay no coins. For full completion, collect 240 stars and finish 32 repairs across all eight restaurants. Each shift awards one, two or three stars at 100%, 110% or 125% of its goal.

## Meet the guests

Tap **Guests** to pause service and see the illustrated guide. Tap a waiting party for a hint or drag them straight to a table. Look for the same icon beside their order.

When a guest can award bonus tips, a badge appears at payment. A regular might pay **+5 bonus tips** now and show **Next visit +10** if loyalty increased. Their first payment can show **No bonus** while earning the first loyalty point. Tap **Guests** to check bonus totals by type during the shift. The receipt shows how much of the tip total came from guest bonuses.

Penny’s, Sunny Side and Taco Truck serve solo guests. The other restaurants also host groups.

- **Businesspeople** lose patience 45% faster and double the base tip. **Retired couples** lose patience 35% slower and spend two extra shift seconds eating each course.
- **Families** lose patience faster below half and leave more dishes. **Students** tip 30% less on the base amount, but pay 12 extra tip points if you collect their bill right after another bill.
- **Influencers** take a photo before eating. Each repair adds two tip points, each finish adds one, the makeover adds four and each furnished spot adds one. **Food critics** add 25 if patience stays at 60 or higher from arrival through payment.
- **Regulars** return each shift. Keep patience at 50 or higher throughout to gain one loyalty point. Falling below 50 or walking out costs one. Each point adds five tip points on the next visit, up to 15. Winning saves loyalty separately for each restaurant.
- **Birthday parties** stay for another course. Tap **Cake next**, clear the plates and serve the cake through the kitchen as usual. Collect one bill with 15 extra tip points.

## Reputation and reviews

Guest reviews appear automatically after each shift, including losses. Tap **Continue** when you’re ready to move on. Each card shows who visited, what happened and one service tip. Use **Older** and **Newer** to browse or **Scoring** to see how stars work. The town map shows each restaurant’s current rating.

Every party counts once. A walkout or a party turned away from a full line gives one star. Paying guests rate service from one to five stars. Short waits per course, steady patience and a well-kept room help. Cooking and eating time are excluded from the speed calculation. Dirty dishes that block a suitable seat for at least four seconds cost a star.

The rating averages all reviews from that restaurant’s last five finished shifts, including losses, replays and Grand Tour legs. Abandoning a shift discards its pending reviews. Reputation is separate from the three shift stars and leaves tips, payouts and unlocks unchanged.

## Equipment and restaurant upgrades

Open **Equipment** for shoes and trays that travel with you. Open **Upgrades** for the card reader, stove, dishwasher and coffee machine. Those machines stay in the restaurant where you buy them. Each purchase adds one tier. Green blocks show installed tiers and each row describes the next benefit. All tiers are optional and available as soon as you have the coins.

| Upgrade | Tier 1 | Tier 2 | Tier 3 | Prices per tier |
| --- | --- | --- | --- | --- |
| Shoes | +10% walking speed | +20% | +30% | 75 / 155 / 285 |
| Tray | 3 items | 4 items | 5 items | 85 / 175 / 310 |
| Card reader | 0.75s payment | 0.5s | 0.25s | 30 / 35 / 110 |
| Stove | 20% shorter cook time | 2 simultaneous dishes | 3 simultaneous dishes | 85 / 145 / 260 |
| Dishwasher | 40% faster clearing | Skip the sink trip | Automatic collection and washing | 55 / 125 / 275 |
| Coffee machine | 20s brew | 15s brew | Store and carry 2 cups, 15s each | 60 / 95 / 160 |

All counters charge half price rounded up for machines. Penny’s has no coffee station. Sunny Side includes a tier-one coffee machine. Larger trays show icons with a T on tickets. Tap an item to select it. See the [Shift 10 playtest](docs/equipment/balance.md) for setups, prices and results.

## Maple & Mug café

Start with one two-seat table. A successful shift pays 35 coins plus repair bonuses and one coin per ten tip points. Buy tables after shifts 1, 3 and 6. The shop also sells coffee equipment, a café makeover and a faster stove. The last shift can be replayed. Open **Projects** to patch the roof (55), replace the windows (95), lay oak flooring (150) or add rugs (50). These purchases are separate from tables. The first shift opens slowly and adds a third party. From shift 2, the last two arrival gaps shrink by 30%. Seated guests lose patience faster each shift. From shift 7, guests in line or at the juice bar lose patience 40% more slowly than at a table. Coffee is free. A cup stays ready until pickup, which starts the next brew. Tap the machine, then tap a table anytime before payment starts, even while guests eat or between courses. If you have both a meal and coffee, tap the item on your tray to choose which to deliver. Coffee restores up to 38 patience, but the tip cannot exceed what the guests would have paid before the refill. The closing clock counts down to the last arrival. You can finish service after the doors close.

Open **Furnish** between shifts to buy ferns, tulips, lamps and aquariums. Tap a + to place an item. Tap a placed piece to move it, swap it or sell it at full price. Spend the entire balance on any unlocked items. New shifts require two tables from shift 2, three from shift 4 and four from shift 7. Use **Shifts** or **Choose a shift to replay** to replay any completed shift for wages and tips. Winning a replay keeps your highest progress. With one table, parties are limited to two guests.

The juice bar costs 30 coins and seats one waiting party. Drag a waiting party to the bar, then tap **Serve drink** for a lemonade. It restores up to 35 patience and halves patience loss until the party moves to a table. Drag the bar guests to an open table that fits them.

The pause menu lets you resume, restart the current shift, toggle music or delete this browser’s save after confirmation. A restored active shift starts paused. Saves are local to the current browser or installed web app.

Use Node 22.20 or newer. Run `npm ci`, then `npm run dev -- --host 127.0.0.1` and open the URL Vite prints.

Drag a party from the waiting line to a highlighted table with your finger or mouse. Release elsewhere to cancel. A tap never leaves a party selected. Take orders and bring the tickets to the kitchen. The chef starts tickets in order as cooking slots open. Pick up ready meals and match the gold tray item to the picture above a table. Tap the other meal in the top bar to switch. A wrong delivery leaves the meal on your tray.

Tap up to five stops in order, including the current walk. For example, tap two tables asking to order, then Kitchen. The bottom strip shows the route. Tap Undo to remove the last stop. Seating happens immediately.

Tap **Take payment** once when a party finishes eating. The server spends one second at the table while the [**Paying** bar](docs/table-payment.png) fills. The second reader tier halves this time for 65 coins total. You can queue cleanup during payment. Clear each table and take dirty dishes to the sink until the dishwasher handles these steps. Gold signs show available actions. Green signs show what the table is waiting for. The question mark opens help and pauses play.

- `npm test` exercises the simulation and plays all 80 shifts with a scripted strategy.
- `npm run build` type-checks and writes the production site to `dist/`.
- `npm run check` uses headless Chromium against the running dev server at http://127.0.0.1:5173/. Install the browser with `npx playwright install chromium` if needed.
- `npm run check:learn` tests first service, the guide, saved preferences and first visits to shop tabs on a dev or preview server.
- `npm run check:guests` checks the preview guide, tap hints, birthday seating and save isolation on a dev or preview server.
- `npm run check:career` checks the counter, town map, purchases, saved visits and tour transitions. Set `CHECK_DEMOS=1` on a dev or preview server to check the later menus and save isolation too.
- `node tests/mobile-audio.mjs` checks music after a touch and an interruption with the dev server running. Install WebKit with `npx playwright install webkit` first.

## Deployment

Vercel builds the repository root with the Vite preset, Node.js 22.x and `npm run build`, then serves `dist/`. No environment variables are required. Push to `main` for production or use a feature branch for a preview.

Use `?demo=sunny` for opening day, `?demo=sunny&rush` for the fully restored finale or `?demo=sunny&shop` for the store. Run `node tests/sunny.mjs` against a development or preview build to check phone controls and buying the restaurant.

Development and Vercel preview builds accept `?demo=learn` (fresh tutorial) and `?demo=learn&after=1` through `?demo=learn&after=6` (sample shops after each win), `?demo=gear` (try equipment before Shift 10), `?demo=coffee` (resume and bring coffee to the diners while they eat), `?demo=reviews` (read sample reviews, then finish the last checkout at Penny’s), `?demo=bonus` (tap the first stool to collect a regular’s bonus), `?demo=guests` (all eight personalities in Full House), `?demo=workshop` (buy a fourth stool), `?demo=rush` (six-stool finale), `?demo=harbor`, `?demo=moonrise` and `?demo=tour` for direct playtesting. These sessions reset on reload and leave your regular save alone. Production builds omit the shortcuts.

To run the browser check against a deployed build, use `GAME_URL=https://maple-mug.vercel.app npm run check`.

The original instrumental “Maple Morning” starts on the first tap. Use the speaker to mute all audio or pause the game and tap **Music on** to turn off just the soundtrack.

## Play from your home screen

Open [Maple & Mug](https://maple-mug.vercel.app) in Safari on iPhone or iPad and choose Share → Add to Home Screen. Enable **Open as Web App** if shown. In Chrome on Android, choose Add to Home screen → Install from the menu.

Launch from the mug icon and rotate to landscape if needed. The game requests fullscreen mode. Some devices still show system controls. An internet connection is required.

## Save compatibility

The game uses the localStorage key `maple-mug.save`. Version 22 automatically loads any ready or carried sushi from older saves and removes obsolete pickup and belt stops. Plates already on the belt in version 20 count toward the budget. Earlier Sakura Sushi preview saves keep booth service and convert outstanding counter orders to self-service. Version 18 splits kitchen and pizza tickets and preserves a second oven unlocked in the earlier preview. Version 17 adds Little Italy and preserves oven assignments, countdowns and remake tickets. Version 16 adds an unowned Taco Truck slot. Version 15 adds an unowned Sunny Side slot to older careers and retains the original tour and its records. Existing readers become tier two, and installed stoves and coffee machines become tier one. Active shifts keep their timers. Version 12 saves keep existing progress and start with empty review histories. Only new departures and payments generate reviews. Version 11 keeps all existing repairs and starts with no optional finishes. Version 10 retains tips and starts tracking the breakdown from the next payment. Version 9 saves keep active guests and start each restaurant at zero loyalty. Version 8 saves keep money, ownership, upgrades and completed shifts. An active old counter run returns to the shop because the seating layout changed. Other active tour legs become regular shifts. The expanded Grand Tour opens after all 40 wins. Existing saves through version 7 keep their café progress at Maple & Mug and can also visit Penny’s. Earlier completed shifts receive at least one star. Versions 5 and 6 keep queued payments and drop obsolete cashier stops. Earlier saves keep completed payouts and start with a ready coffee machine. Existing payment requests can be settled directly. Earlier saves keep previously bundled repairs. Version 2 saves retain the current shift and shop progress and start with empty decoration spots and no juice bar. Version 1 is a progress-only migration fixture with `completed`, `coins`, `tables` and `coffee`. The original three-shift release had no saves to import.

When changing saved fields or shift rules, bump the version in [save.ts](src/save.ts), add a migration from the preceding version and extend [the compatibility tests](tests/career.test.mjs). Restore current rules and callbacks from code. If a change makes a running shift impossible to restore, migrate the career and start that shift again. Test shop saves separately so a completed shift cannot pay twice. An incompatible save blocks automatic writes until the user explicitly deletes it or a compatible version loads it.
