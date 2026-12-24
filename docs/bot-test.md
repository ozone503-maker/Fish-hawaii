# Fish Hawaii fight tester

A link any bot can open: it runs real shore-game fights with no graphics and prints what happened as plain text.

https://fishhawaii.space/api/fish-test

Open it with no parameters for the full list. The main ones:

| param | what it sets | default |
|---|---|---|
| spot | kalae, opihikao, makuu, hilo, laupahoehoe, kawaihae, kailua | kalae |
| fish | ulua, omilu, mu, kala, uhu, moi, nenue, rock, weke, toau, humu, akule, or any | any |
| bait | opae, hee, ika, opelu, little, big, live, lure | hee |
| rod / reel / line | stock, ulua, bigame / spin5, spin8, conv / mono80, mono100, braid80, braid130 | stock / spin5 / mono80 |
| style | smart, cranker, gentle, heavy, or all | smart |
| drag | drag in lb, instead of the style's own | |
| cast, depth, tod | cast in metres; bottom, mid or surface; dawn, day, dusk or night | 45, bottom, dusk |
| runs | fights per run, up to 500 | 100 |
| seed | repeat the exact same fights | random |
| format | text or json | text |

Examples:
- Stock gear on an ulua, all four play styles: `/api/fish-test?fish=ulua&style=all&runs=100`
- Best gear on an ulua: `/api/fish-test?fish=ulua&rod=bigame&reel=conv&line=braid130&runs=100`
- Whatever bites at Makuʻu on live bait: `/api/fish-test?spot=makuu&bait=live&runs=100`

## What it runs

`fight/core.mjs` is the shore game's fight step with the drawing, sound and vibration taken out: the same runs, head shakes, drag slipping, line strain and snapping, line wear, stamina, jumps, lava cut-offs, slack and manō. `fight/data.mjs` holds the game's own fish and fishing grounds, pulled from the game source by `fight/extract.mjs` (run it from the game source folder).

Each style stands in for a player's thumb and phone:
- smart: drag at a third of the line, cranks between runs, stops while it runs or jumps, pumps when it stalls, steers its head against each run
- cranker: cranks nonstop, never steers or pumps
- gentle: light drag, cranks only when the fish rests
- heavy: drag maxed out, cranks through everything but jumps

What it leaves out: casting and the wait for a bite, and the gaff at the foot of the cliff (a fish that reaches the cliff counts as landed). Rod tip heights per spot are rounded estimates. The game page doesn't use this file yet; the next game push switches it over, so until then a fight change has to go into both.
