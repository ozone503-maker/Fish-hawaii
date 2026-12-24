// Fish Hawaiʻi: Spearfishing at Ka Lae. Freediving with a pole spear or speargun on the shared underwater engine.
// Lives on its own page (/spearfishing) and only reads from /underwater/; the shore game's files are not touched.
import * as THREE from 'three';
import { createUnderwater, createUnderwaterSound, SITES } from '/underwater/index.js';
import { RULES, kgOf, lbOf, inOf, legal } from '/spearfishing/rules.js';
import { equipped, loadSave, addKdu, saveVib } from '/spearfishing/gear.js';

const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search);
window.addEventListener('error', e => { $('err').style.display = 'block'; $('err').textContent = 'Error: ' + e.message; });
window.addEventListener('unhandledrejection', e => { $('err').style.display = 'block'; $('err').textContent = 'Error: ' + (e.reason?.message || e.reason); });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rand = (a, b) => a + Math.random() * (b - a);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ---------- gear ---------- */
const override = {}; if (Q.get('gear')) for (const id of Q.get('gear').split(',')) override[id.split('.')[0]] = id;
const GEAR = equipped(loadSave(), override);
const SP = GEAR.spear.stats, FINS = GEAR.fins.stats, MASK = GEAR.mask.stats, SUIT = GEAR.suit.stats, CAM = GEAR.camera.stats;

/* ---------- spot and mode ---------- */
const SPOT_ID = SITES[Q.get('spot')] ? Q.get('spot') : 'kalae', SPOT = SITES[SPOT_ID];
// the shared locations file (every Fish Hawaii game reads it): which modes fit here and today's conditions
const LOC = await fetch('/data/locations.json').then(r => r.ok ? r.json() : null).then(j => j?.locations?.find(l => l.id === SPOT_ID) || null).catch(() => null);
const COND_FALLBACK = { kalae: { surf: [1, 3], vis: [18, 40], current: [1, 3] }, kealakekua: { surf: [0.2, 1.5], vis: [20, 35], current: [0, 0.3] }, twostep: { surf: [0.2, 1.5], vis: [25, 42], current: [0, 0.3] }, richardson: { surf: [0.2, 1.2], vis: [8, 18], current: [0, 0.2] } };
const COND = LOC?.cond || COND_FALLBACK[SPOT_ID];
const SPEAR_OK = (LOC?.modes?.dive?.spear ?? SPOT.spear) && SPOT.spear;
const SNORK = Q.get('mode') === 'snorkel' || !SPEAR_OK;
// conditions change day to day: the same for everyone on a given day at a given spot
const TODAY = (() => {
  let s = 0; for (const ch of new Date().toISOString().slice(0, 10) + SPOT_ID) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const r = () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296);
  const pick = ([a, b]) => a + (b - a) * r();
  return { surf: pick(COND.surf), vis: pick(COND.vis), current: pick(COND.current) };
})();
const VIS = TODAY.vis;   // metres you can see today
// your dive buddy is the angler you picked in the shore game
const CREW = await fetch('/data/crew.json').then(r => r.ok ? r.json() : null).then(j => { const L = Array.isArray(j) ? j : j?.crew; return L ? Object.fromEntries(L.filter(c => c.id !== 'dinny').map(c => [c.id, c.name])) : null; }).catch(() => null)
  || { ryan: 'Ryan', dave: 'Dave', skippy: 'Skippy', ipo: 'Ipo', rich: 'Rich' };
const BUDDY_ID = CREW[loadSave().angler] ? loadSave().angler : 'dave', BUDDY = CREW[BUDDY_ID];
$('gearline').textContent = SNORK ? `${GEAR.camera.name} · ${GEAR.fins.name} · ${GEAR.suit.name}` : `${GEAR.spear.name} · ${GEAR.fins.name} · ${GEAR.suit.name}`;
document.title = (SNORK ? 'Snorkeling' : 'Spearfishing') + ' · ' + SPOT.title + ' · Fish Hawaiʻi';
$('tt').textContent = SNORK ? 'Snorkeling' : 'Spearfishing'; $('ts').textContent = `${SPOT.title} · ${SPOT.area}`;
$('how').innerHTML = SNORK
  ? '<b>Breathe up</b> at the surface, then <b>Dive</b>, or shoot from the top.<br><b>Left pad</b> to swim, <b>drag</b> to look.<br><b>Tap Photo</b> to take a picture. Fill the frame, side on, close and still for the best shots. Fish doing something (hunting, biting, schooling up) score extra.<br>Every new species goes in your log.<br>Watch your <b>air</b>. Go up before the yellow line.'
  : $('how').innerHTML;
{ // spot and mode pickers: changing either reloads the page with the new spot built
  const box = $('spots');
  for (const [id, s] of Object.entries(SITES)) {
    const b = document.createElement('button'); b.className = 'spot' + (id === SPOT_ID ? ' on' : '');
    b.innerHTML = `<b>${s.title}</b><small>${s.area}${s.spear ? '' : ' · camera only'}</small>`;
    b.onclick = () => { if (id !== SPOT_ID) location.search = `?spot=${id}&mode=${SNORK && s.spear ? 'snorkel' : s.spear ? 'spear' : 'snorkel'}`; };
    box.appendChild(b);
  }
  $('blurb').textContent = SPOT.blurb + (SPOT.noTake ? ' ' + SPOT.noTake : '');
  const ct = TODAY.current < 0.5 ? 'no current' : TODAY.current < 1.2 ? 'light current' : TODAY.current < 2 ? 'current running' : 'strong current';
  $('today').innerHTML = `<img src="/art/fishermen/${BUDDY_ID}.jpg" alt=""><span><b>Today:</b> ${Math.round(TODAY.vis)} m visibility, ${(TODAY.surf * 3.28).toFixed(0)} ft surf, ${ct}.<br>${BUDDY} is your buddy on the float.</span>`;
  $('mSpear').classList.toggle('on', !SNORK); $('mSnork').classList.toggle('on', SNORK); $('mSpear').disabled = !SPEAR_OK;
  $('mSpear').onclick = () => { if (SNORK && SPEAR_OK) location.search = `?spot=${SPOT_ID}&mode=spear`; };
  $('mSnork').onclick = () => { if (!SNORK) location.search = `?spot=${SPOT_ID}&mode=snorkel`; };
}

