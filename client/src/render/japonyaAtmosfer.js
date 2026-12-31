// Japonya · Kiraz Denizi canlılığı: kiraz yaprakları (ve 40 sn'de bir 6 sn rüzgâr nefesi), dereden ve gemiden denize süzülen yaprak suyu,
// Dumanlı Dağ'ın pusula dumanı, kaplıca buharı, ocak bacaları ve 3 çift beyaz turna.
// Hareketin tamamı ekran kartında (köşe gölgelendiricisi): 6 çizim, kare başına yalnız saat ve görüş sınırı güncellenir.
// Hepsi köprünün (5) üstünde, bulut gölgesi (6) ile sisin (7) ALTINDA çizilir: haritanın ışığını alır, görüş alanının dışında görünmez.
import * as THREE from 'three';
import { JAPONYA_ADALAR } from '../../../shared/japonyaYerlesim.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const ada = ad => JAPONYA_ADALAR.find(a => a.url.endsWith(`/${ad}_k.webp`));
// Ada resmindeki nokta (u, v: 0-1, sol üstten) → deniz düzleminde [x, z]
const SAG = [-KAMERA_SAG.x, -KAMERA_SAG.z], YUK = [KAMERA_YUKARI.x, KAMERA_YUKARI.z], DET = SAG[0] * YUK[1] - SAG[1] * YUK[0];
const nokta = (a, u, v) => {
  const s = (u - .5) * a.genislik, y = (.5 - v) * a.boyM;
  return [a.x + (s * YUK[1] - SAG[1] * y) / DET, a.z + (SAG[0] * y - s * YUK[0]) / DET];
};
// Tekrarlanabilir rastgele: her girişte aynı düzen
const zar = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };

// Rüzgâr nefesi: 40 sn'de bir 6 sn süren yumuşak esinti (hız 1,0 → 1,8 → 1,0). İntegral saatten hesaplanır, sıçrama olmaz.
function ruzgarZamani(t) {
  const P = 40, D = 6, K = 0.8;
  const tam = Math.floor(t / P), u = t - tam * P;
  const esinti = u < D ? K * (0.5 * u - (D / (4 * Math.PI)) * Math.sin(2 * Math.PI * u / D)) : K * 0.5 * D;
  return t + tam * (K * 0.5 * D) + esinti;
}

const KIRAZ_RENK = [0xf0a9be, 0xf8d3dc, 0xd9708f];
// [ada, adet]: kiraz vadisi, su hisarı limanı, kiraz gemisi
const YAPRAK_ADA = [['kiraz', 150], ['liman', 60], ['gemi', 30]];
// Görüş sınırındaki kiraz yaprağı halkası (toplam 1100, Endülüs SINIR düzeni)
const SINIR = [[460, 0xf0a9be], [360, 0xf8d3dc], [280, 0xd9708f]], SINIR_ALAN = 760;
// Yaprak suyu: [ada, u, v, adet, çıkış yönü [ekranSağ, ekranYukarı]] — kıyıdan açık denize 70 m süzülür
const YAPRAK_SUYU = [
  ['kiraz', .52, .72, 120, [.18, -.96]],
  ['gemi', .46, .76, 40, [-.45, -.88]]
];
// Duman & buhar: [ada, u, v, öbekAdet, güç, tip] — tip 0: yanardağ dumanı, 1: kaplıca buharı, 2: ince baca dumanı
const DUMAN = [
  ['yanardag', .50, .085, 12, 1.35, 0],
  ['kaplica', .54, .43, 3, .46, 1],
  ['kaplica', .49, .53, 3, .48, 1],
  ['kaplica', .52, .60, 2, .44, 1],
  ['kaplica', .46, .67, 2, .42, 1],
  ['liman', .565, .315, 6, .42, 2],
  ['liman', .72, .27, 6, .40, 2],
  ['gassho', .38, .36, 6, .42, 2],
  ['gassho', .66, .37, 6, .40, 2]
];
// 3 çift beyaz turna (14–17 m/sn), geniş ve sakin yol: gassho, morsalkim, matsu üstünde
const TURNA_CIFTLER = [
  ['gassho', 125, 34, 15.2],
  ['morsalkim', 130, 38, 16.4],
  ['matsu', 120, 36, 14.6]
];

