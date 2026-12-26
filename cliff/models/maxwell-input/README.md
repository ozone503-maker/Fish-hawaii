# Maxwell Edison: 3D prep package

Date: 2026-12-25. Status: prep art landed in the repo at cliff/models/maxwell-input/, no GLB made.

## Source checked
- Photo: `~/workspace/user/files/3766_0_mknt.jpg` (891x1332). Long curly brown hair, short reddish beard, blue eyes, tattooed forearms, silver chain, black pumpkin-skull tee.
- Existing T-pose: `~/workspace/maxwell-edison-final/maxwell-3d-tpose-transparent.png` (1280x1920, real alpha, content bbox 64,304 to 1216,1694). PASS. Copied into this folder as `maxwell-tpose-transparent-existing.png`.
- Existing turnaround: `~/workspace/maxwell-edison-final/maxwell-3d-turnaround-transparent.png` (1920x1280, real alpha) but FAIL for 3D use: front and back fingertips are cropped at both frame edges (alpha bbox touches x=0 and x=1920). Superseded by the new sheet below. Keep the old file, do not feed it to a 3D generator.

## New art in this folder
- `maxwell-turnaround-front-side-back-transparent.png` (2048x1152, real alpha, 78.9% transparent, content bbox 120,121 to 1914,1056). A-pose front, true side, back. Same outfit all views: pumpkin-skull tee front, plain black back, black jeans, black boots. Nothing cropped, shared baseline, heads aligned.
- `maxwell-turnaround-front-transparent.png` (638x995), `maxwell-turnaround-side-transparent.png` (265x996), `maxwell-turnaround-back-transparent.png` (614x993). Split from the sheet for generators that take one view per slot.
- `maxwell-river-outfit-transparent.png` (1280x1920, real alpha, 78.1% transparent). Shirtless, plain black board shorts, barefoot, chain kept, tattoos full sleeves, natural 200 lb build not slimmed. This is the cliff game outfit.
- Checker previews sit beside each PNG to prove the alpha. Raw white-background generations are in `raw/`.
- QC: face matches photo, hair volume and length consistent front/side/back, hands and fingers complete in all views, boots complete, no text, no extra limbs. Minor: faint light fringe in the curls on dark backgrounds from the white key, and tattoo artwork is impressionistic, not his exact ink. Both fix at texture stage, not blockers for mesh generation.

## GLB blocker, plain
No image-to-3D generator is available in this workspace run, so no `.glb` was made and none was faked. This package is the input set for whichever generator Jessie picks (Tripo, Meshy, Rodin, Grok 3D, or similar). Recommended settings when he runs it:
- Input order: front, side, back splits. River outfit front as the cliff-game skin reference, or generate the river version as the game model and keep the tee version for fighter/driver.
- A-pose is deliberate: rigs better than T-pose for shoulders and long hair.
- Symmetry OFF: tattoos and hair part are not symmetric.
- Scale: 6 ft 0 in = 1.83 m, 200 lb build. Set real-world scale in the generator, do not eyeball it next to Jessie.
- Hair: expect the curls to come back as one sculpted mass. That is correct for game use. Do not ask the generator for strand hair.
- Output: quad or clean triangle mesh, PBR textures, humanoid rig, GLB. Then check: fingertip count, boot soles, shorts hem, chain pendant (likely bake it into texture, drop the geometry).
- Wet look is a material pass in game (roughness down, darker shorts), not a second model.

## Cast wiring
Maxwell joins the cliff cast as jumper 7. Current `cliff/jumps.json` crew cast at every spot is jessie, gavin, jason, 4waze, rich, ipo, vidu. Proposed patch is in `jumps-json-maxwell-patch.json` in this folder: add "maxwell" to cast, plus a jumpers block with placeholder stats. The patch was NOT applied to jumps.json: Maxwell stays out of the cast and stays the disabled soon button in game.js until a real cliff/models/maxwell.glb exists. Apply the patch only then, on Jessie word.
Action art already exists for him: `cliff/art/snapshots/maxwell-good-1..3.webp` and `maxwell-bad-1..3.webp`, same 6-shot set as the other jumpers.

## Placeholder jumper stats (tune, not canon)
See the patch file. Logic: heaviest jumper at 200 lb, so biggest splash, slowest air rotation, strong pencil entry, weak flip, cannonball is his scoring move. Numbers are placeholders for the sim, flagged as such in the file.
