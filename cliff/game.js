// Cliff jumping on fishhawaii.space/cliff, its own unlisted page beside the Fish Hawaii games.
// One jump spot per record in /cliff/jumps.json. The scene, the drop, the pool and the way back up are built from it,
// so Hawaii cliffs and waterfalls plug in as new records. Freshwater river pool: current, no swell, no salt.
// Its own crew: Gavin, Jessie, Jason, 4Waze, Rich and Ipo (portraits in /cliff/art, from the BroBots fighter art).
// Shared with the Fish Hawaii games: Ipo's 3D model and Rich's voice clips, and the Kudoken balance (kalae-v1 .kdu).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const $ = id => document.getElementById(id);
const ROOT = location.pathname.replace(/\/cliff(\/.*)?$/, '/') || '/';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const wrapA = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI };
function h2(i, j) { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }
function vn(x, y) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v) }
function fbm(x, y, o = 4) { let s = 0, a = .5; for (let k = 0; k < o; k++) { s += a * vn(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5 } return s }
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 };

/* =================== DATA =================== */
const FALLBACK = { spots: [{ id: 'wailuku', name: 'Wailuku River', district: 'Hilo, Hawaiʻi Island', modes: { jump: { heightFt: 18, poolDepthFt: 15, water: 'river' } }, cond: { current: [.2, .8], waterTempF: [62, 70] }, look: {} }] };
let DATA = FALLBACK;
try { const r = await fetch(ROOT + 'cliff/jumps.json', { cache: 'no-cache' }); if (r.ok) DATA = await r.json() } catch (e) { }
const qs = new URLSearchParams(location.search);
const SPOT = DATA.spots.find(s => s.id === qs.get('spot')) || DATA.spots[0];
const JM = SPOT.modes.jump, LOOK = SPOT.look || {};
const H = (JM.heightFt || 18) * .3048, D = (JM.poolDepthFt || 15) * .3048;
const OPEN = !!LOOK.open, FALLS = LOOK.falls !== false && !OPEN;   // open = sea in front instead of a far bank; falls false = no waterfall
const WL = Object.assign({ clear: .14, alpha: .16, under: '#0b4430', swell: 0, moss: 0, light: 1.25, fog: '#c4d6d8', foliage: 1, vines: 1 }, LOOK.waterLook || {}, LOOK.mood || {});
$('spotChip').querySelector('b').textContent = SPOT.name; $('spotChip').querySelector('small').textContent = SPOT.district;
document.title = 'BIG ASS CLIFF JUMPAH';
document.querySelectorAll('#spotPick a').forEach(a => a.classList.toggle('on', a.dataset.s === SPOT.id));

// today's river, rolled from the date so everyone gets the same day (summer swimming season)
const DAY = new Date(), dayKey = DAY.getFullYear() * 1000 + Math.floor((DAY - new Date(DAY.getFullYear(), 0, 0)) / 864e5);
seed = dayKey % 2147483646 + 1; rnd(); rnd();
const C = SPOT.cond || {};
const TODAY = { tempF: Math.round(lerp(...(C.waterTempF || [62, 70]), rnd())), cur: +lerp(...(C.current || [.2, .8]), rnd() * .75).toFixed(2) };
TODAY.flow = TODAY.cur < .45 ? 'slow and clear' : TODAY.cur < .8 ? 'moving' : 'pushy';
seed = (Date.now() % 100000) + 7;

/* =================== SAVE (shared Kudoken balance lives in kalae-v1) =================== */
const SK = 'fishhawaii-cliff';
const S = Object.assign({ who: 'jessie', snd: true, vo: 'on', slow: 'normal', cam: 'auto', best: 0, bestSession: 0, jumps: 0 }, (() => { try { return JSON.parse(localStorage.getItem(SK) || '{}') } catch (e) { return {} } })());
const persist = () => { try { localStorage.setItem(SK, JSON.stringify(S)) } catch (e) { } };
function addKdu(n) { if (!n) return; try { const s = JSON.parse(localStorage.getItem('kalae-v1') || 'null') || {}; s.kdu = (s.kdu || 0) + n; localStorage.setItem('kalae-v1', JSON.stringify(s)) } catch (e) { } }

/* =================== RENDERER / SCENE =================== */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
const MOB = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || innerWidth < 900;   // phones get a lighter load: fewer pixels, smaller shadows, no light rays
// show any script error on screen instead of freezing silently, so a phone tester can read it out
function showErr(e) { try { if (window.__errShown) return; window.__errShown = 1; const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#300;color:#fdd;font:12px/1.3 system-ui;padding:8px;border-radius:8px;pointer-events:none'; d.textContent = 'Game error: ' + ((e && (e.message || e.reason && e.reason.message)) || e); document.body.append(d) } catch (_) { } }
addEventListener('error', e => showErr(e.error || e)); addEventListener('unhandledrejection', e => showErr(e.reason || e));
renderer.setPixelRatio(Math.min(devicePixelRatio, MOB ? 1.25 : 1.75)); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const FOG = { color: new THREE.Color(WL.fog), near: WL.fogNear || 70, far: WL.fogFar || 330 };
scene.fog = new THREE.Fog(FOG.color, FOG.near, FOG.far);
const cam = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, .05, 900);
function resize() { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .8 ? 66 : 55; cam.updateProjectionMatrix() }
addEventListener('resize', resize); resize();

const SUN = v3(22, 48, -40).normalize();
scene.add(new THREE.HemisphereLight('#e3f0fb', '#7a6a48', WL.light));   // bright Hawaiian daylight
const sun = new THREE.DirectionalLight('#fff3de', 3.2); sun.position.copy(SUN).multiplyScalar(80); sun.castShadow = true;
sun.shadow.mapSize.set(MOB ? 1024 : 2048, MOB ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 200 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
scene.add(sun, sun.target);

/* sky dome with soft clouds */
{
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: SUN } },
    vertexShader: `varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader: `varying vec3 vD;uniform vec3 uSun;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
    float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.02;a*=.5;}return s;}
    void main(){vec3 d=normalize(vD);float y=max(d.y,0.);
      vec3 c=mix(vec3(.80,.88,.92),vec3(.28,.52,.82),pow(y,.55));
      float s=max(dot(d,uSun),0.);c+=vec3(1.,.9,.7)*(pow(s,600.)*8.+pow(s,8.)*.25);
      vec2 p=d.xz/(d.y+.12)*1.6;float cl=smoothstep(.55,.85,fb(p+vec2(3.,1.)))*smoothstep(.02,.25,d.y);
      c=mix(c,vec3(.97,.97,.96),cl*.85);
      if(d.y<0.)c=vec3(.55,.62,.6);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), m); sky.frustumCulled = false; scene.add(sky);
}

/* =================== TERRAIN: the basalt dome, the far wall, the pool =================== */
// River runs toward +x. The jump rock is on the +z side, its face looking at the pool toward -z.
// Whitewater pours in through a notch upstream (-x), rapids spill past the rock downstream (+x).
const JX = 0;                                    // where the jumper launches
const WIDE = !!JM.swing;   // the rope swing throws you far: its river is wider, so a normal or strong swing lands in deep water
const POOL = WIDE ? { x: 3, z: -9.5, rx: 11, rz: 8.5 } : { x: 3, z: -7.5, rx: 10, rz: 6.5 };    // the round pool
function topNear(x) {                             // height of the dome's lip along the river
  const dome = H * (1 - .45 * sstep(4, 12, Math.abs(x - 1)) ) - .25 * sstep(0, 5, Math.abs(x - JX));
  const up = lerp(1.6, dome, sstep(-15, -9, x)), down = lerp(dome, .75, sstep(7, 13.5, x));
  return x < 1 ? up : down;
}
function baseNear(x) { return -3.6 * sstep(-10, -15, x) + 1.2 * sstep(12, 20, x) }   // walls pinch in upstream at the notch
function baseFar(x) { if (OPEN) return -140; return (WIDE ? -18.5 : -16) + 8.5 * sstep(-10, -15, x) - 5 * sstep(10, 22, x) }
function topFar(x) { return 1.5 + .6 * fbm(x * .08, 3) - .5 * sstep(10, 20, x) + .6 * sstep(-10, -15, x) }
function colOff(x, y, s) {                         // rough black lava: lumpy blocks and knobs, like the Wailuku gorge
  return (fbm(x * .32 + s * 7.3, y * .38 + s) - .45) * 1.25 + (fbm(x * 1.4 + 3 + s, y * 1.6 + 11) - .45) * .6 + (vn(x * 4.1 + s, y * 4.3) - .5) * .15;
}
function edgeNear(x, y) {
  const t = topNear(x); let z = baseNear(x) + colOff(x, y, 0);
  const nx = x - (JX - 1.8); if (Math.abs(nx) < .6 && y > t - 3.2) z += Math.pow(1 - Math.abs(nx) / .6, .7) * sstep(t - 3.2, t - .4, y) * 1.5; // the split in the lip
  z += .55 * sstep(t - 1.6, t, y) * sstep(0, 1, 1);             // rounded top rolls back
  z -= .8 * Math.exp(-((x + 5) ** 2) / 10) * Math.exp(-((y - .6) ** 2) / 2.5);  // the bulge low on the face
  return z;
}
function edgeFar(x, y) { return baseFar(x) - colOff(x, y, 9) - .35 * sstep(topFar(x) - .8, topFar(x), y) }
function bedH(x, z) {
  if (OPEN) return -D + 1.4 * sstep(-3, .5, z) + .35 * (fbm(x * .4, z * .4) - .5);   // open sea: deep right off the ledge
  const dx = (x - POOL.x) / POOL.rx, dz = (z - POOL.z) / POOL.rz, r = Math.sqrt(dx * dx + dz * dz);
  let d = lerp(D, 1.3, sstep(.35, 1.05, r));
  d = Math.max(d, 2.6 * Math.exp(-(((x + 11) / 3) ** 2 + ((z + 6) / 3) ** 2)));            // plunge hole under the inflow
  d = lerp(d, .45, sstep(11, 20, x));                                                    // rapids downstream
  d = lerp(d, .5, sstep(-13, -17, x));                                                   // the lip upstream
  return -d + .35 * (fbm(x * .4, z * .4) - .5);
}
const WATER_UP = .9;                               // the river above the notch sits this much higher

function vcol(geo, fn) { const P = geo.attributes.position, c = new Float32Array(P.count * 3), col = new THREE.Color(); for (let i = 0; i < P.count; i++) { fn(P.getX(i), P.getY(i), P.getZ(i), col, i); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)) }
const CL = k => new THREE.Color(k), _c = new THREE.Color();
const ROCK = CL(LOOK.rock || '#26231f'), ROCKL = CL(LOOK.rockLight || '#5b554c'), MOSS = CL('#4b6a2b'), GRASS = CL(LOOK.grass || '#c9a45c'), GREEN = CL(LOOK.green || '#7c8f45'), DIRT = CL(LOOK.path || '#a68c62'), WET = CL('#141311'), GRAVEL = CL(LOOK.bed || '#8a8072');
const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .06,   // wet black lava
  flatShading: true, side: THREE.DoubleSide });
const groundMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
// photo texture of the lava from Jessie's own Wailuku shot (cliff/art/lava-rock.jpg, 19 KB), laid over the rock colors
function rockUV(g, ax) { const P = g.attributes.position, uv = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { uv[i * 2] = (ax === 'x' ? P.getX(i) : P.getZ(i)) / 3.4; uv[i * 2 + 1] = P.getY(i) / 3.4 } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)) }
try { fetch(ROOT + 'cliff/art/lava-rock.jpg').then(r => r.ok ? r.blob() : null).then(b => b && createImageBitmap(b)).then(bm => { if (!bm) return; const t = bm.data ? new THREE.DataTexture(bm.data, bm.width, bm.height) : new THREE.Texture(bm); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; rockMat.map = t; rockMat.color.setScalar(1.25); rockMat.needsUpdate = true }).catch(() => { }) } catch (e) { }

function rockColor(x, y, z, top, col, s) {
  const l = fbm(x * .7 + s, y * .9 + z * .3);                                     // lichen and weathered grey
  col.copy(ROCK).lerp(ROCKL, sstep(.4, .72, l) * (.45 + .45 * sstep(-.5, top, y)));
  if (fbm(x * 1.3, y * 1.1 + 40) > .7 - WL.moss * .3 && y > .5) col.lerp(MOSS, .3 + WL.moss * .45);
  if (y < .35 && y > -.4) col.lerp(WET, .75); if (y < -.4) col.lerp(CL('#2a3428'), .5);
  col.multiplyScalar(.85 + .3 * h2(Math.floor(x * 3), Math.floor(y * 3)));
}
function buildFace(edge, top, x0, x1, side) {
  const nx = Math.round((x1 - x0) / .14), ny = 56, pos = [], idx = [];
  for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, t = top(x); for (let j = 0; j <= ny; j++) { const k = j / ny, y = lerp(-D - 1.5, t, 1 - (1 - k) * (1 - k) * .6 - .4 * (1 - k)); pos.push(x + (h2(i, j) - .5) * .05, y, edge(x, y)) } }
  for (let i = 0; i < nx; i++)for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, b = a + ny + 1; side > 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); rockUV(g, 'x');
  vcol(g, (x, y, z, col) => rockColor(x, y, z, top(x), col, side));
  const m = new THREE.Mesh(g, rockMat); m.castShadow = true; m.receiveShadow = false; scene.add(m); return m;
}
const faceNear = buildFace(edgeNear, topNear, -70, 70, 1);
const faceFar = buildFace(edgeFar, topFar, -70, 70, -1);

// path the jumpers wore into the top: from the shelf downstream, up and along to the run-up
const PATH = [[13.9, .1], [12.2, 1.5], [9, 2.8], [5, 3.2], [1.5, 3.1], [JX, 2.6], [JX, .3], [JX, 12]];
function pathDist(x, dz) { let best = 1e9; for (let k = 0; k < PATH.length - 1; k++) { const [ax, az] = PATH[k], [bx, bz] = PATH[k + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (dz - az) * vz) / (vx * vx + vz * vz), 0, 1); best = Math.min(best, Math.hypot(x - ax - vx * t, dz - az - vz * t)) } return best }
function landNear(x, dz) {
  const t = topNear(x);
  return t - .35 * (1 - sstep(0, 2.2, dz)) * sstep(-8, -2, x) * (1 - sstep(8, 12, x)) + .12 * (fbm(x * .5, dz * .5) - .5) * sstep(0, 2, dz) + sstep(9, 40, dz) * (10 + 8 * fbm(x * .03, dz * .03)) + sstep(4, 9, dz) * .6;
}
const groundY = (x, z) => landNear(x, z - edgeNear(x, topNear(x)));
{
  const xs = [], rows = [0, .04, .12, .25, .45, .7, 1, 1.4, 1.9, 2.5, 3.2, 4, 5, 6.3, 8, 10, 13, 17, 22, 28, 36, 46, 60, 80];
  for (let x = -260; x <= 260.001; x += Math.abs(x) < 70 ? .14 : .9) xs.push(x);   // carries on into the fog so the river never ends in empty space
  const pos = [], idx = [], nr = rows.length;
  xs.forEach(x => { const e = edgeNear(x, topNear(x)); rows.forEach(dz => pos.push(x, landNear(x, dz), e + dz)) });
  for (let i = 0; i < xs.length - 1; i++)for (let j = 0; j < nr - 1; j++) { const a = i * nr + j, b = a + nr; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  let k = 0; vcol(g, (x, y, z, col, i) => {
    const dz = rows[i % nr], top = topNear(x), bare = 1 - sstep(.8, 4.5 + 2 * fbm(x * .3, 5), dz);
    col.copy(GRASS).lerp(GREEN, sstep(.45, .75, fbm(x * .1, dz * .1)) * .6 + sstep(8, 20, dz) * .5);
    if (LOOK.trees === 'tropical' && !OPEN) col.lerp(fbm(x * .25, dz * .25) > .5 ? _c.set('#24461f') : _c.set('#3a6a2a'), sstep(5, 16, dz) * .8);
    rockColor(x, top, z, top, _c, 1); col.lerp(_c, bare);
    const p = pathDist(x, dz); if (p < .9) col.lerp(DIRT, (1 - p / .9) * .85);
    col.multiplyScalar(.9 + .2 * h2(Math.floor(x * 2), Math.floor(dz * 2)));
  });
  const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; scene.add(m);
}
// far side: low mossy basalt shelves, a gravel bar downstream, the hillside forest
function landFar(x, dz) { return topFar(x) + .15 * (fbm(x * .4, dz * .4) - .5) + sstep(6, 50, dz) * (16 + 10 * fbm(x * .02, dz * .02)) }
if (!OPEN) {
  const rows = [0, .1, .3, .6, 1, 1.6, 2.4, 3.4, 4.8, 6.5, 9, 12, 16, 22, 30, 42, 60, 85, 120], pos = [], idx = [], xs = [], nr = rows.length;
  for (let x = -260; x <= 260.001; x += Math.abs(x) < 70 ? .5 : 1.5) xs.push(x);
  xs.forEach(x => { const e = edgeFar(x, topFar(x)); rows.forEach(dz => pos.push(x, landFar(x, dz), e - dz)) });
  for (let i = 0; i < xs.length - 1; i++)for (let j = 0; j < nr - 1; j++) { const a = i * nr + j, b = a + nr; idx.push(a, b, a + 1, b, b + 1, a + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  vcol(g, (x, y, z, col, i) => { const dz = rows[i % nr]; col.copy(GREEN).lerp(GRASS, sstep(.4, .7, fbm(x * .15, dz * .15 + 9)) * .7); rockColor(x, topFar(x), z, topFar(x), _c, 2); col.lerp(_c, 1 - sstep(.3, 2.5, dz)); if (dz > 12) col.lerp(CL('#3e4a2c'), .6) });
  const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; scene.add(m);
}
// riverbed: rounded cobbles, darker in the deep pool
{
  const g = new THREE.PlaneGeometry(520, 34, 640, 90); g.rotateX(-Math.PI / 2); g.translate(0, 0, -8);
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, bedH(P.getX(i), P.getZ(i)) + .12 * (vn(P.getX(i) * 3, P.getZ(i) * 3) - .5));
  g.computeVertexNormals();
  vcol(g, (x, y, z, col) => { col.copy(GRAVEL).lerp(CL(LOOK.bed2 || '#5b5236'), fbm(x * .5, z * .5)).lerp(CL('#26302a'), sstep(-.5, -3.5, y) * .8).lerp(CL('#1e2220'), sstep(.55, .75, fbm(x * .9 + 4, z * .9)) * .6); col.multiplyScalar(.75 + .5 * vn(x * 4, z * 4)) });
  const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; scene.add(m);
}
// boulders: the rapids below the rock and a few around the pool rim
const boulderGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = v3(P.getX(i), P.getY(i), P.getZ(i)), k = .78 + .3 * vn(v.x * 2 + 5, v.y * 2 + v.z * 2); v.multiplyScalar(k); P.setXYZ(i, v.x, v.y * .7, v.z) } g.computeVertexNormals(); return g })();
{
  const list = [];
  seed = 42;
  for (let k = 0; k < 70; k++) { const x = 13 + rnd() * 30, z = lerp(baseFar(x) + 1.5, baseNear(x) - .5, rnd()), s = .4 + rnd() * 1.1; list.push([x, bedH(x, z) + s * .5, z, s]) }
  for (let k = 0; k < 18; k++) { const x = -22 - rnd() * 30, z = lerp(-9, -5, rnd()), s = .5 + rnd(); list.push([x, WATER_UP - .2 + s * .1, z, s]) }
  list.push([-13.5, .1, -5.2, 1.5], [-12.6, .2, -8.2, 1.3], [16.5, .2, -.8, 1.4]);
  const m = new THREE.InstancedMesh(boulderGeo, new THREE.MeshStandardMaterial({ color: '#26272a', roughness: .7, flatShading: true }), list.length);
  const o = new THREE.Object3D(); list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); o.scale.set(s * (1 + rnd() * .4), s * .8, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix) });
  m.castShadow = m.receiveShadow = true; scene.add(m);
}
// the climb-out shelf: a low flat slab at the foot of the rock, downstream
const SHELF = v3(13.4, .32, edgeNear(13.4, .3) - 1.1);
{
  const g = new THREE.CylinderGeometry(2.2, 2.6, 1, 9, 1); g.scale(1.3, 1, .85); const P = g.attributes.position; for (let i = 0; i < P.count; i++)P.setY(i, P.getY(i) + .08 * (h2(i, 4) - .5));
  g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#34302a', roughness: .9, flatShading: true })); m.position.set(SHELF.x, SHELF.y - .5, SHELF.z + .4); m.receiveShadow = m.castShadow = true; scene.add(m);
}

