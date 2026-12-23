// Deep sea items for the one Fish Hawaii store. Prices in Kudoken (KDU).
// Shaped so the shared store can take them as they are: id, game, kind, name, kdu, blurb, plus stats.
// Boats are the upgrade path: everyone starts in the kayak.
export const BOATS = [
  { id: 'kayak', game: 'deep-sea', kind: 'boat', name: 'Fishing kayak', kdu: 0,
    blurb: 'Pedal kayak with one rod holder. Big fish tow you on a sleigh ride.',
    maxLine: 30, rods: 1, grounds: ['reef'], back: 1.1, tow: true, mass: 120, crank: 18, chair: false, wireman: false, len: 4.1 },
  { id: 'skiff', game: 'deep-sea', kind: 'boat', name: '17 ft skiff', kdu: 600,
    blurb: 'Small outboard skiff. Reaches the FAD buoys.',
    maxLine: 50, rods: 2, grounds: ['reef', 'fad'], back: 1.8, tow: false, mass: 900, crank: 22, chair: false, wireman: false, len: 5.2 },
  { id: 'console', game: 'deep-sea', kind: 'boat', name: '25 ft center console', kdu: 2500,
    blurb: 'Twin outboards, outriggers and a stand-up harness. Runs to the Grounds.',
    maxLine: 80, rods: 4, grounds: ['reef', 'fad', 'grounds'], back: 2.6, tow: false, mass: 3500, crank: 28, chair: false, wireman: true, len: 7.6 },
  { id: 'sport', game: 'deep-sea', kind: 'boat', name: '38 ft sportfisher', kdu: 8000,
    blurb: 'Kona charter boat with a flybridge, fighting chair and a wireman. Marlin water.',
    maxLine: 130, rods: 5, grounds: ['reef', 'fad', 'grounds', 'ledge'], back: 3.4, tow: false, mass: 12000, crank: 40, chair: true, wireman: true, len: 11.6 }
];

// Rod, reel and line come as one outfit. Line breaks at its rated strength.
// cap = yards of line the spool holds, turn = metres of line one turn of the handle brings back on a full spool.
export const OUTFITS = [
  { id: 'r20', game: 'deep-sea', kind: 'outfit', name: '20 lb outfit', kdu: 0, line: 20, cap: 330, turn: .7, diam: .45,
    blurb: 'Light rod and small lever-drag reel. Fun on aku and kawakawa.' },
  { id: 'r30', game: 'deep-sea', kind: 'outfit', name: '30 lb outfit', kdu: 180, line: 30, cap: 450, turn: .85, diam: .55,
    blurb: 'The kayak ʻahi outfit. 450 yards of line.' },
  { id: 'r50', game: 'deep-sea', kind: 'outfit', name: '50 lb outfit', kdu: 750, line: 50, cap: 650, turn: 1, diam: .7,
    blurb: 'Two-speed 50 wide. Needs a skiff or bigger.' },
  { id: 'r80', game: 'deep-sea', kind: 'outfit', name: '80 lb outfit', kdu: 2200, line: 80, cap: 900, turn: 1.2, diam: .9,
    blurb: 'Big ʻahi and marlin gear. Center console or bigger.' },
  { id: 'r130', game: 'deep-sea', kind: 'outfit', name: '130 lb outfit', kdu: 5500, line: 130, cap: 1000, turn: 1.4, diam: 1.15,
    blurb: 'Chair gear for a grander. Sportfisher only.' }
];

export const TACKLE = [
  { id: 'feather', game: 'deep-sea', kind: 'lure', name: 'Feather jig', kdu: 0, blurb: 'Aku and kawakawa candy.' },
  { id: 'konahead', game: 'deep-sea', kind: 'lure', name: 'Kona head lure', kdu: 120, blurb: 'Hand-made Kona marlin lure that smokes in the wake.' },
  { id: 'bullet', game: 'deep-sea', kind: 'lure', name: 'Bullet head', kdu: 160, blurb: 'Runs at 13 knots. Ono love it.' },
  { id: 'wire', game: 'deep-sea', kind: 'leader', name: 'Wire leader', kdu: 60, blurb: 'Ono can’t bite through it. Tuna see it and shy away.' }
];

export const CATALOG = [...BOATS, ...OUTFITS, ...TACKLE];
export const byId = id => CATALOG.find(i => i.id === id);
