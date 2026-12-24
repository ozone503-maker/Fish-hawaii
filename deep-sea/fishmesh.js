// 3D offshore fish: a lofted body with each species' real shape, fins, and a texture painted from
// its real colours and markings. A real photo dropped in /deep-sea/art/fish/<id>.png (side view,
// head left, transparent background) replaces the painted skin. Shared-ready for spearfishing.
import * as THREE from 'three';
import { SPECIES } from './species.js';

const TAU = Math.PI * 2;
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };

// half-height of the body along its length (u: 0 = snout, 1 = tail tip), as a share of length
const SHAPES = {
  tuna: { h: u => u < .9 ? .135 * Math.pow(Math.sin(Math.PI * Math.min(1, u / .92) ** .78), .85) + .006 : .012, w: .78, c: u => -.01 * Math.sin(Math.PI * u), tail: .3, nose: 0 },
  marlin: { h: u => u < .2 ? .006 + .02 * sm(.12, .2, u) : u < .9 ? .1 * Math.pow(Math.sin(Math.PI * (u - .2) / .72), .8) + .01 : .01, w: .55, c: u => u < .2 ? .01 : 0, tail: .26, nose: .2 },
  mahi: { h: u => u < .06 ? .05 + 1.1 * u : u < .9 ? .118 * Math.pow(1 - (u - .06) / .86, .9) + .012 : .012, w: .36, c: u => .02 * (1 - u), tail: .26, nose: 0 },
  ono: { h: u => u < .14 ? .012 + .4 * u : u < .88 ? .068 - .03 * (u - .14) : .012, w: .58, c: () => 0, tail: .2, nose: 0 }
};

export function paintFish(f, W = 1024, H = 256) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const L = f.look;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, L.back); g.addColorStop(.38, L.back); g.addColorStop(.55, L.side); g.addColorStop(.7, L.belly); g.addColorStop(1, L.belly);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // speckle so it isn't flat paint
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2) }
  x.globalCompositeOperation = 'source-over';
  if (L.bars) { // marlin and ono bars
    x.strokeStyle = L.bars; x.lineCap = 'round';
    for (let i = 0; i < L.nbars; i++) {
      const u = (f.bill ? .25 : .15) + i / L.nbars * (f.bill ? .6 : .72);
      x.globalAlpha = f.bill ? .55 : .7; x.lineWidth = f.bill ? 9 : 11;
      x.beginPath(); x.moveTo(u * W, H * .12); x.quadraticCurveTo(u * W + 8, H * .4, u * W - 4, H * (f.bill ? .66 : .62)); x.stroke();
    }
    x.globalAlpha = 1;
  }
  if (L.stripe) { // ʻahi gold band
    const sg = x.createLinearGradient(0, H * .36, 0, H * .48); sg.addColorStop(0, 'rgba(232,194,58,0)'); sg.addColorStop(.5, 'rgba(232,194,58,.75)'); sg.addColorStop(1, 'rgba(232,194,58,0)');
    x.fillStyle = sg; x.fillRect(W * .12, H * .36, W * .75, H * .12);
  }
  if (L.bellyStripes) { // aku belly stripes
    x.strokeStyle = L.bellyStripes; x.globalAlpha = .55; x.lineWidth = 5;
    for (let i = 0; i < 5; i++) { const y = H * (.6 + i * .07); x.beginPath(); x.moveTo(W * .18, y); x.quadraticCurveTo(W * .5, y + 6, W * .86, y - 6); x.stroke() }
    x.globalAlpha = 1;
  }
  if (L.wavy) { // kawakawa back lines
    x.strokeStyle = L.wavy; x.lineWidth = 6; x.globalAlpha = .8;
    for (let i = 0; i < 16; i++) { const u = .3 + i * .036; x.beginPath(); x.moveTo(u * W, H * .08); for (let k = 0; k < 5; k++) x.lineTo(u * W + (k % 2 ? 14 : -6), H * (.1 + k * .065)); x.stroke() }
    x.globalAlpha = 1;
  }
  if (L.spots) { x.fillStyle = 'rgba(20,20,30,.6)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(W * (.26 + i * .03), H * (.62 + (i % 2) * .05), 5, 0, TAU); x.fill() } }
  if (L.dots) { x.fillStyle = L.dots; x.globalAlpha = .5; for (let i = 0; i < 160; i++) { x.beginPath(); x.arc(W * (.08 + Math.random() * .8), H * (.15 + Math.random() * .5), 2 + Math.random() * 3, 0, TAU); x.fill() } x.globalAlpha = 1 }
  // eye
  const eu = f.bill ? .235 : L.shape === 'mahi' ? .07 : L.shape === 'ono' ? .085 : .1;
  x.fillStyle = '#e9e2c8'; x.beginPath(); x.ellipse(eu * W, H * .5, 14, 18, 0, 0, TAU); x.fill();
  x.fillStyle = '#05070a'; x.beginPath(); x.ellipse(eu * W, H * .5, 9, 12, 0, 0, TAU); x.fill();
  x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(eu * W - 3, H * .5 - 4, 3, 0, TAU); x.fill();
  // gill line
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 4; x.beginPath(); x.arc((eu + .07) * W, H * .5, 50, -1.1, 1.1); x.stroke();
  return cv;
}

