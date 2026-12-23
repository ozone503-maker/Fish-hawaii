// Fish Hawaii offshore world: sky, sun, Kona coast and mountains, and an ocean that goes
// from clear turquoise over the reef to deep Kona blue. World units are metres.
// x = east, z = south, origin = Kailua pier. Shared-ready for the spearfishing game.
import * as THREE from 'three';

// Kona coast, north to south, metres from Kailua pier (traced from lat/long of real points).
export const COAST = [
  [17400, -44000], [15300, -34400], [7200, -24200], [-700, -19500], [-6900, -9800], [-3000, -3400],
  [0, 0], [3500, 8700], [6900, 18000], [8700, 24200], [9000, 50800], [33100, 80600]
];
export const SUN_DIR = new THREE.Vector3(-.62, .5, .22).normalize(); // Kona afternoon sun, out over the sea

// signed distance to the coast, + out at sea (west), - inland
export function coastDist(x, z) {
  let best = 1e12, sign = 1;
  for (let i = 0; i < COAST.length - 1; i++) {
    const [ax, az] = COAST[i], [bx, bz] = COAST[i + 1];
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    const px = ax + dx * t - x, pz = az + dz * t - z, d = px * px + pz * pz;
    if (d < best) { best = d; sign = (dx * (z - az) - dz * (x - ax)) > 0 ? 1 : -1 }
  }
  return Math.sqrt(best) * sign;
}

// Kona sea floor: a narrow reef shelf, then the drop-off into very deep water
export function seaDepth(x, z) {
  const s = coastDist(x, z);
  if (s <= 0) return 0;
  if (s < 450) return 1.5 + s * .04;
  if (s < 700) return 19.5 + (s - 450) * .2;
  if (s < 1400) return 69.5 + (s - 700) * .77;
  return Math.min(4500, 610 + (s - 1400) * .35);
}

const COAST_GLSL = (() => {
  const pts = COAST.map(p => `vec2(${p[0].toFixed(1)},${p[1].toFixed(1)})`).join(',');
  return `
const int NC=${COAST.length};
const vec2 CP[NC]=vec2[NC](${pts});
float coastDist(vec2 p){float best=1e12;float sg=1.;
  for(int i=0;i<NC-1;i++){vec2 a=CP[i],b=CP[i+1];vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);vec2 q=a+d*t-p;float dd=dot(q,q);
    if(dd<best){best=dd;sg=(d.x*(p.y-a.y)-d.y*(p.x-a.x))>0.?1.:-1.;}}
  return sqrt(best)*sg;}
float seaDepth(vec2 p){float s=coastDist(p);if(s<=0.)return 0.;if(s<450.)return 1.5+s*.04;if(s<700.)return 19.5+(s-450.)*.2;if(s<1400.)return 69.5+(s-700.)*.77;return min(4500.,610.+(s-1400.)*.35);}
`;
})();

// ---------- waves (shared by CPU and GPU so boats ride the same sea) ----------
export const WAVES = [
  { dir: [.94, .34], L: 62, A: .42, Q: .35 },  // south-west swell
  { dir: [.7, -.71], L: 34, A: .22, Q: .35 },
  { dir: [-.2, .98], L: 19, A: .1, Q: .4 },
  { dir: [.98, -.2], L: 9.5, A: .045, Q: .4 },
  { dir: [-.6, -.8], L: 4.6, A: .02, Q: .4 }
];
export const SEA = { amp: 1 };
export function waveH(x, z, t) {
  let h = 0;
  for (const w of WAVES) {
    const k = Math.PI * 2 / w.L, c = Math.sqrt(9.81 / k);
    h += w.A * SEA.amp * Math.sin(k * (w.dir[0] * x + w.dir[1] * z) - k * c * t);
  }
  return h;
}
export function waveSlope(x, z, t) {
  let sx = 0, sz = 0;
  for (const w of WAVES) {
    const k = Math.PI * 2 / w.L, c = Math.sqrt(9.81 / k), ph = k * (w.dir[0] * x + w.dir[1] * z) - k * c * t;
    const d = w.A * SEA.amp * k * Math.cos(ph); sx += d * w.dir[0]; sz += d * w.dir[1];
  }
  return [sx, sz];
}
const WAVE_GLSL = `
uniform float uAmp;
const int NW=${WAVES.length};
const vec4 WV[NW]=vec4[NW](${WAVES.map(w => `vec4(${w.dir[0].toFixed(3)},${w.dir[1].toFixed(3)},${w.L.toFixed(2)},${w.A.toFixed(3)})`).join(',')});
const float WQ[NW]=float[NW](${WAVES.map(w => w.Q.toFixed(2)).join(',')});
vec3 gerstner(vec2 p,float t,float fade){vec3 o=vec3(0.);for(int i=0;i<NW;i++){vec2 d=WV[i].xy;float k=6.28318/WV[i].z;float c=sqrt(9.81/k);float a=WV[i].w*uAmp*fade;float ph=k*dot(d,p)-k*c*t;
  o.x+=WQ[i]*a*d.x*cos(ph);o.z+=WQ[i]*a*d.y*cos(ph);o.y+=a*sin(ph);}return o;}
vec3 waveNormal(vec2 p,float t,float fade){vec2 s=vec2(0.);for(int i=0;i<NW;i++){vec2 d=WV[i].xy;float k=6.28318/WV[i].z;float c=sqrt(9.81/k);float a=WV[i].w*uAmp*fade;float ph=k*dot(d,p)-k*c*t;s+=a*k*cos(ph)*d;}
  return normalize(vec3(-s.x,1.,-s.y));}
`;

