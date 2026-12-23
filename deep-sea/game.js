// Fish Hawaii Deep Sea: Kona offshore trolling. Start in a kayak, work up to a sportfisher.
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { SPECIES, GROUNDS, LURES, pickSpecies, rollSize, fishName } from './species.js';
import { DEEP_GEAR, STARTER, gearById, bySlot, loadShared, saveShared } from './catalog.js';
import { newFight, stepFight, leaderStep, LEVER, dragLb } from './fight.js';
import { makeSky, makeOcean, makeIsland, makeClouds, waveH, waveSlope, coastDist, seaDepth, SUN_DIR } from './world.js';
import { fishMesh, disposeFish, paintFish } from './fishmesh.js';
import { buildVessel, paddler } from './vessels.js';
import * as A from './audio.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, DEG = Math.PI / 180;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const dir = a => v3(Math.sin(a), 0, -Math.cos(a)); // heading a: 0 north, +x east
const rnd = Math.random;

/* ---------------- save ---------------- */
const KEY = 'fishhawaii-deepsea-v1';
const SAVE = Object.assign({ ground: 'reef', live: false, tod: 'sunset', log: {}, prized: {}, liveaku: 0, sound: true, vib: true, tilt: true }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } })());
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)) } catch (e) { } };
A.AU.on = SAVE.sound;
// One Kudoken wallet and one set of owned gear for every Fish Hawaii game (shared save 'kalae-v1').
let SH = loadShared();
const owns = id => Object.values(STARTER).includes(id) || !!(SH.own || {})[id];
const eqId = slot => { const id = (SH.eq || {})[slot]; return id && owns(id) && gearById(id) ? id : STARTER[slot] };
const setEq = (slot, id) => { SH = saveShared(s => { s.eq[slot] = id }) };
const kdu = () => SH.kdu ?? 100;
const addKdu = n => { SH = saveShared(s => { s.kdu = Math.round((s.kdu + n) * 10) / 10 }) };
const buy = it => { SH = saveShared(s => { s.kdu = Math.round((s.kdu - it.price) * 10) / 10; s.own[it.id] = 1 }) };
const boat = () => gearById(eqId('boat')), outfit = () => gearById(eqId('outfit'));
const lureKey = () => SAVE.live && SAVE.liveaku > 0 ? 'liveaku' : gearById(eqId('lure')).key;
const wire = () => eqId('leader') === 'deep.wire';
addEventListener('storage', e => { if (e.key === 'kalae-v1') { SH = loadShared(); updKDU(); A.HAP.on = vibOn() } });
// the player's vibration and phone-motion settings are shared by every Fish Hawaii game
const vibOn = () => SH.vib !== false, motionOn = () => SH.motion !== false;
A.HAP.on = vibOn();

/* ---------------- renderer and scene ---------------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, .2, 200000);
const sky = makeSky(); scene.add(sky);
const sun = new THREE.DirectionalLight(0xfff1dc, 2.4); scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x1d4a6a, .9); scene.add(hemi);
// sky reflections for boats and fish
const pm = new THREE.PMREMGenerator(renderer); const envScene = new THREE.Scene(); envScene.add(makeSky()); envScene.add(new THREE.Mesh(new THREE.PlaneGeometry(1e5, 1e5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b3d6b })));
let ENV = pm.fromScene(envScene, .02, 1, 300000).texture; scene.environment = ENV;
function regenEnv() { const old = ENV; ENV = pm.fromScene(envScene, .02, 1, 300000).texture; scene.environment = ENV; if (G.fishObj) G.fishObj.userData.mat.envMap = ENV; old.dispose() }
const ocean = makeOcean(); ocean.material.transparent = true; scene.add(ocean);
const OU = ocean.userData.U;
const island = makeIsland(); scene.add(island);
const clouds = makeClouds(); scene.add(clouds);
const UNDER_FOG = new THREE.FogExp2(0x0d5a74, .045), AIR_FOG = new THREE.Fog(0xa9c9e2, 2500, 75000); scene.fog = AIR_FOG;

function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 62 : 50; camera.updateProjectionMatrix(); lineMats.forEach(m => m.resolution.set(w, h)) }
const lineMats = [];
addEventListener('resize', () => resize());

/* ---------------- Kona sun: afternoon, or a sunset over open ocean ---------------- */
// Late-December sun sets in the west-southwest from Kona (azimuth about 245 degrees).
const SUNSET_AZ = 245, AFTERNOON = { el: 34, az: 232 };
const TOD = { el: AFTERNOON.el, az: AFTERNOON.az, envT: 0, flashed: false, flash: 0, greenFlash: Math.random() < .4 };
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
function startTod() { if (SAVE.tod === 'sunset') { TOD.el = 9; TOD.az = SUNSET_AZ } else { TOD.el = AFTERNOON.el; TOD.az = AFTERNOON.az } TOD.flashed = false; TOD.greenFlash = Math.random() < .4; applySun(); regenEnv() }
function applySun() {
  const e = TOD.el * DEG, a = TOD.az * DEG;
  SUN_DIR.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
  const dusk = 1 - sm(0, 18.7, TOD.el), below = sm(.5, -4.5, TOD.el);
  sun.color.setRGB(1, lerp(.95, .52, dusk), lerp(.86, .26, dusk));
  sun.intensity = lerp(2.4, 1.6, dusk) * (1 - below * .85);
  hemi.color.setRGB(lerp(.75, .62, dusk), lerp(.89, .55, dusk), lerp(1, .72, dusk)); hemi.groundColor.setRGB(lerp(.11, .2, dusk), lerp(.29, .12, dusk), lerp(.42, .2, dusk));
  hemi.intensity = lerp(.9, .55, dusk) * (1 - below * .5);
  renderer.toneMappingExposure = lerp(1.05, 1.18, dusk);
  AIR_FOG.color.setRGB(lerp(.66, .62, dusk), lerp(.79, .5, dusk), lerp(.89, .58, dusk));
  for (const c of clouds.children) { const k = dusk * (.5 + .5 * c.userData.toward); c.material.color.setRGB(1, lerp(1, .62, k), lerp(1, .5, k)).multiplyScalar(1 - below * .45) }
}
function stepSun(dt) {
  if (SAVE.tod !== 'sunset') return;
  TOD.envT -= dt;
  if (G.phase === 'title') { TOD.el = 5 + Math.sin(G.t * .03) * .6; applySun(); if (TOD.envT <= 0) { TOD.envT = 6; regenEnv() } return }
  if (TOD.el > -3) {
    const prev = TOD.el; TOD.el -= dt / 22; // about a degree every 22 seconds: the sun meets the sea a few minutes into the session
    // the last sliver of the (game-size) sun disc goes under at about -2.4 degrees
    if (prev > -2.35 && TOD.el <= -2.35 && !TOD.flashed) { TOD.flashed = true; if (TOD.greenFlash) { TOD.flash = 1.3; toast('Green flash!', 'The last sliver of sun flashed green. Kona sunsets do that.', 3) } }
    applySun();
    if (TOD.envT <= 0) { TOD.envT = 6; regenEnv() }
  }
  if (TOD.flash > 0) TOD.flash -= dt;
  sky.material.uniforms.uFlash.value = clamp(TOD.flash / .35, 0, 1);
}

/* ---------------- grounds on the map ---------------- */
// a point a set distance off the Kona coast, and the heading that runs along the coast
function offshore(x, z, dist) {
  let px = x, pz = z;
  for (let i = 0; i < 40; i++) { const d = coastDist(px, pz), e = 5, gx = (coastDist(px + e, pz) - d) / e, gz = (coastDist(px, pz + e) - d) / e, gl = Math.hypot(gx, gz) || 1; px += gx / gl * (dist - d); pz += gz / gl * (dist - d) }
  const gx = coastDist(px + 5, pz) - coastDist(px, pz), gz = coastDist(px, pz + 5) - coastDist(px, pz);
  return { x: px, z: pz, head: Math.atan2(-gz, -gx) }; // heading along the coast, north-ish
}
const SPOTS = {
  reef: offshore(1700, 4300, 300),
  fad: offshore(3500, 8700, 5200),
  grounds: offshore(-6900, -9800, 3200),
  ledge: offshore(0, 0, 11000)
};

