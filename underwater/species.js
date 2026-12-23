// Fish of the Ka Lae ledges: names, depth bands, habitat and behaviour.
// Depths are metres below the surface. Lengths are metres, nose to tail fork.
// Behaviour keys are read by schools.js:
//   school   - tight boids school that splits and swirls around threats
//   loose    - small loose group that drifts together
//   patrol   - predator that cruises a beat and makes hunting runs
//   graze    - stays near the bottom, noses into the reef now and then
//   rest     - sits still on the lava until something comes too close
//   hover    - hangs in the water column above the drop-off picking plankton
// Schooling traits (how each species really holds together):
//   nnd      - spacing to the nearest neighbour, in body lengths (tight schools about 0.5, loose shoals 1.5)
//   align    - how strongly fish match their neighbours' heading (polarized schools high, shoals low)
//   dayRest  - hangs still in a tight group by day and spreads out to feed at night (weke, toʻau, mū)
//   intoCurrent - a resting school faces into the current
//   harem    - a big terminal-phase male leads a group of females around the reef (uhu)
//   bite     - stops to bite the rock now and then
//   follow   - follows foraging groups of these species to snap up what they flush out (ʻōmilu after weke)
//   fleeDown - dives for a crack in the reef when scared instead of bolting sideways (humu)
//   mill     - balls up and circles when a hunter is close (akule)
//   rove     - how far and fast the group's home moves around the reef (0 stays put)
//   tail     - tail beat size; triggerfish scull with their top and bottom fins and barely move the tail
//   alongShore - the school runs back and forth along the shoreline (moi in the surf)

