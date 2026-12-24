# Cliff jumping

`/cliff-jumping` on fishhawaii.space. First spot: Kegger Rock on the Molalla River, Oregon (the Ivor Davies Wayside rock, also called Party Rock).

- `index.html`: page and controls. `game.js`: the game. `jumps.json`: one record per jump spot, same shape as the Fish Hawaii locations file.
- Pick a spot with `?spot=<id>`. A new spot (a Hawaii cliff or waterfall) is a new record; set `look.falls` for a waterfall.
- Shared with the other games: crew art and models in `/art`, Rich's voice clips in `/voice`, and the Kudoken balance (`kdu` in localStorage `kalae-v1`). This game only adds to `kdu` when a session ends (1 per 100 points).
- Own save: localStorage `fishhawaii-jump`.

How it plays: hold to run, let go in the box to push off. In the air, chain moves (tuck, pike, starfish, knee grab, kick, back flip, front flip, twist). New moves raise the multiplier, repeats count half. Lock in before the water: feet first and straight is a rip, flat is a flop and costs one of three stings, head first costs one too. Swim back to the shelf against the current, walk the path up, go again.

Keys on a computer: hold Space to run, 1 to 5 for poses, Q back flip, E front flip, R twist, L lock in.

Unconfirmed: the 18 ft height (read off Jessie's photo) and 15 ft pool depth. See `check` in `jumps.json`.
