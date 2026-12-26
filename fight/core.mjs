// Fish Hawaii fight math, as a plain module with no 3D or screen code.
// It is the shore game fight with the drawing, sounds and vibration left to the page,
// so a test run fights a fish exactly the way the game does. Used by /api/fish-test (api/fish-test.mjs).
// The game page builds this file into itself (build.sh), so this is the one place the fight lives.

export const CATALOG = [
  // rods: how hard you can lean (max drag), how much the blank soaks up surges (shock), casting distance and lifting power
  { id: 'stock', game: 'fish', cat: 'rod', name: 'Stock surf rod', price: 0, maxDrag: 12, shock: 1, cast: 1, lift: 1, note: '10 ft, medium power' },
  { id: 'ulua', game: 'fish', cat: 'rod', name: '12 ft ulua pole', price: 250, maxDrag: 18, shock: .82, cast: 1.15, lift: 1.25, note: 'long and stiff, casts past the whitewater' },
  { id: 'bigame', game: 'fish', cat: 'rod', name: 'Kaʻū big game pole', price: 750, maxDrag: 26, shock: .68, cast: 1.1, lift: 1.55, note: 'heavy blank that turns big ulua' },
  // reels: line per crank turn (a real 5000 spinner takes up about 0.9 to 1 m a turn, an 8000 about 1.1 to 1.2 m, a big conventional about 1 m with far more cranking power),
  // the most drag it can hold, how smooth that drag is, how much line it holds, and wind: how much a pulling fish slows your cranking (lower is stronger)
  { id: 'spin5', game: 'fish', cat: 'reel', name: 'Stock spinning reel', price: 0, mpt: 1, maxDrag: 11, smooth: .7, cap: 250, wind: .5, note: '5000 size' },
  { id: 'spin8', game: 'fish', cat: 'reel', name: 'Saltwater spinner 8000', price: 300, mpt: 1.15, maxDrag: 17, smooth: .85, cap: 320, wind: .42, note: 'sealed, faster pickup' },
  { id: 'conv', game: 'fish', cat: 'reel', name: 'Conventional big game reel', price: 900, mpt: 1.05, maxDrag: 26, smooth: .95, cap: 420, wind: .28, note: 'lever drag, cranks hard under load' },
  // line: breaking strength, stretch (mono soaks up shock, braid feels everything), cast distance, spool space, and how fast lava cuts it
  { id: 'mono80', game: 'fish', cat: 'line', name: '80 lb mono', price: 0, lb: 80, kg: 36, shock: .85, cast: 1, cap: 1, abr: 1, note: 'stretchy, tough on lava' },
  { id: 'mono100', game: 'fish', cat: 'line', name: '100 lb mono', price: 120, lb: 100, kg: 45, shock: .85, cast: .94, cap: .95, abr: .9, note: 'thicker, shorter casts' },
  { id: 'braid80', game: 'fish', cat: 'line', name: '80 lb braid', price: 180, lb: 80, kg: 36, shock: 1, cast: 1.12, cap: 1.6, abr: 1.6, note: 'no stretch, long casts, cuts on lava' },
  { id: 'braid130', game: 'fish', cat: 'line', name: '130 lb braid', price: 450, lb: 130, kg: 59, shock: 1, cast: 1.06, cap: 1.3, abr: 1.5, note: 'for the biggest ulua' },
  // offshore rigs, Ka Lae only: the ENE trades blow straight off the South Point cliffs, so a bag or a kite carries the bait out past casting range
  // to the deep drop-off, and a release clip lets go on the strike. reach: metres out at 20 kt, speed: metres a second it goes out at 20 kt,
  // minWind: knots it needs, sway: how much it wanders and bobs, needRod: the lightest rod that can fight a fish that far out
  { id: 'bag', game: 'fish', cat: 'rig', name: 'Floating bag rig', price: 150, reach: 150, speed: 7, minWind: 10, sway: 1, needRod: 'ulua', note: 'a blown-up plastic bag, a release clip and your bait; the trades drift it out' },
  { id: 'kite', game: 'fish', cat: 'rig', name: 'Fishing kite rig', price: 600, reach: 260, speed: 11, minWind: 14, sway: .35, needRod: 'bigame', note: 'a kite on its own line holds the bait at the top of the water, far out' },
];
export const PAYOUT = { perLb: 1, trophy: 25, prized: 500 };
export const lbOf = kg => kg * 2.20462;
const TIRE_OFF = 2; // deep-water fish tire this many times faster, to fit the fight on a phone
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

