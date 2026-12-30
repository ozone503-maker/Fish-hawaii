> Moved: this brief and all new character stills now live in `ozone503-maker/characters` (`MUSE-BRIEF.md`, `tpose-input/`). Use that repo, not this one.

# Muse Brief: Clean T-Pose River-Outfit Stills for 3D Models

Date: 2026-12-27
Repo: `ozone503-maker/Fish-hawaii`
Output folder: `cliff/models/tpose-input/`

## Why we need these

The waterfall stills in `cliff/art/river-outfits/` have heavy jungle shadow and arms pressed against torsos (or hand on hip for Dia). Feeding those directly into TRELLIS bakes dark muddy textures onto faces and causes torn shoulders and underarm flaps when rigged to T-pose.

Clean, brightly lit, transparent T-pose PNGs fix both problems in one pass and let us build clean `.glb` and 20-bone `-rig.glb` files for every game.

## Global rules for all 8 characters

1. **Strict T-pose:** Standing straight up, dead-on front view, facing straight at the camera. Both arms extended straight out horizontally at 90 degrees from the torso, palms facing down, fingers straight and slightly separated. Legs straight, feet flat and hip-width apart, toes pointing straight forward. No hands on hips, no bent elbows, no arms touching the torso or shorts.
2. **Bright, even studio lighting:** Flat, neutral, bright softbox lighting from front and sides. Zero dark jungle shadows, zero dramatic rim light, zero colored green/blue bounce light, zero ground shadow. Faces, hair, beards, tattoos, and clothing colors must read bright and clear so 3D texture baking stays clean.
3. **Transparent PNG with generous margin:** Real alpha transparency (`RGBA` PNG, no checkerboard baked in, no white halo fringe). Use `1536x1536` square frames so wide T-pose fingertips never get clipped. Keep at least 10% empty transparent margin around fingertips, top of head/hat, and bottom of feet.
4. **Lock to the river-outfit still:** Match each character's exact face, build, proportions, and outfit from `cliff/art/river-outfits/<name>.webp`. Neutral relaxed expression (mouth closed or gentle closed smile, eyes straight ahead). No text, no logos, no props, no background elements.
5. **No dangling wires or loose straps:** Keep silhouettes clean and solid for 3D mesh generation.

## Output filenames

Save all 8 transparent PNGs in `cliff/models/tpose-input/`:

- `cliff/models/tpose-input/erv-tpose.png`
- `cliff/models/tpose-input/dinny-tpose.png`
- `cliff/models/tpose-input/dia-tpose.png`
- `cliff/models/tpose-input/buffbot-tpose.png`
- `cliff/models/tpose-input/shockbot-tpose.png`
- `cliff/models/tpose-input/dave-tpose.png`
- `cliff/models/tpose-input/ryan-tpose.png`
- `cliff/models/tpose-input/skippy-tpose.png`

---

## Per-character specs

### 1. Erv (`erv-tpose.png`)
- **Reference:** `cliff/art/river-outfits/erv.webp`
- **Species & build:** Brown-olive bumpy cane toad with a short, wide, stocky, muscular toad build. Do not stretch him into tall human proportions.
- **Head & face:** Broad bumpy cane toad head, black wayfarer sunglasses sitting firmly on his face (built into the head silhouette), relaxed closed-mouth smile.
- **Outfit:** Plain white ribbed tank top (cleanly fitted around the shoulders with no loose armpit gap) and dark charcoal-navy swim trunks with black drawstring.
- **Hands & feet:** Large bumpy toad hands (arms straight out in T-pose) and big flat webbed toad feet, barefoot.

### 2. Dinny (`dinny-tpose.png`)
- **Reference:** `cliff/art/river-outfits/dinny.webp`
- **Species & build:** Bright orange frog, compact small build (smallest crew member).
- **Head & face:** Large round orange-and-black frog eyes, smooth/lightly textured bright orange frog skin, gentle closed-mouth smile. No straw hat, no sign card.
- **Outfit:** Fitted solid teal tank top and matching solid teal swim trunks with white drawstring.
- **Hands & feet:** Orange webbed frog hands (arms straight out in T-pose) and flat orange webbed frog feet, barefoot.

