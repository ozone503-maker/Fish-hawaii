# 3D quality pass: all crew

Date: 2026-12-25. Checked against the river outfit full bodies in `cliff/art/river-outfits/`, the 42 air and water shots in `cliff/art/snapshots/` (7 jumpers x 6, Vidu set added Dec 25), and the Maxwell package in `cliff/models/maxwell-input/`. This is the bar every 3D model has to clear before it goes in game. No models were generated in this run.

## Global rules for every character
- Faces: lock to the river outfit face, not the cast sheet face. Cast sheet is older and cleaner than the game look. Neutral expression on the model, expression lives in animation and splash timing.
- Proportions: real builds, nobody slimmed or bulked by the generator. Height differences are gameplay readability: Jessie lean and tall, Rich and Maxwell heavy, Ipo tall, Erv and Dinny short and wide, BuffBot oversized on purpose.
- Clothes: river outfit is the game skin for everyone. Solid shorts colors are the team read at distance, keep them exact: Jessie light blue, Gavin royal blue, Jason dark teal, 4Waze black, Rich navy, Ipo white tank plus khaki cargo, Maxwell black. No logos, no text on any model.
- Air: hair and loose cloth need secondary motion or they read as helmets. Long hair (Jessie, Maxwell) and Ipo ears are the three rig risks. Shorts hems flap, tank top stays put.
- Water: one wet material state for all: skin roughness down, shorts darker and heavier, hair clumped. Splash size scales with body mass: Maxwell and Rich biggest, Ipo and Jason smallest. Entry foam ring plus crown splash, no cartoon droplets.
- Feet: barefoot for all human jumpers except Jessie, whose light blue Crocs stay on in air and water. That is canon, model them as part of his mesh.

## Per character
- Jessie: hair DOWN, no bun, big white-grey beard. Light blue trunks, light blue Crocs. Lean, weathered, not a bodybuilder. Air shots show Crocs staying on, keep that. Watch: generators shrink the beard and tidy the hair, reject both.
- Gavin: short hair, grey-flecked beard, royal blue shorts, barefoot in game (one river still has a flip flop, ignore it). Solid dad build. Face reads friendly, keep it.
- Jason: short dark hair, light stubble, dark teal shorts, chain. Athletic, lightest human jumper, fastest rotation in sim terms. Watch: generator aging him up.
- 4Waze: full black beard, muscular, black shorts. Memorial character, dignity bar highest: no goofy squash in bad-jump animation, face never distorted for comedy.
- Rich: bald, big belly, navy shorts, joyful face. Heavy splash class with Maxwell. Watch: generators slimming him, reject.
- Ipo: tall grown young-adult pink humanoid dog, pink fur everywhere, floppy ears, muzzle, blue eyes, white tank, khaki cargo shorts, pink dog feet. Never childlike, never human woman body, never poodle curls. Fur is a texture plus silhouette, not strand sim. Ears and tail area need air motion. Wet fur darkens pink, does not go grey.
- Maxwell: see `cliff/models/maxwell-input/README.md`. Long curly brown hair mass, reddish beard, full tattoo sleeves as texture, black board shorts, chain baked to texture. Heaviest splash, slowest rotation.
- Erv: cane toad scientist, sunglasses down, white tank, dark shorts, wide short build, big toad feet. Judge and crew, not a jumper in current cast. Sunglasses are part of the head mesh.
- Dinny: orange frog, teal swim outfit in river set, no sign in river clothes. Mute, sign cards only outside the river set. Smallest crew member, scale him honestly next to Erv.
- Dia: brown hair, straw hat, teal outfit, tattooed arm. Judge. Hat needs a strap or it leaves in any air shot, keep her grounded as judge.
- BuffBot: chrome robot, teal shorts, exaggerated muscle proportions are correct. Metal material, water beads and runs off, no wet skin shader. Reflections carry him, keep environment map jungle green.
- ShockBot: gold robot, leopard hat, sunglasses, headphones, turquoise necklace, BLACK mustache, blue shirt and shorts in river set, no mic outside Sonic Check. Mustache is geometry, check it in every render, generators drop it or grey it.

## Gaps before full 3D cast
- Only Maxwell has turnaround plus transparent river art. Every other crew member needs the same package before generation: A-pose front, side, back, transparent, river outfit. River v3 stills are scene shots, not model inputs.
- Air and water reference exists for the 7 jumpers only. Erv, Dinny, Dia, BuffBot, ShockBot have no air or water set, fine while they are judges and crew, needed the day any of them jumps.
- GLBs in `cliff/models/` today: jessie, gavin, jason, 4waze, rich, ipo, vidu. No maxwell.glb: blocked on an image-to-3D generator, input package ready, none faked. Maxwell is the next model to prove the pipeline at this bar.

## Addendum, Dec 25, 2026

Vidu river outfit and snapshots landed, so Vidu joins the reference set: long black hair, mustache and chin beard, dark teal shorts, barefoot. Hair mass and shorts color are his reads in air. Dinny judge stills landed at `cliff/art/dinny-judge/` with blank cards and a straw hat in the judge set, separate from his river clothes with no sign.
