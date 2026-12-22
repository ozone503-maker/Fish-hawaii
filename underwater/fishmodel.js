// Real-photo fish. Each species gets a body built from the outline of its own photo
// (so it has volume from every angle), with the photo wrapped on both flanks and a cut-out
// card through the middle for the fins and tail. One unit long, head pointing +X.
import * as THREE from 'three';

// Photo layout shared with the game's fish painter: 1024 x 640, nose at x=40, 944 px per body length, midline at y=320.
const CW = 1024, CH = 640, SX = 944, OX = 40, OY = 320;
const px = u => OX + u * SX, py = y => OY - y * SX;

const profAt = (P, u) => {
  const N = P.prof.length - 1, x = Math.max(0, Math.min(N, u / P.tb * N)), i = Math.min(N - 1, Math.floor(x)), f = x - i, a = P.prof[i], b = P.prof[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
};

export function fishGeometry(shape, { seg = 28, ring = 12 } = {}) {
  const TB = shape.tb, W = shape.w ?? 0.45, pos = [], uvs = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const u = (TB + 0.012) * i / seg, [t, b] = profAt(shape, Math.min(u, TB)), cy = (t + b) / 2, hh = Math.max((t - b) / 2, 0.0015);
    const hw = hh * W * (u < 0.08 ? 0.25 + 0.75 * Math.sqrt(u / 0.08) : 1);
    for (let j = 0; j <= ring; j++) {
      const a = j / ring * Math.PI * 2, y = cy + hh * Math.cos(a), z = hw * Math.sin(a);
      pos.push(0.5 - u, y, z); uvs.push(px(u) / CW, 1 - py(y) / CH);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const a = i * (ring + 1) + j, b = a + ring + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function cardGeometry() {
  const g = new THREE.PlaneGeometry(CW / SX, CH / SX);
  g.scale(-1, 1, 1); // mirror so the head points +X like the body
  return g;
}

// Flat card lying on the bottom, for tako.
export function flatGeometry() {
  const g = new THREE.PlaneGeometry(CW / SX, CH / SX, 8, 4);
  g.scale(-1, 1, 1); g.rotateX(-Math.PI / 2);
  return g;
}

// Load a photo into a power-of-two canvas texture (512 x 256). Small enough for any phone,
// and power-of-two so older mobile GPUs can mipmap it instead of drawing nothing.
export async function loadFishTexture(src, renderer, size = [512, 256]) {
  let img = null;
  try {
    const res = await fetch(src); const blob = await res.blob();
    img = await createImageBitmap(blob);
  } catch (e) {
    img = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
  }
  if (!img) return null;
  const c = document.createElement('canvas'); c.width = size[0]; c.height = size[1];
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);
  return t;
}

// An instanced set of one species: body + card share the same instance matrices and swim phase.
export function makeSpeciesMesh(id, shape, tex, max, water, { flat = false, quality = 'high' } = {}) {
  const seg = quality === 'low' ? 18 : 28, ring = quality === 'low' ? 8 : 12;
  const swim = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2); swim.setUsage(THREE.DynamicDrawUsage);
  const group = new THREE.Group(); group.name = 'fish-' + id;
  const meshes = [];
  const mk = (geo, mat) => {
    geo.setAttribute('aSwim', swim);
    const m = new THREE.InstancedMesh(geo, mat, max);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0;
    meshes.push(m); group.add(m); return m;
  };
  if (flat) {
    const mat = water.patch(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide }), { caustics: true, swim: true, causticStrength: 1.2 });
    mk(flatGeometry(), mat);
  } else {
    const bm = water.patch(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.12 }), { caustics: true, swim: true, causticStrength: 0.8 });
    const cm = water.patch(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.05, alphaTest: 0.5, side: THREE.DoubleSide }), { swim: true });
    mk(fishGeometry(shape, { seg, ring }), bm);
    mk(cardGeometry(), cm);
  }
  return {
    id, group, meshes, swim, max,
    setCount(n) { for (const m of meshes) m.count = n; },
    setMatrixAt(i, mat) { for (const m of meshes) m.setMatrixAt(i, mat); },
    setColorAt(i, c) { for (const m of meshes) m.setColorAt(i, c); },
    commit() { for (const m of meshes) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } swim.needsUpdate = true; },
    dispose() { for (const m of meshes) { m.geometry.dispose(); m.material.dispose(); } }
  };
}

// A single stand-alone animated fish, e.g. the one on the end of the line.
export function makeSingleFish(shape, tex, water, length = 1, flat = false) {
  const swim = new THREE.Float32BufferAttribute([0, 0], 2);
  const g = new THREE.Group();
  const parts = [];
  if (flat) {
    const geo = flatGeometry(); const a = new THREE.InstancedBufferAttribute(new Float32Array([0, 0.03]), 2); geo.setAttribute('aSwim', a);
    const m = new THREE.InstancedMesh(geo, water.patch(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, alphaTest: 0.5, side: THREE.DoubleSide }), { caustics: true, swim: true }), 1);
    m.setMatrixAt(0, new THREE.Matrix4()); parts.push(m); g.add(m);
  } else {
    const a = new THREE.InstancedBufferAttribute(new Float32Array([0, 0.06]), 2);
    const b = fishGeometry(shape); b.setAttribute('aSwim', a); const c = cardGeometry(); c.setAttribute('aSwim', a);
    const bm = new THREE.InstancedMesh(b, water.patch(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.12 }), { caustics: true, swim: true, causticStrength: 0.8 }), 1);
    const cm = new THREE.InstancedMesh(c, water.patch(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, alphaTest: 0.5, side: THREE.DoubleSide }), { swim: true }), 1);
    for (const m of [bm, cm]) { m.setMatrixAt(0, new THREE.Matrix4()); m.frustumCulled = false; parts.push(m); g.add(m); }
  }
  g.scale.setScalar(length);
  const attr = parts[0].geometry.attributes.aSwim;
  g.userData.swim = attr; g.userData.length = length;
  g.userData.setSwim = (phase, amp) => { attr.array[0] = phase; attr.array[1] = amp; attr.needsUpdate = true; };
  return g;
}