// the rig as a whole, same as RIG() in the game
export function rigOf(rodId = 'stock', reelId = 'spin5', lineId = 'mono80') {
  const by = (c, id) => CATALOG.find(i => i.cat === c && i.id === id) || CATALOG.find(i => i.cat === c && i.price === 0);
  const r = by('rod', rodId), re = by('reel', reelId), l = by('line', lineId);
  return { rod: r.id, reel: re.id, line: l.id, breakKg: l.kg, lb: l.lb, maxDrag: Math.min(r.maxDrag, re.maxDrag, Math.round(l.kg * .9)), shock: r.shock * l.shock * (1.6 - re.smooth), mpt: re.mpt, wind: re.wind ?? .5, cap: Math.round(re.cap * l.cap), cast: r.cast * l.cast, lift: r.lift, abr: l.abr };
}

// how big the fish that bit is, same as rollSize() in the game
export function rollSize(f, bait, rnd) {
  const ex = f.big && (bait === 'big' || bait === 'live') ? 1.5 : bait === 'little' ? 3.2 : 2.6;
  const k = f.kg[0] + (f.kg[1] - f.kg[0]) * Math.pow(rnd(), ex);
  const cm = f.cm[0] + (f.cm[1] - f.cm[0]) * Math.cbrt((k - f.kg[0]) / (f.kg[1] - f.kg[0]));
  return { kg: k, cm };
}

// a new fight, same as startFight() in the game
export function newFight(f, size, { dist, depth, off }) {
  const trophyFish = lbOf(size.kg) >= f.trophy;
  // off: hooked on a kite or bag rig far out. A real deep-water fight from the cliff can last an hour, so line in and out moves faster (sc)
  // and the fish tires sooner, about 2 to 3 minutes in all: a first run that strips line, pump and gain rounds, then the gaff at the cliff
  const sc = off ? clamp(dist / 110, 1, 3) : 1;
  const F0 = { sc, off: !!off };
  if (off) Object.assign(F0, { run: true, runT: 4 + 3 * (size.kg % 1), runMul: 2.1, latV: (size.cm % 2 < 1 ? -1 : 1) * .25 });
  return { ...F1(f, size, dist, depth, trophyFish), ...F0 };
}
function F1(f, size, dist, depth, trophyFish) {
  return { f, kg: size.kg, cm: size.cm, stam: 1, dist: Math.max(dist, 2), d0: Math.max(dist, 2), depth, lat: 0, run: false, runT: 0, runMul: 1, jumping: 0, slack: 0, rock: 0, shark: -1, t: 0,
    base: f.pow * (trophyFish ? 1.2 : 1) * (1.5 + 2.2 * Math.pow(size.kg, .7)), wear: 0, latV: 0, spike: 0, trophyFish, h: 0 };
}

