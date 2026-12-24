// Deep sea items for the one Fish Hawaii store, in the same shape as spearfishing/gear.js:
// { id, game, slot, price (KDU), name, desc, stats }. Starter items cost 0 and are always owned.
// Boats are the upgrade path: everyone starts in the kayak.
//   boat:   maxLine (heaviest line it can carry, lb), rods, grounds it reaches, back (m/s backing down),
//           tow (the fish pulls you along), mass (kg), crank (lb the angler can wind against), chair, wireman
//   outfit: line (lb test, breaks there), cap (yards on the spool), turn (m of line per handle turn), diam (line drag in water)
const item = (id, slot, price, name, desc, stats = {}) => ({ id: 'deep.' + id, game: 'deep-sea', slot, price, name, desc, stats });

export const DEEP_GEAR = [
  item('kayak', 'boat', 0, 'Fishing kayak', 'Pedal kayak with one rod holder. Big fish tow you on a sleigh ride.',
    { maxLine: 30, rods: 1, grounds: ['reef'], back: 1.1, tow: true, mass: 120, crank: 18, chair: false, wireman: false, len: 4.1 }),
  item('skiff', 'boat', 400, '17 ft skiff', 'Small outboard skiff. Reaches the FAD buoys.',
    { maxLine: 50, rods: 2, grounds: ['reef', 'fad'], back: 1.8, tow: false, mass: 900, crank: 22, chair: false, wireman: false, len: 5.2 }),
  item('console', 'boat', 1800, '25 ft center console', 'Twin outboards, outriggers and a stand-up harness. Runs to the Grounds.',
    { maxLine: 80, rods: 4, grounds: ['reef', 'fad', 'grounds'], back: 2.6, tow: false, mass: 3500, crank: 28, chair: false, wireman: true, len: 7.6 }),
  item('sport', 'boat', 6000, '38 ft sportfisher', 'Kona charter boat with a flybridge, fighting chair and a wireman. Marlin water.',
    { maxLine: 130, rods: 5, grounds: ['reef', 'fad', 'grounds', 'ledge'], back: 3.4, tow: false, mass: 12000, crank: 40, chair: true, wireman: true, len: 11.6 }),

  item('r20', 'outfit', 0, '20 lb outfit', 'Light rod and small lever-drag reel. Fun on aku and kawakawa.', { line: 20, cap: 330, turn: .7, diam: .45 }),
  item('r30', 'outfit', 180, '30 lb outfit', 'The kayak ʻahi outfit. 450 yards of line.', { line: 30, cap: 450, turn: .85, diam: .55 }),
  item('r50', 'outfit', 750, '50 lb outfit', 'Two-speed 50 wide. Needs a skiff or bigger.', { line: 50, cap: 650, turn: 1, diam: .7 }),
  item('r80', 'outfit', 2200, '80 lb outfit', 'Big ʻahi and marlin gear. Center console or bigger.', { line: 80, cap: 900, turn: 1.2, diam: .9 }),
  item('r130', 'outfit', 5500, '130 lb outfit', 'Chair gear for a grander. Sportfisher only.', { line: 130, cap: 1000, turn: 1.4, diam: 1.15 }),

  item('feather', 'lure', 0, 'Feather jig', 'Aku and kawakawa candy.'),
  item('konahead', 'lure', 80, 'Kona head lure', 'Hand-made Kona marlin lure that smokes in the wake.'),
  item('bullet', 'lure', 160, 'Bullet head', 'Runs at 13 knots. Ono love it.'),
  item('mono', 'leader', 0, 'Mono leader', 'Tuna bite it best. Ono teeth go right through it.'),
  item('wire', 'leader', 60, 'Wire leader', 'Ono can’t bite through it. Tuna see it and shy away.')
];

export const STARTER = { boat: 'deep.kayak', outfit: 'deep.r20', lure: 'deep.feather', leader: 'deep.mono' };
// flat view for the game: stats on top, key = id without the prefix
export const flat = it => it && ({ ...it, ...it.stats, key: it.id.slice(5) });
export const gearById = id => flat(DEEP_GEAR.find(g => g.id === id || g.id === 'deep.' + id));
export const bySlot = slot => DEEP_GEAR.filter(g => g.slot === slot).map(flat);

// Shared save with the shore game, spearfishing and the store (localStorage 'kalae-v1'):
// kdu balance, own ({ id: 1 }), eq (one item id per slot). This page only touches kdu, own and eq.
const KEY = 'kalae-v1';
export function loadShared() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {} } catch (e) { return {} } }
export function saveShared(fn) {
  const s = loadShared(); if (s.kdu == null) s.kdu = 100; s.own = s.own || {}; s.eq = s.eq || {};
  fn(s); try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) { }
  return s;
}

// The same items in the shape the shared storefront's CATALOG uses (index.html):
// { id, game: 'deep', cat, name, price, ...stats, note }. Ownership in SAVE.own[id], rigged in SAVE.eq[cat].
export const STORE_ITEMS = DEEP_GEAR.map(g => ({ id: g.id, game: 'deep', cat: g.slot, name: g.name, price: g.price, ...g.stats, note: g.desc }));
// the name the shared store reads
export const CATALOG = STORE_ITEMS;
