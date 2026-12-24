# Claude audit, Wed night Dec 23 2026

The bones are strong. The game and the test bench use the same gear numbers and the same fight, every fish in all three games is in the species guide, and a 24 lb drag on 80 lb mono (30%) is right where a real rig sits. Most of what feels unfair traces back to a few single lines of code, so the fixes are small.

## Top three

1. **The first unlock can't be earned on starter gear.** ʻŌpihikao opens only with a 100 lb ulua at Ka Lae. On stock gear, 0 of 1,315 ulua over 100 lb were landed by the smart and heavy players. The line snaps a median of 1.1 seconds after the hookup.
2. **Small fish shake off because the game thinks a tight line is slack.** Akule are lost 61% of the time by a good player and 88% by a cranker. Changing one number lands them.
3. **Pumping fast beats everything.** Pumping every 0.38 seconds without touching the reel lands 86% of ulua on stock gear with live bait. Playing it properly lands 40 to 43%.

## How it was run

- All six links in the brief, 100 fights each, then the same setups at 500 fights. Sweeps for each gear upgrade, drag, spot and fish, and 2,000 to 8,000 fights for the big questions.
- Fights ran from the repo's own `api/fish-test.mjs`. One live run on fishhawaii.space with the same seed gave the same result.
- Seed for the brief and the sweeps: `20261223`. Add `&seed=20261223` to a link to repeat it.
- Read the fight, reel, hint and unlock code in `index.html`. Ran `fish-guide/check.mjs`: passes.
- **Not done:** playing the 3D game by hand. Neither browser available here could run the 3D. Notes on feel come from the code and the numbers.
- 500-fight numbers can move about 4 points either way.

### The brief's six links (100 fights each)

| Setup | Landed | Snapped | Lava | Hook pulled | Spooled | Manō | KDU a fight |
|---|---|---|---|---|---|---|---|
| Stock, ulua, smart | 63% | 21% | 0 | 0 | 0 | 16% | 10.7 |
| Stock, ulua, cranker | 65% | 20% | 0 | 0 | 0 | 15% | 11.0 |
| Stock, ulua, gentle | 36% | 13% | 0 | 0 | 24% | 27% | 3.6 |
| Stock, ulua, heavy | 69% | 19% | 0 | 0 | 0 | 12% | 11.6 |
| Top gear, ulua | 84% | 0 | 8% | 0 | 0 | 8% | 27.6 |
| Mid gear, any fish | 82% | 0 | 0 | 10% | 1% | 7% | 9.6 |
| Stock + braid80, ulua | 55% | 29% | 0 | 0 | 0 | 16% | 9.4 |
| Makuʻu, live bait | 61% | 20% | 0 | 0 | 3% | 16% | 25.7 |
| Kailua, day | 79% | 2% | 2% | 15% | 0 | 2% | 7.4 |

## Bugs

Fight changes go in both `fight/core.mjs` (`fightTick`) and `index.html` (`fightStep`).

### 1. Tired small fish count as slack line
- **Now:** `if (tens < 1.1 ...) F.slack += dt`. A tired small fish can't pull 1.1 kg, so the slack timer runs even while you crank.
- **Change to:** `tens < Math.min(1.1, F.base * .15)`
- **Tested, stock gear, 2,000 fights each:**

| Fish | Hook pulled now, smart / cranker | After |
|---|---|---|
| Akule | 61% / 88% | 0 |
| Humu | 36% / 64% | 0 |
| Rockfish | 35% / 57% | 0 |
| Weke | 36% / 55% | 0 |
| Toʻau | 32% / 56% | 0 |
| Moi | 1% / 22% | 0 |

- After this, small fish never get off, so give them a small honest risk, like a hook throw when you crank through a head shake.
- This is the cause of Grok's item 4. The "Slack line!" warning is already in the game.

### 2. More drag gets you cut off on the lava
- **Now:** `tens < c.drag * .5` counts as letting the fish reach the rocks. With 57 lb of drag, a 10 lb fish can't pull half of it, so max drag loses small fish to the lava.
- **Change to:** `tens < Math.min(c.drag * .5, force * .8)`
- **Tested, top gear, heavy style:** ulua cut off 41% now, 0 after. Uhu 82% now, 0 after. Mū 68% now, 0 after.
- With the fix the test players never get cut off at all, so retune the lava to punish real slack.