/* =================== WATER (fresh, flowing, green) =================== */
const WU = { uTime: { value: 0 }, uFlow: { value: TODAY.cur }, uSun: { value: SUN }, uDeep: { value: CL(LOOK.waterDeep || '#11484a') }, uShallow: { value: CL(LOOK.water || '#4f9c84') }, uFogC: { value: FOG.color }, uFogN: { value: FOG.near }, uFogF: { value: FOG.far }, uUp: { value: 0 }, uClear: { value: WL.clear }, uA: { value: WL.alpha }, uUnder: { value: CL(WL.under) }, uSwell: { value: WL.swell } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: WU, transparent: true, side: THREE.DoubleSide, depthWrite: false,
  vertexShader: `attribute float depth;attribute float rif;uniform float uTime,uUp,uSwell;varying vec3 vW;varying float vD,vR;
  void main(){vD=depth;vR=rif;vec4 w=modelMatrix*vec4(position,1.);
    w.y+=(sin(w.x*2.1-uTime*4.)*.012+sin(w.z*2.7+w.x*.7-uTime*3.)*.01)*(1.+rif*5.);
    w.y+=uSwell*(sin(uTime*.8+w.z*.12+w.x*.03)*.8+sin(uTime*1.3+w.x*.09)*.2);   // open sea: swells rise and drop along the cliff
    vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform float uTime,uFlow,uClear,uA;uniform vec3 uSun,uDeep,uShallow,uFogC,uUnder;uniform float uFogN,uFogF;varying vec3 vW;varying float vD,vR;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.07+vec2(1.7,9.2);a*=.5;}return s;}
  float Hf(vec2 p){float sp=uFlow*(1.+vR*3.5);vec2 o=vec2(uTime*sp,0.);return fb(p*1.6-o)*.6+fb(p*4.3-o*1.6+vec2(0.,uTime*.15))*.4;}
  void main(){vec2 p=vW.xz;float e=.05,st=.08+vR*1.1;
    vec3 N=normalize(vec3(Hf(p-vec2(e,0.))-Hf(p+vec2(e,0.)),2.*e/st,Hf(p-vec2(0.,e))-Hf(p+vec2(0.,e))));
    vec3 V=normalize(cameraPosition-vW);
    if(cameraPosition.y<vW.y-.02){float w=pow(clamp(-V.y,0.,1.),2.5);vec3 c=mix(uUnder*.6,uUnder*2.4+vec3(.25),w);gl_FragColor=vec4(c,.92);return;}
    if(!gl_FrontFacing)N=-N;
    float fr=.02+.24*pow(1.-clamp(dot(N,V),0.,1.),5.);
    vec3 R=reflect(-V,N);vec3 sky=mix(vec3(.5,.66,.6),vec3(.28,.46,.62),clamp(R.y,0.,1.));sky=mix(sky,vec3(.16,.24,.13),smoothstep(.05,.35,R.y)*.75);
    sky=mix(sky,vec3(.09,.1,.07),smoothstep(-9.,-.5,vW.z)*.85*smoothstep(.0,.5,R.y));   // the rock and the trees above it
    sky=mix(sky,vec3(.12,.16,.09),smoothstep(-11.,-15.,vW.z)*.7*smoothstep(.0,.5,R.y));
    float dk=1.-exp(-vD*uClear);vec3 body=mix(uShallow*1.2,uDeep,dk);
    float caus=smoothstep(.6,.95,fb(p*2.5+vec2(uTime*.3,0.)))*(1.-dk)*.25;body+=caus;
    float spec=pow(max(dot(R,uSun),0.),400.)*2.5;
    spec+=step(.82,fb(p*26.+vec2(uTime*1.1,uTime*.7)))*pow(max(dot(R,uSun),0.),5.)*2.2;   // sun sparkle
    float foam=smoothstep(.15,.6,vR)*smoothstep(.4,.7,fb(p*3.2-vec2(uTime*uFlow*4.,uTime*.4)));foam=max(foam,smoothstep(.12,.0,vD)*.5*fb(p*6.));
    vec3 c=mix(body,sky,fr)+spec;c=mix(c,vec3(.93,.96,.95),clamp(foam,0.,1.));
    float a=mix(uA,.9,dk);a=max(a,max(fr*.9,foam));
    float fd=length(cameraPosition-vW);c=mix(c,uFogC,smoothstep(uFogN,uFogF,fd));
    gl_FragColor=vec4(c,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
function waterPlane(x0, x1, z0, z1, y, nx, nz, rifFn) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const P = g.attributes.position, d = new Float32Array(P.count), r = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); d[i] = Math.max(0, y - bedH(x, z)); r[i] = rifFn(x, z) }
  g.setAttribute('depth', new THREE.BufferAttribute(d, 1)); g.setAttribute('rif', new THREE.BufferAttribute(r, 1));
  const m = new THREE.Mesh(g, waterMat); m.renderOrder = 2; scene.add(m); return m;
}
const rifPool = (x, z) => Math.max(sstep(13, 19, x), Math.exp(-(((x + 11.5) / 3.5) ** 2 + ((z + 6.5) / 2.6) ** 2)) * 1.2, Math.exp(-(((x + 7) / 6) ** 2 + ((z + 6.4 + (x + 12) * .05) / 1.1) ** 2)) * .9, sstep(-11, -15, x));   // white jet shooting into the pool
if (OPEN) { waterPlane(-60, 75, -26, 2, 0, 270, 84, (x, z) => .9 * sstep(-2.6, .4, z) + .5 * sstep(13, 19, x)); waterPlane(-300, 300, -420, -25.9, 0, 60, 40, () => 0) }   // whitewater against the ledge, then open sea
else waterPlane(-15, 75, -26, 2, 0, 270, 84, FALLS ? rifPool : (x, z) => Math.max(sstep(13, 19, x), sstep(-11, -15, x) * .6));
waterPlane(74.9, 262, -26, 2, 0, 140, 20, () => OPEN ? .05 : .55);   // the river runs on downstream
if (!OPEN) waterPlane(-262, -14.6, -12, 0, WATER_UP, 240, 20, (x, z) => .35 + .6 * sstep(-22, -15, x));
// the pour through the notch: a short steep sheet of whitewater into the pool
if (FALLS) {
  const g = new THREE.PlaneGeometry(1, 1, 20, 12), P = g.attributes.position, d = new Float32Array(P.count), r = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) + .5, v = P.getY(i) + .5, x = lerp(-15.2, -12.2, u), z = lerp(-8.6, -4.2, v); P.setXYZ(i, x, WATER_UP * (1 - sstep(0, 1, u)) + .05, z); d[i] = .4; r[i] = 1.3 }
  g.setAttribute('depth', new THREE.BufferAttribute(d, 1)); g.setAttribute('rif', new THREE.BufferAttribute(r, 1)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, waterMat); m.renderOrder = 2; scene.add(m);
}

/* =================== TREES: Douglas fir up the hill, cottonwood and alder by the water =================== */
function makeFir(h) {
  const parts = [], trunk = new THREE.CylinderGeometry(.12 * h / 10, .28 * h / 10, h, 6); trunk.translate(0, h / 2, 0); paint(trunk, '#4a3626'); parts.push(trunk);
  const tiers = 7; for (let k = 0; k < tiers; k++) { const t = k / tiers, r = (1 - t) * h * .22 + .3, c = new THREE.ConeGeometry(r, h * .28, 7); c.translate(0, h * (.25 + t * .68), 0); paint(c, k % 2 ? '#22381f' : '#2b4426', .12); parts.push(c) }
  return mergeGeometries(parts);
}
// Hawaii look: no block trees. Soft foliage cards (painted leaves, or a photo cutout at look.foliageImage) sit in a thin band behind the rock and on the far bank.
function leafTex(N, leaves, ferns) {   // paints big tropical leaves straight into pixels: banana blades with torn slits, monstera lobes, fern fronds
  const px = new Uint8Array(N * N * 4), put = (x, y, r, g, b) => { if (x < 0 || y < 0 || x >= N || y >= N) return; const i = (y * N + x) * 4; px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = 255 };
  const pal = [[52, 112, 38], [70, 138, 46], [88, 156, 58], [40, 92, 30], [104, 170, 66]];
  const leaf = (bx, by, ang, L, W, bend, kind, col) => { const ca = Math.cos(ang), sa = Math.sin(ang), R0 = Math.ceil(L + W);
    for (let y = Math.max(0, Math.floor(by - R0)); y < Math.min(N, by + R0); y++) for (let x = Math.max(0, Math.floor(bx - R0)); x < Math.min(N, bx + R0); x++) {
      const dx = x - bx, dy = by - y, u = dx * ca + dy * sa, v0 = -dx * sa + dy * ca; if (u < 0 || u > L) continue; const t = u / L, v = v0 + bend * t * t * L;
      const w = W * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), kind === 2 ? .5 : .75); if (Math.abs(v) > w) continue;
      if (kind === 0 && Math.abs(v) > 2.5 && (u * .09 + (v > 0 ? 0 : .5)) % 1 < .07) continue;            // banana: torn slits
      if (kind === 1 && Math.abs(v) > w * .35 && Math.abs(v) < w * .92 && ((u + Math.abs(v) * .6) * .07) % 1 < .16) continue;   // monstera: cut lobes
      if (kind === 2 && ((u * .25) % 1 < .35) && Math.abs(v) > w * .2) continue;                          // fern: frond gaps
      const side = v > 0 ? 1.08 : .9, mid = Math.abs(v) < 1.6 ? 1.35 : 1, sh = side * mid * (.85 + .25 * (1 - t));
      put(x, y, Math.min(255, col[0] * sh), Math.min(255, col[1] * sh), Math.min(255, col[2] * sh)) } };
  for (let k = 0; k < ferns; k++) leaf(N / 2 + (rnd() - .5) * N * .5, N - 4, Math.PI / 2 + (rnd() - .5) * 2.4, N * (.3 + rnd() * .2), N * .05, (rnd() - .5) * .5, 2, pal[3]);
  for (let k = 0; k < leaves; k++) { const a = Math.PI / 2 + (rnd() - .5) * 2.6; leaf(N / 2 + (rnd() - .5) * N * .2, N - 6, a, N * (.42 + rnd() * .32), N * (.07 + rnd() * .05), (a - Math.PI / 2) * -.35, rnd() < .65 ? 0 : 1, pal[Math.floor(rnd() * 5)]) }
  const tex = new THREE.DataTexture(px, N, N); tex.flipY = true; tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; return tex;
}
function foliageCards() {
  seed = 11; const tex = leafTex(384, 16, 10);
  const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .5, transparent: false, side: THREE.DoubleSide, roughness: .75 });
  if (LOOK.foliageImage) new THREE.TextureLoader().load(ROOT + LOOK.foliageImage, t => { t.colorSpace = THREE.SRGBColorSpace; mat.map = t; mat.needsUpdate = true });
  const a = new THREE.PlaneGeometry(5, 5); a.translate(0, 2.4, 0); const b = a.clone(); b.rotateY(Math.PI / 2); const c2 = a.clone(); c2.rotateY(Math.PI / 4); const geo = mergeGeometries([a, b, c2]);
  const list = []; seed = 23;
  for (let n = 0; n < 120 * WL.foliage; n++) { const x0 = -60 + rnd() * 120, dz = 6 + rnd() * 30; if (Math.abs(x0 - JX) < 7 && dz < 18) continue; list.push([x0, landNear(x0, dz), edgeNear(x0, topNear(x0)) + dz, .7 + rnd() * 1.1]) }
  for (let n = 0; n < 60 * WL.foliage; n++) { const x0 = -40 + rnd() * 80, dz = 1.2 + rnd() * 4; if (Math.abs(x0 - JX) < 6) continue; list.push([x0, landNear(x0, dz), edgeNear(x0, topNear(x0)) + dz, .45 + rnd() * .6]) }   // lush along the lip
  if (!OPEN) for (let n = 0; n < 170 * WL.foliage; n++) { const x0 = -60 + rnd() * 120, dz = 1.5 + rnd() * 40; list.push([x0, landFar(x0, dz), edgeFar(x0, topFar(x0)) - dz, .7 + rnd() * 1.2]) }
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), col = new THREE.Color();
  list.forEach(([x0, y, z, sc], i) => { o.position.set(x0, y - .3, z); o.rotation.set(0, rnd() * TAU, 0); o.scale.setScalar(sc); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.setRGB(.8 + rnd() * .3, .85 + rnd() * .3, .75 + rnd() * .25)) });
  m.receiveShadow = true; m.castShadow = true; scene.add(m);
  // vines and ferns hanging down the basalt from the lip, clear of the jump spot
  const N = 64, H2 = 256, vp = new Uint8Array(N * H2 * 4); seed = 31;
  for (let k = 0; k < 5; k++) { let x = 10 + rnd() * 44; const len = H2 * (.5 + rnd() * .5); for (let y = 0; y < len; y++) { x += (rnd() - .5) * 1.2; for (let w = -1; w <= 1; w++) { const i = (y * N + Math.round(x) + w) * 4; vp[i] = 34; vp[i + 1] = 72; vp[i + 2] = 28; vp[i + 3] = 255 } if (y % 9 === 0) for (let r = 0; r < 6; r++) for (let q = -r; q <= r; q++) { const yy = y + r, xx = Math.round(x + (y % 18 ? 1 : -1) * (r + 1)) + q; if (xx < 0 || xx >= N || yy >= H2) continue; const i = (yy * N + xx) * 4; vp[i] = 50 + rnd() * 20; vp[i + 1] = 100 + rnd() * 30; vp[i + 2] = 38; vp[i + 3] = 255 } } }
  const vt = new THREE.DataTexture(vp, N, H2); vt.colorSpace = THREE.SRGBColorSpace; vt.magFilter = THREE.LinearFilter; vt.minFilter = THREE.LinearMipmapLinearFilter; vt.generateMipmaps = true; vt.needsUpdate = true;
  const vm = new THREE.MeshStandardMaterial({ map: vt, alphaTest: .5, side: THREE.DoubleSide, roughness: .8 }), vg = new THREE.PlaneGeometry(1.6, 6.4); vg.translate(0, -3.2, 0);
  const vl = []; seed = 37; for (let n = 0; n < 90 * WL.vines; n++) { const x0 = -30 + rnd() * 60; if (Math.abs(x0 - JX) < 3.2) continue; const t = topNear(x0); vl.push([x0, t + .1, edgeNear(x0, t - 1) - .12, .6 + rnd() * .9]) }
  const vmesh = new THREE.InstancedMesh(vg, vm, vl.length); vl.forEach(([x0, y, z, sc], i) => { o.position.set(x0, y, z); o.rotation.set(0, (rnd() - .5) * .4, 0); o.scale.set(sc, sc * (.6 + rnd() * .8), 1); o.updateMatrix(); vmesh.setMatrixAt(i, o.matrix) }); scene.add(vmesh);
}
// bamboo groves for a jungle spot (look.bamboo): tall green culms with nodes, leaning a little, in clumps
if (LOOK.bamboo) { const g = new THREE.CylinderGeometry(.06, .08, 1, 6, 6); g.translate(0, .5, 0); const P = g.attributes.position, c = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const node = Math.abs((P.getY(i) * 6) % 1) < .2 ? .75 : 1; c[i * 3] = .42 * node; c[i * 3 + 1] = .58 * node; c[i * 3 + 2] = .22 * node } g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const list = []; seed = 53; for (let k = 0; k < 26; k++) { const far = k % 2, x0 = -45 + rnd() * 90, dz = (far ? 2 : 5) + rnd() * 14; if (!far && Math.abs(x0 - JX) < 8) continue;
    for (let n = 0; n < 9; n++) { const x = x0 + (rnd() - .5) * 2.4, d = dz + (rnd() - .5) * 2.4; list.push(far ? [x, landFar(x, d), edgeFar(x, topFar(x)) - d] : [x, landNear(x, d), edgeNear(x, topNear(x)) + d]) } }
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), list.length), o = new THREE.Object3D();
  list.forEach(([x, y, z], i) => { o.position.set(x, y - .2, z); o.rotation.set((rnd() - .5) * .25, rnd() * TAU, (rnd() - .5) * .25); o.scale.set(1, 9 + rnd() * 7, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); o.matrix.decompose(o.position, o.quaternion, o.scale); list[i].top = v3(0, 1, 0).applyQuaternion(o.quaternion).multiplyScalar(o.scale.y).add(o.position) }); m.castShadow = true; scene.add(m);
  seed = 59; const lm = new THREE.MeshStandardMaterial({ map: leafTex(128, 20, 0), alphaTest: .5, side: THREE.DoubleSide, roughness: .7, color: '#cfe8a8' }), a = new THREE.PlaneGeometry(2.4, 3.2), b = a.clone(); b.rotateY(Math.PI / 2); const cg = mergeGeometries([a, b]);
  const lc = new THREE.InstancedMesh(cg, lm, list.length * 2); list.forEach((l, i) => { for (let k = 0; k < 2; k++) { o.position.copy(l.top).add(v3((rnd() - .5) * .8, -.6 - k * 1.6, (rnd() - .5) * .8)); o.rotation.set((rnd() - .5) * .5, rnd() * TAU, (rnd() - .5) * .5); o.scale.setScalar(.7 + rnd() * .5); o.updateMatrix(); lc.setMatrixAt(i * 2 + k, o.matrix) } }); scene.add(lc) }
// tall spreading canopy trees and hāpuʻu tree ferns (unused while look.trees is 'tropical')
function makeTropic(h) {
  const parts = [], trunk = new THREE.CylinderGeometry(.18, .4, h * .75, 7); trunk.translate(0, h * .375, 0); paint(trunk, '#6b6152'); parts.push(trunk);
  for (let k = 0; k < 16; k++) { const r = h * (.08 + rnd() * .05), g = new THREE.IcosahedronGeometry(r, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = v3(P.getX(i), P.getY(i), P.getZ(i)); v.multiplyScalar(.75 + .5 * vn(v.x * 5 + k, v.y * 5 + v.z * 3)); P.setXYZ(i, v.x, v.y * .55, v.z) }
    const a = rnd() * TAU, rr = Math.sqrt(rnd()) * h * .38; g.translate(Math.cos(a) * rr, h * (.78 + rnd() * .14), Math.sin(a) * rr); paint(g, ['#3f6e2c', '#52823a', '#2f5a24'][k % 3], .16); parts.push(g) }
  return mergeGeometries(parts.map(p => p.index ? p.toNonIndexed() : p));
}
function makeFern(h) {
  const parts = [], trunk = new THREE.CylinderGeometry(.14, .2, h, 7); trunk.translate(0, h / 2, 0); paint(trunk, '#4a3a2a'); parts.push(trunk);
  for (let k = 0; k < 9; k++) { const f = new THREE.ConeGeometry(.35, h * .55, 4, 1, true); f.translate(0, h * .27, 0); f.rotateX(1.25); f.rotateY(k / 9 * TAU); f.translate(0, h, 0); paint(f, k % 2 ? '#5d8f3a' : '#4c7a30', .15); parts.push(f) }
  return mergeGeometries(parts.map(p => p.index ? p.toNonIndexed() : p));
}
function makeLeafy(h, silver) {
  const parts = [], trunk = new THREE.CylinderGeometry(.08, .2, h * .8, 6); trunk.translate(0, h * .4, 0); paint(trunk, silver ? '#9d9a90' : '#5a4a3a'); parts.push(trunk);
  for (let k = 0; k < 14; k++) { const r = h * (.07 + rnd() * .05), g = new THREE.IcosahedronGeometry(r, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = v3(P.getX(i), P.getY(i), P.getZ(i)); v.multiplyScalar(.75 + .5 * vn(v.x * 6 + k, v.y * 6 + v.z * 3)); P.setXYZ(i, v.x, v.y * .85, v.z) }
    const a = rnd() * TAU, rr = rnd() * h * .17, y = h * (.5 + rnd() * .45); g.translate(Math.cos(a) * rr, y, Math.sin(a) * rr); paint(g, silver ? ['#7d9470', '#9fb08c', '#6f8763'][k % 3] : ['#4e6b36', '#64803f', '#5a7a3a'][k % 3], .18); parts.push(g) }
  return mergeGeometries(parts.map(p => p.index ? p.toNonIndexed() : p));
}
function paint(g, hex, vary = 0) { const c = CL(hex), P = g.attributes.position, a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = 1 + (h2(i, 9) - .5) * vary * 2; a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); if (g.attributes.normal) g.deleteAttribute('normal'); g.computeVertexNormals() }
{
  if (LOOK.trees === 'tropical') { foliageCards() } else {
  seed = 7; const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  const TROP = LOOK.trees === 'tropical', kinds = (TROP ? [makeTropic(18), makeTropic(24), makeLeafy(11, false), makeFern(5), makeLeafy(9, false)] : [makeFir(22), makeFir(30), makeLeafy(11, true), makeLeafy(14, true), makeLeafy(9, false)]).map(g => ({ g: g.index ? g.toNonIndexed() : g, list: [] }));
  kinds.forEach(k => k.g.computeVertexNormals());
  const tryPut = (x, z, y, k) => kinds[k].list.push([x, y - .2, z, .8 + rnd() * .5, rnd() * TAU]);
  const TN = TROP ? .2 : 1; for (let n = 0; n < 420 * TN; n++) { const x = -70 + rnd() * 140, dz = 8 + Math.pow(rnd(), 1.4) * 70, e = edgeNear(x, topNear(x)); if (pathDist(x, dz) < 2.5 || (Math.abs(x - JX) < 8 && dz < 14)) continue; tryPut(x, e + dz, landNear(x, dz), dz < 28 ? 2 + (n % 3) : n % 2) }
  for (let n = 0; n < 520 * TN; n++) { const x = -70 + rnd() * 140, dz = 3 + Math.pow(rnd(), 1.3) * 100, e = edgeFar(x, topFar(x)); tryPut(x, e - dz, landFar(x, dz), dz < 12 && n % 3 ? 2 + (n % 3) : n % 2) }
  kinds.forEach(k => { if (!k.list.length) return; const m = new THREE.InstancedMesh(k.g, treeMat, k.list.length), o = new THREE.Object3D(); k.list.forEach(([x, y, z, s, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = true; m.receiveShadow = true; scene.add(m) });
  }
}
// short grass tufts on top of the rock and along the banks, kept small and clear of where the camera sits so none fill the screen
{
  const blade = (() => { const ps = []; for (let k = 0; k < 3; k++) { const g = new THREE.PlaneGeometry(.12, .45, 1, 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > .2) P.setX(i, P.getX(i) * .1); g.translate(0, .22, 0); g.rotateY(k * Math.PI / 3); ps.push(g) } return mergeGeometries(ps) })();
  const list = []; seed = 99;
  for (let n = 0; n < 4200; n++) { const x = -40 + rnd() * 80, dz = .8 + rnd() * 22, e = edgeNear(x, topNear(x)); if (pathDist(x, dz) < 3.5 || (Math.abs(x - JX) < 5 && dz < 17)) continue; if (dz < 4 && fbm(x * .3, 5) + dz * .15 < .7) continue; list.push([x, landNear(x, dz), e + dz]) }
  if (!OPEN) for (let n = 0; n < 1800; n++) { const x = -40 + rnd() * 80, dz = 1 + rnd() * 10, e = edgeFar(x, topFar(x)); if (dz < 7 && x > -10 && x < 24) continue; list.push([x, landFar(x, dz), e - dz]) }
  const m = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }), list.length), o = new THREE.Object3D(), c = new THREE.Color();
  list.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.set((rnd() - .5) * .3, rnd() * TAU, 0); o.scale.setScalar(.3 + rnd() * .4); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const tc = LOOK.tufts || ['#8e9a4e', '#cdb27a', '#b99a5e']; m.setColorAt(i, c.set(rnd() < .3 ? tc[0] : rnd() < .5 ? tc[1] : tc[2]).multiplyScalar(.75 + rnd() * .35)) });
  m.receiveShadow = true; scene.add(m);
}

/* =================== FX: splash, ripples, bubbles, light under water =================== */
const FX = { parts: [], rings: [], crowns: [] };
const dropTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(240,250,250,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })();
const MAXP = 700, pg = new THREE.BufferGeometry(), pp = new Float32Array(MAXP * 3), pv = [], pl = new Float32Array(MAXP);
pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); for (let i = 0; i < MAXP; i++) { pv.push(v3()); pp[i * 3 + 1] = -99 }
const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: dropTex, size: .22, transparent: true, depthWrite: false, color: '#f2fbfa' })); pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts);
let pi = 0;
function spray(p, n, pow, kind = 0) { for (let k = 0; k < n; k++) { const i = pi++ % MAXP, a = rnd() * TAU, r = rnd(); pp[i * 3] = p.x + Math.cos(a) * r * .4; pp[i * 3 + 1] = p.y + .05; pp[i * 3 + 2] = p.z + Math.sin(a) * r * .4; pv[i].set(Math.cos(a) * pow * (.5 + rnd()) * .8, kind ? .4 + rnd() * .6 : pow * (1.5 + rnd() * 2.5), Math.sin(a) * pow * (.5 + rnd()) * .8); pl[i] = kind ? -(2 + rnd() * 2) : 1.6 + rnd() } }
const ringMat = new THREE.MeshBasicMaterial({ color: '#e8f6f2', transparent: true, opacity: .6, depthWrite: false });
const crownMat = new THREE.MeshBasicMaterial({ color: '#f4fbfb', transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false });
const crownGeo = (() => { const g = new THREE.CylinderGeometry(1, .55, 1, 48, 4, true), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x); if (y > .3) P.setY(i, y + .45 * Math.pow(Math.abs(Math.sin(a * 11 + Math.sin(a * 5))), 2)) } g.translate(0, .5, 0); g.computeVertexNormals(); return g })();
function crown(p, s) { if (s < .25) return; const m = new THREE.Mesh(crownGeo, crownMat.clone()); m.position.set(p.x, -.05, p.z); m.userData = { t: 0, s: Math.min(2.2, s) }; m.renderOrder = 3; scene.add(m); FX.crowns.push(m);
  for (let k = 0; k < Math.round(40 + s * 40); k++) { const i = pi++ % MAXP, a = rnd() * TAU, r = .5 + rnd() * .3 * s; pp[i * 3] = p.x + Math.cos(a) * r; pp[i * 3 + 1] = .3; pp[i * 3 + 2] = p.z + Math.sin(a) * r; pv[i].set(Math.cos(a) * (1.2 + rnd() * 1.5) * s, (3 + rnd() * 3) * Math.sqrt(s), Math.sin(a) * (1.2 + rnd() * 1.5) * s); pl[i] = 1.4 + rnd() } }
const bloomMat = new THREE.MeshBasicMaterial({ map: dropTex, color: '#c9f3ea', transparent: true, depthWrite: false, opacity: .7 });
function bloom(p, s) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bloomMat.clone()); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .03, p.z); m.userData = { t: 0, s }; m.renderOrder = 3; scene.add(m); (FX.blooms ??= []).push(m) }
function ring(p, s) { const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40), ringMat.clone()); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .02, p.z); m.userData = { t: 0, s }; m.renderOrder = 3; scene.add(m); FX.rings.push(m) }
function fxStep(dt) {
  for (let i = 0; i < MAXP; i++) { if (pl[i] === 0) continue; const b = pl[i] < 0;
    if (b) { pl[i] += dt; pp[i * 3 + 1] += dt * (1.2 + .4 * Math.sin(i)); pp[i * 3] += Math.sin(pp[i * 3 + 1] * 4 + i) * dt * .2; if (pl[i] >= 0 || pp[i * 3 + 1] > -.05) { pl[i] = 0; pp[i * 3 + 1] = -99 } }
    else { pl[i] -= dt; pv[i].y -= 9.8 * dt; pp[i * 3] += pv[i].x * dt; pp[i * 3 + 1] += pv[i].y * dt; pp[i * 3 + 2] += pv[i].z * dt; if (pl[i] <= 0 || pp[i * 3 + 1] < -.1) { pl[i] = 0; pp[i * 3 + 1] = -99 } } }
  pg.attributes.position.needsUpdate = true;
  for (let i = FX.crowns.length - 1; i >= 0; i--) { const m = FX.crowns[i], u = m.userData; u.t += dt; const t = u.t, k = Math.min(1, t / .35); m.scale.set(.6 + u.s * (.6 + 1.4 * k), u.s * 1.2 * Math.sin(Math.min(Math.PI, t / 1.1 * Math.PI)) + .01, .6 + u.s * (.6 + 1.4 * k)); m.material.opacity = .6 * (1 - t / 1.1); if (t > 1.1) { scene.remove(m); FX.crowns.splice(i, 1) } }
  if (FX.blooms) for (let i = FX.blooms.length - 1; i >= 0; i--) { const m = FX.blooms[i], u = m.userData; u.t += dt; const k = 1 - Math.exp(-u.t * 2.2); m.scale.setScalar(u.s * (1.2 + 2.6 * k)); m.material.opacity = .72 * (1 - u.t / 3.4); if (u.t > 3.4) { scene.remove(m); m.geometry.dispose(); FX.blooms.splice(i, 1) } }
  for (let i = FX.rings.length - 1; i >= 0; i--) { const m = FX.rings[i]; m.userData.t += dt; const t = m.userData.t; m.scale.setScalar(.5 + t * 2.4 * m.userData.s); m.material.opacity = .6 * (1 - t / 2.2); if (t > 2.2) { scene.remove(m); m.geometry.dispose(); FX.rings.splice(i, 1) } }
}
// upstream: a tall basalt wall across the river with a waterfall pouring into the plunge hole
if (!OPEN) {
  const nz = 120, ny = 50, pos = [], idx = [], z0 = -30, z1 = 10, top = z => 11 + 3 * fbm(z * .15, 7) - 4 * sstep(-2, 8, z) - 3 * sstep(-20, -28, z);
  const wx = (z, y) => -17.5 - 1.8 * fbm(z * .2, y * .1) + colOff(z * 1.1, y, 4) * .9 - 1.2 * sstep(top(z) - 2, top(z), y);
  for (let i = 0; i <= nz; i++) { const z = z0 + (z1 - z0) * i / nz, t = top(z); for (let j = 0; j <= ny; j++) { const y = lerp(-3, t, j / ny); pos.push(wx(z, y), y, z) } }
  for (let i = 0; i < nz; i++) for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, b = a + ny + 1; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); rockUV(g, 'z');
  vcol(g, (x, y, z, col) => rockColor(z * 1.1, y, x, top(z), col, 4));
  const m = new THREE.Mesh(g, rockMat); m.receiveShadow = true; scene.add(m);
  // the falls: scrolling white water down the wall, mist at the bottom
  const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: WU.uTime },
    vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uTime;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
      void main(){vec2 p=vec2(vU.x*9.,vU.y*3.+uTime*2.2);float s=n(p)*.6+n(p*2.3+vec2(0.,uTime*1.4))*.4;float edge=smoothstep(0.,.18,vU.x)*smoothstep(1.,.82,vU.x);
      float a=clamp(s*1.4-.15,0.,1.)*edge*(.75+.25*vU.y);vec3 c=mix(vec3(.78,.9,.92),vec3(1.),s);gl_FragColor=vec4(c,a*.92);
      #include <colorspace_fragment>
      }` });
  if (FALLS) { const fall = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 11.5, 1, 1), fm); fall.rotation.y = Math.PI / 2; fall.position.set(-16.2, 4.9, -6.6); fall.renderOrder = 3; scene.add(fall);
  const mistM = new THREE.SpriteMaterial({ map: dropTex, color: '#ffffff', transparent: true, opacity: .55, depthWrite: false });
  for (let k = 0; k < 7; k++) { const sp = new THREE.Sprite(mistM); sp.position.set(-15.4 + Math.random() * 2, .6 + Math.random() * 1.5, -6.6 + (Math.random() - .5) * 4); sp.scale.setScalar(3 + Math.random() * 3); sp.renderOrder = 4; scene.add(sp) } }
}
// sun rays slanting into the gorge, faint, like the light in Jessie's Wailuku shot
const airRays = new THREE.Group(); airRays.visible = !MOB; scene.add(airRays);
{ const N = 64, a = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = Math.abs(x / (N - 1) - .5) * 2, v = y / (N - 1), i = (y * N + x) * 4; a[i] = 255; a[i + 1] = 246; a[i + 2] = 222; a[i + 3] = Math.round(255 * Math.pow(1 - u, 2) * Math.pow(v, 1.4)) }
  const tx = new THREE.DataTexture(a, N, N); tx.needsUpdate = true; tx.magFilter = tx.minFilter = THREE.LinearFilter;
  const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: .085, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), SUN); seed = 11;
  for (let k = 0; k < 7; k++) { const L = 34, w = 1.2 + rnd() * 2.4, g = new THREE.PlaneGeometry(w, L); g.translate(0, L / 2, 0);
    for (const r of [0, Math.PI / 2]) { const m = new THREE.Mesh(g, mat); m.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), r)); m.position.set(POOL.x - 9 + rnd() * 16, 0, POOL.z - 4 + rnd() * 7); m.renderOrder = 5; airRays.add(m) } } }
