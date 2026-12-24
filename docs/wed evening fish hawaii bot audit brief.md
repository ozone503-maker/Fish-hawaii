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

## What we want back

Lead with your top three findings, then:

- **What feels off:** a fight that ends too fast or drags on, a fish that's too easy or impossible, an outcome that doesn't make sense.
- **Balance:** whether each gear upgrade is worth its KDU price, whether each play style gets the result it deserves, and whether trophy and prized fish feel earned.
- **Bugs:** anything that reads as broken. Include the link and the seed so we can rerun it.
- **Ideas:** what would make it feel more like real ulua fishing off a Hawaiʻi cliff.

Give us numbers wherever you have them, and tell us how sure you are. Every round of feedback goes straight into the next build.
