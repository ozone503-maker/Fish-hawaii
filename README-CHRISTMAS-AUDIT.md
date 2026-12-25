# Christmas Audit

Big Island Cliff Jumping, fishhawaii.space/cliff. December 24, 2026.

Jessie asked for 1,000 plays of /cliff, a proper call on how many tricks are reasonable, what landing angle counts as a good entry, how the five judges should score, how Kudoken can go further, and 20 improvement ideas.

## How the 1,000 dives were run

- The live page and the repo match: `cliff/game.js`, `cliff/index.html` and `cliff/jumps.json` on fishhawaii.space are byte identical to `main`.
- The game was first driven for real in headless Chrome, calling the same run, leap, move and judge code a phone does. That run is slow (about 30 seconds per 40 jumps), so the 1,000 dive set comes from a Node copy of the same code: same launch formula, gravity, pose timers, inertia, flip and twist budgets, rock clip, entry bands, judge weights, points and Kudoken.
- The copy was checked against the real browser runs. Pro jumps score 65.8 to 65.9 out of 70 in both, and air times agree within 0.02 s. Profile averages agree within about 1 to 5 points.
- 1,000 dives: 5 player types, 200 each, split 40 per spot across all 5 spots (Wailuku 48 ft, Ocean Ledge 42 ft, Hidden Falls 32 ft, Tea River 24 ft, Rope Swing 14 ft). Seeded, so it repeats.
- Player timing is real phone time. Default air slow motion (0.45x) is applied, so 1 real second is 0.45 game seconds.
- This is a simulation of the code with modeled players, not 1,000 human taps. The player models are the judgment call.

Player types:

1. First timer: slow taps, lets go early or late, tries 0 to 2 tricks, sometimes runs off.
2. Average: decent run, 1 to 2 tricks.
3. Skilled: good edge, 2 to 3 tricks, tries a flip about 45% of the time.
4. Masher: taps any button every 0.1 to 0.18 real seconds until splash.
5. Pro: knows the current rules, chains 5 different poses with no flips, lands at 0 degrees.

## What the 1,000 dives showed (current rules)

| Player | Scored tricks | Landed | Score /70 | Middle 80% | Points per jump |
|---|---|---|---|---|---|
| First timer | 0.99 | 71% | 22.0 | 6.9 to 30.0 | 611 |
| Average | 1.48 | 70% | 27.0 | 7.6 to 40.3 | 801 |
| Skilled | 2.71 | 53% | 30.9 | 7.5 to 50.5 | 1,061 |
| Masher | 1.73 | 40% | 20.7 | 6.4 to 42.2 | 643 |
| Pro | 5.00 | 80% | 54.7 | 8.5 to 66.2 | 2,412 |

Landed means pencil, dive or cannonball. On the four cliff spots alone the pro scores 65.9 every time. The pro drops to 10.0 on the rope swing, which pulls the pro average down to 54.7.

Air time, game seconds:

| Spot | Height | Air time | Range | Buttons appear | Usable air |
|---|---|---|---|---|---|
| Wailuku | 48 ft | 2.15 s | 2.01 to 2.18 | 0.18 s | 1.97 s |
| Ocean Ledge | 42 ft | 2.04 s | 1.89 to 2.07 | 0.16 s | 1.87 s |
| Hidden Falls | 32 ft | 1.84 s | 1.71 to 1.87 | 0.17 s | 1.67 s |
| Tea River | 24 ft | 1.66 s | 1.51 to 1.68 | 0.17 s | 1.49 s |
| Rope Swing | 14 ft | 1.49 s | 0.75 to 1.66 | 0.02 s | 1.48 s |

A weak leap and a great leap differ by only about 0.05 to 0.12 game seconds of air. Right now a great leap does not buy an extra trick.

Entry angle across all 1,000 (cannonballs counted apart):

| Angle off straight | Dives |
|---|---|
| 0 to 6 | 535 |
| 7 to 15 | 35 |
| 16 to 30 | 58 |
| 31 to 45 | 65 |
| 46 to 55 | 68 |
| 56 to 90 (flop) | 185 |
| Cannonball | 54 |

### Five problems the runs exposed

