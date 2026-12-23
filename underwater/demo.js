// Ka Lae swim-through demo for the underwater engine. Open demo.html.
import * as THREE from 'three';
import { createUnderwater, createUnderwaterSound } from './index.js';

const $ = id => document.getElementById(id);
window.addEventListener('error', e => { $('err').style.display = 'block'; $('err').textContent = 'Error: ' + e.message; });
window.addEventListener('unhandledrejection', e => { $('err').style.display = 'block'; $('err').textContent = 'Error: ' + (e.reason?.message || e.reason); });

const phone = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);
const renderer = new THREE.WebGLRenderer({ antialias: !phone, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 600);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

const uw = await createUnderwater({ renderer, scene, camera, fishData: window.FISH_DATA || null, quality: new URLSearchParams(location.search).get('q') || 'auto' });
window.uw = uw; window.camera = camera; window.THREE = THREE; window.renderer = renderer;
const G = uw.site.ground;

/* ---------- the tour: a loop from the surge out to the drop-off and back ---------- */
// The tour: from the surge at the cliff foot, over the ledges and sand pockets, out to the
// drop-off, and back. A school is placed at each stop so there is always something to see.
const STOPS = [
  [0, 3.5, 7, 'nenue', [4, -3, 9]], [7, 7, 13, 'kala', [10, -8.5, 16]], [2, 11, 20, 'uhu', [5, 0.6, 22]],
  [-6, 13, 26, 'weke', null], [-10, 16, 33, 'toau', [-12, -15, 37]], [-6, 21, 44, 'mu', [-3, 1, 46]],
  [-2, 22, 54, 'humu', [2, -20, 60]], [6, 24, 62, 'ulua', [8, -24, 66]], [14, 17, 48, 'omilu', [16, -15, 42]],
  [12, 10, 30, 'moi', [8, -4, 9]], [6, 5, 16, null, null]
];
const tourPts = [];
for (const [x, d, z, sp, at] of STOPS) {
  const p = new THREE.Vector3(x, Math.max(-d, G(x, z) + 2), z);
  if (sp) {
    let c = null;
    if (at) { c = new THREE.Vector3(at[0], at[1], at[2]); if (at[1] > 0) c.y = G(at[0], at[2]) + at[1]; }
    else if (sp === 'weke') { for (let i = 0; i < 400 && !c; i++) { const sx = x + (Math.random() - 0.5) * 30, sz = z + (Math.random() - 0.5) * 20; if (uw.site.sandMask(sx, sz) > 0.7) c = new THREE.Vector3(sx, G(sx, sz) + 0.8, sz); } }
    if (c) c.y = Math.max(c.y, G(c.x, c.z) + 0.6);
    p.grp = uw.spawnSchool(sp, c ? { center: c } : {});
  }
  tourPts.push(p);
  // swim under the lava arches on the way
  for (const a of uw.site.arches) if (p.distanceTo(new THREE.Vector3(a.x, p.y, a.z)) < 9 && !a.used) { a.used = true; const q = new THREE.Vector3(a.x, G(a.x, a.z) + 1.7, a.z); tourPts.push(q); }
}
const tour = new THREE.CatmullRomCurve3(tourPts, true, 'centripetal', 0.5);
const tourLen = tour.getLength();
let tourS = 0, touring = true;

/* ---------- free swim ---------- */
let yaw = 0, pitch = -0.15; const vel = new THREE.Vector3(); const move = { x: 0, y: 0, up: 0 };
camera.position.copy(tour.getPointAt(0));
const qcam = new URLSearchParams(location.search).get('cam'); // x,y,z,yawDeg,pitchDeg for testing
const qlook = new URLSearchParams(location.search).get('look'); // species id: start 5 m from its school
if (qlook) { const g = uw.schools.groups.find(g => g.sp === qlook); const c = g.members.reduce((a, f) => a.add(f.pos), new THREE.Vector3()).multiplyScalar(1 / g.members.length); camera.position.copy(c).add(new THREE.Vector3(6, 0.6, 0)); yaw = Math.PI / 2; pitch = -0.05; touring = false; }
if (qcam) { const c = qcam.split(',').map(Number); camera.position.set(c[0], c[1], c[2]); yaw = c[3] * Math.PI / 180; pitch = c[4] * Math.PI / 180; touring = false; }
uw.addThreat({ getPosition: () => camera.position, radius: 3.2, strength: 0.9 });

function setTour(on) { touring = on; $('bTour').classList.toggle('on', on); $('depth').querySelector('small').textContent = 'Ka Lae · ' + (on ? 'Tour' : 'Free swim'); if (on) { // pick up the tour where it is closest
  let best = 0, bd = 1e9; for (let i = 0; i < 200; i++) { const d = tour.getPointAt(i / 200).distanceTo(camera.position); if (d < bd) { bd = d; best = i / 200; } } tourS = best * tourLen; } }
$('bTour').onclick = () => setTour(!touring);

// joystick
const stick = $('stick'), knob = $('knob'); let sid = null, sc = null;
stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); const r = stick.getBoundingClientRect(); sc = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; stickMove(e); if (touring) setTour(false); });
stick.addEventListener('pointermove', e => { if (e.pointerId === sid) stickMove(e); });
const stickEnd = e => { if (e.pointerId !== sid) return; sid = null; move.x = move.y = 0; knob.style.transform = ''; };
stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);
function stickMove(e) { let dx = e.clientX - sc.x, dy = e.clientY - sc.y; const L = Math.hypot(dx, dy), M = 50; if (L > M) { dx *= M / L; dy *= M / L; } knob.style.transform = `translate(${dx}px,${dy}px)`; move.x = dx / M; move.y = -dy / M; }
// up/down
for (const [id, v] of [['bUp', 1], ['bDn', -1]]) { const b = $(id); b.addEventListener('pointerdown', e => { e.stopPropagation(); move.up = v; if (touring) setTour(false); }); const off = () => move.up = 0; b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); }
// look by dragging, tap to identify
const cv = renderer.domElement; const looks = new Map();
cv.addEventListener('pointerdown', e => { looks.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }); });
cv.addEventListener('pointermove', e => { const l = looks.get(e.pointerId); if (!l) return; const dx = e.clientX - l.x, dy = e.clientY - l.y; l.x = e.clientX; l.y = e.clientY;
  if (Math.hypot(e.clientX - l.x0, e.clientY - l.y0) > 8 && touring) setTour(false);
  yaw -= dx * 0.005; pitch = Math.max(-1.35, Math.min(1.35, pitch - dy * 0.005)); });