// sun shafts under the surface
const shafts = new THREE.Group(); shafts.visible = false; scene.add(shafts);
{ const c = document.createElement('canvas'); c.width = 8; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(200,255,235,.35)'); g.addColorStop(1, 'rgba(200,255,235,0)'); x.fillStyle = g; x.fillRect(0, 0, 8, 128);
  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  seed = 5; for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.35 + rnd() * .6, 6), mat); m.position.set(POOL.x - 8 + rnd() * 14, -3, POOL.z - 5 + rnd() * 9); m.rotation.set(SUN.z * .3, rnd() * 3, -SUN.x * .3); shafts.add(m) } }

/* =================== THE CREW: Ryan, Dave, Skippy, Ipo (3D) and Rich =================== */
const CREW = [{ id: 'jessie', name: 'Jessie', pron: ['he', 'him', 'his'] }, { id: 'gavin', name: 'Gavin' }, { id: 'jason', name: 'Jason' }, { id: '4waze', name: '4Waze' }, { id: 'rich', name: 'Rich' }, { id: 'ipo', name: 'Ipo' }, { id: 'vidu', name: 'Vidu' }];
if (!CREW.some(c => c.id === S.who)) S.who = 'jessie';
// 3D models: each jumper loads /cliff/models/<id>.glb (Ipo's river-gear model is separate from the fishing game's art/models/ipo.glb).
const GLB = { ipo: 'cliff/models/ipo-rig.glb', jessie: 'cliff/models/jessie-rig.glb', gavin: 'cliff/models/gavin-rig.glb', jason: 'cliff/models/jason-rig.glb', '4waze': 'cliff/models/4waze-rig.glb', rich: 'cliff/models/rich-rig.glb', vidu: 'cliff/models/vidu-rig.glb' };   // each rigged in Blender with a full skeleton
// colors and build taken from each person's BroBots fighter art
const LOOKS = {
  jessie: { skin: '#d29a78', top: null, sleeve: null, pants: '#3fa6d8', shorts: true, feet: '#93c7e6', head: 'topknot', hair: '#5b4532', beard: '#b9b2a6', h: 1.84, bulk: 1 },
  gavin: { skin: '#c08a66', top: '#4a5430', sleeve: '#4a5430', fore: '#4a5430', pants: '#4c5733', feet: '#1f1d1b', head: 'cap', hair: '#4f524e', beard: '#9a958c', h: 1.83, bulk: 1.05 },
  jason: { skin: '#dcaa88', top: '#e9e6df', jacket: '#2b4b58', sleeve: '#2b4b58', fore: '#2b4b58', pants: '#2f3a4b', feet: '#5a3d26', head: 'short', hair: '#6b4a30', h: 1.8, bulk: 1 },
  '4waze': { skin: '#9b6644', top: null, sleeve: null, pants: '#1c1c1e', feet: '#151515', head: 'bandana', hair: '#1c1c1c', beard: '#141414', h: 1.82, bulk: 1.14 },
  rich: { skin: '#5a3a26', top: '#1a1a1c', sleeve: null, pants: '#4d6a92', feet: '#6a4a2c', head: 'bandana', hair: '#121212', h: 1.9, bulk: 1.15 },
  ipo: { skin: '#e88aa8', top: '#f2efe8', sleeve: '#f2efe8', pants: '#f2efe8', feet: '#ff7fb0', head: 'cap', hair: '#f5f3ee', h: 1.88, bulk: 1 },
  vidu: { skin: '#b07a55', top: '#b9b9b9', sleeve: null, pants: '#2f7f8f', shorts: true, feet: '#b07a55', head: 'long', hair: '#141414', beard: '#1a1a1a', h: 1.82, bulk: 1 } };
// Same rig as the shore game: a still T-pose TRELLIS mesh gets hips, knees and shoulders.
// a model that comes with its own skeleton (spine, neck, shoulders, elbows, wrists, hips, knees, ankles), rigged in Blender.
// Poses are written in body space, the same numbers as the simple rig, and turned into each joint's own frame here.
function rigSkeleton(gltf, opt) {
  let sm = null; gltf.scene.traverse(o => { if (o.isSkinnedMesh && !sm) sm = o }); if (!sm) return null;
  const B = n => { let f = null; sm.skeleton.bones.forEach(b => { if (!f && b.name.replace(/[._]/g, '').toLowerCase() === n) f = b }); return f };
  const need = ['hips', 'spine', 'spine1', 'chest', 'thighl', 'shinl', 'thighr', 'shinr', 'upperarml', 'forearml', 'upperarmr', 'forearmr', 'footl', 'footr'];
  const J = {}; for (const n of need) { J[n] = B(n); if (!J[n]) return null }
  const wrap = new THREE.Group(); wrap.add(gltf.scene); wrap.updateMatrixWorld(true); sm.skeleton.update();
  const box = new THREE.Box3(), P = sm.geometry.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); sm.applyBoneTransform(i, v); v.applyMatrix4(sm.matrixWorld); box.expandByPoint(v) }
  const HT = 1.76, sc = HT / (box.max.y - box.min.y); gltf.scene.scale.multiplyScalar(sc); gltf.scene.position.set(-(box.max.x + box.min.x) / 2 * sc, -box.min.y * sc, -(box.max.z + box.min.z) / 2 * sc); wrap.updateMatrixWorld(true); sm.skeleton.update();
  sm.frustumCulled = false; sm.castShadow = sm.receiveShadow = true;
  const wq = new THREE.Quaternion(), rest = {};
  for (const [k, b] of Object.entries(J)) { b.parent.getWorldQuaternion(wq); rest[k] = { q: b.quaternion.clone(), pw: wq.clone(), pwi: wq.clone().invert() } }
  const wp = n => J[n].getWorldPosition(new THREE.Vector3());
  const armDirL = wp('forearml').sub(wp('upperarml')).normalize(), armDirR = wp('forearmr').sub(wp('upperarmr')).normalize();
  const hipY = wp('thighl').y;
  if (opt && opt.crocs) for (const [sg, f] of [[1, 'footl'], [-1, 'footr']]) {   // Jessie's light blue Crocs, fitted to each foot and carried by the ankle
    let x = 0, z = 0, c = 0, z0 = 9, z1 = -9; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); sm.applyBoneTransform(i, v); v.applyMatrix4(sm.matrixWorld); if (v.y < .09 && v.x * sg > .02) { x += v.x; z += v.z; c++; z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z) } }
    if (!c) continue; const cr = croc(Math.max(.24, (z1 - z0) * 1.08)); J[f].updateWorldMatrix(true, false);
    new THREE.Matrix4().copy(J[f].matrixWorld).invert().multiply(new THREE.Matrix4().makeTranslation(x / c, .045, (z0 + z1) / 2)).decompose(cr.position, cr.quaternion, cr.scale); J[f].add(cr) }
  const e = new THREE.Euler(), rq = new THREE.Quaternion(), tq = new THREE.Quaternion();
  const turn = (k, R) => { const r = rest[k]; J[k].quaternion.copy(r.pwi).multiply(R).multiply(r.pw).multiply(r.q) };   // R is a turn in body space, applied at that joint
  const eul = (x, y, z) => rq.setFromEuler(e.set(x, y, z));
  function apply(p, aP, aN) {
    const ln = p.lean || 0, el = p.elbow != null ? p.elbow : .12;
    turn('spine', eul(ln * .3, 0, 0)); turn('spine1', eul(ln * .35, 0, 0)); turn('chest', eul(ln * .35, 0, 0));   // a real curl through the back
    turn('thighl', eul(p.hP + ln, 0, p.sP)); turn('thighr', eul(p.hN + ln, 0, -p.sN)); turn('shinl', eul(p.kP, 0, 0)); turn('shinr', eul(p.kN, 0, 0));
    turn('upperarml', tq.setFromUnitVectors(armDirL, aP)); turn('upperarmr', tq.setFromUnitVectors(armDirR, aN));
    turn('forearml', eul(0, -el, 0)); turn('forearmr', eul(0, el, 0));
    const toe = p.toe || 0; turn('footl', eul(toe, 0, 0)); turn('footr', eul(toe, 0, 0));
  }
  return { mesh: wrap, b: {}, apply, spine: true, com: hipY + .05, height: HT };
}
function rigCrew(gltf, opt) {
  let src = null; gltf.scene.updateWorldMatrix(true, true); gltf.scene.traverse(m => { if (m.isMesh && !src) src = m }); if (!src) return null;
  const geo = src.geometry.clone(); geo.applyMatrix4(src.matrixWorld); geo.computeBoundingBox(); const bb = geo.boundingBox, HT = 1.76, s = HT / (bb.max.y - bb.min.y);
  geo.translate(-(bb.max.x + bb.min.x) / 2, -bb.min.y, -(bb.max.z + bb.min.z) / 2); geo.scale(s, s, s);
  const P = geo.attributes.position, n = P.count;
  let ay = 0, an = 0; for (let i = 0; i < n; i++)if (Math.abs(P.getX(i)) > .45) { ay += P.getY(i); an++ } const shY = an ? ay / an : 1.38;
  const chest = []; for (let i = 0; i < n; i++) { const y = P.getY(i); if (y > shY - .36 && y < shY - .16) chest.push(Math.abs(P.getX(i))) } chest.sort((a, b) => a - b); const torsoW = chest.length ? chest[Math.floor(chest.length * .92)] + .01 : .2;
  let crY = .85; for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i); if (Math.abs(x) < .03 && y > .4 && y < 1.2) crY = Math.min(crY, y) } const hipY = crY + .07, kneeY = crY * .6;
  const si = [], sw = []; for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), ax = Math.abs(x), pos = x > 0; let w = [[0, 1]];
    if (y > shY - .3 && ax > torsoW - .03) { const k = sstep(torsoW - .03, torsoW + .06, ax); w = [[0, 1 - k], [pos ? 5 : 6, k]] }
    else if (y < hipY + .04) { const wl = 1 - sstep(crY - .08, hipY + .04, y), wk = 1 - sstep(kneeY - .06, kneeY + .06, y), h = pos ? 1 : 3; w = [[0, 1 - wl], [h, wl * (1 - wk)], [h + 1, wl * wk]] }
    while (w.length < 4) w.push([0, 0]); w.forEach(([b, v]) => { si.push(b); sw.push(v) }) }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const B = () => new THREE.Bone(), root = B(), hipP = B(), kneeP = B(), hipN = B(), kneeN = B(), armP = B(), armN = B();
  hipP.position.set(.1, hipY, 0); hipN.position.set(-.1, hipY, 0); kneeP.position.set(0, kneeY - hipY, 0); kneeN.position.set(0, kneeY - hipY, 0); armP.position.set(torsoW, shY, 0); armN.position.set(-torsoW, shY, 0);
  root.add(hipP, hipN, armP, armN); hipP.add(kneeP); hipN.add(kneeN);
  const mesh = new THREE.SkinnedMesh(geo, src.material); mesh.add(root); mesh.bind(new THREE.Skeleton([root, hipP, kneeP, hipN, kneeN, armP, armN])); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  if (opt && opt.crocs) for (const [sg, kn] of [[1, kneeP], [-1, kneeN]]) {   // Jessie's signature light blue Crocs, fitted to each foot of the mesh
    let x = 0, z = 0, c = 0, z0 = 9, z1 = -9; for (let i = 0; i < n; i++) { const vx = P.getX(i), vy = P.getY(i), vz = P.getZ(i); if (vy < .09 && vx * sg > .02) { x += vx; z += vz; c++; z0 = Math.min(z0, vz); z1 = Math.max(z1, vz) } }
    if (!c) continue; const cr = croc(Math.max(.24, (z1 - z0) * 1.08)); cr.position.set(x / c - sg * .1, .045 - kneeY, (z0 + z1) / 2); kn.add(cr) }
  return { mesh, b: { hipP, kneeP, hipN, kneeN, armP, armN }, com: hipY + .05, height: HT };
}
// a classic clog: rounded shell, a toe box, vent holes on top, side holes and the heel strap
const CROC_MAT = new THREE.MeshStandardMaterial({ color: '#93c7e6', roughness: .55 }), HOLE_MAT = new THREE.MeshBasicMaterial({ color: '#2a3a44' });
function croc(L) {
  const g = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o };
  add(new THREE.CapsuleGeometry(.058, L - .11, 4, 12), CROC_MAT, 0, 0, 0).rotation.x = Math.PI / 2; g.children[0].scale.set(1.12, 1, .78);
  add(new THREE.SphereGeometry(.065, 14, 10), CROC_MAT, 0, .02, L * .3).scale.set(1.05, .8, 1.15);
  add(new THREE.BoxGeometry(.13, .025, L * .96), CROC_MAT, 0, -.04, 0);   // the sole
  for (let i = 0; i < 7; i++) add(new THREE.CircleGeometry(.0075, 8), HOLE_MAT, (i % 3 - 1) * .026 + (i > 5 ? .013 : 0), .072, L * .22 + Math.floor(i / 3) * .03).rotation.x = -Math.PI / 2;
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) add(new THREE.CircleGeometry(.008, 8), HOLE_MAT, sx * .066, -.012, L * .12 + i * .035).rotation.y = sx * Math.PI / 2;
  const strap = add(new THREE.TorusGeometry(.06, .009, 6, 16, Math.PI), CROC_MAT, 0, .005, -L * .18); strap.rotation.set(-Math.PI / 2, 0, 0); strap.position.y = .03;
  return g;
}
// Rich has no 3D model yet: a built figure in his bucket hat, blue tee, khaki vest and pants
function builtFigure(id) {
  const L = LOOKS[id] || LOOKS.jessie, k = L.h / 1.9, bw = L.bulk || 1, g = new THREE.Group(), M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85 });
  const skin = M(L.skin), top = M(L.top || L.skin), sleeve = M(L.sleeve || L.skin), fore = M(L.fore || L.skin), pants = M(L.pants), shin = L.shorts ? skin : pants, feet = M(L.feet || L.skin), hair = M(L.hair || '#222');
  const add = (geo, mat, x, y, z, par = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m };
  add(new THREE.CapsuleGeometry(.24, .42, 4, 10), top, 0, 1.28 * k, 0).scale.set(1.1 * bw, k, .78 * bw);
  if (L.jacket) add(new THREE.CapsuleGeometry(.25, .36, 4, 10), M(L.jacket), 0, 1.27 * k, -.02).scale.set(1.16 * bw, k, .8 * bw);
  add(new THREE.CylinderGeometry(.07, .08, .12, 10), skin, 0, 1.6 * k, 0);
  const head = add(new THREE.SphereGeometry(.15, 18, 14), skin, 0, 1.76 * k, 0); head.scale.set(.95, 1.1, 1);
  if (L.beard) add(new THREE.SphereGeometry(.12, 12, 10), M(L.beard), 0, 1.69 * k, .06).scale.set(1, .8, .7);
  if (L.head === 'cap') { add(new THREE.SphereGeometry(.158, 16, 10, 0, TAU, 0, Math.PI / 2), hair, 0, 1.8 * k, 0); add(new THREE.BoxGeometry(.2, .02, .16), hair, 0, 1.81 * k, .15) }
  else if (L.head === 'bandana') add(new THREE.SphereGeometry(.157, 16, 10, 0, TAU, 0, Math.PI / 2.2), hair, 0, 1.79 * k, -.005);
  else if (L.head === 'long') { add(new THREE.SphereGeometry(.157, 16, 10, 0, TAU, 0, Math.PI / 2), hair, 0, 1.79 * k, -.01); add(new THREE.CapsuleGeometry(.12, .42, 4, 8), hair, 0, 1.5 * k, -.1).scale.set(1.35, 1, .5) }
  else if (L.head === 'topknot') { add(new THREE.SphereGeometry(.157, 16, 10, 0, TAU, 0, Math.PI / 2), hair, 0, 1.79 * k, -.01); add(new THREE.SphereGeometry(.065, 10, 8), hair, 0, 1.97 * k, -.04); add(new THREE.CapsuleGeometry(.11, .34, 4, 8), hair, 0, 1.58 * k, -.11).scale.set(1.3, 1, .5) }
  else add(new THREE.SphereGeometry(.155, 16, 10, 0, TAU, 0, Math.PI / 2.6), hair, 0, 1.79 * k, -.01);
  add(new THREE.CapsuleGeometry(.17, .12, 4, 8), pants, 0, .98 * k, 0).scale.set(1.3 * bw, 1, .9 * bw);
  const B = () => new THREE.Object3D(), hipP = B(), hipN = B(), kneeP = B(), kneeN = B(), armP = B(), armN = B();
  hipP.position.set(.12 * bw, .95 * k, 0); hipN.position.set(-.12 * bw, .95 * k, 0); kneeP.position.set(0, -.46 * k, 0); kneeN.position.set(0, -.46 * k, 0); g.add(hipP, hipN); hipP.add(kneeP); hipN.add(kneeN);
  [[hipP, kneeP], [hipN, kneeN]].forEach(([h, kn]) => { add(new THREE.CapsuleGeometry(.09 * bw, .3 * k, 4, 8), pants, 0, -.23 * k, 0, h); add(new THREE.CapsuleGeometry(.075 * bw, .3 * k, 4, 8), shin, 0, -.22 * k, 0, kn); add(new THREE.BoxGeometry(.12, .07, .25), feet, 0, -.47 * k, .05, kn) });
  armP.position.set(.3 * bw, 1.46 * k, 0); armN.position.set(-.3 * bw, 1.46 * k, 0); g.add(armP, armN);
  [[armP, 1], [armN, -1]].forEach(([a, sg]) => { add(new THREE.CapsuleGeometry(.075 * bw, .22, 4, 8), sleeve, sg * .17, 0, 0, a).rotation.z = Math.PI / 2; add(new THREE.CapsuleGeometry(.065 * bw, .32, 4, 8), fore, sg * .5, 0, 0, a).rotation.z = Math.PI / 2; add(new THREE.SphereGeometry(.06, 8, 6), M(id === 'ipo' ? '#ff8fb8' : '#f1ede4'), sg * .72, 0, 0, a) });
  return { mesh: g, b: { hipP, kneeP, hipN, kneeN, armP, armN }, com: 1.0 * k, height: L.h };
}
const loader = new GLTFLoader(), MODELS = {};
function loadCrew(id) { if (MODELS[id]) return MODELS[id]; MODELS[id] = new Promise(res => { const fb = () => builtFigure(id); if (!GLB[id]) return res(fb()); loader.load(ROOT + GLB[id], g => { try { res(rigSkeleton(g, { crocs: id === 'jessie' }) || rigCrew(g, { crocs: id === 'jessie' }) || fb()) } catch (e) { res(fb()) } }, undefined, () => res(fb())) }); return MODELS[id] }

