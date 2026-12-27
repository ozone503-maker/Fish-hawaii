# Cliff Diving: Real Sport, Existing Games, and Proposed System

**Date:** December 27, 2026  
**For:** Everyone working on fishhawaii.space/cliff  
**Purpose:** Compare what actually works in the real sport and successful cliff diving games, then document a concrete proposed system that addresses the problems found in the Christmas Audit.

---

## Part 1: What Works Elsewhere

### Real Sport — Red Bull Cliff Diving / FINA High Diving

This is the gold standard the sport uses.

- **5 judges**, each scoring 0–10 in half-point increments.
- Highest and lowest scores are **discarded**.
- The remaining three scores are added, then **multiplied by Degree of Difficulty (DD)**.
- DD is calculated from fixed tables: take-off type + number of somersaults + twists. Not free-form.
- Judges specifically evaluate three phases:
  1. **Take-off** — height, distance from platform, confidence
  2. **Flight** — clean positions (tuck, pike, layout) and completed rotations
  3. **Entry** — perfectly vertical, minimal splash (“rip”)

A perfect 10 is rare. Entry is the single biggest differentiator. Being a hair off vertical or creating a visible splash immediately costs points. Difficulty multiplies execution; it does not replace it.

### Successful Cliff Diving Games

| Game | Control Model | Scoring / Landing | Why It Works |
|------|---------------|-------------------|--------------|
| **Flip Diving** (MotionVolt, 100M+ downloads) | Physics/ragdoll. Tuck speeds rotation, straighten slows it. | Perfect entry + avoid rocks. Unlock more tricks. | Player actively controls spin rate. Entry is the skill. |
| **Stickman Cliff Diving** | Different jump styles | Rated by five judges + perfect-entry bonus | Explicit judge framing. |
| **Simple browser cliff diving clones** | Hold to jump → hold in air to tuck/roll → release to straighten | Score based almost entirely on entry angle | Three clear timing beats. Straighten is the skill shot. |
| **APEX DIVE** (iOS) | Hold run, release in green zone. Chain flips/twists/pikes. Stretch at right moment for entry. | Clean entry decides. Career + daily + world ranking. | Explicit “stretch for entry” control. Higher cliffs = more airtime but harder control. |
| **Diver 2** (classic browser) | Mouse sets take-off angle and mid-air rotation speed | Head/face-first between markers = good. Belly flop = bad. | Continuous rotation control. Encourages experimentation. |

### The Pattern That Works

Across the real sport and every successful game:

1. **Player has active control over rotation speed** (tuck to spin faster, straighten to slow or stop).
2. **Entry is the primary skill gate.** Vertical (feet or head first) with low splash separates good from great.
3. **Tricks are finite and intentional**, not mashable. Difficulty multiplies execution.
4. **When judges are used**, drop high/low then multiply by difficulty — exactly like the real sport.
5. **Higher platforms = more airtime = more possible rotations**, but control gets harder.

---

## Part 2: Current Problems (from Christmas Audit)

Simulated 1,000 jumps against live `cliff/game.js` logic:

- Not flipping guarantees a perfect 0° landing. Pose mashing outscores skill.
- Flips give momentum that never stops (no effective straighten). Skilled flip players land clean only ~20% of the time and score worst.
- Judges mostly score the same thing (trick count). The five personalities barely differ.
- Landing has a harsh cliff at 15°/16°.
- Kudoken prints too fast relative to the fishing games.

Air time at Wailuku is ~2.14 game seconds — enough for 3 full moves + landing setup on a normal leap, 4 on a great leap.

---

## Part 3: Proposed System

This system is designed to match what works in the real sport and successful games, while fitting the existing crew, judges, and Hawaiian river setting.

### Tricks

Jessie’s rule is correct: **3 moves on a normal jump, a 4th only on a great leap.**

