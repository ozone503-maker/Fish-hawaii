# Big Island Cliff Jumping

`/cliff` on fishhawaii.space, its own page, not linked from the fishing games. First spot: the Wailuku River in Hilo, Hawaiʻi Island. Art slots in `cliff/art/spots/wailuku/`.

- `index.html`: page and controls. `game.js`: the game. `jumps.json`: one record per jump spot, same shape as the Fish Hawaii locations file.
- Pick a spot with `?spot=<id>`. A new spot (a Hawaii cliff or waterfall) is a new record; set `look.falls` for a waterfall.
- Crew: Jessie, Gavin, Jason, 4Waze, Rich, Ipo and Vidu. Portraits in `cliff/art/<id>.jpg` (cut from the BroBots fighter art). Ipo uses the fishing game's 3D model; the others are built figures until a model is dropped at `cliff/models/<id>.glb` (T-pose, about 1 unit tall, facing +z, like the fishing crew).
- Voices: only Rich's four jump lines are voiced (from `/voice`). The rest show as captions until voiced.
- Shared with the Fish Hawaii games: the Kudoken balance (`kdu` in localStorage `kalae-v1`). This game only adds to `kdu` when a session ends (1 per 100 points).
- Own save: localStorage `fishhawaii-cliff`. Honors the shared `vib` setting.

**Gameplay design docs (read these):**
- [`cliff-diving-comparison-and-proposed-system.md`](cliff-diving-comparison-and-proposed-system.md) — Real sport + game comparison and the proposed system (Dec 27, 2026)
- [`christmas-audit.md`](christmas-audit.md) — 1,000-jump simulation data and recommendations

How it plays: tap to start running. The faster you tap, the faster you run, and run speed at the edge is jump power. Press and hold to bend your knees, let go to leap; the closer to the edge you let go, the better (never let go and you run off the edge, half points). In the air, chain moves (tuck, pike, starfish, knee grab, kick, back flip, front flip, twist). New moves raise the multiplier, repeats count half. Go in feet first (pencil) or head first (dive) within 15 degrees of vertical (head to feet line at water contact; anything past 15 is not landed and is marked down harder toward flat: 16 to 35 crooked, 36 to 55 nearly flat, past 55 a flop that stings); a rip barely splashes. Cannonball is the safe bail out. Only a real belly flop or back slap stings (three stings ends the day). The phone shakes on entry by how hard you hit. Score is driven mostly by how many tricks you complete before you hit the water. Every jump gets seven scores out of 10, totaling out of 70: automatic Difficulty, automatic Technical Execution, and judges Erv, Dinny, Dia, Buffbot Bro and ShockBot, who each score the whole jump out of 10 on the same things (tricks, combos, difficulty, landing, entry angle, splash, edge, power), each with their own taste: Erv hard tricks, Dinny the edge and the show (he holds up a sign), Dia judges difficulty and loves hard tricks, Buffbot Bro judges creativity and loves variety, combos and the show, ShockBot hype and showmanship and loves big combos, power and big air. Tubers and rafters drift through the pool; a cannonball on one capsizes it (+500 points tube, +800 raft, Dinny bumps his card) and pays Kudoken straight to the shared balance: (10 tube or 25 raft + 6 per rider dumped) x impact (0.5 to 1.2 by entry speed), about 15 to 20 for a tube and 35 to 45 for a raft, any other entry bounces off (+150). Spins are capped at what a body can do from this height (about 2.5 flips and a twist at most). Swim back to the shelf, walk the path up, go again.

Camera: drag to swing it within a front arc (about 35 degrees each way), pinch or scroll to zoom, double tap to reset. It slides out of rock and hillsides on its own, so it never shows the inside of the cliff. The river and hills carry on into the distance.

Keys on a computer: Space to tap, hold Space to crouch, 1 to 5 for poses, Q back flip, E front flip, R twist, F feet first, D head first, C cannonball.

Placeholders: the 48 ft height and 22 ft pool depth. See `check` in `jumps.json`.

## Christmas audit (Dec 24, 2026)

Jessie ordered 1,000 plays of fishhawaii.space/cliff and a proper call on tricks, landing degrees, the five judges, and Kudoken. This audit ran the live game logic from `cliff/game.js` headless: same launch velocity, gravity, pose durations, inertia, flip and twist momentum budgets, entry bands, judge weights, points, and Kudoken rates, at 240 steps per second. Five modeled players, 200 jumps each, seeded so it repeats: first-timer (random pose taps), casual (3 planned tricks), skilled combo (back flip, twist, pike, grab, starfish), masher (alternating poses as fast as they can score), and cannonballer. Two extra sweeps isolate trick count and landing angle with everything else held clean. This is simulation of the code, not 1,000 phone taps, and the player models are the one judgment call in it.