// A person: outer group sits at the body's middle so flips and twists spin around it
class Person {
  constructor(rig) { this.rig = rig; this.g = new THREE.Group(); this.inner = new THREE.Group(); this.inner.add(rig.mesh); rig.mesh.position.y = -rig.com; this.g.add(this.inner); scene.add(this.g);
    this.pose = poseOf('stand'); this.target = poseOf('stand'); this.yaw = 0; this.pitch = 0; this.twist = 0; this.rate = 10 }
  setPose(name, rate = 10) { this.target = typeof name === 'string' ? poseOf(name, this.rig.spine) : name; this.rate = rate }
  update(dt, t) {
    const k = 1 - Math.exp(-dt * this.rate), p = this.pose, q = this.target;
    for (const key of ['hP', 'kP', 'hN', 'kN', 'sP', 'sN', 'lean', 'elbow', 'toe']) p[key] = lerp(p[key], q[key], k);
    this.inner.rotation.x = this.rig.spine ? 0 : p.lean;   // the upper body folds forward at the hips for a tuck or a pike (a real skeleton bends its own spine)
    p.aP.lerp(q.aP, k).normalize(); p.aN.lerp(q.aN, k).normalize();
    const A = q.arm, mP = this.mP ??= v3(), mN = this.mN ??= v3(); let mE = 0; const dP = v3(), dN = v3();
    if (A && A.swing && q.cycle) { const s = Math.sin(t * q.cycle) * A.swing; dP.set(0, 1 - Math.cos(s), Math.sin(s)); dN.set(0, 1 - Math.cos(s), -Math.sin(s)); mE = A.el * (.6 + .4 * Math.abs(Math.sin(t * q.cycle))) }   // each arm swings against the leg on its side
    else if (A && A.scull) { const c = t * A.scull; dP.set(-.1 * Math.cos(c), .08 * Math.sin(2 * c), .55 * Math.sin(c)); dN.set(.1 * Math.cos(c), .08 * Math.sin(2 * c), .55 * Math.sin(c)); mE = .55 + .3 * Math.cos(c) }   // hands sweep in and out just under the water
    else if (A && A.wave) { const c = t * A.wave, a = A.amt || .3; if (A.side) { dP.set(a * Math.sin(c), 0, 0); dN.set(a * Math.sin(c), 0, 0) } else { dP.set(0, a * Math.sin(c), .12 * a * Math.cos(c)); dN.set(0, a * Math.sin(c + .7), .12 * a * Math.cos(c + .7)) } }   // a slow balancing wave
    else if (A && A.sway) { const c = t * A.sway; dP.set(0, 0, A.amt * Math.sin(c)); dN.set(0, 0, A.amt * Math.sin(c + 1.3)) }   // a little life while standing around
    mP.lerp(dP, k); mN.lerp(dN, k); this.mE = lerp(this.mE || 0, mE, k);
    let { hP, kP, hN, kN, sP, sN } = p;
    if (q.cycle) { const c = Math.sin(t * q.cycle); hP += c * q.amp; hN -= c * q.amp; kP += Math.max(0, -c) * q.amp * 1.4; kN += Math.max(0, c) * q.amp * 1.4 }
    if (this.rig.apply) { let aP = p.aP.clone().add(mP).normalize(), aN = p.aN.clone().add(mN).normalize(); if (q.armCycle) { const c = t * q.armCycle; aP = v3(.35, Math.cos(c), Math.sin(c)).normalize(); aN = v3(-.35, Math.cos(c + Math.PI), Math.sin(c + Math.PI)).normalize() } this.rig.apply({ hP, kP, hN, kN, sP, sN, lean: p.lean, elbow: p.elbow + this.mE, toe: p.toe }, aP, aN) } else {
    const b = this.rig.b; b.hipP.rotation.set(hP, 0, sP); b.hipN.rotation.set(hN, 0, -sN); b.kneeP.rotation.x = kP; b.kneeN.rotation.x = kN;
    let aP = p.aP.clone().add(mP).normalize(), aN = p.aN.clone().add(mN).normalize(); if (q.armCycle) { const c = t * q.armCycle; aP = v3(.35, Math.cos(c), Math.sin(c)).normalize(); aN = v3(-.35, Math.cos(c + Math.PI), Math.sin(c + Math.PI)).normalize() }
    b.armP.quaternion.setFromUnitVectors(v3(1, 0, 0), aP); b.armN.quaternion.setFromUnitVectors(v3(-1, 0, 0), aN); }
    const qy = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), this.yaw), qx = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), this.pitch), qt = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), this.twist);
    this.g.quaternion.copy(qy).multiply(qx).multiply(qt);
  }
  local(x, y, z) { return v3(x, y, z).applyQuaternion(this.g.quaternion).add(this.g.position) }
}
// poses: hip angle (negative brings the thigh forward), knee bend, leg spread, arm directions in body space (+z is forward)
const POSES = {
  stand: [0, 0, 0, 0, .05, .05, [.14, -1, .05], [-.14, -1, .05]],
  ready: [-.25, .45, -.25, .45, .05, .05, [.4, -.7, -.5], [-.4, -.7, -.5]],
  open: [-.05, .1, -.05, .1, .12, .12, [1, .1, .15], [-1, .1, .15]],
  lock: [0, 0, 0, 0, 0, 0, [.07, -1, 0], [-.07, -1, 0]],
  tuck: [-2.25, 2.5, -2.25, 2.5, .12, .12, [.08, -.9, .42], [-.08, -.9, .42], 0, 0, 0, .55],   // knees to the chest, hands on the shins, back rounded
  crouch: [-1.05, 1.8, -1.05, 1.8, .05, .05, [.35, -.45, -.8], [-.35, -.45, -.8]],
  dive: [0, 0, 0, 0, 0, 0, [.08, 1, 0], [-.08, 1, 0]],
  pike: [-2, 0, -2, 0, .08, .08, [.15, -.7, .7], [-.15, -.7, .7], 0, 0, 0, .8],   // folded at the hips, legs straight, reaching for the toes
  spread: [-.1, 0, -.1, 0, .75, .75, [1, .7, 0], [-1, .7, 0]],
  grab: [-2.1, 2.3, .15, .1, .05, .05, [.1, -.75, .65], [-1, .4, 0], 0, 0, 0, .12],   // one knee up with that hand on it, the other arm out
  kick: [-.6, .6, -.6, .6, .05, .05, [1, .3, .3], [-1, .3, .3], 9, .9],
  cheer: [0, 0, 0, 0, .1, .1, [.4, 1, .1], [-.4, 1, .1]],
  swim: [.1, .2, .1, .2, 0, 0, [.3, 1, 0], [-.3, 1, 0], 7, .35, 5],
  tread: [-.3, .6, -.3, .6, .2, .2, [.8, -.5, .2], [-.8, -.5, .2], 4, .3],
  run: [-.3, .4, -.3, .4, 0, 0, [.16, -.9, .15], [-.16, -.9, .15], 13, .8],
  walk: [-.1, .2, -.1, .2, 0, 0, [.12, -1, .04], [-.12, -1, .04], 7, .45],
  climb: [-1.2, 1.4, -.4, .6, .1, .1, [.3, .9, .5], [-.3, .9, .5]],
  flop: [-.1, .2, -.1, .2, .4, .4, [1, .2, 0], [-1, .2, 0]],
  hang: [-.45, .35, -.45, .35, .06, .06, [.12, 1, .05], [-.12, 1, .05]],
  sit: [-1.45, 1.5, -1.45, 1.5, .18, .18, [.55, -.55, .35], [-.55, -.55, .35]],   // sat in a tube or a raft, arms resting on the sides
};
// a jumper with a real skeleton can curl the back and bend the elbows, so these moves go all the way (same numbers as POSES, plus elbow bend and pointed toes)
const SKEL_POSES = {
  tuck: [-3.15, 2.6, -3.15, 2.6, .1, .1, [.2, -.55, .8], [-.2, -.55, .8], 0, 0, 0, .75, .9, .5],   // knees pulled up to the chest, arms wrapped round the shins, back curled
  pike: [-2.9, 0, -2.9, 0, .06, .06, [.18, .75, .65], [-.18, .75, .65], 0, 0, 0, 1.15, .1, .9],   // folded flat at the hips, legs straight out, hands to the toes
  grab: [-2.55, 2.45, -.25, .1, .05, .05, [.25, -.75, .6], [-1, .15, .1], 0, 0, 0, .35, .45, .6],   // one knee hugged up high with that hand, the other leg long, free arm out
  lock: [0, 0, 0, 0, 0, 0, [.07, -1, 0], [-.07, -1, 0], 0, 0, 0, 0, .05, .9],   // straight as a pencil, toes pointed
  sit: [-1.5, 1.55, -1.5, 1.55, .15, .15, [.6, -.55, .3], [-.6, -.55, .3], 0, 0, 0, .1, .35, .4],   // sat back in a tube or a raft
};
const ARMS = { stand: { sway: 1.1, amt: .04 }, walk: { swing: .4, el: .25 }, run: { swing: .75, el: .9 }, tread: { scull: 3.2 }, open: { wave: 2.6 }, cheer: { wave: 5, amt: .45, side: 1 } };
function poseOf(n, skel) { const a = (skel && SKEL_POSES[n]) || POSES[n] || POSES.stand; return { hP: a[0], kP: a[1], hN: a[2], kN: a[3], sP: a[4], sN: a[5], aP: v3(...a[6]).normalize(), aN: v3(...a[7]).normalize(), cycle: a[8] || 0, amp: a[9] || 0, armCycle: a[10] || 0, lean: a[11] || 0, elbow: a[12] != null ? a[12] : .12, toe: a[13] || 0, arm: ARMS[n] || null } }

/* =================== AUDIO: rapids, splashes, wind, Rich's voice =================== */
const AU = {
  ctx: null, on: S.snd, init() { if (this.ctx) return; try { this.ctx = (window.__EA && window.__EA.ctx) || new (window.AudioContext || window.webkitAudioContext)() } catch (e) { return } const c = this.ctx;
    this.out = c.createGain(); this.out.gain.value = S.snd ? .6 : 0; this.out.connect(c.destination);
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 8000; this.lp.connect(this.out);
    const len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = (b + .04 * w) / 1.04; d[i] = b * 3.2 + w * .12 }
    this.noise = buf; const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = .5; this.river = c.createGain(); this.river.gain.value = .05; bp.frequency.value = 380;   // a soft low river, no white noise src.connect(bp); bp.connect(this.river); this.river.connect(this.lp); src.start();
    const src2 = c.createBufferSource(); src2.buffer = buf; src2.loop = true; src2.playbackRate.value = 1.7; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2200; this.hiss = c.createGain(); this.hiss.gain.value = .008; src2.connect(hp); hp.connect(this.hiss); this.hiss.connect(this.lp); src2.start();
    this.wind = c.createGain(); this.wind.gain.value = 0; const src3 = c.createBufferSource(); src3.buffer = buf; src3.loop = true; src3.playbackRate.value = .6; const bw = c.createBiquadFilter(); bw.type = 'bandpass'; bw.frequency.value = 400; bw.Q.value = .7; src3.connect(bw); bw.connect(this.wind); this.wind.connect(this.out); src3.start();
  },
  // the soundtrack: one looping song for now (a spot can name its own later in jumps.json "music"), loaded after the page opens and only once you tap Go
  music() { if (!this.ctx || this.mus || S.mus === 'off' || (navigator.connection && navigator.connection.saveData)) return; const c = this.ctx; this.mus = c.createGain(); this.mus.gain.value = 0; this.mus.connect(this.lp);
    const e = window.__EA; if (e && e.ctx === c && !e.failed) { this.mus.gain.value = .32; e.src.disconnect(); e.src.connect(this.mus); e.g.disconnect(); this.musSrc = e.el; return }   // already streaming from the first tap: hand it to the game's mixer
    fetch(ROOT + 'cliff/music/' + ((SPOT.music) || 'pier-walk.mp3')).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(buf => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(this.mus); s.start(); this.musSrc = s; this.mus.gain.setTargetAtTime(S.mus === 'off' ? 0 : .32, c.currentTime, .8) }).catch(() => { }) },
  musSet(on) { if (on) { if (!this.mus) this.music(); else this.mus.gain.setTargetAtTime(.32, this.ctx.currentTime, .3) } else if (this.mus) this.mus.gain.setTargetAtTime(0, this.ctx.currentTime, .1) },
  set(on) { this.on = on; if (this.out) this.out.gain.setTargetAtTime(on ? .6 : 0, this.ctx.currentTime, .05) },
  under(on) { if (!this.ctx) return; this.lp.frequency.setTargetAtTime(on ? 380 : 8000, this.ctx.currentTime, .05) },
  burst(f, q, dur, vol, type = 'bandpass', sweep = 0) { if (!this.ctx) return; const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(), t = c.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); if (sweep) fl.frequency.exponentialRampToValueAtTime(sweep, t + dur); s.connect(fl); fl.connect(g); g.connect(this.lp); s.start(t, Math.random() * 2); s.stop(t + dur + .05) },
  splash(p) { this.burst(900, .4, .9 + p * .5, .8 * p, 'lowpass', 200); this.burst(3000, .6, .5, .35 * p, 'bandpass', 900); this.thump(70, .35 * p) },
  thump(f, v) { if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + .25); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + .35) },
  sting() { if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'square'; o.frequency.setValueAtTime(140, t); o.frequency.linearRampToValueAtTime(110, t + .6); g.gain.setValueAtTime(.18, t); g.gain.setValueAtTime(.18, t + .55); g.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + .75) },
  whoosh() { this.burst(500, 1.2, .35, .25, 'bandpass', 1600) },
  ding(f = 880) { if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + .3) },
  bird() { if (!this.ctx || !this.on) return; const c = this.ctx, t = c.currentTime, n = 2 + Math.floor(Math.random() * 3), f = 2600 + Math.random() * 1500; for (let k = 0; k < n; k++) { const o = c.createOscillator(), g = c.createGain(), s = t + k * .13; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * 1.35, s + .08); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.025, s + .02); g.gain.exponentialRampToValueAtTime(.001, s + .1); o.connect(g); g.connect(this.lp); o.start(s); o.stop(s + .12) } },
};
// Erv and Ipo call the game: every line is voiced in their own cloned voices, clips in voice/ (ei_<moment>_<n>_<who>.mp3). Whoever is jumping doesn't call their own jump.
const LINES = {
  arrive: [["erv", "Mountain water, straight off Mauna Kea. It's colder than you think, so breathe before you go.", "ei_arrive_0_erv"], ["ipo", "Fresh water, lava rock, rainforest. Galactivism!", "ei_arrive_1_ipo"], ["erv", "Alright. Feet first, eyes on the water.", "ei_arrive_2_erv"], ["ipo", "This is the spot? Oh, I am so in.", "ei_arrive_3_ipo"], ["erv", "Look at that pool. Deep and green.", "ei_arrive_4_erv"], ["ipo", "I'm keeping score. Clean entries only count.", "ei_arrive_5_ipo"]],
  heckle: [["erv", "Come on. The water's soft. The rocks, not so much.", "ei_heckle_0_erv"], ["erv", "On my count. Don't make me come up there.", "ei_heckle_1_erv"], ["ipo", "Just send it! You got this!", "ei_heckle_2_ipo"], ["erv", "Breathe. Then go.", "ei_heckle_3_erv"], ["ipo", "Don't think about it. Jump.", "ei_heckle_4_ipo"], ["ipo", "Count three. One, two…", "ei_heckle_5_ipo"], ["erv", "Water's not getting any warmer, friend.", "ei_heckle_6_erv"], ["erv", "Daylight is burning.", "ei_heckle_7_erv"], ["ipo", "The river's waiting on you!", "ei_heckle_8_ipo"], ["erv", "Edge is right there.", "ei_heckle_9_erv"], ["ipo", "Trust the run. The run knows.", "ei_heckle_10_ipo"], ["ipo", "Eh, you gonna jump or what?", "ei_heckle_11_ipo"], ["ipo", "Everybody's watching. No pressure!", "ei_heckle_12_ipo"], ["ipo", "Run um to the lip, then fly.", "ei_heckle_13_ipo"]],
  ten: [["erv", "Clean entry! The judges give that a ten!", "ei_ten_0_erv"], ["ipo", "That's a ten! I'm losing my mind!", "ei_ten_1_ipo"], ["erv", "Perfect execution. Medal-worthy.", "ei_ten_2_erv"], ["erv", "That one goes on the wall.", "ei_ten_3_erv"], ["ipo", "Galactivism! That was the real deal!", "ei_ten_4_ipo"], ["ipo", "Ho! Dinny pulling out the ten!", "ei_ten_5_ipo"], ["erv", "Forty-five plus. I need to sit down.", "ei_ten_6_erv"], ["ipo", "Somebody frame that jump!", "ei_ten_7_ipo"], ["ipo", "That was mean, bruddah. Choke points!", "ei_ten_8_ipo"], ["erv", "Flawless. I have nothing to correct.", "ei_ten_9_erv"]],
  sloppy: [["ipo", "Too crooked to count, but you lived!", "ei_sloppy_0_ipo"], ["erv", "Crooked as a politician. Straighten up.", "ei_sloppy_1_erv"], ["erv", "Almost. Like, a long way from almost.", "ei_sloppy_2_erv"], ["erv", "You went in sideways like a dropped surfboard.", "ei_sloppy_3_erv"], ["ipo", "Close. In the same way Oahu is close.", "ei_sloppy_4_ipo"], ["ipo", "Kinda pencil. More like one crayon.", "ei_sloppy_5_ipo"], ["ipo", "Judges are pretending they did not see that.", "ei_sloppy_6_ipo"], ["erv", "I have seen straighter lines at the DMV.", "ei_sloppy_7_erv"], ["erv", "Points for showing up.", "ei_sloppy_8_erv"], ["erv", "Not a flop. Not good. Just there.", "ei_sloppy_9_erv"], ["ipo", "Little bit crooked, little bit embarrassing.", "ei_sloppy_10_ipo"], ["ipo", "The river gave you a participation trophy.", "ei_sloppy_11_ipo"]],
  clean: [["erv", "Textbook. Outstanding.", "ei_clean_0_erv"], ["ipo", "Oh, that was clean!", "ei_clean_1_ipo"], ["ipo", "Beautiful. That one's going viral.", "ei_clean_2_ipo"], ["erv", "Now that is how you go in.", "ei_clean_3_erv"], ["erv", "Clean. Respect.", "ei_clean_4_erv"], ["ipo", "Like a knife through warm water.", "ei_clean_5_ipo"], ["ipo", "Barely a ripple! How?", "ei_clean_6_ipo"], ["erv", "Squared away. Good work.", "ei_clean_7_erv"], ["ipo", "Ho, so smooth, brah.", "ei_clean_8_ipo"], ["erv", "Didn't even splash my coffee.", "ei_clean_9_erv"], ["erv", "That was tidy.", "ei_clean_10_erv"], ["ipo", "The river liked that one.", "ei_clean_11_ipo"], ["ipo", "Okay, okay, you're good at this!", "ei_clean_12_ipo"], ["erv", "That is the standard. Hold it.", "ei_clean_13_erv"], ["ipo", "Straight in. Nice one.", "ei_clean_14_ipo"], ["erv", "Feet together, nice and tall. Good.", "ei_clean_15_erv"], ["erv", "Smooth landing.", "ei_clean_16_erv"], ["ipo", "Pure Wailuku style right there.", "ei_clean_17_ipo"], ["ipo", "You went in like a pencil!", "ei_clean_18_ipo"], ["ipo", "Garans the judges like that.", "ei_clean_19_ipo"]],
  big: [["ipo", "Four moves and still clean? Who are you?", "ei_big_0_ipo"], ["ipo", "Somebody film that!", "ei_big_1_ipo"], ["ipo", "How many moves was that?!", "ei_big_2_ipo"], ["erv", "Full set and stuck the landing. Outstanding.", "ei_big_3_erv"], ["erv", "All of that, then clean. Wow.", "ei_big_4_erv"], ["erv", "Busy in the air and still tidy.", "ei_big_5_erv"], ["ipo", "Ho, the combo on that!", "ei_big_6_ipo"], ["ipo", "You spun, you flipped, you nailed it!", "ei_big_7_ipo"]],
  capsize: [["ipo", "You flipped their whole ride!", "ei_capsize_0_ipo"], ["ipo", "Sorry folks! Aloha!", "ei_capsize_1_ipo"], ["erv", "Cannonball delivery.", "ei_capsize_2_erv"], ["erv", "Direct hit. Outstanding.", "ei_capsize_3_erv"], ["ipo", "Bruddah, they wen go swimming!", "ei_capsize_4_ipo"], ["erv", "Somebody owes those folks a soda.", "ei_capsize_5_erv"], ["ipo", "Tubers overboard!", "ei_capsize_6_ipo"]],
  cannon: [["erv", "Cannonball! That's how the big man does it!", "ei_cannon_0_erv"], ["ipo", "Cannonball! Everybody got wet!", "ei_cannon_1_ipo"], ["erv", "Big splash. Respect.", "ei_cannon_2_erv"], ["erv", "Payload delivered.", "ei_cannon_3_erv"], ["ipo", "The whole pool just jumped!", "ei_cannon_4_ipo"], ["ipo", "Ho, you wen soak the judges!", "ei_cannon_5_ipo"], ["erv", "Classic. My mom would be proud.", "ei_cannon_6_erv"], ["ipo", "I felt that splash from here!", "ei_cannon_7_ipo"], ["erv", "Tidal wave.", "ei_cannon_8_erv"], ["erv", "Maximum displacement. Well done.", "ei_cannon_9_erv"], ["ipo", "Choke water everywhere!", "ei_cannon_10_ipo"], ["ipo", "Splash first, style later. Love it.", "ei_cannon_11_ipo"]],
  flop: [["erv", "Ooh. Belly slap. I felt that from up here.", "ei_flop_0_erv"], ["erv", "That was a crime. I am pressing charges.", "ei_flop_1_erv"], ["ipo", "Bro, the fish are filing a noise complaint.", "ei_flop_2_ipo"], ["erv", "You hit the water like rent was due.", "ei_flop_3_erv"], ["ipo", "The river just slapped you back. Deserved.", "ei_flop_4_ipo"], ["ipo", "Ho! Dass one pancake, brah!", "ei_flop_5_ipo"], ["erv", "I have seen dropped groceries land better.", "ei_flop_6_erv"], ["erv", "Well. That was the opposite of a dive.", "ei_flop_7_erv"], ["ipo", "Somebody call the judges. And an ambulance.", "ei_flop_8_ipo"], ["erv", "Zero stars. Would not watch again.", "ei_flop_9_erv"], ["ipo", "You fell like a lawn chair off a truck.", "ei_flop_10_ipo"], ["ipo", "Even the frogs stay laughing at you!", "ei_flop_11_ipo"], ["erv", "That splash had a sound effect. Bad one.", "ei_flop_12_erv"], ["erv", "Pathetic. Drop and give me twenty laps.", "ei_flop_13_erv"], ["ipo", "I'm putting that on the blooper reel forever.", "ei_flop_14_ipo"], ["erv", "Flat. Like your jokes.", "ei_flop_15_erv"], ["ipo", "Galactivism means flying, not that. Never that.", "ei_flop_16_ipo"], ["ipo", "Brah, you wen jump or fall?", "ei_flop_17_ipo"], ["erv", "Belly red as a stop sign. Fitting.", "ei_flop_18_erv"], ["ipo", "The whole jungle heard that one!", "ei_flop_19_ipo"], ["ipo", "Bro you suck.", "ei_flop_20_ipo"], ["erv", "You should just swim home.", "ei_flop_21_erv"], ["erv", "We don't need you, sorry.", "ei_flop_22_erv"], ["ipo", "You flopped like a fish my guy!", "ei_flop_23_ipo"], ["erv", "Never do that again.", "ei_flop_24_erv"], ["ipo", "Oh my gosh, what a dork.", "ei_flop_25_ipo"], ["ipo", "Now we know why you're single.", "ei_flop_26_ipo"], ["erv", "My grandma jumps higher than that.", "ei_flop_27_erv"], ["erv", "I've seen better landings in a plane crash.", "ei_flop_28_erv"], ["erv", "If that gets a 1 this thing is rigged.", "ei_flop_29_erv"], ["erv", "Oh jeez, can you score zero?", "ei_flop_30_erv"], ["ipo", "Someone put butter on {him}, {he} is toast.", "ei_flop_31_ipo"], ["ipo", "{His} mom just texted {him} crying.", "ei_flop_32_ipo"]],
  bank: [["ipo", "You hit the wrong side of the river!", "ei_bank_0_ipo"], ["erv", "The pool is in the middle, friend.", "ei_bank_1_erv"], ["ipo", "Ho! You wen fly right ovah da water!", "ei_bank_2_ipo"], ["erv", "Too much rope. Way too much.", "ei_bank_3_erv"], ["ipo", "You found the other bank. Congrats.", "ei_bank_4_ipo"], ["erv", "Swing harder, they said. Not that hard.", "ei_bank_5_erv"]],
  neck: [["erv", "Half a flip is a full disaster.", "ei_neck_0_erv"], ["erv", "You quit that flip like a gym membership.", "ei_neck_1_erv"], ["ipo", "Bro forgot the second half of the flip!", "ei_neck_2_ipo"], ["ipo", "Eh! Finish da spin before da water!", "ei_neck_3_ipo"], ["erv", "Flip loading... failed.", "ei_neck_4_erv"], ["ipo", "Your neck just sent you a strongly worded letter.", "ei_neck_5_ipo"]],
  short: [["ipo", "You chickened out a whole step early!", "ei_short_0_ipo"], ["erv", "Commit. The edge is not a suggestion.", "ei_short_1_erv"], ["erv", "Let go at the edge, not the parking lot.", "ei_short_2_erv"], ["ipo", "Eh, da cliff stay right there, brah.", "ei_short_3_ipo"], ["erv", "Closer. Way closer.", "ei_short_4_erv"]],
  clip: [["ipo", "Whoa! You forgot to actually jump!", "ei_clip_0_ipo"], ["erv", "You gotta clear that ledge. Run it out.", "ei_clip_1_erv"], ["erv", "Release the run! Release it!", "ei_clip_2_erv"], ["ipo", "Brah, let go da button already!", "ei_clip_3_ipo"]],
  cold: [["ipo", "Cold! Oh man, that is cold!", "ei_cold_0_ipo"], ["ipo", "Mauna Kea water wakes you up. Woo!", "ei_cold_1_ipo"], ["erv", "Brr. That one gets you in the chest.", "ei_cold_2_erv"], ["ipo", "Ho, so cold, brah!", "ei_cold_3_ipo"], ["erv", "Cold. Good cold.", "ei_cold_4_erv"], ["erv", "Cold builds character.", "ei_cold_5_erv"]],
  swim: [["erv", "Swim for the flat rock downstream. Let the current help you.", "ei_swim_0_erv"], ["erv", "Flat rock, downstream. Move it.", "ei_swim_1_erv"], ["ipo", "Swim to the flat rock! The current does half the work!", "ei_swim_2_ipo"], ["erv", "Flat rock. Downstream. Go.", "ei_swim_3_erv"], ["ipo", "Eh, swim fo da flat rock, brah. Current going help you.", "ei_swim_4_ipo"], ["ipo", "Ride the current down to the flat rock.", "ei_swim_5_ipo"]],
  swept: [["erv", "Current took you. Walk it back.", "ei_swept_0_erv"], ["erv", "River gave you a free ride. Hike on up.", "ei_swept_1_erv"], ["ipo", "Ho, the current wen take you!", "ei_swept_2_ipo"], ["ipo", "Bye! See you at the bottom!", "ei_swept_3_ipo"]],
  done: [["erv", "That's enough for today. Ice your back, champ.", "ei_done_0_erv"], ["erv", "Session over. Hit the showers.", "ei_done_1_erv"], ["ipo", "That's a wrap! Same time tomorrow?", "ei_done_2_ipo"], ["erv", "Done. Good session.", "ei_done_3_erv"], ["ipo", "Pau for today, brah. Go eat.", "ei_done_4_ipo"], ["ipo", "The river will be here tomorrow. Rest up.", "ei_done_5_ipo"]],
};
const VO = { busy: 0, last: {}, cache: {}, bag: {}, prev: {}, lastT: '',
  hush() { if (this.src) try { this.src.stop() } catch (e) { } this.src = null; this.busy = 0; clearTimeout(sayT); $('say').style.display = 'none' },   // clear whatever is being said before the next jump
  async say(kind, o = {}) { const L = LINES[kind]; if (!L) return; const now = performance.now(); if (!o.cut && now < this.busy) return; if (o.cd && now - (this.last[kind] || 0) < o.cd * 1000) return; this.last[kind] = now;
    const PR = (CREW.find(c => c.id === who()) || {}).pron, pool = L.filter(l => l[0] !== who() && (PR || !l[1].includes('{'))), key = kind + '|' + who(); if (!pool.length) return; let bag = this.bag[key]; if (!bag || !bag.length) { bag = this.bag[key] = pool.slice().sort(() => Math.random() - .5); if (bag.length > 1 && (bag[bag.length - 1] === this.prev[key] || bag[bag.length - 1][1] === this.lastT)) bag.unshift(bag.pop()) }   // every line once, shuffled, before any repeats
    let l = bag.pop(); this.prev[key] = l; this.lastT = l[1];
    if (PR && l[1].includes('{')) { const cap = w => w[0].toUpperCase() + w.slice(1); l = [l[0], l[1].replace(/\{he\}/g, PR[0]).replace(/\{him\}/g, PR[1]).replace(/\{his\}/g, PR[2]).replace(/\{His\}/g, cap(PR[2])), l[2]] }   // the jumper's own pronouns
    let dur = Math.max(2.2, l[1].split(' ').length * .38);
    if (l[2] && AU.ctx && S.vo === 'on' && AU.on) { try { if (!this.cache[l[2]]) this.cache[l[2]] = fetch(ROOT + 'voice/' + l[2] + '.mp3').then(r => r.arrayBuffer()).then(b => AU.ctx.decodeAudioData(b)); const buf = await this.cache[l[2]]; if (this.src) try { this.src.stop() } catch (e) { } const s = AU.ctx.createBufferSource(); s.buffer = buf; s.connect(AU.out); s.start(); this.src = s; dur = buf.duration + .3 } catch (e) { } }
    this.busy = now + dur * 1000; sayShow(NAME[l[0]], l[1], dur) } };
