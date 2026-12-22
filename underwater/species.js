// Fish of the Ka Lae ledges: names, depth bands, habitat and behaviour.
// Depths are metres below the surface. Lengths are metres, nose to tail fork.
// Behaviour keys are read by schools.js:
//   school   - tight boids school that splits and swirls around threats
//   loose    - small loose group that drifts together
//   patrol   - predator that cruises a beat and makes hunting runs
//   graze    - stays near the bottom, noses into the reef now and then
//   rest     - sits still on the lava until something comes too close
//   hover    - hangs in the water column above the drop-off picking plankton

export const SPECIES = {
  ulua: {
    haw: 'Ulua', eng: 'Giant trevally', sci: 'Caranx ignobilis',
    depth: [3, 60], habitat: 'dropoff', behavior: 'patrol', group: [1, 3],
    len: [0.6, 1.4], speed: 1.1, burst: 6.5, alt: [2, 14], activeAt: 'dawn-dusk-night',
    note: 'Patrols the edge of the drop-off alone or in pairs, then charges a school at full speed.'
  },
  omilu: {
    haw: 'ʻŌmilu', eng: 'Bluefin trevally', sci: 'Caranx melampygus',
    depth: [2, 30], habitat: 'ledge', behavior: 'patrol', group: [2, 5],
    len: [0.35, 0.75], speed: 1.3, burst: 6, alt: [1.5, 10], activeAt: 'day',
    note: 'Hunts in small packs along the face of the ledge.'
  },
  mu: {
    haw: 'Mū', eng: 'Bigeye emperor', sci: 'Monotaxis grandoculis',
    depth: [5, 35], habitat: 'ledge', behavior: 'loose', group: [3, 8],
    len: [0.3, 0.55], speed: 0.5, burst: 3.5, alt: [0.6, 3], activeAt: 'night',
    note: 'Hangs in loose groups beside ledges by day and spreads out to feed at night.'
  },
  kala: {
    haw: 'Kala', eng: 'Bluespine unicornfish', sci: 'Naso unicornis',
    depth: [2, 20], habitat: 'reef', behavior: 'school', group: [6, 18],
    len: [0.35, 0.6], speed: 0.6, burst: 3.5, alt: [0.8, 4], activeAt: 'day',
    note: 'Grazes limu in groups over the shallow lava.'
  },
  uhu: {
    haw: 'Uhu', eng: 'Redlip parrotfish', sci: 'Scarus rubroviolaceus',
    depth: [2, 20], habitat: 'reef', behavior: 'graze', group: [3, 7],
    len: [0.3, 0.6], speed: 0.55, burst: 3.5, alt: [0.25, 1.5], activeAt: 'day',
    note: 'Bites at the rock with a beak of fused teeth.'
  },
  moi: {
    haw: 'Moi', eng: 'Pacific threadfin', sci: 'Polydactylus sexfilis',
    depth: [0.8, 8], habitat: 'surge', behavior: 'school', group: [10, 28],
    len: [0.25, 0.45], speed: 0.8, burst: 4, alt: [0.4, 2.5], activeAt: 'dawn-dusk',
    note: 'Schools in the white water and sand pockets close to shore.'
  },
  nenue: {
    haw: 'Nenue', eng: 'Lowfin chub', sci: 'Kyphosus spp.',
    depth: [0.8, 8], habitat: 'surge', behavior: 'school', group: [14, 36],
    len: [0.25, 0.5], speed: 0.7, burst: 4, alt: [0.5, 4], activeAt: 'day',
    note: 'Big schools grazing limu right in the surge against the rocks.'
  },
  rock: {
    haw: 'Nohu', eng: 'Titan scorpionfish', sci: 'Scorpaenopsis cacopsis',
    depth: [3, 40], habitat: 'ledge', behavior: 'rest', group: [1, 1],
    len: [0.2, 0.45], speed: 0, burst: 2, alt: [0.05, 0.12], activeAt: 'night',
    note: 'Sits still on the lava, coloured like the rock. Venomous spines.'
  },
  weke: {
    haw: 'Weke', eng: 'Yellowstripe goatfish', sci: 'Mulloidichthys flavolineatus',
    depth: [4, 25], habitat: 'sand', behavior: 'school', group: [20, 50],
    len: [0.2, 0.35], speed: 0.45, burst: 3.5, alt: [0.3, 1.6], activeAt: 'night',
    note: 'Rests in schools over the sand by day, then spreads out to probe the sand at night.'
  },
  toau: {
    haw: 'Toʻau', eng: 'Blacktail snapper', sci: 'Lutjanus fulvus',
    depth: [5, 40], habitat: 'ledge', behavior: 'school', group: [8, 22],
    len: [0.2, 0.35], speed: 0.5, burst: 4, alt: [0.6, 3], activeAt: 'dusk-night',
    note: 'Hovers in schools under ledges and around holes in the lava.'
  },
  humu: {
    haw: 'Humuhumu ʻeleʻele', eng: 'Black triggerfish', sci: 'Melichthys niger',
    depth: [3, 25], habitat: 'dropoff', behavior: 'hover', group: [5, 14],
    len: [0.2, 0.32], speed: 0.5, burst: 3.5, alt: [2, 10], activeAt: 'day',
    note: 'Hangs in groups above the drop-off picking plankton, then dives for a crack when chased.'
  },
  tako: {
    haw: 'Heʻe (tako)', eng: 'Day octopus', sci: 'Octopus cyanea',
    depth: [1, 15], habitat: 'reef', behavior: 'rest', group: [1, 1],
    len: [0.4, 0.9], speed: 0, burst: 1.5, alt: [0.02, 0.06], activeAt: 'day', flat: true,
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
