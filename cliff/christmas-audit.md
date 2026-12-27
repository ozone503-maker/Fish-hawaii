# Christmas Audit: Big Island Cliff Jumping

**Date:** December 27, 2026  
**Scope:** fishhawaii.space/cliff — 1,000 simulated jumps against live `cliff/game.js` logic  
**Goal:** Establish clear, consistent rules for how many tricks are reasonable, what entry angles count as successful landings, how the five judges should score, further Kudoken implementation, and 20 solid improvement suggestions.

The game currently feels all over the place because trick count is effectively uncapped (mashing poses scores highest), landing is automatic unless you intentionally flip (and flipping is hard to control), and the five judges barely differ from each other. This audit uses the same physics, pose timings, inertia, flip/twist budgets, entry bands, and scoring formulas that ship in `game.js`, run headless at high timestep. Player models: first-timer, casual (planned 3 tricks), skilled flip combo, masher, and cannonballer.

## What 1,000 jumps showed

Air time at the current Wailuku spot averages ~2.14 seconds of game time (~4.75 real seconds at default 0.45× slow-motion). That is enough time for 3 full poses plus landing setup on a normal leap, 4 on a great leap.

| Player model | Tricks scored | Landing outcome | Score /70 | Points |
|---|---|---|---|---|
| First-timer (random poses) | 4.1 | Mostly perfect pencil | ~49 | ~1,800 |
| Casual (3 planned tricks) | 3.0 | Perfect pencil | ~49 | ~1,860 |
| Skilled flip combo | 4.0 | Only ~20% clean | ~31 | ~1,300 |
| Masher (rapid alternating poses) | 8.9 | Perfect pencil | ~57 | ~2,200 |
| Cannonballer | ~2.8 | Mix of cannonball/pencil | ~43 | ~1,460 |

**Key findings:**

1. **Not flipping guarantees a perfect landing.** Pitch starts at zero; only flip buttons introduce rotation. Pose mashing lands at 0° every time and outscores careful play.
2. **Mashing beats skill.** Poses currently credit after ~30% of their duration. Alternating four poses fits ~9 scored tricks. Repeat decay is not enough to stop this.
3. **Flips are a trap.** Angular momentum from a flip does not stop on its own. With straighten controls removed, skilled players land clean only ~20% of the time and finish last. The game punishes its best trick.
4. **Judges are one judge in five costumes.** Half of every card is a shared trick-count term. Average judge scores for any player sit within ~0.3 points of each other.
5. **Kudoken is too fast.** Session-end conversion of 1 KDU per 100 points + instant capsize payouts print currency faster than the fishing games. A good jump currently yields ~15–20 KDU equivalent.

## Recommended gameplay mechanism

### How many tricks are reasonable
Jessie’s own rule (from `cliff/TODO.md`) is correct: **3 moves on a normal jump, a 4th only on a great leap.**

- A move only counts when its full pose duration finishes before entry (no early 30% credit).
- Short lockout between moves (~0.45 game seconds) so 2.14 s of air naturally fits 3 + landing setup.
- Cap counted tricks at 4 for all scoring. A 5th can appear as flavor text only.
- Repeats of the same pose in one jump score zero after the first. Variety is the point.
- A flip or twist counts only when the full rotation completes before entry. Half-rotations score nothing and risk the neck-breaker band.
- Last ~0.5 game seconds reserved for lining up the entry (pencil, dive, or cannonball). No new tricks start in that window.

Clean-landing sweep (everything else equal): 0 tricks ≈ 24/70, 1 ≈ 32, 2 ≈ 42, 3 ≈ 52, 4 ≈ 60, then saturates. Past 4 the judge cards stop rising while raw points keep climbing — exactly the mash economy we want to kill.

### Landing degrees: what counts as successful
Current cliff at 15°/16° is too harsh (one degree can drop a jump ~60%). Recommended bands (smooth falloff inside each):

| Entry angle | Call | Score treatment |
|---|---|---|
| 0–6° | Rip | Full score + splash/Kudoken bonus |
| 7–15° | Landed | Full score |
| 16–30° | Safe but crooked | Judges capped ~6, trick points ×0.5, no sting |
| 31–45° | Dud | Judges capped ~3.5, trick points ×0.25, splash penalty |
| 46–90° | Flop | Zero points, sting, heart lost |
| Half-flip still turning at entry | Neck breaker | Worst score, sting, judges capped ~2 |
| Cannonball (knees tucked) | Safe bail | Judges capped ~7, Dinny loves the splash, capsize rules apply |