### What 1,000 jumps showed

Air time at the 48 ft Wailuku spot averages 2.14 seconds of game time. Default slow motion (0.45x in air) stretches that to about 4.75 real seconds. That is a long time to tap buttons, and the scoring knows it.

| Player | Tricks scored | Landing | Score /70 | Points |
|---|---|---|---|---|
| First-timer | 4.1 | 187 pencil, 13 cannonball | 48.8 | 1,787 |
| Casual, 3 tricks | 3.0 | 200 pencil | 48.9 | 1,863 |
| Skilled flip combo | 4.0 | 40 pencil, 105 crooked, 55 nearly flat | 30.8 | 1,286 |
| Masher | 8.9 | 200 pencil | 57.1 | 2,206 |
| Cannonballer | 2.8 | 109 cannonball, 91 pencil | 43.3 | 1,458 |

Landing angles across all 1,000: 689 in the 0 to 6 degree rip zone, 29 at 7 to 15, 75 at 16 to 30, 30 at 31 to 35, 55 at 36 to 55, zero flops. Nobody flopped, because the only way to rotate is pressing flip, and even the flip combo usually stops short of flat.

Three findings run the whole audit:

1. **Not flipping is a perfect landing, every time.** Pitch starts at zero and only flip buttons change it. A first-timer mashing poses lands at 0 degrees and scores the same as a careful casual player. Landing skill does not exist yet unless you choose to flip.
2. **Mashing beats skill.** A pose scores after 30 percent of its duration, about 0.13 game seconds, so alternating four poses scores about 9 tricks in one jump. Repeat decay (half points) slows it but variety multiplier and the judge trick-count term more than pay it back. The masher outscores everyone and never risks the landing.
3. **The flip combo is a trap.** One back flip press gives angular momentum that never stops, there is no straighten-up control since the feet-first and dive buttons were removed, and pose inertia only changes rotation speed. Skilled players landed clean 20 percent of the time and scored worst. The game punishes its own best trick.

### How many tricks is reasonable

Jessie's own rule in `cliff/TODO.md` is right: **3 moves on a normal jump, a 4th only on a great leap.** The sweep shows why. Clean landing, everything else equal: 0 tricks scores 23.6/70, 1 trick 32.1, 2 tricks 41.8, 3 tricks 51.5, 4 tricks 60.4, 5 tricks 67.6, then it saturates at 68.8 while points keep climbing from 3,232 at 5 tricks to 4,870 at 10. Past 5, extra tricks buy points but no judge score, which is exactly the mash economy.

Recommended mechanism:

- A move only counts when its full pose duration finishes before entry. No 30 percent early credit.
- One move at a time with a short lockout, about 0.45 game seconds per pose, so 2.14 seconds of air fits 3 full moves plus landing setup, 4 only with a great leap and fast hands.
- Count at most 4 tricks for score. A 5th can show as style text, worth zero.
- Repeats of the same pose in one jump count zero after the first. Variety is the game.
- A flip counts as one trick when the full rotation completes. Half flips score nothing and put you in the neck breaker band below.
- Twist counts once per full 360, same rule.
- Reserve the last 0.5 game seconds as landing time: no new trick starts, the player picks pencil, dive, or cannonball and straightens.

### Landing degrees: what counts as successful

Current code: 15 degrees or less landed, 16 to 35 crooked (judges times 0.45, trick points times 0.3), 36 to 55 nearly flat (times 0.25 and 0.12), past 55 flop and sting. The angle sweep shows a cliff at 16 degrees: same 4-trick jump drops from 60.4/70 and 2,255 points at 15 degrees to 28.3/70 and 889 points at 16. One degree should never cost 60 percent of a jump.

Recommended bands, matching Jessie's TODO rules with a rip zone on top:

| Entry angle | Call | Score treatment |
|---|---|---|
| 0 to 6 | Rip | Full score, splash bonus, Kudoken bonus |
| 7 to 15 | Landed | Full score |
| 16 to 30 | Safe but crooked | Judges capped at 6, trick points half, no sting |
| 31 to 45 | Dud | Judges capped at 3.5, trick points quarter, splash penalty |
| 46 to 90 | Flop | Zero points, sting, heart lost |
| Half flip at entry, any angle | Neck breaker | Worst score on the board, sting, judges capped at 2 |
| Cannonball, knees tucked | Safe bail | Judges capped at 7, splash judged big on purpose, capsize rules apply |

