# Shared pieces for every Fish Hawaii game

Four games live on fishhawaii.space and share one player:
- Cliff fishing: / (index.html)
- Spearfishing and snorkeling: /spearfishing
- Deep sea: /deep-sea
- Cliff jumping: /cliff, an unlisted page with its own crew (Jessie, Gavin, Jason, 4Waze, Rich, Ipo) and save key fishhawaii-cliff. It adds to kdu and honors vib. Nothing in the fishing games links to it.

## One save
localStorage key `kalae-v1`, a JSON object every page reads and writes back. Change only your own keys and keep the rest.
- `kdu`: the one Kudoken balance. Add your session payouts and take away purchases.
- `own`: items bought, keyed by item id ({stock:1, kayak:1, 'spear.pole':1, ...}).
- `eq`: what's rigged, one id per slot. Shore game slots: rod, reel, line. Spearfishing: spear, fins, mask, suit, camera. Deep sea: boat, outfit, lure, leader. Cliff jumping: pick slot names that don't clash, like jump_*.
- `vib` (false = no vibration) and `motion` (false = no phone motion) are the player's settings. Honor them in every game.

## One store
The store in index.html sells everything, grouped by game (Shore fishing, Spearfishing, Deep sea). Cliff jumping stays out of it while it's unlisted. Each game keeps its items in its own file, with id, name, price in KDU, a slot or kind, a short description and stats, and the store reads them:
- spearfishing/gear.js exports SPEAR_GEAR
- deep-sea/catalog.js exports CATALOG
Category videos from Grok go in art/store/<game>-<category>.mp4 and load only when tapped.

## One map
data/locations.json has one record per place: region, water (salt or fresh), the modes that really fit there with the game path, day-to-day conditions, fish lists by mode, prized fish and terrain. Send additions to the fish thread, which keeps the file.

## One crew
data/crew.json lists the crew (Ryan, Dave, Skippy, Ipo, Rich) and Dinny, the shopkeeper, with portrait, 3D model and voice. Dinny never talks and holds up sign cards. Rich speaks plain English (he's from Oregon). Dave and Skippy talk strong Pidgin, and Ryan and Ipo talk medium local.

## Phone feel
- Vertical 9:16 first, since the games are played upright.
- Tilt to steer: deviceorientation gamma measured from where the phone was held when the action started, with a 7 degree dead zone and full turn at about 32 degrees. Swiping up and to one side does the same on screen.
- A sharp pull up (devicemotion) is the strike or pump, and swiping up works too.
- Vibration: Android has no strength control, so pulse length is the strength. A light tick is 15 to 40 ms, a steady tug 40 to 130 ms, a hard hit 110 to 160 ms, and a rattle is a pattern like [70,45,70,45,70].
- Crank: one turn of the on-screen crank moves only that much line, and nothing moves when the thumb stops.

## Water look
- Salt: clear turquoise over reef, deep cobalt offshore, black lava. That's the north star photo look.
- Fresh (Big Island rivers): green-clear cold water over black basalt, jungle on the banks, waterfalls, no waves, and a current you can see on the surface.

## Units
Everything the player reads is in pounds: fish weight, line rating, drag and break strength, since Hawaii gear is rated in lb and Kudoken pay by the pound. Games can keep kg inside the code, but they show lb (1 kg = 2.2046 lb).