const SKY_GLSL = `
uniform vec3 uSun;
// Kona sky from afternoon blue to sunset: orange low toward the sun, pink belt and violet away from it
float duskK(){return 1.-smoothstep(0.,.32,uSun.y);}
vec3 sunCol(){return mix(vec3(1.,.93,.8),vec3(1.,.46,.14),duskK());}
vec3 skyCol(vec3 d){float dusk=duskK();float below=smoothstep(.01,-.08,uSun.y);
  float y=max(d.y,-.05);float hy=pow(clamp(y,0.,1.),.45);
  vec2 dh=normalize(d.xz+vec2(1e-5)),sh=normalize(uSun.xz+vec2(1e-5));float toward=dot(dh,sh)*.5+.5;
  vec3 zen=mix(vec3(.07,.27,.66),vec3(.08,.12,.34),dusk);
  vec3 horS=mix(vec3(.5,.36,.6),vec3(1.,.52,.2),pow(toward,2.2));
  vec3 hor=mix(vec3(.62,.79,.93),horS,dusk);
  vec3 c=mix(hor,zen,hy);
  c+=dusk*vec3(.38,.1,.22)*exp(-pow((y-.14)*6.,2.))*(1.-toward*.6);
  c+=dusk*vec3(.35,.12,.0)*exp(-y*14.)*pow(toward,6.);
  float sd=max(dot(d,uSun),0.);
  c+=sunCol()*(pow(sd,8.)*(.25+.55*dusk)+pow(sd,64.)*(.6+.9*dusk));
  c*=mix(1.,.32,below);
  if(d.y<0.)c=mix(c,mix(vec3(.36,.55,.72),vec3(.22,.17,.26),dusk),clamp(-d.y*12.,0.,1.));
  return c;}
`;

export function makeSky() {
  const g = new THREE.SphereGeometry(140000, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { uSun: { value: SUN_DIR }, uUnder: { value: 0 }, uFlash: { value: 0 } },
    vertexShader: `varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `${SKY_GLSL}uniform float uUnder,uFlash;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);float sd=max(dot(d,uSun),0.);float dk=duskK();
      float disc=smoothstep(.9993-dk*.0004,.9996-dk*.0003,sd)*smoothstep(-.001,.002,d.y);vec3 dc=mix(vec3(1.,.95,.85)*3.,vec3(1.,.42,.12)*2.2,dk);dc=mix(dc,vec3(.25,1.,.45)*2.,uFlash);c+=dc*disc;
      if(uUnder>.5){c=mix(vec3(.01,.12,.25),vec3(.05,.45,.6),clamp(d.y*.5+.5,0.,1.));}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return mesh;
}