const NAME = Object.assign(Object.fromEntries(CREW.map(c => [c.id, c.name])), { erv: 'Erv', ipo: 'Ipo' });
let sayT = 0; function sayShow(n, t, d) { $('sayN').textContent = n; $('sayT').textContent = t; $('say').style.display = 'flex'; clearTimeout(sayT); sayT = setTimeout(() => $('say').style.display = 'none', d * 1000); window.__say = { n, t, until: performance.now() + d * 1000 } }

/* =================== GAME STATE =================== */
const who = () => S.who;
const G = { phase: 'title', t: 0, hearts: 3, points: 0, jumps: [], camMode: S.cam, slow: 1, me: null, crew: [], first: true };
const EDGE = (() => { const z = edgeNear(JX, topNear(JX)); return { x: JX, z, y: topNear(JX) } })();
const RUNUP = 12;                       // a long run-up along the worn path to the lip
const START = v3(JX, 0, EDGE.z + RUNUP); START.y = groundY(START.x, START.z);
const LAUNCH = v3(JX, EDGE.y, EDGE.z + .15);
let J = null;   // the current jump

/* =================== TOURNAMENTS: free play, or enter a tournament against the crew for Kudoken =================== */
// Free play: jump any spot, no entry, points turn into Kudoken at the end of the day as before.
// Tournament: three jumps against three of the crew at one spot. Place 1st or 2nd to open the next spot's tournament;
// 2nd place pays exactly the next entry, so you have to win or place to keep climbing. Kudoken is the shared Fish Hawaii balance.
const TOUR = {
  ladder: [
    { spot: 'tea', entry: 0, prize: [30, 20, 10] },        // the first tournament is free
    { spot: 'jungle', entry: 20, prize: [60, 40, 20] },
    { spot: 'ocean', entry: 40, prize: [100, 60, 30] },
    { spot: 'wailuku', entry: 60, prize: [150, 90, 45] },  // the championship at the gorge
  ],
  JUMPS: 3,
  MAX: 75,   // a strong field's best: three judges' cards times the dive's difficulty. The crew's unwatched scores follow this one number.
  base: [.4, .46, .52, .58],   // how good the field is at each rung, as a share of MAX
};
const MODE = qs.get('mode') === 'tour' ? 'tour' : 'free';
const TI = TOUR.ladder.findIndex(t => t.spot === SPOT.id), TL = TOUR.ladder[TI];
const kduBal = () => { try { return (JSON.parse(localStorage.getItem('kalae-v1') || 'null') || {}).kdu || 0 } catch (e) { return 0 } };
const tourOpen = i => i === 0 || ((S.tour || {})[TOUR.ladder[i - 1].spot] || 9) <= 2;
const SPOTNAME = id => (DATA.spots.find(s => s.id === id) || { name: id }).name;
const ORD = n => ['1st', '2nd', '3rd', '4th'][n - 1] || n + 'th';
let T = null;   // the tournament under way
function tourTitle() {
  document.querySelectorAll('#modePick a').forEach(a => { a.classList.toggle('on', a.dataset.m === MODE); a.href = `/cliff?${SPOT.id === 'wailuku' ? '' : 'spot=' + SPOT.id + '&'}mode=${a.dataset.m}` });
  document.querySelectorAll('#spotPick a').forEach(a => { if (MODE === 'tour') a.href += (a.href.includes('?') ? '&' : '?') + 'mode=tour' });
  const box = $('tourBox'); if (MODE !== 'tour') { box.style.display = 'none'; return }
  box.style.display = 'block'; box.innerHTML = '';
  const line = (t, b) => { const d = document.createElement('div'); d.textContent = t; if (b) d.style.fontWeight = 700; box.append(d) };
  line(`Your Kudoken: ${kduBal()}`, true);
  TOUR.ladder.forEach((t, i) => { const best = (S.tour || {})[t.spot]; line(`${i + 1}. ${SPOTNAME(t.spot)}: entry ${t.entry || 'free'}, pays ${t.prize.join(' / ')}${best ? ` · your best ${ORD(best)}` : tourOpen(i) ? '' : ' · locked'}`) });
  if (!TL) { line('No tournament at this spot. Pick one of the four above.'); $('bGo').disabled = true; $('bGo').textContent = 'Free play only here'; return }
  if (!tourOpen(TI)) { line(`Place 1st or 2nd at ${SPOTNAME(TOUR.ladder[TI - 1].spot)} to open this one.`); $('bGo').disabled = true; $('bGo').textContent = 'Locked'; return }
  if (kduBal() < TL.entry) { line(`You need ${TL.entry} Kudoken to enter. Win it at the spot before, or in free play.`); $('bGo').disabled = true; $('bGo').textContent = `Need ${TL.entry} Kudoken`; return }
  $('bGo').textContent = TL.entry ? `Enter for ${TL.entry} Kudoken` : 'Enter free';
}
function tourStart() {
  if (MODE !== 'tour' || !TL || T) return true;
  if (!tourOpen(TI) || kduBal() < TL.entry) return false;
  addKdu(-TL.entry);
  const rivals = CREW.filter(c => c.id !== S.who).sort(() => Math.random() - .5).slice(0, 3);
  const skill = id => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997; return (h / 997 - .5) * .12 };   // each of the crew is a little better or worse, the same every time
  T = { me: [], fresh: true, cpu: rivals.map(c => ({ id: c.id, name: c.name, k: skill(c.id), s: [] })) };
  G.hearts = 3; G.points = 0; G.jumpsDone = 0; hearts(); points(); tourBar(); return true;
}
function tourJump(total) {
  if (G.cpu) return cpuScored(total);   // a rival's jump
  if (!T || T.me.length >= TOUR.JUMPS) return;
  T.me.push(Math.round((total || 0) * 10) / 10);
  T.pend = T.cpu.slice();   // after your jump, each rival takes theirs and you can watch
  tourBar();
}
function cpuRand(c) { if (!T || c.s.length >= T.me.length) return; const b = TOUR.base[TI] || .5, flop = Math.random() < .1, p = flop ? .05 + Math.random() * .06 : clamp(b + c.k + (Math.random() + Math.random() + Math.random() - 1.5) * .16, .1, .97); c.s.push(Math.round(p * TOUR.MAX * 10) / 10) }
function cpuScored(total) { const C = G.cpu; if (!C || C.scored) return; C.scored = true; C.c.s.push(Math.round((total || 0) * 10) / 10); tourBar(); setTimeout(() => { if (G.cpu === C) { finishRival(); watchNext() } }, 4600) }
// watching the rivals: each one walks up and really jumps (same physics, same judges), driven by a simple pilot; Skip fills in the rest
async function watchNext() {
  const c = T && T.pend && T.pend.shift(); if (!c) return endWatch();
  if (!G.player) { G.player = G.me; G.player.g.visible = false }
  G.cpu = { c, loading: true };   // hold the turn while their model loads, so nothing else starts a jump meanwhile
  let p = G.crew.find(q => q.id === c.id);
  if (p) p.home = { pos: p.g.position.clone(), yaw: p.yaw };
  else { G.rivP = G.rivP || {}; p = G.rivP[c.id]; if (!p) { p = new Person(await loadCrew(c.id)); p.id = c.id; G.rivP[c.id] = p } }
  p.g.visible = true; G.me = p;
  const sk = clamp(.55 + c.k * 4 + (Math.random() - .5) * .5, 0, 1);   // each rival has a steady skill, plus a little luck on the day
  G.cpu = { c, sk, t: 0, next: 0, up: 0, hold: 0, lined: false, beats: 0, plan: Math.round(1 + sk * 2.4 + Math.random()), relD: .2 + (1 - sk) * 1.6 * Math.random(), gap: .26 - sk * .12, rel: .7 + sk * .22 };
  G.phase = 'ready'; panel('pWatch'); $('watchTxt').textContent = `${c.name} is up · jump ${T.me.length} of ${TOUR.JUMPS}`;
  p.g.position.copy(START).setY(START.y + p.rig.com); p.yaw = Math.PI; p.pitch = p.twist = 0; p.setPose('stand');
  J = { st: 'stand', t: 0, v: 0, crouch: 0 };
  VO.hush(); $('pop').innerHTML = ''; $('cards').classList.remove('on'); AU.under(false); $('under').style.opacity = 0; shafts.visible = false; $('combo').style.display = 'none';
  if (SW) { ROPE.free = null; p.setPose('hang', 20); ropeTo(p.g.position.clone().add(v3(0, HOFF, 0))) }
}
function finishRival() { const p = G.me; if (!G.cpu || !G.player) return; if (G.cpu.loading) { G.cpu = null; return } if (p.home) { p.g.position.copy(p.home.pos); p.yaw = p.home.yaw; p.pitch = p.twist = 0; p.setPose('stand'); p.home = null } else p.g.visible = false; G.cpu = null }
function endWatch() { if (G.cpu) finishRival(); if (G.player) { G.me = G.player; G.player = null; G.me.g.visible = true } if (T) T.pend = null; tourBar(); toReady() }
function cpuDrive(dt) {
  const C = G.cpu, P = G.me.g.position; if (C.loading) return; C.t += dt;
  if (C.up && C.t >= C.up) { C.up = 0; runUp() }
  if (G.phase === 'ready' && J) {
    if (C.t < 1.4) return;   // a breath at the top before they go
    if (SW) { if (J.st === 'stand' && !C.hold) { runDown(); C.hold = C.t + .7 } else if (C.hold > 0 && C.t >= C.hold) { C.hold = -1; runUp() } else if (J.st === 'swing' && J.w > 0 && J.th / J.A > C.rel) runDown(); return }
    if (C.hold > 0) { if (C.t >= C.hold) { C.hold = -1; runUp() } return }
    if (C.hold < 0) return;
    const dz = P.z - LAUNCH.z;
    if (J.st === 'run' && dz <= C.relD + J.v * .6 + .6) { C.up = 0; runDown(); C.hold = C.t + .38; return }   // bend and leap with room to spare, never run off
    if (C.t >= C.next) { runDown(); C.up = C.t + .04; C.next = C.t + C.gap * (.85 + Math.random() * .3) }
    return }
  if (G.phase === 'air' && J && J.pad) autoAir(C, dt);
}
// a jumper on autopilot (the crew in a tournament): plan a dive that fits the air, pick the shape early, spin, let go in time
function autoAir(C, dt) {
  const tw = toWater(), sk = C.sk;
  if (!C.air) { const room = Math.max(0, tw - .55), maxH = Math.floor(room * 2 * POS.tuck.rev * (.75 + sk * .25)); let h = Math.min(maxH, Math.round(Math.random() * (.5 + sk * 4.2))); if (Math.random() < .08 * (1 - sk)) h = -1;
    const pos = sk > .6 && Math.random() < .4 ? 'pike' : 'tuck', btn = Math.random() < .6 ? 'back' : 'front';
    C.air = { h, btn, done: h <= 0, err: (1 - sk) * (Math.random() * 2 - 1) * .7, twist: h === 0 && Math.random() < .2 + sk * .3 };
    press(pos, true); press(h < 0 ? 'cannon' : h % 2 ? 'head' : 'feet', true); if (h > 0) press(btn, true); return }
  const A = C.air;
  if (A.twist && !A.tw0 && J.t > .35) { A.tw0 = true; press('twist', true) }
  if (A.twist && J.twHeld && Math.abs(J.tw) >= TAU - Math.abs(J.omt) * .12) press('twist', false);
  if (!A.done) { const wOpen = Math.abs(J.L) / .95, goal = A.h * Math.PI - wOpen * CTRL.tau + A.err;
    if (Math.abs(J.rot) >= goal || tw < .25) { A.done = true; press(A.btn, false) } }
}
const sum = a => Math.round(a.reduce((x, y) => x + y, 0) * 10) / 10;
function tourTable() { return [{ name: 'You', me: true, t: sum(T.me) }, ...T.cpu.map(c => ({ name: c.name, t: sum(c.s) }))].sort((a, b) => b.t - a.t) }
function tourBar() { const el = $('tourBar'); if (!T) { el.style.display = 'none'; return } el.style.display = 'block'; el.innerHTML = '';
  const h = document.createElement('b'); h.textContent = `${SPOTNAME(SPOT.id)} tournament · jump ${Math.min(T.me.length + 1, TOUR.JUMPS)} of ${TOUR.JUMPS}`; el.append(h);
  tourTable().forEach((r, i) => { const d = document.createElement('div'); d.textContent = `${i + 1}. ${r.name} ${r.t.toFixed(1)}`; if (r.me) d.style.color = '#7fe0b4'; el.append(d) }) }
function tourEnd() {
  while (T.me.length < TOUR.JUMPS) tourJump(0);   // out of stings: the rest of your jumps score nothing
  T.cpu.forEach(c => { while (c.s.length < T.me.length) cpuRand(c) }); T.pend = null;   // rivals you didn't watch
  const tab = tourTable(), place = tab.findIndex(r => r.me) + 1, prize = TL.prize[place - 1] || 0;
  addKdu(prize); S.tour = S.tour || {}; S.tour[SPOT.id] = Math.min(S.tour[SPOT.id] || 9, place); persist();
  G.phase = 'over'; panel(null); $('tourBar').style.display = 'none';
  const next = TOUR.ladder[TI + 1];
  $('rTitle').textContent = place === 1 ? `You won the ${SPOTNAME(SPOT.id)} tournament!` : `You placed ${ORD(place)}`;
  $('rTxt').textContent = prize ? `That pays ${prize} Kudoken. You have ${kduBal()} now.` : `No prize this time. You have ${kduBal()} Kudoken.`;
  const ul = $('rList'); ul.innerHTML = ''; tab.forEach((r, i) => { const li = document.createElement('li'); li.textContent = `${ORD(i + 1)}: ${r.name}, ${r.t.toFixed(1)}`; ul.append(li) });
  const li = document.createElement('li'); li.textContent = next ? (place <= 2 ? `${SPOTNAME(next.spot)} is open: entry ${next.entry} Kudoken.` : `Place 1st or 2nd here to open ${SPOTNAME(next.spot)}.`) : place === 1 ? 'Champion of the river. Every tournament is yours to defend.' : 'Win here to be champion.'; ul.append(li);
  T.over = { place, next: next && place <= 2 ? next.spot : null };
  $('bAgain').textContent = T.over.next ? `Go to ${SPOTNAME(T.over.next)}` : 'Back to the title';
  BROLL.play(place === 1 ? 'win' : place === 2 ? 'place' : 'lose', () => $('sResult').classList.add('on'));
}
tourTitle();

/* =================== ROPE SWING (a spot whose jump record has swing) =================== */
// a rope off a tree on the bank, hanging from a branch out over the pool: lean back, swing out, let go near the top
const SW = JM.swing ? Object.assign({ branchM: 7, outM: 2.6 }, JM.swing) : null, HOFF = .95;
const ROPE = { mesh: null, piv: null, R: 0, th0: 0, free: null };
if (SW) {
  START.set(JX, 0, EDGE.z + .45); START.y = groundY(START.x, START.z);
  const PIV = ROPE.piv = v3(JX, EDGE.y + SW.branchM, EDGE.z - SW.outM);
  const bark = new THREE.MeshStandardMaterial({ color: '#594536', roughness: .95, flatShading: false });
  const limb = (a, b, r0, r1) => { const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, 9, 3); g.translate(0, L / 2, 0); const m = new THREE.Mesh(g, bark); m.position.copy(a); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); m.castShadow = true; m.receiveShadow = true; scene.add(m) };
  const base = v3(JX + 3.1, 0, EDGE.z + 1.6); base.y = groundY(base.x, base.z) - .3;
  const mid = v3(base.x + .25, base.y + (PIV.y - base.y) * .55, base.z + .2), top = v3(base.x - .2, PIV.y + 2.4, base.z - .1), fork = v3(base.x + .05, PIV.y + .1, base.z);
  limb(base, mid, .62, .5); limb(mid, top, .5, .28);
  const elbow = v3(lerp(fork.x, PIV.x, .5), PIV.y + .55, lerp(fork.z, PIV.z, .55)), tip = v3(PIV.x - .6, PIV.y + .45, PIV.z - 1.3);
  limb(fork.clone().lerp(mid, .1), elbow, .3, .22); limb(elbow, tip, .22, .1);
  for (let k = 0; k < 4; k++) { const ex = elbow.clone(), d = v3(Math.sin(k * 1.9) * 2, 1.4 + k * .3, Math.cos(k * 2.3) * 1.6 - .5); limb(ex.lerp(tip, k * .25), ex.clone().add(d), .12, .05) }
  // leafy crown from the same painted tropical leaves as the jungle, no block trees
  seed = 41; const lm = new THREE.MeshStandardMaterial({ map: leafTex(256, 14, 6), alphaTest: .5, side: THREE.DoubleSide, roughness: .75 });
  const a = new THREE.PlaneGeometry(3.2, 3.2), b = a.clone(); b.rotateY(Math.PI / 2); const c = a.clone(); c.rotateX(Math.PI / 2); const cg = mergeGeometries([a, b, c]);
  const spots = []; for (let k = 0; k < 26; k++) { const t = rnd(), q = k < 12 ? top.clone().add(v3((rnd() - .5) * 4, (rnd() - .3) * 2.5, (rnd() - .5) * 4)) : elbow.clone().lerp(tip, t).add(v3((rnd() - .5) * 3, .6 + rnd() * 1.6, (rnd() - .5) * 2.6)); spots.push(q) }
  const cm = new THREE.InstancedMesh(cg, lm, spots.length), o = new THREE.Object3D(), col = new THREE.Color();
  spots.forEach((q, i) => { o.position.copy(q); o.rotation.set(rnd() * .6, rnd() * TAU, rnd() * .6); o.scale.setScalar(.8 + rnd() * .7); o.updateMatrix(); cm.setMatrixAt(i, o.matrix); cm.setColorAt(i, col.setRGB(.75 + rnd() * .3, .85 + rnd() * .25, .7 + rnd() * .2)) });
  cm.castShadow = true; scene.add(cm);
  // the rope: a cylinder from the branch to the hands, with a knot at the bottom
  const rg = new THREE.CylinderGeometry(.028, .028, 1, 6); rg.translate(0, -.5, 0);
  const rope = ROPE.mesh = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: '#c9b287', roughness: .9 })); rope.castShadow = true; scene.add(rope);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), rope.material); knot.position.y = -1; rope.add(knot); ROPE.knot = knot;
  const h0 = START.clone(); h0.y += 1 + HOFF; const hv = h0.sub(PIV); ROPE.R = hv.length(); ROPE.th0 = Math.atan2(-hv.z, -hv.y);
}
const ropeDir = th => v3(0, -Math.cos(th), -Math.sin(th));
function ropeTo(end) { if (!ROPE.mesh) return; const d = end.clone().sub(ROPE.piv), L = d.length(); ROPE.mesh.position.copy(ROPE.piv); ROPE.mesh.quaternion.setFromUnitVectors(v3(0, -1, 0), d.normalize()); ROPE.mesh.scale.set(1, L, 1); ROPE.knot.scale.set(1, 1 / L, 1) }
function swingDown() {
  if (J.st === 'stand') { J.st = 'lean'; J.t = 0; G.me.setPose('ready', 10); bRun.textContent = 'Let go to swing out'; $('bReplayR').style.display = 'none'; G.cutBack = false; if (!G.cpu) { JREC.start(); SNAP.prep() } buzz(10); return }
  if (J.st === 'swing') return ropeRelease();
}
function swingUp() { if (J.st !== 'lean') return;
  const p = J.power = clamp(J.t / .9, .15, 1), A = J.A = .55 + .6 * p, Lp = ROPE.R + HOFF;
  J.st = 'swing'; J.th = ROPE.th0; J.w = Math.sqrt(2 * 9.8 / Lp * Math.max(0, Math.cos(ROPE.th0) - Math.cos(A))); G.me.setPose('hang', 10); AU.whoosh();
  bRun.textContent = 'Let go!'; buzz(15) }
function swingStep(dt) {
  const me = G.me, P = me.g.position, Lp = ROPE.R + HOFF;
  if (J.st === 'lean') { J.t += dt; const p = clamp(J.t / .9, 0, 1); $('pmI').style.width = (p * 100).toFixed(0) + '%'; $('pmV').textContent = 'Let go!'; P.copy(START); P.y += me.rig.com - .12 * p; P.z += .25 * p; me.pitch = 0; ropeTo(P.clone().add(v3(0, HOFF, 0))); return }
  if (J.st === 'swing') { J.w -= 9.8 / Lp * Math.sin(J.th) * dt; J.th += J.w * dt;
    const hand = ROPE.piv.clone().addScaledVector(ropeDir(J.th), ROPE.R); P.copy(ROPE.piv).addScaledVector(ropeDir(J.th), Lp); me.pitch = -J.th; ropeTo(hand);
    const ph = J.w > 0 ? J.th / J.A : 0; $('pmI').style.width = (clamp(ph, 0, 1) * 100).toFixed(0) + '%'; $('pmV').textContent = J.w > 0 ? 'let go near the top' : 'swinging back';
    if (J.w < 0 && J.th < ROPE.th0 + .04) { me.pitch = 0; pop('Back on the rock', 'Let go on the way out next time', '#ffd27a'); toReady() } return }
  P.copy(START); P.y += me.rig.com; ropeTo(P.clone().add(v3(0, HOFF, 0)));
}
function ropeRelease() {
  const me = G.me, Lp = ROPE.R + HOFF, th = J.th, w = J.w;
  const vel = v3(0, Math.sin(th), -Math.cos(th)).multiplyScalar(Lp * w);
  if (J.power >= .95 && w > 0 && th / J.A < .62) vel.multiplyScalar(1.3);   // fully cranked and let go way early: you fly clear across the river
  const ph = w > 0 ? th / J.A : -1, q = w > 0 ? clamp(1 - Math.abs(ph - .85) / .55, 0, 1) : 0;
  J.edge = q; J.edgeD = 0; J.power = clamp(J.power * .5 + q * .5, 0, 1); ROPE.free = { th: th + .02, w: w * .9 };
  airInit(vel, 'leap'); J.great = q > .8; me.setPose('open', 14); buzz(20);
  pop(q > .8 ? 'Perfect release!' : q > .5 ? 'Good release' : w > 0 ? 'Let go early' : 'Let go late', th > 0 ? `${(Math.sin(th) * Lp * 3.281).toFixed(0)} ft out over the water` : 'still over the rock', q > .8 ? '#7fe0b4' : q > .5 ? '#ffd27a' : '#c9d3cf');
}
function ropeFree(dt) { if (!SW || !ROPE.free || (G.phase === 'ready' && J && J.st !== 'stand')) return; const f = ROPE.free; f.w -= 9.8 / ROPE.R * Math.sin(f.th) * dt; f.w *= 1 - .25 * dt; f.th += f.w * dt; ropeTo(ROPE.piv.clone().addScaledVector(ropeDir(f.th), ROPE.R)) }