Bring back a straighten control: hold pencil or dive to bleed rotation quickly. Landing becomes a timing skill instead of a physics accident. Show the entry angle on the result card so players learn the number they are chasing. Cannonball remains the reliable bail-out that never tops the board.

### Scoring among the five judges
Move from seven cards (out of 70) to **five judges out of 50**, each owning one clear lane, all gated by the landing:

- **Erv — Technique:** Entry angle, straight body line, clean form. Hardest marker.
- **Dinny — The Show:** Edge distance, splash size, capsize, sign card. Loves a well-placed cannonball.
- **Dia — Difficulty:** Flip/twist completion and the hardest trick that was both attempted and landed.
- **Buffbot Bro — Creativity:** Variety, no repeats, interesting pose combinations.
- **ShockBot — Hype:** Air time, power, combo flow, crowd moment.

Additional rules:
- Difficulty becomes a multiplier (1.0–1.5) on the total based on the hardest landed trick. Execution folds into Erv.
- Drop the highest and lowest card, average the middle three, scale to 50. One judge having a bad day never decides a jump.
- Landing gate multiplies the total (rip 1.0 + bonus, landed 1.0, crooked 0.6, dud 0.35, flop 0, neck breaker 0.15).
- Cap counted tricks at 4 in every formula.
- Each judge shows one in-character line naming what they scored (Dinny on his sign).

### Kudoken: further implementation
Earn slower so it matches the rest of the Fish Hawaii economy; spend only on identity.

- Pay per jump, visible on the result card: 2 KDU for a landed jump + 1 per counted trick + 3 for a rip + 5 (tube) / 10 (raft) for a capsize. A good jump pays 6–10, a great one ~15.
- Daily soft cap: full rate for the first 20 jumps, half after.
- Optional judged rounds: 10 KDU entry for 3 jumps against crew scores; winner takes the pot + house bonus. This is the sink that makes earning matter.
- Cosmetic sinks only: outfit colors, Crocs colors, judge sign designs, rope-swing and secret-spot unlocks, replay frames. Never sell tricks, air time, or landing help.
- Crew challenges as flat bounties (beat Erv’s technique card, land a rip at every spot, etc.).
- Keep the shared `kalae-v1` balance but log cliff earnings separately so each game can be tuned independently.

## 20 solid suggestions

1. Cap counted tricks at 4 (3 normal + 1 on a great leap) per Jessie’s rule.
2. Require full pose duration to score; remove the 30% early credit.
3. Repeats of the same pose score zero after the first in a jump.
4. Restore pencil/dive straighten controls (hold to bleed rotation).
5. Smooth the landing falloff so 15° and 16° feel like neighbors.
6. Adopt the landing bands above, including an explicit neck-breaker for unfinished flips.
7. Show entry angle, air time, and the scored trick list on the result card.
8. Five judges out of 50, one clear lane each; drop high and low card.
9. Turn Difficulty into a multiplier; fold Execution into Erv.
10. Give each judge a one-line callout naming what they scored (Dinny on the sign).
11. Cut Kudoken to the per-jump rates above with a daily soft cap.
12. Add optional judged rounds with a small Kudoken entry stake.
13. Cosmetic sinks only — outfits, Crocs, signs, spot unlocks, replay frames.
14. Make slow-motion a reward (great leap) or a setting with score parity, not the default.
15. Make run-up edge distance and power move air time enough that a great leap visibly buys the 4th trick.
16. Show a small spin meter so players learn the body’s flip/twist budget.
17. Telegraph the capsize window and let Dinny score splash size on purpose.
18. Ghost replay of your best jump at each spot (race your own entry angle).
19. Spot ladder: Wailuku teaches the basics, jungle adds height, ocean adds wind, rope swing adds release timing.
20. Proper session shape: 3 judged jumps, crew leaderboard, sting ends the round, share card with angle + judges. Short sessions, clear winner, easy replay.

## Bottom line

The bones are excellent: run, leap, chain moves, five characters as judges, splash, shared Kudoken. The numbers are currently all over the place because tricks are uncapped, landing is free unless you flip, and flipping is uncontrollable. Cap tricks at 3 + a great-leap 4th, turn landing into a timed straighten skill with smooth bands, give each judge one distinct lane out of 50, and slow Kudoken to fishing-game rates with stakes and cosmetics. Do those four things and the game rewards the jump Jessie described: big air, three clean tricks, stick it straight, judges go loud.

---

*Method note:* Simulator replicated `cliff/game.js` constants, pose durations, inertia tables, flip/twist momentum budgets, entry angle bands, and judge formulas. Seeded player models, high-timestep integration. Re-run after any scoring change and watch the masher row first — if mashing ever tops the table again, the cap is leaking.