/* ---------------- game state ---------------- */
const G = { phase: 'title', t: 0, pos: v3(), head: 0, visHead: 0, speed: 0, view: 0, aim: 0, aimTilt: null, crank: 0, crankAng: 0, lever: LEVER.strike, pump: 0, back: false, S: null, fishObj: null, lures: [], birds: null, wait: 0, trollT: 0, kayakers: [] };
const VIEWS = ['Deck', 'Bridge', 'Drone', 'Under'];

let vessel = null;
function placeVessel() {
  if (vessel) scene.remove(vessel);
  vessel = buildVessel(boat().key); scene.add(vessel);
  const sp = SPOTS[SAVE.ground]; G.pos.set(sp.x, 0, sp.z); G.head = G.visHead = sp.head;
  OU.uBoatSize.value.set(...vessel.userData.wakeSize);
  buildLures(); updInfo();
}
// a few paddlers over the reef, like a morning off Kailua
for (let i = 0; i < 4; i++) { const p = paddler(); p.userData.off = v3((rnd() - .5) * 260, 0, (rnd() - .5) * 260); p.userData.h = rnd() * TAU; p.userData.ph = rnd() * 10; scene.add(p); G.kayakers.push(p) }

/* ---------------- rod and line ---------------- */
const rodMat = new THREE.MeshStandardMaterial({ color: 0x1b1f24, roughness: .35, metalness: .3 });
let rodMesh = null;
const reelMesh = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .1, 16).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: .8, roughness: .3 })); scene.add(reelMesh);
function mkLine(w, col) { const m = new LineMaterial({ color: col, linewidth: w, transparent: true, opacity: .95, worldUnits: false }); lineMats.push(m); const g = new LineGeometry(); g.setPositions([0, 0, 0, 0, 0, 1]); const l = new Line2(g, m); l.frustumCulled = false; scene.add(l); return l }
const mainLine = mkLine(2.2, 0xffffff);
const trollLines = [];
const lureGeo = new THREE.CapsuleGeometry(.05, .18, 4, 8).rotateX(Math.PI / 2);
function buildLures() {
  G.lures.forEach(l => { scene.remove(l.mesh) }); trollLines.forEach(l => l.visible = false); G.lures = [];
  const U = vessel.userData, n = boat().rods;
  const spread = [[0, 26], [-1, 38], [1, 33], [-.5, 52], [.5, 18]];
  for (let i = 0; i < n; i++) {
    const [s, d] = spread[i]; const m = new THREE.Mesh(lureGeo, new THREE.MeshStandardMaterial({ color: [0xff3fa0, 0x26e0ff, 0xffd400, 0x8cff3a, 0xff7a1a][i], roughness: .3, metalness: .4 }));
    scene.add(m); m.visible = false;
    const from = U.outriggers.length && Math.abs(s) > .4 ? U.outriggers[s < 0 ? 0 : 1] : U.rodBase.clone().add(v3(s * .6, 1.6, .4));
    if (!trollLines[i]) trollLines[i] = mkLine(1.2, 0xe8f2ff);
    G.lures.push({ mesh: m, side: s * (U.beam * .5 + (U.outriggers.length ? 6 : 1.5)), dist: d, from, line: trollLines[i], pos: v3() });
  }
}

/* ---------------- UI helpers ---------------- */
let toastT = 0;
function toast(t, sub = '', s = 2.4) { const e = $('toast'); e.innerHTML = ''; e.append(t); if (sub) { const sm = document.createElement('small'); sm.textContent = sub; e.append(sm) } e.classList.add('on'); toastT = s }
let capT = 0;
const CREW = { skippy: 'Skippy', dave: 'Dave', ipo: 'Ipo', ryan: 'Ryan', rich: 'Rich' };
function say(who, text, s = 3) { if (boat().key === 'kayak' && who !== 'ipo') return; const c = $('cap'); c.querySelector('img').src = `/art/fishermen/${who}.jpg`; c.querySelector('span').textContent = `${CREW[who]}: ${text}`; c.classList.add('on'); capT = s; placeCap() }
function placeCap() { const p = document.querySelector('.panel.on'); const h = p ? p.getBoundingClientRect().height : 0; $('cap').style.bottom = (h + 22) + 'px' }
function showPanel(id) { document.querySelectorAll('#bar .panel').forEach(p => p.classList.toggle('on', p.id === id)); placeCap() }
function updKDU() { $('kdu').querySelector('b').textContent = Math.floor(kdu()).toLocaleString() }
function updInfo() { const g = GROUNDS[SAVE.ground]; $('gName').textContent = g.name; $('gSub').textContent = `${boat().name} · ${outfit().name}`; updKDU() }
const chip = (label, sub, sel, lock, on) => { const b = document.createElement('button'); b.className = 'chip' + (sel ? ' sel' : '') + (lock ? ' lock' : ''); b.textContent = label; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s) } b.onclick = on; return b };

function buildSetup() {
  const B = boat();
  const cg = $('cGround'); cg.innerHTML = '';
  for (const id in GROUNDS) {
    const g = GROUNDS[id], ok = B.grounds.includes(id), need = gearById(g.needs);
    cg.append(chip(g.name, ok ? g.sub : `Needs a ${need.name.toLowerCase()}`, SAVE.ground === id, !ok, () => { if (!ok) { toast('Too far for this boat', `${g.name} needs a ${need.name.toLowerCase()} or bigger. See the Store.`); return } SAVE.ground = id; persist(); placeVessel(); buildSetup() }));
  }
  const cl = $('cLure'); cl.innerHTML = '';
  for (const id in LURES) {
    const L = LURES[id], own = id === 'liveaku' ? SAVE.liveaku > 0 : owns('deep.' + id);
    const sub = id === 'liveaku' ? (own ? `${SAVE.liveaku} in the bait well · ${L.kn} kn` : 'Catch an aku and keep it') : own ? `${L.kn} knots` : `${gearById(id).price} KDU in the Store`;
    cl.append(chip(L.name, sub, lureKey() === id, !own, () => { if (!own) { toast(L.name, sub); return } if (id === 'liveaku') SAVE.live = true; else { SAVE.live = false; setEq('lure', 'deep.' + id) } persist(); buildSetup() }));
  }
  const co = $('cOut'); co.innerHTML = '';
  for (const o of bySlot('outfit')) { if (!owns(o.id)) continue; const ok = o.line <= B.maxLine; co.append(chip(o.name, ok ? `${o.cap} yd` : `Too heavy for the ${B.name.toLowerCase()}`, eqId('outfit') === o.id, !ok, () => { if (!ok) return toast('Too heavy', `The ${B.name.toLowerCase()} handles up to ${B.maxLine} lb line.`); setEq('outfit', o.id); buildSetup(); updInfo() })) }
  co.append(chip(wire() ? 'Wire leader' : 'Mono leader', wire() ? 'Ono-proof, tuna shy' : 'Tuna bite better · tap to swap', false, false, () => { if (!owns('deep.wire')) return toast('Wire leader', '60 KDU in the Store'); setEq('leader', wire() ? 'deep.mono' : 'deep.wire'); buildSetup() }));
}

