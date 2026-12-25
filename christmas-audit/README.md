# Christmas Audit

Big Island Cliff Jumping (fishhawaii.space/cliff), audited Christmas Day 2026 for Jessie, so Muse, Grok bot and Claude can all work from the same numbers.

## How this was tested

- **1,000 jumps through the game's own code.** That's 200 at each of the five spots (Gorge, Jungle, Ocean, Tea river, Rope swing), split across four kinds of player: new, okay, good and pro. Every jump used the real run, leap, rope, air, entry and judging code from `cliff/game.js`, played by a bot that taps, holds, lets go and presses moves.
- **1,000 more jumps** with the bot pressing Feet first or Head first on the last beat, to see how much a landing adjustment helps today.
- **10,000 jumps of a model** of the proposed system below, built on the real air times from those runs.
- **What this can't do:** nothing here played the 3D screen on a phone. The bot drives the same code the screen runs, so the physics and the scores are the real ones, but how it feels on a phone still needs Jessie's thumbs.

Air time is counted from leaving the rock to hitting the water. Height is the jumper's highest point above the water.

| Spot | Drop | Air time (weak / typical / best leap) | Highest point |
|---|---|---|---|
| Gorge | 48 ft | 2.01 / 2.05 / 2.10 s | 51 ft |
| Ocean | 42 ft | 1.91 / 1.95 / 1.99 s | 46 ft |
| Jungle | 32 ft | 1.70 / 1.74 / 1.80 s | 36 ft |
| Tea river | 24 ft | 1.52 / 1.56 / 1.61 s | 28 ft |
| Rope swing | 14 ft bank | 1.20 / 1.38 / 1.59 s | 21 ft |

The move buttons appear about 0.23 s after you leave the rock, so the real time for moves is the air time minus that.

## What the 1,000 runs found in today's game

1. **Cannonballs beat clean landings.** A cannonball averages 36.7 out of 70, a clean pencil 33.8. A cannonball with flips in it averages 44.1, the best score of any kind of jump. That's exactly what Jessie saw.
2. **A half-done flip counts as a cannonball.** Of the 389 jumps that hit the water still spinning, 141 were scored as safe cannonballs, because the game treats any tucked body as a cannonball, and a flip tucks the body. Jessie's rule says that's a neck breaker, the worst result.
3. **Flips can't be landed.** Only 5% of jumps with a flip went in clean. A flip keeps spinning all the way to the water and nothing stops it. With Feet first and Head first gone, a player has no way to finish a flip on purpose. Even with those buttons pressed on the last beat, flips landed only 10% of the time.
4. **More presses means more points even when you crash.** Jumps that weren't landed scored 7 with no moves and 16.8 with three. Trick count is worth more than landing.
5. **In about 28% of matchups, a jump that wasn't landed outscores a clean one.** That's the "darts blindfolded" feeling, in numbers.
6. **Pros score worse than new players at landing.** New players landed 50% of jumps and pros 20%, because pros press flips and flips can't be landed. Getting better should never make your landings worse.
7. **The five judges agree too much.** On the same jump, the highest and lowest of the five judges are usually only half a point apart. They read as one judge with five faces.
8. **The rope swing is almost impossible to land.** Only 12 of 200 rope jumps went in clean. On release the body keeps the tilt of the rope, so you start the fall already leaning.
9. **About 1 jump in 11 runs off the edge at the four cliff spots** because holding to bend your knees carries you past the lip, mostly for good players who wait late.

## The proposed system

### Jessie's four beats

Every jump has the same four beats. Each beat takes one press:

1. **Off the lip:** the first move, right as you leave the rock.
2. **The top:** the second move, at the highest point.
3. **On the way down:** the third move.
4. **Line up:** the last beat is the landing. A quick press of Tuck here gives a cannonball. Any other button straightens you out for feet first or head first, whichever you're closer to. You don't need extra buttons on screen, because the same buttons do the lining up on that last beat.

A great leap at the tall spots opens room for a fourth move between the top and the way down.