function hearts() { $('hearts').textContent = '❤'.repeat(Math.max(0, G.hearts)) + '♡'.repeat(Math.max(0, 3 - G.hearts)) }
function points() { $('score').textContent = G.points.toLocaleString(); if (!T) { const k = Math.floor(G.points / 100); if (k < (G.paid || 0)) G.paid = k; else if (k > (G.paid || 0)) { addKdu(k - (G.paid || 0)); G.paid = k } if (G.points > S.bestSession) { S.bestSession = G.points; persist() } } else G.paid = Math.floor(G.points / 100) }
function panel(id) { ['pReady', 'pAir', 'pSwim', 'pWatch'].forEach(p => $(p).classList.toggle('on', p === id)) }
function pop(t, sub, col) { if (sub && !/^[+\d]/.test(sub)) sub = null; const d = document.createElement('div'); d.innerHTML = ''; d.textContent = t; if (col) d.style.color = col; if (sub) { const s = document.createElement('small'); s.textContent = sub; d.append(s) } $('pop').append(d); setTimeout(() => d.remove(), 1150) }
function buzz(p) { try { const sv = JSON.parse(localStorage.getItem('kalae-v1') || 'null'); if (sv && sv.vib === false) return; navigator.vibrate && navigator.vibrate(p) } catch (e) { } }   // shared vibration setting

/* title, picker, settings */
$('today').textContent = '';
{ const sub = document.querySelector('#title .sub'); if (sub) sub.textContent = `${SPOT.name} · ${SPOT.district}`; const tb = $('title'); tb.style.backgroundImage = `linear-gradient(transparent 30%,rgba(4,18,20,.92) 75%),url(${ROOT}cliff/art/title-crocs.webp)`; tb.style.backgroundSize = 'cover'; tb.style.backgroundPosition = '50% 40%';
  // looking down past Jessie's Crocs into the pool: a still shows at once, the short loop plays over it unless the phone is saving data
}
function buildWho() { const w = $('who'); w.innerHTML = ''; CREW.forEach(c => { const b = document.createElement('button'); b.className = S.who === c.id ? 'sel' : ''; const im = new Image(); im.src = ROOT + 'cliff/art/' + c.id + '.jpg'; im.alt = c.name; const n = document.createElement('b'); n.textContent = c.name; b.append(im, n); b.onclick = () => { S.who = c.id; persist(); buildWho(); if (G.phase !== 'title') setJumper() }; w.append(b) })
  const mx = document.createElement('button'); mx.className = 'soon'; mx.disabled = true; const mi = new Image(); mi.src = ROOT + 'cliff/art/maxwell.jpg'; mi.alt = 'Maxwell Edison'; const mn = document.createElement('b'); mn.textContent = 'Maxwell · soon'; mx.append(mi, mn); w.append(mx) }   // Maxwell Edison joins once his profile is in
buildWho();
function seg(el, opts, get, set) { el.innerHTML = ''; opts.forEach(([k, l]) => { const b = document.createElement('button'); b.textContent = l; b.className = get() === k ? 'on' : ''; b.onclick = () => { set(k); persist(); seg(el, opts, get, set) }; el.append(b) }) }
seg($('segSnd'), [['on', 'On'], ['off', 'Off']], () => S.snd ? 'on' : 'off', k => { S.snd = k === 'on'; AU.set(S.snd) });
seg($('segMus'), [['on', 'On'], ['off', 'Off']], () => S.mus === 'off' ? 'off' : 'on', k => { S.mus = k; AU.musSet(k === 'on') });
seg($('segVo'), [['on', 'On'], ['off', 'Captions only']], () => S.vo, k => S.vo = k);
seg($('segSlow'), [['normal', 'Normal'], ['more', 'More'], ['off', 'Real speed']], () => S.slow, k => S.slow = k);
const CAMS = [['auto', 'Auto'], ['side', 'Across the pool'], ['pov', 'GoPro'], ['water', 'From the water'], ['drone', 'Drone']];
seg($('segCam'), CAMS, () => G.camMode, k => { G.camMode = k; S.cam = k });
$('bCam').onclick = () => { const i = CAMS.findIndex(c => c[0] === G.camMode); G.camMode = CAMS[(i + 1) % CAMS.length][0]; S.cam = G.camMode; persist(); pop(CAMS.find(c => c[0] === G.camMode)[1] + ' camera') };
$('bWatchSkip').onclick = () => { if (!T) return; if (G.cpu && !G.cpu.scored) cpuRand(G.cpu.c); (T.pend || []).forEach(cpuRand); T.pend = []; endWatch() };
$('bSet').onclick = () => $('sSet').classList.add('on');
$('bWho').onclick = () => { $('sSet').classList.remove('on'); $('title').style.display = 'flex'; G.phase = 'title'; panel(null) };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => $(b.dataset.close).classList.remove('on'));

async function setJumper() {
  if (G.me) { scene.remove(G.me.g) } G.crew.forEach(p => scene.remove(p.g)); G.crew = [];
  const me = new Person(await loadCrew(S.who)); me.id = S.who; G.me = me;
  const others = ['rich', 'ipo', 'gavin', 'jason', '4waze', 'jessie', 'vidu'].filter(i => i !== S.who).slice(0, 2);
  const spots = [v3(JX - 3.2, 0, EDGE.z + 3.4), v3(JX + 2.6, 0, EDGE.z + 3.9)];
  for (let k = 0; k < others.length; k++) { const p = new Person(await loadCrew(others[k])); p.id = others[k]; const s = spots[k]; s.y = groundY(s.x, s.z) + p.rig.com; p.g.position.copy(s); p.yaw = Math.atan2(LAUNCH.x - s.x, LAUNCH.z - 1 - s.z); G.crew.push(p) }
  toReady(); setTimeout(() => RIDE.ok = true, 5000);   // riders join the river once the jump spot has loaded
}
addEventListener('pointerdown', () => { AU.init(); AU.ctx?.resume?.(); AU.set(S.snd); AU.music() }, { once: true });   // the soundtrack starts on your first tap anywhere (phones won't play sound before a tap)
$('bGo').onclick = async () => {
  if (!tourStart()) { tourTitle(); return }
  AU.init(); AU.ctx?.resume?.(); AU.set(S.snd); AU.music(); $('title').style.display = 'none'; $('bGo').disabled = true; $('bGo').textContent = 'Loading…';
  if (!G.me || G.me.id !== S.who) await setJumper(); else toReady();
  $('bGo').disabled = false; $('bGo').textContent = 'PLAY'; if (MODE === 'tour') tourTitle();
  if (G.first) { G.first = false; setTimeout(() => VO.say('arrive', { cut: true }), 500) }
};

/* =================== THE JUMP =================== */

/* =================== GROK'S CLIPS =================== */
// short vertical clips from the crew shoot, played full screen as quick cutscenes at the big moments, tap to skip.
// Two takes of most, picked at random so it stays fresh. Each clip loads only when it plays (never preloaded),
// 540x960 with no sound, about 0.4 to 1.2 MB each, and the phone keeps it after the first play.
// The game waits underneath while a clip plays. If a clip is slow to start, the game just carries on without it.
const BROLL = (() => {
  const SET = { intro: ['edge-peek', 'edge-peek-2', 'edge-peek-3', 'title-crocs', 'title-crocs-2', 'title-crocs-3', 'wet-rock-run', 'wet-rock-run-2', 'wet-rock-run-3', 'waterfall-drift', 'waterfall-drift-2', 'waterfall-drift-3'],
    jungle: ['jungle-intro', 'jungle-intro-2', 'jungle-intro-3'], tea: ['tea-intro', 'tea-intro-2', 'tea-intro-3'], ropeswing: ['rope-swing', 'rope-swing-2', 'rope-swing-3'], ocean: ['ka-lae-ocean', 'ka-lae-ocean-2', 'ka-lae-ocean-3'],
    clean: ['perfect-dive', 'perfect-dive-2', 'perfect-dive-3', 'underwater-punch', 'underwater-punch-2', 'underwater-punch-3'], great: ['judge-dia', 'judge-erv', 'perfect-dive', 'perfect-dive-2', 'perfect-dive-3'],
    ten: ['judges-ten', 'judges-ten-2', 'judges-ten-3', 'judge-buffbot', 'judge-shockbot'], cannon: ['cannonball', 'cannonball-2', 'cannonball-3'], flop: ['belly-flop', 'belly-flop-2', 'belly-flop-3'],
    dud: ['judges-wince', 'judges-wince-2', 'judges-wince-3', 'climb-out', 'climb-out-2', 'climb-out-3'], swept: ['swept', 'swept-2', 'swept-3'],
    win: ['crowd-cheer', 'crowd-cheer-2', 'crowd-cheer-3', 'high-five', 'high-five-2', 'high-five-3'], place: ['high-five', 'high-five-2', 'high-five-3'],
    tourstart: ['tour-start', 'tour-start-2', 'tour-start-3'], lose: ['tour-lose', 'tour-lose-2', 'tour-lose-3'] };
  const box = $('cut'), v = $('broll'), bag = {}, recent = []; let on = false, after = null, wait = 0, shown = false;
  const off = (navigator.connection && navigator.connection.saveData) || !v;
  function end() { if (!on) return; on = false; clearTimeout(wait); box.classList.remove('on'); v.pause(); setTimeout(() => { if (!on) { v.removeAttribute('src'); v.load() } }, 300); const f = after; after = null; f && f(shown) }   // tells the caller whether the clip really showed
  function play(key, then) {
    if (off || !SET[key]) { then && then(false); return }
    if (on) end();
    const L = SET[key]; let b = bag[key]; if (!b || !b.length) b = bag[key] = L.slice().sort(() => Math.random() - .5);   // every take once, shuffled, before any repeats
    let i = b.length - 1; while (i >= 0 && recent.includes(b[i])) i--; if (i < 0) { then && then(false); return }   // all of them just played: skip the clip this time
    const f = b.splice(i, 1)[0]; recent.push(f); if (recent.length > 2) recent.shift();
    after = then || null; on = true; shown = false; v.src = ROOT + 'cliff/broll/web/' + f + '.mp4'; v.currentTime = 0; box.classList.add('on');
    wait = setTimeout(() => { if (v.paused || v.readyState < 3) end() }, 3000);   // slow connection: skip it rather than make anyone wait
    const pr = v.play(); pr && pr.catch(() => end());
  }
  if (v) { v.addEventListener('playing', () => { clearTimeout(wait); shown = true }); v.addEventListener('ended', end); v.addEventListener('error', end); box.addEventListener('pointerdown', e => { e.preventDefault(); end() }) }
  return { play, end, active: () => on };
})();
// snapshots: Muse stills of the current jumper, good ones after a good jump, bad ones after a bad one.
// Only the next good and next bad still are fetched, during the run-up; if one isn't loaded by the landing it's skipped.
const SNAP = (() => {
  const off = !!(navigator.connection && navigator.connection.saveData), bags = {}, pre = {}; let list = null, hide = 0;
  const load = () => list ? Promise.resolve(list) : fetch(ROOT + 'cliff/art/snaps/list.json').then(r => r.ok ? r.json() : []).catch(() => []).then(l => list = Array.isArray(l) ? l : []);
  function next(kind) { const key = who() + '-' + kind, pool = (list || []).filter(f => f.startsWith(key + '-')); if (!pool.length) return null; let b = bags[key]; if (!b || !b.length) b = bags[key] = pool.slice().sort(() => Math.random() - .5); return b[b.length - 1] }   // every still once, shuffled, before any repeats
  function prep() { if (off) return; load().then(() => ['good', 'bad'].forEach(k => { const f = next(k); if (!f || (pre[k] && pre[k].f === f)) return; const im = new Image(); im.decoding = 'async'; im.src = ROOT + 'cliff/art/snaps/' + f; pre[k] = { f, im } })) }
  function show(kind) { const p = pre[kind]; if (!kind || !p || !p.im.complete || !p.im.naturalWidth) return; const b = bags[who() + '-' + kind]; if (b) b.pop(); pre[kind] = null; const el = $('snap'); el.querySelector('img').src = p.im.src; el.classList.add('on'); clearTimeout(hide); hide = setTimeout(() => el.classList.remove('on'), 3600) }
  return { prep, show };
})();
function toReady() {
  if (G.cpu) return;
  if (T && !T.over && T.pend && T.pend.length && G.hearts > 0) return watchNext();
  if (T && !T.over && T.me.length >= TOUR.JUMPS) return tourEnd();
  G.phase = 'ready'; panel('pReady'); const me = G.me; me.g.position.copy(START).setY(START.y + me.rig.com); me.yaw = Math.PI; me.pitch = me.twist = 0; me.setPose('stand');
  J = { st: 'stand', t: 0, v: 0, crouch: 0 };
  $('pmI').style.width = '0%'; $('pmV').textContent = ''; $('bRun').textContent = SW ? 'Hold to lean back' : 'Tap to run';
  $('readyTxt').textContent = '';
  if (SW) { ROPE.free = null; me.setPose('hang', 20); me.pitch = 0; ropeTo(me.g.position.clone().add(v3(0, HOFF, 0))) }
  VO.hush(); $('pop').innerHTML = ''; $('snap').classList.remove('on'); clearTimeout(showCards.t); G.pendingClip = null;   // nothing said or shown on the last jump carries into this one
  $('bReplay').style.display = 'none'; $('bReplayR').style.display = 'none'; G.cutBack = false; AU.under(false); $('under').style.opacity = 0; shafts.visible = false; $('cards').classList.remove('on');
  if (T && T.fresh) { T.fresh = false; G.introClip = true; setTimeout(() => BROLL.play('tourstart'), 600) }   // the crew lines up when a tournament starts
  else if (!G.introClip && G.hearts > 0) { G.introClip = true; setTimeout(() => BROLL.play(SW ? 'ropeswing' : SPOT.id === 'ocean' ? 'ocean' : SPOT.id === 'jungle' ? 'jungle' : SPOT.id === 'tea' ? 'tea' : 'intro'), 600) }   // one clip when you first walk up to a spot
}
const bRun = $('bRun');
// tap to start running, hold to bend the knees, let go to leap
// while running, the faster you tap the faster you run, and run speed is jump power; press and hold to crouch, let go to leap
const TAP = .3, VMAX = 7.5, EARLY = 3;   // a press has to be held a real moment before the knees bend; letting go more than 3 m back just keeps you running
function runDown(e) { e && e.preventDefault(); if (G.phase !== 'ready' || !J || G.hearts <= 0) return; if (SW) return swingDown();
  if (J.st === 'stand') { J.st = 'run'; J.t = 0; J.v = 1.2; J.vRun = 0; J.rate = 0; J.last = performance.now(); G.me.setPose('run', 12); bRun.textContent = 'Tap · hold to leap'; $('bReplayR').style.display = 'none'; G.cutBack = false; if (!G.cpu) { JREC.start(); SNAP.prep() } buzz(15); return }
  if (J.st === 'run') { J.press = performance.now(); bRun.classList.add('hot') } }
function runUp() { bRun.classList.remove('hot'); if (G.phase !== 'ready' || !J) return; if (SW) return swingUp();
  if (J.st === 'crouch') { if (G.me.g.position.z - LAUNCH.z > EARLY) { J.st = 'run'; J.press = 0; J.last = performance.now(); G.me.setPose('run', 12); pop('Too far back', 'Keep running, bend your knees near the edge', '#ffd27a'); return } return leap() }
  if (J.st === 'run' && J.press) { J.press = 0; const now = performance.now(), inst = Math.min(12, 1000 / Math.max(60, now - J.last)); J.last = now; J.rate = J.rate * .45 + inst * .55; buzz(8); AU.thump(140, .12) } }
bRun.addEventListener('pointerdown', runDown); ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => bRun.addEventListener(ev, runUp));

// The air, rebuilt after the real sport and the cliff diving games that work (Jessie's makeover, Dec 27).
// Hold BACK FLIP or FRONT FLIP to spin; TUCK spins fastest, PIKE slower, STRAIGHT slowest. Let go and the spin keeps going, slower, until you stretch out.
// HEAD, FEET or CANNONBALL picks the shape you hit the water in, any time, and never locks anything: a stretched HEAD or FEET
// bleeds the spin off and trues up the last few degrees, so letting go at the right moment is the skill shot.
// A running leap tips you forward a little, so doing nothing ends in a belly flop. Difficulty comes from a table, not from mashing:
// half somersaults by position, half twists, head first, the takeoff. Five judges, drop the high and the low, the other three times DD.
const POS = { tuck: { rev: 2.0, dd: .35, pose: 'tuck' }, pike: { rev: 1.5, dd: .42, pose: 'pike' }, straight: { rev: 1.05, dd: .5, pose: 'lock' } };
const TWIST_REV = 1.8;
const DIVE_W = 4.2;   // how fast a stretched body can roll over into a dive, radians a second (half a turn takes about three quarters of a second)
const INERTIA = { tuck: .38, pike: .6, grab: .7, kick: .85, open: 1, lock: .95, dive: .95, spread: 1.45, crouch: .5, run: 1, flop: 1.2 };
const HFT = JM.heightFt || 18, CTRL = { tau: .11 + .08 * clamp((HFT - 24) / 24, 0, 1), wob: .2 + 1.1 * clamp((HFT - 14) / 34, 0, 1) };   // higher spots: more air, but the spin bleeds off slower and the air pushes you around more
G.pos = G.pos || 'tuck';
function toWater() { const P = G.me.g.position, h = Math.max(0, P.y - .55), vy = J.vel.y; return (vy + Math.sqrt(vy * vy + 2 * 9.8 * h)) / 9.8 }
function airInit(vel, how) {
  J.st = 'air'; J.t = 0; J.vel = vel; J.how = how; J.pose = 'open'; J.held = null; J.twHeld = false; J.pos = G.pos; J.shape = null; J.cannon = false; J.bonked = false; J.short = false; J.great = false;
  J.z0 = G.me.g.position.z; J.rot = 0; J.drv = 0; J.own = 0; J.Lf = 0; J.driving = false; J.tw = 0; J.omt = 0; J.wob = 0; J.posRot = { tuck: 0, pike: 0, straight: 0 }; J.switches = 0; J.hs = 0; J.ts = 0; J.moves = []; J.mv = []; J.kinds = new Set();
  J.L = SW ? -(J.w || 0) * .5 : TAU * (.1 + .08 * (J.power || 0));   // the run tips you forward; the rope swing tips you back
  G.phase = 'air'; panel(null); J.pad = false; $('combo').style.display = 'none'; AU.whoosh(); padShow();   // the buttons wait until the jumper is clear of the rock
}
function leap() {
  const me = G.me, P = me.g.position, spring = clamp(J.crouch / .3, .15, 1), d = Math.max(0, P.z - LAUNCH.z);
  J.edgeD = d; J.edge = clamp(1 - d / 2, 0, 1);
  const vr = J.vRun || J.v; J.power = vr / VMAX; airInit(v3(0, 1.4 + 1.6 * spring + 1.2 * J.power, -(vr * .75 + .3 + 1 * spring)), 'leap'); J.great = J.power >= .85 && J.edge >= .75;
  me.setPose('open', 14); buzz(20);
  pop(d < .3 ? 'Right off the lip!' : d < 1 ? 'Good edge' : 'Jumped early', `${(d * 3.281).toFixed(1)} ft from the edge`, d < .3 ? '#7fe0b4' : d < 1 ? '#ffd27a' : '#c9d3cf');
}
function runOff() {   // never let go: over the lip at a stumble
  const me = G.me; J.edgeD = 0; J.edge = 0; airInit(v3(0, .2, -(J.v * .35)), 'stumble'); J.L = (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 2); me.setPose('flop', 10);
  pop('Ran off the edge!', 'You never let go', '#ff6b5e'); VO.say('clip', { cut: true }); buzz([60, 30, 60]);
}
// the dive table: half somersaults by position, half twists, head first and the takeoff
function ddOf(h, t, head) {
  const pr = (J && J.posRot) || {}, tot = (pr.tuck || 0) + (pr.pike || 0) + (pr.straight || 0), pos = tot > 1 ? ['tuck', 'pike', 'straight'].reduce((a, b) => (pr[a] || 0) >= (pr[b] || 0) ? a : b) : 'straight';
  const dd = Math.min(4.5, Math.round((1 + h * POS[pos].dd + t * .25 + (h >= 2 && t ? .2 : 0) + (head ? .1 : 0) + (SW ? .1 : 0)) * 10) / 10);   // flips and twists in one dive add a little more
  const dir = ((J && J.rot) || 0) < 0 ? 'back' : 'front', Dir = dir === 'back' ? 'Back' : 'Front', N = { 3: '1½', 4: 'Double', 5: '2½', 6: 'Triple', 7: '3½', 8: 'Quad' };
  let name = h === 0 ? 'Feet-first jump' : h === 1 ? `${Dir} dive` : h === 2 ? `${Dir} somersault` : `${N[Math.min(8, h)]} ${dir}`;
  if (h >= 2 && tot > 1) name += `, ${pos}`;
  const TN = ['', 'half twist', 'full twist', '1½ twists', 'double twist']; if (t) name += ` with ${TN[Math.min(4, t)]}`;
  return { dd, name, pos };
}
function padShow() {
  document.querySelectorAll('#pos button').forEach(b => b.classList.toggle('on', b.dataset.m === ((J && J.st === 'air' && J.pos) || G.pos)));
  document.querySelectorAll('#land button').forEach(b => b.classList.toggle('armed', !!J && J.shape === b.dataset.m));
  document.querySelectorAll('#pad button').forEach(b => b.classList.toggle('held', !!J && ((b.dataset.m === 'back' && J.held === -1) || (b.dataset.m === 'front' && J.held === 1) || (b.dataset.m === 'twist' && J.twHeld))));
}
function comboShow() {
  padShow(); if (!J || J.st !== 'air') return; const h = Math.round(Math.abs(J.rot) / Math.PI), t = Math.round(Math.abs(J.tw) / Math.PI), D = ddOf(h, t, h % 2 === 1);
  $('combo').innerHTML = ''; const b = document.createElement('div'); b.textContent = `${D.name} · DD ${D.dd.toFixed(1)}`;
  const s = document.createElement('small'); s.textContent = J.shape === 'head' ? 'HEAD first' : J.shape === 'feet' ? 'FEET first' : J.shape === 'cannon' ? 'CANNONBALL' : 'Pick HEAD or FEET for the water'; $('combo').append(b, s)
}
function bodyPose() { const p = J.held ? POS[J.pos].pose : J.twHeld ? 'lock' : J.shape === 'head' ? 'dive' : J.shape === 'feet' ? 'lock' : J.shape === 'cannon' ? 'tuck' : 'open'; if (p !== J.pose) { J.pose = p; G.me.setPose(p, 16) } }
function press(m, down) {
  if (POS[m] && down) { if (J && J.st === 'air' && J.held && J.pos !== m) J.switches++; G.pos = m; if (J && J.st === 'air') J.pos = m; buzz(6); padShow(); comboShow(); return }
  if (G.phase !== 'air' || !J || J.st !== 'air' || !J.pad) return;
  const dir = m === 'back' ? -1 : m === 'front' ? 1 : 0;
  if (dir) { if (down) { J.held = dir; buzz(10); AU.whoosh() } else if (J.held === dir) J.held = null }
  else if (m === 'twist') { J.twHeld = down; if (down) { buzz(8); AU.whoosh() } }
  else if (!down) return;
  else if (m === 'head' || m === 'feet' || m === 'cannon') { J.shape = J.shape === m ? null : m; J.cannon = J.shape === 'cannon'; buzz(8) }
  bodyPose(); comboShow();
}
function move(m) { press(m, true) }
document.querySelectorAll('#pos button,#pad button,#land button').forEach(b => {
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId) } catch (_) { } press(b.dataset.m, true) });
  if (b.hasAttribute('data-hold')) ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, () => press(b.dataset.m, false)));
});
const KEYS = { '1': 'tuck', '2': 'pike', '3': 'straight', 'q': 'back', 'e': 'front', 'r': 'twist', 'd': 'head', 'f': 'feet', 'c': 'cannon' };
addEventListener('keydown', e => { if (e.repeat) return; const k = e.key.toLowerCase(); if (k === ' ') { if (G.phase === 'ready') runDown(); else if (G.phase === 'swim') G.swimHold = true } if (KEYS[k]) press(KEYS[k], true) });
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (e.key === ' ') { if (G.phase === 'ready') runUp(); G.swimHold = false } if (KEYS[k] === 'back' || KEYS[k] === 'front' || KEYS[k] === 'twist') press(KEYS[k], false) });

