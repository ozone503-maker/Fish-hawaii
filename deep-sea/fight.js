// Fish Hawaii offshore fight model. Pure logic, no DOM or 3D, so any of the three games can use it.
// Units: tension in lb, distance in metres, time in seconds.
//
// What it models:
// - Drag lever: free spool, strike, full, sunset. Line pays out whenever the fish pulls harder than the drag.
// - Effective drag climbs as the spool empties (smaller spool radius), so a long run makes the drag heavier.
// - Water drag on the belly of line out adds tension on top of the drag.
// - The line parts at its rated strength. Spikes (head shakes, jumps, a cranking angler) push past it.
// - Cranking only gains line when the fish pulls less than the drag. Pumping the rod gains line against a heavy fish.
// - The fish runs, sounds, jumps, charges the boat (slack), circles (ʻahi), and tires with the work it does.
// - Rod aim vs the fish's bearing: a rod pointed at the fish cushions spikes; line off the side chafes the hull
//   or tips a kayak.
// - A kayak gets towed by the fish (sleigh ride). Boats can back down on the fish.
import { SPECIES } from './species.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const YD = .9144;

export function dragLb(lever, line) {
  const strike = .25 * line, full = .33 * line, sunset = .5 * line;
  if (lever <= .04) return .6; // free spool, just the clicker
  if (lever <= .55) return lerp(.6, strike, (lever - .04) / .51);
  if (lever <= .8) return lerp(strike, full, (lever - .55) / .25);
  return lerp(full, sunset, (lever - .8) / .2);
}
export const LEVER = { free: 0, strike: .55, full: .8, max: 1 };

export function newFight(id, lb, outfit, boat, opt = {}) {
  const f = SPECIES[id], rng = opt.rng || Math.random;
  const Fmax = f.pow * Math.pow(lb, .75) * .62;
  const S = {
    f, id, lb, outfit, boat, rng,
    C: outfit.line, cap: outfit.cap * YD, Fmax,
    L: opt.L0 || 45, D: opt.L0 || 45, z: 1, b: (rng() - .5) * 30,
    E: 1, mode: 'run', modeT: firstRun(f, rng), vf: 0, bd: (rng() - .5) * 40,
    tension: 0, peak: 0, dragEff: 0, slip: 0, gain: 0, Vb: 0, wd: 0,
    slackT: 0, chafe: 0, flip: 0, spike: 0, shark: -1, sharkDone: false, t: 0,
    jumps: 0, jumpLeft: 0, jumpT: 0, inAir: false, wire: !!opt.wire,
    leader: f.bill ? 9 : 4.5, near: false, twist: 0, groundDepth: opt.groundDepth || 600,
    done: null, msg: '', haptic: 0
  };
  if (f.teeth && !S.wire && rng() < .3) S.done = { kind: 'bite', t: 'Bit off!', sub: 'Ono teeth went through the mono leader. Try a wire leader.' };
  return S;
}

function firstRun(f, rng) {
  const base = f.beh === 'sprinter' ? 6 : f.beh === 'billfish' ? 7 : f.beh === 'tuna' ? 8 : 5;
  return base + rng() * base * .8;
}