// Radial ocean grid that follows the camera. Waves and seabed colour are worked out in world space.
export function makeOcean() {
  const rings = 120, segs = 160, pos = [], idx = [];
  for (let i = 0; i <= rings; i++) {
    const r = i === 0 ? 0 : 1.2 * Math.pow(1.088, i) - 1.2;
    for (let j = 0; j < segs; j++) { const a = j / segs * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r) }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) {
    const a = i * segs + j, b = i * segs + (j + 1) % segs, c = (i + 1) * segs + j, d = (i + 1) * segs + (j + 1) % segs;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const U = {
    uTime: { value: 0 }, uAmp: { value: 1 }, uSun: { value: SUN_DIR }, uCam: { value: new THREE.Vector3() }, uCamE: { value: new THREE.Vector3() }, uFish: { value: new THREE.Vector4() },
    uUnder: { value: 0 },
    uBoat: { value: new THREE.Vector4(0, 0, 0, -1) },   // x,z, speed m/s, heading (rad)
    uBoatSize: { value: new THREE.Vector2(11, 4) },
    uFoam: { value: new THREE.Vector4(0, 0, 0, 0) }      // splash: x,z,radius,strength
  };
  const m = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide, fog: false,
    vertexShader: `${WAVE_GLSL}
      uniform float uTime;uniform vec3 uCam;varying vec3 vW;varying float vFade;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){vec3 p=position+vec3(uCam.x,0.,uCam.z);float dc=length(p.xz-uCam.xz);float fade=1.-smoothstep(500.,4000.,dc);
        vec3 g=gerstner(p.xz,uTime,fade);p+=g;vW=p;vFade=fade;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `${WAVE_GLSL}${SKY_GLSL}${COAST_GLSL}
      uniform float uTime,uUnder;uniform vec3 uCam,uCamE;uniform vec4 uBoat,uFoam,uFish;uniform vec2 uBoatSize;varying vec3 vW;varying float vFade;
      #include <logdepthbuf_pars_fragment>
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
      void main(){
        #include <logdepthbuf_fragment>
        vec2 p=vW.xz;float dc=length(vW-uCamE);
        vec3 n=waveNormal(p,uTime,vFade);
        // small ripples
        float df=1.-smoothstep(30.,400.,dc);
        vec2 e=vec2(.35,0.);vec2 rp=p*1.7+vec2(uTime*.6,uTime*.35);
        float r0=vn(rp)+.5*vn(rp*2.3-uTime*.4);float rx=vn(rp+e.xy)+.5*vn((rp+e.xy)*2.3-uTime*.4);float rz=vn(rp+e.yx)+.5*vn((rp+e.yx)*2.3-uTime*.4);
        n=normalize(n+vec3(r0-rx,0.,r0-rz)*.55*df);
        vec3 v=normalize(uCamE-vW);
        bool under=uUnder>.5;
        if(under){n=-n;}
        float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);
        vec3 R=reflect(-v,n);
        // sea floor seen through the water: turquoise over sand, dark over coral, deep blue past the drop-off
        float depth=seaDepth(p);
        vec2 rfr=p-v.xz/max(v.y,.15)*min(depth,40.)*.25;
        float coral=smoothstep(.52,.62,fbm(rfr*.045))*.85+smoothstep(.55,.7,fbm(rfr*.21))*.3;
        float sandRip=.9+.1*sin(dot(rfr,vec2(.8,.6))*2.3+fbm(rfr*.3)*4.);
        vec3 sand=vec3(.93,.9,.78)*sandRip;vec3 reef=mix(sand,vec3(.16,.2,.17),clamp(coral,0.,1.));
        float caust=pow(abs(sin(fbm(rfr*.5+uTime*.12)*12.)),6.)*.35*(1.-smoothstep(5.,25.,depth));
        reef+=caust;
        vec3 shallow=vec3(.07,.78,.78);vec3 deep=vec3(.008,.11,.33);
        float vis=pow(exp(-depth/(12.+5.*max(v.y,.0))),.8);
        vec3 body=mix(deep,mix(shallow*.55,reef*shallow*1.15,.8),vis);
        body=mix(body,deep*.7+vec3(0.,.04,.1),smoothstep(60.,600.,depth)*.4);
        // light scattered in the swell
        float sss=pow(max(dot(-SUN_DIR_V(),-v),0.),2.)*max(vW.y,0.)*.25;
        vec3 sky=skyCol(R);
        vec3 col=mix(body+vec3(0.,.25,.22)*sss,sky,fr);
        float dk=duskK();float up=smoothstep(-.012,.02,uSun.y);
        float rs=max(dot(R,uSun),0.);
        float sp=pow(rs,900.)*45.+pow(rs,90.)*.6;
        float glit=pow(rs,mix(400.,30.,dk))*dk*(.8+2.5*pow(vn(p*3.1+uTime*1.3)*vn(p*1.7-uTime*.9),3.)*4.);
        col*=mix(1.,.6,dk);
        col+=sunCol()*(sp+glit*2.2)*up*(under?0.:1.);
        // wake behind the vessel
        float foam=0.;
        if(uBoat.z>.2){vec2 dir=vec2(sin(uBoat.w),-cos(uBoat.w));vec2 q=p-uBoat.xy+dir*uBoatSize.x*.5;float along=-dot(q,dir);float side=abs(dir.x*q.y-dir.y*q.x);
          if(along>0.&&along<uBoatSize.x*40.){float w=along*.36+uBoatSize.y*.5;float edge=1.-smoothstep(0.,2.5+along*.05,abs(side-w));
            float center=(1.-smoothstep(0.,uBoatSize.y*.55+along*.04,side))*(1.-smoothstep(0.,uBoatSize.x*14.,along));
            float age=1.-smoothstep(0.,uBoatSize.x*40.,along);foam=(edge*.7+center)*age*min(uBoat.z/4.,1.);
            foam*=.55+.45*fbm(p*.6+uTime*.2);}}
        if(uFoam.w>0.){float d=length(p-uFoam.xy);foam+=uFoam.w*(1.-smoothstep(uFoam.z*.4,uFoam.z,d))*(.6+.4*fbm(p*2.));}
        float crest=smoothstep(.55,.9,vW.y/(1.2*uAmp+.01))*fbm(p*.5)*.4*vFade;foam+=crest;
        col=mix(col,vec3(.95,.98,1.),clamp(foam,0.,1.)*.9);
        // haze to the horizon
        float hz=1.-exp(-dc/26000.);vec3 hc=skyCol(normalize(vec3(vW.x-uCamE.x,0.02,vW.z-uCamE.z)));col=mix(col,hc,hz*.85);
        if(under){col=mix(vec3(.05,.42,.55),vec3(.5,.85,.9),fr*.6)+sp*0.;col+=vec3(.8,.95,1.)*pow(max(dot(-v,uSun),0.),6.)*.5;}
        float al=1.;
        if(!under&&uFish.w>0.){float fd=length(p-uFish.xy);float near=1.-smoothstep(uFish.z,uFish.z*2.6,fd);al=1.-.72*(1.-fr)*near*uFish.w*(1.-clamp(foam,0.,1.));}
        gl_FragColor=vec4(col,al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace('SUN_DIR_V()', 'uSun')
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false;
  mesh.userData.U = U;
  return mesh;
}

// The island: Hualālai, Mauna Loa, Mauna Kea and Kohala over the Kona coast.
const PEAKS = [
  { x: 13200, z: -5900, h: 2521, s: 7500 },    // Hualālai
  { x: 40700, z: 18100, h: 4169, s: 26000 },   // Mauna Loa
  { x: 55300, z: -20100, h: 4207, s: 17000 },  // Mauna Kea
  { x: 29300, z: -49400, h: 1670, s: 12000 }   // Kohala
];
export function landH(x, z) {
  const s = coastDist(x, z);
  if (s > 0) return -20;
  const inl = -s;
  let h = inl * .035;
  for (const p of PEAKS) { const dx = x - p.x, dz = z - p.z; h += p.h * Math.exp(-(dx * dx + dz * dz) / (2 * p.s * p.s)) }
  h *= Math.min(1, inl / 900);
  return h + Math.min(inl, 40) * .25;
}
export function makeIsland() {
  const nx = 220, nz = 260, x0 = -12000, x1 = 72000, z0 = -62000, z1 = 90000;
  const pos = [], col = [], idx = [];
  const c = new THREE.Color();
  const n2 = (x, z) => Math.sin(x * .0011 + Math.sin(z * .0007) * 2) * Math.cos(z * .0013 + Math.sin(x * .0005)) * .5 + .5;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz;
    const h = landH(x, z); pos.push(x, h, z);
    // lava black at the coast and on the flows, Kona green in the coffee belt, brown above, grey summits
    const flow = n2(x, z);
    if (h < 0) c.setRGB(.05, .05, .05);
    else if (h < 250) c.setRGB(.12, .11, .1).lerp(new THREE.Color(.33, .4, .22), Math.max(0, flow - .55) * 1.6);
    else if (h < 1100) c.setRGB(.2, .33, .15).lerp(new THREE.Color(.1, .09, .08), Math.max(0, .45 - flow) * 1.6);
    else if (h < 2600) c.setRGB(.36, .32, .24).lerp(new THREE.Color(.15, .13, .12), Math.max(0, .5 - flow));
    else c.setRGB(.42, .34, .29);
    col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1;
    idx.push(a, d, b, b, d, e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  return new THREE.Mesh(g, m);
}

// Soft cumulus that sit over the mountains in the Kona afternoon
export function makeClouds() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const px = 60 + Math.random() * 136, py = 110 + Math.random() * 70, r = 26 + Math.random() * 40;
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const grp = new THREE.Group();
  const spots = [[12000, 2200, -4000, 9000], [20000, 2600, 6000, 12000], [8000, 1900, 12000, 8000], [30000, 3200, -15000, 14000], [4000, 1700, -14000, 7000],
    [-30000, 1600, -20000, 6000], [-45000, 1400, 15000, 7000], [-20000, 1800, 30000, 5000]];
  for (const [px, py, pz, s] of spots) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: .95 }));
    sp.userData.toward = Math.max(0, (-px * .9 + pz * .4) / Math.hypot(px, pz)); // how far west, toward the sunset
    sp.position.set(px, py, pz); sp.scale.set(s * 1.6, s * .8, 1); grp.add(sp);
  }
  return grp;
}