// one step of the fight. c is what the angler is doing this step:
// { drag (kg), reel, reelK, turnsIn, out, turnsOut, side (-1..1), pump (true on the step they pull up), hookDepth, bottom, tipH, inCanoe }
// returns { tens, slip, force, events, outcome } where outcome is null, 'snap', 'cut', 'pulled', 'spooled', 'thrown', 'shark' or 'near'
export function fightTick(F, c, R, dt, rnd) {
  const f = F.f, L = R.breakKg, ev = [];
  F.t += dt;
  // a pump is a slow lift and wind: a full one needs about 1.4 s since the last, and lifting against a running fish gains little
  if (c.pump && !(F.jumping > 0)) { const k = Math.min(1, (F.t - (F.lastPump ?? -9)) / 1.4) * (F.run ? .25 : 1); F.lastPump = F.t; F.spike = Math.max(F.spike, .22); F.pump = .6; F.dist = Math.max(2, F.dist - (1.1 + .6 * (c.reelK || 0)) * R.lift * k * (F.sc || 1)); ev.push('pump') }
  if (!F.run && !(F.jumping > 0) && rnd() < dt * (.12 + .38 * F.stam) * (f.beh === 'run' ? 1.6 : 1) * (f.big ? 1.2 : 1)) {
    F.run = true; F.runT = 1 + rnd() * (2 + 3 * F.stam) * (F.kg > 8 ? 1.5 : 1); F.runMul = 1.6 + rnd() * .6 * F.stam + .2; F.latV = (rnd() < .5 ? -1 : 1) * (.18 + .3 * rnd()); F.spike = .25; ev.push('run');
    if (f.jump && rnd() < f.jump * 2 && F.stam > .25) { F.jumping = 1.3; ev.push('jump') }
  }
  if (F.run) { F.runT -= dt; if (F.runT <= 0) { F.run = false; F.latV *= .3 } }
  if (rnd() < dt * .45) { F.spike = .15; ev.push('spike') }
  if (!F.run && !(F.jumping > 0) && (F.shakeT || 0) <= 0 && rnd() < dt * (.18 + .4 * F.stam)) { F.shakeT = .5 + rnd() * .5; F.spike = Math.max(F.spike, .12); ev.push('shake') }
  if (F.shakeT > 0) F.shakeT -= dt;
  if (F.shakeT > 0 && c.reel && F.kg < 3 && rnd() < dt * .06) return { tens: 0, slip: 0, force: 0, events: ev, outcome: 'shook' };
  const side = c.side || 0; F.latV = (F.latV || 0) + side * dt * (.55 + .4 * (1 - F.stam)) * R.lift;
  if (Math.abs(side) > .35 && F.latV * side > 0 && (F.turnSign || 0) !== Math.sign(side) && Math.abs(F.latV) > .05) { F.turnSign = Math.sign(side); if (F.run) F.runT *= .5; F.stam = Math.max(0, F.stam - .03); ev.push('turned') }
  F.latV *= Math.exp(-dt * (F.run ? .2 : .7)); F.lat += F.latV * dt + (rnd() - .5) * dt * .15; if (Math.abs(F.lat) > 1.1) { F.lat = Math.sign(F.lat) * 1.1; F.latV *= -.4 }
  const osc = 1 + .16 * Math.sin(F.t * 7.3) + .1 * Math.sin(F.t * 13.1);
  const force = F.base * (.25 + .75 * F.stam) * (F.run ? F.runMul : 1) * osc * (F.shakeT > 0 ? 1.2 : 1);
  const vAway = (F.run ? (2 + 3.5 * F.stam) : (.4 + .6 * F.stam)) * f.spd;
  let tens, slip = 0;
  const k1 = Math.min(c.reelK || 0, 1); if (F.pump > 0) F.pump -= dt;
  const tIn = Math.max(0, c.turnsIn || 0);
  const want = force + (F.pump > 0 ? F.base * .3 : 0) + (c.reel ? .12 * F.base * k1 : 0);
  if (want > c.drag) { slip = vAway * clamp((want - c.drag) / Math.max(want, 1) * 2, .15, 1) * Math.sqrt(F.sc || 1); F.dist += slip * dt; const extra = (F.spike > 0 ? (want - c.drag) * .3 * R.shock : 0) + (c.reel ? (want - c.drag) * .25 * R.shock : 0); tens = c.drag + Math.min(extra, c.drag * (c.reel ? 3 : 1.1)) }
  else { tens = want; if (tIn > 0) F.dist -= (c.mpt || R.mpt) * tIn * (1 - R.wind * force / Math.max(c.drag, 1)) * (F.sc || 1) }
  if (F.spike > 0) { F.spike -= dt; if (!slip) tens = Math.min(c.drag, tens * 1.3) }
  if (c.out) { F.dist += (c.mpt || R.mpt) * Math.max(0, c.turnsOut || 0) * (F.sc || 1); tens *= .35 }
  F.dist = Math.max(1.5, F.dist);
  if (F.jumping > 0) { F.jumping -= dt; tens = c.reel ? Math.max(tens * 2.1, c.drag * 1.6) : tens * .3; if (c.reel) { F.jbad = (F.jbad || 0) + dt; if (F.jbad > .85 && rnd() < .3) return { tens, slip, force, events: ev, outcome: 'thrown' } } } else F.jbad = 0;
  F.wear = clamp((F.wear || 0) + dt * (Math.max(0, tens / L - .8) * 3.5 - .04), 0, 1.2);
  const sideBonus = Math.abs(side) > .3 ? 1.3 : 1;
  F.stam = clamp(F.stam - tens * sideBonus * dt * (F.off ? TIRE_OFF : 1) / (F.kg * 20 + 20) + (tens < force * .3 ? dt * .02 : 0), 0, 1);
  // where the fish is: depth and distance out along the water
  const tipH = c.tipH; let dTarget = f.beh === 'rocks' || f.beh === 'deep' ? (F.run ? c.bottom * .95 : c.bottom * .6 * F.stam) : Math.max(0, c.hookDepth * F.stam * .7);
  // a tired fish comes up, except an ulua that bolts for the ledge on a last run when it sees the cliff
  const rocky = f.beh === 'rocks' || (f.beh === 'deep' && F.kg > 15);
  if (F.stam < .28 && !(F.run && rocky && F.h < 38)) dTarget = 0; F.depth = lerp(F.depth, clamp(dTarget, 0, Math.max(0, F.dist - tipH * .6)), dt * .6);
  const h = Math.sqrt(Math.max(0, F.dist * F.dist - (tipH + F.depth) ** 2)); F.h = h;
  F.lat += (rnd() - .5) * dt * .3; F.lat = clamp(F.lat, -1.1, 1.1);
  // hazards. Lava: near the ledge, a fish that is taking line or pulling against a slack line reaches the rocks. Turning its head saves you.
  if (!c.inCanoe && rocky && h < 38 && F.depth > 4) { F.rock += dt * ((slip > 0 || tens < force * .5) && Math.abs(side) < .35 ? .26 * R.abr : -.35) * (F.run ? 1.5 : 1); F.rock = clamp(F.rock, 0, 1.05) } else F.rock = Math.max(0, F.rock - dt * .3);
  if (tens < Math.min(1.1, F.base * .15) && F.jumping <= 0) F.slack += dt; else F.slack = Math.max(0, F.slack - dt * 2);
  if (F.kg > 8 && F.t > 35 && F.shark < 0 && !F.sharkDone && (F.depth < 3 || F.stam < .45) && rnd() < dt * (F.off ? .002 : .004)) { F.shark = 20; F.sharkDone = 1; ev.push('shark') }
  if (F.shark > 0) { F.shark -= dt; if (F.shark <= 0) return { tens, slip, force, events: ev, outcome: 'shark' } }
  let outcome = null;
  if (tens >= L || F.wear >= 1) outcome = 'snap';
  else if (F.rock >= 1) outcome = 'cut';
  else if (F.slack > 3.6 && rnd() < dt * 1.5) outcome = 'pulled';
  else if (F.dist > R.cap) outcome = 'spooled';
  else if (c.inCanoe ? F.dist < 3.5 : (h < 5 && F.depth < 1.6)) outcome = 'near';
  return { tens, slip, force, events: ev, outcome };
}