// input: { crank: handle turns per second (+ in, - out), lever: 0..1, pump: 0..1 stroke this frame,
//          back: boat backs down / kayak paddles toward the fish, aim: rod aim in degrees (0 = where you face) }
export function stepFight(S, I, dt) {
  if (S.done) return [];
  const ev = [], f = S.f, rng = S.rng, B = S.boat, O = S.outfit;
  S.t += dt; S.modeT -= dt; S.msg = '';

  // ---- fish behaviour ----
  if (S.modeT <= 0) {
    const was = S.mode; nextMode(S, ev);
    // a fresh run jolts the line: the heavier the drag, the harder the jolt
    if (S.mode === 'run' && was !== 'run') S.spike = Math.max(S.spike, (S.dragEff || 0) * .55 + S.Fmax * .35 * S.E);
  }
  const tail = 1 + .12 * Math.sin(S.t * 7.1) + .08 * Math.sin(S.t * 13.3 + 1);
  const pE = .25 + .75 * S.E;
  let pullK = 0, vf = 0, zT = S.z;
  const vmax = f.vmax;
  switch (S.mode) {
    case 'run': pullK = 1; vf = vmax * (.4 + .6 * S.E); zT = f.beh === 'tuna' ? 25 + 20 * S.E : 4; break;
    case 'sound': pullK = .95; vf = vmax * .35 * (.4 + .6 * S.E); zT = Math.min(S.groundDepth * .8, 60 + S.lb * .9, 260); break;
    case 'hold': pullK = .5; vf = vmax * .08 * S.E; zT = f.beh === 'tuna' ? Math.min(S.D * .6, 50) : Math.min(S.D * .25, 15); break;
    case 'circle': { const ph = Math.sin(S.t * TAU / 11); pullK = .55 + .35 * ph; vf = ph * 1.2; zT = Math.min(S.D * .85, 120); break }
    case 'charge': pullK = .12; vf = -vmax * .45; zT = 2; break;
    case 'jump': pullK = .2; vf = vmax * .15; zT = 0; break;
  }
  if (S.near) { pullK = Math.max(pullK, .6); }
  const P = S.Fmax * pullK * pE * tail;
  S.z = lerp(S.z, clamp(zT, 0, S.D * .95), 1 - Math.exp(-dt * .6));
  // the fish swims partly sideways: bearing changes by lateral speed over distance
  const lat = S.bd / 40 * (S.mode === 'run' ? Math.abs(vf) : S.mode === 'circle' ? 2.5 : .6);
  S.b += lat / Math.max(S.h || S.D, 8) * 57.3 * dt;
  if (S.b > 180) S.b -= 360; if (S.b < -180) S.b += 360;

  // ---- vessel ----
  if (B.tow) {
    // kayak: the line tows you, water drag slows you, paddling adds a little
    const N = S.tension * 4.45 + (I.back ? 55 : 0);
    S.Vb += (N - 34 * S.Vb * Math.abs(S.Vb)) / (B.mass + 40) * dt;
    S.Vb = clamp(S.Vb, -.5, 4);
  } else {
    const tgt = I.back ? B.back * (Math.abs(S.b) < 50 ? 1 : .35) : 0;
    S.Vb = lerp(S.Vb, tgt, 1 - Math.exp(-dt * (I.back ? .9 : .5)));
  }
  // the boat or kayak swings to face the fish
  const turn = B.tow ? 28 * clamp(S.tension / 12, 0, 1.4) : (I.back ? 7 : 3) * (B.key === 'skiff' ? 1.6 : B.key === 'console' ? 1.25 : 1);
  const tb = Math.sign(S.b) * Math.min(Math.abs(S.b), turn * dt);
  S.b -= tb; S.turnDelta = tb; // the vessel swung tb degrees toward the fish

  // ---- reel ----
  const fracOut = clamp(S.L / S.cap, 0, 1);
  const r = Math.sqrt(.42 * .42 + (1 - .42 * .42) * (1 - fracOut));
  S.spoolR = r;
  const lever = I.lever ?? LEVER.strike;
  S.dragSet = dragLb(lever, S.C);
  S.dragEff = S.dragSet / r;
  const crank = I.crank || 0;
  const strength = B.crank;
  const wd = .0016 * O.diam * S.L * Math.pow(Math.abs(S.slip) + Math.abs(S.Vb) * .3 + .4, 1.4);
  S.wd = wd;

  let tension, slip = 0;
  const closing = vf - S.Vb; // + means fish and rod getting further apart
  const taut = S.L - S.D < 1 + S.L * .02;
  const crankEff = clamp(1.25 - S.tension / strength * .7, .05, 1);
  const wr = Math.max(0, crank) * O.turn * r * crankEff; // metres per second back on the spool
  const wout = Math.max(0, -crank) * O.turn * r * 1.2;

  if (!taut) {
    // slack: the fish moves freely, cranking picks up line with no load
    S.D = clamp(S.D + closing * dt, 2, S.L);
    S.L = Math.max(S.D, S.L - (wr / crankEff) * dt * 2.2 + wout * dt);
    tension = .4;
    S.slackT += dt;
    if (S.slackT > .6) S.msg = 'Slack line! Crank fast';
  } else {
    S.slackT = Math.max(0, S.slackT - dt * 2);
    const hold = P * (1 + .3 * Math.min(1, wr / 1.2)) + wd;
    if (closing > 0 && hold > S.dragEff) {
      // the spool slips and line pays out
      slip = closing * Math.sqrt(clamp(1 - S.dragEff / (P + wd + .01), .05, 1));
      tension = Math.min(hold, S.dragEff + wd);
      S.L += slip * dt; S.D = S.L * .985;
      if (crank > .4) { S.twist += dt; if (S.twist > 1.2) S.msg = 'Don’t crank while it’s taking line'; }
    } else if (hold > S.dragEff && wr > 0) {
      // cranking against the drag: the spool slips back, no gain
      tension = S.dragEff + wd; S.twist += dt * .5;
      S.msg = 'Cranking against the drag. Pump the rod instead';
    } else {
      S.twist = Math.max(0, S.twist - dt);
      // the drag holds. Cranking brings line back; a fish swimming at you can run you slack.
      S.L = Math.max(1, S.L - (wr - wout) * dt);
      if (closing < 0) S.D = Math.max(1, S.D + closing * dt);
      S.D = Math.min(S.D, S.L * .985);
      tension = closing > 0 || wr > 0 ? hold : Math.max(.5, P * .6 + wd);
      if (S.D < S.L * .9 - 1) tension = .5;
    }
  }

  // pump the rod: lift and wind. Works best when the fish pulls less than the drag.
  if (I.pump > 0 && taut) {
    const pumpM = (B.chair ? 2.1 : B.tow ? .9 : 1.5) * I.pump;
    const ok = clamp(1.3 - P / Math.max(S.dragEff, 1), 0, 1);
    const g = pumpM * ok;
    S.L = Math.max(1, S.L - g); S.D = Math.min(S.D, S.L * .985);
    S.spike = Math.max(S.spike, P * .35 + 2);
    S.gain += g;
  }

  // jumps: a tight line while the fish is in the air throws the hook
  if (S.mode === 'jump') {
    const k = 1 - S.jumpT / 1.3;
    S.inAir = k > .1 && k < .9;
    S.jumpT -= dt;
    if (S.jumpT <= 0 && S.jumpLeft > 0) { S.jumpLeft--; S.jumpT = 1.1 + rng() * .4; S.jumps++; ev.push({ kind: 'jump' }) }
    if (S.inAir) {
      const shake = (crank > .3 ? S.dragEff * .9 : 0) + tension * .6;
      S.spike = Math.max(S.spike, shake);
      if (crank > .3 && rng() < dt * 1.2) { S.done = { kind: 'thrown', t: 'It threw the hook!', sub: 'Stop cranking while it’s in the air. Bow to the fish.' } }
      else S.msg = S.msg || 'It’s jumping! Stop cranking';
    }
  } else S.inAir = false;

  // head shakes
  if (rng() < dt * (.6 + S.E)) S.spike = Math.max(S.spike, P * (.2 + .35 * rng()));
  // rod aim: a rod pointed at the fish cushions spikes
  const aim = I.aim ?? S.b;
  const err = Math.abs(((S.b - aim + 540) % 360) - 180);
  S.aimErr = err;
  const cushion = 1 + .7 * clamp(err / 70, 0, 1);
  const peak = tension + S.spike * cushion;
  S.spike = Math.max(0, S.spike - dt * 25);
  S.tension = tension; S.peak = peak; S.slip = slip;
  S.haptic = clamp(peak / (S.C * .55), 0, 1);

  // chafe on the hull, or tipping the kayak, when the line runs off the side
  const side = Math.abs(S.b);
  if (B.tow) {
    if (side > 65 && tension > S.C * .35) { S.flip += dt * (.5 + tension / S.C); S.msg = 'Turn the kayak to the fish or you’ll flip!' }
    else S.flip = Math.max(0, S.flip - dt * .5);
  } else {
    const under = S.mode === 'charge' && S.D < 15;
    if (((side > 100 && S.z < S.D * .7) || under) && tension > S.C * .15) { S.chafe += dt * (.12 + tension / S.C * .4); S.msg = under ? 'It’s under the boat! Keep it off the props' : 'Line on the hull! Back down and swing the stern' }
    else S.chafe = Math.max(0, S.chafe - dt * .08);
  }
  if (err > 60 && !S.msg && tension > S.C * .2) S.msg = 'Point the rod at the fish';

  // stamina: the fish tires with the work it does
  const work = Math.pow(clamp(tension / S.Fmax, 0, 2), 1.15);
  const runCost = Math.abs(vf) / vmax * .012;
  S.E -= dt * (work * .011 + runCost + (slip > 0 ? .004 : 0)) / f.endure;
  if (tension < S.Fmax * .15 && S.mode !== 'charge') S.E += dt * .006;
  S.E = clamp(S.E, 0, 1);
  if (S.E < .25 && !S.msg) S.msg = 'It’s tiring. Pump and wind';

  // the man in the grey suit
  if (!S.sharkDone && f.beh !== 'billfish' && S.t > 60 && S.lb > 8 && rng() < dt * .004) { S.shark = 18; S.sharkDone = true; ev.push({ kind: 'shark' }) }
  if (S.shark > 0) { S.shark -= dt; S.msg = S.msg || `Manō on your fish! ${Math.ceil(S.shark)} s`; if (S.shark <= 0) S.done = { kind: 'shark', t: 'Manō took your fish', sub: 'Only the head came back. Land them quicker with more drag.' } }

  // the leader comes up
  const h = Math.sqrt(Math.max(0, S.D * S.D - S.z * S.z));
  S.h = h;
  if (!S.near && S.L < S.leader + 2.5) { S.near = true; ev.push({ kind: 'leader' }) }
  if (S.near && S.L > S.leader + 12) S.near = false;

  // outcomes
  if (!S.done) {
    if (peak >= S.C) S.done = { kind: 'snap', t: 'Snap!', sub: `The ${S.C} lb line parted at ${peak.toFixed(0)} lb. Ease the drag, point the rod, or stop cranking on the jumps.` };
    else if (S.L >= S.cap) S.done = { kind: 'spooled', t: 'Spooled!', sub: 'It took every yard of line. Back down on it, or chase it, before the spool runs dry.' };
    else if (S.chafe >= 1) S.done = { kind: 'chafe', t: 'Line cut on the hull', sub: 'The line rubbed through on the boat. Keep the stern to the fish.' };
    else if (S.flip >= 1) S.done = { kind: 'flip', t: 'Huli! You flipped', sub: 'A big fish pulling off the side rolls a kayak. Let it turn you, or ease the drag.' };
    else if (S.slackT > 3 && rng() < dt * (f.bill ? .5 : .3)) S.done = { kind: 'thrown', t: 'The hook pulled', sub: 'The line went slack too long. Crank hard when it swims at you.' };
    else if (f.teeth && !S.wire && S.near && rng() < dt * .05) S.done = { kind: 'bite', t: 'Bit off at the boat!', sub: 'Ono teeth cut the mono. Wire leader next time.' };
  }
  if (S.done) ev.push({ ...S.done, why: S.done.kind, kind: 'end' });
  return ev;
}
const TAU = Math.PI * 2;

