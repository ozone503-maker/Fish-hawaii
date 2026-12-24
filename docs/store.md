# Fish Hawaii store

One store sells everything for every game on fishhawaii.space. The list lives in CATALOG in index.html.

Each item: id, game ('fish' shore fishing, 'spear' for /spearfishing, 'deep' for /deep-sea), cat (rod, reel, line, speargun, boat...), name, price in KDU, its stats, and a short note.

The save (localStorage key kalae-v1) holds the shared KDU balance, SAVE.own (items bought) and SAVE.eq (what is rigged, one per cat). The spearfishing and deep sea pages read and write the same save, so the balance and gear carry across.

Shore fishing gear today:
- Rods: max drag, shock (how much a surge hits the line), cast distance, lift (pumping and turning a fish).
- Reels: line per crank, max drag, drag smoothness, line capacity.
- Line: breaking strength, stretch, cast distance, spool space, lava abrasion.
The rig snaps at the line's rating, drag tops out at the weakest of rod, reel and 90% of the line.
