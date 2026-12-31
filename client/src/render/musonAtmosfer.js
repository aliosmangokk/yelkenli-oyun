// Muson Adaları'nın canlılığı: 210 sn'de bir 35 sn süren ılık sağanak (yağmur çizgisi + deniz damla halkaları + hafif kararma),
// yağmur sonrası buğu, çiçek yaprakları (ada + görüş sınırı halkası), şelale serpintisi ve hızlı kırlangıç sürüsü.
// Hareketin tamamı ekran kartında (köşe gölgelendiricisi): 6 çizim, kare başına yalnız saat ve görüş sınırı güncellenir.
// Hepsi köprünün (5) üstünde, bulut gölgesi (6) ile sisin (7) ALTINDA çizilir (5.15–5.4); görüş alanı dışında görünmez.
import * as THREE from 'three';
import { MUSON_ADALAR } from '../../../shared/musonYerlesim.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const ada = ad => MUSON_ADALAR.find(a => a.url.endsWith(`/${ad}_k.webp`));
const SAG = [-KAMERA_SAG.x, -KAMERA_SAG.z], YUK = [KAMERA_YUKARI.x, KAMERA_YUKARI.z], DET = SAG[0] * YUK[1] - SAG[1] * YUK[0];
const nokta = (a, u, v) => {
  if (!a) return [0, 0];
  const s = (u - .5) * a.genislik, y = (.5 - v) * a.boyM;
  return [a.x + (s * YUK[1] - SAG[1] * y) / DET, a.z + (SAG[0] * y - s * YUK[0]) / DET];
};
const zar = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };

// 210 sn'de bir 35 sn süren kısa ılık sağanak (şimşeksiz; ilk sağanak oyuna girişten 35 sn sonra görülsün diye faz kaydırmalı)
const SAGANAK_DONEM = 210.0, SAGANAK_SURE = 35.0;
export function musonSaganakGucu(t) {
  const f = (t + 175.0) % SAGANAK_DONEM;
  if (f >= SAGANAK_SURE) return 0;
  const g = Math.min(1, f / 4.5);
  const c = Math.min(1, (SAGANAK_SURE - f) / 6.0);
  const s = x => x * x * (3 - 2 * x);
  return s(g) * s(c);
}

// Çiçek yaprakları: cicek 80, kokev 30; görüş sınırında 800 (krem, eflatun, turuncu)
const YAPRAK_ADA = [['cicek', 80], ['kokev', 30]];
const YAPRAK_RENKLER = [0xf6e9b8, 0xc77fbb, 0xe2783f];
const SINIR = [[290, 0xf6e9b8], [270, 0xc77fbb], [240, 0xe2783f]], SINIR_ALAN = 760;

// Yağmur sonrası buğu: gol, kokkopru, cicek, liman arkasında 10 yumuşak öbek (saydamlık ≤ .24, çok yavaş)
const BUGU_NOKTA = [
  ['gol', .38, .24, 38], ['gol', .62, .26, 36], ['gol', .50, .18, 40],
  ['kokkopru', .28, .24, 34], ['kokkopru', .72, .24, 34],
  ['cicek', .42, .20, 34], ['cicek', .58, .22, 32],
  ['liman', .42, .12, 36], ['liman', .59, .13, 38], ['liman', .78, .20, 36]
];
// Şelale serpintisi: cicek (2), liman (1), teras (1), pinisi (1)
const SELALE = [
  ['cicek', .47, .47, 1.0], ['cicek', .55, .48, 1.0],
  ['liman', .64, .32, .55], ['teras', .60, .42, .80], ['pinisi', .59, .40, .80]
];
// Kırlangıç sürüsü: yesilkaya ve liman kayasında toplam 12 küçük hızlı kuş (28–34 m/sn), sık kıvrılan yol
const KIRLANGIC = [['yesilkaya', 6, 74], ['liman', 6, 88]];

const YAPRAK_FS = `
  varying vec2 vP;varying vec4 vC;varying float vN;
  void main(){float u=1.-smoothstep(.72-vN,.95,length(vec2(vP.x,vP.y*(1.15+.35*vP.x))));if(u*vC.a<.01) discard;
    vec3 c=vC.rgb*mix(vec3(.72,.68,.76),vec3(1.06,1.02,.94),smoothstep(-.7,.7,vP.y-vP.x*.5));
    gl_FragColor=vec4(c,u*vC.a);}`;