function nextMode(S, ev) {
  const f = S.f, rng = S.rng, E = S.E;
  const prev = S.mode;
  if (prev === 'jump' && S.jumpLeft > 0) return;
  if ((prev === 'run' || prev === 'charge') && f.jump && rng() < f.jump * (.4 + .6 * E)) {
    S.mode = 'jump'; S.jumpLeft = 1 + Math.floor(rng() * (f.beh === 'billfish' ? 4 : 2) * (.5 + E)); S.jumpT = 1.2; S.jumps++; S.modeT = S.jumpLeft * 1.4 + 1.4; ev.push({ kind: 'jump' }); return;
  }
  if (f.beh === 'tuna' && prev === 'run' && E > .45 && rng() < .7) { S.mode = 'sound'; S.modeT = 8 + rng() * 12; return }
  if (f.beh === 'tuna' && E < .42 && S.z > 20) { S.mode = 'circle'; S.modeT = 10 + rng() * 10; return }
  const r = rng();
  if (f.bill && r < .12 * E) { S.mode = 'charge'; S.modeT = 1.5 + rng() * 1.5; ev.push({ kind: 'charge' }); return }
  if (r < .2 + .55 * E) {
    S.mode = 'run'; S.modeT = (2 + rng() * 6) * (.4 + E); S.bd = (rng() - .5) * (f.beh === 'sprinter' ? 70 : 45); ev.push({ kind: 'run' }); return;
  }
  S.mode = 'hold'; S.modeT = 3 + rng() * 5;
}

// The leader is up: the wireman (or you, on a kayak) takes it. Returns 'land', 'surge' or null.
export function leaderStep(S, dt) {
  if (S.lb < 12) return 'land'; // small fish get swung aboard
  const big = Math.min(1, S.lb / 60), r = S.rng(), hot = S.E > .18;
  if (hot && r < dt * (.25 + S.E) * big) {
    S.near = false; S.L += 6 + S.E * 24 * big; S.D = S.L * .985; S.mode = 'run'; S.modeT = 2 + S.E * 4; S.E = Math.max(0, S.E - .05);
    return 'surge';
  }
  S.E = Math.max(0, S.E - dt * .05); // the wireman wears it down
  if (S.E <= .18) return 'land';
  return null;
}