**The crew jumps first.** Jessie's idea: before your first jump at each spot, one of the crew does a jump that follows the four beats, with the beat names popping up as they happen. After that, they show a jump now and then between yours. It teaches the rhythm without a word of instructions.

### Moves take real time

Each move takes as long as a body needs. A flip is one full turn and then it stops. That one change makes flips landable. Every move has to be finished before the water.

| Move | Time | Difficulty |
|---|---|---|
| Front flip | 0.55 s | +0.70 |
| Back flip | 0.52 s | +0.60 |
| Twist | 0.48 s | +0.50 |
| Pike | 0.45 s | +0.20 |
| Knee grab | 0.45 s | +0.15 |
| Bicycle kick | 0.45 s | +0.10 |
| Starfish | 0.42 s | +0.15 |
| Tuck | 0.42 s | +0.10 |

### How many tricks per spot

These come from the model, on jumps that landed great. Lining up takes the last 0.3 s.

| Spot | Normal leap | Great leap | Most the model ever fit |
|---|---|---|---|
| Gorge | 3 | 4 | 4 |
| Ocean | 3 | 3, sometimes 4 | 4 |
| Jungle | 2 | 3 | 3 |
| Tea river | 2 | 3 | 3 |
| Rope swing | 1 | 2 | 3 on a perfect release |

Three is the normal number and four is for a crazy person on a great leap, just as Jessie called it. Planning four moves on a normal leap failed 98% of the time in the model.

### Landing lines (Jessie's rules, kept as he set them)

Measure the body line, head to feet, against straight up and down. Head first and feet first count the same.

| Landing | Line | What it means |
|---|---|---|
| Great | within 15° | full marks, a small deduction only past 5° |
| Safe zone | 15° to 30° | you're fine, but the score is lowish |
| Dud | past 30° | every judge gives 1 at most, and past 60° it stings |
| Neck breaker | a flip or twist still turning at the water | every judge gives 0, and it stings |
| Cannonball | Tuck pressed on the last beat, knees to the chest, not spinning | safe, with a capped score and no trick credit |

The runs back these lines. In today's game, jumps within 15° average 33 to 36. Between 15° and 30° that drops to 17, and past 30° to between 7 and 12. The real break is at 15°, where Jessie put it.

### How the score works

**Score = middle three judges added up × difficulty**

- Difficulty starts at 1.2 for feet first and 1.4 for head first. It adds each finished move, then +0.1 for each different kind of move up to +0.3, plus combo bonuses: double back, back flip into twist, pike to front flip, star twist, and four different moves. It's capped at 3.6.
- A cannonball's difficulty is 1.0, and the moves before it don't count.
- Each judge starts at 10 and takes off for things the game measures: entry angle, splash size, a body still in a pose at the water, and how far back you jumped. No random noise.
- The highest and lowest judge are dropped, like real diving.

What the model gave (10,000 jumps):

| Landing | Typical score | Range (most jumps) | Best |
|---|---|---|---|
| Great | 46 | 32 to 66 | 97 |
| Safe zone | 25 | 16 to 39 | 57 |
| Cannonball | 16 | 16 to 18 | 18 |
| Dud | 6 | 5 to 8 | 11 |
| Neck breaker | 0 | 0 | 0 |

