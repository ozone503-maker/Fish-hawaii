// Fish behaviour: boids schools that split and swirl around threats, loose groups,
// predators on patrol, grazers and fish that rest on the lava.
import * as THREE from 'three';
import { SPECIES } from './species.js';

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const V = () => new THREE.Vector3();

export function createSchools({ ground, surfaceY = 0, current = new THREE.Vector3(-0.6, 0, 0.15), habitat, onCatch, onNibble, onBite }) {
  const fish = [];          // every agent
  const groups = [];        // schools and groups, each with a home point
  const threats = new Set();
  const baits = new Set();
  let nextId = 1, time = 0, activity = 1, timeKey = 'day';
  const cell = 3, grid = new Map();
  const key = (x, y, z) => ((Math.floor(x / cell) * 73856093) ^ (Math.floor(y / cell) * 19349663) ^ (Math.floor(z / cell) * 83492791));

  function depthOk(sp, y) { return clamp(y, surfaceY - sp.depth[1], surfaceY - sp.depth[0]); }

  function addGroup(spId, { count, center, radius } = {}) {
    const sp = SPECIES[spId]; if (!sp) throw new Error('Unknown species ' + spId);
    const n = count ?? Math.round(rand(sp.group[0], sp.group[1]));
    const home = center ? center.clone() : (habitat ? habitat(spId, sp.depth) : V());
    if (!center) home.y = clamp(ground(home.x, home.z) + rand(sp.alt[0], sp.alt[1]), surfaceY - sp.depth[1], surfaceY - sp.depth[0]);
    const grp = { id: groups.length, dir: new THREE.Vector3(rand(-1, 1), 0, rand(-1, 1)).normalize(), dirT: rand(4, 10), sp: spId, home: home.clone(), anchor: home.clone(), radius: radius ?? (sp.behavior === 'school' ? 3 + n * 0.08 : 6), swirl: Math.random() < 0.5 ? 1 : -1, members: [], patrol: null, hunt: null, origin: home.clone(), roveA: Math.random() * 6.28, millT: 0, followT: 0, follow: null };
    if (sp.behavior === 'patrol') {
      // a beat along the habitat: a handful of waypoints the predator loops through
      grp.patrol = []; for (let k = 0; k < 5; k++) { const p = (habitat && !center) ? habitat(spId, sp.depth) : home.clone().add(new THREE.Vector3(rand(-16, 16), 0, rand(-6, 6))); p.y = clamp(ground(p.x, p.z) + rand(sp.alt[0], sp.alt[1]), surfaceY - sp.depth[1], surfaceY - sp.depth[0]); grp.patrol.push(p); }
      grp.wp = 0; grp.cool = rand(4, 10);
    }
    groups.push(grp);
    const big = rand(0, 1);
    for (let i = 0; i < n; i++) {
      const len = sp.behavior === 'school' ? rand(sp.len[0], sp.len[0] + (sp.len[1] - sp.len[0]) * (0.3 + 0.5 * big)) : rand(sp.len[0], sp.len[1]);
      const p = home.clone().add(new THREE.Vector3(rand(-1, 1), rand(-0.4, 0.4), rand(-1, 1)).multiplyScalar(sp.behavior === 'rest' ? 0 : Math.min(grp.radius, 2.5)));
      if (sp.behavior === 'rest') p.y = ground(p.x, p.z) + sp.alt[0];
      const dir = new THREE.Vector3(rand(-1, 1), 0, rand(-1, 1)).normalize();
      const f = {
        id: nextId++, sp: spId, S: sp, grp, len, pos: p, vel: dir.clone().multiplyScalar(sp.speed || 0.01), quat: new THREE.Quaternion(),
        head: dir.clone(), roll: 0, phase: Math.random() * 6.28, panic: 0, state: 'free', restT: rand(0, 6), tint: new THREE.Color(1, 1, 1).multiplyScalar(rand(0.86, 1.08)),
        yawRest: Math.random() * 6.28
      };
      if (spId === 'tako') f.tint.setHSL(rand(0.05, 0.12), rand(0.15, 0.4), rand(0.45, 0.75)).multiplyScalar(1.6);
      grp.members.push(f); fish.push(f);
    }
    // uhu: the biggest fish is the terminal-phase male that leads his harem, bluer than the females
    if (sp.harem && grp.members.length > 1) { const m = grp.members.reduce((a, b) => (a.len > b.len ? a : b)); m.len = Math.min(sp.len[1] * 1.1, m.len * 1.18); m.male = true; m.tint.setRGB(0.78, 1.02, 1.12); grp.lead = m; }
    return grp;
  }

  function addThreat(t) { threats.add(t); return () => threats.delete(t); }
  // a bait small fish come to and nibble at: { position or getPosition(), radius }
  function addBait(b) { b.nibbles = 0; baits.add(b); return () => baits.delete(b); }

  const tmpA = V(), tmpB = V(), tmpC = V(), steer = V(), want = V(), fleeV = V(), up = new THREE.Vector3(0, 1, 0);
  const nbD = new Float32Array(24), nbO = new Array(24); let nbN = 0;
  const resting = sp => sp.dayRest && timeKey !== 'night';
  const eul = new THREE.Euler(0, 0, 0, 'YZX');

  function buildGrid() {
    grid.clear();
    for (const f of fish) { if (f.state === 'gone') continue; const k = key(f.pos.x, f.pos.y, f.pos.z); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(f); }
  }
  function forNear(p, r, cb) {
    const n = Math.ceil(r / cell);
    const cx = Math.floor(p.x / cell), cy = Math.floor(p.y / cell), cz = Math.floor(p.z / cell);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
      const a = grid.get(((cx + i) * 73856093) ^ ((cy + j) * 19349663) ^ ((cz + k) * 83492791)); if (!a) continue;
      for (const f of a) cb(f);
    }
  }

  function threatList() {
    const list = [];
    for (const t of threats) { const p = t.getPosition ? t.getPosition() : t.position; if (p) list.push({ p, r: t.radius ?? 5, s: t.strength ?? 1, src: t.fish, shadow: !!t.shadow }); }
    for (const g of groups) if (g.hunt) for (const f of g.members) if (f.state === 'free') list.push({ p: f.pos, r: 3.5 + f.len * 6, s: 1.8, src: f });
    for (const f of fish) if (f.state === 'free' && (f.S.behavior === 'patrol') && !f.grp.hunt) list.push({ p: f.pos, r: 1 + f.len * 2, s: 0.5, src: f });
    return list;
  }

  function update(dt) {
    dt = Math.max(1e-4, Math.min(dt, 0.05)); time += dt;
    buildGrid();
    const TL = threatList();
    // groups: drift homes, run predator logic
    for (const g of groups) {
      const sp = SPECIES[g.sp];
      if (g.patrol) {
        const lead = g.members.find(m => m.state === 'free'); if (!lead) continue;
        if (g.hunt) {
          g.hunt.t -= dt;
          const tg = g.hunt.target; const c = tg.home;
          // aim at the school's live centre
          tmpA.set(0, 0, 0); let n = 0; for (const m of tg.members) if (m.state === 'free') { tmpA.add(m.pos); n++; }
          if (n) g.home.copy(tmpA.multiplyScalar(1 / n)); else g.home.copy(c);
          // once close, each hunter picks out one fish and runs it down
          for (const h of g.members) {
            if (h.state !== 'free') continue;
            if (!h.prey || h.prey.state !== 'free' || h.prey.grp !== tg) {
              h.prey = null; let bd = 9;
              for (const m of tg.members) if (m.state === 'free') { const d = m.pos.distanceTo(h.pos); if (d < bd) { bd = d; h.prey = m; } }
            }
            if (h.prey && h.prey.pos.distanceTo(h.pos) < 0.25 + h.len * 0.35) {
              if (Math.random() < 0.5) { h.prey.state = 'gone'; onCatch?.({ predator: h.sp, prey: h.prey.sp, position: h.prey.pos.clone() }); g.hunt.t = Math.min(g.hunt.t, 0.8); }
              h.prey = null;
            }
          }
          if (!n) g.hunt.t = 0;
          if (g.hunt.t <= 0) { g.hunt = null; g.cool = rand(8, 18); for (const h of g.members) h.prey = null; }
        } else {
          // ʻōmilu shadow foraging weke and uhu, snapping up what they flush off the bottom
          if (sp.follow && timeKey !== 'night') {
            if ((g.followT -= dt) <= 0) {
              g.followT = rand(10, 20); g.follow = null; let bd = 26;
              if (Math.random() < 0.7) for (const o of groups) if (sp.follow.includes(o.sp)) { const m = o.members.find(m => m.state === 'free'); if (!m) continue; const d = m.pos.distanceTo(lead.pos); if (d < bd) { bd = d; g.follow = o; } }
            }
          } else g.follow = null;
          const fm = g.follow && g.follow.members.find(m => m.state === 'free');
          const wp = fm ? tmpB.copy(fm.pos).add(tmpC.set(0, 0.6, 0)) : g.patrol[g.wp]; g.home.lerp(wp, 1 - Math.exp(-dt * (fm ? 1.5 : 0.8)));
          if (lead.pos.distanceTo(wp) < 4) g.wp = (g.wp + 1) % g.patrol.length;
          g.cool -= dt * activity;
          if (g.cool <= 0) {
            let best = null, bd = 40;
            for (const o of groups) if (o !== g && SPECIES[o.sp].behavior === 'school') { const d = o.home.distanceTo(lead.pos); if (d < bd) { bd = d; best = o; } }
            if (best) g.hunt = { target: best, t: rand(5, 7) }; else g.cool = rand(4, 8);
          }
        }
      } else if (sp.behavior !== 'rest') {
        // every so often the whole school picks a new heading together
        if ((g.dirT -= dt) <= 0) { g.dirT = rand(5, 12); const a = Math.atan2(g.dir.z, g.dir.x) + rand(-2.2, 2.2); g.dir.set(Math.cos(a), rand(-0.1, 0.1), Math.sin(a)).normalize(); }
        // homes wander slowly around their anchor, holding against the current
        // roving: the group's patch of reef shifts, a harem tours its territory, moi run along the shore
        if (sp.rove) {
          g.roveA += (Math.random() - 0.5) * dt * 0.6;
          let dx = Math.cos(g.roveA), dz = Math.sin(g.roveA); if (sp.alongShore) { dz *= 0.15; }
          const sp2 = sp.rove * 0.5 * (resting(sp) ? 0.1 : 1) * activity;
          g.anchor.x += dx * sp2 * dt; g.anchor.z += dz * sp2 * dt;
          const off = tmpA.subVectors(g.anchor, g.origin); off.y = 0; const lim = sp.alongShore ? 30 : 18;
          if (off.length() > lim) { g.roveA = Math.atan2(-off.z, -off.x) + (Math.random() - 0.5); off.setLength(lim); g.anchor.x = g.origin.x + off.x; g.anchor.z = g.origin.z + off.z; }
        }
        // resting schools hang almost still by day, facing into the current; at night they spread out to feed
        const amp = resting(sp) ? 0.25 : (sp.dayRest && timeKey === 'night') ? 1.6 : 1;
        if (resting(sp) && sp.intoCurrent && current.lengthSq() > 1e-4) g.dir.set(-current.x, 0, -current.z).normalize();
        const w = time * 0.05 + g.id * 7.1;
        g.home.set(g.anchor.x + Math.sin(w) * 4 * amp, g.anchor.y + Math.sin(w * 1.7) * 0.6 * amp, g.anchor.z + Math.cos(w * 0.8) * 3 * amp);
        if (g.lead && g.lead.state === 'free') g.home.lerp(g.lead.pos, 0.5);   // the harem follows the male
        if (g.millT > 0) g.millT -= dt;
        g.home.y = clamp(Math.max(g.home.y, ground(g.home.x, g.home.z) + sp.alt[0]), surfaceY - sp.depth[1], surfaceY - sp.depth[0]);
      }
    }

    for (const f of fish) {
      if (f.state !== 'free') continue;
      const sp = f.S, beh = sp.behavior, g = f.grp;
      // threats
      let fear = 0; steer.set(0, 0, 0);
      const flee = fleeV.set(0, 0, 0);
      for (const t of TL) {
        if (t.src === f || (t.src && t.src.grp === g)) continue;
        if (t.src && SPECIES[t.src.sp].behavior !== 'patrol' && beh !== 'rest') continue; // only predators and outside threats scare
        tmpA.subVectors(f.pos, t.p); const d = tmpA.length();
        const above = t.p.y > f.pos.y + 0.8;           // a shape overhead is a silhouette against the bright surface
        if (t.shadow && !above) continue;
        const r = t.r * (beh === 'patrol' ? 0.4 : 1) * (above ? 1.5 : 1);
        if (d < r && d > 1e-4) {
          const k = (1 - d / r) * t.s; fear = Math.max(fear, k);
          tmpA.multiplyScalar(1 / d); flee.addScaledVector(tmpA, k * 2.2);
          // swirl around the threat so the school wraps around it instead of only bolting
          tmpB.crossVectors(up, tmpA).multiplyScalar(g.swirl * k * 1.4); flee.add(tmpB);
        }
      }
      // flash expansion: a fish that is suddenly scared bursts away at full speed, not gradually
      if (fear > 0.55 && f.panic < 0.25 && beh !== 'rest' && flee.lengthSq() > 1e-6) f.vel.copy(flee).normalize().multiplyScalar(sp.burst * 0.9);
      if (sp.mill && fear > 0.2) g.millT = 6;
      f.panic = Math.max(f.panic - dt * 0.6, fear);

      if (beh === 'rest') {
        if (f.panic > 0.25 && f.restT <= 0) { // dart a short way and settle again
          f.vel.copy(flee).setY(0).normalize().multiplyScalar(sp.burst); f.restT = 1.5;
        }
        f.restT -= dt;
        if (f.restT > 0.7) { f.pos.addScaledVector(f.vel, dt); f.vel.multiplyScalar(Math.exp(-dt * 3)); }
        else f.vel.multiplyScalar(0.9);
        f.pos.y = ground(f.pos.x, f.pos.z) + sp.alt[0] + (sp.flat ? 0 : f.len * 0.12);
        f.phase += dt * (f.restT > 0.7 ? 14 : 0.6);
        f.swimAmp = f.restT > 0.7 ? 0.08 : 0.015;
        if (f.restT <= 0.7) { f.head.set(Math.cos(f.yawRest), 0, Math.sin(f.yawRest)); } else if (f.vel.lengthSq() > 1e-4) f.head.copy(f.vel).normalize();
        orient(f, dt);
        continue;
      }

      // neighbours
      const rest = resting(sp), night = sp.dayRest && timeKey === 'night';
      const rN = beh === 'school' ? 1.6 + f.len * 3 : 2.5 + f.len * 3, sepR = f.len * (sp.nnd ?? 1.3) * (rest ? 0.85 : night ? 2.2 : 1) + 0.06;
      const ali = tmpA.set(0, 0, 0), coh = tmpB.set(0, 0, 0); let na = 0;
      const sep = want.set(0, 0, 0); let nPanic = 0; nbN = 0; const hunting = beh === 'patrol' && !!g.hunt;
      forNear(f.pos, rN, o => {
        if (o === f || o.state !== 'free') return;
        const dx = f.pos.x - o.pos.x, dy = f.pos.y - o.pos.y, dz = f.pos.z - o.pos.z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > rN * rN) return;
        const sr = Math.max(sepR, o.len * (o.S.nnd ?? 1.3) * 0.8 + 0.06);
        if (d2 < sr * sr && d2 > 1e-6 && !(hunting && o.grp !== g)) { const d = Math.sqrt(d2); const k = (sr - d) / sr; sep.x += dx / d * k; sep.y += dy / d * k * 0.7; sep.z += dz / d * k; }
        if (o.grp === g) { if (o.panic > nPanic) nPanic = o.panic; if (nbN < 24) { nbD[nbN] = d2; nbO[nbN++] = o; } }
      });
      // fish in a school watch their nearest six or seven neighbours, however spread out the school is
      { const K = Math.min(7, nbN);
        for (let a = 0; a < K; a++) { let mi = a; for (let b = a + 1; b < nbN; b++) if (nbD[b] < nbD[mi]) mi = b;
          if (mi !== a) { const td = nbD[a]; nbD[a] = nbD[mi]; nbD[mi] = td; const to = nbO[a]; nbO[a] = nbO[mi]; nbO[mi] = to; }
          ali.add(nbO[a].vel); coh.add(nbO[a].pos); na++; }
        nbN = 0; }
      // fright spreads through the school faster than any one fish could see the threat
      if (beh === 'school' || beh === 'hover') f.panic = Math.max(f.panic, nPanic * 0.85 - 0.05);
      const cruise = sp.speed * (beh === 'patrol' && g.hunt ? sp.burst / sp.speed * 0.8 : 1) * (0.6 + 0.4 * activity) * (rest ? 0.3 : 1);
      if (na) {
        ali.multiplyScalar(1 / na); coh.multiplyScalar(1 / na).sub(f.pos);
        const wA = (sp.align ?? (beh === 'school' ? 1.1 : beh === 'hover' ? 0.5 : 0.3)) * (rest ? 1.4 : night ? 0.2 : 1), wC = (beh === 'school' ? 0.55 : 0.25) * (rest ? 1.6 : night ? 0.3 : 1);
        steer.addScaledVector(ali.sub(f.vel), wA).addScaledVector(coh, wC);
      }
      steer.addScaledVector(sep, beh === 'school' ? 3.2 : 2.2);
      // home leash: weak inside the group radius, firm outside
      tmpA.subVectors(g.home, f.pos); const hd = tmpA.length();
      const leash = beh === 'patrol' ? (g.hunt ? 2.4 : 0.6) : clamp((hd - g.radius) / g.radius, 0, 2) * 0.9 + 0.05;
      if (hd > 1e-3) steer.addScaledVector(tmpA.multiplyScalar(1 / hd), leash * cruise);
      // the school's shared heading: they turn together
      if ((beh === 'school' || beh === 'hover') && !f.panic) steer.addScaledVector(g.dir, cruise * 0.9);
      // hunters run straight at their chosen fish
      if (beh === 'patrol' && g.hunt && f.prey) { tmpA.subVectors(f.prey.pos, f.pos); const dl = tmpA.length(); if (dl > 1e-3) steer.addScaledVector(tmpA.multiplyScalar(1 / dl), sp.burst * 3); }
      // small fish come to a bait, dart in for a bite, and back off
      f.baitPull = false;
      if (baits.size && f.len < 0.45 && beh !== 'patrol' && f.panic < 0.2) {
        for (const b of baits) {
          const bp = b.getPosition ? b.getPosition() : b.position; if (!bp) continue;
          tmpA.subVectors(bp, f.pos); const dl = tmpA.length(); if (dl > (b.radius ?? 8) || dl < 1e-3) continue;
          f.baitPull = true;
          f.nibT = (f.nibT ?? Math.random() * 3) - dt;
          if (f.nibT > 1.2) steer.addScaledVector(tmpA, -1.5 / dl);                // backing off after a bite
          else if (f.nibT > 0) steer.addScaledVector(tmpA, 0.6 / Math.max(dl, 0.5)); // hovering, watching
          else { steer.addScaledVector(tmpA, 4 / Math.max(dl, 0.2)); if (dl < 0.18 + f.len * 0.3) { f.nibT = rand(1.8, 4.5); b.nibbles++; onNibble?.({ species: f.sp, bait: b, fish: f.id }); } }
          break;
        }
      }
      // depth band and the bottom
      const gy = ground(f.pos.x, f.pos.z), alt = f.pos.y - gy;
      const ahead = tmpC.copy(f.pos).addScaledVector(f.vel, 1.2), gAhead = ground(ahead.x, ahead.z);
      const minAlt = f.baitPull ? 0.04 : sp.alt[0];      // a fish going for bait on the bottom gets right down to it
      if (ahead.y < gAhead + minAlt + f.len * (f.baitPull ? 0.1 : 0.4)) steer.y += (gAhead + minAlt + f.len * 0.4 - ahead.y) * 2.5;
      if (alt < minAlt) steer.y += (minAlt - alt) * 3;
      if (alt > sp.alt[1] && !f.panic && !f.baitPull) steer.y -= (alt - sp.alt[1]) * 0.35;
      const yTop = surfaceY - sp.depth[0], yBot = surfaceY - sp.depth[1];
      if (f.pos.y > yTop) steer.y -= (f.pos.y - yTop) * 1.5; if (f.pos.y < yBot) steer.y += (yBot - f.pos.y) * 1.5;
      if (f.pos.y > surfaceY - 0.35) steer.y -= 4;
      steer.y -= f.vel.y * (f.baitPull ? 0.3 : beh === 'school' ? 1.6 : 1.0);   // fish swim level unless they mean to climb
      // grazers nose down to the reef now and then
      if (beh === 'graze' && Math.sin(time * 0.7 + f.id) > 0.75 && !f.panic) steer.y -= 0.6;
      // a little wander so nothing moves like clockwork
      steer.x += Math.sin(time * 0.9 + f.id * 1.7) * 0.25 * cruise; steer.z += Math.cos(time * 0.8 + f.id * 2.3) * 0.25 * cruise; steer.y += Math.sin(time * 0.6 + f.id) * 0.05;
      // akule ball up and circle when hunted: a slow mill around the school's centre
      if (sp.mill && g.millT > 0) {
        tmpA.subVectors(f.pos, g.home); tmpA.y *= 0.3; const r = tmpA.length() + 1e-3, r0 = 1.2 + g.members.length * 0.012;
        tmpB.crossVectors(up, tmpA).multiplyScalar(g.swirl / r); steer.addScaledVector(tmpB, sp.burst * 0.9).addScaledVector(tmpA, (r0 - r) / r * 1.5);
      }
      // weke, toʻau and mū spread out over the bottom at night; weke probe the sand with their barbels
      if (night && sp.habitat === 'sand' && !f.panic && Math.sin(time * 0.9 + f.id * 2.1) > 0.3) steer.y -= 0.8;
      // fear
      if (f.panic > 0) steer.addScaledVector(flee, sp.burst * 1.6);
      // triggerfish dive for a crack in the reef
      if (sp.fleeDown && f.panic > 0.25) steer.y -= sp.burst * 1.4 * f.panic;

      f.vel.addScaledVector(steer, dt * (1.5 + f.panic * 3));
      const maxS = cruise + (sp.burst - cruise) * clamp(f.panic * 1.4, 0, 1);
      const minS = cruise * 0.35;
      let s = f.vel.length();
      if (s > maxS) f.vel.multiplyScalar(maxS / s); else if (s < minS) f.vel.multiplyScalar(minS / Math.max(s, 1e-4));
      const vy = 0.35 * maxS; if (f.vel.y > vy) f.vel.y = vy; if (f.vel.y < -vy) f.vel.y = -vy;
      s = f.vel.length();
      // the current carries everyone a little; fish facing into it hold their place
      f.pos.addScaledVector(f.vel, dt).addScaledVector(current, dt * 0.25);
      if (f.pos.y < gy + 0.05) f.pos.y = gy + 0.05;
      if (s > 1e-4) f.head.lerp(tmpA.copy(f.vel).multiplyScalar(1 / s), 1 - Math.exp(-dt * 6)).normalize();
      f.phase += dt * (3 + s / f.len * 2.6) * (sp.tail ?? 1);
      f.swimAmp = (0.04 + Math.min(0.1, s / f.len * 0.025)) * (sp.tail ?? 1);
      // uhu crunch at the rock: a bite you can hear
      if (sp.bite && alt < 0.5 && !f.panic && (f.biteT = (f.biteT ?? rand(2, 6)) - dt) <= 0) { f.biteT = rand(3, 9); onBite?.({ species: f.sp, position: f.pos.clone(), fish: f.id }); }
      orient(f, dt);
    }
  }

  function orient(f, dt) {
    const h = f.head, yaw = Math.atan2(-h.z, h.x), pitch = Math.asin(clamp(h.y, -0.5, 0.5));
    const turn = (yaw - (f.lastYaw ?? yaw)); f.lastYaw = yaw;
    const tw = Math.atan2(Math.sin(turn), Math.cos(turn)) / Math.max(dt, 1e-3);
    f.roll += (clamp(-tw * 0.08, -0.5, 0.5) - f.roll) * (1 - Math.exp(-dt * 4));
    f.bend = (f.bend ?? 0) + (clamp(tw * 0.06, -0.18, 0.18) - (f.bend ?? 0)) * (1 - Math.exp(-dt * 6));
    eul.set(f.S.flat ? 0 : f.roll, yaw, f.S.flat ? 0 : pitch, 'YZX'); f.quat.setFromEuler(eul);
  }

  function nearby(p, r, filter) {
    const out = [];
    forNear(p, r, f => { if (f.state !== 'free') return; if (filter?.species && f.sp !== filter.species) return; const d = f.pos.distanceTo(p); if (d <= r) out.push({ id: f.id, species: f.sp, position: f.pos.clone(), velocity: f.vel.clone(), length: f.len, distance: d }); });
    return out.sort((a, b) => a.distance - b.distance);
  }

  function setTime(k) {
    timeKey = k;
    activity = k === 'night' ? 0.55 : (k === 'dawn' || k === 'dusk') ? 1.1 : 1;
  }

  return { fish, groups, baits, addGroup, addThreat, addBait, update, nearby, setTime, get time() { return time; }, byId: id => fish.find(f => f.id === id) };
}