/* ---------------- phases ---------------- */
function toSetup() {
  G.phase = 'setup'; G.S = null; G.speed = 0; disposeFish(G.fishObj); G.fishObj = null; G.lures.forEach(l => { l.mesh.visible = false; l.line.visible = false }); mainLine.visible = false;
  if (outfit().line > boat().maxLine) setEq('outfit', bySlot('outfit').filter(o => owns(o.id) && o.line <= boat().maxLine).pop().id);
  if (SAVE.live && !SAVE.liveaku) SAVE.live = false;
  SH = loadShared();
  buildSetup(); showPanel('pSetup'); updInfo(); A.setEngine(0); A.setClicker(0, 0);
}
function linesIn() {
  A.audioStart(); askMotion();
  const L = LURES[lureKey()];
  G.phase = 'troll'; G.trollT = 0; G.speed = L.kn * .514 * (boat().key === 'kayak' ? .45 : 1);
  G.wait = 7 + rnd() * 16; G.birds = null; G.birdT = 10 + rnd() * 25;
  G.lures.forEach((l, i) => { l.mesh.visible = true; l.line.visible = true; l.mesh.scale.setScalar(L.size) });
  if (L.live) { G.lures.forEach((l, i) => { l.mesh.visible = i === 0; l.line.visible = i === 0 }) }
  $('trollTxt').textContent = L.live ? 'Slow trolling a live aku' : `Trolling ${boat().key === 'kayak' ? Math.round(L.kn * .45) : L.kn} knots`;
  $('trollSub').textContent = boat().key === 'kayak' ? 'Pedal along the reef edge and listen for the reel' : 'Watch the spread and listen for the reel';
  $('bBirds').style.display = 'none'; showPanel('pTroll');
  if (boat().key !== 'kayak') say('skippy', ['Lines in. Watch da long corner.', 'Shaka. We go look for one big one.', 'Get birds out there, keep your eyes open.'][Math.floor(rnd() * 3)]);
}
function strike() {
  const L = LURES[lureKey()];
  if (L.live) SAVE.liveaku = Math.max(0, SAVE.liveaku - 1);
  const id = pickSpecies(SAVE.ground, lureKey(), wire());
  const sz = rollSize(id, L.size * (G.birds && G.birds.hot ? 1.1 : 1));
  const li = G.lures.filter(l => l.mesh.visible); const lure = li[Math.floor(rnd() * li.length)];
  G.hooked = { id, ...sz, lure };
  G.phase = 'strike'; G.strikeT = 4; G.strikeL = lure.dist;
  A.pop(); A.splash(1); A.buzz([80, 40, 80, 40, 160]); splashAt(lure.pos, 1.2);
  if (SPECIES[id].bill) { G.slash = 1.2 }
  $('strikeTxt').textContent = 'Fish on! The reel is screaming'; showPanel('pStrike');
  say('skippy', SPECIES[id].bill ? 'Hana paʻa! Get bill on da lure!' : 'Hana paʻa! Grab da rod!', 3);
  // the other lures come in
  G.lures.forEach(l => { if (l !== lure) { l.mesh.visible = false; l.line.visible = false } });
}
function grab() { if (G.phase !== 'strike') return; G.phase = 'set'; G.setT = 2.6; showPanel('pSet'); A.buzz(40) }
function setHook(q = 1) {
  if (G.phase !== 'set') return;
  const f = SPECIES[G.hooked.id];
  const miss = f.bill ? .22 : .08;
  if (rnd() < miss * (1.3 - q)) { G.phase = 'troll'; lost('Missed it', f.bill ? 'The bill slapped the lure and it came free.' : 'The hook didn’t catch.'); return }
  startFight();
}
function startFight() {
  const h = G.hooked, B = boat(), O = outfit();
  G.lever = LEVER.strike;
  G.S = newFight(h.id, h.lb, O, B, { L0: G.strikeL + 6, wire: wire(), groundDepth: GROUNDS[SAVE.ground].depth });
  // where the fish is now, around the vessel
  const lp = h.lure.pos, toF = Math.atan2(lp.x - G.pos.x, -(lp.z - G.pos.z));
  const axis = B.key === 'kayak' ? G.head : G.head + Math.PI;
  if (B.key === 'kayak') { G.head = toF + (rnd() - .5) * .5; G.S.b = (toF - G.head) / DEG }
  else G.S.b = ((toF - axis) / DEG + 540) % 360 - 180;
  G.aim = G.S.b; G.speed = 0; G.gamma0 = G.gamma ?? null; G.aimBase = G.S.b; G.aimTilt = G.gamma0 == null ? null : G.S.b;
  G.fishObj = fishMesh(h.id, h.cm / 100, ENV); scene.add(G.fishObj);
  G.phase = 'fight'; showPanel('pFight'); A.buzz([60, 40, 120]);
  $('bBack').textContent = B.tow ? 'Paddle to it' : 'Back down';
  if (G.S.done) { endFight(G.S.done); return }
  hint('lever', 'Push the drag lever up to fight', 'Strike drag holds most fish. More drag tires them faster but the line can snap.');
}
let hintsSeen = new Set(JSON.parse(localStorage.getItem(KEY + '-hints') || '[]'));
function hint(k, t, s) { if (hintsSeen.has(k)) return; hintsSeen.add(k); localStorage.setItem(KEY + '-hints', JSON.stringify([...hintsSeen])); toast(t, s, 4.5) }
function lost(t, sub) {
  A.chime(false); toast(t, sub, 3.5);
  disposeFish(G.fishObj); G.fishObj = null; G.S = null; mainLine.visible = false; A.setClicker(0, 0); A.setStrain(0);
  setTimeout(() => { if (G.phase !== 'card') toSetup() }, 1400); G.phase = 'lost';
}
function endFight(d) {
  const why = d.why || d.kind;
  if (why === 'snap') { A.snap(); A.buzz(400); say('dave', 'Ho! Broke off.', 3) } else A.buzz(200);
  if (why === 'shark') say('skippy', 'Taxman! Da manō wen take um.', 3);
  lost(d.t, d.sub);
}
function toLeader() {
  G.phase = 'leader'; G.leadT = 0; showPanel('pLeader');
  const B = boat();
  $('leadTxt').textContent = 'Leader!';
  $('leadSub').textContent = B.wireman ? 'Dave has the wire. Stay ready in case it surges.' : 'Grab the leader and bring it alongside';
  say('dave', SPECIES[G.S.id].bill ? 'I get da leader! Wrap um!' : 'Leader! Get da gaff ready!', 2.5);
}
function toBoatside() {
  G.phase = 'card'; const S = G.S, f = S.f, lb = S.lb, kg = lb * .4536, cm = SPECIES[S.id].len(lb) * 100;
  const g = GROUNDS[SAVE.ground];
  const trophy = lb >= f.trophy, prized = g.prize.id === S.id && lb >= g.prize.lb && !SAVE.prized[SAVE.ground];
  const first = !SAVE.log[S.id], best = !first && lb > SAVE.log[S.id].best;
  A.chime(true); A.setClicker(0, 0); A.setStrain(0); mainLine.visible = false;
  const c = $('card'); c.innerHTML = '';
  const fc = paintFish(f, 1024, 256); fc.id = 'fishCv'; fc.style.aspectRatio = '4/1';
  const h2 = document.createElement('h2'); h2.textContent = f.haw;
  const h3 = document.createElement('h3'); h3.textContent = f.local ? `${f.eng} · ${f.local} at the market` : f.eng;
  const sci = document.createElement('div'); sci.className = 'sci'; sci.textContent = f.sci;
  const figs = document.createElement('div'); figs.className = 'figs';
  for (const [b, s] of [[`${lb.toFixed(lb < 20 ? 1 : 0)} lb`, `${kg.toFixed(1)} kg`], [`${(cm / 2.54).toFixed(0)} in`, `${cm.toFixed(0)} cm`], [`${Math.round(S.t / 60)}:${String(Math.round(S.t % 60)).padStart(2, '0')}`, 'fight time']]) { const d = document.createElement('div'); const bb = document.createElement('b'); bb.textContent = b; const ss = document.createElement('span'); ss.textContent = s; d.append(bb, ss); figs.append(d) }
  const bd = document.createElement('div');
  const badge = t => { const e = document.createElement('span'); e.className = 'badge'; e.textContent = t; bd.append(e) };
  if (prized) badge(`Prized fish of ${g.name}`); else if (trophy) badge(`Trophy, over ${f.trophy} lb`);
  if (first) badge('New species for your log'); else if (best) badge('New personal best');
  const fact = document.createElement('p'); fact.className = 'fact'; fact.textContent = f.fact;
  const pay = Math.round(lb) + (trophy ? 25 : 0) + (prized ? 500 : 0);
  const pp = document.createElement('p'); pp.className = 'fact'; pp.textContent = `Pays ${pay} KDU: 1 per lb${trophy ? ', 25 trophy' : ''}${prized ? ', 500 prized fish' : ''}.`;
  const btns = document.createElement('div'); btns.className = 'btns';
  const done = how => {
    const r = SAVE.log[S.id] || { n: 0, best: 0, rel: 0 }; r.n++; if (lb > r.best) r.best = lb; if (how === 'rel') r.rel++; SAVE.log[S.id] = r;
    addKdu(pay + (how === 'rel' && f.bill ? 50 : 0)); if (prized) SAVE.prized[SAVE.ground] = 1;
    if (how === 'bait') SAVE.liveaku = (SAVE.liveaku || 0) + 1;
    persist(); updKDU(); $('sCard').classList.remove('on');
    if (how === 'rel') { G.release = { t: 0 } } else { disposeFish(G.fishObj); G.fishObj = null }
    G.S = null; toSetup();
  };
  const mk = (t, cls, how) => { const b = document.createElement('button'); b.className = cls; b.textContent = t; b.onclick = () => done(how); btns.append(b) };
  if (f.bill) { mk('Tag and release (+50)', 'big', 'rel'); mk('Keep', 'ghost', 'keep') }
  else { mk('Release', 'ghost', 'rel'); if (S.id === 'aku' && lb < 18) mk('Live bait', 'ghost', 'bait'); mk('Keep', 'big', 'keep') }
  c.append(fc, h2, h3, sci, bd, figs, fact, pp, btns);
  setTimeout(() => $('sCard').classList.add('on'), 700);
}

