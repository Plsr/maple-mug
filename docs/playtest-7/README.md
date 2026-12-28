# Small-screen service cues

[Issue 7](https://github.com/Plsr/maple-mug/issues/7) tracks how easily a newcomer can read a busy shift. These examples use the same staged shift 7 on Chromium with touch at 568 × 320 and a mouse at 1280 × 720. The baseline is commit 1d8c4d7.

## Two meals and a full tray

![Before the change at phone size](before-568-tray.png)
![After the change at phone size](after-568-tray.png)

[Desktop before](before-1280-tray.png) · [Desktop after](after-1280-tray.png)

The original gold fill competed with every actionable table. The new tray names the active dish and marks the other meal as tappable. Touch targets grew from 50 × 27 to 66 × 33 game units. Both destinations show their dish, leaving the match to the player. Table 3 keeps its cleanup request and shows the separate tray constraint.

## Cashier trip in progress

![Before the change with payment queued](before-568-queue.png)
![After the change with payment queued](after-568-queue.png)

[Desktop before](before-1280-queue.png) · [Desktop after](after-1280-queue.png)

The old forecast showed Clear table before payment. The new sign shows the current request and marks the table On route. The strip highlights the stop running automatically and explains where a new tap goes. Undo stays visible with hints. A first pass put the hint over the bottom patience bars. The final pass moves it below them.

## Checks and next playtest

Two separate AI screenshot reviews were used as a readability check. The baseline reviewer relied on the footer to identify the burger and was unsure whether the route ran automatically. The second reviewer identified the active burger and the queued payment, but was unsure where another stop would go. That prompted the explicit queue hint. These are qualitative observations. First-time human playtesting is still pending.

The [crowded-shift check](../../tests/cues.mjs) switches meals, serves pizza and queues payment through the cashier without opening help. Run against a local preview with `GAME_URL=http://127.0.0.1:5187 node --experimental-strip-types tests/cues.mjs`. The [opening shift check](../../tests/browser.mjs) covers selecting guests through cleanup.

For a first-time phone player, start with the opening shift and then try the crowded scenario. Ask them to play without coaching. Record the first tap, any hesitation or repeat taps, and whether help was opened for each of these tasks.

- Seat a waiting party and take the order.
- Submit the ticket and collect the meal.
- Identify the active meal, switch to pizza and serve it.
- Get the bill, print it and return for payment.
- Clear the table and wash the dishes.

During the queued cashier trip, ask which stop is happening now and where the next tap will go. Keep the matching challenge unless players consistently confuse meal selection with delivery.