function airStep(dt) {
  const me = G.me, P = me.g.position;
  J.t += dt; J.vel.y -= 9.8 * dt; P.addScaledVector(J.vel, dt);
  if (SW && P.y > -.2 && P.z < edgeFar(P.x, Math.max(P.y, 0)) + .5) return bankCrash();   // over-cranked the swing all the way across the river
  if (!J.pad && P.z < LAUNCH.z - .4) { J.pad = true; panel(G.cpu ? 'pWatch' : 'pAir'); $('combo').style.display = 'block'; comboShow() }   // off the rock: now the buttons show
  // let go too far back and you come down on the rock
  if (P.z > LAUNCH.z && J.vel.y < 0 && P.y - me.rig.com <= groundY(P.x, P.z)) { P.y = groundY(P.x, P.z) + me.rig.com; return cameShort() }
  bodyPose();
  const I = INERTIA[J.pose] || 1, stretched = (J.shape === 'head' || J.shape === 'feet') && !J.held;   // twisting keeps you stretched
  if (!stretched) J.driving = false;
  if (J.held) { const tgt = J.held * TAU * POS[J.pos].rev; let w = J.L / I; w += (tgt - w) * (1 - Math.exp(-dt * 9)); J.L = w * I }
  else if (J.shape === 'cannon') { J.driving = false; J.L *= Math.exp(-dt / .35) }   // hugging into a ball kills the spin
  else if (stretched) {   // HEAD or FEET: a flip's spin dies first, then the body drives over to head first (or back to feet first) at a real diver's pace, so it takes time to get there
    const w0 = J.L / I, p = me.pitch, base = J.shape === 'head' ? Math.PI : 0, fwd = w0 > -.3 ? 1 : -1;
    let tgt = base + TAU * Math.round((p - base) / TAU); if (Math.abs(tgt - p) > 2.6) { if (fwd > 0 && tgt < p) tgt += TAU; if (fwd < 0 && tgt > p) tgt -= TAU }   // the nearest way in; when it's about even, keep rolling the way you're going
    J.driving = Math.abs(w0) <= DIVE_W + .6;   // the roll-over HEAD or FEET does for you is not a trick, so the judges don't count it
    if (!J.driving) J.L *= Math.exp(-dt / CTRL.tau);   // still flipping hard: stretching out bleeds the spin off
    else { const wt = clamp((tgt - p) * 4, -DIVE_W, DIVE_W); J.L += (wt * I - J.L) * (1 - Math.exp(-dt * 7)) }
  }
  if (stretched && J.driving) J.Lf *= Math.exp(-dt / CTRL.tau); else J.Lf = J.L;   // the spin you put in yourself, fading as it would with nobody rolling you over
  J.wob = lerp(J.wob, Math.random() * 2 - 1, Math.min(1, dt * 2)); J.L += J.wob * CTRL.wob * dt;   // the air pushes you around, more the higher you go
  const w = J.L / I, d = w * dt; me.pitch += d; J.rot += d;
  let own = d; if (J.driving) { const df = J.Lf / I * dt; own = d * df > 0 ? Math.sign(d) * Math.min(Math.abs(d), Math.abs(df)) : 0 }   // while HEAD or FEET rolls you, only what your own spin would have turned counts as yours
  J.own += own; J.drv += d - own; if (J.held) J.posRot[J.pos] += Math.abs(d);
  if (J.twHeld) J.omt += (TAU * TWIST_REV - J.omt) * (1 - Math.exp(-dt * 10)); else J.omt *= Math.exp(-dt / .12);
  me.twist += J.omt * dt; J.tw += J.omt * dt;
  if (J.pad) { const h = Math.round(Math.abs(J.rot) / Math.PI), t = Math.round(Math.abs(J.tw) / Math.PI); if (h !== J.hs || t !== J.ts) { J.hs = h; J.ts = t; comboShow() } }
  if (!J.bonked && P.y < EDGE.y - .2 && P.y > -.2 && P.z > edgeNear(P.x, P.y) - .6) { J.bonked = true; J.vel.z = -1.2; J.vel.y = Math.min(J.vel.y, -1); J.L += (Math.random() < .5 ? -1 : 1) * 4; AU.thump(90, .7); AU.burst(1200, .8, .3, .5); buzz([80, 40, 80]); pop('Clipped the rock!', null, '#ff6b5e'); VO.say('clip', { cut: true }) }
  AU.wind && AU.wind.gain.setTargetAtTime(Math.min(.12, Math.abs(J.vel.y) * .015), AU.ctx.currentTime, .05);
  if (P.y <= .55) entry();
}
function bankCrash() { tourJump(0); G.phase = 'short'; panel(null); $('combo').style.display = 'none'; JREC.stop(); const me = G.me; me.setPose('flop', 8); J.vel.set(0, 0, 0);
  if (!G.cpu) flashRed(); AU.sting(); buzz([80, 40, 120]); pop('Into the far bank!', 'Way too much swing. No score.', '#ff6b5e'); VO.say('bank', { cut: true });
  setTimeout(() => { if (G.phase !== 'short') return; if (G.hearts <= 0) endSession(); else toReady() }, 2200) }
function cameShort() { tourJump(0); G.phase = 'short'; panel(null); $('combo').style.display = 'none'; JREC.stop(); G.me.setPose('stand', 8); pop('Came up short', 'You let go too far back', '#ffd27a'); VO.say('short', { cut: true }); buzz(40); setTimeout(() => { if (G.phase === 'short') toReady() }, 1600) }
/* =================== TUBERS AND RAFTERS =================== */
// river traffic floats through the pool; land a cannonball on one and it flips, riders dumped in laughing
// the crew who aren't jumping ride the river: whoever isn't up on the rock, on the jump or in this tournament takes a tube or a raft
const RIDE = { busy: new Set(), ok: false };
function freeRider() { const used = new Set([S.who, ...G.crew.map(p => p.id), ...(T ? T.cpu.map(c => c.id) : []), G.cpu && G.cpu.c && G.cpu.c.id, ...RIDE.busy]); const ids = CREW.map(c => c.id).filter(id => GLB[id] && !used.has(id)); return ids.length ? ids[Math.floor(Math.random() * ids.length)] : null }
function seatCrew(parent, x, y, z, ry, f) {
  if (!RIDE.ok || (navigator.connection && navigator.connection.saveData)) return false; const id = freeRider(); if (!id) return false; RIDE.busy.add(id); f.crew.push(id);
  loadCrew(id).then(rig => { if (f.gone || f.flip > 0) { RIDE.busy.delete(id); return } const p = new Person(rig); scene.remove(p.g); p.id = id; p.yaw = ry; p.pose = poseOf('sit', rig.spine); p.setPose('sit', 99); p.update(.016, 0);
    p.g.position.set(x, y + rig.com * .45, z); p.g.traverse(o => { if (o.isMesh) o.castShadow = true }); parent.add(p.g); f.riders.push(p.g) });
  return true }
const FLOAT = (() => {
  const list = [], ST = new THREE.MeshStandardMaterial({ color: '#202326', roughness: .5 }), SKINS = ['#e0b08f', '#b57a52', '#8a5a3b', '#f1c9a5', '#6e4630'], SUITS = ['#e8433a', '#2a7de1', '#f2b330', '#22a67a', '#d84aa8', '#1d1d1d'], RAFTS = ['#f2c230', '#e8433a', '#2a7de1'];
  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .6 }), pick = a => a[Math.floor(Math.random() * a.length)];
  function make(type) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const riders = [], crew = [];
    if (type === 'tube') { const t = new THREE.Mesh(new THREE.TorusGeometry(.5, .2, 10, 22), Math.random() < .6 ? ST : mat(pick(['#f2b330', '#ff7aa8', '#3fb6e8']))); t.rotation.x = Math.PI / 2; t.position.y = .1; body.add(t); }
    else { const c = mat(pick(RAFTS)), base = new THREE.Mesh(new THREE.BoxGeometry(2.3, .22, 1.25), c); base.position.y = .1; body.add(base);
      for (const z of [-.58, .58]) { const rim = new THREE.Mesh(new THREE.CapsuleGeometry(.15, 2.0, 4, 10), c); rim.rotation.z = Math.PI / 2; rim.position.set(0, .26, z); body.add(rim) }
      for (const x of [-1.1, 1.1]) { const rim = new THREE.Mesh(new THREE.CapsuleGeometry(.15, .95, 4, 10), c); rim.rotation.x = Math.PI / 2; rim.position.set(x, .26, 0); body.add(rim) }
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = true });
    const f = { g, body, riders, crew, type, r: type === 'tube' ? .75 : 1.35, x: -9, z: -13.5 + Math.random() * 6.5, vx: .55 + TODAY.cur * .7 + Math.random() * .25, spin: (Math.random() - .5) * .3, flip: 0, rock: 0, t: Math.random() * 9, swim: [] };
    if (type === 'tube') seatCrew(body, 0, -.05, -.1, Math.random() * TAU, f); else for (const x of [-.55, .55]) seatCrew(body, x, -.02, 0, Math.PI / 2, f);
    return f;
  }
  let next = 2.5;
  return {
    step(dt) {
      next -= dt; if (next < 0 && list.length < 3) { next = 5 + Math.random() * 6; const f = make(Math.random() < .62 ? 'tube' : 'raft'); f.g.position.set(f.x, 0, f.z); scene.add(f.g); list.push(f) }
      for (let i = list.length - 1; i >= 0; i--) { const f = list[i]; f.t += dt; f.x += f.vx * dt; f.g.position.x = f.x; f.g.position.y = Math.sin(f.t * 2.1) * .04; f.g.rotation.y += f.spin * dt;
        if (f.flip > 0) { f.flip = Math.min(1, f.flip + dt * 1.6); f.body.rotation.x = Math.PI * (1 - Math.pow(1 - f.flip, 3)); f.body.position.y = Math.sin(f.flip * Math.PI) * .8 }
        if (f.rock > 0) { f.rock = Math.max(0, f.rock - dt); f.body.rotation.z = Math.sin(f.t * 14) * .35 * f.rock }
        for (const w of f.swim) { w.t += dt; w.m.position.x += (f.vx * .8 + w.vx) * dt; w.m.position.z += w.vz * dt; w.m.position.y = -.45 + Math.sin(w.t * 3) * .05; w.m.rotation.x = Math.sin(w.t * 5) * .2 }
        if (f.x > 17) { scene.remove(f.g); f.swim.forEach(w => scene.remove(w.m)); f.gone = true; f.crew.forEach(id => RIDE.busy.delete(id)); list.splice(i, 1) } } },
    hit(P) { for (const f of list) if (f.flip === 0 && Math.hypot(P.x - f.x, P.z - f.z) < f.r + .3) return f; return null },
    capsize(f) { f.flip = .001; f.vx *= .6;
      f.riders.forEach((r, k) => { const wp = new THREE.Vector3(); r.getWorldPosition(wp); f.body.remove(r); r.position.copy(wp); r.rotation.set(0, Math.random() * TAU, 0); scene.add(r); f.swim.push({ m: r, t: Math.random() * 3, vx: (Math.random() - .3) * .4, vz: (k ? 1 : -1) * (.25 + Math.random() * .2) }) });
      f.riders = [] },
    bonk(f) { f.rock = 1 },
    list,
  };
})();

function entry() {
  const me = G.me, P = me.g.position, a = Math.abs(wrapA(me.pitch)), headDown = a > Math.PI / 2, err = headDown ? Math.PI - a : a, errD = Math.round(err * 180 / Math.PI);   // body line against straight up and down: head first at 180 is straight
  const pose = J.pose, omRev = Math.abs(J.L / (INERTIA[J.pose] || 1)) / TAU, spinning = !!J.held || omRev > 1, caught = !!J.held && errD > 20, twLeft = Math.abs(J.omt) / TAU > .4;
  const stretch = (J.shape === 'head' || J.shape === 'feet') && !J.held && !J.twHeld, hMine = Math.round(Math.abs(J.own) / Math.PI);
  let h = Math.round(Math.abs(J.rot) / Math.PI); while (h > hMine + 1) h -= 2;   // only the turns you flipped count: a roll HEAD or FEET did for you adds at most the half turn into a dive
  const t = Math.round(Math.abs(J.tw) / Math.PI), D = ddOf(h, t, headDown);
  // Jessie's lines: inside 15 is great, 15 to 30 is safe but lowish, past 30 is a dud, past 60 it stings,
  // still spinning hard into a crooked entry is a neck breaker (the worst), and only knees to the chest is a cannonball
  let kind, verdict, rip = false;
  if (J.shape === 'cannon' && !J.held) { kind = 'cannon'; verdict = 'Cannonball' }
  else if (caught || (spinning && errD > 30)) { kind = 'neck'; verdict = 'Neck breaker!' }   // caught still tucked in the flip at the water
  else if (errD <= 30) { kind = headDown ? 'dive' : 'pencil'; rip = errD <= 4 && stretch && omRev < .25 && !twLeft; verdict = rip ? (headDown ? 'Rip dive!' : 'Rip! Pencil') : headDown ? 'Clean dive' : 'Clean pencil' }
  else if (errD <= 60) { kind = 'dud'; verdict = 'Dud: too crooked' }
  else { kind = 'flop'; verdict = wrapA(me.pitch) > 0 ? 'Belly flop!' : 'Back slap!' }
  if (J.how === 'stumble' && kind !== 'flop' && kind !== 'neck') verdict = 'Fell off the edge';
  const hurt = kind === 'flop' || kind === 'neck', tricks = 0;
  J.moves = [D.name]; J.mv = [{ name: D.name, kind: 'dive', diff: D.dd, pts: 0 }];
  J.st = 'splash'; J.t = 0; G.phase = 'splash'; panel(null); $('combo').style.display = 'none';
  // the hit: how fast and how flat decides the splash, the sound and the shake
  const speed = J.vel.length(), flat = kind === 'cannon' ? .45 : Math.sin(Math.min(err, Math.PI / 2)), hit = clamp(speed / 16, 0, 1.2) * (.2 + .8 * flat);
  const pw = kind === 'cannon' ? 2.6 : rip ? .12 : kind === 'dive' || kind === 'pencil' ? .3 + hit * 1.6 + (stretch ? 0 : .4) : .7 + hit * 2.4;
  const J5 = judge({ kind, errD, rip, omRev, twLeft, stretch, shape: J.shape, h, hm: Math.min(hMine, h), pos: D.pos, pw, t, switches: J.switches, dd: D.dd, edge: J.edge || 0, power: J.power || 0, air: J.t, dist: Math.max(0, (J.z0 ?? LAUNCH.z) - P.z), headDown, ranOff: J.how === 'stumble', bonked: J.bonked }), cards = J5.cards;
  // landed on river traffic: a cannonball flips them, anything else just bounces off the tube
  const fl = FLOAT.hit(P), capsize = !!fl && kind === 'cannon', bonus = !fl ? 0 : capsize ? (fl.type === 'raft' ? 800 : 500) : 150;
  // capsizes pay Kudoken by how much damage: a raft beats a tube, every rider dumped counts, and a harder hit pays more (a 30 lb ulua pays about 30)
  let kduCap = 0; if (capsize) { const imp = clamp(J.vel.length() / 18, .5, 1.2); kduCap = Math.round(((fl.type === 'raft' ? 25 : 10) + 6 * fl.riders.length) * imp); if (!G.cpu) addKdu(kduCap) }
  if (fl) { if (capsize) { FLOAT.capsize(fl); verdict = fl.type === 'raft' ? 'Capsized the raft!' : 'Flipped a tuber!'; const dn = cards.find(c => c.id === 'dinny'); dn.score = Math.min(10, Math.round((dn.score + 2.5) * 2) / 2); dn.note = 'CAPSIZED!'; if (!G.cpu) setTimeout(() => pop(`+${kduCap} Kudoken`, fl.type === 'raft' ? 'Raft wrecked' : 'Tube flipped', '#ffd27a'), 1100) } else { FLOAT.bonk(fl); verdict += fl.type === 'tube' ? ' · bounced off a tube' : ' · bounced off a raft' } }
  if (capsize) J5.rescore();   // Dinny's capsize bump counts in the total too
  const total = J5.total, pts = hurt ? 0 : Math.round((bonus + total * 19) * (J.how === 'stumble' ? .5 : 1));
  tourJump(total);
  if (G.cpu) { J.result = { kduCap: 0, verdict: `${G.cpu.c.name}: ${verdict}`, kind, pts: 0, tricks, cards, total, mult: 1, dd: J5.dd, sum: J5.sum, parts: J5.parts, splash: pw, moves: J.moves.slice(), err: err * 180 / Math.PI };
    P.y = .5; spray(P, Math.round(4 + pw * 60), pw); crown(P, rip ? .3 : Math.max(.6, pw * .75)); bloom(P, rip ? .8 : 1.6 + pw * 1.6); ring(P, pw * .7); AU.splash(Math.min(1.6, .5 + pw * .35)); if (hurt) AU.sting();
    pop(`${G.cpu.c.name}: ${verdict}`, `${D.name} · ${total.toFixed(1)}`, hurt ? '#ff6b5e' : kind === 'dud' ? '#ff9a5e' : '#7fe0b4');
    me.setPose(hurt ? 'flop' : pose === 'dive' ? 'dive' : 'lock', 8); J.sink = v3(P.x, 0, P.z); J.vin = Math.min(9, Math.abs(J.vel.y)); const res = J.result; setTimeout(() => { if (G.cpu) showCards(res) }, 1300); return }
  J.result = { kduCap, verdict, kind, pts, tricks, cards, total, mult: 1, dd: J5.dd, sum: J5.sum, parts: J5.parts, splash: pw, moves: J.moves.slice(), err: err * 180 / Math.PI, edgeD: J.edgeD };
  G.points += pts; points(); G.jumpsDone = (G.jumpsDone || 0) + 1; S.jumps++; if (pts > S.best) S.best = pts; persist();
  P.y = .5; spray(P, Math.round(4 + pw * 60), pw); crown(P, rip ? .3 : Math.max(.6, pw * .75)); bloom(P, rip ? .8 : 1.6 + pw * 1.6); ring(P, pw * .7); ring(P, pw * .45); AU.splash(Math.min(1.6, .5 + pw * .35));
  const ms = Math.round(25 + clamp(hit, 0, 1) * 380); buzz(hurt ? [ms, 50, Math.round(ms * .7), 50, Math.round(ms * .4)] : [ms]);
  if (hurt) { flashRed(); AU.sting() }
  pop(verdict, pts ? `+${pts}` : 'No points', hurt ? '#ff6b5e' : kind === 'safe' ? '#ffd27a' : kind === 'dud' ? '#ff9a5e' : '#7fe0b4');
  JREC.banner = `${verdict} ${pts ? '+' + pts : ''}`;
  const realTen = (kind === 'pencil' || kind === 'dive') && cards.every(c => c.score >= 9.5);   // a real 10: every judge at 9.5 or better
  VO.say(J.how === 'stumble' && !hurt ? 'clip' : capsize ? 'capsize' : kind === 'cannon' ? 'cannon' : kind === 'neck' ? (Math.random() < .4 ? 'neck' : 'flop') : hurt ? 'flop' : kind === 'safe' || kind === 'dud' ? 'sloppy' : realTen && !G.lastTen ? 'ten' : D.dd >= 2.4 ? 'big' : 'clean', { cut: true });
  me.setPose(hurt ? 'flop' : pose === 'dive' ? 'dive' : 'lock', 8);
  J.sink = v3(P.x, 0, P.z); J.vin = Math.min(9, Math.abs(J.vel.y));
  const top = realTen && !G.lastTen; G.lastTen = top;   // Dinny's 10 only for a real 10, never two jumps running
  const clip = hurt ? 'flop' : kind === 'cannon' ? 'cannon' : kind === 'dud' ? (Math.random() < .5 ? 'dud' : null) : (kind === 'pencil' || kind === 'dive') ? (top ? 'ten' : J5.sum >= 26 && Math.random() < .5 ? 'great' : Math.random() < .6 ? 'clean' : null) : null;   // a near-perfect jump can get Dia or Erv holding up 9.5
  const res = J.result, snap = (kind === 'pencil' || kind === 'dive' || kind === 'cannon') ? 'good' : (hurt || kind === 'dud') ? 'bad' : null;   // a still only when no clip plays
  G.pendingClip = clip; setTimeout(() => { showCards(res); if (!clip) SNAP.show(snap) }, 1400);   // you always swim back yourself; a clip plays as the climb-out once you reach the rock
}
// five judges, scored like the real sport: each card 0 to 10 in half points, drop the highest and the lowest,
// add the other three and multiply by the dive's degree of difficulty. Every judge watches the takeoff, the flight
// and the entry, each weighing them their own way, and the entry gates the rest: a bad entry drags the whole card down.
const LANES = { wailuku: { air: 2.05 }, ocean: { air: 1.95 }, jungle: { air: 1.74 }, tea: { air: 1.56 }, ropeswing: { air: 1.38 } };
// every judge scores the whole jump with the landing weighted most, so no one card owns it; each has a taste on top
const JUDGES = [['erv', 'Erv', 'Entry'], ['dinny', 'Dinny', 'Edge'], ['dia', 'Dia', 'Air'], ['buffbot', 'Buffbot Bro', 'Style'], ['shockbot', 'ShockBot', 'Hype']];
const ENTRY_CURVE = [[0, 10], [5, 9.9], [15, 9.5], [30, 7], [40, 3], [50, 1], [60, 0]];   // inside 15 is a great landing and barely costs; 15 to 30 is safe but lower; past 30 drops fast
function entryCurve(x) { for (let i = 1; i < ENTRY_CURVE.length; i++) { const [a, va] = ENTRY_CURVE[i - 1], [b, vb] = ENTRY_CURVE[i]; if (x <= b) return va + (vb - va) * (x - a) / (b - a) } return 0 }
function judge(r) {
  const half = v => Math.round(clamp(v, 0, 10) * 2) / 2, r1 = v => Math.round(v * 10) / 10, sp = LANES[SPOT.id] || LANES.wailuku, K = r.kind, hurt = K === 'flop' || K === 'neck';
  // Jessie's scoring, out of 100 and shown on every card out of 10: top run speed 10, how close to the edge you jumped 10,
  // landing 30 (head first 30, feet first 20, cannonball 10, all at 0°), distance of the jump 10, tricks 40
  const Run = r.ranOff ? 0 : 10 * clamp(r.power, 0, 1), Edge = r.ranOff ? 0 : 10 * clamp(r.edge, 0, 1);
  const Dist = r.ranOff ? 0 : 10 * clamp(r.dist / (6.2 * sp.air), 0, 1);   // full marks for about the farthest a flat-out run and a strong leap can carry you at this spot
  // landing: inside 15° is a great landing, 15 to 30 safe but lower, 30 to 60 a dud
  const aF = x => x <= 15 ? 1 - x / 150 : x <= 30 ? .9 - (x - 15) / 15 * .4 : clamp(.5 - (x - 30) / 30 * .5, 0, .5);
  const Land = K === 'cannon' ? 10 : hurt ? 0 : (K === 'dive' || (K === 'dud' && r.headDown) ? 30 : 20) * aF(r.errD);
  // tricks: a full flip is one trick, a full twist is one trick (halves count half), your own flips only (a roll HEAD or FEET does for you doesn't count)
  // 1 trick is worth up to 20, 2 up to 30, 3 or more up to 40; flips score best, flips with other tricks better still, tricks with no flips less
  const hm = r.hm, pos = r.pos || 'tuck', fl = hm / 2, tw = r.t / 2, n = fl + tw;
  const cap = n >= 3 ? 40 : n >= 2 ? 30 + 10 * (n - 2) : n >= 1 ? 20 + 10 * (n - 1) : 20 * n;
  const q = fl >= 1 && tw >= .5 ? 1 : fl > 0 ? (pos === 'straight' ? .95 : pos === 'pike' ? .9 : .85) : .7;
  let Tr = cap * q - r.switches * 2 - Math.min(12, Math.max(0, r.omRev - .3) * 12) - (r.twLeft ? 4 : 0) - (r.bonked ? 8 : 0);   // still spinning or twisting into the water, switching positions or clipping the rock takes some back
  Tr = clamp(Tr, 0, 40); if (K === 'dud') Tr *= .3;
  const Tk = (Run + Edge) / 2;   // for the judges' notes: 0 to 10
  // each judge weighs the five parts their own way, out of 100; the five together average out to Jessie's split (run 10, edge 10, landing 30, distance 10, tricks 40)
  const W = { erv: [5, 5, 45, 5, 40], dinny: [10, 25, 30, 10, 25], dia: [5, 5, 25, 10, 55], buffbot: [10, 5, 25, 5, 55], shockbot: [20, 10, 25, 20, 25] };
  const f = [Run / 10, Edge / 10, Land / 30, Dist / 10, Tr / 40];
  const raw = JUDGES.map(([id]) => {
    let v = W[id].reduce((a, w, i) => a + w * f[i], 0) / 10;
    if (r.ranOff) v *= .2; if (hurt) v = 0; return half(v) });
  const dd = hurt ? 0 : r.ranOff || K === 'cannon' ? 1 : K === 'dud' ? Math.round((1 + (r.dd - 1) * .3) * 10) / 10 : r.dd;   // a dud keeps little of its difficulty; a cannonball and a fall keep none
  const notes = [
    hurt ? 'No.' : r.ranOff ? 'You fell off.' : K === 'cannon' ? 'Safe. Not pretty.' : `${r.errD}° off. ${r.rip ? 'Rip!' : r.errD <= 15 ? 'Clean.' : r.errD <= 30 ? 'Straighter.' : 'Dud.'}`,
    hurt ? 'OOF' : r.ranOff ? 'RAN OFF' : r.bonked ? 'HIT THE ROCK' : K === 'cannon' ? 'SPLASH!' : r.edge > .8 ? 'OFF THE LIP!' : r.edge < .3 ? 'CLOSER!' : 'CLEAN',
    hurt ? 'No.' : !r.h && !r.t ? 'Show me a flip.' : r.omRev > .6 ? 'Still spinning!' : !r.shape ? 'Arms everywhere.' : r.switches ? 'Pick a position.' : 'Tight in the air.',
    hurt ? 'Ouch.' : K === 'cannon' ? 'Classic.' : r.dd >= 2.5 ? 'That dive is nasty!' : r.dd >= 1.7 ? 'Real dive. Respect.' : 'Clean style.',
    hurt ? 'Ooh, that hurt!' : Tk >= 8 ? 'Huge leap!' : Tk >= 5 ? 'Good pop.' : 'Run harder!'];
  const cards = JUDGES.map(([id, name, lane], i) => ({ id, name, lane, score: raw[i], note: notes[i], sign: id === 'dinny' }));
  const out = { cards, dd, mult: 1, parts: { run: r1(Run), edge: r1(Edge), landing: r1(Land), distance: r1(Dist), tricks: r1(Tr), dist: r1(r.dist) },
    rescore() { const s = cards.map((c, i) => [c.score, i]).sort((a, b) => a[0] - b[0]), lo = s[0][1], hi = s[4][1]; cards.forEach((c, i) => c.drop = i === lo || i === hi); this.sum = cards.reduce((a, c, i) => i === lo || i === hi ? a : a + c.score, 0); this.total = Math.round(this.sum * dd * 10) / 10 } };
  out.rescore(); return out;
}
// after a clip you're already back up top: the clip stands in for the swim, the climb out and the walk back
function cutBack(r) {
  AU.under(false); $('under').style.opacity = 0; shafts.visible = false;
  if (G.hearts <= 0) { panel(null); showCards(r); setTimeout(endSession, 1400); return }
  if (T && !T.over && T.me.length >= TOUR.JUMPS) { panel(null); showCards(r); setTimeout(toReady, 2600); return }   // last tournament jump: read the cards, then the standings
  toReady(); showCards(r); G.cutBack = true; $('bReplayR').style.display = JREC.url ? '' : 'none';
}
function showCards(r) {
  if (!r || !r.cards) return; const el = $('cards'); el.innerHTML = '';
  r.cards.forEach((c, i) => { const d = document.createElement('div'); d.className = (c.auto ? 'jc auto' : 'jc') + (c.drop ? ' drop' : ''); d.style.animationDelay = (i * .25) + 's'; const im = c.auto ? null : new Image(); if (im) { im.src = ROOT + 'cliff/art/' + c.id + '.jpg'; im.alt = c.name } const n = document.createElement('b'); n.textContent = c.lane ? `${c.name} · ${c.lane}` : c.name; const sc = document.createElement('div'); sc.className = 'sc'; sc.textContent = c.score.toFixed(1); const t = document.createElement('small'); t.textContent = c.sign ? `holds up: ${c.note}` : c.note; if (im) d.append(im); d.append(n, sc, t); el.append(d) });
  const tot = document.createElement('div'); tot.className = 'jt'; tot.textContent = r.dd != null ? `${r.verdict} · ${r.moves[0] || ''} · ${(r.sum || 0).toFixed(1)} × DD ${r.dd.toFixed(1)} = ${r.total.toFixed(1)}` : `${r.verdict} · ${r.total.toFixed(1)}`; el.append(tot);
  el.classList.add('on'); AU.ding(990); clearTimeout(showCards.t); showCards.t = setTimeout(() => el.classList.remove('on'), 5200);
}
function flashRed() { const f = $('flashR'); f.style.transition = 'none'; f.style.opacity = 1; requestAnimationFrame(() => { f.style.transition = 'opacity .8s'; f.style.opacity = 0 }) }

