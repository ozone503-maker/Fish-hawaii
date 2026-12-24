# Underwater engine

Shared underwater scene for the Hawaiʻi games: Fish Hawaii first, then spearfishing and snorkeling. Plain ES modules on three.js 0.160 (the same version the game loads), no build step.

Open `demo.html` for a swim-through of Ka Lae on a phone: left pad to swim, drag to look, ▲▼ to rise and sink, tap a fish to see what it is, **Send an ulua** to watch a hunting run, **Drop bait** to bring small fish in to nibble, and the time button for dawn, day, dusk and night (with a dive light). Tap anywhere to start the sound.

## What it does

- **Depth:** light is absorbed with depth and distance, red first, so the water turns from bright cyan in the surge to deep blue at the drop-off. Distant things fade into the open water in the direction you look, brighter overhead, black below.
- **Light:** caustics ripple over the lava, sand, coral and fish backs; light shafts hang from the surface and drift; the surface from below shows Snell's window, the mirror of the deep outside it, and white water along the cliff.
- **The swell at the cliff:** Ka Lae has no beach, so the swell doesn't break; it reflects off the wall and the whole water column rises and drops against the lava (a standing wave, 12 s swell plus a 6 s chop). Everything moves with it: the surface, the light shafts, snow, bubbles, limu, every swimming fish and the diver. Each time the water drops away from the wall, white water pours down the face in aerated clouds and bubbles and the foam line along the cliff thickens.
- **Current:** the strong westward set off the point carries snow, bubbles and loose pieces of limu sideways past you.
- **Particles:** marine snow, drifting limu, bubbles from the surge cracks and from the diver's breath.
- **Ka Lae seabed:** the cliff dropping straight into about 7 m of water, a bench in the surge, stepped black lava ledges banded by old flows, sand pockets and sand channels between lava fingers (black basalt and olivine grains), boulders, two lava arches you can swim under, cauliflower and lobe coral heads, wana in the cracks, limu kohu, pālahalaha and kala swaying with the swell, puhi paka (yellowmargin moray) breathing in holes in the ledge faces and pulling back when you come close, then the drop-off into deep water close to shore.
- **Fish:** all 12 species from the real photo art, each with a body built from its own outline so it has volume from every angle. The body bends as it swims: a wave runs down to the tail, the head swings slightly against it, and the whole fish curves into a turn. Every species keeps to its real depth band and habitat:
  - Schools that split and swirl around threats: nenue and moi in the surge, kala over the shallow reef, weke resting over sand, toʻau under the ledges.
  - Humu hang in groups above the drop-off, mū in loose groups by the ledges, uhu graze near the bottom.
  - Ulua patrol the drop-off and make hunting runs; ʻōmilu hunt the ledge face in small packs.
  - Nohu sit still on the lava and dart off when you come close; tako lie flat on the reef.
- **Reactions:** schools turn together on a shared heading; fright spreads through a school faster than any one fish could see the threat; anything passing overhead scares fish from further away (a silhouette against the bright surface); hunting ulua and ʻōmilu each pick out one fish and run it down, and sometimes catch it; small fish come to a bait, hover, dart in for a bite and back off.
- **Sound** (`sound.js`, Web Audio, no files): the muffled hum of the sea, crackling snapping shrimp, a rumble when white water pours down the cliff, the regulator hiss and the burble of exhaled bubbles, a thump when a hunter strikes. It gets duller and darker as you go deeper.
- **Phones:** fish photos go on 512 x 256 power-of-two textures, `quality: 'auto'` picks lighter settings on phones, and the render resolution drops a step if frames run slow.

## Hooks

```js
import { createUnderwater } from './underwater/index.js';

const uw = await createUnderwater({ renderer, scene, camera });   // Ka Lae, fish spawned
// in your loop
uw.update(dt);
renderer.render(scene, camera);
```

Options for `createUnderwater`:

| option | default | |
|---|---|---|
| `site` | `'kalae'` | builds the Ka Lae seabed. `null` to bring your own ground |
| `ground` | | `(x, z) => y` of the seabed when `site` is `null` |
| `surfaceY` | `0` | height of the sea surface |
| `fishBase` | `./fish/` | folder with `shapes.json` and the photos |
| `fishData` | | `{ id: { img, tb, prof, w } }` if the game already has the photos (data URIs work) |
| `quality` | `'auto'` | `'high'`, `'low'` or `'auto'` |
| `time` | `'day'` | `'dawn'`, `'day'`, `'dusk'`, `'night'` |
| `surface` | `true` | draw the surface seen from below |
| `populate` | `true` | spawn the default fish for the site |
| `autoResolution` | `true` | lower the pixel ratio when frames run slow |