- A move only counts when its full pose duration finishes before entry.
- Short lockout between moves (~0.45 game seconds).
- Cap counted tricks at 4 for all scoring. A 5th can appear as flavor text only.
- Repeats of the same pose in one jump score zero after the first.
- A flip or twist counts only when the full rotation completes before entry. Half-rotations score nothing and risk the neck-breaker band.
- Last ~0.5 game seconds reserved for lining up the entry. No new tricks start in that window.

### Landing Bands (smooth falloff)

| Entry angle | Call | Score treatment |
|-------------|------|-----------------|
| 0–6° | Rip | Full score + splash/Kudoken bonus |
| 7–15° | Landed | Full score |
| 16–30° | Safe but crooked | Judges capped ~6, trick points ×0.5, no sting |
| 31–45° | Dud | Judges capped ~3.5, trick points ×0.25, splash penalty |
| 46–90° | Flop | Zero points, sting |
| Half-flip still turning at entry | Neck breaker | Worst score, sting, judges capped ~2 |
| Cannonball (knees tucked) | Safe bail | Judges capped ~7, Dinny loves the splash |

**Critical control change:** Restore straighten. Holding pencil or dive bleeds rotation quickly. Landing becomes a timing skill instead of a physics accident. Show the entry angle on the result card.

### Five Judges (out of 50)

Drop the automatic Difficulty and Execution cards. Five judges, each owning one clear lane, all gated by the landing. Drop highest and lowest card, average the middle three, scale to 50 (exactly like Red Bull / FINA).

- **Erv — Technique:** Entry angle, straight body line, clean form.
- **Dinny — The Show:** Edge distance, splash size, capsize, sign card. Loves a well-placed cannonball.
- **Dia — Difficulty:** Flip/twist completion and the hardest trick that was both attempted and landed. This becomes the DD multiplier (1.0–1.5) applied to the total.
- **Buffbot Bro — Creativity:** Variety, no repeats, interesting pose combinations.
- **ShockBot — Hype:** Air time, power, combo flow, crowd moment.

Landing gate multiplies the total:
- Rip: 1.0 + bonus
- Landed: 1.0
- Crooked: 0.6
- Dud: 0.35
- Flop: 0
- Neck breaker: 0.15

Each judge shows one in-character line naming what they scored (Dinny on his sign).

### Kudoken

Earn slower so it matches the rest of the Fish Hawaii economy. Spend only on identity.

- Pay per jump, visible on the result card: 2 KDU for a landed jump + 1 per counted trick + 3 for a rip + 5 (tube) / 10 (raft) for a capsize. A good jump pays 6–10, a great one ~15.
- Daily soft cap: full rate for the first 20 jumps, half after.
- Optional judged rounds: 10 KDU entry for 3 jumps against crew scores; winner takes the pot + house bonus.
- Cosmetic sinks only: outfit colors, Crocs colors, judge sign designs, rope-swing and secret-spot unlocks, replay frames. Never sell tricks, air time, or landing help.
- Crew challenges as flat bounties.
- Keep the shared `kalae-v1` balance but log cliff earnings separately.

### Result Card

Every jump shows:
- Entry angle (degrees)
- Air time
- Scored trick list (max 4)
- Five judge cards with one-line callouts
- Final score out of 50
- Kudoken delta

---

## Bottom Line

The current system fails because rotation is not under player control, landing is free unless you flip, and flipping is uncontrollable. The real sport and every successful cliff diving game treat **rotation control + clean entry** as the core loop, with difficulty as a multiplier on execution.

Do four things:
1. Cap tricks at 3 + a great-leap 4th, full duration required, no repeats.
2. Restore straighten control and use smooth landing bands.
3. Five judges out of 50, one lane each, drop high/low, difficulty multiplies the total.
4. Slow Kudoken to fishing-game rates with cosmetic sinks.

Then the game rewards the jump Jessie described: big air, three clean tricks, stick it straight, judges go loud.

---

*Related files:* `cliff/christmas-audit.md` (simulation data), `cliff/TODO.md` (Jessie’s landing and move rules).