/* ---------------- controls ---------------- */
$('bGo').onclick = () => { A.audioStart(); askMotion(); $('title').classList.add('hidden'); startTod(); toSetup() };
$('bLines').onclick = linesIn;
$('bReelUp').onclick = () => { A.setEngine(0); toSetup() };
$('bBirds').onclick = () => { if (!G.birds) return; G.birds.hot = true; G.wait = Math.min(G.wait, 2 + rnd() * 4); $('bBirds').style.display = 'none'; say('skippy', 'Birds! Aku stay pile up underneath.', 2.5) };
$('bGrab').onclick = grab; $('bSetHook').onclick = () => setHook(.8);
$('bPump').onclick = () => { G.pump = 1; rodKick = .5 };
const bb = $('bBack');
['pointerdown'].forEach(e => bb.addEventListener(e, ev => { ev.preventDefault(); G.back = true; bb.classList.add('on') }));
['pointerup', 'pointercancel', 'pointerleave'].forEach(e => bb.addEventListener(e, () => { G.back = false; bb.classList.remove('on') }));
$('bCam').onclick = () => { G.view = (G.view + 1) % VIEWS.length; toast(`${VIEWS[G.view]} camera`, '', 1) };
$('bStore').onclick = () => { if (G.phase !== 'setup' && G.phase !== 'title') return toast('Finish this fish first', 'The store opens back at the setup screen.'); openStore('boat') };
$('stClose').onclick = () => { $('sStore').classList.remove('on'); if (G.phase === 'setup') toSetup() };
$('bMenu').onclick = () => { renderMenu(); $('sMenu').classList.add('on') };
$('mClose').onclick = () => $('sMenu').classList.remove('on');
const tog = (id, k, after) => { $(id).onclick = () => { SAVE[k] = !SAVE[k]; persist(); after && after(); renderMenu() } };
tog('tSound', 'sound', () => { A.AU.on = SAVE.sound });
$('tTod').onclick = () => { SAVE.tod = SAVE.tod === 'sunset' ? 'afternoon' : 'sunset'; persist(); startTod(); renderMenu() }; $('tVib').onclick = () => { SH = saveShared(s => { s.vib = s.vib === false }); A.HAP.on = vibOn(); if (vibOn()) A.buzz(60); renderMenu() };
$('tTilt').onclick = () => { SH = saveShared(s => { s.motion = s.motion === false }); renderMenu() };
function renderMenu() {
  $('tSound').textContent = SAVE.sound ? 'On' : 'Off'; $('tVib').textContent = vibOn() ? 'On' : 'Off'; $('tTilt').textContent = motionOn() ? 'On' : 'Off'; $('tTod').textContent = SAVE.tod === 'sunset' ? 'Sunset' : 'Afternoon';
  const ids = Object.keys(SPECIES), got = ids.filter(i => SAVE.log[i]);
  $('logN').textContent = `${got.length} of ${ids.length} species`;
  $('logList').innerHTML = ''; for (const i of ids) { const d = document.createElement('div'); const r = SAVE.log[i]; d.textContent = r ? `${fishName(SPECIES[i])}: ${r.n} caught, best ${r.best.toFixed(0)} lb` : `${fishName(SPECIES[i])}: not yet`; $('logList').append(d) }
}

// store: the deep sea shelf of the Fish Hawaii store, one wallet with the other games
function openStore(tab) {
  SH = loadShared();
  const tabs = $('stTabs'); tabs.innerHTML = '';
  for (const [k, l] of [['boat', 'Boats'], ['outfit', 'Rods, reels, line'], ['tackle', 'Lures and leader']]) { const b = document.createElement('button'); b.className = 'ghost' + (k === tab ? ' on' : ''); b.textContent = l; b.onclick = () => openStore(k); tabs.append(b) }
  const list = $('stList'); list.innerHTML = '';
  const items = tab === 'tackle' ? [...bySlot('lure'), ...bySlot('leader')] : bySlot(tab);
  for (const it of items) {
    const row = document.createElement('div'); row.className = 'item';
    const left = document.createElement('div'); const b = document.createElement('b'); b.textContent = it.name; const s = document.createElement('small');
    s.textContent = it.desc + (it.slot === 'boat' ? ` Line up to ${it.maxLine} lb, ${it.rods} rod${it.rods > 1 ? 's' : ''}.` : it.slot === 'outfit' ? ` ${it.line} lb line, ${it.cap} yards.` : '');
    left.append(b, s);
    const btn = document.createElement('button'); btn.className = 'ghost';
    const own = owns(it.id), using = eqId(it.slot) === it.id;
    btn.textContent = using ? 'Using' : own ? 'Use' : `${it.price.toLocaleString()} KDU`;
    btn.onclick = () => {
      if (!own) {
        if (kdu() < it.price) return toast('Not enough Kudoken', `You have ${Math.floor(kdu())} KDU. Land more fish.`);
        buy(it); A.chime(true); toast(`${it.name} is yours`, '');
      }
      if (it.slot === 'boat') { setEq('boat', it.id); if (!it.grounds.includes(SAVE.ground)) SAVE.ground = it.grounds[0]; placeVessel() }
      else if (it.slot === 'outfit' && it.line > boat().maxLine) toast('Bought', `Use it once you have a boat for ${it.line} lb line.`);
      else { setEq(it.slot, it.id); if (it.slot === 'lure') SAVE.live = false }
      persist(); updInfo(); openStore(tab);
    };
    row.append(left, btn); list.append(row);
  }
  $('sStore').classList.add('on');
}

// drag lever
const lev = $('lever'), knob = lev.querySelector('.knob');
for (const [k, v] of [['Max', 1], ['Full', LEVER.full], ['Strike', LEVER.strike], ['Free', 0]]) { const t = document.createElement('span'); t.className = 'tick'; t.textContent = k; t.style.top = `calc(14px + ${(1 - v) * 100}% - ${(1 - v) * 28}px)`; lev.append(t) }
let levDrag = false;
function levSet(e) { const r = lev.getBoundingClientRect(); G.lever = clamp(1 - (e.clientY - r.top - 14) / (r.height - 28), 0, 1); if (Math.abs(G.lever - LEVER.strike) < .03) G.lever = LEVER.strike; if (Math.abs(G.lever - LEVER.full) < .03) G.lever = LEVER.full }
lev.addEventListener('pointerdown', e => { e.preventDefault(); lev.setPointerCapture(e.pointerId); levDrag = true; levSet(e) });
lev.addEventListener('pointermove', e => { if (levDrag) levSet(e) });
['pointerup', 'pointercancel'].forEach(ev => lev.addEventListener(ev, () => levDrag = false));
function drawLever() { const r = lev.clientHeight - 28; knob.style.top = (14 + (1 - G.lever) * r) + 'px' }

