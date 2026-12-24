// Kona offshore species for the Fish Hawaii deep sea game.
// haw = Hawaiian name (aʻu covers every marlin); local = the market name used in Hawaii, where it differs.
// Sizes in lb. pow = pull per lb^0.75, vmax = top run speed (m/s, game scale),
// beh = fight style, jump = chance per run to jump, teeth = bites through mono.
// Colours drive the painted texture until a real photo sits in /deep-sea/art/fish/<id>.png.
export const SPECIES = {
  kajiki: {
    id: 'kajiki', haw: 'Aʻu', local: 'kajiki', eng: 'Pacific blue marlin', sci: 'Makaira nigricans',
    min: 110, mode: 260, max: 1000, trophy: 500, pow: 1.25, vmax: 11, endure: 1.25,
    beh: 'billfish', jump: .75, bill: true, len: k => .5 * Math.pow(k, .333),
    fact: 'Aʻu is the Hawaiian name for every marlin; Hawaii fish markets call this one kajiki. Kona is the blue marlin capital of the world. The big ones, over 300 lb, are nearly all females.',
    look: { back: '#0d1f4a', side: '#3a5fa0', belly: '#e9eef2', bars: '#8fc4ff', nbars: 14, fin: '#13285a', shape: 'marlin' }
  },
  nairagi: {
    id: 'nairagi', haw: 'Aʻu', local: 'nairagi', eng: 'Striped marlin', sci: 'Kajikia audax',
    min: 35, mode: 70, max: 160, trophy: 110, pow: 1.1, vmax: 10, endure: 1,
    beh: 'billfish', jump: .85, bill: true, len: k => .58 * Math.pow(k, .333),
    fact: 'Aʻu in Hawaiian; nairagi at the Hawaii fish market. Lighter than the blue marlin, with a tall first dorsal fin and bold pale blue stripes that light up when it hunts.',
    look: { back: '#10275a', side: '#2f5aa6', belly: '#eef2f5', bars: '#a8dcff', nbars: 12, fin: '#1a3a7a', shape: 'marlin', tallDorsal: true }
  },
  ahi: {
    id: 'ahi', haw: 'ʻAhi', eng: 'Yellowfin tuna', sci: 'Thunnus albacares',
    min: 12, mode: 45, max: 240, trophy: 150, pow: 1.55, vmax: 8.5, endure: 1.5,
    beh: 'tuna', jump: 0, len: k => .29 * Math.pow(k, .33) * 1.03,
    fact: 'Small ʻahi are called shibi. Big ones dive deep and swim tight circles under the boat at the end of the fight.',
    look: { back: '#0b1638', side: '#7d8aa6', belly: '#eef1f2', stripe: '#e8c23a', fin: '#f2c81c', shape: 'tuna', longFins: true, spots: true }
  },
  aku: {
    id: 'aku', haw: 'Aku', eng: 'Skipjack tuna', sci: 'Katsuwonus pelamis',
    min: 4, mode: 12, max: 32, trophy: 22, pow: 1.5, vmax: 7.5, endure: 1.2,
    beh: 'tuna', jump: 0, len: k => .27 * Math.pow(k, .33) * 1.05,
    fact: 'The fish of the aku boats. Four to six dark stripes run along its silver belly. Kona fishermen bridle live aku for marlin.',
    look: { back: '#1b1f4a', side: '#8890b4', belly: '#f1f2f4', bellyStripes: '#2b3152', fin: '#2d3550', shape: 'tuna' }
  },
  kawakawa: {
    id: 'kawakawa', haw: 'Kawakawa', eng: 'Mackerel tuna', sci: 'Euthynnus affinis',
    min: 3, mode: 8, max: 20, trophy: 14, pow: 1.4, vmax: 7, endure: 1.1,
    beh: 'tuna', jump: 0, len: k => .27 * Math.pow(k, .33) * 1.04,
    fact: 'Wavy dark lines on the back and a few dark spots under the pectoral fin. Strong, dark meat.',
    look: { back: '#163a5c', side: '#7f9bb3', belly: '#eef1f3', wavy: '#0b2236', fin: '#284a68', shape: 'tuna', spots: true }
  },
  mahimahi: {
    id: 'mahimahi', haw: 'Mahimahi', eng: 'Dolphinfish', sci: 'Coryphaena hippurus',
    min: 6, mode: 18, max: 60, trophy: 40, pow: 1.05, vmax: 7, endure: .9,
    beh: 'jumper', jump: .7, len: k => .36 * Math.pow(k, .33),
    fact: 'Bulls grow a tall square forehead. They gather under anything floating, so FAD buoys hold them.',
    look: { back: '#0e7a6b', side: '#3fb36a', belly: '#f0d24a', dots: '#1b4f8a', fin: '#2486b8', shape: 'mahi' }
  },
  ono: {
    id: 'ono', haw: 'Ono', eng: 'Wahoo', sci: 'Acanthocybium solandri',
    min: 14, mode: 32, max: 90, trophy: 60, pow: 1.15, vmax: 14, endure: .8,
    beh: 'sprinter', jump: .08, teeth: true, len: k => .42 * Math.pow(k, .33),
    fact: 'Ono means delicious. One of the fastest fish in the sea, with razor teeth that cut mono leader clean.',
    look: { back: '#123a66', side: '#5a8fbf', belly: '#e8eef2', bars: '#1b4f9a', nbars: 26, fin: '#1d3f66', shape: 'ono' }
  }
};