### 3. Fast pumping has no cost
- **Now:** each pump gains 1.1 m times the rod's lift, every 0.38 s, even while the fish is running and the drag is slipping.
- **Change to:** a full pump needs about 1.4 s since the last one, and a pump during a run gains a quarter.
- **Tested, stock gear, live bait:** pumping every 0.38 s drops from 86% landed to 25%.

### 4. A trophy akule can't exist
- `kg: [0.12, 0.9]` tops out at 1.98 lb and the trophy is 2 lb. Set the top to 1.0 kg or the trophy to 1.8 lb.

### 5. No fish ever jumps
- The jump code, the "It jumps!" message and the thrown hook are all built, but no fish has a `jump` value. Thrown hooks were 0% in every run. Give it to one fish or cut it.

### 6. The tutorial comes back because hints aren't saved
- `G.hint` lives only in memory, and changing spots reloads the page. Save it in `SAVE` with everything else.

### 7. Loading trouble leaves the player stuck
- With no 3D support, the button reads "Something failed to load: Uncaught Error: Error creating WebGL context."
- If the three.js files on jsdelivr don't arrive, it sits on "Packing da cooler…" (still there after 2 minutes). Host three.js in the repo and show a plain "try again" message.

## Balance

### Landing an ulua, by size (live bait)

| Weight | Stock, smart | Mid, heavy | Top, heavy |
|---|---|---|---|
| Under 15 lb | 100% | 98% | 15% (lava bug) |
| 15 to 30 | 81% | 100% | 64% (lava bug) |
| 30 to 50 | 42% | 99% | 100% |
| 50 to 75 | 9% | 80% | 100% |
| 75 to 100 | 0.1% | 50% | 97% |
| Over 100 | 0 | 16% | 77% |

The climb from stock to top gear is great. The only trouble is that the first gate sits at the very top of it.

### How long each unlock takes

Bites needed on average with the best bait, depth and time of day.

| Spot | Fish that opens the next | Stock | Mid | Top |
|---|---|---|---|---|
| Ka Lae | Ulua 100 | never | 79 | 19 |
| ʻŌpihikao | Uhu 12 | 113 | 113 | 284 (lava bug) |
| Makuʻu | ʻŌmilu 25 | 25 | 20 | 20 |
| Hilo Bay | Moi 10 | 73 | 73 | 73 |
| Laupāhoehoe | Ulua 100 | never | 82 | 19 |
| Kawaihae | Kala 15 | 116 | 116 | 116 |

**Suggestion:** keep the 100 lb ulua as the prized fish with its 500 KDU, and open the next spot with something smaller. At Ka Lae on stock gear:

| First gate | Bites, heʻe | Bites, live bait |
|---|---|---|
| 25 lb ulua | 24 | 13 |
| 30 lb ulua | 34 | 18 |
| 40 lb ulua | 71 | 38 |
| Any trophy fish | 30 | not run |

A 30 lb ulua feels right: a real fish, a first good session. Uhu, moi and kala are long waits because the fish is rarely big enough, so a gate near 8 lb uhu, 7 lb moi and 10 lb kala is worth testing.

### Big fish should spool you, not snap you
- A 100 lb ulua puts over 80 lb on the line in about a second with the drag set at 24 lb. A drag is there to stop exactly that.
- **Where:** `tens = c.drag + ...` in the slip part of `fightTick`. The surge on top of the drag has no ceiling.
- **Tested:** capping the surge at 0.8 of the drag, or 1.6 while cranking, turns those instant snaps on stock gear into long runs that end in a spooling or a manō. The player gets a fight and a story. That exact cap removes snapping on stock gear, so set it a little looser.

### Good hands should win more
- On stock ulua at 500 fights: smart 64%, cranker 59%, heavy 71%, gentle 41%. Maxing the drag and holding on is the best plan.
- On the starter reel, max drag is only 31% of the line's strength, so there is nothing to decide. More drag lands more fish at every setting tried on stock gear.
- **Suggestion:** let reels reach past the safe point (about 45% of line strength) and let high drag pull hooks. The best setting moves to the middle and the player has to find it.

### Gear value (ulua, live bait, smart, 500 fights)

