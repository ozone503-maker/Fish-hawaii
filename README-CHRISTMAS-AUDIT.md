# Christmas Audit

BIG ASS CLIFF JUMPAH, fishhawaii.space/cliff (same game as jumphawaii.space). Updated Saturday evening, December 26, 2026.

The game changed a lot after the December 24 report: new 50 point judging, HEAD / CANNONBALL / FEET buttons, a move cap, tournaments. So this is a fresh 1,000 plays on the game as it is now. The December 24 report is kept word for word at the bottom.

## The short version

- **Tricks:** 3 a jump, 4 on a great leap. That is right. Tea River and the rope swing really hold 2, with 3 as the hero jump.
- **Landing:** 0 to 6 degrees rip, up to 15 great, 15 to 30 safe but lowish, past 30 dud, past 60 flop. The lines are right. The problem is the buttons land it for you: 82% of head and feet entries hit the water at exactly 0 degrees.
- **Judges:** one job each, adding up to 50. Erv landing 25, Dinny leap 5, Dia tricks 10, Buffbot variety 5, ShockBot air 5. This is Muse's simple version from Friday night, and it tested well.
- **Kudoken:** free play only pays after three stings. A player who never flops never gets paid. Fix that first.
- **One bug is behind a lot of "good jumps score low":** the judges get zero air time on every jump, so nobody can score over 48.3. It is a one line fix, below.

## How the 1,000 plays were run

The run, leap, rope, air, landing and judge functions were pulled straight out of `cliff/game.js` and played by a bot, 5 kinds of player, 5 spots, 40 jumps each. These are the real game functions, not a copy. It is not 1,000 thumb taps on a phone, and the 3D screen was not played: it would not load past "Loading the river" in the test browser. How the five players behave is a judgment call. River tubes and rafts were left out of the jump runs.

## What the game does today

| Player | Score /50 | Middle 80% | Moves | Clean landing | Cannonball | Dud | Flop |
|---|---|---|---|---|---|---|---|
| First timer | 26.7 | 2.7 to 40.4 | 0.9 | 73% | 8% | 17% | 3% |
| Average | 33.9 | 5.5 to 43.8 | 1.7 | 79% | 11% | 6% | 4% |
| Button masher | 32.0 | 9.7 to 46.1 | 2.0 | 64% | 36% | 1% | 0% |
| Skilled | 40.5 | 22.1 to 48.3 | 2.2 | 88% | 4% | 8% | 1% |
| Pro | 48.3 | 48.3 every time | 2.0 | 100% | 0% | 0% | 0% |

### Why it feels all over the place

1. **Height never counts.** `entry()` sets `J.t = 0` and then hands `J.t` to the judges as the air time. Height tops out at 5.6 of 7 on every jump. `score-test.html` types in its own air time, so it passes while the live game is wrong. Fixing it alone takes a clean double back flip from 48.3 to about 50.
2. **Landing takes no skill.** Tap HEAD any time and the body snaps to perfect. A jump with no flip lands perfect without touching anything: 34.2 of 50 for doing nothing.
3. **One jump beats the game.** Back flip, back flip, HEAD scores 48.3 at every spot, 14 ft or 48 ft. Nothing scores higher.
4. **Five judges, one opinion.** Every pair of judge cards moves together (correlation 0.99 or higher), and the highest and lowest card sit 0.46 apart on average.
5. **Mashing works.** Hitting random buttons scores 32.0 and almost never flops.
6. **The neck breaker never happens.** Zero in 1,000. Flips are blocked once there is no time to finish them.

## How many tricks

Air you can use is from the moment the buttons show to the last beat before the water. Real seconds are with the normal slow motion.

