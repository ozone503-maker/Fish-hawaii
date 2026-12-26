# Fish Hawaii store

One store sells everything for every game on fishhawaii.space. The list lives in CATALOG in index.html.

Each item: id, game ('fish' shore fishing, 'spear' for /spearfishing, 'deep' for /deep-sea), cat (rod, reel, line, speargun, boat...), name, price in KDU, its stats, and a short note.

The save (localStorage key kalae-v1) holds the shared KDU balance, SAVE.own (items bought) and SAVE.eq (what is rigged, one per cat). The spearfishing and deep sea pages read and write the same save, so the balance and gear carry across.

Shore fishing gear today:
- Rods: max drag, shock (how much a surge hits the line), cast distance, lift (pumping and turning a fish).
- Reels: line per crank, max drag, drag smoothness, line capacity.
- Line: breaking strength, stretch, cast distance, spool space, lava abrasion.
The rig snaps at the line's rating, drag tops out at the weakest of rod, reel and 90% of the line.
- Kite and bag rigs (Ka Lae only, on the offshore ENE trades): Floating bag rig 150 KDU (about 150 m out at 20 kt, needs the 12 ft ulua pole or heavier), Fishing kite rig 600 KDU (about 260 m out at 20 kt, needs the Kaʻū big game pole). Reach grows with the wind and stops 80 m short of the reel's line capacity, so heavier line and bigger reels let it go farther. They reach the open-water fish: ʻahi, mahimahi, big ulua, and the rare aʻu (blue marlin). Deep-water fights are sped up to about 2 to 3 minutes: a first run off the clip, pump and gain rounds, then the gaff at the cliff.
