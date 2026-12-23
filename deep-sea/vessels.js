// Kayak, skiff, center console and Kona sportfisher, built in code.
// Local frame: bow toward -z, stern toward +z, deck up +y, waterline y = 0.
import * as THREE from 'three';

const M = (c, r = .55, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide });
const WHITE = M('#f3f5f4', .35), OFF = M('#d9dcd8', .6), DARK = M('#1b232b', .5), BLUE = M('#0d3a6e', .35), STEEL = M('#c9d1d6', .2, .9), GLASS = M('#0b1a24', .08, .3), TEAK = M('#a97a4d', .7), BLACK = M('#111', .6), YELLOW = M('#ffc61a', .4), RED = M('#c8372d', .5);
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r1, r2, h, m, s = 12) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m);
const pole = (a, b, r, m) => { const v = new THREE.Vector3().subVectors(b, a), c = cyl(r, r, v.length(), m, 8); c.position.copy(a).addScaledVector(v, .5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); return c };

// Lofted hull. pointy: both ends pointed (kayak). Returns {hull, deckY(t), halfW(t)}
function hull(len, beam, fb, draft, o = {}) {
  const st = 28, half = beam / 2, pos = [], idx = [];
  const wAt = t => { // t 0 = stern, 1 = bow
    let w = t < .55 ? 1 : Math.pow(Math.cos((t - .55) / .45 * Math.PI / 2), .75);
    if (o.pointy && t < .3) w *= Math.pow(Math.sin(t / .3 * Math.PI / 2), .7);
    if (!o.pointy) w *= .86 + .14 * Math.min(1, t * 5);
    return Math.max(w, .02) * half;
  };
  const sheer = t => fb + (o.bowRise || .25) * Math.pow(t, 2.2);
  const keel = t => -draft * (t < .7 ? 1 : 1 - (t - .7) / .3 * .85) * (o.pointy ? Math.min(1, t * 4) : 1);
  const prof = (t, w) => { const k = keel(t), s = sheer(t), v = o.vee ?? .35; return [[0, k], [w * .55, k + (s - k) * v * .3], [w * .92, k + (s - k) * .45], [w, s * .7], [w * .97, s]] };
  const np = 5;
  for (let i = 0; i <= st; i++) {
    const t = i / st, z = (.5 - t) * len, w = wAt(t), P = prof(t, w);
    for (const s of [-1, 1]) for (const [x, y] of P) pos.push(s * x, y, z);
  }
  const per = np * 2;
  for (let i = 0; i < st; i++) for (const side of [0, 1]) for (let j = 0; j < np - 1; j++) {
    const a = i * per + side * np + j, b = a + per;
    if (side) idx.push(a, b, a + 1, a + 1, b, b + 1); else idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  // transom
  if (!o.pointy) for (let j = 0; j < np - 1; j++) { const a = j, b = np + j; idx.push(a, b, a + 1, a + 1, b, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, o.mat || WHITE); mesh.castShadow = true;
  // deck
  const sh = new THREE.Shape(); const N = 30;
  for (let i = 0; i <= N; i++) { const t = i / N; i ? sh.lineTo(wAt(t) * .97, -(.5 - t) * len) : sh.moveTo(wAt(t) * .97, -(.5 - t) * len) }
  for (let i = N; i >= 0; i--) { const t = i / N; sh.lineTo(-wAt(t) * .97, -(.5 - t) * len) }
  const dk = new THREE.Mesh(new THREE.ShapeGeometry(sh), o.deck || OFF); dk.rotation.x = -Math.PI / 2; dk.position.y = fb * (o.deckK ?? .82);
  const grp = new THREE.Group(); grp.add(mesh, dk);
  // boot stripe
  if (o.stripe) { const s2 = mesh.clone(); s2.material = o.stripe; s2.scale.set(1.004, .14, 1.002); s2.position.y = fb * .52; grp.add(s2) }
  return { grp, wAt, sheer, deckY: fb * (o.deckK ?? .82) };
}

export function angler(o = {}) {
  const g = new THREE.Group(), skin = M(o.skin || '#8d5f40', .7), shirt = M(o.shirt || '#1f5d6c', .8), pants = M(o.pants || '#2f343b', .9);
  const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 12), m);
  const seated = !!o.seated;
  if (seated) { const th = cap(.09, .35, pants); th.rotation.x = Math.PI / 2; th.position.set(-.12, .28, -.2); g.add(th); const t2 = th.clone(); t2.position.x = .12; g.add(t2); const sh = cap(.08, .3, pants); sh.position.set(-.12, .12, -.42); g.add(sh); const s2 = sh.clone(); s2.position.x = .12; g.add(s2) }
  else { const l = cap(.09, .62, pants); l.position.set(-.12, .45, 0); g.add(l); const l2 = l.clone(); l2.position.x = .12; g.add(l2) }
  const tor = cap(.2, .38, shirt); tor.position.y = seated ? .55 : 1.12; tor.scale.z = .75; g.add(tor);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), skin); head.position.y = seated ? .98 : 1.55; g.add(head);
  const hat = cyl(.13, .14, .08, M(o.hat || '#e8e2d0', .8)); hat.position.y = head.position.y + .1; g.add(hat);
  const brim = cyl(.25, .25, .015, M(o.hat || '#e8e2d0', .8), 20); brim.position.y = head.position.y + .065; g.add(brim);
  for (const s of [-1, 1]) { const a = cap(.06, .42, skin); a.position.set(s * .2, tor.position.y + .05, -.22); a.rotation.x = -1.15; g.add(a) }
  g.userData.hands = new THREE.Vector3(0, tor.position.y - .02, -.45);
  return g;
}