const GORUS = `uniform vec2 uOyuncu;uniform vec2 uSinir;float gorus(vec2 p){return 1.-smoothstep(uSinir.x-12.,uSinir.y-22.,length(p-uOyuncu));}`;
const KAMERAYA = `vec3 sagE=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),yukE=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);`;

function kopya(geo, ozellikler, mat, sira) {
  const g = new THREE.InstancedBufferGeometry();
  g.index = geo.index;
  for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  for (const [ad, boy, dizi] of ozellikler) g.setAttribute(ad, new THREE.InstancedBufferAttribute(new Float32Array(dizi), boy));
  g.instanceCount = ozellikler[0][2].length / ozellikler[0][1];
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = sira;
  return m;
}

export function musonAtmosferKur(S) {
  const grup = new THREE.Group(), uT = { value: 0 }, uYag = { value: 0 }, rnd = zar(914);
  const uOyuncu = { value: new THREE.Vector2() }, uSinir = { value: new THREE.Vector2(195, 300) };
  const malzeme = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    uniforms: { uT, uYag, uOyuncu, uSinir },
    vertexShader: GORUS + vertexShader,
    fragmentShader,
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false
  });
  const kare = new THREE.PlaneGeometry(1, 1);

  // 1) Ada çiçek yaprakları (cicek 80 + kokev 30)
  const yBas = [], yRenk = [], yTohum = [], yaprakAdalar = [], col = new THREE.Color();
  for (const [ad, adet] of YAPRAK_ADA) {
    const a = ada(ad); if (!a) continue;
    yaprakAdalar.push([a.x, a.z, Math.hypot(a.genislik, a.boyM) * .45 + 15]);
    for (let i = 0; i < adet; i++) {
      const hex = ad === 'kokev' ? (rnd() < .65 ? 0xe2783f : 0xf6e9b8) : YAPRAK_RENKLER[Math.floor(rnd() * YAPRAK_RENKLER.length)];
      col.setHex(hex, THREE.LinearSRGBColorSpace);
      const aci = rnd() * 6.283, r = Math.sqrt(rnd()) * .34, [x, z] = nokta(a, .5 + Math.cos(aci) * r, .46 + Math.sin(aci) * r * .78);
      yBas.push(x, z); yRenk.push(col.r, col.g, col.b); yTohum.push(rnd(), rnd(), rnd(), rnd());
    }
  }
  const yaprakMesh = kopya(kare, [['aBas', 2, yBas], ['aRenk', 3, yRenk], ['aTohum', 4, yTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      float f=fract(uT*(.072+.042*aTohum.y)+aTohum.x);
      float al=smoothstep(0.,.1,f)*(1.-smoothstep(.72,1.,f))*.92*gorus(aBas);
      if(al<.008){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float d=uT*(1.15+aTohum.z*1.35)+aTohum.w*6.283;
      vec3 o=vec3(aBas.x,3.+11.*f*(1.-f)*4.,aBas.y);
      o+=sagE*(f*(58.+42.*aTohum.z)+sin(d*.8)*2.5)-yukE*(f*f*(18.+22.*aTohum.w)-sin(d*.55+1.7)*2.2);
      float b=1.9+.9*aTohum.w,ca=cos(d),sa=sin(d);
      vec2 q=position.xy*vec2(1.,.62)*b*vec2(1.,.35+.65*abs(cos(d*1.3)));q=mat2(ca,sa,-sa,ca)*q;
      vN=0.;vP=position.xy*2.;vC=vec4(aRenk*(.86+.14*sa),al);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, YAPRAK_FS), 5.3);
  grup.add(yaprakMesh);

  // 2) Görüş sınırı çiçek yaprağı halkası (800 adet · krem, eflatun, turuncu)
  const sBas = [], sRenk = [], sTohum = [];
  for (const [adet, renk] of SINIR) {
    col.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) { sBas.push(rnd() * SINIR_ALAN, rnd() * SINIR_ALAN); sRenk.push(col.r, col.g, col.b); sTohum.push(rnd(), rnd(), rnd(), rnd()); }
  }
  grup.add(kopya(kare, [['aBas', 2, sBas], ['aRenk', 3, sRenk], ['aTohum', 4, sTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      vec2 sag=sagE.xz,yuk=normalize(yukE.xz);const float L=${SINIR_ALAN.toFixed(1)};
      vec2 e=mod(aBas+(sag*(11.+7.*aTohum.x)-yuk*(3.+4.*aTohum.y))*uT-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float r=length(e);
      float kusak=smoothstep(uSinir.x*.48,uSinir.x*.86,r)*gorus(w);
      float esinti=.5+.25*(sin(w.x*.021+w.y*.009+uT*.10)+sin(w.y*.027-w.x*.012-uT*.07));
      float a=kusak*mix(.16,1.,smoothstep(.34,.66,esinti+(aTohum.w-.5)*.22));
      if(a<.02){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float yakin=step(.94,aTohum.z),d=uT*(.9+aTohum.z*1.3)+aTohum.w*6.283;
      float b=mix(2.2+1.8*aTohum.y,6.2+2.*aTohum.y,yakin),ca=cos(d),sa=sin(d);
      vec2 q=position.xy*vec2(1.,.62)*b*vec2(1.,.35+.65*abs(cos(d*1.3)));q=mat2(ca,sa,-sa,ca)*q;
      vec3 o=vec3(w.x,8.,w.y)+sagE*sin(d*.7)*3.-yukE*sin(d*.5+1.7)*2.6;
      vN=.55*yakin;vP=position.xy*2.;vC=vec4(aRenk*(.86+.14*sa),a*mix(1.,.5,yakin));
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, YAPRAK_FS), 5.3));

  // 3) Yağmur sonrası buğu (10 yumuşak öbek, saydamlık ≤ .24) + Şelale serpintisi (cicek 2, liman 1, teras 1, pinisi 1)
  const bBas = [], bTohum = [], buguNoktalar = [];
  for (const [ad, u, v, boy] of BUGU_NOKTA) {
    const a = ada(ad); if (!a) continue;
    const [x, z] = nokta(a, u, v);
    buguNoktalar.push([x, z, 10]);
    bBas.push(x, z, boy, 0); // w=0 → yavaş buğu öbeği
    bTohum.push(rnd(), rnd(), rnd());
  }
  for (const [ad, u, v, guc] of SELALE) {
    const a = ada(ad); if (!a) continue;
    const [x, z] = nokta(a, u, v);
    buguNoktalar.push([x, z, 10]);
    for (let i = 0; i < 9; i++) {
      bBas.push(x, z, guc, 1); // w=1 → şelale serpintisi
      bTohum.push(i / 9, rnd(), rnd());
    }
  }
  const buguSelaleMesh = kopya(kare, [['aBas', 4, bBas], ['aTohum', 3, bTohum]], malzeme(`
    uniform float uT;attribute vec4 aBas;attribute vec3 aTohum;varying vec2 vP;varying float vA;varying float vS;varying float vTip;
    void main(){${KAMERAYA}
      vTip=aBas.w;vP=position.xy*2.;vS=aTohum.y*40.;
      if(aBas.w<.5){
        float d=uT*.08+aTohum.x*6.283;
        vA=(.16+.06*sin(d*.9+aTohum.y*4.))*gorus(aBas.xy);
        if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec3 o=vec3(aBas.x,9.+sin(d)*2.,aBas.y)+sagE*(sin(d*.65+aTohum.y*6.)*12.)+yukE*(cos(d*.5+aTohum.z*6.)*4.5);
        float b=aBas.z*(.9+.2*sin(d*.7+aTohum.z*5.));
        gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x*1.4+yukE*position.y*.78)*b,1.);
      }else{
        float f=fract(uT*.28+aTohum.x),g=aBas.z;
        vA=smoothstep(0.,.12,f)*pow(1.-f,1.4)*.40*gorus(aBas.xy);
        if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec3 o=vec3(aBas.x,1.5,aBas.y)+yukE*(f*11.*g)+sagE*((aTohum.y-.5)*8.*f*g+f*4.*g);
        float b=g*(4.5+11.*pow(f,.7))*(.85+.3*aTohum.z);
        gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);
      }}`, `
    uniform float uT;varying vec2 vP;varying float vA;varying float vS;varying float vTip;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){float g=n(vP*1.6+vS+vec2(0.,-uT*(vTip>.5?.35:.06)))*.65+n(vP*3.3+vS*2.)*.35;
      float r=length(vP)+(g-.5)*.65;
      float a=(1.-smoothstep(.12,.92,r))*vA*(.6+.65*g);
      if(vTip<.5) a=min(a,.24);
      if(a<.004) discard;
      vec3 c=vTip>.5?vec3(.90,.96,.95):vec3(.82,.90,.88);
      gl_FragColor=vec4(c,a);}`), 5.2);
  grup.add(buguSelaleMesh);

  // 4) Kısa ılık sağanak: eğik yağmur çizgileri (yarı yoğunluk 380 çizgi, şimşeksiz, GPU döngü)
  const yagBas = [], yagToh = [];
  const YAG_ALAN = 520;
  for (let i = 0; i < 380; i++) {
    yagBas.push(rnd() * YAG_ALAN, rnd() * YAG_ALAN);
    yagToh.push(rnd(), 0.75 + 0.5 * rnd(), rnd());
  }
  const yagmurMesh = kopya(kare, [['aBas', 2, yagBas], ['aTohum', 3, yagToh]], malzeme(`
    uniform float uT;uniform float uYag;attribute vec2 aBas;attribute vec3 aTohum;varying vec2 vP;varying float vA;
    void main(){${KAMERAYA}
      if(uYag<.005){gl_Position=vec4(2.,2.,2.,1.);vA=0.;vP=vec2(0.);return;}
      const float L=${YAG_ALAN.toFixed(1)};
      vec2 e=mod(aBas-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float f=fract(uT*(1.35*aTohum.y)+aTohum.x);
      vA=uYag*smoothstep(0.,.08,f)*(1.-smoothstep(.88,1.,f))*.26*gorus(w);
      if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);return;}
      float y=135.*(1.-f);
      vec3 o=vec3(w.x-f*18.,y,w.y-f*10.);
      vec3 p=o+sagE*(position.x*.34+position.y*2.1)+yukE*(position.y*11.5);
      vP=position.xy*2.;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `
    varying vec2 vP;varying float vA;
    void main(){float a=(1.-abs(vP.x))*(1.-vP.y*vP.y)*vA;if(a<.004) discard;gl_FragColor=vec4(.80,.94,.95,a);}`), 5.35);
  grup.add(yagmurMesh);

  // 5) Sağanak deniz damla halkaları (220 küçük halka · GPU instanced)
  const hBas = [], hToh = [];
  const HALKA_ALAN = 420;
  for (let i = 0; i < 220; i++) {
    hBas.push(rnd() * HALKA_ALAN, rnd() * HALKA_ALAN);
    hToh.push(rnd(), 1.3 + 1.1 * rnd(), 0.7 + 0.8 * rnd());
  }
  const yatay = new THREE.PlaneGeometry(2, 2); yatay.rotateX(-Math.PI / 2);
  const halkaMesh = kopya(yatay, [['aBas', 2, hBas], ['aTohum', 3, hToh]], malzeme(`
    uniform float uT;uniform float uYag;attribute vec2 aBas;attribute vec3 aTohum;varying vec2 vP;varying float vF;varying float vA;
    void main(){
      if(uYag<.005){gl_Position=vec4(2.,2.,2.,1.);vA=0.;vF=0.;vP=vec2(0.);return;}
      const float L=${HALKA_ALAN.toFixed(1)};
      vec2 e=mod(aBas-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float f=fract(uT*aTohum.y+aTohum.x);
      vA=uYag*smoothstep(0.,.1,f)*(1.-f)*.42*gorus(w);
      if(vA<.004){gl_Position=vec4(2.,2.,2.,1.);vF=0.;vP=vec2(0.);return;}
      float r=(.25+f*1.45)*aTohum.z;
      vec3 p=vec3(w.x+position.x*r,.38,w.y+position.z*r);
      vP=position.xz;vF=f;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `
    varying vec2 vP;varying float vF;varying float vA;
    void main(){float d=length(vP);float h=smoothstep(.58,.82,d)*(1.-smoothstep(.82,1.,d));
      float a=h*vA;if(a<.005) discard;gl_FragColor=vec4(.86,.97,.98,a);}`), 5.15);
  grup.add(halkaMesh);

  // 6) Kırlangıç sürüsü: yesilkaya ve liman kayasında 12 küçük hızlı kuş (28–34 m/sn), sık kıvrılan yol
  const kus = new THREE.BufferGeometry();
  {
    const p = [0, 0, .42, .06, 0, .08, 0, 0, -.46, .48, 0, .14, .44, 0, -.08, 1.0, 0, -.22, -.06, 0, .08, -.48, 0, .14, -.44, 0, -.08, -1.0, 0, -.22, .08, 0, -.12, -.08, 0, -.12, .16, 0, -.58, -.16, 0, -.58];
    kus.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    kus.setIndex([1, 3, 4, 1, 4, 10, 3, 5, 4, 6, 8, 7, 6, 11, 8, 7, 8, 9, 0, 1, 10, 0, 10, 11, 0, 11, 6, 11, 10, 2, 10, 12, 2, 11, 2, 13]);
  }
  const kMerkez = [], kYol = [], kTohum = [], kusAdalar = [];
  for (const [ad, adet, R] of KIRLANGIC) {
    const a = ada(ad); if (!a) continue;
    kusAdalar.push([a.x, a.z, R * 1.9 + 35]);
    for (let i = 0; i < adet; i++) {
      kMerkez.push(a.x + (rnd() - .5) * R * .7, a.z + (rnd() - .5) * R * .7);
      kYol.push(Math.max(42, R * (.55 + .55 * rnd())), 22 + 16 * rnd(), (rnd() < .5 ? -1 : 1) * (28 + 6 * rnd())); // 28–34 m/sn
      kTohum.push(rnd(), rnd());
    }
  }
  const kirlangicMesh = kopya(kus, [['aMerkez', 2, kMerkez], ['aYol', 3, kYol], ['aTohum', 2, kTohum]], malzeme(`
    uniform float uT;attribute vec2 aMerkez;attribute vec3 aYol;attribute vec2 aTohum;varying float vK;varying float vG;
    vec2 yol(float t){
      float p=t*aYol.z/aYol.x+aTohum.x*6.283;
      float a=p+.32*sin(p*1.6+aTohum.y*6.283);
      float r=aYol.x*(1.+.26*sin(a*1.15+aTohum.y*9.)+.12*sin(a*2.7+aTohum.x*17.));
      return aMerkez+vec2(cos(a),sin(a)*.74)*r+vec2(sin(t*.24+aTohum.y*6.283),cos(t*.19+aTohum.x*6.283))*18.;
    }
    void main(){
      vec2 o0=yol(uT),h1=o0-yol(uT-.22),h2=yol(uT+.22)-o0,il=normalize(h1+h2),ya=vec2(il.y,-il.x);
      float yatis=clamp((h1.x*h2.y-h1.y*h2.x)/(max(length(h1),.01)*.22)*.065,-.55,.55);
      float cirp=smoothstep(-.25,.35,sin(uT*(1.1+.4*aTohum.y)+aTohum.x*23.)+.35*sin(uT*2.1+aTohum.y*31.));
      float kanat=abs(position.x),faz=uT*(21.+5.*aTohum.y)+aTohum.x*40.;
      float y=mix(.18*kanat-.14*kanat*kanat,kanat*(.08+.48*sin(faz-kanat*1.1)),cirp);
      float b=3.3; // kırlangıç: martıdan küçük ve çevik
      vec3 o=vec3(o0.x,aYol.y+sin(uT*.65+aTohum.y*6.283)*3.5,o0.y);
      vec2 q=ya*position.x*b*(1.-.14*cirp*kanat*(.5-.5*cos(faz-kanat*1.1)))+il*(position.z-.10*cirp*kanat*cos(faz))*b;
      vK=kanat;vG=gorus(o.xz);
      if(vG<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec3 s=o+vec3(q.x,(y+position.x*yatis)*b,q.y);
      gl_Position=projectionMatrix*viewMatrix*vec4(s,1.);}`, `
    varying float vK;varying float vG;
    void main(){vec3 c=mix(vec3(.13,.19,.24),vec3(.24,.30,.34),smoothstep(.15,.75,vK));c=mix(c,vec3(.08,.11,.15),smoothstep(.75,.95,vK));gl_FragColor=vec4(c,vG);}`), 5.4);
  grup.add(kirlangicMesh);

  const menzildeMi = (liste, x, z, r) => {
    for (let i = 0; i < liste.length; i++) {
      const m = liste[i], dx = m[0] - x, dz = m[1] - z, mr = r + m[2];
      if (dx * dx + dz * dz <= mr * mr) return true;
    }
    return false;
  };

  S.add(grup);
  return {
    guncelle(t, x, z, sisBas, sisBit) {
      const yag = musonSaganakGucu(t);
      uT.value = t;
      uYag.value = yag;
      uOyuncu.value.set(x, z);
      uSinir.value.set(sisBas, sisBit);
      yaprakMesh.visible = menzildeMi(yaprakAdalar, x, z, sisBit);
      buguSelaleMesh.visible = menzildeMi(buguNoktalar, x, z, sisBit);
      yagmurMesh.visible = halkaMesh.visible = yag >= .005;
      kirlangicMesh.visible = menzildeMi(kusAdalar, x, z, sisBit);
      return yag;
    },
    gorunurAyarla(v) { grup.visible = v; },
    sil() { S.remove(grup); grup.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture && !u.value.userData?.paylasimli) u.value.dispose(); m.dispose(); } }); }
  };
}
