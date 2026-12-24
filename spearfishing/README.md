# Spearfishing and snorkeling (fishhawaii.space/spearfishing)

Spots: Ka Lae (spear or snorkel), Kealakekua Bay, Two Step, Richardson's (camera only). `?spot=kealakekua&mode=snorkel`. Snorkel mode swaps the spear for a camera: photos are scored on size in frame, side-on angle, distance, sharpness, colour at depth and whether the fish is doing something; best photo per species is kept in localStorage `fishhawaii-snorkel`.

Freediving spearfishing at Ka Lae on the shared underwater engine (`/underwater/`). Own page, own folder: nothing here touches the shore game's `index.html`.

- `index.html`, `game.js`: the game. Breath-hold diving, pole spear or speargun, stone shots and grab fights, curious fish when you lie still, shallow water blackout on the way up, stringer at the float, payout at 1 KDU per legal pound.
- `rules.js`: DLNR size and bag limits (HAR 13-95) and length-weight curves matched to the shore game.
- `gear.js`: spearfishing items for the shared Fish Hawaii store (spears, fins, masks, suits) with prices in KDU and the stats the game reads. Reads `kdu`, `own` and `eq` from the shared save `kalae-v1`; the shared store imports `SPEAR_GEAR` from this file.

Testing: `?gear=spear.gun100,fins.carbon` equips gear without owning it. `?auto=1` skips the title. `?cam=x,y,z,yawDeg,pitchDeg` starts the diver somewhere.