**A cannonball, a dud or a neck breaker never beat a great landing**, in 20,000 random matchups (today's game: 28%). A safe-zone jump beat a great one 8% of the time, and only when the safe one carried much harder tricks. That's fair.

### The five judges, each with their own eye

The live judges are Erv, Dinny, Dia, Buffbot Bro and ShockBot. Each weighs one measured thing harder, so their cards differ for a reason the player can see:

- **Erv:** the entry angle. He's the strictest about the line.
- **Dinny:** the splash. He holds up a sign, and he loves a rip.
- **Dia:** the body. She marks down arms or legs still out at the water.
- **Buffbot Bro:** the takeoff. He wants you right off the lip.
- **ShockBot:** the easy judge. He takes off less for everything and hypes big air.

In the model their cards still sit within half a point on a great landing. To make them feel like five people, let each one's note name what they marked you down for ("Splash cost you, Dinny says 7.5"). The other bot's audit suggested a similar split: Erv on difficulty, Dinny on the edge and run speed, Dia on entry and form, Buffbot Bro on variety and transitions, and ShockBot on hang time and hype. That split would work too, if Jessie prefers it.

## Kudoken (KDU), tied to the one Fish Hawaii wallet

The cliff game already pays Kudoken for flipping a tuber or a raft, into the same balance the fishing store uses.

1. **Pay for clean jumps, not crashes:** a great landing pays its score divided by 10 in KDU, a safe one half that, a cannonball 1, a dud nothing. Cap it per day so nobody farms it.
2. **Spot unlocks, like the fishing game's prized fish:** start with the Gorge. A set number of great landings opens the next spot, or Kudoken buys it. Each secret spot keeps its value because you earned it.
3. **Jump gear in the one store:** Crocs in different colors (Jessie's light blue as the signature pair), reef shoes for grip that let you go a little closer to the lip, a GoPro that unlocks the first-person replay, and rash guards.
4. **Call your shot (free, no betting):** before a jump, pick a combo from the list. Land it great for double Kudoken. If you miss, you only lose the bonus. The other bot suggested this as a wager. Keep it free, because a stake turns it into gambling.
5. **Crossovers with the fishing game:** a trophy ulua at Ka Lae unlocks the Ocean ledge, and Kudoken from jumps spends on rods, reels and bait.
6. **Tip the judges:** spend a few Kudoken for a judge's special card or line on your next replay. That's cosmetic only, so it never buys points.

The other bot also suggested night jump passes and tabi traction gear. Tabi fit under the gear idea above.

## 20 improvements

1. **Make flips one full turn that then stops**, so a flip can be landed on purpose.
2. **Count a flip or twist still turning at the water as a neck breaker:** zero and a sting, never a cannonball.
3. **Make the cannonball Tuck pressed on the last beat only**, with no spin, to fix cannonball farming.
4. **Use the buttons on the last beat to line you up:** feet or head, whichever you're closer to, with no extra buttons on screen.
5. **Add a four-beat timeline:** four small dots above the buttons that light up for off the lip, the top, on the way down and line up.
6. **Have the crew jump first at each spot**, showing the four beats, then now and then between turns.
7. **Switch to the diving-style score:** middle three judges × difficulty, with the high and low cards greyed out.
8. **Take the random noise out of the judges**, so the same jump always gets the same score.
9. **Give each judge their own eye** and a note that names what they marked down.
10. **Cap moves by spot and leap** (table above), and ignore presses while a move is under way, so mashing does nothing.
11. **Stand the jumper upright when they let go of the rope**, so rope jumps can be landed (4% today).
12. **Leap at the lip if you're still holding when you reach the edge**, instead of running off (1 jump in 11 today).
13. **Show the entry angle on the replay**, frozen at the moment you hit the water, with the 15° and 30° lines drawn.
14. **Add a phone buzz at the top of the jump and again when it's time to line up.**
15. **Add separate sliders for music, river and voices**, with the river quiet by default.
16. **Make a daily jump:** the same spot, wind and river flow for everyone that day, with a daily best.
17. **Add a best-score board for each spot**, kept on the phone at first.
18. **Add the sea arch and cave under the Ocean ledge**, and let a jumper time the jump to a rising swell for a softer, deeper entry.
19. **Build a cliff test page like the fishing game's /api/fish-test:** 100-jump batches through the same score file, so any bot can audit changes.
20. **Add a phone quality switch** (low, normal, high), and send the on-screen error line home so a freeze reports itself.

## Next steps

- **Jessie:** okay the scoring system. It's written up in full in "thu night cliff scoring system.md" in the project files.
- **Claude:** build it, with the cliff test page from improvement 19, and rerun these 1,000 jumps to check that good jumps beat bad ones in the real game too.
- **Grok bot:** the crew demo jumps and the four-beat tutorial video.
- **Muse:** stills of the crew for the judge cards and the demo jumps.
