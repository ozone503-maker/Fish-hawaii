// Ka Lae (South Point) underwater: the cliff dropping straight into 7 m of water, a bench in the surge, stepped black lava
// ledges with sand pockets, then a steep drop-off into deep blue water a stone's throw from shore.
// Coordinates: metres. Surface at y = 0. Shoreline runs along X, open sea toward +Z, land at -Z.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// small fast value noise, seeded
function makeNoise(seed = 1) {
  const P = new Uint8Array(512); let s = seed * 9301 + 49297;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  const V = new Float32Array(256); for (let i = 0; i < 256; i++) V[i] = r() * 2 - 1;
  const n2 = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = V[P[(xi & 255) + P[yi & 255]]], b = V[P[((xi + 1) & 255) + P[yi & 255]]], c = V[P[(xi & 255) + P[(yi + 1) & 255]]], d = V[P[((xi + 1) & 255) + P[(yi + 1) & 255]]];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, o = 4) => { let t = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { t += a * n2(x * f, y * f); f *= 2.03; a *= 0.5; } return t; };
  return { n2, fbm, rand: r };
}

// cfg (from sites.js) reshapes the coast for other places; left out, it builds Ka Lae.
export function createKaLae({ quality = 'high', seed = 7, cfg = {} } = {}) {
  const C = cfg || {}; seed = C.seed ?? seed;
  const N = makeNoise(seed);
  const X0 = -170, X1 = 170, Z0 = -30, Z1 = 260;
  const IX = [-65, 65], IZ = [-12, 108];   // detailed area
  // two lava arches on the ledges, each a bridge you can swim under (x, z, facing)
  const ARCHES = C.arches ?? [{ x: -2, z: 23, yaw: Math.atan2(-8, 6) }, { x: 13, z: 39, yaw: Math.atan2(-2, -18) }];

  // offshore profile, measured from the cliff foot
  const profile = C.profile ?? (z =>
    11 - 18 * ss(-2.5, 1.5, z) - 2 * ss(2, 10, z) - 2 * ss(10, 13, z) - 4 * ss(13, 34, z) - 9 * ss(33.5, 39, z)
    - 5 * ss(39, 57, z) - 41 * ss(57, 84, z) - 40 * ss(84, 175, z));

  const MA = C.meander ?? 1, GU = C.gully ?? 1, RO = C.rough ?? 1;
  const meander = x => MA * (6 * N.fbm(x * 0.025, 0.5, 3) + 1.8 * N.fbm(x * 0.09, 4.2, 2));
  const gullyRaw = x => GU * Math.pow(Math.max(0, N.fbm(x * 0.05 + 9, 1.3, 2) * 1.6), 2);
  const sandMask = (x, z) => {
    const zone = C.sandZone ? C.sandZone(z) : ss(12, 16, z) * (1 - ss(31, 34, z)) + ss(40, 44, z) * (1 - ss(53, 57, z));
    const pockets = zone * ss(0.05, 0.3, N.fbm(x * 0.045 + 3.1, z * 0.06 - 1.7, 3));
    // sand channels: the floors of the grooves between lava fingers, running out to sea
    const zm = z + meander(x), chan = ss(0.12, 0.3, gullyRaw(x)) * ss(6, 10, zm) * (1 - ss(48, 56, zm));
    return Math.max(pockets, chan);
  };
  // where the sea surface meets the cliff, for each x along the shore
  const cliffAt = x => -0.2 - meander(x);

  function ground(x, z) {
    const zm = z + meander(x);
    let y = profile(zm);
    // gullies cut by old lava channels running out to sea
    const gl = gullyRaw(x) * ss(3, 14, zm) * (1 - ss(55, 70, zm));
    y -= gl * 6;
    // rough lava on top: lumpy, with flat-topped flows and sharp edges
    const zoneRough = ss(-1, 3, zm);
    let r = N.fbm(x * 0.13, z * 0.13, 4) * 1.5 + N.fbm(x * 0.5, z * 0.5, 2) * 0.35;
    const q = 1.3, t = r / q, fl = Math.floor(t); r = (fl + ss(0.55, 0.95, t - fl)) * q * 0.7 + r * 0.3;
    const s = sandMask(x, z);
    r += N.fbm(x * 1.1 + 2.7, z * 1.1 - 5.1, 2) * 0.32;   // fist-sized clinker on top of the flows
    y += r * RO * zoneRough * (1 - s);
    // sand settles into the hollows, a little below the surrounding rock
    y = y * (1 - s * 0.85) + (profile(zm) - 0.6 - gl * 6) * s * 0.85;
    return y;
  }

  // Random spot for a species' habitat, used to place schools and patrol beats.
  function habitat(spId, depth) {
    if (C.population) return habitatByDepth(spId, depth);
    const SP = { surge: [2.5, 11], reef: [7, 34], ledge: [[10, 14], [33, 41], [55, 60]], dropoff: [54, 72], sand: [13, 56] };
    const pickX = () => -38 + N.rand() * 76;
    const sp = { ulua: 'dropoff', omilu: 'ledge', mu: 'ledge', kala: 'reef', uhu: 'reef', moi: 'surge', nenue: 'surge', rock: 'ledge', weke: 'sand', toau: 'ledge', humu: 'dropoff', tako: 'reef' }[spId] || 'reef';
    for (let tries = 0; tries < 60; tries++) {
      const x = pickX(); let z;
      const R = SP[sp]; if (Array.isArray(R[0])) { const b = R[Math.floor(N.rand() * R.length)]; z = b[0] + N.rand() * (b[1] - b[0]); } else z = R[0] + N.rand() * (R[1] - R[0]);
      if (sp === 'sand' && sandMask(x, z) < 0.6) continue;
      if (depth && tries < 50) { const d = -ground(x, z); if (d < depth[0] + 0.5 || d > depth[1] + 1.5) continue; }
      if ((spId === 'rock' || spId === 'tako' || spId === 'uhu') && sandMask(x, z) > 0.2) continue;
      return new THREE.Vector3(x, ground(x, z), z);
    }
    const x = pickX(), z = 20; return new THREE.Vector3(x, ground(x, z), z);
  }

  // other coasts: pick a spot by the species' depth band and what it lives on
  const slope = (x, z) => Math.abs(ground(x, z + 1.2) - ground(x, z - 1.2)) / 2.4;
  function habitatByDepth(spId, depth) {
    const kind = { ulua: 'dropoff', omilu: 'ledge', mu: 'ledge', kala: 'reef', uhu: 'reef', moi: 'surge', nenue: 'surge', rock: 'ledge', weke: 'sand', toau: 'ledge', humu: 'dropoff', tako: 'reef' }[spId] || 'reef';
    for (let tries = 0; tries < 200; tries++) {
      const x = IX[0] + 8 + N.rand() * (IX[1] - IX[0] - 16), z = 1 + N.rand() * (IZ[1] - 25), d = -ground(x, z), sm = sandMask(x, z), sl = slope(x, z);
      if (depth && tries < 160 && (d < depth[0] + 0.3 || d > depth[1])) continue;
      const ok = kind === 'sand' ? sm > 0.6 : kind === 'surge' ? d < 5 : kind === 'ledge' ? sl > 0.35 && sm < 0.3 : kind === 'dropoff' ? d > 9 && sl > 0.2 : sm < 0.3;
      if (!ok && tries < 150) continue;
      return new THREE.Vector3(x, ground(x, z), z);
    }
    const x = 0, z = 15; return new THREE.Vector3(x, ground(x, z), z);
  }

  const group = new THREE.Group(); group.name = (C.name || 'ka-lae') + '-seabed';

  function build(water) {
    const rockTex = canvasTex(rockCanvas(N, C.rockLight ?? 1)), sandTex = canvasTex(sandCanvas(N, C.sandColor));
    const triU = { uRock: { value: rockTex }, uSand: { value: sandTex }, uTexS: { value: 0.42 } };
    const mat = water.patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 }), { caustics: true, triplanar: true, uniforms: triU, causticStrength: 1.5 });
    const sheet = (x0, x1, z0, z1, sx, sz, drop) => {
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, sx, sz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
      const p = g.attributes.position, sand = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, ground(x, z) - drop); sand[i] = sandMask(x, z); }
      g.setAttribute('aSand', new THREE.BufferAttribute(sand, 1)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.name = 'seabed'; group.add(m); return m;
    };
    // fine detail where the fish and the diver are, coarse beyond the visibility
    const lo = quality === 'low';
    sheet(IX[0], IX[1], IZ[0], IZ[1], lo ? 150 : 220, lo ? 140 : 200, 0);
    sheet(X0, X1, Z0, Z1, lo ? 70 : 100, lo ? 70 : 100, 0.35);

    // boulders and lava blocks
    const nB = Math.round((quality === 'low' ? 260 : 480) * (C.boulders ?? 1));
    const bg = rockGeo(N); bg.setAttribute('aSand', new THREE.BufferAttribute(new Float32Array(bg.attributes.position.count), 1));
    const bMat = water.patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), { caustics: true, triplanar: true, uniforms: triU, causticStrength: 1.8 });
    const boulders = new THREE.InstancedMesh(bg, bMat, nB); boulders.frustumCulled = false;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
    let k = 0;
    for (let t = 0; t < nB * 4 && k < nB; t++) {
      const x = IX[0] + 3 + N.rand() * (IX[1] - IX[0] - 6), z = -1 + Math.pow(N.rand(), 1.3) * 75;
      if (sandMask(x, z) > 0.3) continue;
      const edge = Math.abs(ground(x, z + 1.5) - ground(x, z - 1.5)); if (N.rand() > 0.25 + edge * 0.3) continue;
      const s = 0.4 + Math.pow(N.rand(), 2.2) * 2.4;
      sc.set(s * (0.8 + N.rand() * 0.6), s * (0.45 + N.rand() * 0.5), s * (0.8 + N.rand() * 0.6));
      e.set(N.rand() * 0.4, N.rand() * TAU, N.rand() * 0.4); q.setFromEuler(e);
      ps.set(x, ground(x, z) - sc.y * 0.25, z); m4.compose(ps, q, sc); boulders.setMatrixAt(k++, m4);
    }
    boulders.count = k; group.add(boulders);

    // coral heads: cauliflower coral (Pocillopora meandrina) and lobe coral (Porites lobata),
    // sparse and low like on a high-energy lava coast
    const CC = C.coral ?? { poc: 1, por: 1, fin: 0, z: [4, 54], depth: [2.5, 26] };
    const coral = [['poc', pocilloporaGeo(), '#c7a796', 0.9], ['por', poritesGeo(N), '#8f8a62', 1.0], ['fin', fingerGeo(N), '#b3a77a', 0.9]];
    for (const [name, geo, col, rough] of coral) {
      const nC = Math.round((quality === 'low' ? 40 : 90) * (CC[name] ?? 0)); if (!nC) continue;
      const cm = water.patch(new THREE.MeshStandardMaterial({ color: col, roughness: rough }), { caustics: true, causticStrength: 1.4 });
      const im = new THREE.InstancedMesh(geo, cm, nC); im.frustumCulled = false; let c = 0;
      for (let t = 0; t < nC * 6 && c < nC; t++) {
        const x = IX[0] + 3 + N.rand() * (IX[1] - IX[0] - 6), z = CC.z[0] + N.rand() * (CC.z[1] - CC.z[0]);
        if (sandMask(x, z) > 0.15) continue; const y = ground(x, z); if (y > -CC.depth[0] || y < -CC.depth[1]) continue;
        const s = name === 'poc' ? 0.22 + N.rand() * 0.3 : name === 'fin' ? 0.6 + N.rand() * 1.4 : 0.3 + N.rand() * 0.55;
        sc.set(s, s * (0.7 + N.rand() * 0.4), s); e.set(0, N.rand() * TAU, 0); q.setFromEuler(e); ps.set(x, y - 0.05, z); m4.compose(ps, q, sc); im.setMatrixAt(c++, m4);
      }
      im.count = c; group.add(im);
    }

    // wana: rock-boring and long-spined urchins tucked into the lava
    const ug = urchinGeo(), um = water.patch(new THREE.MeshStandardMaterial({ color: '#141018', roughness: 0.6 }), {});
    const nU = Math.round((quality === 'low' ? 160 : 400) * (C.urchins ?? 1)), urch = new THREE.InstancedMesh(ug, um, nU); urch.frustumCulled = false; let u = 0;
    for (let t = 0; t < nU * 4 && u < nU; t++) {
      const x = IX[0] + 3 + N.rand() * (IX[1] - IX[0] - 6), z = 1 + N.rand() * 40; if (sandMask(x, z) > 0.1) continue; const y = ground(x, z); if (y > -1 || y < -20) continue;
      const s = 0.05 + N.rand() * 0.12; sc.setScalar(s); e.set(N.rand(), N.rand() * TAU, N.rand()); q.setFromEuler(e); ps.set(x, y + s * 0.3, z); m4.compose(ps, q, sc); urch.setMatrixAt(u++, m4);
    }
    urch.count = u; group.add(urch);

    // limu on the rock: kohu (pink-red), pālahalaha (green) and kala (brown), thickest in the
    // shallows where the light is, all moving with the swell
    if (water.limuTex) {
      const nL = Math.round((quality === 'low' ? 170 : 340) * (C.limu ?? 1));
      for (let ty = 0; ty < 3; ty++) {
        const parts = []; for (let k = 0; k < 3; k++) { const p = new THREE.PlaneGeometry(1, 1, 1, 3); p.translate(0, 0.5, 0); p.rotateY(k * Math.PI / 3); parts.push(p); }
        const lg = mergeUV(parts, ty);
        const lm = water.patch(new THREE.MeshStandardMaterial({ map: water.limuTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 }), { sway: 1, caustics: true, causticStrength: 1.2 });
        const im = new THREE.InstancedMesh(lg, lm, nL); im.frustumCulled = false; let c = 0;
        for (let t = 0; t < nL * 8 && c < nL; t++) {
          const x = IX[0] + 3 + N.rand() * (IX[1] - IX[0] - 6), z = 1 + Math.pow(N.rand(), 1.6) * 50; if (sandMask(x, z) > 0.2) continue;
          const y = ground(x, z); if (y > -0.6 || y < -24 || N.rand() > Math.exp(y / 9)) continue;
          const s = (ty === 2 ? 0.35 : 0.22) + N.rand() * 0.35; sc.set(s, s * (0.8 + N.rand() * 0.6), s); e.set((N.rand() - 0.5) * 0.4, N.rand() * TAU, (N.rand() - 0.5) * 0.4); q.setFromEuler(e); ps.set(x, y - 0.03, z); m4.compose(ps, q, sc); im.setMatrixAt(c++, m4);
        }
        im.count = c; group.add(im);
      }
    }

    // lava arches: old lava tubes whose roofs fell in, leaving a bridge you can swim under
    const archMat = water.patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), { caustics: true, triplanar: true, uniforms: triU, causticStrength: 1.8 });
    for (const a of ARCHES) {
      const R = a.R ?? 3.6, tube = a.tube ?? 0.85;
      const tg = new THREE.TorusGeometry(R, tube, 10, 36, Math.PI * 1.3); tg.rotateZ(-Math.PI * 0.15);
      const p = tg.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + N.fbm(v.x * 0.9 + a.x, v.y * 0.9 + v.z * 1.3, 3) * 0.35; const cx = v.clone().setZ(0).normalize().multiplyScalar(R); v.sub(cx).multiplyScalar(k).add(cx); v.z *= 1.6; p.setXYZ(i, v.x, v.y, v.z); }
      tg.computeVertexNormals(); tg.setAttribute('aSand', new THREE.BufferAttribute(new Float32Array(p.count), 1));
      const m = new THREE.Mesh(tg, archMat); m.position.set(a.x, ground(a.x, a.z) + 0.6, a.z); m.rotation.y = a.yaw; m.name = 'lava-arch'; group.add(m);
    }

    // puhi (yellowmargin moray, puhi paka) watching from holes in the ledge faces
    const pTex = canvasTex(morayCanvas(N)); pTex.colorSpace = THREE.SRGBColorSpace; pTex.wrapT = THREE.ClampToEdgeWrapping;
    const pMat = water.patch(new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.5, emissive: '#2a2410', emissiveIntensity: 0.6 }), { caustics: true, causticStrength: 0.8 });
    const holeMat = water.patch(new THREE.MeshStandardMaterial({ color: '#050404', roughness: 1 }), {});
    const eyeMat = water.patch(new THREE.MeshStandardMaterial({ color: '#d9b84a', roughness: 0.25, metalness: 0.2 }), {});
    const pupil = water.patch(new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.2 }), {});
    let made = 0;
    for (let t = 0; t < 4000 && made < Math.round((quality === 'low' ? 5 : 8) * (C.puhi ?? 1)); t++) {
      const x = -18 + N.rand() * 40, z = 8 + N.rand() * 45;
      const drop = ground(x, z - 0.8) - ground(x, z + 0.8); if (drop < 1.6) continue;   // a step face
      const y = (ground(x, z - 0.8) + ground(x, z + 0.8)) / 2; if (y > -3 || y < -30) continue;
      if (puhi.some(o => o.base.distanceTo(new THREE.Vector3(x, y, z)) < 6)) continue;
      const g = makePuhi(pMat, holeMat, eyeMat, pupil, 1.3 + N.rand() * 0.6);
      g.position.set(x, y, z - 0.25); g.rotation.y = (N.rand() - 0.5) * 0.8;
      group.add(g); puhi.push({ g, base: g.position.clone(), out: 1, phase: N.rand() * 10 }); made++;
    }
    return group;
  }

  const puhi = [];
  // puhi breathe (the jaw opens and closes), sway, and slide back into the hole when you come close
  const _v = new THREE.Vector3();
  function animate(dt, cam) {
    for (const p of puhi) {
      p.phase += dt; const d = cam ? _v.copy(p.base).distanceTo(cam) : 99;
      const want = d < 2.2 ? 0.15 : d < 4 ? 0.6 : 1; p.out += (want - p.out) * (1 - Math.exp(-dt * (want < p.out ? 6 : 0.8)));
      const u = p.g.userData;
      u.body.position.z = (p.out - 1) * 0.42; u.head.position.z = u.headZ + (p.out - 1) * 0.42;
      u.jaw.rotation.x = 0.08 + 0.22 * (0.5 + 0.5 * Math.sin(p.phase * 2.1));
      u.neck.rotation.y = Math.sin(p.phase * 0.6) * 0.18; u.neck.rotation.x = -0.12 + Math.sin(p.phase * 0.43) * 0.06;
    }
  }

  // vents in the surge zone where the swell pumps white water through cracks
  const surgeVents = []; for (let i = 0; i < (C.vents ?? 14); i++) { const x = -60 + N.rand() * 120, z = 1 + N.rand() * 6; surgeVents.push(new THREE.Vector3(x, ground(x, z) + 0.3, z)); }

  return {
    name: C.title || 'Ka Lae', ground, habitat, sandMask, build, group, surgeVents, cliffAt, animate, arches: ARCHES, puhi,
    bounds: { x: IX, z: IZ },
    foamLine: 3,                           // the surge line against the cliff, seen from below
    current: C.current ? new THREE.Vector3(...C.current) : new THREE.Vector3(-0.7, 0, 0.12), // strong westward set off the point
    startPos: C.start ? new THREE.Vector3(...C.start) : new THREE.Vector3(0, -6, 16),
    swell: C.swell ?? 1, population: C.population, look: C.look
  };
}