/* ---------- scene ---------- */
const phone = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);
const renderer = new THREE.WebGLRenderer({ antialias: !phone, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(SNORK ? CAM.fov : 72, innerWidth / innerHeight, 0.04, 600);
scene.add(camera);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

const uw = await createUnderwater({ renderer, scene, camera, site: SPOT_ID, quality: Q.get('q') || 'auto', time: 'day' });
const U = uw.water.uniforms, G = uw.ground, SITE = uw.site;
// Ka Lae on a calm day: clear turquoise water you can see 30 m through
function clearWater() { const L = SPOT.look || { shallow: '#46d3ee', deep: '#0b4a8a', haze: 0.006 }; U.uwShallow.value.set(L.shallow); U.uwDeep.value.set(L.deep); U.uwHaze.value = L.haze; U.uwAbsorb.value.set(0.2, 0.032, 0.016); }
clearWater();
{ // today's conditions: murkier water on a low-visibility day, bigger swell, stronger set
  const base = COND_FALLBACK[SPOT_ID] ? (COND_FALLBACK[SPOT_ID].vis[0] + COND_FALLBACK[SPOT_ID].vis[1]) / 2 : 25;
  U.uwHaze.value *= clamp(base / VIS, 0.5, 3);
  U.uwSwell.value *= clamp(TODAY.surf / ((COND.surf[0] + COND.surf[1]) / 2), 0.4, 1.8);
  const c = uw.site?.current; if (c && c.lengthSq() > 1e-6) uw.setCurrent(c.clone().normalize().multiplyScalar(TODAY.current * 0.514));
}
window.uw = uw; window.camera = camera; window.THREE = THREE;

/* ---------- diver ---------- */
const diver = SPOT.start ? V3(...SPOT.start) : V3(3, -0.25, 9);       // where the diver is, before the swell moves them
const vel = V3(); let yaw = 0.25, pitch = -0.25;
const heave = V3(), shown = V3();     // shown = diver + swell, where the camera is drawn
if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); diver.set(c[0], c[1], c[2]); yaw = c[3] * Math.PI / 180; pitch = c[4] * Math.PI / 180; }
const move = { x: 0, y: 0, up: 0 };
const D = {
  o2: 1, atSurface: true, diveT: 0, maxDepth: 0, stillT: 0, contractT: 9, beatT: 0, blackouts: 0, dead: false,
  duck: 0, bag: [], lost: 0, started: false
};
const threat = { getPosition: () => shown, radius: 3, strength: 0.95 };
uw.addThreat(threat);

/* ---------- haptics and sound ---------- */
let vibOn = loadSave().vib !== false;   // the player's shared setting
const buzz = p => { if (vibOn && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
const snd = createUnderwaterSound();
let ac = null, sfxGain = null;
function sfxStart() {
  if (ac) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); sfxGain = ac.createGain(); sfxGain.gain.value = 0.8; sfxGain.connect(ac.destination);
}
function noise(dur, f, q, g, type = 'bandpass') {
  if (!ac || !soundOn) return; const n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  const s = ac.createBufferSource(); s.buffer = b; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const gg = ac.createGain(); gg.gain.value = g; s.connect(fl).connect(gg).connect(sfxGain); s.start();
}
function tone(f0, f1, dur, g, type = 'sine') {
  if (!ac || !soundOn) return; const o = ac.createOscillator(), gg = ac.createGain(), t = ac.currentTime; o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  gg.gain.setValueAtTime(g, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(gg).connect(sfxGain); o.start(t); o.stop(t + dur + 0.02);
}
const SFX = {
  stretch: p => tone(70 + p * 60, 60 + p * 50, 0.08, 0.05 + p * 0.05, 'triangle'),
  snap: () => { noise(0.09, 1800, 0.8, 0.9); tone(160, 60, 0.12, 0.4); },
  thunk: () => { tone(120, 45, 0.25, 0.8); noise(0.05, 600, 1, 0.5); },
  tink: () => { tone(2600, 2300, 0.18, 0.25, 'triangle'); tone(3900, 3600, 0.12, 0.12, 'triangle'); },
  thrash: () => noise(0.12, 300 + Math.random() * 300, 1.2, 0.35),
  beat: () => { tone(55, 40, 0.12, 0.6); setTimeout(() => tone(52, 38, 0.14, 0.45), 170); },
  contraction: () => tone(70, 35, 0.25, 0.7),
  splash: () => noise(0.35, 900, 0.5, 0.6, 'lowpass'),
  shutter: () => { noise(0.03, 3500, 1, 0.5); setTimeout(() => noise(0.04, 2500, 1, 0.4), 60); },
  crunch: g => { for (let i = 0; i < 3; i++) setTimeout(() => noise(0.04, 1500 + Math.random() * 1500, 2, g), i * 55); }
};
// uhu biting the rock: a crunch you hear underwater, and a little puff of coral dust
uw.on('bite', e => { const d = e.position.distanceTo(diver); if (d < 10 && !D.atSurface) { SFX.crunch(0.35 * (1 - d / 10)); uw.emitBubbles(e.position, 3, 0.1, 0.012); } });
let soundOn = true;
const startAudio = () => { snd.start(); sfxStart(); if (ac?.state === 'suspended') ac.resume(); };
addEventListener('pointerdown', startAudio);
$('bSound').onclick = () => { startAudio(); soundOn = !soundOn; snd.setOn(soundOn); $('bSound').classList.toggle('on', soundOn); };
$('bVib').classList.toggle('on', vibOn);
$('bVib').onclick = () => { vibOn = !vibOn; $('bVib').classList.toggle('on', vibOn); saveVib(vibOn); if (vibOn) buzz(30); };

/* ---------- the spear ---------- */
// Camera space: the spear runs from low right toward the aim point a few metres ahead.
const P0 = SNORK ? V3(0, 0, 0) : V3(0.12, -0.16, -0.22), AX = SNORK ? V3(0, 0, -1) : V3(-0.11, 0.135, -2.6).normalize();
const gunKind = SP.kind === 'gun', REST = SP.kind === 'pole' ? 0.5 : 0.78;
const metal = uw.patchMaterial(new THREE.MeshStandardMaterial({ color: '#c9d2d8', metalness: 0.85, roughness: 0.28 }), {});
const dark = uw.patchMaterial(new THREE.MeshStandardMaterial({ color: '#1b2226', metalness: 0.3, roughness: 0.5 }), {});
const wood = uw.patchMaterial(new THREE.MeshStandardMaterial({ color: '#6b3f22', roughness: 0.6 }), {});
const band = uw.patchMaterial(new THREE.MeshStandardMaterial({ color: '#d9b23a', roughness: 0.7 }), {});
const spear = new THREE.Group(); camera.add(spear);           // the moving shaft, tip at local origin, pointing -Z
const shaftLen = SP.kind === 'pole' ? 1.7 : 1.25, shaftR = SP.kind === 'pole' ? 0.009 : 0.0045;
{
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(shaftR, shaftR, shaftLen, 10), SP.kind === 'pole' ? dark : metal);
  sh.rotation.x = Math.PI / 2; sh.position.z = shaftLen / 2 + 0.06; spear.add(sh);
  if (SP.kind === 'pole') {   // three-prong paralyzer
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0035, 0.14, 6), metal);
      pr.rotation.x = Math.PI / 2; pr.position.set(Math.cos(a) * 0.012, Math.sin(a) * 0.012, 0.0); pr.rotation.y = -Math.cos(a) * 0.08; pr.rotation.z = Math.sin(a) * 0.08; spear.add(pr); }
    const lp = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 16), band); lp.position.z = shaftLen + 0.02; spear.add(lp);
  } else {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.07, 8), metal); tip.rotation.x = -Math.PI / 2; tip.position.z = 0.0; spear.add(tip);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.012, 0.06), metal); fl.position.set(0, 0.007, 0.06); spear.add(fl);
  }
}
const stock = new THREE.Group(); camera.add(stock);
if (SP.kind !== 'pole') {
  const len = SP.kind === 'sling' ? 0.22 : 0.75;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, len), SP.kind === 'sling' ? wood : wood); body.position.z = -len / 2 + 0.05; body.position.y = -0.03; stock.add(body);
  if (SP.kind !== 'sling') { const grip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.05), dark); grip.position.set(0, -0.1, -0.02); grip.rotation.x = 0.3; stock.add(grip); }
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, len * 0.8, 6), band); b.rotation.x = Math.PI / 2; b.position.set(s * 0.028, 0.005, -len * 0.45); stock.add(b); }
  stock.position.copy(P0).addScaledVector(AX, REST - len + 0.02); stock.quaternion.setFromUnitVectors(V3(0, 0, -1), AX);
}
spear.quaternion.setFromUnitVectors(V3(0, 0, -1), AX);
const S = { state: 'ready', charge: 0, ext: REST, reloadT: 0, holdT: 0, held: false, fish: null, shake: 0, maxExt: REST + SP.reach };
function placeSpear() {
  const back = SP.kind === 'pole' && S.state === 'ready' ? S.charge * 0.28 : 0;
  spear.position.copy(P0).addScaledVector(AX, S.ext - back);
  if (S.shake > 0) spear.position.add(V3(rand(-1, 1), rand(-1, 1), 0).multiplyScalar(S.shake * 0.012));
  stock.visible = SP.kind !== 'pole' && !SNORK; spear.visible = !SNORK;
}
const tipWorld = (out = V3()) => spear.localToWorld(out.set(0, 0, -0.07));