export const SPECIES = {
  ulua: {
    haw: 'Ulua', eng: 'Giant trevally', sci: 'Caranx ignobilis',
    depth: [3, 60], habitat: 'dropoff', behavior: 'patrol', group: [1, 3],
    len: [0.6, 1.4], speed: 1.1, burst: 6.5, alt: [2, 14], activeAt: 'dawn-dusk-night',
    nnd: 3, align: 0.6, follow: null, rove: 0,
    note: 'Patrols the edge of the drop-off alone or in pairs, then charges a school at full speed.'
  },
  omilu: {
    haw: 'ʻŌmilu', eng: 'Bluefin trevally', sci: 'Caranx melampygus',
    depth: [2, 30], habitat: 'ledge', behavior: 'patrol', group: [2, 5],
    len: [0.35, 0.75], speed: 1.3, burst: 6, alt: [1.5, 10], activeAt: 'day',
    nnd: 1.5, align: 0.8, follow: ['weke', 'uhu', 'mu'], rove: 0,
    note: 'Hunts in small packs along the face of the ledge.'
  },
  mu: {
    haw: 'Mū', eng: 'Bigeye emperor', sci: 'Monotaxis grandoculis',
    depth: [5, 35], habitat: 'ledge', behavior: 'loose', group: [3, 8],
    len: [0.3, 0.55], speed: 0.5, burst: 3.5, alt: [0.6, 3], activeAt: 'night',
    nnd: 1.4, align: 0.4, dayRest: true, rove: 0.15,
    note: 'Hangs in loose groups beside ledges by day and spreads out to feed at night.'
  },
  kala: {
    haw: 'Kala', eng: 'Bluespine unicornfish', sci: 'Naso unicornis',
    depth: [2, 20], habitat: 'reef', behavior: 'school', group: [6, 18],
    len: [0.35, 0.6], speed: 0.6, burst: 3.5, alt: [0.8, 4], activeAt: 'day',
    nnd: 1.1, align: 0.7, rove: 0.35,
    note: 'Grazes limu in groups over the shallow lava.'
  },
  uhu: {
    haw: 'Uhu', eng: 'Redlip parrotfish', sci: 'Scarus rubroviolaceus',
    depth: [2, 20], habitat: 'reef', behavior: 'graze', group: [3, 7],
    len: [0.3, 0.6], speed: 0.55, burst: 3.5, alt: [0.25, 1.5], activeAt: 'day',
    nnd: 1.6, align: 0.3, harem: true, rove: 0.3, bite: true,
    note: 'Bites at the rock with a beak of fused teeth.'
  },
  moi: {
    haw: 'Moi', eng: 'Pacific threadfin', sci: 'Polydactylus sexfilis',
    depth: [0.8, 8], habitat: 'surge', behavior: 'school', group: [10, 28],
    len: [0.25, 0.45], speed: 0.8, burst: 4, alt: [0.4, 2.5], activeAt: 'dawn-dusk',
    nnd: 0.55, align: 1.5, rove: 0.4, alongShore: true,
    note: 'Schools in the white water and sand pockets close to shore.'
  },
  nenue: {
    haw: 'Nenue', eng: 'Lowfin chub', sci: 'Kyphosus spp.',
    depth: [0.8, 8], habitat: 'surge', behavior: 'school', group: [14, 36],
    len: [0.25, 0.5], speed: 0.7, burst: 4, alt: [0.5, 4], activeAt: 'day',
    nnd: 0.8, align: 0.9, rove: 0.2,
    note: 'Big schools grazing limu right in the surge against the rocks.'
  },
  rock: {
    haw: 'Nohu', eng: 'Titan scorpionfish', sci: 'Scorpaenopsis cacopsis',
    depth: [3, 40], habitat: 'ledge', behavior: 'rest', group: [1, 1],
    len: [0.2, 0.45], speed: 0, burst: 2, alt: [0.05, 0.12], activeAt: 'night',
    nnd: 0,
    note: 'Sits still on the lava, coloured like the rock. Venomous spines.'
  },
  weke: {
    haw: 'Weke', eng: 'Yellowstripe goatfish', sci: 'Mulloidichthys flavolineatus',
    depth: [4, 25], habitat: 'sand', behavior: 'school', group: [20, 50],
    len: [0.2, 0.35], speed: 0.45, burst: 3.5, alt: [0.3, 1.6], activeAt: 'night',
    nnd: 0.45, align: 1.4, dayRest: true, intoCurrent: true, rove: 0.05,
    note: 'Rests in schools over the sand by day, then spreads out to probe the sand at night.'
  },
  toau: {
    haw: 'Toʻau', eng: 'Blacktail snapper', sci: 'Lutjanus fulvus',
    depth: [5, 40], habitat: 'ledge', behavior: 'school', group: [8, 22],
    len: [0.2, 0.35], speed: 0.5, burst: 4, alt: [0.6, 3], activeAt: 'dusk-night',
    nnd: 0.7, align: 0.6, dayRest: true, rove: 0.05,
    note: 'Hovers in schools under ledges and around holes in the lava.'
  },
  humu: {
    haw: 'Humuhumu ʻeleʻele', eng: 'Black triggerfish', sci: 'Melichthys niger',
    depth: [3, 25], habitat: 'dropoff', behavior: 'hover', group: [5, 14],
    len: [0.2, 0.32], speed: 0.5, burst: 3.5, alt: [2, 10], activeAt: 'day',
    nnd: 1.6, align: 0.3, fleeDown: true, tail: 0.3, rove: 0.1,
    note: 'Hangs in groups above the drop-off picking plankton, then dives for a crack when chased.'
  },
  akule: {
    haw: 'Akule', eng: 'Bigeye scad', sci: 'Selar crumenophthalmus',
    depth: [1, 60], habitat: 'sand', behavior: 'school', group: [70, 160],
    len: [0.18, 0.28], speed: 0.75, burst: 4.5, alt: [1, 7], activeAt: 'night',
    nnd: 0.5, align: 1.8, mill: true, rove: 0.25,
    note: 'Schools of thousands sit in sandy bays by day and go offshore to feed at night. When ulua hunt them they ball up and mill in a slow circle.'
  },
  tako: {
    haw: 'Heʻe (tako)', eng: 'Day octopus', sci: 'Octopus cyanea',
    depth: [1, 15], habitat: 'reef', behavior: 'rest', group: [1, 1],
    len: [0.4, 0.9], speed: 0, burst: 1.5, alt: [0.02, 0.06], activeAt: 'day', flat: true,
    nnd: 0,
    note: 'Lies flat on the reef and changes colour to match it.'
  }
};

// A default population for the Ka Lae scene. Counts are scaled by quality.
export const KALAE_POPULATION = [
  { sp: 'nenue', schools: 2 }, { sp: 'moi', schools: 1 }, { sp: 'kala', schools: 2 },
  { sp: 'weke', schools: 2 }, { sp: 'toau', schools: 2 }, { sp: 'humu', schools: 2 },
  { sp: 'mu', schools: 2 }, { sp: 'uhu', schools: 2 }, { sp: 'omilu', schools: 1 },
  { sp: 'ulua', schools: 2 }, { sp: 'rock', schools: 6 }, { sp: 'tako', schools: 2 }
];