// crank
const ccv = $('crank'), ccx = ccv.getContext('2d'); let cd = null; const CLOG = [];
ccv.addEventListener('pointerdown', e => { e.preventDefault(); ccv.setPointerCapture(e.pointerId); const r = ccv.getBoundingClientRect(); cd = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, a: null }; cm(e) });
function cm(e) { if (!cd) return; const dx = e.clientX - cd.cx, dy = e.clientY - cd.cy; if (dx * dx + dy * dy < 100) { cd.a = null; return } const a = Math.atan2(dy, dx); if (cd.a !== null) { let d = a - cd.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; G.crankAng += d; CLOG.push([performance.now(), d]) } cd.a = a }
ccv.addEventListener('pointermove', cm); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => ccv.addEventListener(ev, () => { cd = null }));
// one turn of the handle moves one turn's worth of line, and nothing moves once the thumb stops
function crankStep(dt) { let s = 0; for (const e of CLOG) s += e[1]; CLOG.length = 0; const inst = s / TAU / Math.max(dt, .008); G.crank = s === 0 ? (performance.now() - (G.crankLast || 0) > 70 ? 0 : G.crank) : (G.crankLast = performance.now(), lerp(G.crank, inst, .6)) }
// keyboard for desktop: arrows for drag, R to crank, P to pump, B to back down, left and right to aim
const KEYS = {};
addEventListener('keydown', e => { KEYS[e.key] = true; if (e.key === 'ArrowUp') G.lever = clamp(G.lever + .05, 0, 1); if (e.key === 'ArrowDown') G.lever = clamp(G.lever - .05, 0, 1); if (e.key === 'p' || e.key === ' ') { G.pump = 1; rodKick = .5; if (G.phase === 'set') setHook(1); if (G.phase === 'strike') grab() } if (e.key === 'c') $('bCam').click() });
addEventListener('keyup', e => { KEYS[e.key] = false });

// aim: tilt the phone, or drag sideways on the water. Pump or set the hook: pull the phone up, or swipe up.
const MOT = { last: 0 }; let rodKick = 0;
function askMotion() { try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().catch(() => { }); if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().catch(() => { }) } catch (e) { } }
addEventListener('deviceorientation', e => { if (e.gamma == null) return; G.gamma = e.gamma; if (G.gamma0 == null) return; const d = e.gamma - G.gamma0, m = Math.max(0, Math.abs(d) - 7) / 25; G.aimTilt = G.aimBase + Math.sign(d) * Math.min(1, m) * 85 });
addEventListener('devicemotion', e => { if (!motionOn()) return; const r = e.rotationRate; if (!r || r.beta == null) return; const b = Math.abs(r.beta); if (b > 140) onPull(clamp((b - 140) / 200 + .5, .5, 1)) });
function onPull(q) { const n = performance.now(); if (n - MOT.last < 450) return; MOT.last = n; rodKick = .6; if (G.phase === 'set') setHook(q); else if (G.phase === 'strike') grab(); else if (G.phase === 'fight') G.pump = q }
let sw = null;
$('c').addEventListener('pointerdown', e => { sw = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX } });
$('c').addEventListener('pointermove', e => { if (!sw) return; const dx = e.clientX - sw.lx; sw.lx = e.clientX; if (G.phase === 'fight' && (!motionOn() || G.aimTilt == null)) G.aim = clamp(G.aim + dx * .35, -120, 120) });
$('c').addEventListener('pointerup', e => { if (!sw) return; const dy = e.clientY - sw.y, dx = e.clientX - sw.x, dt = performance.now() - sw.t; sw = null; if (dy < -60 && Math.abs(dx) < Math.abs(dy) * .8 && dt < 500) onPull(clamp(-dy / 200, .5, 1)) });
let lastTap = 0; $('c').addEventListener('click', () => { const n = performance.now(); if (n - lastTap < 300) $('bCam').click(); lastTap = n; if (G.phase === 'strike') grab(); else if (G.phase === 'set') setHook(.7) });

/* ---------------- dashboard ---------------- */
const dash = $('dash'), dx = dash.getContext('2d');
function drawDash() {
  const S = G.S; if (!S) return;
  const W = dash.clientWidth, H = dash.clientHeight, pr = Math.min(devicePixelRatio, 2);
  if (dash.width !== Math.round(W * pr)) { dash.width = Math.round(W * pr); dash.height = Math.round(H * pr) }
  const c = dx; c.setTransform(pr, 0, 0, pr, 0, 0); c.clearRect(0, 0, W, H);
  c.font = '600 11px Noto Sans,system-ui'; c.textBaseline = 'middle';
  // tension against the line's rating, with the drag setting marked
  const C = S.C, tk = clamp(S.peak / C, 0, 1.05);
  c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(0, 16, W, 14);
  c.fillStyle = tk > .85 ? '#ff5a3d' : tk > .6 ? '#ffb347' : '#46d39a'; c.fillRect(0, 16, W * Math.min(tk, 1), 14);
  const dk = clamp(S.dragEff / C, 0, 1); c.fillStyle = '#fff'; c.fillRect(W * dk - 1.5, 12, 3, 22);
  c.fillStyle = '#eaf6ff'; c.textAlign = 'left'; c.fillText(`Line strain ${S.peak.toFixed(0)} lb`, 0, 6); c.textAlign = 'right'; c.fillStyle = '#a9bfd2'; c.fillText(`Breaks at ${C} lb`, W, 6);
  c.textAlign = 'left'; c.fillStyle = '#a9bfd2'; c.fillText(`Drag ${S.dragEff.toFixed(0)} lb`, 0, 42);
  // fish energy, the same meter the shore game shows
  c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(0, 52, W, 7); c.fillStyle = '#f4c44e'; c.fillRect(0, 52, W * S.E, 7);
  c.textAlign = 'right'; c.fillStyle = '#a9bfd2'; c.fillText('Fish energy', W, 42);
  // spool: line left on the reel
  const sx = W * .25, sy = 118, R = Math.min(W * .22, 35);
  const left = clamp(1 - S.L / S.cap, 0, 1);
  c.beginPath(); c.arc(sx, sy, R, 0, TAU); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
  c.beginPath(); c.arc(sx, sy, R * (.42 + .58 * left), 0, TAU); c.fillStyle = left < .2 ? '#ff5a3d' : '#c9d7e3'; c.fill();
  c.beginPath(); c.arc(sx, sy, R * .38, 0, TAU); c.fillStyle = '#c9a24a'; c.fill();
  // spinning marks when line pays out
  c.save(); c.translate(sx, sy); c.rotate(-G.spoolSpin); c.strokeStyle = 'rgba(20,30,45,.6)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); c.beginPath(); c.moveTo(R * .4, 0); c.lineTo(R * (.42 + .58 * left), 0); c.stroke() } c.restore();
  c.textAlign = 'center'; c.fillStyle = '#eaf6ff'; c.fillText(`${Math.round(S.L / .9144)} yd out`, sx, sy + R + 12);
  if (S.slip > .05) { c.fillStyle = '#ffb347'; c.fillText(`+${S.slip.toFixed(1)} m/s`, sx, sy - R - 8) } else if (S.slackT > .3) { c.fillStyle = '#ff5a3d'; c.fillText('SLACK', sx, sy - R - 8) }
  // radar: where the fish is, where the rod points
  const rx = W * .74, ry = sy, rr = Math.min(W * .24, 37);
  c.beginPath(); c.arc(rx, ry, rr, 0, TAU); c.fillStyle = 'rgba(2,30,60,.6)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke();
  // danger arcs off the sides
  c.strokeStyle = 'rgba(255,90,61,.55)'; c.lineWidth = 5;
  const dz = boat().tow ? 65 : 100;
  c.beginPath(); c.arc(rx, ry, rr - 3, -Math.PI / 2 + dz * DEG, -Math.PI / 2 + (360 - dz) * DEG); c.stroke();
  c.lineWidth = 1;
  const fr = rr * clamp(Math.log(1 + S.h / 6) / Math.log(1 + 600 / 6), .1, 1);
  const fa = -Math.PI / 2 + S.b * DEG;
  // rod aim
  const aa = -Math.PI / 2 + G.aimUse * DEG; c.strokeStyle = S.aimErr > 45 ? '#ffb347' : '#46d39a'; c.lineWidth = 3; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + Math.cos(aa) * rr * .9, ry + Math.sin(aa) * rr * .9); c.stroke(); c.lineWidth = 1;
  c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(rx + Math.cos(fa) * fr, ry + Math.sin(fa) * fr, 5, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.fillRect(rx - 3, ry - 5, 6, 10);
  c.fillStyle = '#eaf6ff'; c.fillText(`${Math.round(S.z * 3.28)} ft deep`, rx, ry + rr + 12);
  c.fillStyle = '#a9bfd2'; c.fillText(`${Math.round(S.h)} m off`, rx, ry - rr - 8);
}
function drawCrank() {
  const c = ccx, W = 276, m = W / 2; c.clearRect(0, 0, W, W);
  const g = c.createRadialGradient(m - 30, m - 30, 10, m, m, 118); g.addColorStop(0, '#5a6472'); g.addColorStop(.6, '#262c35'); g.addColorStop(1, '#0c0f14'); c.fillStyle = g; c.beginPath(); c.arc(m, m, 116, 0, TAU); c.fill();
  const sg = c.createRadialGradient(m, m, 20, m, m, 70); sg.addColorStop(0, '#d9dee6'); sg.addColorStop(1, '#8d96a3'); c.fillStyle = sg; c.beginPath(); c.arc(m, m, 68, 0, TAU); c.fill();
  c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(m, m, 22, 0, TAU); c.fill();
  c.save(); c.translate(m, m); c.rotate(G.crankAng); c.strokeStyle = '#c9a24a'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(88, 0); c.stroke();
  c.fillStyle = '#120c07'; c.beginPath(); c.ellipse(90, 0, 22, 18, 0, 0, TAU); c.fill(); c.restore();
  const S = G.S; $('crankV').textContent = !S ? '' : S.slip > .05 && G.crank > .3 ? 'It’s taking line' : G.crank > .2 ? `Winding ${(G.crank * outfit().turn * (S.spoolR || 1)).toFixed(1)} m/s` : 'Crank clockwise';
}