cv.addEventListener('pointerup', e => { const l = looks.get(e.pointerId); looks.delete(e.pointerId); if (l && Math.hypot(e.clientX - l.x0, e.clientY - l.y0) < 8 && performance.now() - l.t < 400) pick(e.clientX, e.clientY); });
cv.addEventListener('pointercancel', e => looks.delete(e.pointerId));
// keyboard
const keys = {}; addEventListener('keydown', e => { keys[e.code] = 1; if (touring && /Key[WASDQE]|Arrow/.test(e.code)) setTour(false); }); addEventListener('keyup', e => keys[e.code] = 0);

/* ---------- buttons ---------- */
const TIMES = ['dawn', 'day', 'dusk', 'night'], TN = { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' }; let ti = 1;
$('bTime').onclick = () => { ti = (ti + 1) % 4; const k = TIMES[ti]; uw.setTime(k); $('bTime').textContent = TN[k]; $('bTorch').style.display = k === 'night' ? '' : 'none'; uw.setTorch(k === 'night'); $('bTorch').classList.toggle('on', k === 'night'); };
const snd = createUnderwaterSound();
addEventListener('pointerdown', () => snd.start(), { once: false });
$('bSound').onclick = () => { snd.start(); const on = !snd.on; snd.setOn(on); $('bSound').classList.toggle('on', on); $('bSound').textContent = on ? 'Sound on' : 'Sound off'; };
uw.on('catch', e => { snd.thump(0.6); showCard(e.predator, `Caught a ${uw.species[e.prey].haw}`); });
// bait: a piece of ʻōpae sinks in front of you and small fish come to nibble it
let bait = null, baitN = 0;
$('bBait').onclick = () => {
  if (bait) { bait.remove(); scene.remove(bait.mesh); }
  const f = camera.getWorldDirection(new THREE.Vector3());
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.05, 4, 8), uw.patchMaterial(new THREE.MeshStandardMaterial({ color: '#e7a38f', roughness: 0.6 }), {}));
  mesh.position.copy(camera.position).addScaledVector(f, 1.6); scene.add(mesh);
  baitN = 0; bait = { mesh, t: 30, remove: uw.addBait({ getPosition: () => mesh.position, radius: 9 }) };
  $('hint2').textContent = 'Bait down. Small fish will come for it.'; $('hint2').style.display = 'block';
};
uw.on('nibble', e => { if (!bait) return; baitN++; snd.bloop(undefined, 0.05); $('hint2').textContent = `${uw.species[e.species].haw} nibbled the bait (${baitN})`; });
$('bTorch').onclick = () => { const on = !$('bTorch').classList.contains('on'); $('bTorch').classList.toggle('on', on); uw.setTorch(on); };
$('bHunt').onclick = () => { const f = camera.getWorldDirection(new THREE.Vector3()), rt = new THREE.Vector3().crossVectors(f, camera.up).normalize();
  const r = uw.startHunt(camera.position.clone().addScaledVector(f, 7), camera.position.clone().addScaledVector(f, 18).addScaledVector(rt, 10), 'ulua'); if (r) showCard(r.predator, `Hunting the ${uw.species[r.prey].haw} school`); };