### 3. Dia (`dia-tpose.png`)
- **Reference:** `cliff/art/river-outfits/dia.webp`
- **Face & build:** Match `dia.webp` face and lean athletic build. Shoulder-length wavy brown hair tucked neatly behind shoulders so it does not merge with the T-pose arms.
- **Hat:** Woven straw sun hat with a dark teal band, sitting squarely on her head.
- **Tattoos:** Full-sleeve botanical/floral tattoo covering her right arm (viewer's left) from shoulder to wrist. Left arm clean.
- **Outfit:** Fitted solid teal V-neck short-sleeve swim top and matching solid teal drawstring swim shorts.
- **Pose & feet:** Both arms straight out horizontally in T-pose (no hand on hip), barefoot.

### 4. Buffbot Bro (`buffbot-tpose.png`)
- **Reference:** `cliff/art/river-outfits/buffbot.webp`
- **Build & material:** Oversized, hyper-muscular polished chrome/silver humanoid robot bodybuilder (keep the huge chest, deltoids, arms, abs, and thighs; do not slim him). Articulated mechanical joints at neck, shoulders, elbows, wrists, fingers, knees, and ankles.
- **Lighting note for chrome:** Use bright, soft, neutral white/light-grey studio reflections on the chrome (no dark green jungle or black reflections, which bake into ugly dark splotches on 3D meshes).
- **Head:** Smooth chrome humanoid robot head with ear pods and confident neutral expression.
- **Outfit:** Solid teal swim trunks with black drawstring.
- **Hands & feet:** Articulated chrome robot hands (arms straight out in T-pose, fingers slightly spread) and sculpted chrome robot feet with toes.

### 5. ShockBot (`shockbot-tpose.png`)
- **Reference:** `cliff/art/river-outfits/shockbot.webp`
- **Build & material:** Brushed gold/brass articulated humanoid robot with mechanical joints at elbows, wrists, fingers, knees, and ankles.
- **Head & accessories:**
  - Leopard-print fedora hat.
  - Black over-ear headphones worn over the hat/ears (**wireless: remove the dangling black cord** so it does not break the 3D mesh).
  - Dark tortoise/black sunglasses.
  - **Prominent pitch-black curled mustache** (critical: must read clearly black and three-dimensional, never grey or missing).
  - Turquoise beaded necklace with round turquoise spiral pendant resting flat on the chest.
  - No microphone.
- **Outfit:** Open bright royal-blue short-sleeve button shirt over a plain white t-shirt, matching royal-blue swim trunks with white drawstring, and black slide sandals showing gold robot toes.
- **Pose:** Both arms straight out horizontally in T-pose with blue shirt sleeves cleanly clear of the torso.

### 6. Dave (`dave-tpose.png`)
- **Reference:** `cliff/art/river-outfits/dave.webp`
- **Face & build:** Match `dave.webp` face and natural sturdy older-man build (warm tanned skin, curly white-grey hair, neatly trimmed white-grey goatee and mustache). Keep his real build; do not slim him or add abs.
- **Outfit:** Shirtless, black board shorts with tan/khaki lower hem panels and black drawstring.
- **Pose & feet:** Arms straight out horizontally in T-pose, barefoot.

### 7. Ryan (`ryan-tpose.png`)
- **Reference:** `cliff/art/river-outfits/ryan.webp`
- **Face & build:** Match `ryan.webp` face and lean athletic surfer/swimmer build (short messy dark brown hair, bright blue eyes, light grey-flecked stubble, tanned skin with light natural chest hair).
- **Outfit:** Shirtless, solid bright red board shorts with black drawstring.
- **Pose & feet:** Arms straight out horizontally in T-pose, barefoot.

### 8. Skippy (`skippy-tpose.png`)
- **Reference:** `cliff/art/river-outfits/skippy.webp`
- **Face & build:** Match `skippy.webp` face and lean muscular athletic build (short curly salt-and-pepper grey hair, clean-shaven friendly face, tanned skin).
- **Outfit:** Shirtless, solid dark navy blue swim trunks with black drawstring.
- **Pose & feet:** Arms straight out horizontally in T-pose, barefoot.

## Quick QC checklist before committing

- [ ] All 8 files are `1536x1536` transparent RGBA PNGs in `cliff/models/tpose-input/`
- [ ] Zero clipped fingertips, hats, or feet (at least 10% margin on all 4 sides)
- [ ] Strict horizontal T-pose with clear space between arms and torso/shorts
- [ ] Bright, flat, even studio lighting on faces, skin, and outfits (no dark shadow bands)
- [ ] ShockBot has a clearly pitch-black mustache and no dangling headphone wire
- [ ] Erv and Dinny keep their true short/compact toad and frog proportions
- [ ] BuffBot keeps his oversized chrome muscle build with clean neutral-silver reflections
- [ ] Dave, Ryan, Skippy, and Dia match their `cliff/art/river-outfits/` faces and real builds

## Round 2: the 20-character fighting game cast

The core cast is the 20 fighters from the fighting game. These 8 are already done: Ozone, Gavin, Jay, 4Waze, Rich, Ipo, Vidu, Maxwell. Dinny, Dave, and Skippy are not in this round. Skip them.

Why back views: the free 3D tool only sees the front still, so it guesses the back, and on Erv, BuffBot, ShockBot, and Ryan it guessed nearly black. A matching back view fixes this.

### Rules for every back view

- Same character, same outfit, same T-pose, seen from directly behind
- Exact same canvas, scale, and framing as the front still, so the two line up: 1536x1536 transparent RGBA, same head height, same arm span, same feet position, 10% margins
- Same bright, flat, neutral studio lighting as the front. The back must be as bright as the front, with no dark shading or shadow on it
- Show the real back of everything: back of the head and hair, back of the hat, back of the shirt, back of the shorts or pants, calves, and heels

### A. Back views for 5 already in `tpose-input/`

Make `<name>-back.png` next to the existing `<name>-tpose.png` for `erv`, `dia`, `buffbot`, `shockbot`, `ryan`.

- BuffBot: neutral silver chrome on the back, same brightness as the front
- ShockBot: headphone band visible across the back of the head, no cord

### B. 7 new characters: front and back

Make `<name>-tpose.png` and `<name>-back.png` for each:

- `jeff` (Jeff "Straight Lace")
- `dirtyblakk` (Gabe "Dirty Blakk")
- `pilot`
- `mantis`
- `monkeyjockey` (Monkey Jockey)
- `nonna`
- `tank` (7 ft, about 1.17x a human's height measured to the top of the skull)

Use each character's existing approved look from the fighting game art (`ozone503-maker/brobots-space-academy`, `fighter-art/`, and your own earlier character art). Do not invent a new outfit or look. If a character has no approved reference, skip them and say so in your commit message.

### Output

All files go in `cliff/models/tpose-input/`. 19 files total: 5 back views, plus 7 fronts and 7 backs.
