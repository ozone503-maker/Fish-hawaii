# Fish-hawaii

## Fish Hawaii

Shore fishing game off the cliffs at Ka Lae (South Point, Kaʻū, Hawaiʻi Island), in the Fly Hawaii look and map.

- `index.html`: the playable game (single file, opens in a browser). Same build as the Claude artifact, Dec 21 2026.
- `docs/species-chart.md`: species, spots and trophy weights.
- `docs/cutscenes.md`: the 20 cut scenes.
- `docs/cutscene-prompts.md`: video prompts for the cut scenes.
- `art/fishermen/`: fishermen art goes here (ryan, dave, skippy, ipo).

### In the game now
- Six spots, each built from the Fly Hawaii map (real shoreline, heights and satellite colour): Ka Lae, ʻŌpihikao, Makuʻu, Hilo Bay, Laupāhoehoe, Kawaihae. Ka Lae is in index.html; the others load from `art/spots/<spot>.json`.
- Spots open in order: landing a spot's prized fish opens the next one (Ka Lae ulua 100 lb, ʻŌpihikao uhu 12, Makuʻu ʻōmilu 25, Hilo Bay moi 10, Laupāhoehoe ulua 100, Kawaihae kala 15). Change spots from the spot name at the top. Settings has a testing switch that opens all spots: take it out before launch.
- Ka Lae cliff from the Fly Hawaii map: Mauna Loa, hoist, ladder, Kalalea heiau, turbines.
- 12 species with odds per spot, tako caught by hand. Real-photo fish for all 12 species.
- Thumb-crank reel, pull up on the phone (or swipe up) to set the hook.
- Rods at 0, 250 and 750 KDU. Bait: Little Buggahs, Big Buggas, small fish as live bait.
- Payout: 1 KDU per lb, 25 per trophy, 500 for the prized fish (wallet link coming).
- Cameras: angler, sea, cliff, underwater, drone.
- Fishermen to pick from: Ryan, Dave, Skippy, Ipo, with Pidgin voices and talk story. New spot lines show as captions until they are voiced.
- Cut scenes from art/cut (see art/cut/README.md).

### Fish image credits
- Ifremer Océanothèque, CC BY 4.0.
- Brian Gratwicke, CC BY 3.0 (kala).
- US FDA, public domain (uhu).
- Moi and rockfish use photos of close relatives.
