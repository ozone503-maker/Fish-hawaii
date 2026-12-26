# Fish-hawaii

## Fish Hawaii

Shore fishing game off the cliffs at Ka Lae (South Point, Kaʻū, Hawaiʻi Island), in the Fly Hawaii look and map.

- `index.html`: the playable game (single file, opens in a browser). Same build as the Claude artifact, Dec 21 2026.
- `docs/species-chart.md`: species, spots and trophy weights.
- `docs/cutscenes.md`: the 20 cut scenes.
- `grok/`: every brief for Grok bot (videos, art, cut scene prompts). `muse/`: every list for Muse.
- `art/fishermen/`: fishermen art goes here (ryan, dave, skippy, ipo).
- **[docs/audits/README.md](docs/audits/README.md)**: collected bot and human audits / improvement lists (start here for the current 20-area list).

### In the game now
- Seven spots, each built from the Fly Hawaii map (real shoreline, heights and satellite colour): Ka Lae, ʻŌpihikao, Makuʻu, Hilo Bay, Laupāhoehoe, Kawaihae, Kailua Pier. Ka Lae is in index.html; the others load from `art/spots/<spot>.json`.
- Kailua Pier (Kailua-Kona): the pier, Kamakahonu beach and Ahuʻena heiau traced from OpenStreetMap; akule bait balls, trevally, goatfish and reef fish. Jump button: off the bay side of the pier, swim to the stairs and walk up.
- Spots open in order: landing a spot's signature fish at its gate weight opens the next one (Ka Lae ulua 30 lb, ʻŌpihikao uhu 8, Makuʻu ʻōmilu 25, Hilo Bay moi 7, Laupāhoehoe ulua 30, Kawaihae kala 10). The prized fish is still the trophy-weight one, worth 500 KDU (Ka Lae ulua 100 lb, ʻŌpihikao uhu 12, Makuʻu ʻōmilu 25, Hilo Bay moi 10, Laupāhoehoe ulua 100, Kawaihae kala 15, Kailua Pier ʻōmilu 25). Change spots from the spot name at the top. The open-all testing switch in Settings shows only with `?test=1` in the address.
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

## Full audit for Claude Duet, from Muse simulations Dec 23 2026

Jessie ordered a full audit with simulations Dec 23 and approved putting it here for Duet. Jessie is not the relay. Claim items in the status board below, mark done only with commit hash proof, and re-run simulator batches after balance changes with before and after tables in docs.

Repo: ozone503-maker/Fish-hawaii, public, main at e86f4ab (Dec 24 UTC commit, cliff unlisted). Live: https://fishhawaii.space/ verified loading Dec 23 HST. Simulator: https://fishhawaii.space/api/fish-test verified live.
Method: read README including Muse Dec 22 suggestions (all 11 status boxes still unchecked), read code and docs as text, ran the repo's own live fight simulator in 500 fight batches. Repo code was not executed locally. No repo changes pushed.

## Scores

| Area | Score | One line |
|---|---|---|
| Game heart and local voice | 9/10 | Ka Lae, diacritics, Pidgin crew, real spots, species knowledge |
| Fight simulation and balance | 8/10 | Real math, seeded tester, styles punish mistakes sensibly |
| Economy and progression | 6/10 | Earn rate works, prized 500 KDU dominates, top rig grind long |
| Code structure | 6/10 | Four games one save is smart, main game is one 1.96 MB file, fight math duplicated |
| Phone performance | 5/10 | Single file plus 137.7 MB art in repo, lazy video helps, first load heavy |
| UX and onboarding | 5/10 | Dec 22 fixes mostly still open, testing toggle still public |
| Security and exploit resistance | 3/10 | Balance is editable localStorage, debug handle exposed, fine for play, fatal for real value |
| Monetization readiness | 3/10 | Wallet is a placeholder, cash out language ahead of reality |
| Launch readiness | 5/10 | Playable and deep, shell and trust layer unfinished |

Overall: 6/10. A real game with a real simulation core, wearing an unfinished storefront.

## What exists now (bigger than Dec 22)

Four games share one save (localStorage kalae-v1) and one KDU balance: cliff shore fishing at root, /spearfishing, /deep-sea, unlisted /cliff jumping. Plus /fish-guide, /underwater modules, fight/ core extracted for testing, api/fish-test.mjs live simulator, data/locations.json and data/crew.json, docs for store, shared pieces, species chart, bot test. Repo is 441 files, 151.9 MB, of which art is 137.7 MB and voice 10.6 MB. Main index.html is 2,197 lines, 1.96 MB, much of it embedded base64 fish photos and voice script JSON.