Make the falloff smooth inside each band so 15 and 16 degrees feel like neighbors, and show the entry angle on the result card so players learn the number they are chasing. Add back a straighten control: holding pencil or dive bleeds rotation fast, which turns landing into a timing skill instead of a physics accident. Cannonball stays the bail out that always works and never tops the board.

### Scoring among the five judges

Today there are seven cards: Erv, Dinny, Dia, Buffbot Bro, ShockBot, plus automatic Difficulty and Execution, out of 70. Half of every judge card is one shared trick-count term (count divided by 5), so the five personalities barely differ. In the 1,000 jumps the five judge averages for any player sit within about 0.3 points of each other. They are one judge wearing five faces.

Recommended: **five judges, out of 50, each owning one lane, all gated by the landing.**

- Erv, technique: entry angle, straight body, clean lines. Hardest marker.
- Dinny, the show: edge distance, splash, capsize, sign card. Loves a cannonball.
- Dia, difficulty: flip and twist completion, hardest trick attempted and landed.
- Buffbot Bro, creativity: variety, no repeats, pose combinations nobody else throws.
- ShockBot, hype: air time, power, combo flow, crowd moment.
- Difficulty and Execution stop being cards. Difficulty becomes a multiplier on the total (1.0 to 1.5 by hardest landed trick), Execution is already inside Erv and the landing gate.
- Drop the highest and lowest card, average the middle three, scale to 50. One judge having a mood never decides a jump, and Dinny can still save a cannonball.
- Landing gate multiplies the total: rip 1.0 plus bonus, landed 1.0, crooked 0.6, dud 0.35, flop 0, neck breaker 0.15.
- Cap counted tricks at 4 in every judge formula, so no card rewards mashing.
- Each judge shows one line saying what they scored, in character, Dinny on his sign. The card should teach the player what to fix.

### Kudoken: further implementation

Today Kudoken leaks. Points convert at 1 per 100 only when a session ends, and the simulation averages 1,720 points per jump, so a 10-jump session pays about 171 Kudoken. One capsize pays 15 to 45 instantly on top. For scale, a 30 lb ulua in the fishing game pays about 30. Cliff jumping currently prints money faster than every other game in the world.

Recommended economy, earn slow, spend on identity:

- Pay per jump, small and visible: 2 Kudoken for a landed jump, plus 1 per counted trick, plus 3 for a rip, plus 5 for a capsize tube and 10 for a raft. A good jump pays 6 to 10, a great one 15. A 10-jump session pays 40 to 80, in line with fishing.
- Daily soft cap: full pay for the first 20 jumps, half after, so grinding one spot all day is not a mint.
- Entry stakes for competition: optional 10 Kudoken to enter a judged round of 3 jumps against the crew scores, winner takes the pot plus a house bonus. This is the sink that makes earning matter.
- Spend on river identity: outfit colors, Crocs colors, judge sign designs, rope swing and secret spot unlocks, replay frames. Never sell tricks, air time, or landing help. Money buys look, never score.
- Crew challenges pay flat bounties: beat Erv's technique card, earn a Dinny 10, land a rip at every spot. Bounties teach the systems while paying.
- Show the Kudoken delta on the result card every jump. Invisible session-end conversion teaches nothing.
- Keep the shared `kalae-v1` balance, but log cliff earnings separately so the economy can be tuned per game.

### 20 solid suggestions

1. Cap counted tricks at 4, 3 normal and the 4th only on a great leap, per Jessie's rule.
2. Full pose duration must finish to score, no 30 percent early credit.
3. Repeat poses in one jump score zero after the first.
4. Bring back pencil and dive straighten controls, hold to bleed rotation.
5. Smooth landing falloff, kill the 15 to 16 degree cliff.
6. Adopt the landing bands above, including neck breaker for half flips.
7. Show entry angle, air time, and trick list on the result card.
8. Five judges out of 50, one lane each, drop high and low card.
9. Difficulty becomes a multiplier, Execution folds into Erv.
10. Judge one-liners that name what they scored, Dinny on sign cards.
11. Cut Kudoken payout to the per-jump rates above, daily soft cap.
12. Judged rounds with a Kudoken entry stake and crew scores to beat.
13. Cosmetic sinks only: outfits, Crocs, signs, spot unlocks, replay frames.
14. Slow motion as a reward, not a default: earn it with a great leap, or make it a setting with score parity.
15. Run-up matters more: edge distance and power should move air time enough that a great leap visibly buys the 4th trick.
16. Flip and twist momentum budgets shown as a small spin meter, so players learn the body limit instead of guessing.
17. Cannonball splash judged on size for Dinny, capsize window telegraphed so tube hunting is skill, not luck.
18. Ghost replay of your best jump at each spot, racing your own entry angle.
19. Spot ladder: Wailuku teaches, jungle adds height, ocean adds wind, rope swing adds release timing, each spot one new mechanic.
20. A proper session shape: 3 judged jumps, crew leaderboard, sting ends the round, share card with angle and judges. Short sessions, clear winner, replay button.