/* ---------- fish helpers ---------- */
const BODY = { kala: 0.22, humu: 0.22, ulua: 0.2, omilu: 0.18, uhu: 0.18, mu: 0.2, toau: 0.18, moi: 0.15, nenue: 0.18, weke: 0.13, rock: 0.2, tako: 0.25 };
const WARY = { uhu: 0.35, kala: 0.25, humu: 0.4, moi: 0.25, nenue: 0.2, mu: 0.3, weke: 0.12, toau: 0.15, ulua: 0.12, omilu: 0.15, rock: 0, tako: 0 };
const CURIOUS = { ulua: 1, omilu: 0.9, kala: 0.55, mu: 0.45, nenue: 0.3, uhu: 0.3, humu: 0.5, toau: 0.3 };
const sw = V3(), tA = V3(), tB = V3(), tC = V3();
const fishShown = (f, out) => { if (f.S.behavior === 'rest') return out.copy(f.pos); uw.surge(f.pos, out); return out.add(f.pos); };
// closest point to p on segment a-b
function segClosest(p, a, b, out) { tA.subVectors(b, a); const L2 = tA.lengthSq(); const t = L2 ? clamp(tB.subVectors(p, a).dot(tA) / L2, 0, 1) : 0; return out.copy(a).addScaledVector(tA, t); }

/* ---------- aiming: what is on the end of the spear ---------- */
const axisW = V3(), axisO = V3();
let aimed = null;
function updateAim() {
  axisO.copy(P0).applyMatrix4(camera.matrixWorld); axisW.copy(AX).transformDirection(camera.matrixWorld);
  aimed = null; let best = 1e9;
  const reach = SNORK ? 6 : S.maxExt + 0.15;
  for (const f of uw.schools.fish) {
    if (f.state !== 'free') continue;
    fishShown(f, sw); tA.subVectors(sw, axisO); const along = tA.dot(axisW); if (along < 0.2 || along > 9) continue;
    const perp = tB.copy(tA).addScaledVector(axisW, -along).length();
    if (perp > f.len * 0.45 + 0.06 + along * 0.02) continue;
    if (along < best) { best = along; aimed = { f, along, inRange: along < reach + f.len * 0.3 }; }
  }
  // reticle where the spear axis points, at the reach of the shot
  tC.copy(P0).addScaledVector(AX, SNORK ? 3 : Math.min(S.maxExt, aimed ? aimed.along : S.maxExt) + 0.1).applyMatrix4(camera.matrixWorld).project(camera);
  const rx = (tC.x * 0.5 + 0.5) * innerWidth, ry = (-tC.y * 0.5 + 0.5) * innerHeight;
  const ret = $('ret'); ret.style.left = rx + 'px'; ret.style.top = ry + 'px'; ret.classList.toggle('inr', !!aimed?.inRange);
  const tag = $('tag');
  if (aimed && !S.fish && aimed.along < 7) {
    const f = aimed.f, sp = uw.species[f.sp], inch = Math.round(inOf(f.len));
    if (SNORK) { const b = LOG.best[f.sp]; tag.textContent = `${sp.haw}${b ? ' · best ' + '★'.repeat(b.stars) : ' · new'}`; tag.className = b ? '' : 'good'; }
    else { const lg = legal(f.sp, f.len, D.bag);
    tag.textContent = `${sp.haw} · about ${inch} in${lg.ok ? '' : ' · ' + lg.why}`;
    tag.className = lg.ok ? 'good' : 'bad'; } tag.style.display = 'block'; tag.style.left = rx + 'px'; tag.style.top = ry + 'px';
  } else tag.style.display = 'none';
}