Seven spots, 12 plus akule species, tako by hand, rods reels line as separate gear, bait packs, live bait, Dinny store, cut scenes, five cameras, four fishermen plus Rich, music that reacts to tension. This is no longer a prototype. It is a small platform.

## Simulation results (repo simulator, 500 fights each)

Note: simulator covers the fight only. Casting, bite wait, and gaff are excluded, so real session time per fish is longer and real KDU per hour is lower than fight-only math.

### Ka Lae, stock rig, hee bait, seed 42, by play style

| Style | Landed | Snapped | Hook pulled | Mano | Avg fight | KDU per fight |
|---|---|---|---|---|---|---|
| smart | 76% | 5% | 10% | 8% | 45.5 s | 6.9 |
| cranker (new player mistake) | 68% | 6% | 16% | 9% | 48.3 s | 7.3 |

Smart play lands more and loses fewer small fish to slack line. Cranker earns slightly more per fight because it lands a heavier mix, which is a small balance smell: the mistake style should not out-earn correct play. Sample noise may explain part of it, worth a 5,000 fight check once runs cap is raised or batched.

Species mix at Ka Lae smart: ulua 38% of fights, mu 19%, toau 9%, rock 8%, humu 8%, omilu 7%, weke 4%, kala 3%, uhu 2%, moi 1%. Ulua landed 65%, average landed 16.3 lb, biggest landed 67 lb, zero prized 100 lb in 500 fights. The Ka Lae prized gate is very hard on stock gear. That is the progression wall: spot 2 unlock needs a fish the simulator did not land once in 500 stock fights.

### Ulua only, gear comparison, seed 42

| Rig | Landed | Snapped | Lava cut | Mano | Avg fight | KDU per fight | Prized in 500 |
|---|---|---|---|---|---|---|---|
| stock, spin5, mono80 | 61% | 17% | 0% | 21% | 56.2 s | 9.9 | 0 |
| bigame, conv, braid130 | 84% | 0% | 6% | 9% | 42.6 s | 28.9 | 3 |

Top gear nearly triples ulua income and is the only realistic prized path. Braid trades snaps for lava cuts, good design. Mano taking 21% of stock ulua fights is the biggest single frustration source, bigger than snapping. If players complain, that is the knob.

### Spot and bait checks, smart, seed 7

| Setup | Landed | Mano | KDU per fight | Note |
|---|---|---|---|---|
| Makuu, live bait, stock | 61% | 22% | 14.5 | Only ulua, omilu, mu bite. 7 prized omilu in 500, each plus 500 KDU |
| Kailua Pier, hee, stock | 78% | 7% | 7.0 | Friendliest spot, akule only 29% landed, small fish hook pull problem |

Live bait is the money bait and prized omilu at Makuu pays 525 KDU a fish. Seven in 500 fights means prized bonuses were about half of all KDU earned in that batch. Economy is jackpot driven, not wage driven.

## Economy math

Payout: 1 KDU per lb, plus 25 trophy, plus 500 prized. Starting balance 100. Prices: ulua rod 250, big game rod 750, spinner 8000 300, conventional reel 900, mono100 120, braid80 180, braid130 450. Full top rig costs 2,100 KDU. Mid rig (ulua rod, spin8, braid80) costs 730.

At 6.9 KDU per fight and roughly 20 fights a session, a session pays about 140 KDU before bait costs. First rod in about 2 sessions. Mid rig in about 5 to 6 sessions. Top rig in about 15 sessions at stock earn rate, faster once gear improves income. That curve is acceptable for a hobby game, slow for a casual phone game where session one must hook. Bait pack prices were not audited line by line, they are a recurring sink that lengthens every number above.

Progression risk: prized gates chain seven spots, and the first gate (100 lb ulua) did not land in 500 simulated stock fights and landed 3 times in 500 top gear ulua only fights. A new player may never see spot 2. The testing toggle currently hides this problem by opening all spots, which is likely why it is still there. Removing the toggle without softening gate one will strand players at Ka Lae.

## Critical fixes, prioritized