What you get back:

| call | does |
|---|---|
| `update(dt)` | moves the water, light and fish. Call once per frame |
| `spawnSchool(id, { count, center, radius })` | adds a school or group of a species (`ulua`, `omilu`, `mu`, `kala`, `uhu`, `moi`, `nenue`, `rock`, `weke`, `toau`, `humu`, `tako`) |
| `getNearbyFish(position, radius, { species })` | fish near a point, nearest first: `{ id, species, position, velocity, length, distance }` |
| `takeFish(id)` | takes a fish out of its school, e.g. the one that bit. Returns its species, length and position |
| `attachHookedFish(id, { length, position })` | a stand-alone animated fish you drive yourself (the one on the line). Other fish scatter from it. `handle.object` is the Group to move, `handle.thrash` (0 to 1) sets how hard it fights, `handle.release()` removes it |
| `addThreat({ position or getPosition(), radius, strength })` | anything fish should flee: the diver, a spear, a lure. Returns a remove function |
| `addShadow({ getPosition, radius })` | something passing overhead (a boat, a canoe, a diver at the surface): only scares the fish under it |
| `addBait({ position or getPosition(), radius })` | small fish come and nibble. Returns a remove function |
| `on('nibble', e => …)` / `on('catch', e => …)` | a fish nibbled a bait (`species`), a hunter caught a fish (`predator`, `prey`, `position`) |
| `surge(position)` / `pour` | how far the swell has moved the water at a point (use it to rock a float, a line or the camera), and how hard white water is pouring down the cliff right now (0 to 1) |
| `startHunt(near, from, 'ulua')` | sends a predator from `from` at the school nearest `near` |
| `setTime(key)` / `setTorch(on)` | light for the hour, dive light on the camera |
| `setCurrent(vector)` | current in m/s |
| `emitBubbles(position, count, spread, size)` | bubbles from a regulator, a splash, a lure |
| `patchMaterial(material, { caustics })` | makes your own meshes (a spear, a hand, a boat hull) sit in the same water |
| `depthAt(position)` | metres below the surface |
| `species` | names, depth bands and notes for each species |
| `dispose()` | removes it all |

### For Fish Hawaii

- The small fish under the ledge in the game today are cone-and-square stand-ins (`school` in `index.html`), which is why they read as triangles and squares in the water. This module replaces them with the photo fish.
- The game already carries the photos inline (`script#fp`), so it can pass `fishData: FP` and skip the fetch, or load from this folder.
- The bait on the hook: `addBait({ getPosition: () => hookPosition })` gives you the nibbles before the bite.
- When a fish bites: `takeFish(id)` from `getNearbyFish(hookPosition, 2)`, then `attachHookedFish(species, { length })` and move `handle.object` with the line. Call `release()` when it is landed or lost.
- The game has its own Ka Lae terrain from the Fly Hawaii map; pass `site: null, ground: seabed` to use it instead of the built-in one, with the hook point's coordinates.

### For spearfishing and snorkeling

- The diver: `addThreat({ getPosition: () => camera.position, radius: 3 })` so schools part around you, `emitBubbles` and `createUnderwaterSound().breathOut()` on each breath, and add `surge(camera.position)` to the camera so the swell lifts and drops you (see `demo.js`).
- A spear hit: `getNearbyFish(tip, 0.5)`, then `takeFish(id)` and `attachHookedFish` to show it on the spear.
- Snorkeling at the surface: keep the camera at about -0.3 m; the surface from below and the shafts do the rest.

## Files

- `index.js`: `createUnderwater` and the hooks.
- `water.js`: absorption, haze, caustics, light shafts, surface from below, marine snow, bubbles.
- `schools.js`: fish behaviour (schools, groups, predators, grazers, resting fish).
- `fishmodel.js`: photo fish bodies and textures.
- `species.js`: names, depth bands, habitat and behaviour per species.
- `kalae.js`: the Ka Lae seabed, limu, arches and puhi.
- `sound.js`: underwater sound.
- `fish/`: the 12 fish photos (512 x 256 WebP) and their outlines (`shapes.json`).
- `demo.html`, `demo.js`: the phone swim-through.

## Fish photo credits

Ifremer Océanothèque, CC BY 4.0 (ulua, ʻōmilu, mū, toʻau, weke, nenue, tako, humu; moi and nohu are close relatives: Polydactylus oligodon and Scorpaena isthmensis, Marc Léopold IRD). Kala: Brian Gratwicke, CC BY 3.0. Akule: NOAA Photo Library, SEFSC Pascagoula Laboratory, public domain. Uhu: US FDA, public domain.