// ---------- test runs ----------

// a seeded random number generator, so a run can be repeated exactly
export function rng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

// how a test angler plays. These stand in for a person's thumb on the crank and the phone in their hand.
export const STYLES = {
  smart: 'drag at a third of the line, cranks between runs, stops while it runs, jumps or shakes its head, pumps when it stalls, steers its head against each run',
  cranker: 'cranks nonstop, never steers, never pumps: the mistake a new player makes',
  gentle: 'light drag at a fifth of the line, cranks only when the fish rests, no pumping',
  heavy: 'drag maxed out, cranks through everything except jumps, pumps often',
};
const MSG = { snap: 'line snapped', cut: 'cut off on the lava', pulled: 'hook pulled on slack line', spooled: 'spooled, it took all the line', thrown: 'threw the hook on a jump', shook: 'shook the hook on a head shake', shark: 'a manō took it', near: 'landed', timeout: 'still fighting after the time limit' };

function setDrag(style, R, dragLb) {
  if (dragLb) return clamp(dragLb / 2.20462, 4, R.maxDrag);
  const k = style === 'gentle' ? .2 : style === 'heavy' ? 1 : style === 'cranker' ? .4 : .33;
  return clamp(Math.round(R.breakKg * k), 4, R.maxDrag);
}

// one fish from bite to landed or lost
export function fightOnce({ f, spot, bait = 'hee', rig, style = 'smart', dragLb, castM = 45, depth = 'bottom', rnd, maxS = 600, dt = 1 / 30, rigM = 0 }) {
  const bottom = (spot.bed[0] + spot.bed[1] * Math.max(1, castM) + spot.bed[2] * castM * castM);
  const hookDepth = depth === 'surface' ? 2.5 : depth === 'mid' ? Math.min(22, bottom * .5) : bottom - 1;
  const size = rollSize(f, rigM && f.big ? 'big' : bait, rnd);
  const F = rigM ? newFight(f, size, { dist: Math.hypot(rigM, spot.tipH + 2), depth: 2, off: true }) : newFight(f, size, { dist: Math.hypot(castM, spot.tipH + hookDepth), depth: hookDepth });
  const drag = setDrag(style, rig, dragLb);
  const crankTps = 1.5, stats = { maxTens: 0, maxStrain: 0, lineTaken: 0, runs: 0, jumps: 0, shakes: 0, turned: 0, pumps: 0, shark: false };
  let pumpCd = 2, outcome = null, r;
  for (let t = 0; t < maxS; t += dt) {
    const resting = !F.run && !(F.jumping > 0);
    let reel = false, side = 0, pump = false;
    if (style === 'cranker') reel = true;
    else if (style === 'heavy') reel = !(F.jumping > 0);
    else if (style === 'gentle') reel = resting && !(F.shakeT > 0);
    else reel = resting && F.wear < .4 && !(F.shakeT > 0);
    if (style === 'smart' && F.run && Math.abs(F.latV) > .08) side = -Math.sign(F.latV);
    pumpCd -= dt;
    if ((style === 'smart' || style === 'heavy') && resting && pumpCd <= 0) { pump = true; pumpCd = style === 'heavy' ? 1.6 : 2.6 }
    const d0 = F.dist;
    r = fightTick(F, { drag, reel, reelK: reel ? crankTps / 2.2 : 0, turnsIn: reel ? crankTps * dt : 0, out: false, side, pump, hookDepth, bottom, tipH: spot.tipH, inCanoe: false }, rig, dt, rnd);
    if (F.dist > d0) stats.lineTaken += F.dist - d0;
    stats.maxTens = Math.max(stats.maxTens, r.tens); stats.maxStrain = Math.max(stats.maxStrain, r.tens / rig.breakKg);
    for (const e of r.events) { if (e === 'run') stats.runs++; if (e === 'jump') stats.jumps++; if (e === 'shake') stats.shakes++; if (e === 'turned') stats.turned++; if (e === 'pump') stats.pumps++; if (e === 'shark') stats.shark = true }
    if (r.outcome) { outcome = r.outcome; break }
  }
  outcome = outcome || 'timeout';
  const lb = lbOf(F.kg), trophy = lb >= f.trophy, prized = trophy && spot.sig === f.id, landed = outcome === 'near';
  return { fish: f.id, name: f.haw, lb: +lb.toFixed(1), trophy, prized, landed, outcome, why: MSG[outcome], seconds: +F.t.toFixed(1), dragLb: +lbOf(drag).toFixed(0),
    peakStrainPct: Math.round(stats.maxStrain * 100), lineTakenM: Math.round(stats.lineTaken), runs: stats.runs, jumps: stats.jumps, headShakes: stats.shakes, headsTurned: stats.turned, pumps: stats.pumps, shark: stats.shark,
    kdu: landed ? Math.round(lb) * PAYOUT.perLb + (prized ? PAYOUT.prized : trophy ? PAYOUT.trophy : 0) : 0 };
}