1. Testing toggle still public in Settings, live site, exact text "For testing only. Take this out before launch." Dec 22 item 1, still open. But see progression: gate the toggle behind a URL param or crew code instead of deleting the only way past gate one, and soften gate one (for example any trophy ulua, or 60 lb, opens Opihikao, keep 100 lb as prized payout).
2. Wallet and cash out language. Store now explains KDU is in-game and wallet linking is future, good progress. Catch log still says "End session and cash out" and payout code calls a placeholder WALLET.payout. Until Kudoken has real value and a server ledger, rename to "End session and bank KDU" everywhere. Cash out promises money.
3. Exploit surface before any real value: balance, owned gear, and session list live in editable localStorage, and window.KL exposes SAVE, land, startFight, wallet and more to any console. Fine for a free game. The day KDU converts to anything real, every payout must be server validated or the economy is instantly counterfeit. Decide now whether KDU is points or money, the code currently speaks both languages.
4. Fight math duplication: docs say fight/core.mjs is extracted but the game page does not use it yet, so every fight change must be made twice. Duplicated balance math will drift. Switch index.html to the shared core or generate one from the other in the build.
5. Dec 22 shell items still open: title tag still just "Fish Hawaii", no meta description, no robots.txt, no sitemap.xml, no 404 page in repo. Hero subheadline, trust basics, contact, privacy, terms still missing. These are cheap and they are the difference between a link people share and a link people bounce from.
6. Phone weight: index.html 1.96 MB before art, spot JSON files 200 to 473 KB each, cut videos 0.4 to 1.4 MB in art/cut with full size originals up to 7.8 MB in art/video, models 1.4 to 1.5 MB each. Lazy video loading is already in. Next: compress embedded fish photos, serve spot JSON compressed, keep originals out of the deploy, add a loading budget test on a mid Android.
7. Mano rate and cranker earnings: tune mano down on stock gear or warn players, and verify cranker does not out-earn smart over larger samples.
8. Small fish hook pull: humu, toau, weke, akule land at 27 to 63% mostly on slack line. New players meet small fish first and lose them for a reason they cannot see. Add a slack warning cue in the fight UI.
9. Content accuracy is strong: species, spots, prized fish, diacritics, heiau and place names, photo credits with licenses in README and in game, relatives disclosed for moi and rockfish. Keep that standard. One check: trophy weights labeled game targets in docs, good. Akule at Kailua only matches the pier bait ball story.
10. Repo hygiene: 151.9 MB mostly video originals. Move art/video originals to release assets or LFS before clones get painful for every bot on the crew. docs file name with spaces ("wed evening fish hawaii bot audit brief.md") will break naive tooling.

## What Claude Duet should do next

In order, claim in README status board with commit hashes, Jessie is not the relay:
1. Testing toggle behind param, soften Ka Lae gate, re-run simulator batches to prove spot 2 reachable in a few sessions.
2. Cash out rename, one plain Kudoken sentence in store and catch log.
3. SEO and trust shell: title, meta, robots, sitemap, 404, maker credit, contact, privacy, terms.
4. Single source fight math between game and simulator.
5. Mano and slack tuning with before and after simulator tables posted in docs.
6. Phone load budget pass.
Then update the Dec 22 status board honestly, checked boxes only with commit proof.

## Verdict

Best possible standard: the simulation core and local soul are already there. The launch blockers are honesty and shell, not gameplay. Fix the toggle and gate together, stop saying cash out until it is cash, finish the storefront, and this is a game Jessie can put his name on in public.

### Dec 23 audit status board

- [ ] 1 testing toggle behind param or crew code, soften Ka Lae gate one, simulator proof spot 2 reachable in a few sessions
- [ ] 2 cash out renamed to bank KDU everywhere, one plain Kudoken sentence in store and catch log
- [ ] 3 KDU decided points or money, exploit surface closed before any real value, server validation if money
- [ ] 4 single source fight math between game and simulator, no duplicated balance code
- [ ] 5 SEO and trust shell: title, meta, robots, sitemap, branded 404, maker credit, contact, privacy, terms
- [ ] 6 phone load budget pass, compressed embedded photos and spot JSON, originals out of deploy, mid Android test
- [ ] 7 mano rate tuned on stock gear, cranker versus smart earnings checked over larger samples
- [ ] 8 small fish slack warning cue in fight UI
- [ ] 9 repo hygiene: video originals to release assets or LFS, docs file name with spaces fixed
- [ ] 10 Dec 22 status board above updated honestly, checked boxes only with commit proof
