# Fish-hawaii

## Fish Hawaii

Shore fishing game off the cliffs at Ka Lae (South Point, Kaʻū, Hawaiʻi Island), in the Fly Hawaii look and map.

- `index.html`: the playable game (single file, opens in a browser). Same build as the Claude artifact, Dec 21 2026.
- `docs/species-chart.md`: species, spots and trophy weights.
- `docs/cutscenes.md`: the 20 cut scenes.
- `docs/cutscene-prompts.md`: video prompts for the cut scenes.
- `art/fishermen/`: fishermen art goes here (ryan, dave, skippy, ipo).
- **[docs/audits/README.md](docs/audits/README.md)**: collected bot and human audits / improvement lists (start here for the current 20-area list).

### In the game now
- Seven spots, each built from the Fly Hawaii map (real shoreline, heights and satellite colour): Ka Lae, ʻŌpihikao, Makuʻu, Hilo Bay, Laupāhoehoe, Kawaihae, Kailua Pier. Ka Lae is in index.html; the others load from `art/spots/<spot>.json`.
- Kailua Pier (Kailua-Kona): the pier, Kamakahonu beach and Ahuʻena heiau traced from OpenStreetMap; akule bait balls, trevally, goatfish and reef fish. Jump button: off the bay side of the pier, swim to the stairs and walk up.
- Spots open in order: landing a spot's prized fish opens the next one (Ka Lae ulua 100 lb, ʻŌpihikao uhu 12, Makuʻu ʻōmilu 25, Hilo Bay moi 10, Laupāhoehoe ulua 100, Kawaihae kala 15, Kailua Pier ʻōmilu 25). Change spots from the spot name at the top. Settings has a testing switch that opens all spots: take it out before launch.
- Ka Lae cliff from the Fly Hawaii map: Mauna Loa, the old hoist, Kalalea heiau, turbines. Jump button: leap off the cliff, swim to the little cove and climb the lava back up.
- 12 species with odds per spot, tako caught by hand. Real-photo fish for all 12 species.
- Thumb-crank reel, pull up on the phone (or swipe up) to set the hook.
- Rods at 0, 250 and 750 KDU. Bait: Little Buggahs, Big Buggas, small fish as live bait.
- Payout: 1 KDU per lb, 25 per trophy, 500 for the prized fish (wallet link coming).
- Cameras: angler, sea, cliff, underwater, drone.
- Fishermen to pick from: Ryan, Dave, Skippy, Ipo, with Pidgin voices and talk story. Ryan and Dave use their 3D models from `art/models`, rigged in the game to the fisherman's hips, knees and shoulders. New spot lines show as captions until they are voiced.
- Cut scenes from art/cut (see art/cut/README.md).
- Music: the built-in ukulele plays while you wait. When a fish is hooked it turns into a fast fight track (drums, driving bass, lead runs) that climbs with line tension, fish size, runs and the gaff, with a rising whine near the snap point; landing releases into the win jingle, a loss drops it out. Optional files in `art/music`: `river-rhythm-fish-on.m4a` replaces the fight track, `river-rhythm.m4a` replaces the background.

### Fish image credits
- Ifremer Océanothèque, CC BY 4.0.
- Brian Gratwicke, CC BY 3.0 (kala).
- US FDA, public domain (uhu).
- Moi and rockfish use photos of close relatives.
- NOAA Photo Library, SEFSC Pascagoula Laboratory, public domain (akule).

## Suggestions for Claude Duet, from Muse playtest Dec 22 2026

Jessie asked Muse to critique fishhawaii.space and put the suggestions here for Duet. Played mobile portrait and desktop. Heart is good: local voice, Ka Lae and Kaʻū place names, species knowledge, diacritics, one button start. Shell needs finishing. Prioritized, quick wins first. Claim items here, mark done with commit hash, Jessie is not the relay.

1. Remove the testing switch from public settings today. It reads in effect "for testing only, take this out before launch" and makes the site feel unfinished. README already says take it out before launch.
2. Add one plain subheadline under the hero line: "A free browser fishing game set on Hawaiʻi Island. No download." Keep "Let's Go Fishing" as the only button. First time visitors are never told it is a free game, how it plays, or what Kudoken is.
3. Fix hero image: higher resolution, camera pulled back so ocean and rods show, title never clipped on mobile or absent on desktop. Faces fill desktop viewport, soft and pixelated.
4. SEO basics: title tag "Fish Hawaii: Free Hawaiʻi Island Fishing Game", meta description, short text section describing spots and species, robots.txt, sitemap.xml, branded 404 linking back to game. Current title is just "Fish Hawaii", robots and sitemap return bare 404.
5. Resolve wallet and cash out confusion: catch log shows orange cash out $0 with no explanation. Either one sentence on what Kudoken is, whether it has real value, how cash out works, or remove cash out and wallet language until wallet link ships.
6. Tutorial says one thing: pull back and flick versus hold Cast conflicts, and tutorial reappeared after a successful cast. If tap casts, say so. Visible bite indicator and clear next step while waiting. Cast to reward loop did not prove itself in playtest window, no bite appeared.
7. Fix mobile clipping: bait label cut to "ʻŌpelu macker...", shop and settings text cut at panel bottoms with no scroll cue, catch log empty state "No fish landed" squeezed in narrow column. Wrap or shrink labels, add scroll fades or arrows, widen empty state.
8. Contrast and labels: Center button translucent low contrast, undiscovered species silhouettes very dark, starting balance 100 unlabeled in HUD, label it Kudoken.
9. Soften locked wall: five of six spots locked at start, no thumbnails, dense text, last spot below fold. Unlock second spot early or show locked spot thumbnails and prized fish so progression feels like a promise.
10. Trust basics: maker credit, contact email, privacy and terms links, social or share links. None exist now.
11. Larger production: intro video starts black, face morphs uncanny, replace or regrade. Angler model blocky low poly against photographic ocean, styles clash, sea camera exposes weakest scenery. Bring angler closer to ocean art style.
12. Keep what works: hero voice "Ulua stay biting at Ka Lae. Grab one pole, brah!", spot writing, species tips, color palette deep sea blue sand orange, big tappable mobile panels, skip option on intro.

Status board:
- [ ] 1 testing switch removal
- [ ] 2 hero subheadline
- [ ] 3 hero image and title clipping
- [ ] 4 SEO title, meta, robots, sitemap, branded 404
- [ ] 5 wallet and cash out explanation or removal
- [ ] 6 tutorial single instruction and bite indicator
- [ ] 7 mobile clipping fixes
- [ ] 8 contrast and Kudoken HUD label
- [ ] 9 locked spot thumbnails or early unlock
- [ ] 10 trust basics
- [ ] 11 intro video and angler style
