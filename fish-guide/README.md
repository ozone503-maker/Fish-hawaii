# Fish guide

The guide page at fishhawaii.space/fish-guide/. Phone first, reads `fish.json`.

## fish.json is the one list
Every species lives here once, with its Hawaiian name, English and scientific names, photo, size, where it lives on Hawaiʻi Island, how it behaves and the DLNR rule.

- `status: "in"` fish are in a game now. Each game's own numbers sit under `games.shore`, `games.spear` or `games.deep`, keyed by the id that game uses, so a game can load this file and look up its fish by id.
- `status: "missing"` fish are real species a player could meet that no game has yet. `fits` says which games they would suit, `spots` says where.
- `spotOrder` and `spots` hold the shore spots, their prized fish and any spot rules.
- `diveSpots` holds the dive and snorkel spots. Which fish turn up at each comes from the spearfishing thread's survey file, `underwater/spots-data.json`, as `games.spear.diveSpots` on game fish and `dive` on the rest. When the shared `data/locations.json` lands, these can read from it instead.

## Link straight to a fish
`/fish-guide/?fish=ulua` opens the guide on that fish. Games can use this from a catch card or the store.

## When a game adds a fish
Run `node fish-guide/check.mjs` from the repo root. It lists any fish a game has that the guide does not, then add the entry to `fish.json`. When a missing fish goes into a game, change its `status` to `in` and add its `games` block.

## Photos
`photos/` holds the cut-out specimen photos from the shore game. Deep sea photos load from Wikimedia Commons, credited on each fish with a link to the file page. Rules are from the DLNR Division of Aquatic Resources, read Dec 23, 2026.
