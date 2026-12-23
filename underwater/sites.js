// Real Big Island dive spots for the underwater engine. Each reshapes the Ka Lae builder (kalae.js):
// a depth profile out from shore (metres, z = distance from the shoreline, negative is land), how much
// rough lava, coral and sand there is, the sand colour, swell, current and which fish live there.
// Shoreline runs along X with open sea toward +Z, like Ka Lae.
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const SITES = {
  kalae: {
    title: 'Ka Lae', area: 'South Point, Kaʻū',
    blurb: 'Sea cliffs dropping straight into the current off the southern tip of the island. Surge, black lava ledges and a drop-off close to shore.',
    spear: true
  },

  // Kaʻawaloa side of Kealakekua Bay, below the Captain Cook monument: a boulder shore, a short lava bench,
  // then a slope carpeted with finger coral down to a wall that drops past 30 m. Calm and very clear.
  kealakekua: {
    title: 'Kealakekua Bay', area: 'Kaʻawaloa, South Kona',
    blurb: 'Below the Captain Cook monument. Finger coral gardens down to a wall, calm and clear.',
    spear: false, noTake: 'Kealakekua Bay is a Marine Life Conservation District. No fishing or spearing, so bring the camera.',
    seed: 21,
    profile: z => 2 - 3.5 * ss(-1.5, 1, z) - 4 * ss(1, 16, z) - 8 * ss(16, 40, z) - 9 * ss(40, 62, z) - 28 * ss(64, 90, z) - 30 * ss(90, 170, z),
    rockLight: 1.7, meander: 0.5, gully: 0.25, rough: 0.55, boulders: 0.6, urchins: 0.7, limu: 0.35, puhi: 0.6, vents: 0,
    sandZone: z => ss(58, 62, z) * (1 - ss(70, 76, z)) * 0.9,
    sandColor: 'white', arches: [],
    coral: { poc: 0.6, por: 1.8, fin: 3.2, z: [6, 64], depth: [3, 25] },
    swell: 0.22, current: [0.06, 0, 0.02], start: [4, -0.25, 9],
    look: { shallow: '#4ad8f2', deep: '#0a4b90', haze: 0.0065 },
    population: [
      { sp: 'kala', schools: 3 }, { sp: 'uhu', schools: 3 }, { sp: 'humu', schools: 3 }, { sp: 'toau', schools: 2 },
      { sp: 'weke', schools: 2 }, { sp: 'mu', schools: 1 }, { sp: 'nenue', schools: 1 }, { sp: 'omilu', schools: 2 },
      { sp: 'ulua', schools: 1 }, { sp: 'rock', schools: 3 }, { sp: 'tako', schools: 2 }
    ]
  },

  // Two Step, Hōnaunau Bay, next to Puʻuhonua o Hōnaunau: you get in off two natural lava steps,
  // onto a reef flat of coral heads in 3 to 6 m, then a slope down past 20 m.
  twostep: {
    title: 'Two Step', area: 'Hōnaunau Bay, South Kona',
    blurb: 'You step in off two natural lava ledges beside Puʻuhonua o Hōnaunau. Coral heads on a shallow reef flat, then a slope into blue water.',
    spear: false, noTake: 'Camera only at Two Step for now.',
    seed: 33,
    profile: z => 1 - 1.2 * ss(-0.6, -0.2, z) - 1.6 * ss(0.2, 0.6, z) - 3 * ss(1, 10, z) - 5 * ss(10, 30, z) - 9 * ss(30, 55, z) - 30 * ss(60, 140, z),
    rockLight: 1.6, meander: 0.8, gully: 0.4, rough: 0.8, boulders: 0.8, urchins: 1, limu: 0.6, puhi: 1, vents: 0,
    sandZone: z => ss(8, 12, z) * (1 - ss(24, 28, z)) * 0.6 + ss(34, 38, z) * (1 - ss(50, 54, z)),
    sandColor: 'white', arches: [{ x: 9, z: 18, yaw: 0.6, R: 2.6, tube: 0.7 }],
    coral: { poc: 1.4, por: 2.2, fin: 2, z: [2, 58], depth: [1.2, 20] },
    swell: 0.3, current: [0.05, 0, 0.03], start: [0, -0.25, 4],
    look: { shallow: '#43d4ee', deep: '#0b4d8c', haze: 0.004 },
    population: [
      { sp: 'kala', schools: 2 }, { sp: 'uhu', schools: 3 }, { sp: 'humu', schools: 2 }, { sp: 'toau', schools: 2 },
      { sp: 'weke', schools: 2 }, { sp: 'mu', schools: 2 }, { sp: 'nenue', schools: 2 }, { sp: 'omilu', schools: 1 },
      { sp: 'ulua', schools: 1 }, { sp: 'rock', schools: 4 }, { sp: 'tako', schools: 2 }
    ]
  },

  // Richardson Ocean Park (Leleiwi, Hilo): a shallow cove of black lava boulders and black sand where
  // cold spring water seeps up through the rocks. Lots of limu, little coral, often a bit of swell.
  richardson: {
    title: 'Richardson\'s', area: 'Leleiwi, Hilo',
    blurb: 'Black and olivine sand, lava boulders and a shallow coral ridge behind a rocky sea break, with cold fresh springs seeping in. Honu graze here.',
    spear: false, noTake: 'Camera only at Richardson\'s for now.',
    seed: 47,
    // a cove 1 to 5 m deep behind the rock break (deepest coral patches about 15 ft), then open water outside it
    profile: z => 1.5 - 2.4 * ss(-1, 1, z) - 1.4 * ss(1, 12, z) + 0.8 * ss(14, 22, z) * (1 - ss(26, 34, z)) - 2.4 * ss(30, 48, z) - 10 * ss(62, 90, z) - 12 * ss(90, 160, z),
    rockLight: 1.1, meander: 1.2, gully: 0.8, rough: 1.3, boulders: 1.5, urchins: 1.2, limu: 1.6, puhi: 0.8, vents: 4,
    sandZone: z => ss(4, 8, z) * (1 - ss(14, 18, z)) * 0.8 + ss(34, 38, z) * (1 - ss(52, 58, z)) * 0.7,
    sandColor: 'black', arches: [],
    coral: { poc: 1.2, por: 1.4, fin: 0.4, z: [10, 56], depth: [0.6, 5.5] },
    swell: 0.35, current: [0.03, 0, 0.01], start: [2, -0.25, 6],
    look: { shallow: '#4fc8d0', deep: '#0d4a6e', haze: 0.014 },
    population: [
      { sp: 'nenue', schools: 3 }, { sp: 'kala', schools: 2 }, { sp: 'uhu', schools: 2 }, { sp: 'moi', schools: 1 }, { sp: 'akule', schools: 1 },
      { sp: 'weke', schools: 1 }, { sp: 'toau', schools: 1 }, { sp: 'mu', schools: 1 }, { sp: 'humu', schools: 1 },
      { sp: 'rock', schools: 2 }, { sp: 'tako', schools: 3 }
    ]
  }
};