/* ---------- fish card ---------- */
let cardT = 0;
function showCard(id, extra) { const s = uw.species[id]; if (!s) return; $('card').innerHTML = `<b>${s.haw}</b> · ${s.eng}<br><i>${s.sci}</i>${extra ? ` · ${extra}` : ''}<p>${s.note}</p><p style="opacity:.7">Lives ${s.depth[0]} to ${s.depth[1]} m deep</p>`; $('card').style.display = 'block'; cardT = 6; }
const v = new THREE.Vector3();
function pick(x, y) {
  let best = null, bd = 60 * 60;
  for (const f of uw.schools.fish) { if (f.state !== 'free') continue; if (f.pos.distanceTo(camera.position) > 22) continue; v.copy(f.pos).project(camera); if (v.z > 1) continue;
    const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (-v.y * 0.5 + 0.5) * innerHeight, d = (sx - x) ** 2 + (sy - y) ** 2; if (d < bd) { bd = d; best = f; } }
  if (best) showCard(best.sp); else $('card').style.display = 'none';
}

/* ---------- loop ---------- */
const fwd = new THREE.Vector3(), right = new THREE.Vector3(), look = new THREE.Vector3(); let last = performance.now(), breath = 2, exhaleAt = 0, fpsT = 0, frames = 0; const base = new THREE.Vector3(), heave = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  if (touring) {
    tourS = (tourS + dt * 1.1) % tourLen; const u = tourS / tourLen;
    const p = tour.getPointAt(u), ahead = tour.getPointAt((u + 0.012) % 1);
    camera.position.lerp(p, 1 - Math.exp(-dt * 2));
    look.subVectors(ahead, p).normalize();
    // turn toward the nearest school on the route when one is close, so the tour shows fish, not empty water
    let tgt = null, td = 16;
    for (const q of tourPts) { if (!q.grp) continue; const m = q.grp.members.find(f => f.state === 'free'); if (!m) continue; const d = m.pos.distanceTo(camera.position); if (d < td) { td = d; tgt = q.grp; } }
    if (tgt) { const c = new THREE.Vector3(); let n = 0; for (const f of tgt.members) if (f.state === 'free') { c.add(f.pos); n++; } c.multiplyScalar(1 / n).sub(camera.position).normalize(); look.lerp(c, 0.75 * (1 - td / 16) + 0.25).normalize(); }
    const ty = Math.atan2(-look.x, -look.z), tp = Math.asin(Math.max(-0.6, Math.min(0.6, look.y))) - 0.1;
    let dy = ty - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); yaw += dy * (1 - Math.exp(-dt * 1.2)); pitch += (tp - pitch) * (1 - Math.exp(-dt * 1.2));
  } else {
    const kx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + move.x, ky = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + move.y, ku = (keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0) + move.up;
    camera.getWorldDirection(fwd); right.crossVectors(fwd, camera.up).normalize();
    const acc = new THREE.Vector3().addScaledVector(fwd, ky * 3.2).addScaledVector(right, kx * 2.4); acc.y += ku * 2.4;
    vel.addScaledVector(acc, dt); vel.multiplyScalar(Math.exp(-dt * 1.6));
    camera.position.addScaledVector(vel, dt);
    const gy = G(camera.position.x, camera.position.z); if (camera.position.y < gy + 0.6) { camera.position.y = gy + 0.6; vel.y = Math.max(0, vel.y); }
    if (camera.position.y > -0.4) { camera.position.y = -0.4; vel.y = Math.min(0, vel.y); }
    const b = uw.site.bounds; camera.position.x = Math.max(b.x[0] + 15, Math.min(b.x[1] - 15, camera.position.x)); camera.position.z = Math.max(uw.site.cliffAt(camera.position.x) + 1.5, Math.min(b.z[1] - 20, camera.position.z));
  }
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  // breathing: in through the regulator, then out in a burst of bubbles
  breath -= dt;
  if (breath <= 0) { breath = 4.6; snd.breathIn(1.1); exhaleAt = 1.4; }
  if (exhaleAt > 0 && (exhaleAt -= dt) <= 0) { camera.getWorldDirection(fwd); uw.emitBubbles(camera.position.clone().addScaledVector(fwd, 0.5).add(new THREE.Vector3(0, 0.2, 0)), 22, 0.15, 0.03); snd.breathOut(1.4); }
  // bait sinks to the bottom and lies there a while
  if (bait) { const gy = G(bait.mesh.position.x, bait.mesh.position.z) + 0.03; if (bait.mesh.position.y > gy) bait.mesh.position.y = Math.max(gy, bait.mesh.position.y - dt * 0.35); bait.mesh.position.x += uw.water.uniforms.uwCurrent.value.x * dt * 0.05;
    if ((bait.t -= dt) <= 0) { bait.remove(); scene.remove(bait.mesh); bait = null; $('hint2').style.display = 'none'; } }
  // the swell lifts and drops you with the water
  base.copy(camera.position); uw.surge(base, heave); camera.position.addScaledVector(heave, 0.85);
  uw.update(dt);
  renderer.render(scene, camera);
  const dep = uw.depthAt(camera.position), wallD = Math.abs(camera.position.z - uw.site.cliffAt(camera.position.x));
  snd.update({ depth: dep, heave: heave.y / 0.9, pour: uw.pour, wall: Math.max(0, 1 - wallD / 25), night: TIMES[ti] === 'night' });
  camera.position.copy(base);
  const d = uw.depthAt(camera.position); $('depth').firstChild.nodeValue = d.toFixed(1) + ' m';
  if (cardT > 0 && (cardT -= dt) <= 0) $('card').style.display = 'none';
  frames++; fpsT += dt; if (fpsT > 1) { window.FPS = frames / fpsT; frames = 0; fpsT = 0; }
}
requestAnimationFrame(frame);
setTimeout(() => { $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 900); }, 150);
setTimeout(() => $('hint').remove(), 9000);
window.__ready = true;