1. **Landing is free unless you flip.** Pitch starts at 0 and only the flip buttons change it. Anyone who does not flip lands at 0 degrees. 535 of 1,000 dives landed inside 6 degrees without trying.
2. **Five fast poses beat everything.** A pose scores after 30% of its length (about 0.13 game seconds), and the next pose can cut it short. Five different poses fit in about 0.8 game seconds, even on the 24 ft Tea River. Clean sweep on Wailuku: 0 tricks 24.3, 1 trick 32.6, 2 tricks 41.7, 3 tricks 50.7, 4 tricks 58.9, 5 tricks 65.7, 7 tricks 66.6 out of 70.
3. **A twist buys a Rip.** Twist leaves the body in the straight "lock" pose, and lock is what the Rip check looks for. Five poses plus one twist scored 68.1 out of 70 and 4,359 points, the best jump found. The feet first and head first buttons were removed, so twist is the only way left to get a Rip. Only 11 of the 1,000 dives got one.
4. **Flips are a timing gamble with no way to fix them.** One back flip spins at about 2.4 rad/s in the open pose, faster tucked. On Wailuku a back flip pressed 2.3 to 2.7 real seconds after the buttons appear lands a clean dive. Pressed 0.3 to 1.9 seconds after, it lands flat or flops. Nothing stops the spin, so skilled players who flip landed only 53% of the time and scored below average players on some spots.
5. **The rope swing starts tilted.** The jumper leaves the rope leaning back about 51 degrees on average, and nothing straightens it. Only 13% of rope swing dives landed.

Other notes: frantic mashing mostly fails today, because switching poses faster than the 30% mark cancels them, and random flips wreck the landing. The masher scored lowest. The exploit is the paced 5 pose chain, not wild tapping.

Judges today: the five judge cards correlate 0.99 with each other. For every player type the five averages sit within about 0.4 points. Half of every card is the same trick count term (count divided by 5), so the five judges act like one judge. There are also two automatic cards, so the total is out of 70, not 50.

Scoring cliff: the same jump with 3 or more tricks averaged 61.7 out of 70 when landed and 24.4 when 16 to 35 degrees off. One degree past 15 cuts the score by more than half.

## How many tricks is reasonable

Rule: a pose counts only when it plays its full length (0.38 to 0.50 game seconds) before the water, and before the next button. Keep the last 0.45 game seconds (about 1 real second) free to straighten out.

Full length poses that fit = (usable air minus 0.45) divided by about 0.43.

| Spot | Usable air | Fits | Safe | Strong | Heroic | Too greedy |
|---|---|---|---|---|---|---|
| Wailuku 48 ft | 1.97 s | 3.5 | 2 | 3 | 4 with a great leap | 5 or more |
| Ocean Ledge 42 ft | 1.87 s | 3.3 | 2 | 3 | 4 with a great leap | 5 or more |
| Hidden Falls 32 ft | 1.67 s | 2.8 | 2 | 3 | 3 plus a twist | 4 or more |
| Tea River 24 ft | 1.49 s | 2.4 | 1 | 2 | 3 if fast and clean | 4 or more |
| Rope Swing 14 ft | 1.48 s | 2.4 | 1 | 2 | 3 on a perfect release | 4 or more |

This matches Jessie's rule in `cliff/TODO.md`: 3 moves on a normal jump, a 4th only on a great leap. For the 4th to be real, a great leap has to add air. Today it adds almost none.

More trick rules:

- Repeats of the same pose in one jump count zero after the first.
- A flip counts as one trick only when the full turn is done and the body is straight at entry. Each half turn scores nothing on its own.
- A twist counts once per full 360.
- A 5th trick can show as style text but adds no score.
- Tricks still playing when you hit the water do not count, and Erv marks the entry down.

## What landing angle counts as successful

Angle is the body line off straight up and down at the moment of entry, head first or feet first.

| Angle | Call | Score |
|---|---|---|
| 0 to 6 | Rip | Full score, times 1.04, small splash |
| 7 to 15 | Landed | Full score |
| 16 to 30 | Crooked, safe | Total times 0.70 down to 0.45, smooth, no sting |
| 31 to 45 | Dud | Total times 0.50 down to 0.25, smooth |
| 46 to 90 | Flop | 0, sting, lose a heart |
| Flip half done and more than 30 off | Neck breaker | 0, sting, worst call |
| Knees tucked at entry | Cannonball | Total times 0.70, big splash on purpose, can flip a tube or raft |

Why these numbers work on a phone: after a flip the body turns about 60 degrees per real second in the open pose with default slow motion. The 15 degree landed window is about 0.5 real seconds wide, and the 6 degree Rip window about 0.2 real seconds. Both are hittable, and the Rip stays special.

Jessie's rules from the TODO are kept: within 15 is a great landing, 15 to 30 is safe with a lowish score, past 30 is a dud, a half done flip is a neck breaker, and a cannonball is only knees to chest. The change is that 46 and beyond is the real flop that stings, so 31 to 45 is a dud without losing a heart.

The falloff is smooth inside each band, so 15 and 16 degrees score almost the same.

Needed for this to be a skill: bring back a straighten control. Hold Feet first or Dive in the last second to bleed off spin and pull the body straight. That also fixes the rope swing lean and gives flippers a way to save the landing. Cannonball stays the safe bail out that never tops the board.

## How the five judges should score