/* ---------------- textures ---------------- */
function canvasTex(c) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t; }
function tileNoise(N, S, f, ox, oy) { // periodic value-noise fbm, so the texture tiles with no seams
  const out = new Float32Array(S * S), L = new Float32Array(1024 * 4);
  for (let i = 0; i < L.length; i++) L[i] = N.rand() * 2 - 1;
  const lat = (i, j, per, o) => L[(((i % per) + per) % per + (((j % per) + per) % per) * per + o) % L.length];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let t = 0, a = 0.5, per = Math.max(2, Math.round(f));
    for (let k = 0; k < 4; k++, per *= 2, a *= 0.5) {
      const fx = x / S * per, fy = y / S * per, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), o = k * 997;
      const A = lat(i, j, per, o), B = lat(i + 1, j, per, o), C = lat(i, j + 1, per, o), D = lat(i + 1, j + 1, per, o);
      t += a * (A + (B - A) * su + (C - A) * sv + (A - B - C + D) * su * sv);
    }
    out[y * S + x] = t;
  }
  return out;
}
function rockCanvas(N, light = 1) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
  const n1 = tileNoise(N, S, 4), n2 = tileNoise(N, S, 16), n3 = tileNoise(N, S, 3);
  for (let i = 0; i < S * S; i++) {
    let v = (0.27 + n1[i] * 0.4 + n2[i] * 0.3) * light;
    let r = v * 0.55, g = v * 0.54, b = v * 0.56;
    const crust = Math.max(0, n3[i] - 0.12) * 2.2;            // pink coralline crust
    r += crust * 0.2; g += crust * 0.08; b += crust * 0.1;
    const limu = Math.max(0, -n3[i] - 0.18) * 2;              // olive turf algae
    r += limu * 0.08; g += limu * 0.16; b += limu * 0.02;
    im.data[i * 4] = Math.min(255, r * 255); im.data[i * 4 + 1] = Math.min(255, g * 255); im.data[i * 4 + 2] = Math.min(255, b * 255); im.data[i * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  // vesicles: gas holes in the basalt
  for (let k = 0; k < 260; k++) { const X = N.rand() * S, Y = N.rand() * S, r = 0.6 + N.rand() * 2.4; for (const [dx, dy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) { x.fillStyle = 'rgba(5,4,4,.55)'; x.beginPath(); x.arc(X + dx, Y + dy, r, 0, TAU); x.fill(); } }
  return c;
}
function sandCanvas(N, kind = 'olivine') {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
  const n1 = tileNoise(N, S, 4), n2 = tileNoise(N, S, 32);
  for (let i = 0; i < S * S; i++) {
    const v = 0.72 + n1[i] * 0.12 + n2[i] * 0.18; const sp = N.rand();
    let r = v * 0.86, g = v * 0.84, b = v * 0.72;
    if (kind === 'white') { r = v * 0.98; g = v * 0.95; b = v * 0.86; if (sp < 0.03) { r *= 0.5; g *= 0.5; b *= 0.5; } else if (sp < 0.08) { r *= 1.05; g *= 0.85; b *= 0.8; } } // coral sand, a few lava grains and pink shell bits
    else if (kind === 'black') { r = v * 0.24; g = v * 0.24; b = v * 0.25; if (sp < 0.14) { r *= 1.5; g *= 2.6; b *= 1.1; } }                                 // black basalt sand with green olivine grains
    else if (sp < 0.06) { r *= 0.3; g *= 0.3; b *= 0.3; }         // black basalt grains
    else if (sp < 0.1) { r *= 0.55; g *= 0.72; b *= 0.38; }   // olivine, like nearby Papakōlea
    im.data[i * 4] = r * 255; im.data[i * 4 + 1] = g * 255; im.data[i * 4 + 2] = b * 255; im.data[i * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  // ripple marks from the surge
  x.strokeStyle = 'rgba(60,50,30,.12)'; x.lineWidth = 3; for (let y = 0; y < S; y += 11) { x.beginPath(); for (let X = 0; X <= S; X += 8) x.lineTo(X, y + Math.sin(X / S * TAU * 2) * 3); x.stroke(); }
  return c;
}

/* ---------------- geometry ---------------- */
function weld(g) { // join the icosahedron's loose vertices so the rock shades smooth, not faceted
  const p = g.attributes.position, map = new Map(), pos = [], idx = [];
  for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(4) + ',' + p.getY(i).toFixed(4) + ',' + p.getZ(i).toFixed(4); let j = map.get(k); if (j === undefined) { j = pos.length / 3; map.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(j); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); return o;
}
function rockGeo(N) {
  const g = weld(new THREE.IcosahedronGeometry(1, 2)); const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + N.fbm(v.x * 1.3 + 4, v.y * 1.3 + v.z * 1.1, 3) * 0.55 + N.fbm(v.x * 4 + v.z * 2, v.y * 4 - 3, 2) * 0.12; v.multiplyScalar(k); if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.3; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
function mergeSimple(list) {
  const pos = [], nor = [];
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
function pocilloporaGeo() {
  const parts = []; const r = () => Math.random();
  for (let i = 0; i < 24; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.8, h = Math.sqrt(Math.max(0, 1 - d * d)) * 0.7;
    const s = new THREE.SphereGeometry(0.15 + r() * 0.09, 5, 4); s.translate(Math.cos(a) * d, h + 0.05, Math.sin(a) * d); parts.push(s); }
  const base = new THREE.CylinderGeometry(0.5, 0.25, 0.4, 8); base.translate(0, 0.15, 0); parts.push(base);
  return mergeSimple(parts);
}
function poritesGeo(N) {
  const g = new THREE.SphereGeometry(1, 20, 12, 0, TAU, 0, Math.PI / 2); const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + N.fbm(v.x * 2.5 + 11, v.z * 2.5 + v.y * 2, 3) * 0.45; v.x *= k; v.z *= k; v.y *= 0.65 * (1 + N.fbm(v.x * 3, v.z * 3 + 5, 2) * 0.5); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
// finger coral (Porites compressa): thickets of blunt branches, the coral that carpets the slopes of Kona's calm bays
function fingerGeo(N) {
  // a lumpy thicket: a low dome covered in close-packed blunt finger tips
  const g = new THREE.SphereGeometry(1, 48, 18, 0, TAU, 0, Math.PI / 2); const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const up = Math.max(0, v.y);
    const lobe = 1 + N.fbm(v.x * 2.2 + 5, v.z * 2.2 - 3, 3) * 0.35;
    const knobs = Math.pow(Math.abs(Math.sin(v.x * 21 + N.n2(v.z * 3, v.x * 3) * 2) * Math.sin(v.z * 21 + N.n2(v.x * 3 + 7, v.z * 3) * 2)), 0.6);
    const k = lobe * (1 + up * knobs * 0.16);
    v.x *= k; v.z *= k; v.y = v.y * 0.5 * lobe * (1 + knobs * 0.28) - 0.04; p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
function urchinGeo() {
  const parts = [new THREE.SphereGeometry(0.5, 8, 6)];
  for (let i = 0; i < 26; i++) { const c = new THREE.ConeGeometry(0.04, 1.3, 3); c.translate(0, 0.65, 0); const d = new THREE.Vector3().randomDirection(); if (d.y < -0.3) d.y = -d.y; c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); parts.push(c); }
  return mergeSimple(parts);
}

// merge crossed quads and squeeze their uvs onto one third of the limu sprite sheet
function mergeUV(list, third) {
  const pos = [], nor = [], uv = [];
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); const u = g.attributes.uv.array; for (let i = 0; i < u.length; i += 2) uv.push((third + u[i]) / 3, u[i + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
}

// yellowmargin moray skin: yellow-brown with dense dark mottling and fine pale flecks
function morayCanvas(N) {
  const W = 256, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#7a6a34'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { const X = N.rand() * W, Y = N.rand() * H, r = 1.5 + N.rand() * 5; x.fillStyle = `rgba(${40 + N.rand() * 25 | 0},${30 + N.rand() * 18 | 0},${12 + N.rand() * 10 | 0},${0.55 + N.rand() * 0.35})`; x.beginPath(); x.ellipse(X, Y, r * 1.4, r, N.rand() * 3, 0, Math.PI * 2); x.fill(); }
  for (let i = 0; i < 500; i++) { const X = N.rand() * W, Y = N.rand() * H; x.fillStyle = 'rgba(214,196,120,.55)'; x.fillRect(X, Y, 1.4, 1.4); }
  // the fin margin along the back is yellow-green
  const g = x.createLinearGradient(0, 0, 0, 14); g.addColorStop(0, 'rgba(170,190,60,.9)'); g.addColorStop(1, 'rgba(170,190,60,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 14);
  return c;
}

// a puhi: a dark hole in the rock, a body coming out of it and a head on a flexible neck.
// Built pointing +Z out of the hole.
function makePuhi(mat, holeMat, eyeMat, pupilMat, size) {
  const g = new THREE.Group();
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), holeMat); hole.scale.set(1.25, 0.9, 1); hole.position.z = 0.02; g.add(hole);
  const neck = new THREE.Group(); neck.position.z = 0.02; g.add(neck);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, -0.35), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.02, 0.03, 0.25), new THREE.Vector3(-0.01, 0.06, 0.46)]);
  const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.06, 12), mat); neck.add(body);
  const head = new THREE.Group(); const headZ = 0.5; head.position.set(-0.01, 0.06, headZ); neck.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 10), mat); skull.scale.set(0.85, 0.95, 1.9); skull.position.z = 0.04; head.add(skull);
  const jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.025, -0.03); head.add(jawPivot);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat); jaw.scale.set(0.8, 0.6, 2.0); jaw.position.z = 0.07; jawPivot.add(jaw);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 6), holeMat); mouth.scale.set(0.7, 0.35, 1.7); mouth.position.set(0, -0.02, 0.08); head.add(mouth);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), eyeMat); e.position.set(sx * 0.038, 0.03, 0.1); head.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 4), pupilMat); p.position.set(sx * 0.046, 0.032, 0.104); head.add(p); }
  g.scale.setScalar(size);
  g.userData = { body, head, headZ, jaw: jawPivot, neck };
  return g;
}
