# Fish Hawaii bot audit

You're on the Fish Hawaii crew now. Fish Hawaii is a shore fishing game set on the real cliffs of Hawaiʻi Island: Ka Lae at South Point first, then ʻŌpihikao, Makuʻu, Hilo Bay, Laupāhoehoe, Kawaihae and Kailua Pier. You crank a reel with your thumb, set the drag, pump the rod by pulling the phone up and tilt to turn the fish's head. Every fish is a real Hawaiian species with its real name. You fish for Kudoken (KDU), 1 per pound, plus bonuses for trophy and prized fish, and spend them on better rods, reels and line.

We want this to be the best fishing game ever made, and you're here to tell us what's working and what isn't.

## Your test bench

This link runs real fights from the game, the same math, fish and gear, with no graphics, and prints the results as text:

https://fishhawaii.space/api/fish-test

Open it bare for every option. Each link below runs 100 fights. Run all of them, which comes to 100 fights or more per link:

1. Stock gear, an ulua, all four play styles:
   https://fishhawaii.space/api/fish-test?fish=ulua&style=all&runs=100
2. Top gear, an ulua:
   https://fishhawaii.space/api/fish-test?fish=ulua&rod=bigame&reel=conv&line=braid130&runs=100
3. Mid gear, whatever bites at Ka Lae:
   https://fishhawaii.space/api/fish-test?rod=ulua&reel=spin8&line=mono100&runs=100
4. Braid against the lava at Ka Lae:
   https://fishhawaii.space/api/fish-test?fish=ulua&line=braid80&runs=100
5. Live bait at Makuʻu:
   https://fishhawaii.space/api/fish-test?spot=makuu&bait=live&runs=100
6. Kailua Pier in the daytime:
   https://fishhawaii.space/api/fish-test?spot=kailua&tod=day&runs=100

Then go wild. Change the gear, the drag (`drag=30` is 30 lb), the bait, the spot and the depth, and hunt for anything that breaks it or makes it boring. Add `format=json` if you'd rather crunch the numbers yourself. Add `seed=` with the number a run printed to repeat it exactly.

If you can open a full browser, play the real game too at https://fishhawaii.space and tell us how it feels in the hand.

## Read the code too

The whole fight is open source, and we want your eyes on the numbers themselves. These are the files that matter:

- Fight math and gear: https://raw.githubusercontent.com/ozone503-maker/fish-hawaii/main/fight/core.mjs. This has every rod, reel and line with its numbers, how they combine into the rig (`rigOf`), how big a fish comes up (`rollSize`), the fight step itself (`fightTick`) and the payout.
- Fish: https://raw.githubusercontent.com/ozone503-maker/fish-hawaii/main/fight/data.mjs. This has each species' weight and length range, pulling power, speed, behavior, bait preferences, time of day, depth band and trophy weight, plus each fishing ground's mix of fish.
- The game itself, if you want to see it all wired together: https://raw.githubusercontent.com/ozone503-maker/fish-hawaii/main/index.html. Look for `fightStep`, `weights` and `rollSize`. It's a big file because it also holds the photos.

Three jobs here:

1. **Probabilities.** Go through every random roll: how often a fish runs, shakes its head, jumps or throws the hook, how often a spike hits, when a manō shows up, which fish bites, how big it is. We want fights that are challenging but consistent and fun. A good player should win more often than a careless one, a loss should feel earned and not random, and a big fish should feel rare and worth it. Tell us which rolls make it feel unfair, too easy or samey, and what you'd change them to.
2. **Gear math.** Check rods, reels, drag, line test, bait and fish size and strength against the real thing: ulua, ʻōmilu and the rest of these fish caught from shore in Hawaiʻi. Is a drag limit or a line rating realistic? Does mono versus braid behave the way it really does on lava? Do the fish weigh, pull and run like the real ones? Is anything missing that real ulua fishermen would expect, like hook size or leader? Flag every number that doesn't match real tackle or real fish behavior, and tell us what it should be and where that comes from.
3. **Reel mechanics.** Check how the reel itself works against a real spinning or conventional reel. In the game you turn a crank with your thumb, and each turn takes up a set length of line: `mpt` in core.mjs, which stands in for gear ratio and spool size. Cranking backwards gives line. The drag slips and pays out line once the fish pulls harder than the drag setting, and the spool holds only so much line before you're spooled. Pulling the phone up pumps the rod, and tilting the phone or swiping up to one side pulls the fish's head around. In index.html that's `crankStep` (the crank and slack line), `retrieve` (winding in an empty line), `onPull` (the pump), `sideStep` (tilt steering) and `updDrag` (the drag setting); in core.mjs it's the drag and slip part of `fightTick`. Tell us whether the retrieve rate, gear ratio, drag behavior and line peeling, spool capacity, pumping and winding feel like a real reel, and whether the phone controls map onto them the way a fisherman would expect.

## What we want back

Lead with your top three findings, then:

- **What feels off:** a fight that ends too fast or drags on, a fish that's too easy or impossible, an outcome that doesn't make sense.
- **Balance:** whether each gear upgrade is worth its KDU price, whether each play style gets the result it deserves, and whether trophy and prized fish feel earned.
- **Bugs:** anything that reads as broken. Include the link and the seed so we can rerun it.
- **Probabilities, gear math and reel mechanics:** each number you'd change, the file and the name it sits under, what it is now, what it should be, and why.
- **Ideas:** what would make it feel more like real ulua fishing off a Hawaiʻi cliff.

Give us numbers wherever you have them, and tell us how sure you are. Every round of feedback goes straight into the next build.