/* ---------- shooting ---------- */
let prevTip = V3();
function release() {
  if (S.state !== 'ready' || S.fish) return;
  const power = SP.kind === 'pole' ? clamp(S.charge, 0.25, 1) : 1;
  S.state = 'out'; S.v = SP.speed * (0.55 + 0.45 * power); S.target = REST + SP.reach * (SP.kind === 'pole' ? 0.45 + 0.55 * power : 1);
  S.charge = 0; tipWorld(prevTip);
  SFX.snap(); buzz(35);
  // the snap of the band: fish close by flinch. An alert fish can dodge a slow shot.
  if (aimed && aimed.along < S.target + 1) {
    const f = aimed.f, chance = clamp((WARY[f.sp] ?? 0.2) * (f.panic + 0.35) * (9 / SP.speed), 0, 0.85);
    if (Math.random() < chance) {
      tA.crossVectors(axisW, V3(0, 1, 0)).normalize().multiplyScalar(Math.random() < 0.5 ? 1 : -1);
      f.pos.addScaledVector(tA, f.len * 0.55 + 0.05); f.vel.addScaledVector(tA, f.S.burst); f.panic = 1;
    }
  }
  for (const n of uw.getNearbyFish(shown, 4)) { const f = uw.schools.byId(n.id); if (f) f.panic = Math.max(f.panic, 0.5); }
}
function hitTest(a, b) {
  for (const f of uw.schools.fish) {
    if (f.state !== 'free') continue;
    fishShown(f, sw); if (sw.distanceTo(b) > f.len + 0.6) continue;
    segClosest(sw, a, b, tC);
    tA.subVectors(tC, sw); const along = tA.dot(f.head) / f.len;  // -0.5 tail .. +0.5 nose
    const perp = tB.copy(tA).addScaledVector(f.head, -along * f.len).length() / f.len;
    if (Math.abs(along) < 0.47 && perp < (BODY[f.sp] ?? 0.17)) return { f, along, perp, at: tC.clone() };
  }
  return null;
}
function onHit(h) {
  const f = h.f, sp = f.sp, len = f.len;
  // head third behind the eye, or dead centre through the spine: a stone shot
  const stone = (h.along > 0.16 && h.along < 0.4 && Math.random() < 0.85 * SP.stone) || (h.perp < 0.03 && h.along > -0.1);
  const taken = uw.takeFish(f.id); if (!taken) return;
  const hk = uw.attachHookedFish(sp, { length: len }); if (!hk) return;
  // keep the fish where it was hit, pinned to the shaft
  scene.updateMatrixWorld(); const inv = spear.matrixWorld.clone().invert();
  const relP = fishShown(f, V3()).applyMatrix4(inv);
  const sq = new THREE.Quaternion(); spear.getWorldQuaternion(sq);
  const relQ = sq.clone().invert().multiply(f.quat);
  S.fish = { hk, sp, len, relP, relQ, stone, tail: h.along < -0.2, progress: stone ? 1 : 0, need: Math.round(3 + len * 9), tear: 0, thrashT: 0, t: 0 };
  hk.thrash = 1; S.shake = 1;
  SFX.thunk();
  if (stone) { buzz([140, 40, 90]); toast(`Stone shot! ${uw.species[sp].haw}`); }
  else { buzz([120, 30, 40, 30, 40]); $('grab').style.display = 'block'; S.state = 'fight'; }
}
function tearOff() {
  const F = S.fish; if (!F) return;
  const p = V3(); F.hk.object.getWorldPosition(p); F.hk.release(); S.fish = null;
  const g = uw.spawnSchool(F.sp, { count: 1, center: p }); const m = g.members[0]; if (m) { m.len = F.len; m.panic = 1; }
  $('grab').style.display = 'none'; S.state = 'back'; D.lost++;
  toast(`It tore off the spear`); buzz([70, 45, 70, 45, 70]);
}
function updateSpear(dt) {
  const F = S.fish;
  switch (S.state) {
    case 'ready':
      if (S.held && !F && !D.atSurface && SP.kind === 'pole') {
        const was = S.charge; S.charge = Math.min(1, S.charge + dt / 0.55);
        if (Math.floor(was * 6) !== Math.floor(S.charge * 6)) { buzz(15 + Math.round(S.charge * 20)); SFX.stretch(S.charge); }
      }
      break;
    case 'out': {
      S.ext += S.v * dt; S.v *= Math.exp(-dt * 2.2);
      placeSpear(); scene.updateMatrixWorld(); const tip = tipWorld(V3());
      const h = hitTest(prevTip, tip);
      if (h) { onHit(h); if (S.state === 'out') { S.state = 'hold'; S.holdT = 0.2; } break; }
      if (tip.y < G(tip.x, tip.z) + 0.01) { SFX.tink(); buzz([15, 25, 15]); S.state = 'hold'; S.holdT = 0.15; toast('Hit the rock'); break; }
      prevTip.copy(tip);
      if (S.ext >= S.target || S.v < 1) { S.state = 'hold'; S.holdT = SP.kind === 'pole' ? 0.12 : 0.05; }
      break; }
    case 'hold': if ((S.holdT -= dt) <= 0) S.state = 'back'; break;
    case 'back': {
      // pole slides back through your hand; a gun shaft comes back on its line while you reload
      const sp = SP.kind === 'pole' ? 2.6 : Math.max(0.8, (S.maxExt - REST) / (SP.reload * 0.6));
      S.ext = Math.max(REST, S.ext - sp * dt);
      if (S.ext <= REST + 1e-3) { if (SP.kind === 'pole' || F) S.state = F ? (F.stone || F.progress >= 1 ? 'carry' : 'fight') : 'ready'; else { S.state = 'reload'; S.reloadT = SP.reload * 0.4; } }
      break; }
    case 'reload': if ((S.reloadT -= dt) <= 0) { S.state = 'ready'; buzz(15); } break;
    case 'fight': case 'carry': S.ext = Math.max(REST, S.ext - 1.1 * dt); break;
  }
  if (F) {
    F.t += dt;
    const hk = F.hk;
    // the fish fights on the shaft: hard at first, weaker as you get hold of it
    const fightLeft = F.stone ? Math.max(0, 1 - F.t / 1.2) * 0.6 : (1 - F.progress) * (0.6 + 0.4 * Math.abs(Math.sin(F.t * 3.1)));
    hk.thrash = clamp(fightLeft, 0.05, 1);
    S.shake = Math.max(S.shake - dt * 2, hk.thrash * 0.8);
    if (!F.stone && F.progress < 1) {
      if ((F.thrashT -= dt) <= 0) { F.thrashT = rand(0.14, 0.34); buzz(Math.round(20 + 50 * hk.thrash * Math.random())); if (Math.random() < 0.5) SFX.thrash(); }
      // a weak hold, a tail shot or a big fish tears free
      const rate = (0.12 + (F.tail ? 0.55 : 0) + F.len * 0.35) * (1.25 - SP.hold) * hk.thrash;
      F.tear += rate * dt * rand(0.2, 1.8);
      $('grab').querySelector('b').style.width = Math.round(F.progress * 100) + '%';
      if (F.tear > 1) { tearOff(); return; }
    }
    // position on the shaft, with the fish twisting around it
    spear.updateMatrixWorld();
    const p = F.relP.clone(); p.x += Math.sin(F.t * 17) * 0.02 * hk.thrash; p.y += Math.cos(F.t * 13) * 0.02 * hk.thrash;
    hk.object.position.copy(p.applyMatrix4(spear.matrixWorld));
    const sq = new THREE.Quaternion(); spear.getWorldQuaternion(sq);
    const tw = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), Math.sin(F.t * 11) * 0.5 * hk.thrash);
    hk.object.quaternion.copy(sq).multiply(tw).multiply(F.relQ);
  }
  if (!F) S.shake = Math.max(0, S.shake - dt * 3);
}
function grabTap() {
  const F = S.fish; if (!F || F.stone || F.progress >= 1) return;
  F.progress = Math.min(1, F.progress + 1 / F.need); buzz(15);
  if (F.progress >= 1) { $('grab').style.display = 'none'; if (S.state === 'fight') S.state = 'carry'; toast(`Got it! Take the ${uw.species[F.sp].haw} up`); buzz([30, 30, 60]); }
}
// at the surface the fish goes on the float line
function stringFish() {
  const F = S.fish; if (!F) return;
  const lg = legal(F.sp, F.len, D.bag), kg = kgOf(F.sp, F.len);
  D.bag.push({ sp: F.sp, len: F.len, kg, legal: lg.ok, why: lg.why, stone: F.stone });
  F.hk.release(); S.fish = null; S.ext = REST; if (SP.kind === 'pole') S.state = 'ready'; else { S.state = 'reload'; S.reloadT = SP.reload; }
  const nm = uw.species[F.sp].haw, w = lbOf(kg);
  toast(lg.ok ? `${nm} on the stringer · ${Math.round(inOf(F.len))} in, ${w.toFixed(1)} lb` : `${nm}: ${lg.why}. Not legal to keep.`, 3.5);
  buzz(lg.ok ? [40, 40, 40] : [130]);
  updateBag();
}
function updateBag() {
  if (SNORK) { const n = new Set(PH.map(p => p.sp)).size; $('bag').textContent = PH.length ? `${PH.length} photo${PH.length > 1 ? 's' : ''} · ${n} species` : `${Object.keys(LOG.best).length} species in your log`; return; }
  const ok = D.bag.filter(f => f.legal), lb = ok.reduce((a, f) => a + lbOf(f.kg), 0);
  $('bag').textContent = ok.length ? `${ok.length} fish · ${lb.toFixed(1)} lb` : (D.bag.length ? 'nothing legal yet' : '0 fish');
}

