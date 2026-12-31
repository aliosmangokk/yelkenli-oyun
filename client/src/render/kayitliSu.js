// Kayıtlı patlama suyu: gemi patlaması ve batışında suyun kabarması, sütunlar, köpük ve geminin üstüne kapanan su (kayıt: tools/patlama-suyu/uret.mjs).
// Oyunda benzetim yapılmaz. Patlama başına işlemci işi: 8 sayı yazmak. Bütün patlamalar birlikte: suyun yüzü 1 çizim, damlalar çeşit başına 1 çizim. Karede yeni nesne üretilmez.
import * as THREE from 'three';
import { GUNES, KAMERA_YON, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { gurultuDokusuAl } from './grafikProfil.js';

const HASSAS = 'precision highp float;precision highp int;precision highp sampler3D;\n', AZAMI = 24, AZAMI_PARCA = 160, PARCA_ILK = .6, PARCA_SEYREK = 3;
const ONCARPIM = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
// eA: x, z, yön, ölçek · eB: başlangıç anı, ayna (±1; ±2 = gövdeyi örtme; ±3 = denize düşen küçük parça), çeşit, ateş ışığı
const SAAT = 'float sn=(t-eB.x)*(abs(eB.y)>2.5?inversesqrt(eA.w):1.);'; // küçük parçanın suyu kendi boyuna göre hızlı akar (ağır çekim gibi durmaz)
// Alevin suya vuran ışığı: ana patlama + güvertedeki üç ara patlama
const ATES = `vec3 ates(float s,float r){float g=1.5*exp(-max(s-.08,0.)*2.1)*smoothstep(0.,.05,s);vec3 d=max(vec3(s)-vec3(.32,.74,1.18),0.);g+=dot(exp(-d*4.2)*step(vec3(.001),d),vec3(.7,.8,.75));return vec3(1.,.47,.13)*g*exp(-r*r/150.);}\n`;
const YUZEY_VS = h => HASSAS + `in float aN;in vec4 eA,eB;uniform float t;uniform highp sampler2D uKaro;out vec2 vP;out vec3 vS;out vec2 vA;out vec3 vI;flat out vec4 vY;flat out float vK;
${ATES}void main(){
  ${SAAT}float s=sn,f=s<${(h.n1 / h.hizli).toFixed(3)}?s*${h.hizli}.:${h.n1}.+(s-${(h.n1 / h.hizli).toFixed(3)})*${h.yavas}.;if(s<0.||f>=${h.d - 1}.){gl_Position=vec4(2.,2.,2.,1.);return;}
  int i=int(f),n=int(aN)+int(eB.z+.5)*${h.karo * h.karo};if(texelFetch(uKaro,ivec2(n,i),0).r+texelFetch(uKaro,ivec2(n,i+1),0).r<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  float ch=cos(eA.z),sh=sin(eA.z);vec2 q=(position.xy-.5)*${(h.nx * h.tex).toFixed(2)};float R=length(q);float ay=sign(eB.y);mat2 D=mat2(ch,-sh,sh*ay,ch*ay);
  vec2 w=D*q*eA.w;vec3 W=vec3(eA.x+w.x,.30,eA.y+w.y);vP=W.xz;vY=vec4(D[0],D[1]);vK=abs(eB.y)>2.5?mix(1.5,1.08,smoothstep(1.4,3.2,s)):1.4;
  // Köpük danteli patlamayla dışa, batışta içe, su kapanınca yine dışa kayar (yalnız köşede hesaplanır)
  float a=5.2*(1.-exp(-s*2.2))-2.6*smoothstep(1.2,3.0,s)+2.6*(1.-exp(-max(s-3.,0.)*1.6));if(abs(eB.y)>2.5)a*=eA.w;vA=vP-w/(R*eA.w+5.)*a;
  vI=ates(s,R)*eB.w;vS=vec3(position.x,(clamp(position.y,${(.5 / h.nx).toFixed(5)},${(1 - .5 / h.nx).toFixed(5)})+eB.z)/${h.k}.,(f+.5)/${h.d}.);
  vec4 kv=viewMatrix*vec4(W,1.);gl_Position=projectionMatrix*kv;gl_Position.z=(projectionMatrix*(kv-vec4(0.,0.,11.*(abs(abs(eB.y)-2.)<.5?1.:1.-smoothstep(1.7,2.5,s))+(abs(eB.y)>2.5?fract(eB.x*7.13+eA.x)*.3:0.),0.))).z;}`; // derinlik: ateş sönene kadar derinde (alevin altı kesilmez), batışta su yüzeyinde (gövdeyi örter); geminin gölgesi (y = .42) hep üstte kalır
const YUZEY_FS = HASSAS + `in vec2 vP,vA;in vec3 vS,vI;flat in vec4 vY;flat in float vK;out vec4 oR;uniform sampler3D uSu;uniform sampler2D uN,uKop;uniform vec3 uGunes,uYon,uKoyu,uAcik;uniform float t;
void main(){
  vec4 s=texture(uSu,vS);s.zw=(s.zw*255.-128.)/127.;s.zw*=abs(s.zw)*3.;s.x*=vK;if(s.x+s.y+dot(abs(s.zw),vec2(1.))<.012)discard;
  vec2 g=vY.xy*s.z+vY.zw*s.w;vec4 a=texture(uN,vA*.042+vec2(t*.010,-t*.012));
  vec2 kr=(texture(uN,vP*.060+vec2(t*.05,-t*.03)).ba-.5)*.10*smoothstep(.0,.25,length(g));
  vec3 n=normalize(vec3(-(g+kr)*1.35,1.).xzy),Hy=normalize(uGunes+uYon);
  float I=dot(n,uGunes)-uGunes.y,sp=pow(max(dot(n,Hy),0.),70.)-pow(Hy.y,70.),fr=clamp(dot(n,uYon)-uYon.y,-1.,1.);
  float ko=clamp(-I*1.15+max(fr,0.)*.25,0.,.62),ay=.36*(1.-exp(-max(I*.62+max(-fr,0.)*.30,0.)*2.6));
  vec3 c=uKoyu*.42*ko+mix(uAcik*1.9,vec3(.50,.68,.74),.45)*ay+vec3(1.,.98,.92)*clamp(sp,0.,1.)*.30+vI*(.10+ay*.9);float al=ko;
  float ha=smoothstep(.02,.75,s.y+(a.g-.44)*.35*s.y)*.62;c=c*(1.-ha)+(mix(uAcik*1.5,vec3(.36,.66,.68),.62)+vI*.35)*ha;al=al*(1.-ha)+ha;
  if(s.x>.03){vec2 q=vA+(a.rg-.5)*3.4;float da=texture(uKop,q*.062+vec2(t*.004,0.)).r*.62+texture(uKop,q*.155-vec2(0.,t*.006)).g*.38;
    float k=smoothstep(1.00-s.x*.98,1.32-s.x*.78,da+.10)*smoothstep(.03,.22,s.x)*.96;
    vec3 r=vec3(.88,.955,.965)*(.80+.22*clamp(dot(n,uGunes)/uGunes.y,.45,1.3)-(1.-da)*.17-(1.-a.g)*.10);r=mix(r,r*vec3(1.,.80,.58)+vI*.30,min(vI.r,1.)*.75);c=c*(1.-k)+r*k;al=al*(1.-k)+k;}
  oR=vec4(c,al);
}`;
// Damla: aP doğuş yeri+an, aV hız+ömür, aS boy, tür (0 buğu, 1 damla, 2 su perdesi), tohum, uzama
const DAMLA_VS = HASSAS + `in vec4 aP,aV,aS,eA,eB;uniform float t;uniform vec3 uSag,uYuk,uGunes;out vec2 vU;flat out vec4 vB;flat out vec3 vI;out float vY;
${ATES}void main(){
  ${SAAT}float T=sn-aP.w,y=T/aV.w;if(y<0.||y>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float tur=aS.y,sur=tur<.5?1.5:tur<1.5?.10:.22,gr=tur<.5?.77:12.,ch=cos(eA.z),sh=sin(eA.z),k=(1.-exp(-sur*T))/sur;
  vec3 p=aP.xyz+aV.xyz*k,v=aV.xyz*exp(-sur*T);p.y-=gr*.5*T*T;v.y-=(tur<.5?2.2:12.)*T;vI=ates(sn,length(p.xz)+p.y*.4)*eB.w;p.z*=sign(eB.y);v.z*=sign(eB.y);
  p=vec3(eA.x,0.,eA.y)+vec3(ch*p.x+sh*p.z,p.y,ch*p.z-sh*p.x)*eA.w;v=vec3(ch*v.x+sh*v.z,v.y,ch*v.z-sh*v.x);
  float b=aS.x*(abs(eB.y)>2.5?pow(eA.w,.55):eA.w)*(tur<.5?.55+2.3*sqrt(y):tur<1.5?1.-y*.45:.7+.9*y);
  vec2 e=vec2(dot(v,uSag),dot(v,uYuk));float hz=length(e);e=hz>.01?e/hz:vec2(0.,1.);if(tur<.5){float a=aS.z*6.28+y*(aS.z-.5)*1.6;e=vec2(cos(a),sin(a));}
  float uz=tur<.5?1.:1.+hz*aS.w;vec2 po=position.xy;if(tur>1.5)po.x*=.75-po.y*.5;vec2 q=po*vec2(1.,uz)*b,s=vec2(-e.y,e.x)*q.x+e*q.y;
  vU=po+.5;vB=vec4(y,tur,aS.z,dot(normalize(vec2(e.y,-e.x)),vec2(dot(uGunes,uSag),dot(uGunes,uYuk))));vY=p.y+s.y*.8;
  gl_Position=projectionMatrix*viewMatrix*vec4(p+uSag*s.x+uYuk*s.y,1.);
}`;
const DAMLA_FS = HASSAS + `in vec2 vU;flat in vec4 vB;flat in vec3 vI;in float vY;uniform sampler2D uN,uKop;uniform vec2 uG2;out vec4 oR;
void main(){
  vec2 c=vU-.5;float y=vB.x,a,l;
  if(vB.y<.5){float r=length(c)*2.;if(r>1.12)discard;float n=texture(uN,vU*.20+vB.z*vec2(7.3,3.1)+vec2(0.,-y*.05)).g,m=texture(uN,vU*.55+vB.z*vec2(3.7,9.1)).r;
    float d=(1.-r)*1.25+(n-.44)*1.5+(m-.5)*.45-y*.95;a=smoothstep(.0,.75,d)*.50*smoothstep(0.,.08,y)*(1.-y*.6);l=.80+dot(c,uG2)*.55+(n-.44)*.5;
  }else if(vB.y<1.5){float r=length(c)*2.;a=smoothstep(1.,.35,r)*(1.-smoothstep(.75,1.,y));l=1.02;
  }else{float u=vU.y,x=c.x+(texture(uN,vec2(u*.22+vB.z*4.1,vB.z*3.)).r-.5)*.34*u;
    float n=texture(uN,vec2(x*.34+vB.z*5.1,u*.17-y*.24+vB.z*2.7)).g,m=texture(uN,vec2(x*.95+vB.z*3.3,u*.20-y*.30)).r,k=texture(uKop,vec2(x*.60+vB.z,u*.34-y*.28)).g;
    float w=abs(x)*2./mix(.92,.12,pow(u,.75)),d=(1.-w)*.85+(n-.44)*2.3+(m-.5)*1.05-smoothstep(.30,1.,u)*.50-smoothstep(.08,.92,y)*1.75;
    a=smoothstep(.0,.48,d)*(.66+.34*smoothstep(.2,.7,k+.12))*.90*smoothstep(.0,.16,u)*smoothstep(1.,.80,u)*smoothstep(1.,.80,abs(c.x)*2./(1.-u*.5));
    l=.76+(n-.44)*.9+(k-.5)*.35+u*.16-smoothstep(.3,-.3,x*vB.w*2.)*.10;}
  a*=smoothstep(-.25,.55,vY);if(a<.008)discard;
  vec3 r=mix(vec3(.42,.62,.67),vec3(.965,.99,1.),clamp(l,0.,1.));r=mix(r,r*vec3(1.,.78,.54)+vI*.35,min(vI.r,1.)*.8);oR=vec4(r*a,a);
}`;

/** koyu/acik: haritanın deniz renkleri (0-255). */
export async function kayitliSuKur(S, { url = '/efekt/patlama-suyu.bin', koyu = [11, 62, 77], acik = [19, 76, 91] } = {}) {
  const d = await new Response((await fetch(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new Uint32Array(d, 0, 1)[0], B = JSON.parse(new TextDecoder().decode(new Uint8Array(d, 4, n))), h = B.hacim, al = (ad, T) => { const [o, u] = B.parca[ad]; return new T(d, 4 + n + o, u / T.BYTES_PER_ELEMENT); }, rk = a => new THREE.Vector3(...a.map(q => q / 255));
  const hacim = new THREE.Data3DTexture(al('hacim', Uint8Array), h.nx, h.nx * h.k, h.d); hacim.minFilter = hacim.magFilter = THREE.LinearFilter; hacim.unpackAlignment = 1; hacim.needsUpdate = true;
  const karo = new THREE.DataTexture(al('karo', Uint8Array), h.karo * h.karo * h.k, h.d, THREE.RedFormat); karo.minFilter = karo.magFilter = THREE.NearestFilter; karo.unpackAlignment = 1; karo.needsUpdate = true;
  const kopuk = new THREE.DataTexture(al('kopuk', Uint8Array), 256, 256, THREE.RGFormat); kopuk.wrapS = kopuk.wrapT = THREE.RepeatWrapping; kopuk.magFilter = THREE.LinearFilter; kopuk.minFilter = THREE.LinearMipmapLinearFilter; kopuk.generateMipmaps = true; kopuk.unpackAlignment = 1; kopuk.needsUpdate = true;
  const U = { t: { value: 0 }, uSu: { value: hacim }, uKaro: { value: karo }, uKop: { value: kopuk }, uN: { value: gurultuDokusuAl() }, uYon: { value: KAMERA_YON }, uGunes: { value: GUNES }, uSag: { value: KAMERA_SAG }, uYuk: { value: KAMERA_YUKARI }, uG2: { value: new THREE.Vector2(GUNES.dot(KAMERA_SAG), GUNES.dot(KAMERA_YUKARI)).normalize() }, uKoyu: { value: rk(koyu) }, uAcik: { value: rk(acik) } };
  const kap = new THREE.Object3D(); S.add(kap); const mat = (vs, fs, ek) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: U, side: THREE.DoubleSide, ...ONCARPIM, ...ek });
  const katman = (g, m, sira, ad, AZAMI_ = AZAMI) => { const dizi = new THREE.InstancedInterleavedBuffer(new Float32Array(AZAMI_ * 8), 8, 1); dizi.setUsage(THREE.DynamicDrawUsage); g.setAttribute('eA', new THREE.InterleavedBufferAttribute(dizi, 4, 0)); g.setAttribute('eB', new THREE.InterleavedBufferAttribute(dizi, 4, 4)); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const q = new THREE.Mesh(g, m); q.name = ad; q.frustumCulled = false; q.renderOrder = sira; q.visible = false; kap.add(q); return { m: q, d: dizi, n: 0, son: new Float64Array(AZAMI_), azami: AZAMI_, kirli: false }; };
  const yG = new THREE.InstancedBufferGeometry(); { const p = [], a = [], ix = [], K = h.karo; for (let z = 0; z < K; z++) for (let x = 0; x < K; x++) { const o = a.length; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { p.push((x + i) / K, (z + j) / K, 0); a.push(z * K + x); } ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } yG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); yG.setAttribute('aN', new THREE.Float32BufferAttribute(a, 1)); yG.setIndex(ix); }
  // Suyun yüzü derinlik yazar: batan gövdenin su altında kalan kısmı köpüğün altında kaybolur
  const YUZ = katman(yG, mat(YUZEY_VS(h), YUZEY_FS, { depthWrite: true }), -.90, 'patlama suyu'), dM = mat(DAMLA_VS, DAMLA_FS, { transparent: true, depthWrite: false });
  const DAM = B.klip.map((_, i) => {
    const v = al('d_' + i, Float32Array), M = v.length / 12, g = new THREE.InstancedBufferGeometry(), p = new Float32Array(M * 12), a = new Float32Array(M * 48), ix = new Uint16Array(M * 6), ko = [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]; let om = 0;
    for (let i = 0; i < M; i++) { om = Math.max(om, v[i * 12 + 7]); for (let j = 0; j < 4; j++) { p.set(ko[j], (i * 4 + j) * 3); a.set(v.subarray(i * 12, i * 12 + 12), (i * 4 + j) * 12); } ix.set([0, 1, 2, 2, 1, 3].map(q => q + i * 4), i * 6); }
    const ib = new THREE.InterleavedBuffer(a, 12); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); ['aP', 'aV', 'aS'].forEach((q, i) => g.setAttribute(q, new THREE.InterleavedBufferAttribute(ib, 4, i * 4))); g.setIndex(new THREE.BufferAttribute(ix, 1));
    return Object.assign(katman(g, dM, 5.2, 'patlama damlası'), { dg: Float32Array.from({ length: M }, (_, i) => v[i * 12 + 3]), om });
  });
  const ara = (A, x) => { let a = 0, b = A.length; while (a < b) { const m = (a + b) >> 1; if (A[m] < x) a = m + 1; else b = m; } return a; };
  // Denize düşen parçaların küçük suyu: aynı kayıt, küçük ölçek; damlalardan yalnız ilk sıçramanın seyreltilmişi (tek çizim)
  const alt = (g, ix) => { const q = new THREE.InstancedBufferGeometry(); for (const a in g.attributes) if (a !== 'eA' && a !== 'eB') q.setAttribute(a, g.attributes[a]); q.setIndex(ix || g.index); return q; };
  const P_YUZ = katman(alt(yG), YUZ.m.material, -.895, 'parça suyu', AZAMI_PARCA), ILK = ara(DAM[0].dg, PARCA_ILK), pIx = []; let P_SON = 0;
  { const v = al('d_0', Float32Array); for (let i = 0, n = 0; i < ILK; i++) if (v[i * 12 + 9] > .5 && n++ % PARCA_SEYREK === 0) { P_SON = Math.max(P_SON, v[i * 12 + 3] + v[i * 12 + 7]); for (const q of [0, 1, 2, 2, 1, 3]) pIx.push(q + i * 4); } } // buğu yok: küçük parçada pamuk gibi durur, yükü de en ağır olan odur
  const P_DAM = katman(alt(DAM[0].m.geometry, new THREE.BufferAttribute(new Uint16Array(pIx), 1)), dM, 5.2, 'parça damlası', AZAMI_PARCA);
  const hepsi = [YUZ, ...DAM, P_YUZ, P_DAM], YUZ_SON = h.n1 / h.hizli + (h.d - 1 - h.n1) / h.yavas; let T = 0, sira = 0, atildi = false;
  const yazO = (o, x, z, y, olcek, ayna, cesit, isik, sure) => { let i = o.n; if (i >= o.azami) { i = 0; for (let j = 1; j < o.azami; j++) if (o.son[j] < o.son[i]) i = j; } else o.n++; const a = o.d.array, k = i * 8; a[k] = x; a[k + 1] = z; a[k + 2] = y; a[k + 3] = olcek; a[k + 4] = T; a[k + 5] = ayna; a[k + 6] = cesit; a[k + 7] = isik; o.son[i] = T + sure; o.kirli = true; };
  // Büyük patlamanın köpüğü içine düşen parçaya ikinci köpük çizilmez (beyaz üstüne beyaz), yalnız sıçrar
  const kopukte = (x, z) => { const a = YUZ.d.array; for (let i = 0; i < YUZ.n; i++) { const k = i * 8, dx = x - a[k], dz = z - a[k + 1], c = Math.cos(a[k + 2]), s = Math.sin(a[k + 2]), w = a[k + 3]; if (T - a[k + 4] < 3 && ((c * dx - s * dz) / (17 * w)) ** 2 + ((s * dx + c * dz) / (12 * w)) ** 2 < 1) return true; } return false; };
  return {
    /** Patlama anında bir kez. x, z, h: geminin yeri ve yönü · olcek: gemi boyu / 30 m (mesh.userData.boyC) · isik: alevin suya vuran ışığı (0-1) · ort: su batan gövdenin üstüne kapanır (parçalanan gemide false: enkaz köpüğün üstünde yüzer) */
    ac(x, z, h = 0, olcek = 1, { isik = 1, ort = true, cesit = sira % B.klip.length, ayna = (sira >> 1) & 1 ? -1 : 1 } = {}) { sira++; if (!ort) ayna *= 2; yazO(YUZ, x, z, h, olcek, ayna, cesit, isik, YUZ_SON); yazO(DAM[cesit], x, z, h, olcek, ayna, cesit, isik, B.klip[cesit].damlaSon); },
    /** Kopan parça denize düştüğünde. guc: parçanın ağırlığı (gemiParcalanma sic değeri: gövde ~.9, yelken ve direk ~.45-.7) */
    parca(x, z, guc = .6) { const olcek = Math.min(.8, guc * .6), h = Math.random() * 6.283, a = Math.random() < .5 ? -3 : 3, k = Math.sqrt(olcek); if (!kopukte(x, z)) yazO(P_YUZ, x, z, h, olcek, a, (Math.random() * B.klip.length) | 0, 0, YUZ_SON * k); yazO(P_DAM, x, z, h, olcek, a, 0, 0, P_SON * k); },
    guncelle(t) {
      U.t.value = T = t;
      for (const o of hepsi) {
        for (let i = o.n - 1; i >= 0; i--) if (o.son[i] <= T) { o.n--; if (i !== o.n) { o.d.array.copyWithin(i * 8, o.n * 8, o.n * 8 + 8); o.son[i] = o.son[o.n]; } o.kirli = true; }
        if (o.kirli) { o.m.geometry.instanceCount = o.n; o.m.visible = o.n > 0; if (o.n) { o.d.clearUpdateRanges(); o.d.addUpdateRange(0, o.n * 8); o.d.needsUpdate = true; } o.kirli = false; }
        if (!o.dg || !o.n) continue; let a = 1e9, b = -1e9; for (let i = 0; i < o.n; i++) { const y = T - o.d.array[i * 8 + 4]; if (y < a) a = y; if (y > b) b = y; } // doğum sırasına dizili: yalnız o an havada olanlar
        const i0 = ara(o.dg, a - o.om), i1 = ara(o.dg, b); o.m.geometry.setDrawRange(i0 * 6, Math.max(0, i1 - i0) * 6); o.m.visible = i1 > i0;
      }
    },
    renk(k, a) { U.uKoyu.value.set(...k).multiplyScalar(1 / 255); U.uAcik.value.set(...a).multiplyScalar(1 / 255); },
    sayi: () => YUZ.n, yer: i => [YUZ.d.array[i * 8], YUZ.d.array[i * 8 + 1]], sil() { for (const o of hepsi) { o.n = 0; o.kirli = true; } }, kap,
    /** Haritaya girerken bir kez: doku yüklenir, gölgelendiriciler arka planda derlenir; ilk patlamada takılma olmaz. */
    async hazirla(R, C) { for (const q of [hacim, karo, kopuk]) { if (atildi) return; R.initTexture(q); await new Promise(r => requestAnimationFrame(r)); } if (atildi) return; await R.compileAsync(kap, C, S).catch(() => {});
      for (const o of hepsi) { yazO(o, 1e6, 1e6, 0, 1, 1, 0, 0, .1); o.d.array[o.n * 8 - 4] -= .5; } }, // ekran dışında bir iki kare çizilir: sürücü hazırlığı ilk patlamaya kalmaz
    dispose() { atildi = true; S.remove(kap); for (const o of hepsi) { o.m.geometry.dispose(); o.m.material.dispose(); } for (const q of [hacim, karo, kopuk]) q.dispose(); }
  };
}