export function buildVessel(id) {
  const grp = new THREE.Group(); let d;
  const U = { id, rodBase: new THREE.Vector3(), anglerFace: 'stern', len: 4, beam: 1, outriggers: [], camDeck: new THREE.Vector3(), camBridge: new THREE.Vector3(), stern: 2, wakeSize: [4, 1] };
  if (id === 'kayak') {
    d = hull(4.1, .86, .32, .12, { pointy: true, mat: YELLOW, deck: M('#f2b400', .5), bowRise: .12, vee: .2, deckK: .7 });
    grp.add(d.grp);
    const seat = box(.5, .08, .5, BLACK); seat.position.set(0, .25, .25); grp.add(seat);
    const back = box(.48, .35, .06, BLACK); back.position.set(0, .45, .52); back.rotation.x = -.25; grp.add(back);
    const a = angler({ seated: true, shirt: '#1a6f7e' }); a.position.set(0, .22, .3); grp.add(a);
    U.angler = a; U.anglerFace = 'bow';
    // paddle across the bow, pedal drive fins below
    const pad = pole(new THREE.Vector3(-1.1, .36, -.55), new THREE.Vector3(1.1, .36, -.55), .018, BLACK); grp.add(pad);
    for (const s of [-1, 1]) { const b = box(.16, .03, .4, BLACK); b.position.set(s * 1.15, .36, -.55); b.rotation.y = Math.PI / 2; grp.add(b) }
    const crate = box(.4, .3, .35, M('#2a2f36', .8)); crate.position.set(0, .4, 1.2); grp.add(crate);
    U.rodBase.set(.05, .78, -.15); U.len = 4.1; U.beam = .86; U.camDeck.set(0, 1.9, 3.4); U.camBridge.set(2.6, 4.5, 5.5); U.stern = 2.05; U.wakeSize = [4.1, .9];
  } else if (id === 'skiff') {
    d = hull(5.2, 2, .78, .3, { stripe: BLUE });
    grp.add(d.grp);
    const ob = box(.5, .9, .45, BLACK); ob.position.set(0, .55, 2.75); grp.add(ob);
    const cowl = box(.55, .4, .6, M('#e6e8ea', .3)); cowl.position.set(0, 1.15, 2.78); grp.add(cowl);
    const cons = box(.7, .85, .6, WHITE); cons.position.set(0, d.deckY + .42, -.2); grp.add(cons);
    const ws = box(.72, .3, .05, GLASS); ws.position.set(0, d.deckY + 1, -.45); ws.rotation.x = -.4; grp.add(ws);
    const a = angler({ shirt: '#22607a' }); a.position.set(0, d.deckY, 1.6); a.rotation.y = Math.PI; grp.add(a); U.angler = a;
    U.rodBase.set(.1, d.deckY + .95, 2.0); U.len = 5.2; U.beam = 2; U.camDeck.set(.9, d.deckY + 2.1, -1.4); U.camBridge.set(2, 6, -5); U.stern = 2.6; U.wakeSize = [5.2, 2];
  } else if (id === 'console') {
    d = hull(7.6, 2.6, 1.05, .45, { stripe: BLUE, bowRise: .4 });
    grp.add(d.grp);
    for (const s of [-1, 1]) { const ob = box(.55, 1.1, .5, M('#e9ecee', .3)); ob.position.set(s * .55, .8, 4.0); grp.add(ob) }
    const cons = box(1.1, 1.1, .9, WHITE); cons.position.set(0, d.deckY + .55, -.6); grp.add(cons);
    const ws = box(1.12, .45, .05, GLASS); ws.position.set(0, d.deckY + 1.3, -1.05); ws.rotation.x = -.35; grp.add(ws);
    const top = box(1.9, .08, 2.1, WHITE); top.position.set(0, d.deckY + 2.35, -.4); grp.add(top);
    for (const [x, z] of [[-.85, -1.3], [.85, -1.3], [-.85, .5], [.85, .5]]) grp.add(pole(new THREE.Vector3(x, d.deckY, z), new THREE.Vector3(x, d.deckY + 2.33, z), .03, STEEL));
    for (const s of [-1, 1]) { const b = new THREE.Vector3(s * .85, d.deckY + 2.3, -.3), t = new THREE.Vector3(s * 4.6, d.deckY + 4.6, 2.8); grp.add(pole(b, t, .025, STEEL)); U.outriggers.push(t) }
    const a = angler({ shirt: '#d9822b' }); a.position.set(0, d.deckY, 2.6); a.rotation.y = Math.PI; grp.add(a); U.angler = a;
    U.rodBase.set(.1, d.deckY + .95, 3.0); U.len = 7.6; U.beam = 2.6; U.camDeck.set(1.1, d.deckY + 2.2, .2); U.camBridge.set(0, d.deckY + 3.6, -1.2); U.stern = 3.8; U.wakeSize = [7.6, 2.6];
  } else {
    d = hull(11.6, 4.2, 1.6, .9, { stripe: BLUE, bowRise: .6, deckK: .72 });
    grp.add(d.grp);
    const dy = d.deckY;
    const cab = box(3.6, 1.5, 4.6, WHITE); cab.position.set(0, dy + .75, -1.6); grp.add(cab);
    for (const s of [-1, 1]) { const w = box(.03, .5, 3.2, GLASS); w.position.set(s * 1.81, dy + 1.05, -1.7); grp.add(w) }
    const fw = box(3.4, .55, .05, GLASS); fw.position.set(0, dy + 1.05, .71); grp.add(fw);
    const fb = box(3.4, .12, 3.6, WHITE); fb.position.set(0, dy + 1.56, -1.4); grp.add(fb);
    const helm = box(1.4, .8, .5, WHITE); helm.position.set(0, dy + 2.0, -1.9); grp.add(helm);
    const rail = [[-1.6, -3.1], [1.6, -3.1], [1.6, .3], [-1.6, .3]];
    for (const [x, z] of rail) grp.add(pole(new THREE.Vector3(x, dy + 1.6, z), new THREE.Vector3(x, dy + 2.5, z), .025, STEEL));
    const tt = box(3.2, .06, 2.2, M('#e6e9eb', .4)); tt.position.set(0, dy + 3.6, -1.8); grp.add(tt);
    for (const [x, z] of [[-1.4, -2.8], [1.4, -2.8], [-1.4, -.8], [1.4, -.8]]) grp.add(pole(new THREE.Vector3(x, dy + 1.6, z), new THREE.Vector3(x, dy + 3.6, z), .035, STEEL));
    for (const s of [-1, 1]) { const b = new THREE.Vector3(s * 1.75, dy + 1.4, -.9), t = new THREE.Vector3(s * 7.5, dy + 7.4, 3.5); grp.add(pole(b, t, .035, STEEL)); U.outriggers.push(t) }
    // cockpit: teak covering boards, fighting chair, rod holders
    const cb = box(4, .05, 4.2, TEAK); cb.position.set(0, dy + .02, 3.3); grp.add(cb);
    const ped = cyl(.12, .16, .55, STEEL); ped.position.set(0, dy + .28, 3.3); grp.add(ped);
    const seat = box(.75, .14, .7, M('#e9e3d2', .6)); seat.position.set(0, dy + .6, 3.3); grp.add(seat);
    const bk = box(.75, .7, .12, M('#e9e3d2', .6)); bk.position.set(0, dy + .95, 2.95); grp.add(bk);
    const foot = box(.6, .05, .35, STEEL); foot.position.set(0, dy + .45, 4.2); foot.rotation.x = .5; grp.add(foot);
    const a = angler({ seated: true, shirt: '#2a7a3b' }); a.position.set(0, dy + .6, 3.35); a.rotation.y = Math.PI; grp.add(a); U.angler = a;
    for (const s of [-1, 1]) for (const z of [2.2, 4.6]) { const rh = cyl(.03, .03, .35, STEEL); rh.position.set(s * 1.95, dy + .5, z); grp.add(rh) }
    U.rodBase.set(0, dy + .72, 3.75); U.len = 11.6; U.beam = 4.2; U.camDeck.set(1.6, dy + 2.6, .6); U.camBridge.set(0, dy + 3.2, -1.5); U.stern = 5.8; U.wakeSize = [11.6, 4.2];
  }
  grp.userData = U; U.deckY = d.deckY;
  grp.traverse(o => { if (o.isMesh) o.castShadow = true });
  return grp;
}

// a far-off kayaker for company over the reef
export function paddler() {
  const v = buildVessel('kayak');
  const p = pole(new THREE.Vector3(-1.1, .9, -.1), new THREE.Vector3(1.1, .5, -.1), .02, BLACK);
  v.add(p); v.userData.paddle = p; return v;
}