Five judges, each 0.0 to 10.0, total out of 50. Drop the automatic Difficulty and Execution cards. Each judge owns one lane:

| Judge | Lane | What earns points |
|---|---|---|
| Erv | Technique | Entry angle and a straight body. Hardest marker. Unfinished trick at entry costs 1.5 |
| Dinny | The show | Edge distance 45%, power 25%, splash 30%. Loves a big cannonball splash. Holds up a sign |
| Dia | Difficulty | Difficulty of completed tricks against the spot target (1.7 on Wailuku and Ocean, 1.5 on Hidden Falls, 1.0 on Tea River and Rope Swing). Full flips and twists count most |
| Buffbot Bro | Creativity | Different tricks against the spot target, minus 20% per repeat |
| ShockBot | Hype | Power 35%, air time 25%, combo flow 40% |

Total:

1. Drop the highest and lowest card, average the middle three, multiply by 5.
2. Multiply by the landing gate from the angle table.
3. Multiply by difficulty, 1.0 to 1.3, from the hardest completed trick. A flip or full twist earns the full bonus, poses alone up to half.
4. Rip multiplies by 1.04. Running off the edge halves the total.

Dropping high and low means one judge in a mood never decides a jump. Each judge shows one line naming what they scored, so the card teaches the player what to fix.

### Worked examples (Wailuku)

| Dive | Erv | Dinny | Dia | Buffbot Bro | ShockBot | Total /50 |
|---|---|---|---|---|---|---|
| Wipeout: 1 trick, flop at 70 degrees | 0.4 | 7.3 | 0.9 | 3.3 | 8.1 | 0.0 |
| Neck breaker: half done flip at 60 degrees | 0.7 | 7.3 | 1.8 | 3.3 | 8.1 | 0.0 |
| Cannonball bail: 1 trick, tucked | 5.5 | 8.9 | 1.8 | 3.3 | 6.2 | 17.5 |
| Risky sloppy: 3 tricks including a flip, 24 degrees | 4.6 | 7.3 | 10.0 | 10.0 | 9.7 | 31.5 |
| Safe clean: 2 poses, 10 degrees | 8.1 | 7.1 | 5.3 | 6.7 | 9.1 | 37.7 |
| Perfect heroic: 3 poses plus a full back flip, Rip at 3 degrees | 9.5 | 9.4 | 10.0 | 10.0 | 9.9 | 50.0 |

The risky flip that lands crooked scores below the safe clean jump, and the perfect heroic tops the board.

## Before and after on 1,000 dives

Current rules, out of 70:

| Player | Score /70 | Landed |
|---|---|---|
| First timer | 22.0 | 71% |
| Average | 27.0 | 70% |
| Skilled | 30.9 | 53% |
| Masher | 20.7 | 40% |
| Pro (5 pose chain) | 54.7 | 80% |

Proposed rules on the same 1,000 dives, same inputs, out of 50:

| Player | Counted tricks | Landed | Score /50 |
|---|---|---|---|
| First timer | 0.74 | 71% | 18.0 |
| Average | 0.89 | 70% | 24.3 |
| Skilled | 1.17 | 53% | 22.7 |
| Masher | 0.39 | 39% | 11.2 |
| Pro (5 pose chain) | 1.00 | 80% | 29.7 |

The old pro chain loses most of its tricks, because those poses were cut short before full length. Its lead shrinks from 24 points over the skilled player to 7.

Proposed rules with players pacing full length tricks, plus the straighten control, out of 50:

| Player | Counted tricks | Landed | Score /50 | Middle 80% |
|---|---|---|---|---|
| First timer | 0.82 | 80% | 20.5 | 0.6 to 29.7 |
| Average | 0.90 | 83% | 28.2 | 0.0 to 36.2 |
| Skilled | 2.02 | 91% | 41.3 | 32.9 to 50.0 |
| Masher | 0.43 | 50% | 13.9 | 0.0 to 25.9 |
| Pro | 2.24 | 99% | 47.3 | 44.6 to 50.0 |

Skill now ranks in order: pro, skilled, average, first timer, masher. Mashing is last. The rope swing becomes playable for a pro (44.1 out of 50, 95% landed) instead of 10 out of 70.

The straighten control is modeled, not coded: each player type has a chance to straighten in time (first timer 25%, average 55%, skilled 80%, masher 10%, pro 93%) and a typical leftover error (12, 8, 5, 10 and 3 degrees).

## Kudoken: how to take it further

Today: points turn into Kudoken only when a session ends, 1 per 100 points (`endSession` in `cliff/game.js`). The 1,000 dives averaged 1,106 points per jump, about 11 KDU a jump, and a pro jump about 30. A tube or raft capsize pays 15 to 45 KDU on the spot. A 30 lb ulua in the fishing game pays about 30. Cliff jumping pays too fast.

