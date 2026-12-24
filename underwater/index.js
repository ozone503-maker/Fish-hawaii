// Underwater engine for the Hawaiʻi games (Fish Hawaii, spearfishing, snorkeling).
// See README.md in this folder for the hooks.
import * as THREE from 'three';
import { createWaterLook, TIMES } from './water.js';
import { createSchools } from './schools.js';
import { makeSpeciesMesh, makeSingleFish, loadFishTexture } from './fishmodel.js';
import { SPECIES, KALAE_POPULATION } from './species.js';
import { createKaLae } from './kalae.js';
import { createUnderwaterSound } from './sound.js';
import { SITES } from './sites.js';

export { SPECIES, TIMES, SITES, createKaLae, createUnderwaterSound };

export async function createUnderwater({
  renderer, scene, camera,
  site = 'kalae',            // a key of SITES ('kalae', 'kealakekua', 'twostep', 'richardson'); null to use your own ground
  ground = null,             // (x, z) => seabed y, needed when site is null
  surfaceY = 0,
  fishBase = new URL('./fish/', import.meta.url).href, // folder with shapes.json and the photos
  fishData = null,           // or { id: { img: url or data URI, tb, prof, w } } already loaded
  quality = 'auto',          // 'high', 'low' or 'auto' (low on phones)
  time = 'day',
  surface = true,            // draw the surface from below
  populate = true,           // spawn the default fish for the site
  autoResolution = true      // lower the pixel ratio if frames run slow
} = {}) {
  if (quality === 'auto') quality = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || (window.devicePixelRatio || 1) > 2 ? 'low' : 'high';
  const low = quality === 'low';

  const S = site && SITES[site] ? createKaLae({ quality, cfg: site === 'kalae' ? null : SITES[site] }) : null;
  const groundFn = ground || S?.ground || (() => surfaceY - 30);
  const water = createWaterLook({ surfaceY, time, quality, cliffZ: S ? -0.5 : -1e5, swell: S ? S.swell : 0.4, snow: low ? 550 : 1000, rays: low ? 10 : 16, bubbles: low ? 360 : 600 });
  if (S) water.uniforms.uwCurrent.value.copy(S.current);
  water.surface.visible = surface;
  scene.add(water.group);
  if (S) { S.build(water); scene.add(S.group); }
  water.setPixelRatio(renderer.getPixelRatio());

  // lights: sun from above plus the blue glow of the water all around
  const sun = new THREE.DirectionalLight(0xffffff, 2.0), hemi = new THREE.HemisphereLight(0x9fd8ff, 0x0a1f2c, 0.7);
  const torch = new THREE.SpotLight(0xfff2dc, 0, 28, 0.55, 0.7, 1.6); torch.visible = false;
  const lights = new THREE.Group(); lights.add(sun, sun.target, hemi, torch, torch.target); scene.add(lights);

  // fish art
  const shapes = fishData || await (await fetch(fishBase + 'shapes.json')).json();
  const tex = {};
  await Promise.all(Object.entries(shapes).map(async ([id, d]) => { tex[id] = await loadFishTexture(d.img.startsWith('data:') || /^https?:|^blob:/.test(d.img) ? d.img : fishBase + d.img, renderer); }));
  const missing = Object.keys(shapes).filter(k => !tex[k]);

  const events = { catch: [], nibble: [], bite: [] };
  const schools = createSchools({ ground: groundFn, surfaceY, current: water.uniforms.uwCurrent.value, habitat: S?.habitat,
    onCatch: e => { water.emitBubbles(e.position, 18, 0.4, 0.025); for (const f of events.catch) f(e); },
    onNibble: e => { for (const f of events.nibble) f(e); },
    onBite: e => { for (const f of events.bite) f(e); } });
  const meshes = {};
  function speciesMesh(id) {
    if (meshes[id]) return meshes[id];
    if (!tex[id]) return null;
    const m = makeSpeciesMesh(id, shapes[id], tex[id], 160, water, { flat: !!SPECIES[id]?.flat, quality });
    const white = new THREE.Color(1, 1, 1); for (let i = 0; i < m.max; i++) m.setColorAt(i, white);
    scene.add(m.group); meshes[id] = m; return m;
  }

  function spawnSchool(id, opts = {}) { speciesMesh(id); return schools.addGroup(id, opts); }
  if (populate && S) {
    for (const { sp, schools: n } of (S.population || KALAE_POPULATION)) for (let i = 0; i < (low ? Math.max(1, Math.round(n * 0.75)) : n); i++) {
      const g = spawnSchool(sp);
      if (low && SPECIES[sp].behavior === 'school') { while (g.members.length > SPECIES[sp].group[1] * 0.7) { const f = g.members.pop(); f.state = 'gone'; } }
    }
    for (let i = schools.fish.length - 1; i >= 0; i--) if (schools.fish[i].state === 'gone') schools.fish.splice(i, 1);
  }

  // hooked fish and other fish the game drives itself
  const singles = new Set();
  function attachHookedFish(id, { length, position } = {}) {
    if (!tex[id]) return null;
    const sp = SPECIES[id]; const len = length ?? (sp ? (sp.len[0] + sp.len[1]) / 2 : 0.5);
    const obj = makeSingleFish(shapes[id], tex[id], water, len, !!sp?.flat);
    if (position) obj.position.copy(position);
    scene.add(obj);
    const h = { object: obj, species: id, length: len, phase: 0, thrash: 1, remove: null };
    h.remove = schools.addThreat({ getPosition: () => obj.position, radius: 3 + len * 4, strength: 1.2 });
    h.release = () => { h.remove(); scene.remove(obj); obj.traverse(c => { if (c.isMesh) { c.geometry.dispose(); c.material.dispose(); } }); singles.delete(h); };
    singles.add(h); return h;
  }
  // take one fish out of its school, e.g. when it bites; returns its species, length and position
  function takeFish(fishId) {
    const f = schools.byId(fishId); if (!f || f.state !== 'free') return null;
    f.state = 'gone'; return { species: f.sp, length: f.len, position: f.pos.clone(), velocity: f.vel.clone() };
  }

  const m4 = new THREE.Matrix4(), sc = new THREE.Vector3(), tmp = new THREE.Vector3(), sw = new THREE.Vector3();
  let ventT = 0, perfT = 0, perfN = 0, perfSum = 0;
  // keep the frame rate up on slower phones by trimming the render resolution
  function adapt(dt) {
    if (!autoResolution || dt <= 0) return;
    perfSum += dt; perfN++; perfT += dt;
    if (perfT < 2) return;
    const avg = perfSum / perfN; perfT = perfSum = perfN = 0;
    const pr = renderer.getPixelRatio();
    if (avg > 1 / 27 && pr > 0.75) { renderer.setPixelRatio(Math.max(0.75, pr - 0.25)); water.setPixelRatio(renderer.getPixelRatio()); }
  }
  function update(dt) {
    adapt(dt);
    dt = Math.max(0, Math.min(dt, 0.05));
    water.update(dt, camera, S?.cliffAt);
    S?.animate(dt, camera.getWorldPosition(tmp));
    schools.update(dt);
    // write instances
    const counts = {};
    for (const f of schools.fish) {
      if (f.state !== 'free') continue; const m = meshes[f.sp]; if (!m) continue;
      const i = counts[f.sp] = (counts[f.sp] ?? -1) + 1; if (i >= m.max) continue;
      // the swell carries every swimming fish with the water; fish on the bottom hold on
      if (f.S.behavior !== 'rest') { water.surge(f.pos, sw); sw.add(f.pos); } else sw.copy(f.pos);
      sc.setScalar(f.len); m4.compose(sw, f.quat, sc); m.setMatrixAt(i, m4);
      m.swim.array[i * 3] = f.phase; m.swim.array[i * 3 + 1] = f.swimAmp ?? 0.05; m.swim.array[i * 3 + 2] = f.bend ?? 0;
      if (!f._tinted || f._tintSlot !== i) { m.setColorAt(i, f.tint); f._tinted = true; f._tintSlot = i; }
    }
    for (const id in meshes) { const m = meshes[id]; m.setCount(Math.min(m.max, (counts[id] ?? -1) + 1)); m.commit(); }
    for (const h of singles) { h.phase += dt * (6 + 10 * h.thrash); h.object.userData.setSwim(h.phase, 0.05 + 0.1 * h.thrash, Math.sin(h.phase * 0.23) * 0.12 * h.thrash); }
    // lights follow the camera
    camera.getWorldPosition(tmp);
    const sd = water.uniforms.uwSunDir.value;
    sun.position.copy(tmp).addScaledVector(sd, 40); sun.target.position.copy(tmp);
    const camDep = Math.max(0, surfaceY - tmp.y), I = water.uniforms.uwSunI.value;
    sun.intensity = 2.2 * I * Math.exp(-camDep * 0.03); hemi.intensity = 0.65 * I + 0.06;
    if (torch.visible) { torch.position.copy(tmp); camera.getWorldDirection(torch.target.position).multiplyScalar(5).add(tmp); }
    // white water pumping through the cracks in the surge zone
    if (S && S.surgeVents.length && (ventT -= dt) <= 0) { ventT = 0.12; const v = S.surgeVents[Math.floor(Math.random() * S.surgeVents.length)]; if (v.distanceTo(tmp) < 40) water.emitBubbles(v, 5, 0.6, 0.02); }
  }

  function setTime(key) {
    const t = water.setTime(key); schools.setTime(key);
    sun.color.set(t.sunCol); hemi.color.set(t.shallow).lerp(new THREE.Color('#ffffff'), 0.35); hemi.groundColor.set(t.deep);
    return t;
  }
  setTime(time);

  // send the nearest predators after the nearest school, e.g. for a demo or a story beat
  function startHunt(near, from, predator) {
    let preds = schools.groups.filter(g => g.patrol && g.members.some(m => m.state === 'free'));
    if (predator && preds.some(g => g.sp === predator)) preds = preds.filter(g => g.sp === predator);
    const preys = schools.groups.filter(g => SPECIES[g.sp].behavior === 'school' && g.members.some(m => m.state === 'free'));
    if (!preds.length || !preys.length) return null;
    const lead = g => g.members.find(m => m.state === 'free').pos;
    preys.sort((a, b) => lead(a).distanceTo(near) - lead(b).distanceTo(near));
    const target = preys[0];
    preds.sort((a, b) => lead(a).distanceTo(lead(target)) - lead(b).distanceTo(lead(target)));
    const p = preds[0];
    // bring the hunter in from just out of sight so the run happens where you are looking
    for (const m of p.members) if (m.state === 'free' && (from || m.pos.distanceTo(lead(target)) > 25)) { m.pos.copy(from || lead(target).clone().add(new THREE.Vector3(14, 1, 8))).add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)); m.pos.y = Math.max(m.pos.y, groundFn(m.pos.x, m.pos.z) + 1); }
    p.hunt = { target, t: 7 };
    return { predator: p.sp, prey: target.sp };
  }

  function setTorch(on) { torch.visible = !!on; torch.intensity = on ? 90 : 0; }

  function dispose() {
    scene.remove(water.group, lights); if (S) scene.remove(S.group);
    for (const id in meshes) { scene.remove(meshes[id].group); meshes[id].dispose(); }
    for (const h of [...singles]) h.release();
  }

  return {
    quality, site: S, water, schools, species: SPECIES, missingArt: missing,
    ground: groundFn, surfaceY,
    update, setTime, setTorch,
    spawnSchool,
    getNearbyFish: (pos, radius = 5, filter) => schools.nearby(pos, radius, filter),
    addThreat: (t) => schools.addThreat(t), // { position | getPosition(), radius, strength, shadow } -> remove()
    addShadow: (t) => schools.addThreat({ ...t, shadow: true, radius: t.radius ?? 9 }), // only scares fish it passes over
    addBait: (b) => schools.addBait(b),      // { position | getPosition(), radius } -> remove(); fish nibble at it
    on: (name, fn) => { events[name]?.push(fn); return () => { const a = events[name]; a.splice(a.indexOf(fn), 1); }; }, // 'catch', 'nibble', 'bite' (uhu crunching the rock)
    surge: (p, out) => water.surge(p, out),  // how far the swell has carried the water at p
    get pour() { return water.pour; },       // 0..1, white water pouring down the cliff right now
    attachHookedFish, takeFish, startHunt,
    emitBubbles: (pos, n, spread, size) => water.emitBubbles(pos, n, spread, size),
    patchMaterial: (mat, o) => water.patch(mat, o),
    setCurrent: v => water.uniforms.uwCurrent.value.copy(v),
    depthAt: p => Math.max(0, surfaceY - p.y),
    dispose
  };
}