| One upgrade from stock | Price | Landed | KDU a fight |
|---|---|---|---|
| None | 0 | 40% | 8.2 |
| 100 lb mono | 120 | 41% | 8.9 |
| 80 lb braid | 180 | 43% | 9.2 |
| 12 ft ulua pole | 250 | 45% | 9.5 |
| Spinner 8000 | 300 | 52% | 12.1 |
| 130 lb braid | 450 | 47% | 9.8 |
| Big game pole | 750 | 48% | 11.0 |
| Conventional reel | 900 | 53% | 12.8 |
| Full top rig | 2,100 | 79% | 45.4 |

- The Spinner 8000 is the best first buy. The full top rig is a huge, satisfying jump.
- 100 lb mono snaps less (13% against 31%) but gets spooled more (17% against 2%), so it buys almost nothing. Raise its `cap` from .85 to about .95.
- 80 lb braid snaps more than the free mono (42% against 31%).

### Manō
- One roll per fight: fish over 13 lb, after 35 seconds, 1.2% a second, then 15 seconds to land it. The fin, the message and the countdown are already there.
- What's missing is something to do about it. Ideas: let a hard pull or a turned head buy a few seconds, or make a tired, splashing fish draw him in.

## Notes on Grok's list

- **1, braid on lava:** braid80 on stock gear was never cut on the lava in 2,000 ulua fights. It loses to snapping, from `shock: 1.15`. Dropping shock to 1.0 takes snaps from 29% to 23%. Raising the lava cut chance would not help.
- **4, slack warning:** in the game already. Bug 1 is the cause.
- **7, bite cue:** in the code now: gold screen flash, bell, buzz and a big STRIKE button.
- **8, head turned:** the "You turned its head!" message and buzz are in. The flash is not.

## Launch list, checked tonight

| Item | Status |
|---|---|
| Testing switch in Settings | Still there |
| Line saying what the game is | Not there |
| Title art on a phone | Good: title fits, ocean and rods show. Desktop not checked |
| Page title, description, robots, sitemap, 404 page | Title is still "Fish Hawaii". No description tag, and no robots, sitemap or 404 file in the repo |
| Cash out wording | The store explains KDU. The catch log button doesn't |
| Casting words | Button says "Pull back & flick", first hint says "hold Cast" |
| KDU label on the balance | Shows a bare 100 |
| Settings scroll cue | None. Panel is 1,035 px tall in an 872 px window |
| Locked spots | Says what opens each one. No pictures |
| Credit, contact, privacy | Not there |

## Real fish and real tackle

- **State records** ([list](http://www.statefishrecords.com/hawaii.html), read from a search result, worth confirming with Hawaiʻi Fishing News): ulua 191 lb, ʻōmilu 28 lb 8 oz, mū 13 lb, kala 12.7 lb, moi 10 lb 4 oz.
- That puts the kala (15 lb) and mū (15 lb) trophies above the real records, and the moi trophy a quarter pound under. The species chart says trophies are game targets, so this is your call. Kala 10, mū 10 and moi 7 would be big, believable fish.
- **Ulua** in the game top out at 112 lb. Room above that for a once-in-a-lifetime fish.
- **Rig:** [Hawaiʻi shore guides](https://www.geocities.ws/nicolaibarcahuntfishhi/shorefishing.html) describe 12 to 14 ft poles, conventional reels and 50 to 80 lb line. The game's rods and lines fit.
- **Reels:** 1.3 and 1.6 m a turn (`mpt`) look fast for an 8000 spinner and a big conventional. Closer to 1.0 to 1.1 m, with the conventional winning on power. Medium confidence, from general tackle knowledge, not a source.
- **Missing:** leader and hook size. A heavy leader is the natural answer to lava, and a good shop item.

## Ideas

- **Slide baiting.** Cast the weight, lock it in the rocks, then slide the big bait down the line. It's Hawaiʻi's own way to catch big ulua and it was made for a cliff like Ka Lae. This could be the thing no other fishing game has.
- **The bell.** You already ring it on a bite. Let players hear it from the menu or the shop and run for the pole.
- **The one that got away.** When a giant spools you, log its guessed weight in the catch log. A loss becomes a reason to come back.

## Order I'd do it in

1. Slack line, lava and pump fixes, then rerun the six links
2. Easier first gate at Ka Lae
3. Surge cap, then drag choices
4. Save the hints, remove the testing switch, fix the casting words
5. Page title, description, one line on what the game is
6. Slide baiting
