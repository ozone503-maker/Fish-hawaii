# Big Island Cliff Jumping

`/cliff` on fishhawaii.space, its own page, not linked from the fishing games. First spot: the Wailuku River in Hilo, Hawaiʻi Island. Art slots in `cliff/art/spots/wailuku/`.

- `index.html`: page and controls. `game.js`: the game. `jumps.json`: one record per jump spot, same shape as the Fish Hawaii locations file.
- Pick a spot with `?spot=<id>`. A new spot (a Hawaii cliff or waterfall) is a new record; set `look.falls` for a waterfall.
- Crew: Jessie, Gavin, Jason, 4Waze and Rich (Ipo is a judge, not a jumper). Portraits in `cliff/art/<id>.jpg` (cut from the BroBots fighter art). Ipo uses the fishing game's 3D model; the others are built figures until a model is dropped at `cliff/models/<id>.glb` (T-pose, about 1 unit tall, facing +z, like the fishing crew).
- Voices: only Rich's four jump lines are voiced (from `/voice`). The rest show as captions until voiced.
- Shared with the Fish Hawaii games: the Kudoken balance (`kdu` in localStorage `kalae-v1`). This game only adds to `kdu` when a session ends (1 per 100 points).
- Own save: localStorage `fishhawaii-cliff`. Honors the shared `vib` setting.

How it plays: tap to start running. The faster you tap, the faster you run, and run speed at the edge is jump power. Press and hold to bend your knees, let go to leap; the closer to the edge you let go, the better (never let go and you run off the edge, half points). In the air, chain moves (tuck, pike, starfish, knee grab, kick, back flip, front flip, twist). New moves raise the multiplier, repeats count half. Go in feet first (pencil) or head first (dive) within 10 degrees of vertical; a rip barely splashes. Cannonball is the safe bail out. Only a real belly flop or back slap stings (three stings ends the day). The phone shakes on entry by how hard you hit. Score is driven mostly by how many tricks you complete before you hit the water. Every jump gets eight scores out of 10, totaling out of 80: automatic Difficulty, automatic Technical Execution, and judges Ipo, Erv, Dinny, Dia, Buffbot Bro and ShockBot, who each score the whole jump out of 10 on the same things (tricks, combos, difficulty, landing, entry angle, splash, edge, power), each with their own taste: Ipo judges the entry and loves a clean rip, Erv hard tricks, Dinny the edge and the show (he holds up a sign), Dia judges difficulty and loves hard tricks, Buffbot Bro judges creativity and loves variety, combos and the show, ShockBot hype and showmanship and loves big combos, power and big air. Tubers and rafters drift through the pool; a cannonball on one capsizes it (+500 points tube, +800 raft, Dinny bumps his card) and pays Kudoken straight to the shared balance: (10 tube or 25 raft + 6 per rider dumped) x impact (0.5 to 1.2 by entry speed), about 15 to 20 for a tube and 35 to 45 for a raft, any other entry bounces off (+150). Spins are capped at what a body can do from this height (about 2.5 flips and a twist at most). Swim back to the shelf, walk the path up, go again.

Camera: drag to swing it, pinch or scroll to zoom, double tap to reset.

Keys on a computer: Space to tap, hold Space to crouch, 1 to 5 for poses, Q back flip, E front flip, R twist, F feet first, D head first, C cannonball.

Placeholders: the 48 ft height and 22 ft pool depth. See `check` in `jumps.json`.