| Spot | Usable air, great leap | Moves with human reactions | Moves with perfect timing | Flips with human reactions |
|---|---|---|---|---|
| Gorge 48 ft | 3.7 s | 3 | 4 | 2 |
| Ocean 42 ft | 3.5 s | 3 | 4 | 2 |
| Jungle 32 ft | 3.0 s | 3 | 4 | 2 |
| Tea River 24 ft | 2.6 s | 2 | 3 | 2 |
| Rope swing 14 ft | 2.6 s | 2 | 3 | 2 |

The rule:

- 3 moves, 4 on a great leap. Tea River and the rope swing: 2, and 3 on a great leap.
- A move counts when it finishes. Today a pose scores at 30% of the way through and the next tap can cut it off.
- Make the great leap rarer. Today 99% of skilled jumps get it. Asking for power .92 and edge .85 (now .85 and .75) drops that to 27%, which fits "a crazy person who really got a great leap."

## What landing counts as good

| Degrees off straight | Call | Erv's points /25 |
|---|---|---|
| 0 to 6 | Rip | 24 to 25 |
| 7 to 15 | Great | 22 to 23.5 |
| 16 to 30 | Safe, lowish | 15 to 21.5 |
| 31 to 60 | Dud, tricks pay half | 2 to 14.5 |
| Over 60 | Flop | 0 for the whole jump, one sting |
| Flip half done | Neck breaker | 0 for the whole jump, one sting |
| Knees to chest | Cannonball | 12, tricks pay half |

How the player earns it, keeping the same three buttons:

- Every leap leaves the body leaning a little, so doing nothing drifts to about 25 degrees: safe, not great.
- Pick HEAD or FEET early and keep doing tricks, same as now. The body lines up by itself at the end, about 22 degrees off: safe.
- Tap HEAD or FEET in the last beat instead and you nail it. Best window is 0.15 to 0.35 game seconds before the water, just under half a real second wide. The rest of the last beat still gets you inside about 20.
- Trick buttons stop working in the last beat, so mashing cannot straighten you out.

## How the five judges score it

| Judge | Watches | Points | How |
|---|---|---|---|
| Erv | Landing | 25 | The table above |
| Dinny | Leap | 5 | Close to the edge, with speed |
| Dia | Tricks | 10 | Pose 1, twist 3, flip 5 |
| Buffbot Bro | Variety | 5 | One kind 2, two kinds 4, three kinds or a double flip 5 |
| ShockBot | Air | 5 | Air time for that spot |

Add the five cards and that is the score. Falling off the edge caps the jump at 5. Full write up and code: `audits/fri night jumpah scoring makeover muse.md` in the jump-hawaii repo. **Fix the air bug before dropping it in**, or ShockBot scores 0 on every jump.

Grok's version was the other one on the table. By its own sample table a clean jump with no tricks gets 42 and a clean double back flip gets 47.2, so tricks barely matter. Muse's gives 35 and 50.

### Sample jumps, full power off the lip at the Gorge

| Jump | Today | New |
|---|---|---|
| No tricks, never touch a landing button | 34.2 | 27.5 |
| No tricks, landing timed | 34.2 | 35 |
| Three different poses, timed | 42.8 | 43 |
| One back flip, timed | 40.7 | 42 |
| Double back flip, landing picked early | 48.3 | 43.5 |
| Double back flip, timed | 48.3 | 50 |
| Back flip, twist, front flip, timed | 48.3 | 50 |
| Double back flip into a cannonball | 22.3 | 29.5 |

### Another 1,000 plays with the new rules

Air fix, Muse's judges, poses that have to finish, and the timed landing, all running together. The move cap was left at 3 and 4 everywhere.

| Player | Today | New | Clean landing, new |
|---|---|---|---|
| First timer | 26.7 | 26.0 | 72% |
| Button masher | 32.0 | 30.5 | 47% |
| Average | 33.9 | 34.7 | 85% |
| Skilled | 40.5 | 44.0 | 96% |
| Pro | 48.3 | 48.9 | 100% |

Judges now disagree like real ones (correlations 0.26 to 0.82). Mashing still beats a first timer because half the mashes end in a cannonball. If that bugs you, drop Erv's cannonball from 12 to 8. The timing window is my number and needs your thumbs on a real phone.