Rules for all of this: play money KDU first, tracked per synced wallet address, the same way Monkey Jockey starts. Never hold private keys. Never put a payout secret in browser code. Every real KDU payout needs Jessie's OK. KDU coins are electric blue, never gold.

Phase 1, play money, no real tokens:

- Pay per jump, small and shown on the result card: 2 KDU for a landed jump, plus 1 per counted trick, plus 3 for a Rip, plus 5 for a tube capsize and 10 for a raft. A good jump pays about 5 to 8, a great one about 12.
- Daily soft cap: full pay for the first 20 jumps, half after that.
- Daily bounties: one judge card of 10.0, a Rip at every spot, a 3 jump streak with no flop.
- Keep the shared `kalae-v1` balance, and log cliff earnings separately so each game can be tuned.

Phase 2, wallet sync and spend:

- Add the `<kudoken-wallet>` widget from `ozone503-maker/kudoken-wallet` with `mode="winnings"` and a Sync wallet button, as planned for Monkey Jockey.
- Spend only on looks: outfit colors, Crocs colors, Dinny sign designs, replay frames, secret spot unlocks. Never sell tricks, air time or landing help.
- Judged rounds: optional 10 KDU entry, 3 jumps against crew scores, winner takes the pot. Entry stakes are the sink that makes earning matter.

Phase 3, real KDU, only after Jessie approves:

- Real KDU is still on Ethereum and not bridged to Base mainnet yet. Real payouts wait for that and for Jessie's OK.
- Server side checks before any payout: replay the jump inputs on the server with the same physics, reject impossible trick counts and timings, cap daily payouts.
- Payouts go through the server endpoint with its secret and cap, never from the browser.

Cross ecosystem:

- Shared play money balance across Fish Hawaii, cliff jumping and Monkey Jockey.
- Cosmetic rewards that carry across: a cliff outfit that shows in Monkey Jockey, a Monkey Jockey win that unlocks a cliff replay frame.
- Fruity Puppy Outlet Mall checkout with KDU later, once real KDU is live on Base.
- Link kudoken.space from the cliff result card only after the token relaunch, per the shared note.

## 20 solid suggestions

Physics and feel

1. A pose counts only after its full length plays (`airStep` scores at 30% of `dur` today). This alone ends the 5 pose chain.
2. Lock out new poses until the current one finishes, so mashing cannot cancel and restart poses.
3. Bring back Feet first and Dive as a hold to straighten control (`move('feet')` and `move('dive')` still exist in code, the buttons were removed).
4. Straighten the rope swing start: blend the jumper from the rope lean to upright over the first 0.3 s, or let straighten fix it.
5. Make a great leap add real air: scale launch lift more with run speed and knee bend, so the 4th trick is earned.
6. Show a small spin meter for flip and twist momentum left (`J.fb`, `J.tb`), so players learn the body limit.
7. Stop twist from leaving the lock pose for free. Rip should need a straight body the player chose, not a side effect of twist.

Scoring and judges

8. Repeats of the same pose count zero after the first.
9. Cap counted tricks per spot using the table above.
10. Count flips and twists only when the full turn is complete.
11. Use the smooth landing bands above and remove the 15 to 16 degree cliff.
12. Five judges out of 50, one lane each, drop high and low. Remove the two automatic cards.
13. Remove the shared trick count half of every judge card (`COUNT = r.n / 5`), which is why the cards correlate 0.99.
14. Show entry angle, air time and the trick list on the result card.
15. Judge one liners that say what they scored, Dinny on his sign.

Mobile UX and visuals

16. Make the trick buttons bigger and put straighten and cannonball within thumb reach on phones.
17. Flash the body outline green when it is within 15 degrees, so players learn the angle by eye.
18. Slow motion as a reward for a great leap, or a setting with the same scoring, not a hidden default.

Replayability and KDU

19. Session shape: 3 judged jumps, crew leaderboard, share card with angle and judges, replay button.
20. Play money KDU per jump with daily bounties and cosmetic sinks, wallet sync through `<kudoken-wallet>`, real payouts only with Jessie's OK.

## Bottom line

The game has good bones: run, leap, tricks, judges, splash, Kudoken. The numbers feel all over the place because poses score before they finish, landing is automatic unless you flip, flips cannot be corrected, and all five judges share one trick count term. Make tricks finish to count, budget 3 tricks (4 on a great leap at the tall spots), bring back straighten, use smooth angle bands, and give each judge one lane out of 50. Then the best jump is the one Jessie describes: big air, three clean tricks, straight entry, judges go loud.

Earlier notes: `cliff/README.md` and `docs/audits/christmas-audit.md` hold earlier Christmas audit notes. This file is the full report.