// Where each fishes. Weights per ground, then multiplied by the lure.
export const GROUNDS = {
  reef: {
    id: 'reef', name: 'Kona reef edge', sub: 'Where the turquoise drops to deep blue, half a mile out',
    depth: 60, needs: 'kayak', prize: { id: 'ono', lb: 40 },
    w: { aku: 22, kawakawa: 30, mahimahi: 12, ono: 22, ahi: 12, kajiki: 2 }
  },
  fad: {
    id: 'fad', name: 'FAD buoy', sub: 'A state fish buoy anchored in 1,000 fathoms',
    depth: 1800, needs: 'skiff', prize: { id: 'mahimahi', lb: 30 },
    w: { mahimahi: 34, aku: 24, ahi: 24, kawakawa: 8, ono: 6, kajiki: 4 }
  },
  grounds: {
    id: 'grounds', name: 'The Grounds, Keāhole', sub: 'The famous marlin grounds off Keāhole Point',
    depth: 900, needs: 'console', prize: { id: 'ahi', lb: 100 },
    w: { kajiki: 26, ahi: 26, ono: 16, aku: 14, mahimahi: 10, nairagi: 8 }
  },
  ledge: {
    id: 'ledge', name: '1,000-fathom curve', sub: 'Far out past the ledge, big kajiki water',
    depth: 1850, needs: 'sport', prize: { id: 'kajiki', lb: 500 },
    w: { kajiki: 40, ahi: 24, nairagi: 10, ono: 12, mahimahi: 8, aku: 6 }
  }
};

export const LURES = {
  feather: { id: 'feather', name: 'Feather jig', kn: 7, m: { aku: 2.6, kawakawa: 2.6, ahi: 1, mahimahi: .9, ono: .6, kajiki: .08, nairagi: .2 }, size: .8 },
  konahead: { id: 'konahead', name: 'Kona head', kn: 8, m: { kajiki: 3, nairagi: 2.2, ahi: 1.2, mahimahi: 1, ono: .6, aku: .35, kawakawa: .25 }, size: 1.05 },
  bullet: { id: 'bullet', name: 'Bullet head', kn: 13, m: { ono: 4.2, mahimahi: .8, aku: .7, ahi: .6, kajiki: .5, kawakawa: .5, nairagi: .4 }, size: 1 },
  liveaku: { id: 'liveaku', name: 'Live aku', kn: 2, m: { kajiki: 4.2, ahi: 2.6, ono: 1.3, mahimahi: .5, nairagi: 1 }, size: 1.45, live: true }
};

export function pickSpecies(ground, lure, wire, rng = Math.random) {
  const g = GROUNDS[ground], L = LURES[lure];
  const w = {};
  let sum = 0;
  for (const id in g.w) {
    let v = g.w[id] * (L.m[id] || 0);
    if (wire && (id === 'ahi' || id === 'aku' || id === 'kawakawa')) v *= .45; // tuna shy off wire
    if (v > 0) { w[id] = v; sum += v }
  }
  let r = rng() * sum;
  for (const id in w) { r -= w[id]; if (r <= 0) return id }
  return Object.keys(w)[0];
}

// Skewed size draw between min and max around mode. Bigger baits pull the odds up.
export function rollSize(id, sizeBias = 1, rng = Math.random) {
  const s = SPECIES[id];
  const u = Math.pow(rng(), 1.6 / sizeBias);
  const tail = rng() < .08 * sizeBias ? 1 : 0;
  let lb = s.min + (s.mode - s.min) * (u * 1.6) + tail * (s.max - s.mode) * Math.pow(rng(), 2.2);
  lb = Math.max(s.min, Math.min(s.max, lb));
  return { lb, cm: s.len(lb) * 100 };
}

// what to call a species on screen: Hawaiian name, plus the market name where two share one
export const fishName = f => f.local ? `${f.haw} (${f.local})` : f.haw;