## Kudoken

### What is happening now

- **Free play pays only when the day ends, and the day ends only on three stings.** Leave the page or switch spots and the points are gone. An average player would need about 340 cliff jumps to get paid. A pro never does.
- Points worth of Kudoken pile up at about 18 a jump. A fishing fight pays about 7 (Dec 23 fishing audit), so once paydays are fixed, cliff jumping would pay well over double.
- **Skipping rivals makes tournaments easy.** Skipped rivals get a random score averaging 27 at the Gorge. Watched rivals really jump and average 38. An average player wins the Gorge 82% of the time by skipping and 24% by watching.

### Where to take it

1. **Pay every jump, right on the score card.** Score divided by 10, rounded down, so 0 to 5, plus 2 for a rip. About the same as a fishing fight, and it saves the moment you land.
2. **Tubes and rafts:** cut to about 5 and 12. At 15 to 45 now, one raft would be worth more than several great jumps.
3. **Daily bounties:** a rip at every spot, three clean in a row, a trick list nobody on the crew has done today. 10 to 25 each.
4. **Call your jump:** name your tricks before you run. Land them, that jump pays double. Miss, it pays nothing.
5. **Things to spend it on:** Crocs colors, board shorts, Dinny sign cards, splash colors, replay frames, new secret spots. Looks and places, never better scores.
6. **One wallet:** same balance as Fish Hawaii and Monkey Jockey, with the Kudoken Bank link when it is ready.
7. **Before it is worth real money:** the balance sits in the phone's browser, where anyone can edit it. Real payouts need a server that keeps the balance and re-checks each jump. Paid entry with prizes also needs a legal look first, more so while rival scores are random rolls.

## 20 suggestions, in the order I would do them

**Fix now**

1. Save the air time before it is zeroed. In `entry()`: `const airT = J.t;` before `J.t = 0`, then pass `air: airT` to `judge()`.
2. Pay Kudoken after every jump.
3. Make skipped rivals score like watched ones. Run their jump unseen, or raise the averages in `TOUR.base` to match.
4. Put `judge()` in its own file used by the game and `score-test.html`, and have the test run a whole jump so a bug like number 1 shows up.

**Scoring and landing**

5. Swap in Muse's five judges.
6. Make landing a timed tap, with early picks landing safe.
7. Poses have to finish to count, and finish before the next move starts.
8. Set the move cap by spot: 3 and 4 on the tall ones, 2 and 3 at Tea River and the rope swing.
9. Tighten the great leap to .92 power and .85 edge.
10. Buffbot remembers. Same trick list twice in a session gets 0 for variety, so double back flip on repeat stops being the whole game.
11. Bring back the neck breaker: turn the flip buttons orange when time is short and let people try anyway. Your call, since the block was put there on purpose. I did not test this one.
12. Settle the rope swing. You let go tilted back 45 to 55 degrees, and 28% of those jumps end in a dud or flop against 3% on the cliffs. Ease the body toward upright in the first third of a second.

**Feel**

13. Show the last beat: a ring closing around the jumper, green when it is time to tap.
14. Body outline goes green inside 15 degrees, yellow to 30, red past that.
15. Score card says why, one line: "4 degrees, great leap, 2 flips."
16. Buzz the phone when the green window opens, so you can feel it.
17. Make "Real speed" worth something. It gives less than half the reaction time and pays the same. Add 10% Kudoken.

**Keep people coming back**

18. Jump of the day: one spot, one trick list, everybody gets three tries, scores on a shared board.
19. Beat my jump: the replay link opens the same spot with your score to beat.
20. Update the How it works list in settings. It still describes the old Dive button, the old judge jobs and a 10% bonus that is gone.

---

# December 24 report, kept as written

This one tested the older version of the game, scored out of 70. Its numbers do not match the game today.

## Christmas Audit, December 24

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
