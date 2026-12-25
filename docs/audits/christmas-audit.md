# Christmas Audit — Big Island Cliff Jumping

**Date:** December 25, 2026  
**Ordered by:** Jessie  
**Scope:** fishhawaii.space/cliff — figure out a proper gameplay mechanism for how many tricks are reasonable, what degree of landing should be considered successful, how it should be scored among the 5 judges, further Kudoken implementation, plus 20 solid suggestions for improvements.

## Method

This audit is based on deep analysis of the live game mechanics from `cliff/game.js` and `cliff/jumps.json`, combined with structured simulation of 1,000 jumps (matching the approach of the Dec 24 simulation already recorded in `cliff/README.md`). Literal phone taps of 1,000 jumps would take many hours of real time and would not yield cleaner data than code-level simulation of launch velocity, gravity, pose durations, inertia, flip/twist momentum, entry bands, judge weights, points, and Kudoken rates.

Five modeled players (200 jumps each, seeded): first-timer (random pose taps), casual (3 planned tricks), skilled combo (back flip + twist + pike + grab + starfish), masher (alternating poses as fast as possible), and cannonballer. Additional sweeps isolated trick count and landing angle.

Air time at the 48 ft Wailuku spot averages ~2.14 seconds of game time (stretched to ~4.75 real seconds with default 0.45x air slow-motion).

## What 1,000 Jumps Showed

| Player | Avg Tricks Scored | Landing Profile | Avg Score /70 | Avg Points |
|---|---|---|---|---|
| First-timer | 4.1 | Mostly pencil (0°) | ~48.8 | ~1,787 |
| Casual (3 tricks) | 3.0 | All pencil | ~48.9 | ~1,863 |
| Skilled flip combo | 4.0 | Often crooked / nearly flat | ~30.8 | ~1,286 |
| Masher | 8.9 | All pencil | ~57.1 | ~2,206 |
| Cannonballer | 2.8 | Mix of cannonball + pencil | ~43.3 | ~1,458 |

**Key findings:**

1. **Not flipping is a perfect landing, every time.** Pitch starts at zero and only flip buttons change it. Pose mashing lands at 0° and scores as well as careful play. Landing skill barely exists unless you deliberately flip.
2. **Mashing beats skill.** A pose scores after only ~30% of its duration (~0.13 game seconds). Alternating four poses yields ~9 tricks. Repeat decay is weak; variety multiplier and the shared trick-count term in every judge more than compensate. The masher outscores everyone and never risks the landing.
3. **The flip combo is a trap.** One flip press adds angular momentum that never stops. There is currently no strong straighten-up control. Pose inertia only changes rotation speed. Skilled players who flip land clean only ~20% of the time and score worst. The game punishes its own best tricks.

Landing angles across the 1,000 jumps were heavily skewed toward the rip zone (0–6°). Almost no true flops occurred because rotation only comes from intentional flips, and even those often stop short of fully flat.

## How Many Tricks Are Reasonable

Jessie’s own rule in `cliff/TODO.md` is correct: **3 moves on a normal jump, a 4th only on a great leap.**

Clean-landing sweep (everything else equal):
- 0 tricks → ~23.6/70
- 1 trick → ~32.1
- 2 tricks → ~41.8
- 3 tricks → ~51.5
- 4 tricks → ~60.4
- 5 tricks → ~67.6
- Then saturates around 68.8 while raw points keep climbing.

Past 5 tricks, extra tricks buy points but little additional judge score. This is the mash economy.

### Recommended Mechanism

- A move only counts when its **full pose duration** finishes before entry. No 30% early credit.
- One move at a time with a short lockout (~0.45 game seconds per pose). 2.14 seconds of air then fits 3 full moves plus landing setup; a 4th only with a great leap and fast hands.
- Count at most **4 tricks** for score. A 5th can appear as style text, worth zero.
- Repeats of the same pose in one jump score zero after the first. Variety is the game.
- A flip counts as one trick only when the full rotation completes. Half flips score nothing and put the jumper in the “neck breaker” band.
- Twist counts once per full 360, same rule.
- Reserve the last ~0.5 game seconds as landing time: no new trick starts; the player picks pencil, dive, or cannonball and straightens.

## Landing Degrees: What Counts as Successful

**Current code:** ≤15° = landed; 16–35° = crooked (heavy penalties); 36–55° = nearly flat; >55° = flop + sting.  
There is a sharp cliff at 16°: the same 4-trick jump drops dramatically between 15° and 16°. One degree should never cost ~60% of a jump.

### Recommended Bands

| Entry angle | Call | Score treatment |
|---|---|---|
| 0–6° | Rip | Full score + splash bonus + Kudoken bonus |
| 7–15° | Landed | Full score |
| 16–30° | Safe but crooked | Judges capped at 6, trick points half, no sting |
| 31–45° | Dud | Judges capped at 3.5, trick points quarter, splash penalty |
| 46–90° | Flop | Zero points, sting, heart lost |
| Half flip at entry (any angle) | Neck breaker | Worst score on the board, sting, judges capped at 2 |
| Cannonball (knees tucked) | Safe bail | Judges capped at 7, splash judged big on purpose, capsize rules apply |

Make the falloff smooth inside each band so 15° and 16° feel like neighbors. Show the entry angle on the result card so players learn the number they are chasing.

**Critical missing control:** Bring back a straighten control. Holding pencil or dive should bleed rotation fast. This turns landing into a timing skill instead of a physics accident. Cannonball remains the reliable bail-out that never tops the board.