function underStep(dt) {
  const me = G.me, P = me.g.position; J.t += dt;
  if (J.st === 'splash') { // plunge, slow down, cold shock, float up
    const depth = Math.min(D - .6, .9 + J.vin * .28), k = clamp(J.t / 1.1, 0, 1); P.set(J.sink.x, lerp(.4, -depth, 1 - (1 - k) ** 3), J.sink.z);
    me.pitch = lerp(me.pitch, Math.round(me.pitch / TAU) * TAU, dt * 3); me.twist = lerp(me.twist, 0, dt * 2);
    if (J.t > .9 && !J.bub) { J.bub = 1; spray(P, 60, 0, 1); AU.under(true); $('under').style.opacity = 1; shafts.visible = true; if (G.first2 !== false) { G.first2 = false; setTimeout(() => VO.say('cold', { cut: true }), 700) } }
    if (J.t > 1.1) { J.st = 'rise'; J.t = 0; me.setPose('swim', 6) }
    if (JREC.rec && J.t > .9) JREC.stop();
  } else if (J.st === 'rise') { const k = clamp(J.t / 1.3, 0, 1); P.y = lerp(P.y, -.35, k * k * .2 + dt); if (Math.random() < dt * 30) spray(P, 1, 0, 1); me.pitch = lerp(me.pitch, 0, dt * 3);
    if (P.y > -.5 && J.t > .8) { AU.under(false); $('under').style.opacity = 0; shafts.visible = false; if (!G.cpu) startSwim() } }
}
/* swim back: the current runs downstream; the shelf is downstream too, but miss it and you ride into the rapids */
function startSwim() {
  G.phase = 'swim'; panel('pSwim'); J.st = 'swim'; J.t = 0; const me = G.me; me.pitch = 0; me.twist = 0; me.setPose('tread', 6);
  J.from = me.g.position.clone(); $('bReplay').style.display = JREC.url ? '' : 'none';
  const r = J.result; $('swimTxt').textContent = `${r.verdict}${r.pts ? ' · +' + r.pts : ''}. Hold Swim for the flat rock downstream.`;
  if (G.hearts <= 0) { setTimeout(endSession, 1400); return }
  if (!G.swamOnce) { G.swamOnce = true; setTimeout(() => VO.say('swim'), 1600) }
}
function swimStep(dt) {
  const me = G.me, P = me.g.position, tgt = v3(SHELF.x - 1.6, 0, SHELF.z - 1.2);
  const cur = TODAY.cur * (.4 + .9 * sstep(-2, 14, P.x)), to = v3().subVectors(tgt, P).setY(0), d = to.length();
  const v = v3(cur, 0, 0); if (G.swimHold) v.addScaledVector(to.normalize(), 1.7);
  P.addScaledVector(v, dt); P.y = -.35 + Math.sin(J.t * 2.4) * .04; J.t += dt;
  me.yaw = Math.atan2(v.x, v.z); me.pitch = lerp(me.pitch, G.swimHold ? 1.35 : .35, dt * 4); me.setPose(G.swimHold ? 'swim' : 'tread', 6);
  if (G.swimHold && Math.random() < dt * 4) spray(v3(P.x, 0, P.z), 2, .5);
  const total = J.from.distanceTo(tgt); $('swI').style.width = clamp((1 - d / total) * 100, 0, 100) + '%'; $('swV').textContent = `${d.toFixed(0)} m`;
  if (d < .9 && G.pendingClip) { const c = G.pendingClip; G.pendingClip = null; if (JREC.rec) JREC.stop(); BROLL.play(c, played => { if (played && (G.phase === 'walk' || G.phase === 'swim' || G.phase === 'ready')) cutBack(null) }) }
  if (d < .9) { J.st = 'climb'; J.t = 0; J.from = P.clone(); me.setPose('climb', 8); $('swimTxt').textContent = 'Up on the rock.'; G.phase = 'walk' }
  else if (P.x > SHELF.x + 6) { G.pendingClip = null; $('swimTxt').textContent = 'Swept!'; VO.say('swept', { cut: true }); BROLL.play('swept'); J.st = 'climb'; J.t = 0; J.from = P.clone(); G.phase = 'walk'; J.swept = true }
}
// walk back along the worn path to the run-up
const PATHW = PATH.map(([x, dz]) => { const z = edgeNear(x, topNear(x)) + dz; return v3(x, groundY(x, z), z) });
function walkStep(dt) {
  const me = G.me, P = me.g.position; J.t += dt;
  if (J.st === 'climb') { const end = J.swept ? v3(SHELF.x + 3, SHELF.y, SHELF.z + .6) : SHELF.clone(), k = clamp(J.t / 1.2, 0, 1); P.lerpVectors(J.from, end, k); P.y = lerp(J.from.y, end.y + me.rig.com, k); me.pitch = lerp(me.pitch, 0, dt * 5);
    if (k >= 1) { J.st = 'path'; J.seg = 0; J.u = 0; me.setPose('walk', 8) } }
  else if (J.st === 'path') { const a = PATHW[J.seg], b = PATHW[J.seg + 1]; if (!b) { toReady(); return }
    const L = a.distanceTo(b); J.u += dt * 4.4 / L; if (J.u >= 1) { J.seg++; J.u = 0; if (J.seg >= PATHW.length - 3) { toReady(); return } return }
    P.lerpVectors(a, b, J.u); P.y = groundY(P.x, P.z) + me.rig.com; me.yaw = Math.atan2(b.x - a.x, b.z - a.z) }
}
$('bSwim').addEventListener('pointerdown', e => { e.preventDefault(); G.swimHold = true; $('bSwim').classList.add('hot') });
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => $('bSwim').addEventListener(ev, () => { G.swimHold = false; $('bSwim').classList.remove('hot') }));
$('bSkip').onclick = () => { if (G.hearts <= 0) return endSession(); AU.under(false); $('under').style.opacity = 0; shafts.visible = false; toReady() };
$('bReplayR').onclick = () => $('bReplay').onclick();
$('bReplay').onclick = () => { if (!JREC.url) return; const v = $('rv'); v.src = JREC.url; $('sReplay').classList.add('on'); v.play().catch(() => { }) };
$('bShare').onclick = async () => { if (!JREC.blob) return; const ext = JREC.blob.type.includes('mp4') ? 'mp4' : 'webm', f = new File([JREC.blob], `${SPOT.id}-jump.${ext}`, { type: JREC.blob.type });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { const sc = J && J.result && J.result.total != null ? `I scored ${J.result.total.toFixed(1)} on BIG ASS CLIFF JUMPAH. ` : ''; await navigator.share({ files: [f], title: `${SPOT.name} jump`, text: `${sc}Beat my score? Come try! https://fishhawaii.space/cliff` }); return } } catch (e) { }
  const a = document.createElement('a'); a.href = JREC.url; a.download = f.name; a.click() };

function endSession() {
  if (T && !T.over) return tourEnd();
  if (G.phase === 'over') return; G.phase = 'over'; panel(null); VO.say('done', { cut: true });
  const kdu = Math.floor(G.points / 100); addKdu(kdu); if (G.points > S.bestSession) S.bestSession = G.points; persist();
  $('rTitle').textContent = 'Rich called it for the day'; $('rTxt').textContent = `${G.points.toLocaleString()} points from ${G.jumpsDone || 0} jumps. That pays ${kdu} Kudoken.`;
  const ul = $('rList'); ul.innerHTML = ''; [[`Best jump ever: ${S.best.toLocaleString()}`], [`Best session: ${S.bestSession.toLocaleString()}`], [`River today: ${TODAY.tempF}°F, ${TODAY.flow}`]].forEach(([t]) => { const li = document.createElement('li'); li.textContent = t; ul.append(li) });
  $('sResult').classList.add('on');
}
$('bAgain').onclick = () => { if (T && T.over) { location.href = T.over.next ? `/cliff?${T.over.next === 'wailuku' ? '' : 'spot=' + T.over.next + '&'}mode=tour` : '/cliff?mode=tour' + (SPOT.id === 'wailuku' ? '' : '&spot=' + SPOT.id); return } $('sResult').classList.remove('on'); G.hearts = 3; G.points = 0; G.jumpsDone = 0; hearts(); points(); toReady() };

/* =================== REPLAY: a short vertical clip of every jump =================== */
const JREC = { rec: null, chunks: [], blob: null, url: null, cv: null, cx: null, banner: '',
  start() { this.banner = ''; try { if (!window.MediaRecorder || !renderer.domElement.captureStream) return; if (!this.cv) { this.cv = document.createElement('canvas'); this.cv.width = 540; this.cv.height = 960; this.cx = this.cv.getContext('2d') }
    const st = this.cv.captureStream(30); if (AU.ctx && AU.ctx.createMediaStreamDestination) { this.dest = AU.ctx.createMediaStreamDestination(); try { AU.out.connect(this.dest) } catch (e) { } this.dest.stream.getAudioTracks().forEach(t => st.addTrack(t)) }
    const types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']; const mt = types.find(t => { try { return MediaRecorder.isTypeSupported(t) } catch (e) { return false } }) || '';
    this.chunks = []; this.rec = new MediaRecorder(st, mt ? { mimeType: mt, videoBitsPerSecond: 3e6 } : {}); this.rec.ondataavailable = e => { if (e.data && e.data.size) this.chunks.push(e.data) };
    this.rec.onstop = () => { const ty = (this.rec && this.rec.mimeType || mt || 'video/webm').split(';')[0]; this.blob = this.chunks.length ? new Blob(this.chunks, { type: ty }) : null; if (this.url) URL.revokeObjectURL(this.url); this.url = this.blob ? URL.createObjectURL(this.blob) : null; this.rec = null; if (G.phase === 'swim') $('bReplay').style.display = this.url ? '' : 'none'; if (G.phase === 'ready' && G.cutBack) $('bReplayR').style.display = this.url ? '' : 'none' };
    this.rec.start(250) } catch (e) { this.rec = null } },
  stop() { try { if (this.rec && this.rec.state === 'recording') this.rec.stop() } catch (e) { } try { this.dest && AU.out.disconnect(this.dest) } catch (e) { } this.dest = null },
  frame() { if (!this.rec || this.rec.state !== 'recording') return; const c = this.cx, W0 = 540, H0 = 960, src = renderer.domElement, sw = src.width, sh = src.height; let cw = sw, ch = sw * 16 / 9; if (ch > sh) { ch = sh; cw = sh * 9 / 16 } c.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, W0, H0);
    c.font = 'italic 600 30px Georgia,serif'; c.fillStyle = 'rgba(255,255,255,.92)'; c.textAlign = 'left'; c.fillText(`${SPOT.name} · ${SPOT.district.split(',')[0]}`, 22, 52);
    if (J && J.moves && J.moves.length) { c.font = '700 24px system-ui,sans-serif'; c.fillStyle = '#fff'; c.fillText(J.moves.slice(-3).join(' · '), 22, 90) }
    if (this.banner) { c.font = '800 44px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(this.banner, W0 / 2, 180); c.fillStyle = '#ffd27a'; c.fillText(this.banner, W0 / 2, 180) } } };

/* =================== CAMERA =================== */
const camPos = v3(POOL.x, 5.5, -12.5), camLook = v3(0, 3, 0); cam.position.copy(camPos); let snap = true;
// drag to swing the camera within a half panorama (about 90 degrees either way, out to a side view of the run-up, never behind the rock), pinch or scroll to zoom; double tap to reset
let dragYaw = 0, dragPitch = 0, zoom = 1; { const pts = new Map(); let pinch = 0, lastTap = 0;
  renderer.domElement.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]) } const now = performance.now(); if (pts.size === 1 && now - lastTap < 300) { dragYaw = 0; dragPitch = 0; zoom = 1 } lastTap = now });
  addEventListener('pointermove', e => { const d = pts.get(e.pointerId); if (!d) return; if (pts.size >= 2) { pts.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...pts.values()], dist = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom = clamp(zoom * pinch / dist, .45, 2.2); pinch = dist; return } dragYaw = clamp(dragYaw + (e.clientX - d[0]) * .008, -1.55, 1.55); dragPitch = clamp(dragPitch + (e.clientY - d[1]) * .005, -.35, .85); pts.set(e.pointerId, [e.clientX, e.clientY]) });
  const up = e => { pts.delete(e.pointerId); pinch = 0 }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  renderer.domElement.addEventListener('wheel', e => { zoom = clamp(zoom * (e.deltaY > 0 ? 1.1 : .9), .45, 2.2) }, { passive: true }) }
function camStep(dt) {
  const me = G.me; if (!me) { const t = performance.now() * .00005; camPos.set(POOL.x + Math.sin(t) * 9, 5.5, -12.5 + Math.cos(t) * 1.5); camLook.set(JX, H * .6, EDGE.z); cam.position.lerp(camPos, .05); cam.lookAt(camLook); return }
  const P = me.g.position; let mode = G.camMode, pos, look = P.clone();
  if (mode === 'auto') mode = G.phase === 'ready' ? 'side' : G.phase === 'air' ? 'side' : G.phase === 'swim' ? 'swim' : G.phase === 'walk' ? 'side' : 'side';
  if (G.phase === 'splash' && P.y < 0 && J.t > .9) mode = 'under';   // hold the shot on the splash a moment before going under
  if (G.phase === 'swim' && mode === 'pov') mode = 'swim';
  if (mode === 'pov') { } else if (mode === 'side') { pos = v3(P.x + 3.5, Math.max(1.8, P.y * .85 + 1.6), Math.max(Math.min(P.z, EDGE.z) - 13, edgeFar(P.x + 3.5, 1) + 1.4)); look.y = Math.max(P.y, .8) }
  else if (mode === 'water') { pos = v3(P.x + 4, .45, EDGE.z - 8.5); look.y = Math.max(P.y, 1) }
  else if (mode === 'drone') { pos = v3(P.x - 9, Math.max(P.y, 0) + 11, P.z - 12) }
  else if (mode === 'swim') { pos = v3(P.x - 4.5, 2.6, P.z - 4.5); look = v3(SHELF.x, .5, SHELF.z) .lerp(P, .5) }
  else if (mode === 'under') { pos = v3(P.x + 1.4, Math.min(P.y + .2, -.5), P.z - 2.2); look = P.clone() }
  me.inner.visible = mode !== 'pov';
  if (mode === 'pov') { const eye = me.local(0, .74, .3), f = me.local(0, .45, 2.4); if (G.phase === 'ready') f.y -= .55; cam.position.copy(eye); cam.lookAt(f); return }
  if (mode !== 'under' && mode !== 'pov') { const off = pos.clone().sub(look); off.applyAxisAngle(v3(0, 1, 0), dragYaw); off.y += dragPitch * off.length() * .6; off.multiplyScalar(zoom); pos = look.clone().add(off) }
  if (mode !== 'under' && pos.y < .3) pos.y = .3;
  // keep the camera out of the rock and the hillsides: slide it in toward the jumper until it has clear air
  if (mode !== 'under' && mode !== 'pov') { const solid = q => (q.z > edgeNear(q.x, q.y) - .6 && q.y < groundY(q.x, q.z) + .8) || (q.z < edgeFar(q.x, Math.max(q.y, 0)) + .6 && q.y < landFar(q.x, edgeFar(q.x, topFar(q.x)) - q.z) + .8);
    if (solid(pos)) { const top = pos.clone(); top.y = Math.max(groundY(top.x, top.z), landFar(top.x, edgeFar(top.x, topFar(top.x)) - top.z)) + 1.7; if (!solid(top)) pos = top }   // swung round over the hill: ride above the ground for a side view of the run-up
    for (let k = 0; k < 14 && solid(pos); k++) { pos.lerp(look, .18); pos.y += .35 } }
  const k = snap ? 1 : 1 - Math.exp(-dt * (mode === 'under' ? 9 : 4)); snap = false;
  camPos.lerp(pos, k); camLook.lerp(look, Math.min(1, k * 1.6)); cam.position.copy(camPos); cam.lookAt(camLook);
}
function underwaterLook(on) { airRays.visible = !on && !MOB; if (on) { scene.fog.color.set(WL.under); scene.fog.near = 1; scene.fog.far = 22 * Math.min(1, .14 / WL.clear + .3); scene.background = new THREE.Color(WL.under) } else { scene.fog.color.copy(FOG.color); scene.fog.near = FOG.near; scene.fog.far = FOG.far; scene.background = null } }

/* =================== LOOP =================== */
const clock = new THREE.Clock(); let birdT = 3, wasUnder = false;
function loop() {
  requestAnimationFrame(loop);
  try { step() } catch (e) { showErr(e) }
}
function step() {
  const rdt = Math.min(.05, clock.getDelta()); let ts = 1;
  if (BROLL.active()) return;   // the game waits while a clip plays
  if (G.phase === 'air' || (G.phase === 'splash' && J && J.t < .5)) ts = S.slow === 'more' ? .3 : S.slow === 'off' ? 1 : .45;
  G.slow = lerp(G.slow, ts, 1 - Math.exp(-rdt * 6)); const dt = rdt * G.slow; G.t += dt; WU.uTime.value += rdt;
  if (G.me) {
    if (G.cpu) cpuDrive(rdt);   // a rival's turn drives itself
    const me = G.me, P = me.g.position;
    ropeFree(dt);
    if (G.phase === 'ready' && J && SW) swingStep(dt);
    else if (G.phase === 'ready' && J) {
      if (J.st === 'run' || J.st === 'crouch') { J.t += dt;
        if (J.st === 'run' && J.press && performance.now() - J.press > TAP * 1000) { J.press = 0; J.st = 'crouch'; J.crouch = 0; J.vRun = J.v; me.setPose('crouch', 14) }   // held: bend the knees
        if (J.st === 'run') { const gap = (performance.now() - J.last) / 1000; if (J.rate > 0 && gap > 1.6 / J.rate) J.rate *= 1 - 2 * dt; const tgt = clamp(1.2 + J.rate * .9, 1.2, VMAX); J.v += (tgt - J.v) * (tgt > J.v ? 2.5 : 1.2) * dt } else J.v = Math.max(J.v * (1 - 1.8 * dt), .6); if (J.st === 'crouch') J.crouch += dt;
        P.z -= J.v * dt; P.x = JX; const ground = groundY(P.x, P.z); P.y = ground + me.rig.com - (J.st === 'crouch' ? .28 * clamp(J.crouch / .3, 0, 1) : 0);
        const left = Math.max(0, P.z - LAUNCH.z); $('pmI').style.width = ((J.st === 'crouch' ? J.vRun : J.v) / VMAX * 100).toFixed(0) + '%'; $('pmV').textContent = J.st === 'crouch' ? 'Let go!' : '';
        $('readyTxt').textContent = `${(left * 3.281).toFixed(0)} ft`;
        if (Math.random() < rdt * .5) VO.say('heckle', { cd: 5 });
        if (P.z <= LAUNCH.z) runOff() }
      else { P.y = groundY(P.x, P.z) + me.rig.com }
    } else if (G.phase === 'air') airStep(dt);
    else if (G.phase === 'splash') underStep(dt);
    else if (G.phase === 'swim') swimStep(dt);
    else if (G.phase === 'walk') walkStep(dt);
    me.update(dt, G.t);
    G.crew.forEach((p, i) => { const cheer = (G.phase === 'splash' || G.phase === 'swim') && J && J.result && J.result.kind !== 'flop' && J.result.kind !== 'head'; p.setPose(cheer ? 'cheer' : 'stand', 4); p.update(rdt, G.t + i); p.yaw = lerp(p.yaw, Math.atan2(P.x - p.g.position.x, P.z - p.g.position.z), rdt * 2) });
    sun.target.position.set(P.x, 0, P.z); sun.position.copy(SUN).multiplyScalar(80).add(sun.target.position);
  }
  const under = cam.position.y < 0; if (under !== wasUnder) { wasUnder = under; underwaterLook(under) }
  fxStep(dt); camStep(rdt);
  FLOAT.step(dt); birdT -= rdt; if (birdT < 0) { birdT = 4 + Math.random() * 9; AU.bird() }
  if (AU.wind && G.phase !== 'air') AU.wind.gain.setTargetAtTime(0, AU.ctx.currentTime, .2);
  renderer.render(scene, cam); JREC.frame();
}
hearts(); points();
$('load').remove();
if (window.__goWait) $('bGo').click();
loop();
window.__KR = { press, autoAir, ddOf, camDrag: (y, p, z) => { dragYaw = y; dragPitch = p; zoom = z }, FLOAT, renderer, G, S, TODAY, move, scene, cam, EDGE, J: () => J, runDown, runUp, setJumper };
