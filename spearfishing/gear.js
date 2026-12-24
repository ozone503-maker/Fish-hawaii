// Spearfishing gear for the shared Fish Hawaii store. Prices are in KDU (Kudoken).
// One catalog item per piece; slot decides what it replaces. Starter items cost 0 and are always owned.
// stats used by the game:
//   spear: reach (m the tip travels past its rest point), speed (m/s of the shot), hold (0..1, how well the tip holds a fish),
//          reload (s before the next shot), stone (how wide the kill zone is, 1 = normal)
//   fins:  kick (thrust), cost (air used per kick)
//   mask:  cost (air used on the way down, easier equalizing)
//   suit:  stealth (how close fish let you come, lower is closer), air (breath-hold multiplier)
//   camera (snorkel mode): fov (degrees, lower is more zoom), lag (s before the shutter fires), strobe (1 brings back colour at depth), sharp (photo score multiplier)

export const SPEAR_GEAR = [
  { id: 'spear.pole', game: 'spearfishing', slot: 'spear', price: 0, name: 'Three-prong pole spear',
    desc: '5 ft pole with a rubber loop and a three-prong paralyzer tip. Close range, no reload.',
    stats: { reach: 1.5, speed: 7, hold: 0.45, reload: 0.6, stone: 0.9, kind: 'pole' } },
  { id: 'spear.sling', game: 'spearfishing', slot: 'spear', price: 150, name: 'Hawaiian sling',
    desc: 'A free spear fired through a wooden handle by surgical tubing. More reach, single flopper tip.',
    stats: { reach: 2.6, speed: 10, hold: 0.6, reload: 2.2, stone: 1, kind: 'sling' } },
  { id: 'spear.gun75', game: 'spearfishing', slot: 'spear', price: 400, name: '75 cm band speargun',
    desc: 'Wood stock, one band, shaft on a line. Good for the ledges.',
    stats: { reach: 3.6, speed: 14, hold: 0.75, reload: 2.6, stone: 1, kind: 'gun' } },
  { id: 'spear.gun100', game: 'spearfishing', slot: 'spear', price: 900, name: '100 cm two-band speargun',
    desc: 'Two bands and a 7 mm shaft. Holds an ʻōmilu or a big uhu.',
    stats: { reach: 4.8, speed: 17, hold: 0.85, reload: 3.4, stone: 1.1, kind: 'gun' } },
  { id: 'spear.roller120', game: 'spearfishing', slot: 'spear', price: 2000, name: '120 cm roller gun',
    desc: 'Bands run over a roller at the muzzle for a long, quiet, flat shot. Ulua gun.',
    stats: { reach: 6.2, speed: 21, hold: 0.95, reload: 4.2, stone: 1.2, kind: 'gun' } },

  { id: 'fins.snorkel', game: 'spearfishing', slot: 'fins', price: 0, name: 'Snorkel fins',
    desc: 'Short blades. Fine at the surface, hard work at depth.', stats: { kick: 1, cost: 1 } },
  { id: 'fins.long', game: 'spearfishing', slot: 'fins', price: 120, name: 'Long-blade freediving fins',
    desc: 'Plastic long blades. More push for less air.', stats: { kick: 1.25, cost: 0.88 } },
  { id: 'fins.carbon', game: 'spearfishing', slot: 'fins', price: 500, name: 'Carbon fiber fins',
    desc: 'Stiff, light carbon blades. The most push for the least air.', stats: { kick: 1.45, cost: 0.75 } },

  { id: 'mask.basic', game: 'spearfishing', slot: 'mask', price: 0, name: 'Snorkel mask', desc: 'A big dive-shop mask.', stats: { cost: 1 } },
  { id: 'mask.low', game: 'spearfishing', slot: 'mask', price: 60, name: 'Low-volume freediving mask',
    desc: 'Less air to push into the mask on the way down.', stats: { cost: 0.93 } },

  { id: 'cam.phone', game: 'spearfishing', slot: 'camera', price: 0, name: 'Phone in a dry pouch',
    desc: 'It works. Slow shutter, muddy colour at depth.', stats: { fov: 72, lag: 0.3, strobe: 0, sharp: 0.8 } },
  { id: 'cam.action', game: 'spearfishing', slot: 'camera', price: 180, name: 'Action camera',
    desc: 'Wide lens and a fast shutter. Fish look smaller, nothing is missed.', stats: { fov: 88, lag: 0.06, strobe: 0, sharp: 0.95 } },
  { id: 'cam.housing', game: 'spearfishing', slot: 'camera', price: 900, name: 'Mirrorless camera, housing and strobes',
    desc: 'A real lens and two strobes that bring back the reds the water takes away.', stats: { fov: 52, lag: 0.08, strobe: 1, sharp: 1.1 } },

  { id: 'suit.rash', game: 'spearfishing', slot: 'suit', price: 0, name: 'Rash guard', desc: 'Sun shirt. Fish see you coming.', stats: { stealth: 1, air: 1 } },
  { id: 'suit.camo3', game: 'spearfishing', slot: 'suit', price: 200, name: '3 mm camo wetsuit',
    desc: 'Reef camo and warmth. Fish let you closer and you hold your breath longer.', stats: { stealth: 0.75, air: 1.1 } }
];

export const STARTER = { spear: 'spear.pole', fins: 'fins.snorkel', mask: 'mask.basic', suit: 'suit.rash', camera: 'cam.phone' };
export const gearById = id => SPEAR_GEAR.find(g => g.id === id);

// Shared save with the shore game and store (localStorage 'kalae-v1'): kdu balance, `own` ({ id: 1 } for each owned item),
// `eq` (one item id per slot). This page reads own/eq for its slots and only ever writes kdu.
const KEY = 'kalae-v1';
export function loadSave() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
export function equipped(save = loadSave(), override = {}) {
  const owned = new Set([...Object.keys(save.own || {}), ...Object.values(STARTER)]);
  const out = {};
  for (const slot in STARTER) {
    const want = override[slot] || save.eq?.[slot];
    out[slot] = gearById(want && (owned.has(want) || override[slot]) ? want : STARTER[slot]) || gearById(STARTER[slot]);
  }
  return out;
}
// the shared vibration setting
export function saveVib(on) { const s = loadSave(); s.vib = !!on; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
// add a payout to the shared balance, touching nothing else in the save
export function addKdu(n) {
  const s = loadSave(); s.kdu = Math.round(((s.kdu || 0) + n) * 10) / 10;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  return s.kdu;
}