/* ---------- snorkel photos ---------- */
const LOGKEY = 'fishhawaii-snorkel';
const LOG = (() => { try { return JSON.parse(localStorage.getItem(LOGKEY) || 'null') || { best: {} }; } catch (e) { return { best: {} }; } })();
const PH = [];             // this session's photos
let photoAt = -1, flashT = 0;
function snapPhoto() {
  if (photoAt >= 0) return;
  photoAt = CAM.lag; SFX.shutter(); buzz(18);
}
// score the frame like a photo editor would: a fish that fills the frame, side on, sharp, close, doing something
function judgePhoto() {
  const view = V3(), p = V3(), v = V3(); let best = null;
  const halfW = Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
  const depth = Math.max(0, -diver.y);
  for (const f of uw.schools.fish) {
    if (f.state !== 'free') continue;
    fishShown(f, p); const dist = p.distanceTo(shown); if (dist > 16 || dist < 0.25) continue;
    v.copy(p).project(camera); if (v.z > 1 || Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95) continue;
    view.subVectors(p, shown).normalize();
    const side = 1 - Math.abs(view.dot(f.head));
    const frac = f.len * (0.35 + 0.65 * side) / (2 * halfW * dist);           // share of the frame width the fish fills
    const sizeS = clamp(frac / 0.42, 0, 1) * (frac > 0.9 ? 0.7 : 1);           // cut off at the edges if it is too close
    const centre = 1 - clamp(Math.hypot(v.x, v.y * 0.8), 0, 1);
    const clear = Math.exp(-dist / (VIS * 0.35));
    const blur = clamp(vel.length() * 0.7 + f.vel.length() / (f.len * 10) * (1.2 - CAM.sharp * 0.4), 0, 1);
    const colour = CAM.strobe ? 1 : clamp(1 - Math.max(0, depth - 4) / 18, 0.4, 1);
    const g = f.grp; const action = (g.hunt ? 1 : 0) || (g.millT > 0 ? 1 : 0) || (f.panic > 0.4 ? 0.6 : 0) || (f.baitPull ? 0.7 : 0) || (f.biteT !== undefined && f.biteT > 2.6 ? 0.8 : 0);
    let s = 38 * sizeS + 14 * centre + 18 * side + 14 * clear + 10 * (1 - blur) + 6 * colour + 10 * action;
    s = clamp(s * CAM.sharp, 0, 100);
    if (!best || s > best.score) best = { f, sp: f.sp, score: Math.round(s), action };
  }
  // a school in frame counts as one picture of that species, with a bonus for many fish together
  if (best) { const n = uw.getNearbyFish(best.f.pos, 3, { species: best.sp }).length; if (n > 8) best.score = Math.min(100, best.score + 6); }
  return best;
}
function capturePhoto() {
  const src = renderer.domElement, w = 240, h = Math.round(w * src.height / src.width);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(src, 0, 0, w, h);
  const img = c.toDataURL('image/jpeg', 0.72);
  const j = judgePhoto(); flashT = 0.12; $('dark').style.background = '#fff';
  if (!j) { toast('No fish in that one'); PH.push({ sp: null, score: 0, stars: 0, img }); return; }
  const stars = j.score >= 85 ? 5 : j.score >= 70 ? 4 : j.score >= 52 ? 3 : j.score >= 32 ? 2 : 1;
  const prev = LOG.best[j.sp], isNew = !prev;
  PH.push({ sp: j.sp, score: j.score, stars, img, isNew });
  if (!prev || j.score > prev.score) { LOG.best[j.sp] = { score: j.score, stars, img, spot: SPOT_ID, date: new Date().toISOString().slice(0, 10) }; try { localStorage.setItem(LOGKEY, JSON.stringify(LOG)); } catch (e) {} }
  const nm = uw.species[j.sp].haw;
  toast(`${isNew ? 'New species! ' : ''}${nm} ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`, 2.6);
  buzz(isNew ? [30, 40, 30, 40, 60] : 25);
  updateBag();
}

