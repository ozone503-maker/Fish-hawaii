# Fish Hawaii Deep Sea (`/deep-sea`)

Kona offshore trolling on its own page. It lives in this folder only and never touches the shore game's `index.html`.

## How it plays
- Start in a fishing kayak off the Kona reef, 300 m out where the turquoise drops to deep blue. Buy bigger boats with Kudoken: 17 ft skiff (FAD buoy), 25 ft center console (the Grounds off Keāhole), 38 ft sportfisher (the 1,000-fathom curve, fighting chair, Dave on the wire).
- Pick a lure (feather jig, Kona head, bullet head, live aku you caught yourself), an outfit (20 to 130 lb line) and mono or wire leader. Lines in, troll, run to the birds.
- Reel screams: grab the rod, set the hook (pull the phone up, swipe up, or tap).
- The fight: drag lever on the left (Free, Strike, Full, Max), reel handle on the right, Pump the rod, Back down (kayak: Paddle to it). Tilt the phone (or drag sideways) to point the rod at the fish.
- Leader up: small fish are swung aboard; big ones go to the wireman, and can surge off again. Tag and release billfish for a bonus, or keep. Keep a small aku for live bait.
- Kona sunset (Settings, Time of day, on by default): starts at golden hour, the sun sinks west-southwest over open ocean about a degree every 22 seconds, sky goes orange to pink to violet, a glitter path runs across the water, warm light on Hualālai and the coast, clouds pick up the color, and sometimes the last sliver flashes green. Afternoon is the other choice.
- Pays 1 KDU per lb, 25 for a trophy, 500 for each ground's prized fish (reef ono 40 lb, FAD mahimahi 30 lb, Grounds ʻahi 100 lb, curve aʻu, the blue marlin, 500 lb).

## The fight (fight.js)
Pure logic, no 3D, so spearfishing or the shore game can use it.
- Line pays out whenever the fish pulls harder than the drag. Effective drag climbs as the spool empties. Water drag on the line belly adds tension on long runs.
- Line breaks at its rated strength. Head shakes, a new run against heavy drag, a jump with a cranking angler, and a rod not pointed at the fish all spike past it.
- Cranking only gains line when the fish pulls less than the drag; pumping gains line against a heavy fish.
- Fish run, sound, jump, charge the boat (slack line), circle (ʻahi), tire with the work they do, and a manō can show up on a long fight.
- Kayaks get towed (sleigh ride) and flip if a big fish pulls off the side. Boats chafe the line on the hull if the fish gets past the side.
- Phone vibration tracks the pull on the line (Android; iPhone browsers can't vibrate).

## Files
- `species.js`: aʻu (Pacific blue marlin, sold as kajiki), aʻu (striped marlin, sold as nairagi), ʻahi, aku, kawakawa, mahimahi, ono; grounds; lures.
- `fight.js`: the fight model. `catalog.js`: `DEEP_GEAR`, the boats, outfits, lures and leaders with KDU prices, in the same shape as `spearfishing/gear.js` so the shared Fish Hawaii store can import it.
- `world.js`: sky, Kona coast and mountains, ocean with the reef shelf and drop-off. `fishmesh.js`: 3D fish. `vessels.js`: kayak to sportfisher. `audio.js`: synthesised sound and vibration. `game.js`: everything else.
- Real fish photos drop in as `art/fish/<id>.png` (side view, head left, transparent background, 4:1). Until then the skins are painted from each species' real colours and markings.
- Save: one Kudoken wallet with the other games. KDU, owned items (`own`, ids like `deep.kayak`) and equipped items (`eq.boat`, `eq.outfit`, `eq.lure`, `eq.leader`) live in the shared `kalae-v1`; this page touches nothing else there. Catch log, grounds and settings stay in `fishhawaii-deepsea-v1`.