/* ---------------- splashes and birds ---------------- */
const splashes = [];
const sprMat = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); return t })();
function splashAt(p, k = 1) {
  A.splash(k * .8);
  for (let i = 0; i < 24 * k; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprMat, transparent: true, depthWrite: false, opacity: .9 })); s.position.set(p.x, waveH(p.x, p.z, G.t) + .2, p.z); const a = rnd() * TAU, sp = (1 + rnd() * 3) * k; s.userData = { v: v3(Math.cos(a) * sp, 3 + rnd() * 5 * k, Math.sin(a) * sp), life: 1 + rnd() * .5 }; s.scale.setScalar(.3 + rnd() * .5 * k); scene.add(s); splashes.push(s) }
  OU.uFoam.value.set(p.x, p.z, 3 + 3 * k, 1);
}
function stepSplashes(dt) {
  for (let i = splashes.length - 1; i >= 0; i--) { const s = splashes[i], u = s.userData; u.life -= dt; u.v.y -= 9.8 * dt; s.position.addScaledVector(u.v, dt); s.material.opacity = clamp(u.life, 0, .9); if (u.life <= 0 || s.position.y < -1) { scene.remove(s); s.material.dispose(); splashes.splice(i, 1) } }
  OU.uFoam.value.w = Math.max(0, OU.uFoam.value.w - dt * .5);
}
const birdGeo = new THREE.BufferGeometry().setFromPoints([v3(-.5, .15, 0), v3(0, 0, 0), v3(.5, .15, 0)]);
const birdGrp = new THREE.Group(); scene.add(birdGrp);
for (let i = 0; i < 14; i++) { const b = new THREE.Line(birdGeo, new THREE.LineBasicMaterial({ color: 0x1a1a1a })); b.scale.setScalar(1.6); b.userData.ph = rnd() * TAU; birdGrp.add(b) }
birdGrp.visible = false;

/* ---------------- camera ---------------- */
const camPos = v3(), camTgt = v3(); let camInit = false;
function camGoal(out, tgt) {
  const U = vessel.userData, t = G.t;
  const fishP = G.fishObj && G.S ? G.fishObj.position : null;
  if (G.phase === 'title') {
    const c = G.pos;
    if (SAVE.tod === 'sunset') { const sa = TOD.az * DEG, a = sa + Math.PI + Math.sin(t * .05) * .5; out.set(c.x + Math.sin(a) * 60, 22, c.z - Math.cos(a) * 60); tgt.copy(c).addScaledVector(dir(sa), 400); tgt.y = 10; return }
    const a = t * .04; out.set(c.x + Math.cos(a) * 140, 75, c.z + Math.sin(a) * 140); tgt.set(c.x + 40, 0, c.z); return
  }
  const v = VIEWS[G.view];
  if (v === 'Drone') { const a = t * .05 + 1, r = 60 + U.len * 3; out.set(G.pos.x + Math.cos(a) * r, 34 + U.len * 2.5, G.pos.z + Math.sin(a) * r); tgt.copy(G.pos); if (fishP) tgt.lerp(fishP, .3); return }
  if (v === 'Under') {
    const p = fishP || G.pos.clone().add(dir(G.head + Math.PI).multiplyScalar(12));
    const d = G.fishObj ? G.fishObj.userData.len : 4;
    out.set(p.x + 2.5 * d + 2, Math.min(-1.2, (fishP ? p.y : -3)) - .5, p.z + 2.5 * d + 2); tgt.copy(p); if (!fishP) tgt.y = -2; return
  }
  const local = v === 'Bridge' ? U.camBridge : U.camDeck;
  out.copy(vessel.localToWorld(local.clone()));
  // look toward the fish, or the spread behind the boat
  if (fishP && G.S) { tgt.copy(fishP); tgt.y = Math.max(tgt.y, -2); tgt.lerp(rodTip, .25) }
  else if (G.phase === 'troll' || G.phase === 'strike' || G.phase === 'set') { const back = U.anglerFace === 'bow' ? G.head + Math.PI : G.head + Math.PI; tgt.copy(G.pos).addScaledVector(dir(back), 30); tgt.y = 0 }
  else { tgt.copy(G.pos).addScaledVector(dir(G.head + (U.anglerFace === 'bow' ? 0 : Math.PI)), 25); tgt.y = 1 }
  if (U.anglerFace === 'bow' && G.phase !== 'fight' && G.phase !== 'leader') { // kayak: watch over your shoulder while trolling
    out.copy(vessel.localToWorld(v3(1.4, 2.2, -2.6)));
  }
}