/* ---------- curious fish: lie still on the bottom and they come to look ---------- */
const invited = [];
function invite() {
  const cands = uw.schools.groups.filter(g => CURIOUS[g.sp] && !invited.some(i => i.g === g) && g.members.some(m => m.state === 'free'));
  let best = null, bd = 34;
  for (const g of cands) { const m = g.members.find(m => m.state === 'free'); const d = m.pos.distanceTo(diver) / (0.4 + CURIOUS[g.sp]); if (d < bd) { bd = d; best = g; } }
  if (!best) return;
  const fwd = V3(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  const c = diver.clone().addScaledVector(fwd, 3.2); c.y = Math.max(diver.y + 0.3, G(c.x, c.z) + 1);
  const rec = { g: best, t: 14, center: c };
  if (best.patrol) { rec.patrol = best.patrol; best.hunt = null; best.cool = 30; best.patrol = [0, 1, 2].map(k => { const a = k / 3 * Math.PI * 2; return c.clone().add(V3(Math.cos(a) * 2.6, rand(-0.4, 0.6), Math.sin(a) * 2.6)); }); best.wp = 0; }
  else { rec.anchor = best.anchor.clone(); best.anchor.copy(c); }
  invited.push(rec);
}
function releaseInvites(all) {
  for (let i = invited.length - 1; i >= 0; i--) { const r = invited[i]; if (!all && r.t > 0) continue;
    if (r.patrol) r.g.patrol = r.patrol; if (r.anchor) r.g.anchor.copy(r.anchor); invited.splice(i, 1); }
}

/* ---------- controls ---------- */
const stick = $('stick'), knob = $('knob'); let sid = null, sc = null;
stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); const r = stick.getBoundingClientRect(); sc = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; stickMove(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === sid) stickMove(e); });
const stickEnd = e => { if (e.pointerId !== sid) return; sid = null; move.x = move.y = 0; knob.style.transform = ''; };
stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);
function stickMove(e) { let dx = e.clientX - sc.x, dy = e.clientY - sc.y; const L = Math.hypot(dx, dy), M = 52; if (L > M) { dx *= M / L; dy *= M / L; } knob.style.transform = `translate(${dx}px,${dy}px)`; move.x = dx / M; move.y = -dy / M; }
const upB = $('up'); upB.addEventListener('pointerdown', e => { e.stopPropagation(); move.up = 1; }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) upB.addEventListener(ev, () => move.up = 0);
$('dive').addEventListener('pointerdown', e => { e.stopPropagation(); duckDive(); });
const shootB = $('shoot');
shootB.addEventListener('pointerdown', e => { e.stopPropagation(); try { shootB.setPointerCapture(e.pointerId); } catch (er) {} pressShoot(); });
shootB.addEventListener('pointerup', () => releaseShoot()); shootB.addEventListener('pointercancel', () => { S.held = false; S.charge = 0; });
function pressShoot() { if (D.dead || !D.started) return; if (SNORK) { snapPhoto(); return; } if (S.fish && S.state === 'fight') { grabTap(); return; } S.held = true; }
function releaseShoot() { if (!S.held) return; S.held = false; if (D.atSurface || S.fish) { S.charge = 0; return; } release(); }
const cv = renderer.domElement; const looks = new Map();
cv.addEventListener('pointerdown', e => looks.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }));
cv.addEventListener('pointermove', e => { const l = looks.get(e.pointerId); if (!l) return; const dx = e.clientX - l.x, dy = e.clientY - l.y; l.x = e.clientX; l.y = e.clientY; yaw -= dx * 0.0045; pitch = clamp(pitch - dy * 0.0045, -1.45, 1.3); });
cv.addEventListener('pointerup', e => { const l = looks.get(e.pointerId); looks.delete(e.pointerId); if (l && Math.hypot(e.clientX - l.x0, e.clientY - l.y0) < 8 && performance.now() - l.t < 350) pick(e.clientX, e.clientY); });
cv.addEventListener('pointercancel', e => looks.delete(e.pointerId));
const keys = {};
addEventListener('keydown', e => { if (e.repeat) return; keys[e.code] = 1; if (e.code === 'Space') pressShoot(); if (e.code === 'KeyQ') duckDive(); });
addEventListener('keyup', e => { keys[e.code] = 0; if (e.code === 'Space') releaseShoot(); });

function duckDive() {
  if (!D.atSurface || D.dead || !D.started) return;
  D.duck = 0.9; vel.y = -1.1 * FINS.kick; pitch = Math.min(pitch, -0.9); D.atSurface = false; D.diveT = 0; D.maxDepth = 0;
  snd.breathIn(1.4); SFX.splash(); buzz(25);
}

/* ---------- fish card ---------- */
let cardT = 0;
function showCard(id) {
  const s = uw.species[id]; if (!s) return; const r = RULES[id];
  $('card').innerHTML = `<b>${s.haw}</b> · ${s.eng}<br><i>${s.sci}</i><p>${s.note}</p>${r ? `<p style="color:#ffe48a">${r.rule}</p>` : ''}`;
  $('card').style.display = 'block'; cardT = 7;
}
const pv = V3();
function pick(x, y) {
  let best = null, bd = 55 * 55;
  for (const f of uw.schools.fish) { if (f.state !== 'free') continue; if (f.pos.distanceTo(diver) > 20) continue; fishShown(f, pv).project(camera); if (pv.z > 1) continue;
    const sx = (pv.x * 0.5 + 0.5) * innerWidth, sy = (-pv.y * 0.5 + 0.5) * innerHeight, d = (sx - x) ** 2 + (sy - y) ** 2; if (d < bd) { bd = d; best = f; } }
  if (best) showCard(best.sp); else $('card').style.display = 'none';
}

/* ---------- messages ---------- */
let msgT = 0;
function toast(t, s = 2.4) { $('msg').textContent = t; $('msg').style.opacity = 1; msgT = s; }

/* ---------- breath ---------- */
const BASE_HOLD = 78;   // seconds of air at rest for a fit spearo, before gear
const useRate = () => 1 / (BASE_HOLD * SUIT.air);
function turnPoint(depth) { return 0.1 + depth / Math.max(0.6, 0.9 * FINS.kick) * useRate() * (1 + 1.2 * FINS.cost) + 0.05; }
function blackout() {
  D.dead = true; D.blackouts++; buzz([160, 80, 160]); S.held = false;
  $('dark').style.opacity = 1;
  if (S.fish) { S.fish.hk.release(); S.fish = null; D.lost++; }
  S.state = 'ready'; S.ext = REST; $('grab').style.display = 'none';
  setTimeout(() => {
    $('blkp').textContent = D.maxDepth > 6 ? `You ran out of air coming up from ${D.maxDepth.toFixed(0)} m. ${BUDDY} was watching from the float and pulled you up.` : `You stayed down too long. ${BUDDY} was watching from the float and pulled you up.`;
    $('blk').style.display = 'flex';
  }, 900);
}
$('blkok').onclick = () => {
  $('blk').style.display = 'none'; $('dark').style.opacity = 0; D.dead = false;
  diver.y = -0.25; vel.set(0, 0, 0); D.atSurface = true; D.o2 = 0.35; pitch = 0;
};

