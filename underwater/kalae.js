// Ka Lae (South Point) underwater: the cliff, a shallow bench in the surge, stepped black lava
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

export function createKaLae({ quality = 'high', seed = 7 } = {}) {
  const N = makeNoise(seed);
  const X0 = -170, X1 = 170, Z0 = -30, Z1 = 260;
  const IX = [-65, 65], IZ = [-12, 108];   // detailed area

  // offshore profile, measured from the cliff foot
  const profile = z =>
    11 - 14 * ss(-2.5, 1.5, z) - 2.5 * ss(2, 10, z) - 5.5 * ss(10, 13, z) - 4 * ss(13, 34, z) - 9 * ss(33.5, 39, z)
    - 5 * ss(39, 57, z) - 41 * ss(57, 84, z) - 40 * ss(84, 175, z);

  const sandMask = (x, z) => {
    const zone = ss(12, 16, z) * (1 - ss(31, 34, z)) + ss(40, 44, z) * (1 - ss(53, 57, z));
    return zone * ss(0.05, 0.3, N.fbm(x * 0.045 + 3.1, z * 0.06 - 1.7, 3));
  };

  function ground(x, z) {
    const zm = z + 6 * N.fbm(x * 0.025, 0.5, 3) + 1.8 * N.fbm(x * 0.09, 4.2, 2);
    let y = profile(zm);
    // gullies cut by old lava channels running out to sea
    const gl = Math.pow(Math.max(0, N.fbm(x * 0.05 + 9, 1.3, 2) * 1.6), 2) * ss(3, 14, zm) * (1 - ss(55, 70, zm));
    y -= gl * 6;
    // rough lava on top: lumpy, with flat-topped flows and sharp edges
    const zoneRough = ss(-1, 3, zm);
    let r = N.fbm(x * 0.13, z * 0.13, 4) * 1.5 + N.fbm(x * 0.5, z * 0.5, 2) * 0.35;
    const q = 1.3, t = r / q, fl = Math.floor(t); r = (fl + ss(0.55, 0.95, t - fl)) * q * 0.7 + r * 0.3;
    const s = sandMask(x, z);
    r += N.fbm(x * 1.1 + 2.7, z * 1.1 - 5.1, 2) * 0.32;   // fist-sized clinker on top of the flows
    y += r * zoneRough * (1 - s);
    // sand settles into the hollows, a little below the surrounding rock
    y = y * (1 - s * 0.85) + (profile(zm) - 0.6 - gl * 6) * s * 0.85;
    return y;
  }

  // Random spot for a species' habitat, used to place schools and patrol beats.
  function habitat(spId, depth) {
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

  const group = new THREE.Group(); group.name = 'ka-lae-seabed';

  function build(water) {
    const rockTex = canvasTex(rockCanvas(N)), sandTex = canvasTex(sandCanvas(N));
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
    const nB = quality === 'low' ? 260 : 480;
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
    const coral = [['poc', pocilloporaGeo(), '#c7a796', 0.9], ['por', poritesGeo(N), '#8f8a62', 1.0]];
    const nC = quality === 'low' ? 40 : 90;
    for (const [name, geo, col, rough] of coral) {
      const cm = water.patch(new THREE.MeshStandardMaterial({ color: col, roughness: rough }), { caustics: true, causticStrength: 1.4 });
      const im = new THREE.InstancedMesh(geo, cm, nC); im.frustumCulled = false; let c = 0;
      for (let t = 0; t < nC * 6 && c < nC; t++) {
        const x = IX[0] + 3 + N.rand() * (IX[1] - IX[0] - 6), z = 4 + N.rand() * 50;
        if (sandMask(x, z) > 0.15) continue; const y = ground(x, z); if (y > -2.5 || y < -26) continue;
        const s = name === 'poc' ? 0.22 + N.rand() * 0.3 : 0.3 + N.rand() * 0.55;
        sc.set(s, s * (0.7 + N.rand() * 0.4), s); e.set(0, N.rand() * TAU, 0); q.setFromEuler(e); ps.set(x, y - 0.05, z); m4.compose(ps, q, sc); im.setMatrixAt(c++, m4);
      }
      im.count = c; group.add(im);
    }

    // wana: rock-boring and long-spined urchins tucked into the lava
    const ug = urchinGeo(), um = water.patch(new THREE.MeshStandardMaterial({ color: '#141018', roughness: 0.6 }), {});
    const nU = quality === 'low' ? 160 : 400, urch = new THREE.InstancedMesh(ug, um, nU); urch.frustumCulled = false; let u = 0;
    for (let t = 0; t < nU * 4 && u < nU; t++) {
      const x = IX[0] + 3 + N.rand() * (IX[1] - IX[0] - 6), z = 1 + N.rand() * 40; if (sandMask(x, z) > 0.1) continue; const y = ground(x, z); if (y > -1 || y < -20) continue;
      const s = 0.05 + N.rand() * 0.12; sc.setScalar(s); e.set(N.rand(), N.rand() * TAU, N.rand()); q.setFromEuler(e); ps.set(x, y + s * 0.3, z); m4.compose(ps, q, sc); urch.setMatrixAt(u++, m4);
    }
    urch.count = u; group.add(urch);
    return group;
  }

  // vents in the surge zone where the swell pumps white water through cracks
  const surgeVents = []; for (let i = 0; i < 14; i++) { const x = -60 + N.rand() * 120, z = 1 + N.rand() * 6; surgeVents.push(new THREE.Vector3(x, ground(x, z) + 0.3, z)); }

  return {
    name: 'Ka Lae', ground, habitat, sandMask, build, group, surgeVents,
    bounds: { x: IX, z: IZ },
    foamLine: 3,                           // the surge line against the cliff, seen from below
    current: new THREE.Vector3(-0.7, 0, 0.12), // strong westward set off the point
    startPos: new THREE.Vector3(0, -6, 16)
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
function rockCanvas(N) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
  const n1 = tileNoise(N, S, 4), n2 = tileNoise(N, S, 16), n3 = tileNoise(N, S, 3);
  for (let i = 0; i < S * S; i++) {
    let v = 0.3 + n1[i] * 0.28 + n2[i] * 0.22;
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
function sandCanvas(N) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
  const n1 = tileNoise(N, S, 4), n2 = tileNoise(N, S, 32);
  for (let i = 0; i < S * S; i++) {
    const v = 0.72 + n1[i] * 0.12 + n2[i] * 0.18; const sp = N.rand();
    let r = v * 0.86, g = v * 0.84, b = v * 0.72;
    if (sp < 0.06) { r *= 0.3; g *= 0.3; b *= 0.3; }         // black basalt grains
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
function urchinGeo() {
  const parts = [new THREE.SphereGeometry(0.5, 8, 6)];
  for (let i = 0; i < 26; i++) { const c = new THREE.ConeGeometry(0.04, 1.3, 3); c.translate(0, 0.65, 0); const d = new THREE.Vector3().randomDirection(); if (d.y < -0.3) d.y = -d.y; c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); parts.push(c); }
  return mergeSimple(parts);
}