/* ---------------- main loop ---------------- */
const rodTip = v3(), rodBaseW = v3();
let last = performance.now(), aimFilt = 0;
function frame() {
  requestAnimationFrame(frame);
  const now = performance.now(); let dt = Math.min(.05, (now - last) / 1000); last = now; G.t += dt;
  crankStep(dt); stepSun(dt);
  if (KEYS.r || KEYS.R) G.crank = 2.2;
  if (KEYS.ArrowLeft) G.aim -= 80 * dt; if (KEYS.ArrowRight) G.aim += 80 * dt;
  if (KEYS.b) G.back = true;
  const U = vessel.userData, B = boat();

  // ---- phase logic ----
  if (G.phase === 'troll') {
    G.trollT += dt; G.wait -= dt; G.birdT -= dt;
    if (G.birdT <= 0 && !G.birds && SAVE.ground !== 'ledge') { const side = rnd() < .5 ? -1 : 1; G.birds = { pos: G.pos.clone().addScaledVector(dir(G.head + side * .7), 140 + rnd() * 120), hot: false, t: 25 }; $('bBirds').style.display = ''; toast('Birds working!', 'Noio diving on bait. Fish feed under them.', 2.5) }
    if (G.wait <= 0) strike();
    A.setEngine(B.tow ? 0 : .35); A.setSea(.5);
  }
  if (G.birds) { G.birds.t -= dt; if (G.birds.t <= 0 && G.phase === 'troll') { G.birds = null; $('bBirds').style.display = 'none' } }
  if (G.phase === 'strike') {
    G.strikeT -= dt; G.strikeL += 4.5 * dt; A.setClicker(4.5, 8); A.hapticTick(now, .7, true);
    if (G.strikeT <= 0) { lost('It came unbuttoned', 'Grab the rod sooner when the reel screams.') }
  }
  if (G.phase === 'set') { G.setT -= dt; G.strikeL += 2.5 * dt; A.setClicker(2.5, 8); if (G.setT <= 0) setHook(.4) }
  if (G.phase === 'fight' && G.S) {
    const S = G.S;
    const aimIn = motionOn() && G.aimTilt != null ? clamp(G.aimTilt, -120, 120) : G.aim; G.aim = aimIn;
    aimFilt = lerp(aimFilt, aimIn, 1 - Math.exp(-dt * 8)); G.aimUse = aimFilt;
    const ev = stepFight(S, { crank: G.crank, lever: G.lever, pump: G.pump, back: G.back, aim: aimFilt }, dt);
    G.pump = 0;
    // the vessel swings and moves with the fight
    G.head += (S.turnDelta || 0) * DEG;
    const axis = B.key === 'kayak' ? G.head : G.head + Math.PI;
    G.pos.addScaledVector(dir(axis), S.Vb * dt);
    for (const e of ev) {
      if (e.kind === 'jump') { G.jumpVis = 1.3; A.buzz([60, 40, 60, 40, 140]); if (rnd() < .5) say('skippy', 'Jumpah! Bow to um!', 2) }
      if (e.kind === 'run') A.buzz([30, 30, 120]);
      if (e.kind === 'charge') toast('It’s swimming at you!', 'Crank fast to keep the line tight', 2);
      if (e.kind === 'shark') { toast('Manō!', 'A shark is on your fish. Land it fast.', 3); A.buzz([200, 80, 200]); say('skippy', 'Manō! Hurry up bring um in!', 3) }
      if (e.kind === 'leader') toLeader();
      if (e.kind === 'end') endFight(e);
    }
    if (G.S) {
      $('fightTxt').textContent = S.msg || (S.slip > .05 ? 'It’s taking line!' : S.mode === 'sound' ? 'It’s sounding. Hold on' : S.mode === 'circle' ? 'Circling below. Wind when it comes up' : 'Keep the pressure on');
      A.setClicker(S.slip, S.dragEff); A.setStrain(S.peak / S.C); A.hapticTick(now, S.haptic, S.slip > 1.5);
      A.setEngine(G.back ? .7 : B.tow ? 0 : .15);
      G.spoolSpin = (G.spoolSpin || 0) + S.slip * dt * 2 - Math.max(0, G.crank) * dt * 3;
    }
  }
  if (G.phase === 'leader' && G.S) {
    const S = G.S; G.leadT += dt;
    if (G.leadT > 1.2) {
      const r = leaderStep(S, dt);
      if (r === 'surge') { G.phase = 'fight'; showPanel('pFight'); toast('It surged!', B.wireman ? 'Dave let go of the wire. Fight it again.' : 'It tore the leader out of your hand.', 2.5); A.buzz([80, 40, 160]) }
      else if (r === 'land') toBoatside();
    }
    S.D = lerp(S.D, 3, dt); S.z = lerp(S.z, 1, dt); S.h = Math.sqrt(Math.max(0, S.D * S.D - S.z * S.z));
    A.setClicker(0, 0); A.hapticTick(now, .2, false);
  }

  // ---- vessel on the swell ----
  if (G.phase === 'troll' || G.phase === 'strike' || G.phase === 'set') G.pos.addScaledVector(dir(G.head), G.speed * dt);
  G.visHead = lerp(G.visHead, G.head, 1 - Math.exp(-dt * (B.tow ? 3 : 1.5)));
  const wy = waveH(G.pos.x, G.pos.z, G.t), [sx, sz] = waveSlope(G.pos.x, G.pos.z, G.t);
  vessel.position.set(G.pos.x, wy * .85 - (B.tow ? .05 : .2), G.pos.z);
  vessel.rotation.set(0, 0, 0); vessel.rotateY(-G.visHead);
  const fwd = dir(G.visHead), rgt = v3(Math.cos(G.visHead), 0, Math.sin(G.visHead));
  const pitch = -(sx * fwd.x + sz * fwd.z) * (B.tow ? 1 : .55), roll = (sx * rgt.x + sz * rgt.z) * (B.tow ? 1 : .55);
  vessel.rotateX(pitch + (G.phase === 'troll' && !B.tow ? -.03 : 0)); vessel.rotateZ(roll);
  vessel.updateMatrixWorld();
  OU.uBoat.value.set(G.pos.x, G.pos.z, (G.phase === 'troll' || G.phase === 'strike') ? G.speed : (G.back ? 2 : 0), G.visHead);
  // paddlers over the reef
  for (const p of G.kayakers) { p.visible = SAVE.ground === 'reef'; if (!p.visible) continue; const u = p.userData; const base = SPOTS.reef; u.h += dt * .02; const px = base.x + u.off.x + Math.sin(G.t * .02 + u.ph) * 40, pz = base.z + u.off.z + Math.cos(G.t * .015 + u.ph) * 40; p.position.set(px, waveH(px, pz, G.t) * .9 - .05, pz); p.rotation.y = -u.h; u.paddle.rotation.z = Math.sin(G.t * 2.4 + u.ph) * .5 }

  // ---- rod ----
  rodBaseW.copy(vessel.localToWorld(U.rodBase.clone()));
  const S = G.S;
  const axis = B.key === 'kayak' ? G.visHead : G.visHead + Math.PI;
  const aimA = axis + ((G.phase === 'fight' || G.phase === 'leader') ? (G.aimUse || 0) : 0) * DEG;
  const rodLen = B.chair ? 1.8 : B.tow ? 2.1 : 2;
  const up = v3(0, 1, 0);
  const rd = dir(aimA).multiplyScalar(Math.cos(.85)).add(up.clone().multiplyScalar(Math.sin(.85))).normalize();
  rodKick = Math.max(0, rodKick - dt * 2);
  if (rodKick > 0) rd.add(up.clone().multiplyScalar(rodKick * .6)).normalize();
  let tipT = rodBaseW.clone().addScaledVector(rd, rodLen);
  let fishP = null;
  if (S && G.fishObj) {
    // fish position from the fight: bearing, distance, depth
    const fa = axis + S.b * DEG;
    const fp = G.pos.clone().addScaledVector(dir(fa), S.h + U.stern);
    const sw = waveH(fp.x, fp.z, G.t);
    G.jumpVis = Math.max(0, (G.jumpVis || 0) - dt);
    if (S.inAir || G.jumpVis > 0) { const k = 1 - G.jumpVis / 1.3; fp.y = sw + Math.sin(clamp(k, 0, 1) * Math.PI) * Math.min(3, 1 + S.lb / 200); if (k > .02 && !G.jumpSplash) { G.jumpSplash = 1; splashAt(fp, 1.2) } if (k > .92 && G.jumpSplash === 1) { G.jumpSplash = 2; splashAt(fp, 1.5) } }
    else { G.jumpSplash = 0; fp.y = sw - Math.max(S.z, .4) }
    fishP = fp;
    const o = G.fishObj; const prev = o.position.clone();
    o.position.lerp(fp, 1 - Math.exp(-dt * 6));
    const mv = v3().subVectors(o.position, prev); mv.y *= .5;
    if (mv.lengthSq() > 1e-6) { const q = new THREE.Object3D(); q.position.copy(o.position); q.lookAt(o.position.clone().add(mv)); q.rotateY(-Math.PI / 2); o.quaternion.slerp(q.quaternion, 1 - Math.exp(-dt * 5)) }
    o.userData.sw.uPh.value += dt * (6 + S.E * 10 + (S.slip > 0 ? 8 : 0)); o.userData.sw.uAmp.value = .04 + .05 * S.E;
    // tint by depth so it reads as underwater from above
    const dpt = Math.max(0, sw - o.position.y), k = Math.exp(-dpt / 6);
    o.userData.mat.color.setRGB(lerp(.25, 1, k), lerp(.55, 1, k), lerp(.75, 1, k));
    // the rod bends toward the line
    const toF = v3().subVectors(fp, tipT).normalize();
    const bend = clamp(S.peak / S.C, 0, 1);
    tipT = rodBaseW.clone().addScaledVector(rd.clone().lerp(toF, bend * .45).normalize(), rodLen * (1 - .12 * bend));
  }
  rodTip.copy(tipT);
  const mid = rodBaseW.clone().addScaledVector(rd, rodLen * .5);
  const curve = new THREE.QuadraticBezierCurve3(rodBaseW, mid, rodTip);
  if (rodMesh) { rodMesh.geometry.dispose(); scene.remove(rodMesh) }
  rodMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, .013, 6), rodMat); scene.add(rodMesh);
  reelMesh.position.copy(rodBaseW).addScaledVector(rd, .25); reelMesh.lookAt(rodTip); reelMesh.visible = true;

  // ---- lures and lines while trolling ----
  const trolling = G.phase === 'troll' || G.phase === 'strike' || G.phase === 'set';
  const back = dir(G.visHead + Math.PI), side = v3(Math.cos(G.visHead), 0, Math.sin(G.visHead));
  for (const l of G.lures) {
    if (!trolling || !l.mesh.visible) { l.mesh.visible = trolling && l.mesh.visible; l.line.visible = l.mesh.visible; if (!trolling) continue }
    const hooked = G.hooked && G.hooked.lure === l && G.phase !== 'troll';
    const d = hooked ? G.strikeL : l.dist;
    l.pos.copy(G.pos).addScaledVector(back, d + U.stern).addScaledVector(side, l.side * (hooked ? .4 : 1));
    l.pos.y = waveH(l.pos.x, l.pos.z, G.t) + (Math.sin(G.t * 3 + l.dist) > .6 ? .15 : -.05);
    l.mesh.position.copy(l.pos); l.mesh.lookAt(G.pos.x, l.pos.y, G.pos.z);
    if (G.phase === 'troll' && rnd() < dt * 3) OU.uFoam.value.set(l.pos.x, l.pos.z, 1.2, Math.max(OU.uFoam.value.w, .35));
    const from = hooked ? rodTip : vessel.localToWorld(l.from.clone());
    const mid2 = from.clone().lerp(l.pos, .5); mid2.y -= hooked ? .2 : .8;
    l.line.geometry.setPositions([from.x, from.y, from.z, mid2.x, mid2.y, mid2.z, l.pos.x, l.pos.y, l.pos.z]);
    l.line.visible = true;
  }
  if (G.slash > 0) { G.slash -= dt; if (G.hooked) { const lp = G.hooked.lure.pos; if (rnd() < dt * 6) OU.uFoam.value.set(lp.x, lp.z, 2.5, 1) } }

  // ---- main line to the fish ----
  if (S && fishP) {
    const entry = fishP.clone(); entry.y = waveH(fishP.x, fishP.z, G.t);
    const hd = Math.hypot(fishP.x - rodTip.x, fishP.z - rodTip.z), tipH = rodTip.y - entry.y;
    const k = clamp(tipH / (tipH + Math.max(S.z, .1)), .05, 1);
    const ent = rodTip.clone().lerp(entry, 1); ent.x = rodTip.x + (fishP.x - rodTip.x) * k; ent.z = rodTip.z + (fishP.z - rodTip.z) * k; ent.y = waveH(ent.x, ent.z, G.t);
    if (S.inAir || G.jumpVis > 0) ent.copy(fishP);
    const pts = []; const sag = (S.slackT > .3 ? 1.8 : .25) * (1 - clamp(S.tension / (S.C * .4), 0, 1)) * Math.min(hd, 40) * .08;
    for (let i = 0; i <= 16; i++) { const t = i / 16, p = rodTip.clone().lerp(ent, t); p.y -= Math.sin(t * Math.PI) * sag; pts.push(p.x, p.y, p.z) }
    for (let i = 1; i <= 8; i++) { const p = ent.clone().lerp(fishP, i / 8); pts.push(p.x, p.y, p.z) }
    mainLine.geometry.setPositions(pts); mainLine.visible = true;
    const tk = clamp(S.peak / S.C, 0, 1); mainLine.material.color.setRGB(1, lerp(1, .25, Math.max(0, tk - .5) * 2), lerp(1, .15, tk));
    mainLine.material.linewidth = 1.6 + tk * 2.2;
  } else if (G.phase !== 'troll' && G.phase !== 'strike' && G.phase !== 'set') mainLine.visible = false;

  // ---- birds ----
  birdGrp.visible = !!G.birds;
  if (G.birds) { let i = 0; for (const b of birdGrp.children) { const a = G.t * .6 + i * .45, r = 10 + (i % 5) * 4; b.position.set(G.birds.pos.x + Math.cos(a) * r, 6 + (i % 3) * 3 + Math.sin(G.t * 2 + i) * 2, G.birds.pos.z + Math.sin(a) * r); b.rotation.y = -a; b.scale.y = 1.6 * (1 + Math.sin(G.t * 9 + b.userData.ph) * .5); i++ } if (rnd() < dt * 2) OU.uFoam.value.set(G.birds.pos.x + (rnd() - .5) * 20, G.birds.pos.z + (rnd() - .5) * 20, 2, .8) }
  // released fish swims off
  if (G.release && G.fishObj) { G.release.t += dt; G.fishObj.position.y -= dt * 1.2; G.fishObj.translateX(dt * 3); if (G.release.t > 3) { disposeFish(G.fishObj); G.fishObj = null; G.release = null } }

  stepSplashes(dt);

  // ---- camera ----
  const cg = v3(), ct = v3(); camGoal(cg, ct);
  if (!camInit) { camPos.copy(cg); camTgt.copy(ct); camInit = true }
  const ck = 1 - Math.exp(-dt * (VIEWS[G.view] === 'Under' ? 2.5 : 4));
  camPos.lerp(cg, ck); camTgt.lerp(ct, ck);
  const sea = waveH(camPos.x, camPos.z, G.t);
  if (VIEWS[G.view] !== 'Under' && camPos.y < sea + .6) camPos.y = sea + .6;
  camera.position.copy(camPos); camera.lookAt(camTgt);
  const under = camPos.y < sea - .1;
  OU.uUnder.value = under ? 1 : 0; sky.material.uniforms.uUnder.value = under ? 1 : 0; scene.fog = under ? UNDER_FOG : AIR_FOG;
  ocean.material.transparent = !under;
  OU.uTime.value = G.t; OU.uCam.value.set(Math.round(camPos.x), camPos.y, Math.round(camPos.z)); OU.uCamE.value.copy(camPos);
  if (G.fishObj && S) { const fp = G.fishObj.position, d = Math.max(0, waveH(fp.x, fp.z, G.t) - fp.y); OU.uFish.value.set(fp.x, fp.z, G.fishObj.userData.len * .9 + .5, Math.exp(-d / 9)) } else OU.uFish.value.w = 0;
  sun.position.copy(camPos).addScaledVector(SUN_DIR, 200); sun.target.position.copy(camPos);

  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on') }
  if (capT > 0) { capT -= dt; if (capT <= 0) $('cap').classList.remove('on') }
  if (G.phase === 'fight') { drawDash(); drawCrank(); drawLever() }
  renderer.render(scene, camera);
}

/* ---------------- go ---------------- */
placeVessel(); resize(); updKDU(); startTod();
G.phase = 'title';
frame();
window.__DS = { G, SAVE, SPOTS, scene, camera, TOD };