/* ---------- end of the session ---------- */
function pauSnorkel() {
  const shots = PH.filter(p => p.sp), kdu = shots.reduce((a, p) => a + p.stars, 0) + shots.filter(p => p.isNew).length * 10;
  const cells = shots.map(p => `<figure><img src="${p.img}"><figcaption>${uw.species[p.sp].haw}${p.isNew ? ' · new' : ''}<br>${'★'.repeat(p.stars)}</figcaption></figure>`).join('');
  const logN = Object.keys(LOG.best).length, all = Object.keys(uw.species).length;
  $('end').innerHTML = `<h3>Pau for today</h3>
    ${shots.length ? `<div class="grid">${cells}</div>` : '<p>No fish photos yet.</p>'}
    <p>${shots.length} photo${shots.length === 1 ? '' : 's'} · ${logN} of ${all} species in your log</p>
    <div class="big">${kdu} KDU</div><p style="opacity:.8;font-size:13px">1 KDU per star, 10 more for each species new to your log.</p>
    <div><button id="eMore">Keep swimming</button><button id="eCash" style="background:#ffd84a;color:#073a52;border:none">Cash out</button></div>`;
  $('end').style.display = 'flex';
  $('eMore').onclick = () => $('end').style.display = 'none';
  $('eCash').onclick = () => { const bal = addKdu(kdu); PH.length = 0; updateBag(); $('end').innerHTML = `<h3>${kdu} KDU added</h3><p>Balance ${bal} KDU. Wallet payouts switch on when the Kudoken wallet is linked.</p><div><button id="eAgain">Swim again</button><button onclick="location.href='/'">Back to fishing</button></div>`; $('eAgain').onclick = () => $('end').style.display = 'none'; };
}
$('bPau').onclick = () => {
  if (!D.atSurface) { toast('Come up first'); return; }
  if (SNORK) { pauSnorkel(); return; }
  const ok = D.bag.filter(f => f.legal), lb = ok.reduce((a, f) => a + lbOf(f.kg), 0), kdu = Math.round(lb);
  const rows = D.bag.map(f => `<tr class="${f.legal ? '' : 'bad'}"><td>${uw.species[f.sp].haw}${f.stone ? ' ★' : ''}</td><td class="r">${Math.round(inOf(f.len))} in</td><td class="r">${f.legal ? lbOf(f.kg).toFixed(1) + ' lb' : f.why}</td></tr>`).join('');
  $('end').innerHTML = `<h3>Pau for today</h3>
    ${D.bag.length ? `<table>${rows}</table>` : '<p>No fish on the stringer.</p>'}
    <p>${ok.length} legal fish, ${lb.toFixed(1)} lb${D.blackouts ? ` · ${D.blackouts} blackout${D.blackouts > 1 ? 's' : ''}` : ''}${D.lost ? ` · ${D.lost} lost` : ''}</p>
    <div class="big">${kdu} KDU</div><p style="opacity:.8;font-size:13px">1 KDU per legal pound, added to your in-game balance. ★ = stone shot.</p>
    <div><button id="eMore">Keep diving</button><button id="eCash" style="background:#ffd84a;color:#073a52;border:none">Cash out</button></div>`;
  $('end').style.display = 'flex';
  $('eMore').onclick = () => $('end').style.display = 'none';
  $('eCash').onclick = () => { const bal = addKdu(kdu); D.bag = []; updateBag(); $('end').innerHTML = `<h3>${kdu} KDU added</h3><p>Balance ${bal} KDU. Wallet payouts switch on when the Kudoken wallet is linked.</p><div><button id="eAgain">Dive again</button><button onclick="location.href='/'">Back to fishing</button></div>`; $('eAgain').onclick = () => $('end').style.display = 'none'; };
};

