# Cliff jumping

`/cliff` on fishhawaii.space, its own page, not linked from the fishing games. First spot: Kegger Rock on the Molalla River, Oregon (the Ivor Davies Wayside rock, also called Party Rock).

- `index.html`: page and controls. `game.js`: the game. `jumps.json`: one record per jump spot, same shape as the Fish Hawaii locations file.
- Pick a spot with `?spot=<id>`. A new spot (a Hawaii cliff or waterfall) is a new record; set `look.falls` for a waterfall.
- Crew: Jessie, Gavin, Jason, 4Waze, Rich and Ipo. Portraits in `cliff/art/<id>.jpg` (cut from the BroBots fighter art). Ipo uses the fishing game's 3D model; the others are built figures until a model is dropped at `cliff/models/<id>.glb` (T-pose, about 1 unit tall, facing +z, like the fishing crew).
- Voices: only Rich's four jump lines are voiced (from `/voice`). The rest show as captions until voiced.
- Shared with the Fish Hawaii games: the Kudoken balance (`kdu` in localStorage `kalae-v1`). This game only adds to `kdu` when a session ends (1 per 100 points).
- Own save: localStorage `fishhawaii-cliff`. Honors the shared `vib` setting.

How it plays: hold to run, let go in the box to push off. In the air, chain moves (tuck, pike, starfish, knee grab, kick, back flip, front flip, twist). New moves raise the multiplier, repeats count half. Lock in before the water: feet first and straight is a rip, flat is a flop and costs one of three stings, head first costs one too. Swim back to the shelf against the current, walk the path up, go again.

Keys on a computer: hold Space to run, 1 to 5 for poses, Q back flip, E front flip, R twist, L lock in.

Unconfirmed: the 18 ft height (read off Jessie's photo) and 15 ft pool depth. See `check` in `jumps.json`.