// a kite or bag puts the bait far out over deep water: open-water fish come in, reef fish drop out. Same as the game's weights()
export const PELAGIC = ['ulua', 'omilu', 'akule'];
export function offW(f, offM) {
  if (f.off) return offM > 60 ? Math.min(1, (offM - 60) / 120) * 1.6 * (f.rare || 1) : 0;
  if (!offM) return 1;
  return PELAGIC.includes(f.id) ? 1 : Math.exp(-Math.max(0, offM - 70) / 25);
}

// pick which fish bites, the same weighting as the game's weights(): ground stars × bait × time of day × depth
export function pickFish(fishList, spot, bait, tod, depthM, rnd, offM = 0) {
  const w = fishList.map(f => { if (f.hand) return 0; let x = (spot.stars[f.id] || 0) * (f.bait[bait] || 0) * ((f.tod || {})[tod] || 1) * offW(f, offM); const [a, b] = f.dep; x *= depthM < a ? Math.exp(-(a - depthM) / 10) : depthM > b ? Math.exp(-(depthM - b) / 14) : 1; if (bait === 'lure' && depthM > 40) x *= .2; return x });
  const tot = w.reduce((a, b) => a + b, 0); if (tot < .03) return null;
  let r = rnd() * tot, i = 0; for (; i < w.length - 1; i++) { r -= w[i]; if (r <= 0) break } return fishList[i];
}
