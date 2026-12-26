/* The look of a ship fresh out of drydock: new paint on welded plates, a polished propeller, anodes and sea chests. All drawn from the position on the hull, so it stays sharp close up and needs no picture file. */
import * as THREE from 'three';
const LINE = 11.75; /* top of the red bottom paint, m above the keel; the white line above it is 18 cm wide */
export function hullPaint(m, { red = false, hi = true } = {}) {
  const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.map = null; m.color.set(0xffffff);
  m.onBeforeCompile = (s, r) => { f(s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 hTx;varying vec3 hTy;varying vec3 hTz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nhTx=normalMatrix*vec3(1.,0.,0.);hTy=normalMatrix*vec3(0.,1.,0.);hTz=normalMatrix*vec3(0.,0.,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 hTx;varying vec3 hTy;varying vec3 hTz;
float hLine(float d,float w,float p){return clamp(1.-(d-w)/max(p,1e-4),0.,1.)*min(1.,w*2./max(p,1e-4));}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 hN=abs(normalize(vN0)); bool hE=hN.x>.78, hB=hN.y>.78; float hU=hE?vP.z:vP.x, hV=hB?vP.z:vP.y; float hp=length(fwidth(vP))*.75;
  float hRow=floor(hV/2.55), hs=abs(fract(hV/2.55+.5)-.5)*2.55, hx=fract(hU/10.4+hRow*.5+.5)-.5, hb=abs(hx)*10.4;
  float hSeam=max(hLine(hs,.007,hp),hLine(hb,.007,hp));
  float hW=${red ? '0.' : `smoothstep(-.5,.5,(vP.y-${LINE.toFixed(2)})/max(hp,.004))`};
  float hC=fb(vP*vec3(.20,.26,.20)+5.), hG=${hi ? 'vn(vec3(vP.x*.13,hV*2.1,vP.z*.13)+9.)' : '.5'}, hD=fb(vec3(hU*6.5,vP.y*.16,3.))*smoothstep(.45,.70,vn(vec3(hU*.45,vP.y*.20,7.)));
  vec3 hR=mix(vec3(.145,.0115,.0070),vec3(.195,.0175,.0105),smoothstep(.32,.68,hC)); hR=mix(hR,vec3(.230,.0270,.0165),smoothstep(.52,.70,hG)*.38); hR=mix(hR,vec3(.090,.0120,.0080),smoothstep(.38,.60,hD)*.20);
  vec3 hK=mix(vec3(.0085,.0200,.0440),vec3(.0125,.0290,.0600),smoothstep(.32,.68,hC)); hK=mix(hK,vec3(.0210,.0420,.0760),smoothstep(.54,.72,hG)*.30); hK=mix(hK,vec3(.075,.044,.026),smoothstep(.40,.62,hD)*.08);
  vec3 hc=mix(hR,hK,hW); ${red ? '' : `hc=mix(hc,vec3(.60,.61,.58),hLine(abs(vP.y-${(LINE + .09).toFixed(2)}),.09,hp));`}
  hc*=1.-hSeam*.30;
  ${red ? '' : `/* sea chests: a frame and bars */ { vec2 q=vec2(abs(vP.x-33.2)-1.05,vP.y-3.55); q.x=abs(q.x); q.y=abs(q.y); if(!hB&&!hE&&q.x<.62&&q.y<.52){ float fr=step(.53,q.x)+step(.43,q.y), br=fract(vP.x/.115); float bar=smoothstep(.30-hp*9.,.30+hp*9.,abs(br-.5)*2.); hc=fr>0.?hc*.80:mix(vec3(.004),hc*.85,mix(bar,.55,smoothstep(.03,.09,hp))); } }`}
  diffuseColor.rgb=hc;`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  /* light thrown back from the water reaches the underside */ totalEmissiveRadiance+=diffuseColor.rgb*(.22+.38*smoothstep(.1,-.9,normalize(vN0).y));`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor=mix(.50,.27,hW)+(hC-.5)*.10+(hG-.5)*.05;`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { /* plates pulled in a little between the frames, 80 cm apart, and the bead of the welds */ float ff=smoothstep(.30,.07,hp), wf=smoothstep(.030,.006,hp), bay=floor(hU/.8), a=.5+1.0*vn(vec3(bay*.37,hRow*.7,2.)); float gx=sin(hU*7.854)*.0165*a*ff, gy=sin(hV*2.464)*.0045*ff;
    ${hi ? 'gx+=(vn(vP*vec3(.55,.55,.55)+vec3(.35,0.,0.))-vn(vP*.55-vec3(.35,0.,0.)))*.030*ff;' : ''}
    gx+=sign(hx)*-smoothstep(.016,.004,abs(hb-.008))*.45*wf; gy+=sign(fract(hV/2.55+.5)-.5)*-smoothstep(.016,.004,abs(hs-.008))*.45*wf;
    vec3 tu=hE?hTz:hTx, tv=hB?hTz:hTy; tu-=normal*dot(tu,normal); tv-=normal*dot(tv,normal); normal=normalize(normal-tu*gx-tv*gy); }`); };
  m.customProgramCacheKey = () => k() + 'dry' + red + hi; m.needsUpdate = true; return m; }
/* nickel aluminium bronze, polished in dock: fine rings from the grinding and a warm, uneven tone */
export function bronzePaint(m, c = null) { const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.color.set(0xffffff); m.metalness = 1; m.roughness = .3;
  m.onBeforeCompile = (s, r) => { f(s, r); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float bR=length(vP.yz${c ? `-vec2(${c[0].toFixed(3)},${c[1].toFixed(3)})` : ''}), bn=fb(vP*vec3(1.3)+2.), bg=fb(vec3(bR*34.,vP.x*3.,1.)); diffuseColor.rgb=mix(vec3(.80,.49,.19),vec3(.60,.36,.15),smoothstep(.34,.68,bn))*(.97+.06*bg);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor=.30+bn*.16+bg*.03;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance+=diffuseColor.rgb*.16;'); }; m.customProgramCacheKey = () => k() + 'bz' + c; m.needsUpdate = true; return m; }
/* zinc anodes: at(x, y, side) gives a point on the hull and its normal */
export function anodes(list, mat) { const s = new THREE.Shape(); s.moveTo(-.40, 0); s.lineTo(.40, 0); s.lineTo(.33, .075); s.lineTo(-.33, .075); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .15, bevelEnabled: false }).translate(0, 0, -.075), st = new THREE.BoxGeometry(1.05, .012, .05).translate(0, .012, 0), n = [g.toNonIndexed(), st.toNonIndexed()], P = [], N = []; for (const q of n) { P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); const m = new THREE.InstancedMesh(b, mat, list.length), M = new THREE.Matrix4(), X = new THREE.Vector3(), Z = new THREE.Vector3(); list.forEach(([p, nn, k = 1], i) => { X.set(1, 0, 0).addScaledVector(nn, -nn.x).normalize(); Z.crossVectors(X, nn); M.makeBasis(X.clone().multiplyScalar(k), nn, Z).setPosition(p); m.setMatrixAt(i, M); }); m.name = 'anodes'; m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m; }