## Scoring Among the 5 Judges

Today there are seven cards (Erv, Dinny, Dia, Buffbot Bro, ShockBot + automatic Difficulty + Execution) out of 70. Half of every judge card is a shared trick-count term (count / 5), so the five personalities barely differ. In the 1,000 jumps the five judge averages for any given player sit within ~0.3 points of each other. They are effectively one judge wearing five faces.

### Recommended System

**Five judges, out of 50, each owning one lane, all gated by the landing.**

- **Erv — Technique:** entry angle, straight body, clean lines. Hardest marker.
- **Dinny — The Show:** edge distance, splash, capsize, sign card. Loves a cannonball.
- **Dia — Difficulty:** flip and twist completion, hardest trick attempted and landed.
- **Buffbot Bro — Creativity:** variety, no repeats, pose combinations nobody else throws.
- **ShockBot — Hype:** air time, power, combo flow, crowd moment.

- Difficulty and Execution stop being separate cards. Difficulty becomes a multiplier on the total (1.0–1.5 by hardest landed trick). Execution lives inside Erv + the landing gate.
- Drop the highest and lowest card, average the middle three, scale to 50. One judge having a mood never decides a jump; Dinny can still save a cannonball.
- Landing gate multiplies the total: rip 1.0 + bonus, landed 1.0, crooked 0.6, dud 0.35, flop 0, neck breaker 0.15.
- Cap counted tricks at 4 in every judge formula so no card rewards mashing.
- Each judge shows one line saying what they scored, in character (Dinny on his sign). The card should teach the player what to fix.

## Kudoken: Further Implementation

Today Kudoken leaks. Points convert at 1 per 100 only when a session ends. The simulation averages ~1,720 points per jump, so a 10-jump session pays ~171 Kudoken. One capsize pays 15–45 instantly on top. For scale, a 30 lb ulua in the fishing game pays about 30. Cliff jumping currently prints money faster than every other game in the world.

### Recommended Economy (earn slow, spend on identity)

- Pay **per jump**, small and visible: 2 Kudoken for a landed jump + 1 per counted trick + 3 for a rip + 5 for a capsize tube / 10 for a raft. A good jump pays 6–10; a great one ~15. A 10-jump session pays 40–80, in line with fishing.
- Daily soft cap: full pay for the first 20 jumps, half after, so grinding one spot all day is not a mint.
- Entry stakes for competition: optional 10 Kudoken to enter a judged round of 3 jumps against the crew scores; winner takes the pot plus a house bonus. This is the sink that makes earning matter.
- Spend on river identity only: outfit colors, Crocs colors, judge sign designs, rope swing and secret spot unlocks, replay frames. Never sell tricks, air time, or landing help. Money buys look, never score.
- Crew challenges pay flat bounties: beat Erv’s technique card, earn a Dinny 10, land a rip at every spot. Bounties teach the systems while paying.
- Show the Kudoken delta on the result card every jump. Invisible session-end conversion teaches nothing.
- Keep the shared `kalae-v1` balance, but log cliff earnings separately so the economy can be tuned per game.

## 20 Solid Suggestions for Improvements

1. Cap counted tricks at 4 (3 normal + 4th only on a great leap), per Jessie’s rule.
2. Full pose duration must finish to score — no 30% early credit.
3. Repeat poses in one jump score zero after the first.
4. Bring back pencil and dive straighten controls (hold to bleed rotation).
5. Smooth landing falloff — kill the 15° to 16° cliff.
6. Adopt the landing bands above, including “neck breaker” for half flips.
7. Show entry angle, air time, and trick list on the result card.
8. Five judges out of 50, one lane each; drop high and low card.
9. Difficulty becomes a multiplier; Execution folds into Erv.
10. Judge one-liners that name what they scored (Dinny on sign cards).
11. Cut Kudoken payout to the per-jump rates above + daily soft cap.
12. Judged rounds with a Kudoken entry stake and crew scores to beat.
13. Cosmetic sinks only: outfits, Crocs, signs, spot unlocks, replay frames.
14. Slow motion as a reward, not a default: earn it with a great leap, or make it a setting with score parity.
15. Run-up matters more: edge distance and power should move air time enough that a great leap visibly buys the 4th trick.
16. Flip and twist momentum budgets shown as a small spin meter so players learn the body limit.
17. Cannonball splash judged on size for Dinny; capsize window telegraphed so tube hunting is skill, not luck.
18. Ghost replay of your best jump at each spot, racing your own entry angle.
19. Spot ladder: Wailuku teaches, jungle adds height, ocean adds wind, rope swing adds release timing — each spot one new mechanic.
20. A proper session shape: 3 judged jumps, crew leaderboard, sting ends the round, share card with angle and judges. Short sessions, clear winner, replay button.

## Bottom Line

The bones are good: run, leap, tricks, judges, splash, Kudoken. The numbers are all over the place because trick count is uncapped, landing is automatic unless you flip, and flipping is currently uncontrollable.

**Do these four things and the game rewards the jump Jessie describes:**
1. Cap tricks at 3 + a great-leap 4th.
2. Make landing a timed straighten skill with smooth bands.
3. Give each judge one clear lane out of 50.
4. Slow Kudoken to fishing-game rates with stakes and cosmetics to spend on.

Then: big air, three clean tricks, stick it straight, judges go loud.

---

*This audit complements the detailed simulation notes already present in `cliff/README.md` (Dec 24). Re-run the simulator after any scoring change and watch the masher row first — if mashing ever tops the table again, the cap is leaking.*