const photos = {};
export function loadPhoto(id, url) {
  if (photos[id]) return photos[id];
  photos[id] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = url });
  return photos[id];
}

function finMat(col) { return new THREE.MeshStandardMaterial({ color: col, roughness: .5, metalness: .2, side: THREE.DoubleSide, transparent: true, opacity: .95 }) }
function shapeMesh(pts, mat) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); return new THREE.Mesh(new THREE.ShapeGeometry(s), mat) }

// Build a fish len metres long. Returns a group facing +x (head at +x) with a swim uniform.
export function fishMesh(id, len, env) {
  const f = SPECIES[id], L = f.look, S = SHAPES[L.shape];
  const tex = new THREE.CanvasTexture(paintFish(f)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const seg = 56, ring = 18, pos = [], uv = [], idx = [];
  const body = 1 - S.tail * .35; // body ends where the tail starts
  for (let i = 0; i <= seg; i++) {
    const u = i / seg * body;
    const hh = Math.max(S.h(u), .003), cy = S.c(u), hw = hh * S.w * (u < .06 ? .4 + .6 * u / .06 : 1);
    for (let j = 0; j <= ring; j++) {
      const a = j / ring * TAU, y = cy + hh * Math.cos(a), z = hw * Math.sin(a);
      pos.push((.5 - u) * len, y * len, z * len);
      uv.push(u, .5 + .48 * Math.cos(a));
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const a = i * (ring + 1) + j, b = a + ring + 1; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const sw = { uPh: { value: 0 }, uAmp: { value: .05 }, uLen: { value: len } };
  const hook = sh => {
    Object.assign(sh.uniforms, sw);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPh,uAmp,uLen;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fu=clamp(.5-transformed.x/uLen,0.,1.);transformed.z+=uAmp*uLen*fu*fu*sin(uPh-fu*5.);');
  };
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .32, metalness: .35, envMap: env || null, envMapIntensity: 1.1 });
  mat.onBeforeCompile = hook;
  const bodyM = new THREE.Mesh(g, mat);
  const grp = new THREE.Group(), inner = new THREE.Group(); grp.add(inner); inner.add(bodyM);
  const fm = finMat(L.fin); fm.onBeforeCompile = hook;
  const X = u => (.5 - u) * len, Y = v => v * len;
  // tail: lunate fork
  const tu = body - .01, ts = S.tail;
  const tail = shapeMesh([[X(tu), Y(.01)], [X(tu + ts * .55), Y(ts * .9)], [X(tu + ts * .48), Y(ts * .55)], [X(tu + ts * .14), Y(0)], [X(tu + ts * .48), Y(-ts * .55)], [X(tu + ts * .55), Y(-ts * .9)], [X(tu), Y(-.01)]], fm);
  inner.add(tail);
  // dorsal and anal fins
  const top = u => S.c(u) + S.h(u);
  if (L.shape === 'mahi') {
    const pts = [[X(.06), Y(top(.06))]]; for (let u = .08; u <= .86; u += .04) pts.push([X(u), Y(top(u) + .05 * (1 - u * .6))]); pts.push([X(.86), Y(top(.86))]);
    inner.add(shapeMesh(pts, fm));
    const an = [[X(.45), Y(-S.h(.45))]]; for (let u = .45; u <= .86; u += .05) an.push([X(u), Y(-S.h(u) - .045)]); an.push([X(.86), Y(-S.h(.86))]);
    inner.add(shapeMesh(an, fm));
  } else if (L.shape === 'marlin') {
    const dh = L.tallDorsal ? .2 : .13;
    inner.add(shapeMesh([[X(.27), Y(top(.27))], [X(.3), Y(top(.3) + dh)], [X(.36), Y(top(.36) + dh * .55)], [X(.55), Y(top(.55) + .02)], [X(.62), Y(top(.62))]], fm));
    inner.add(shapeMesh([[X(.55), Y(-S.h(.55))], [X(.6), Y(-S.h(.6) - .07)], [X(.66), Y(-S.h(.66))]], fm));
    // bill
    const bill = new THREE.Mesh(new THREE.ConeGeometry(.012 * len, .2 * len, 8), new THREE.MeshStandardMaterial({ color: '#0d1a33', roughness: .5 }));
    bill.rotation.z = -Math.PI / 2; bill.position.set(X(.1), Y(.012), 0); inner.add(bill);
  } else {
    const long = L.longFins ? 1 : 0;
    inner.add(shapeMesh([[X(.3), Y(top(.3))], [X(.34), Y(top(.34) + .07)], [X(.42), Y(top(.42))]], fm));
    inner.add(shapeMesh([[X(.5), Y(top(.5))], [X(.53), Y(top(.53) + .06 + long * .1)], [X(.6), Y(top(.6))]], fm));
    inner.add(shapeMesh([[X(.52), Y(-S.h(.52))], [X(.55), Y(-S.h(.55) - .06 - long * .1)], [X(.62), Y(-S.h(.62))]], fm));
    // finlets
    for (let k = 0; k < 7; k++) { const u = .64 + k * .035; inner.add(shapeMesh([[X(u), Y(top(u))], [X(u + .012), Y(top(u) + .02)], [X(u + .025), Y(top(u))]], fm)); inner.add(shapeMesh([[X(u), Y(-S.h(u))], [X(u + .012), Y(-S.h(u) - .02)], [X(u + .025), Y(-S.h(u))]], fm)) }
  }
  // pectorals
  const pl = L.longFins ? .22 : .12;
  for (const s of [-1, 1]) {
    const pf = shapeMesh([[0, 0], [-pl * len, -.04 * len], [-pl * .8 * len, -.06 * len]], fm);
    pf.position.set(X(f.bill ? .3 : .2), Y(-.02), s * S.w * .1 * len); pf.rotation.y = s * .5; inner.add(pf);
  }
  grp.userData = { sw, len, tex, mat };
  // swap in a real photo if one is in the repo
  loadPhoto(id, `/deep-sea/art/fish/${id}.png`).then(im => {
    if (!im) return; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const x = cv.getContext('2d');
    x.drawImage(paintFish(f), 0, 0); x.drawImage(im, 0, 0, 1024, 256);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; mat.map = t; mat.needsUpdate = true;
  });
  return grp;
}

export function disposeFish(o) { if (!o) return; o.traverse(c => { if (c.isMesh) { c.geometry.dispose(); if (c.material.map) c.material.map.dispose(); c.material.dispose() } }); o.parent?.remove(o) }