### Bottom line

The bones are good: run, leap, tricks, judges, splash, Kudoken. The numbers are all over the place because trick count is uncapped, landing is automatic unless you flip, and flipping is uncontrollable. Cap tricks at 3 plus a great-leap 4th, make landing a timed straighten skill with smooth bands, give each judge one lane out of 50, and slow Kudoken to fishing-game rates with stakes and cosmetics to spend on. Do those four things and the game rewards the jump Jessie describes: big air, three clean tricks, stick it straight, judges go loud.

Method note for Claude: simulator replicated `cliff/game.js` constants and formulas on Dec 24, 2026, seed 20261225, 200 jumps per player model, 240 Hz steps. Player tap timing is modeled in game time with default 0.45x air slow motion applied. Re-run after any scoring change and compare the masher row first: if mashing ever tops the table again, the cap is leaking.

## Missing art landed (Dec 25, 2026)

One art drop, contact sheet at `cliff/art/contact-missing-art.webp` (26 items). Nothing here changes gameplay except the two `jumps.json` wirings noted below.

- `cliff/art/cover.webp`: Big Ass Cliff Jumpah cover, 1280x1920. Not wired as a title image. QC flag for Jessie: cover Jessie reads very lean and aged, hair wild and brown instead of down, beard small, hand at his mouth. Ipo reads short and poodle-like. Judges and score cards read clean. Verdict is Jessie's before this cover is used anywhere public.
- `cliff/art/spots/wailuku/foliage.png`: transparent foliage cutout, downscaled to 512x768 for the slot. Wired: wailuku `look.foliageImage` now points at it. Check it in game, the source alpha covers the full frame, so the cards may read dense.
- Backgrounds, all 1080x1920: `cliff/art/backgrounds/` holds bg-jungle-canopy, bg-main-cliff-wide, bg-river-pool-low, bg-waterfall-close and contact-backgrounds. Spot backgrounds sit with their spots: `cliff/art/spots/jungle/background.webp`, `ocean/background.webp`, `tea/background.webp`, `ropeswing/background.webp`. Each spot record now carries `look.backgroundImage` pointing at its background (wailuku points at bg-main-cliff-wide). `game.js` does not read `backgroundImage` yet and `look.titleImage` is unchanged, so title screens still show the Crocs title art until Claude wires backgrounds in.
- Vidu: `cliff/art/river-outfits/vidu.webp` (1080x1920) joins the river outfit set. Snapshots `cliff/art/snapshots/vidu-good-1..3.webp` and `vidu-bad-1..3.webp` plus `contact-vidu.webp`: landscape originals placed full frame on a 1080x1920 blurred extension canvas, nothing cropped. Vidu was already playable in `game.js` CREW with `cliff/models/vidu.glb`; `jumps.json` crew cast now lists vidu at all five spots to match.
- Dinny judge sequence: `cliff/art/dinny-judge/dinny-judge-1..6.webp` plus contact sheet. Cards are blank on purpose, score goes on in game or in edit. Slideshow cut at `cliff/broll/judge-dinny.mp4` (1080x1920, 6 seconds, one still per second, blurred extension) with the usual web copy at `cliff/broll/web/judge-dinny.mp4`. Not added to the BROLL sets in `game.js` yet, that is Claude's call where it plays.
- Maxwell 3D input package: `cliff/models/maxwell-input/` holds the turnaround sheet, front, side and back splits, river outfit transparent, existing T-pose, checker previews, README and the proposed jumps patch. There is no `cliff/models/maxwell.glb` and none was faked: no image-to-3D generator was available in the workspace run. Maxwell stays the disabled soon button in `game.js` and stays out of the `jumps.json` cast until a real GLB lands. Quality bar for every crew model: `cliff/models/3d-quality-pass.md`.
- Movie scene: `cliff/art/movie-scene/` holds the Jessie and Ipo waterfall spaghetti still (jpg and webp, 2048x1152, no text) and `clip-brief-script-shotlist.md` with the clip brief, draft script for Jessie's red pen, and shot list.