/* ---------- loop ---------- */
const fwd = V3(), right = V3(), acc = V3();
let last = performance.now(), snorkelT = 2, fpsT = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  if (D.started && !D.dead) stepDiver(dt);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  // the swell lifts and drops you with the water
  uw.surge(diver, heave); shown.copy(diver).addScaledVector(heave, 0.85);
  if (D.atSurface) shown.y = Math.min(shown.y, -0.18 + heave.y * 0.85);
  camera.position.copy(shown);
  if (trackId) aimTrack();
  camera.updateMatrixWorld();
  placeSpear();
  if (D.started) updateSpear(dt);
  uw.update(dt);
  renderer.render(scene, camera);
  if (photoAt >= 0 && (photoAt -= dt) <= 0) { photoAt = -1; capturePhoto(); }
  if (flashT > 0 && (flashT -= dt) <= 0) $('dark').style.background = '#000';
  updateAim();
  hud(dt);
  frames++; fpsT += dt; if (fpsT > 1) { window.FPS = frames / fpsT; frames = 0; fpsT = 0; }
}
function stepDiver(dt) {
  const kx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + move.x, ky = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + move.y, ku = (keys.KeyE ? 1 : 0) + move.up;
  camera.getWorldDirection(fwd); right.crossVectors(fwd, camera.up).normalize();
  const kick = clamp(Math.hypot(kx, ky) + ku, 0, 1.4);
  const T = 1.9 * FINS.kick;
  acc.set(0, 0, 0).addScaledVector(fwd, ky * T).addScaledVector(right, kx * T * 0.7); acc.y += ku * T;
  const depth = -diver.y;
  if (D.atSurface) {
    acc.y = 0; // on the surface you fin along it; look down and kick, or tap Dive, to go under
    if (ky > 0.3 && pitch < -0.55) { D.atSurface = false; D.diveT = 0; D.maxDepth = 0; vel.y = -0.6; snd.breathIn(1.2); SFX.splash(); }
  } else {
    // weighted to be neutral near 10 m: floaty above it, sinking below it
    acc.y += clamp(0.035 * (10 - depth), -0.25, 0.3);
  }
  if (D.duck > 0) { D.duck -= dt; acc.addScaledVector(fwd, 1.2); pitch += (-1.15 - pitch) * (1 - Math.exp(-dt * 6)); }
  vel.addScaledVector(acc, dt); vel.multiplyScalar(Math.exp(-dt * 1.5));
  diver.addScaledVector(vel, dt);
  // the westward set off the point carries you along
  diver.addScaledVector(U.uwCurrent.value, dt * 0.22);
  const gy = G(diver.x, diver.z); if (diver.y < gy + 0.45) { diver.y = gy + 0.45; vel.y = Math.max(0, vel.y); }
  const b = SITE.bounds; diver.x = clamp(diver.x, b.x[0] + 15, b.x[1] - 15); diver.z = clamp(diver.z, SITE.cliffAt(diver.x) + 1.2, b.z[1] - 20);
  if (!D.atSurface && diver.y > -0.3 && vel.y >= -0.05) surfaced();
  if (D.atSurface) { diver.y = -0.25; vel.y = 0; }
  const spd = vel.length();

  // air
  if (D.atSurface) {
    D.o2 = Math.min(1, D.o2 + dt / 16);
    if ((snorkelT -= dt) <= 0) { snorkelT = 3.6; snd.breathIn(1.0); setTimeout(() => snd.breathOut(1.0), 1200); }
  } else {
    D.diveT += dt; D.maxDepth = Math.max(D.maxDepth, depth);
    const work = 1 + 1.3 * kick * FINS.cost + (S.held ? 0.25 : 0) + (S.state === 'fight' ? 1.2 : 0) + (S.state === 'reload' ? 0.4 : 0) + (vel.y < -0.2 ? 0.15 * MASK.cost : 0);
    D.o2 -= dt * useRate() * work;
    // lungs squeezed at depth hold oxygen at a higher pressure; it drops away on the last metres up
    if (D.o2 * (1 + depth / 10) < 0.1) { blackout(); return; }
    if (D.o2 < 0.5) { D.contractT -= dt; if (D.contractT <= 0) { D.contractT = 1.2 + 7 * (D.o2 - 0.1) / 0.4; SFX.contraction(); buzz(70); pitch += 0.02; } }
    const need = turnPoint(depth);
    if (D.o2 < need + 0.08) { D.beatT -= dt; if (D.beatT <= 0) { D.beatT = 0.85; SFX.beat(); buzz([30, 120, 45]); } }
    if (D.o2 < need && !D.warned) { D.warned = true; toast('Go up now!', 2); }
  }
  // how much the fish notice you: fast moves scare them, lying still lets them close
  threat.radius = (D.atSurface ? 2.2 : 1.1 + spd * 5.5 + kick * 1.2) * SUIT.stealth;
  const still = !D.atSurface && spd < 0.18 && kick < 0.1 && diver.y < gy + 1.6 && depth > 3;
  D.stillT = still ? D.stillT + dt : 0;
  if (still && D.stillT > 3 && Math.floor((D.stillT - dt) / 2.5) !== Math.floor(D.stillT / 2.5) && invited.length < 2) invite();
  for (const r of invited) {
    r.t -= dt * (still ? 0.3 : 3);
    // they swim over with purpose, then slow down and circle for a look
    for (const m of r.g.members) { if (m.state !== 'free') continue; tA.subVectors(r.center, m.pos); const L = tA.length();
      if (L > 5) { tA.multiplyScalar(1 / L); m.vel.lerp(tB.copy(tA).multiplyScalar(m.S.speed), 1 - Math.exp(-dt * 2)); m.pos.addScaledVector(tA, m.S.speed * 1.4 * dt); } }
  }
  releaseInvites(false);
  snd.update({ depth, heave: heave.y / 0.9, pour: uw.pour, wall: clamp(1 - Math.abs(diver.z - SITE.cliffAt(diver.x)) / 25, 0, 1) });
}
function surfaced() {
  D.atSurface = true; D.warned = false; releaseInvites(true); snd.breathOut(1.2); SFX.splash();
  if (D.diveT > 2) toast(`${D.diveT.toFixed(0)} s down, ${D.maxDepth.toFixed(1)} m`, 2);
  if (S.fish) { if (S.fish.progress >= 1 || S.fish.stone) setTimeout(stringFish, 500); else tearOff(); }
}
function hud(dt) {
  const d = Math.max(0, -diver.y);
  $('depth').firstChild.nodeValue = (D.atSurface ? 0 : d).toFixed(1) + ' m';
  $('depth').querySelector('small').textContent = D.atSurface ? (D.o2 < 0.95 ? 'Breathe up' : 'Ready to dive') : `${Math.floor(D.diveT / 60)}:${String(Math.floor(D.diveT % 60)).padStart(2, '0')} down`;
  const af = $('airfill'); af.style.width = Math.round(clamp(D.o2, 0, 1) * 100) + '%';
  const need = D.atSurface ? 0.1 : turnPoint(d);
  $('turn').style.left = Math.round(clamp(need, 0, 1) * 100) + '%';
  af.style.background = D.o2 < need ? '#ff6a4a' : D.o2 < need + 0.12 ? '#ffd84a' : '#7ef0ff';
  $('dark').style.opacity = flashT > 0 ? 0.85 : D.dead ? 1 : D.atSurface ? 0 : clamp((need + 0.1 - D.o2) * 2.2, 0, 0.6);
  $('dive').style.display = D.atSurface && D.started ? 'block' : 'none';
  $('up').style.display = D.atSurface ? 'none' : 'block';
  $('bPau').style.display = D.atSurface ? '' : 'none';
  const L = $('shootL'), ring = shootB.querySelector('.ring');
  let p = 0;
  if (SNORK) { L.innerHTML = photoAt >= 0 ? '…' : 'Photo'; }
  else if (S.fish && S.state === 'fight') { L.innerHTML = 'GRAB!'; p = S.fish.progress; }
  else if (S.fish) { L.innerHTML = 'Take it<br>up'; p = 1; }
  else if (D.atSurface) L.innerHTML = 'Dive<br>first';
  else if (S.state === 'reload') { L.innerHTML = 'Loading'; p = 1 - S.reloadT / SP.reload; }
  else if (S.state === 'out' || S.state === 'hold' || S.state === 'back') L.innerHTML = gunKind ? 'Line in' : '…';
  else if (SP.kind === 'pole') { L.innerHTML = S.held ? 'Let go<br>to shoot' : 'Hold<br>to load'; p = S.charge; }
  else L.innerHTML = 'Shoot';
  ring.style.setProperty('--p', Math.round(p * 100) + '%');
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').style.opacity = 0;
  if (cardT > 0 && (cardT -= dt) <= 0) $('card').style.display = 'none';
}
requestAnimationFrame(frame);

/* ---------- start ---------- */
const go = $('go'); go.disabled = false; go.textContent = 'Dive in';
function begin() { updateBag(); if (Q.get('cam') && diver.y < -0.5) D.atSurface = false; $('title').style.display = 'none'; $('back').style.display = 'none'; D.started = true; startAudio(); toast('Breathe up, then dive', 2.5); }
go.onclick = begin;
if (Q.get('auto')) begin();
// testing: put the diver a few metres from a fish of one species, aimed down the spear
function lookAt(sp, dist = 1.6) {
  const f = uw.schools.fish.find(f => f.state === 'free' && f.sp === sp); if (!f) return 'none';
  const side = V3(-f.head.z, 0, f.head.x).normalize();
  diver.copy(f.pos).addScaledVector(side, dist); diver.y = Math.max(diver.y, G(diver.x, diver.z) + 0.6); D.atSurface = false;
  camera.position.copy(diver); const to = f.pos.clone().sub(diver).normalize();
  // the spear axis points slightly up and left of the view, so aim the camera to put the axis on the fish
  const ax = AX.clone(); const yawOff = Math.atan2(-ax.x, -ax.z), pitOff = Math.asin(ax.y);
  yaw = Math.atan2(-to.x, -to.z) - yawOff; pitch = Math.asin(to.y) - pitOff; vel.set(0, 0, 0);
  return { sp, len: f.len, id: f.id };
}
// testing: keep the spear axis on one fish
let trackId = 0;
function aimTrack() {
  const f = uw.schools.byId(trackId); if (!f || f.state !== 'free') { trackId = 0; return; }
  const tgt = fishShown(f, V3());
  for (let i = 0; i < 3; i++) {
    camera.rotation.set(pitch, yaw, 0, 'YXZ'); camera.updateMatrixWorld();
    const o = P0.clone().applyMatrix4(camera.matrixWorld), ax = AX.clone().transformDirection(camera.matrixWorld);
    const to = tgt.clone().sub(o).normalize();
    yaw += Math.atan2(-to.x, -to.z) - Math.atan2(-ax.x, -ax.z); pitch += Math.asin(to.y) - Math.asin(ax.y);
  }
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
}
window.G = { D, S, diver, lookAt, camera, invited, judgePhoto, track: id => trackId = id, get aimed() { return aimed; }, invite, release: () => { S.held = true; S.charge = 1; releaseShoot(); }, grabTap, setLook: (y, p) => { yaw = y; pitch = p; } };
window.__ready = true;