const YAPRAK_FS = `
    varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){float u=1.-smoothstep(.70-vN,.95,length(vec2(vP.x,vP.y*(1.18+.35*vP.x))));if(u*vC.a<.01) discard;vec3 c=vC.rgb*mix(vec3(.74,.68,.76),vec3(1.06,1.01,.96),smoothstep(-.7,.7,vP.y-vP.x*.5));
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

export function japonyaAtmosferKur(S) {
  const grup = new THREE.Group(), uT = { value: 0 }, uRuzgarT = { value: 0 }, rnd = zar(941);
  const uOyuncu = { value: new THREE.Vector2() }, uSinir = { value: new THREE.Vector2(195, 300) };
  const malzeme = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    uniforms: { uT, uRuzgarT, uOyuncu, uSinir },
    vertexShader: GORUS + vertexShader,
    fragmentShader,
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false
  });
  const kare = new THREE.PlaneGeometry(1, 1);
  const c = new THREE.Color();

  // 1) Adalardaki kiraz yaprakları (kiraz 150 + liman 60 + gemi 30) — rüzgâr nefesinde hızlanır
  const yBas = [], yRenk = [], yTohum = [], yaprakAdalar = [];
  for (const [ad, adet] of YAPRAK_ADA) {
    const a = ada(ad); if (!a) continue;
    yaprakAdalar.push([a.x, a.z, Math.hypot(a.genislik, a.boyM) * .45 + 160]);
    for (let i = 0; i < adet; i++) {
      c.setHex(KIRAZ_RENK[i % KIRAZ_RENK.length], THREE.LinearSRGBColorSpace);
      const aci = rnd() * 6.283, r = Math.sqrt(rnd()) * .36;
      const [x, z] = nokta(a, .5 + Math.cos(aci) * r, .46 + Math.sin(aci) * r * .78);
      yBas.push(x, z); yRenk.push(c.r, c.g, c.b); yTohum.push(rnd(), rnd(), rnd(), rnd());
    }
  }
  const yaprakMesh = kopya(kare, [['aBas', 2, yBas], ['aRenk', 3, yRenk], ['aTohum', 4, yTohum]], malzeme(`
    uniform float uT;uniform float uRuzgarT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      float f=fract(uRuzgarT*(.068+.042*aTohum.y)+aTohum.x),d=uRuzgarT*(1.05+aTohum.z*1.35)+aTohum.w*6.283;
      vec3 o=vec3(aBas.x,2.8+9.5*f*(1.-f)*4.,aBas.y);
      o+=sagE*(f*(58.+44.*aTohum.z)+sin(d*.75)*2.4)-yukE*(f*f*(18.+22.*aTohum.w)-sin(d*.55+1.7)*2.0);
      float al=smoothstep(0.,.1,f)*(1.-smoothstep(.72,1.,f))*.92*gorus(o.xz);
      if(al<.008){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float b=1.85+.85*aTohum.w,ca=cos(d),sa=sin(d);
      vec2 q=position.xy*vec2(1.,.62)*b*vec2(1.,.35+.65*abs(cos(d*1.25)));
      q=mat2(ca,sa,-sa,ca)*q;
      vN=0.;vP=position.xy*2.;vC=vec4(aRenk*(.88+.12*sa),al);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, YAPRAK_FS), 5.3);
  grup.add(yaprakMesh);

  // 2) Görüş sınırındaki kiraz yaprağı halkası (1100 yaprak, Endülüs SINIR düzeni + rüzgâr nefesi)
  const sBas = [], sRenk = [], sTohum = [];
  for (const [adet, renk] of SINIR) {
    c.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) { sBas.push(rnd() * SINIR_ALAN, rnd() * SINIR_ALAN); sRenk.push(c.r, c.g, c.b); sTohum.push(rnd(), rnd(), rnd(), rnd()); }
  }
  grup.add(kopya(kare, [['aBas', 2, sBas], ['aRenk', 3, sRenk], ['aTohum', 4, sTohum]], malzeme(`
    uniform float uT;uniform float uRuzgarT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      vec2 sag=sagE.xz,yuk=normalize(yukE.xz);const float L=${SINIR_ALAN.toFixed(1)};
      vec2 e=mod(aBas+(sag*(10.+6.5*aTohum.x)-yuk*(2.8+3.8*aTohum.y))*uRuzgarT-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float r=length(e);
      float kusak=smoothstep(uSinir.x*.45,uSinir.x*.85,r)*gorus(w);
      float esinti=.5+.25*(sin(w.x*.021+w.y*.009+uT*.10)+sin(w.y*.027-w.x*.012-uT*.07));
      float a=kusak*mix(.16,1.,smoothstep(.34,.66,esinti+(aTohum.w-.5)*.22));
      if(a<.02){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float yakin=step(.94,aTohum.z),d=uRuzgarT*(.9+aTohum.z*1.3)+aTohum.w*6.283;
      float b=mix(2.2+1.8*aTohum.y,6.2+1.9*aTohum.y,yakin),ca=cos(d),sa=sin(d);
      vec2 q=position.xy*vec2(1.,.62)*b*vec2(1.,.35+.65*abs(cos(d*1.25)));q=mat2(ca,sa,-sa,ca)*q;
      vec3 o=vec3(w.x,8.,w.y)+sagE*sin(d*.7)*2.8-yukE*sin(d*.5+1.7)*2.4;
      vN=.55*yakin;vP=position.xy*2.;vC=vec4(aRenk*(.88+.12*sa),a*mix(1.,.5,yakin));
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, YAPRAK_FS), 5.3));

  // 3) Yaprak suyu: kiraz deresi ağzı (120) ve gemi yanı (40) — su üstünde çok yavaş süzülür, kıyıdan 70 m sonra erir
  const wBas = [], wYon = [], wRenk = [], wTohum = [], suNoktalar = [];
  for (const [ad, u, v, adet, [ys, yy]] of YAPRAK_SUYU) {
    const a = ada(ad); if (!a) continue;
    const [bx, bz] = nokta(a, u, v);
    suNoktalar.push([bx, bz, 115]);
    const vx = (ys * YUK[1] - SAG[1] * yy) / DET, vz = (SAG[0] * yy - ys * YUK[0]) / DET;
    const vLen = Math.hypot(vx, vz) || 1;
    const dx = vx / vLen, dz = vz / vLen;
    for (let i = 0; i < adet; i++) {
      c.setHex(KIRAZ_RENK[i % KIRAZ_RENK.length], THREE.LinearSRGBColorSpace);
      const yay = (rnd() - .5) * 18;
      wBas.push(bx - dz * yay, bz + dx * yay);
      wYon.push(dx, dz);
      wRenk.push(c.r, c.g, c.b);
      wTohum.push(rnd(), rnd(), rnd(), rnd());
    }
  }
  const suYaprakMesh = kopya(kare, [['aBas', 2, wBas], ['aYon', 2, wYon], ['aRenk', 3, wRenk], ['aTohum', 4, wTohum]], malzeme(`
    uniform float uT;uniform float uRuzgarT;attribute vec2 aBas;attribute vec2 aYon;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){
      float f=fract(uRuzgarT*(.018+.010*aTohum.y)+aTohum.x);
      float mes=f*70.; // kıyıdan 70 m sonra erir
      vec2 yan=vec2(-aYon.y,aYon.x);
      float salinim=(aTohum.z-.5)*(10.+f*28.)+sin(uT*.45+aTohum.w*6.283+f*4.)*2.2;
      vec2 p=aBas+aYon*mes+yan*salinim;
      float al=smoothstep(0.,.08,f)*(1.-smoothstep(.72,1.,f))*.78*gorus(p);
      if(al<.008){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float aci=uT*(.22+.18*aTohum.z)+aTohum.w*6.283,ca=cos(aci),sa=sin(aci);
      float b=1.15+.65*aTohum.w;
      vec2 q=mat2(ca,sa,-sa,ca)*(position.xy*vec2(1.,.68)*b);
      vec3 o=vec3(p.x+q.x,.38,p.y+q.y); // suyun hemen üstünde yatar
      vN=.08;vP=position.xy*2.;
      vC=vec4(aRenk*(.86+.10*sin(aci)),al);
      gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}`, YAPRAK_FS), 5.15);
  grup.add(suYaprakMesh);

  // 4) Dağın dumanı (12), kaplıca buharı (10) ve ocak bacaları (liman + gassho) — tek çizim
  const dBas = [], dTohum = [], dumanNoktalar = [];
  for (const [ad, u, v, n, guc, tip] of DUMAN) {
    const a = ada(ad); if (!a) continue;
    const [x, z] = nokta(a, u, v);
    dumanNoktalar.push([x, z, 135]);
    for (let i = 0; i < n; i++) {
      dBas.push(x, z, guc, tip);
      dTohum.push(i / n, rnd(), rnd());
    }
  }
  const dumanMesh = kopya(kare, [['aBas', 4, dBas], ['aTohum', 3, dTohum]], malzeme(`
    uniform float uT;attribute vec4 aBas;attribute vec3 aTohum;varying vec2 vP;varying float vA;varying float vF;varying float vS;varying float vTip;
    void main(){${KAMERAYA}
      float tip=aBas.w,g=aBas.z;
      float hiz=tip<.5?.055:tip<1.5?.12:.095;
      float f=fract(uT*hiz+aTohum.x);
      float yuk=tip<.5?54.*g:tip<1.5?14.*g:24.*g;
      float egim=tip<.5?36.*g:tip<1.5?7.*g:18.*g;
      vec3 o=vec3(aBas.x,.6,aBas.y)+yukE*(f*yuk*(1.-.22*f))+sagE*(f*f*egim+sin(uT*.45+aTohum.y*6.283)*1.6*f*g);
      float tabanA=tip<.5?.46:tip<1.5?.34:.36;
      vA=smoothstep(0.,.08,f)*pow(1.-f,1.45)*tabanA*gorus(o.xz);
      if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vF=0.;vS=0.;vTip=0.;return;}
      float b=tip<.5?g*(3.6+15.*pow(f,.85)):tip<1.5?g*(2.4+7.5*pow(f,.8)):g*(2.0+9.5*pow(f,.8));
      b*=.85+.3*aTohum.z;
      vP=position.xy*2.;vF=f;vS=aTohum.y*40.;vTip=tip;
      gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);}`, `
    uniform float uT;varying vec2 vP;varying float vA;varying float vF;varying float vS;varying float vTip;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){float g=n(vP*1.6+vS+vec2(0.,-uT*.22))*.65+n(vP*3.4+vS*2.)*.35,r=length(vP)+(g-.5)*.72;
      float a=(1.-smoothstep(.12,.92,r))*vA*(.55+.75*g);if(a<.004) discard;
      vec3 koyu=vTip<.5?vec3(.44,.43,.45):vTip<1.5?vec3(.78,.84,.88):vec3(.56,.54,.52);
      vec3 acik=vTip<.5?vec3(.82,.81,.82):vTip<1.5?vec3(.96,.98,1.0):vec3(.90,.88,.84);
      vec3 c=mix(koyu,acik,clamp(vF*1.15+(g-.4)*.45-vP.x*.12,0.,1.));
      gl_FragColor=vec4(c,a);}`), 5.2);
  grup.add(dumanMesh);

  // 5–6) Turna çifti: 3 çift beyaz turna (gassho, morsalkim, matsu üstünde), 14–17 m/sn, geniş ve sakin yol + deniz gölgesi
  const turna = new THREE.BufferGeometry();
  {
    // Uzun boyunlu ve geniş kanatlı zarif turna silueti
    const p = [
      0, 0, .62,    // 0: gaga / baş ucu
      .05, 0, .24,  // 1: sağ omuz
      0, 0, -.52,   // 2: kuyruk ucu
      .56, 0, .14,  // 3: sağ orta kanat ön
      .50, 0, -.12, // 4: sağ orta kanat arka
      1.08, 0, -.18,// 5: sağ kanat ucu
      -.05, 0, .24, // 6: sol omuz
      -.56, 0, .14, // 7: sol orta kanat ön
      -.50, 0, -.12,// 8: sol orta kanat arka
      -1.08, 0, -.18,// 9: sol kanat ucu
      .09, 0, -.12, // 10: sağ gövde arka
      -.09, 0, -.12,// 11: sol gövde arka
      .07, 0, -.64, // 12: sağ uzun ayak
      -.07, 0, -.64 // 13: sol uzun ayak
    ];
    turna.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    turna.setIndex([1, 3, 4, 1, 4, 10, 3, 5, 4, 6, 8, 7, 6, 11, 8, 7, 8, 9, 0, 1, 10, 0, 10, 11, 0, 11, 6, 11, 10, 2, 10, 12, 2, 11, 2, 13]);
  }
  const kMerkez = [], kYol = [], kTohum = [], turnaAdalar = [];
  for (const [ad, R, yuk, hiz] of TURNA_CIFTLER) {
    const a = ada(ad); if (!a) continue;
    turnaAdalar.push([a.x, a.z, (R + 7) * 1.2 + 35]);
    const faz0 = rnd(), faz1 = rnd(), yon = rnd() < .5 ? -1 : 1;
    // Her çift iki kuş: eş olan turna önderinin 0.045 faz gerisinde ve hafif yanda sakin uçar
    for (let es = 0; es < 2; es++) {
      kMerkez.push(a.x + (es ? 9 : 0), a.z + (es ? -7 : 0));
      kYol.push(R + (es ? 7 : 0), yuk + (es ? 2.5 : 0), yon * hiz);
      kTohum.push(faz0 - es * 0.042, faz1 + es * 0.015);
    }
  }
  const TURNA_VS = golge => `
    uniform float uT;attribute vec2 aMerkez;attribute vec3 aYol;attribute vec2 aTohum;varying float vK;varying float vZ;varying float vG;
    vec2 yol(float t){float p=t*aYol.z/aYol.x+aTohum.x*6.283,a=p+.12*sin(p+aTohum.y*6.283),r=aYol.x*(1.+.14*sin(a*.58+aTohum.y*9.)+.04*sin(a*1.4+aTohum.x*15.));
      return aMerkez+vec2(cos(a),sin(a)*.80)*r+vec2(sin(t*.07+aTohum.y*6.283),cos(t*.055+aTohum.x*6.283))*18.;}
    void main(){vec2 o0=yol(uT),h1=o0-yol(uT-.35),h2=yol(uT+.35)-o0,il=normalize(h1+h2),ya=vec2(il.y,-il.x);
      float yatis=clamp((h1.x*h2.y-h1.y*h2.x)/(length(h1)*.35)*.06,-.36,.36);
      float cirp=smoothstep(-.25,.35,sin(uT*(.42+.14*aTohum.y)+aTohum.x*19.)+.25*sin(uT*.95+aTohum.y*27.)); // uzun sakin süzülüş + yavaş derin çırpış
      float kanat=abs(position.x),faz=uT*(9.5+1.8*aTohum.y)+aTohum.x*32.;
      float y=mix(.18*kanat-.12*kanat*kanat,kanat*(.08+.46*sin(faz-kanat*1.1)),cirp);
      float b=6.4;
      vec3 o=vec3(o0.x,aYol.y+sin(uT*.28+aTohum.y*6.283)*3.-cirp*.30*sin(faz-.4),o0.y);
      vec2 q=ya*position.x*b*(1.-.12*cirp*kanat*(.5-.5*cos(faz-kanat*1.1)))+il*(position.z-.08*cirp*kanat*cos(faz))*b;
      vK=kanat;vZ=position.z;vG=gorus(o.xz);
      if(vG<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
      ${golge ? 'vec3 s=vec3(o.x+q.x+o.y*.42,.4,o.z+q.y-o.y*.16);' : 'vec3 s=o+vec3(q.x,(y+position.x*yatis)*b,q.y);'}
      gl_Position=projectionMatrix*viewMatrix*vec4(s,1.);}`;
  const kusOz = [['aMerkez', 2, kMerkez], ['aYol', 3, kYol], ['aTohum', 2, kTohum]];
  const turnaGolgeMesh = kopya(turna, kusOz, malzeme(TURNA_VS(true), 'varying float vG;void main(){gl_FragColor=vec4(.03,.08,.12,.18*vG);}'), 5.1);
  const turnaGovdeMesh = kopya(turna, kusOz, malzeme(TURNA_VS(false), `
    varying float vK;varying float vZ;varying float vG;
    void main(){
      vec3 c=mix(vec3(.98,.97,.95),vec3(.88,.90,.92),smoothstep(.15,.72,vK));
      c=mix(c,vec3(.12,.13,.15),smoothstep(.76,.96,vK)); // siyah kanat uçları (Japon turnası)
      c=mix(c,vec3(.78,.18,.22),smoothstep(.46,.58,vZ)*(1.-smoothstep(.04,.10,vK))); // kırmızı taç noktası
      gl_FragColor=vec4(c,vG);
    }`), 5.4);
  grup.add(turnaGolgeMesh, turnaGovdeMesh);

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
      uT.value = t;
      uRuzgarT.value = ruzgarZamani(t);
      uOyuncu.value.set(x, z);
      uSinir.value.set(sisBas, sisBit);
      yaprakMesh.visible = menzildeMi(yaprakAdalar, x, z, sisBit);
      suYaprakMesh.visible = menzildeMi(suNoktalar, x, z, sisBit);
      dumanMesh.visible = menzildeMi(dumanNoktalar, x, z, sisBit);
      turnaGolgeMesh.visible = turnaGovdeMesh.visible = menzildeMi(turnaAdalar, x, z, sisBit);
    },
    gorunurAyarla(v) { grup.visible = v; },
    sil() { S.remove(grup); grup.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture && !u.value.userData?.paylasimli) u.value.dispose(); m.dispose(); } }); }
  };
}
