# What makes Diner Dash work?

This note covers Gamelab and PlayFirst’s original downloadable PC game. [Designer Eric Zimmerman][designer] describes the central challenge as keeping several parts of a changing restaurant under control. [PlayFirst CEO John Welch][publisher] describes the longer-term appeal of turning an unpromising diner into a five-star restaurant.

**The key decision is when to wait.** If two tables are ready to order and a third is nearly ready, taking all three orders in sequence earns a larger bonus. But a party at the door might walk out before the server can clear a table. The player has to judge when the extra points are worth the risk.

## One party, one shift, one career

1. **Seat a party.** Pick a table large enough for the group. Reusing an individual seat for the same color builds a bonus, so a placement changes the value of future placements. A large table used for two may strand the next group of four. [PC walkthrough][guide] · [PC scoring notes][scoring]
2. **Serve the table.** Wait for guests to decide, take their order to the kitchen, collect the prepared meal and deliver it. After they eat, bring the check and clear the dishes before reusing the table. The kitchen cooks while the player attends to other guests. [Designer account][designer] · [PC gameplay review][review] · [PC walkthrough][guide]
3. **Plan several stops ahead.** Clicks queue actions while the server walks. Limited carrying capacity makes the order of pickups and drop-offs matter. Repeating a task across tables builds a scoring chain. For example, two consecutive orders earn 20 + 40 points versus 20 + 20 when separated by another service task. [PC gameplay review][review] · [PC scoring notes][scoring] · [PC strategy example][pair]
4. **Watch the line and the room.** Hearts show patience. Unhappy guests tip less and can leave, costing points. Coffee helps seated diners. Spending time at the podium restores patience in the line, making a lull while diners eat useful. [PC walkthrough][guide] · [PC strategy notes][scoring]
5. **Meet the shift goal.** Service actions, tips and bonuses contribute to a required score. A higher expert target rewards mastery. Critics add stakes because a happy one can award a star that covers a failed shift. [PC walkthrough][guide] · [PC scoring notes][scoring]

**How much does seating matter?** The [2006 PC walkthrough][guide] reports 100 points per matching seat. The four basic service actions for an entire table total 140 points before tips and multipliers (20 for taking the order, 30 for delivery, 50 for the check and 40 for cleanup). Matching just two seats earns more than that base service total. Seating can drive the player’s strategy even when the dining room is quiet.

## How the challenge grows

Career has **five restaurants with ten shifts each**. Completing shifts improves the restaurant and eventually opens a new venue. Endless Shift offers continuous play with rising targets and increasing pressure on the line. [Shockwave listing][listing] · [PC walkthrough][guide] · [PC review][modes]

The examples below come from a [2006 PC walkthrough][guide] that records the game’s own shift hints. They describe what each section emphasizes, rather than a complete unlock schedule.

| Stage | What changes | What the player learns |
| --- | --- | --- |
| First restaurant, shifts 1–4 | Tutorial, color matching, then tables of different sizes | Read the room and preserve capacity for larger groups. |
| First restaurant, shifts 5–10 | Coffee, a critic, slow but patient diners and a busier line | Spend time to rescue a tip or protect a valuable guest. Seat slow diners earlier to synchronize orders. |
| Second restaurant | A third color, a podium and impatient high tippers | Use downtime to manage the line. Decide which guests can wait. |
| Third and fourth restaurants | Snack requests and later a bar that accommodates different group sizes | Weigh interruptions against chains and avoid leaving unusable gaps at the bar. |
| Fifth restaurant | More carrying capacity, multiple snack types and a shift without color bonuses | Rework familiar routes and rely more heavily on service chains. |

**Difficulty comes in waves.** The required score drops from 10,000 at the end of the first venue to 3,500 at the start of the second, where a third color complicates seating. Scores alone cannot measure difficulty across different shifts, but this illustrates a useful design option. Give players room to learn a new rule before demanding mastery. [Shift goals and hints][guide]

## Implications for an original first playable

See the [game scope and roadmap](game-scope.md) for current decisions. Stage 1 defers the action queue suggested below.

These are design recommendations for discussion. No implementation is assumed.

- **Start with one room and three short shifts.** Teach a full service cycle with two tables, expand to four tables with mixed party sizes and a chain bonus, then add an impatient guest type and a way to restore patience. Reuse the same room so the effect of each change is clear.
- **Make planning visible.** Show each table’s next need, remaining patience, the server’s two carrying slots, queued stops and the current chain. Give the player a clear explanation of earnings and walkouts after each shift.
- **Test one question first.** On a second attempt at the same rush, can a player improve by rearranging their route or intentionally delaying a party? If clicking faster is the only effective strategy, revisit timing and scoring.
- **Expand only after that test.** Seat matching adds a second puzzle. New layouts, critics, side orders, renovations and endless play can follow. Reservations, moving tables together and staff training are features advertised for the later [Hometown Hero][sequel], outside the original baseline.

### Evidence limits

The designer and publisher accounts establish intent. I used the distributor listing and contemporary PC guides for mechanics and level details because I could not verify an original PC manual. Exact scoring examples are player-reported. The review describes the action queue, while the level count follows the distributor and complete walkthrough. I have left out edition-dependent decoration choices and exact retry rules.

[designer]: https://www.ericzimmerman.com/#:~:text=In%20Diner%20Dash
[publisher]: https://www.sramanamitra.com/?p=1298
[listing]: https://www.shockwave.com/gamelanding/dinerdash?page=1
[guide]: https://www.supercheats.com/pc/walkthroughs/dinerdash-walkthrough01.txt
[scoring]: https://www.cheathappens.com/show_board2.asp?headID=30707&titleID=10725
[pair]: https://www.supercheats.com/pc/diner-dash/7830/quick-money-gainer/
[review]: https://articles.pointshop.com/Articles/Games/Downloadable-Game-Review-Diner-Dash
[modes]: https://www.impulsegamer.com/pcdinerdash.html
[sequel]: https://store.steampowered.com/app/37240/?l=english
