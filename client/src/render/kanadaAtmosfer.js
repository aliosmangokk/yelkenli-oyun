// Kanada · Akçaağaç Kıyısı'nın canlılığı: takla atan akçaağaç yaprakları, yüksek sırtlarda seyrek ilk kar,
// çağlayan serpintisi, sabah pusu, ince düz soba dumanı, V dizilişli yaban kazları ve kıyı martıları.
// Hareketin tamamı ekran kartında (köşe gölgelendiricisi): 6 çizim, kare başına yalnız saat ve görüş sınırı güncellenir.
// Hepsi köprünün (5) üstünde, bulut gölgesi (6) ile sisin (7) ALTINDA çizilir: görüş alanının dışında görünmez.
import * as THREE from 'three';
import { KANADA_ADALAR } from '../../../shared/kanadaYerlesim.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const ada = ad => KANADA_ADALAR.find(a => a.url.endsWith(`/${ad}_k.webp`));
// Ada resmindeki nokta (u, v: 0-1, sol üstten) → deniz düzleminde [x, z]
const SAG = [-KAMERA_SAG.x, -KAMERA_SAG.z], YUK = [KAMERA_YUKARI.x, KAMERA_YUKARI.z], DET = SAG[0] * YUK[1] - SAG[1] * YUK[0];
const nokta = (a, u, v) => {
  const s = (u - .5) * a.genislik, y = (.5 - v) * a.boyM;
  return [a.x + (s * YUK[1] - SAG[1] * y) / DET, a.z + (SAG[0] * y - s * YUK[0]) / DET];
};
const zar = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };

// Akçaağaç yaprak renkleri: kızıl, turuncu, altın
const YAPRAK_RENK = [0xc9341c, 0xec7a1c, 0xf3b72c];
// Ada çevresindeki 160 yaprak: akca, liman, kopru
const ADA_YAPRAK = [['akca', 72], ['liman', 48], ['kopru', 40]];
// Yalnız ayna ve akca yüksek sırtlarında 80 küçük, seyrek ilk kar tanesi (haritanın geri kalanında kar yok)
const ILK_KAR = [['ayna', .48, .22, .22, 44], ['akca', .42, .198, .18, 36]];
// Görüş sınırında 1000 akçaağaç yaprağı
const SINIR = [[400, 0xc9341c], [340, 0xec7a1c], [260, 0xf3b72c]], SINIR_ALAN = 760;

// Soba dumanı: liman 3, balikci 2, kale 2, akca 1 — ince ve dümdüz yükselir
const BACA = [
  ['liman', .615, .28, .48], ['liman', .68, .43, .46], ['liman', .835, .38, .44],
  ['balikci', .595, .27, .45], ['balikci', .53, .39, .45],
  ['kale', .50, .46, .52], ['kale', .34, .62, .46],
  ['akca', .43, .557, .50]
];
// Çağlayan serpintisi: liman dibinde 3 öbek, kunduz ve ayna şelalesinde birer küçük öbek
const SERPINTI = [
  ['liman', .46, .56, 1.05], ['liman', .49, .565, 1.15], ['liman', .52, .555, .95],
  ['kunduz', .44, .79, .62],
  ['ayna', .47, .77, .68]
];
// Sabah pusu: suyun hemen üstünde 9 uzun, alçak, çok yavaş bant (kunduz, kopru, saksi, fener çevresi; saydamlık ≤ .22)
const PUS_BANT = [
  ['kunduz', .22, .82, 130, 26], ['kunduz', .78, .24, 120, 24],
  ['kopru', .52, .20, 115, 24], ['kopru', .54, .84, 125, 26], ['kopru', .02, .58, 110, 22],
  ['saksi', .24, .82, 130, 25], ['saksi', .78, .74, 120, 24],
  ['fener', .20, .74, 105, 22], ['fener', .82, .30, 115, 24]
];
// Endülüs martıları: balikci, liman, fener üstünde
const MARTI = [['liman', 7, 108], ['balikci', 5, 84], ['fener', 4, 62]];

const GORUS = `uniform vec2 uOyuncu;uniform vec2 uSinir;float gorus(vec2 p){return 1.-smoothstep(uSinir.x-12.,uSinir.y-22.,length(p-uOyuncu));}`;
const KAMERAYA = `vec3 sagE=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),yukE=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);`;

// Akçaağaç yaprağı (tip=0: geniş loplu yaprak silueti, takla ışıklandırması) ve ilk kar (tip=1: minik yumuşak kar tanesi)
const YAPRAK_KAR_FS = `
  varying vec2 vP;varying vec4 vC;varying float vN;varying float vTip;
  void main(){
    float r=length(vP);
    if(vTip>.5){
      float a=(1.-smoothstep(.35,.95,r))*vC.a;if(a<.01) discard;
      gl_FragColor=vec4(vC.rgb,a);return;
    }
    float ang=atan(vP.y,vP.x);
    float lob=.80+.20*cos(ang*3.-.5)+.09*cos(ang*5.);
    float u=1.-smoothstep(lob*(.76-vN),lob*1.02,r);
    if(u*vC.a<.01) discard;
    vec3 c=vC.rgb*mix(vec3(.72,.66,.70),vec3(1.08,1.02,.93),smoothstep(-.7,.7,vP.y-vP.x*.5));
    gl_FragColor=vec4(c,u*vC.a);}`;

const SINIR_YAPRAK_FS = `
  varying vec2 vP;varying vec4 vC;varying float vN;
  void main(){
    float r=length(vP),ang=atan(vP.y,vP.x);
    float lob=.80+.20*cos(ang*3.-.5)+.09*cos(ang*5.);
    float u=1.-smoothstep(lob*(.76-vN),lob*1.02,r);
    if(u*vC.a<.01) discard;
    vec3 c=vC.rgb*mix(vec3(.72,.66,.70),vec3(1.08,1.02,.93),smoothstep(-.7,.7,vP.y-vP.x*.5));
    gl_FragColor=vec4(c,u*vC.a);}`;

function kopya(geo, ozellikler, mat, sira) {
  const g = new THREE.InstancedBufferGeometry();
  g.index = geo.index;
  for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  for (const [ad, boy, dizi] of ozellikler) g.setAttribute(ad, new THREE.InstancedBufferAttribute(new Float32Array(dizi), boy));
  g.instanceCount = ozellikler[0][2].length / ozellikler[0][1];
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = sira;
  return m;
}

export function kanadaAtmosferKur(S) {
  const grup = new THREE.Group(), uT = { value: 0 }, rnd = zar(1680);
  const uOyuncu = { value: new THREE.Vector2() }, uSinir = { value: new THREE.Vector2(195, 300) };
  const malzeme = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    uniforms: { uT, uOyuncu, uSinir }, vertexShader: GORUS + vertexShader, fragmentShader,
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false
  });
  const kare = new THREE.PlaneGeometry(1, 1);
  const c = new THREE.Color();

  // 1) Ada yaprakları (160 iri takla atan akçaağaç yaprağı) + yalnız ayna & akca sırtlarında 80 seyrek ilk kar tanesi (1 çizim)
  const yBas = [], yRenk = [], yTohum = [], yTip = [], yaprakKarAdalar = [];
  for (const [ad, adet] of ADA_YAPRAK) {
    const a = ada(ad); if (!a) continue;
    yaprakKarAdalar.push([a.x, a.z, Math.hypot(a.genislik, a.boyM) * .5 + 15]);
    for (let i = 0; i < adet; i++) {
      c.setHex(YAPRAK_RENK[Math.floor(rnd() * YAPRAK_RENK.length)], THREE.LinearSRGBColorSpace);
      const aci = rnd() * 6.283, r = Math.sqrt(rnd()) * .36, [x, z] = nokta(a, .5 + Math.cos(aci) * r, .45 + Math.sin(aci) * r * .78);
      yBas.push(x, z); yRenk.push(c.r, c.g, c.b); yTohum.push(rnd(), rnd(), rnd(), rnd()); yTip.push(0);
    }
  }
  c.setHex(0xf2f6fa, THREE.LinearSRGBColorSpace);
  for (const [ad, u0, v0, rad, adet] of ILK_KAR) {
    const a = ada(ad); if (!a) continue;
    yaprakKarAdalar.push([a.x, a.z, Math.hypot(a.genislik, a.boyM) * .55 + 15]);
    for (let i = 0; i < adet; i++) {
      const aci = rnd() * 6.283, r = Math.sqrt(rnd()) * rad, [x, z] = nokta(a, u0 + Math.cos(aci) * r, v0 + Math.sin(aci) * r * .7);
      yBas.push(x, z); yRenk.push(c.r, c.g, c.b); yTohum.push(rnd(), rnd(), rnd(), rnd()); yTip.push(1);
    }
  }
  const yaprakKarMesh = kopya(kare, [['aBas', 2, yBas], ['aRenk', 3, yRenk], ['aTohum', 4, yTohum], ['aTip', 1, yTip]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;attribute float aTip;
    varying vec2 vP;varying vec4 vC;varying float vN;varying float vTip;
    void main(){${KAMERAYA}
      vTip=aTip;vN=0.;vP=position.xy*2.;
      if(aTip>.5){
        float f=fract(uT*(.045+.025*aTohum.y)+aTohum.x);
        float al=smoothstep(0.,.18,f)*(1.-smoothstep(.76,1.,f))*.68*gorus(aBas);
        if(al<.008){gl_Position=vec4(2.,2.,2.,1.);vC=vec4(0.);return;}
        vec3 o=vec3(aBas.x,22.-f*18.,aBas.y)+sagE*(sin(uT*.6+aTohum.z*6.283)*3.5+f*10.)+yukE*(14.-f*18.);
        float b=.75+.45*aTohum.w;
        vC=vec4(aRenk,al);
        gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);
        return;
      }
      float f=fract(uT*(.068+.04*aTohum.y)+aTohum.x);
      float al=smoothstep(0.,.1,f)*(1.-smoothstep(.74,1.,f))*.94*gorus(aBas);
      if(al<.008){gl_Position=vec4(2.,2.,2.,1.);vC=vec4(0.);return;}
      float d=uT*(1.4+aTohum.z*1.7)+aTohum.w*6.283;
      vec3 o=vec3(aBas.x,3.+12.*f*(1.-f)*4.,aBas.y);
      o+=sagE*(f*(66.+48.*aTohum.z)+sin(d*.85)*3.4)-yukE*(f*f*(24.+26.*aTohum.w)-sin(d*.6+1.4)*2.6);
      float b=2.7+1.2*aTohum.w,ca=cos(d),sa=sin(d);
      vec2 q=position.xy*b*vec2(1.,.28+.72*abs(cos(d*1.45)));
      q=mat2(ca,sa,-sa,ca)*q;
      vC=vec4(aRenk*(.86+.14*sa),al);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, YAPRAK_KAR_FS), 5.3);
  grup.add(yaprakKarMesh);

  // 2) Görüş sınırında 1000 akçaağaç yaprağı (kızıl, turuncu, altın; takla atarak savrulur, sise varmadan erir)
  const sBas = [], sRenk = [], sTohum = [];
  for (const [adet, renk] of SINIR) {
    c.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) { sBas.push(rnd() * SINIR_ALAN, rnd() * SINIR_ALAN); sRenk.push(c.r, c.g, c.b); sTohum.push(rnd(), rnd(), rnd(), rnd()); }
  }
  grup.add(kopya(kare, [['aBas', 2, sBas], ['aRenk', 3, sRenk], ['aTohum', 4, sTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      vec2 sag=sagE.xz,yuk=normalize(yukE.xz);const float L=${SINIR_ALAN.toFixed(1)};
      vec2 e=mod(aBas+(sag*(10.+6.5*aTohum.x)-yuk*(3.2+4.*aTohum.y))*uT-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float r=length(e);
      float kusak=smoothstep(uSinir.x*.46,uSinir.x*.85,r)*gorus(w);
      float esinti=.5+.25*(sin(w.x*.020+w.y*.009+uT*.09)+sin(w.y*.026-w.x*.011-uT*.06));
      float a=kusak*mix(.16,1.,smoothstep(.34,.66,esinti+(aTohum.w-.5)*.22));
      if(a<.02){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float yakin=step(.94,aTohum.z),d=uT*(1.1+aTohum.z*1.5)+aTohum.w*6.283;
      float b=mix(2.9+2.1*aTohum.y,7.2+2.2*aTohum.y,yakin),ca=cos(d),sa=sin(d);
      vec2 q=position.xy*b*vec2(1.,.28+.72*abs(cos(d*1.4)));q=mat2(ca,sa,-sa,ca)*q;
      vec3 o=vec3(w.x,8.,w.y)+sagE*sin(d*.75)*3.2-yukE*sin(d*.55+1.7)*2.6;
      vN=.50*yakin;vP=position.xy*2.;vC=vec4(aRenk*(.86+.14*sa),a*mix(1.,.52,yakin));
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, SINIR_YAPRAK_FS), 5.3));

  // 3) Soba dumanı (ince ve dümdüz yükselir) + Çağlayan serpintisi (şelale dibinde serin su tozu) (1 çizim)
  const dBas = [], dTohum = [], dTip = [], dumanNoktalar = [];
  for (const [ad, u, v, guc] of BACA) {
    const a = ada(ad); if (!a) continue;
    const [x, z] = nokta(a, u, v);
    dumanNoktalar.push([x, z, 10]);
    for (let i = 0; i < 8; i++) { dBas.push(x, z, guc); dTohum.push(i / 8, rnd(), rnd()); dTip.push(0); }
  }
  for (const [ad, u, v, guc] of SERPINTI) {
    const a = ada(ad); if (!a) continue;
    const [x, z] = nokta(a, u, v);
    dumanNoktalar.push([x, z, 10]);
    const n = guc > .8 ? 10 : 7;
    for (let i = 0; i < n; i++) { dBas.push(x, z, guc); dTohum.push(i / n, rnd(), rnd()); dTip.push(1); }
  }
  const dumanSerpMesh = kopya(kare, [['aBas', 3, dBas], ['aTohum', 3, dTohum], ['aTip', 1, dTip]], malzeme(`
    uniform float uT;attribute vec3 aBas;attribute vec3 aTohum;attribute float aTip;
    varying vec2 vP;varying float vA;varying float vF;varying float vS;varying float vTip;
    void main(){${KAMERAYA}
      vTip=aTip;vP=position.xy*2.;vS=aTohum.y*40.;
      float g=aBas.z;
      if(aTip>.5){
        float f=fract(uT*(.22+.08*aTohum.z)+aTohum.x);vF=f;
        vA=smoothstep(0.,.12,f)*pow(1.-f,1.35)*.42*gorus(aBas.xy);
        if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);return;}
        float aci=aTohum.y*6.283;
        vec3 o=vec3(aBas.x,.8,aBas.y)+yukE*(f*11.*g)+sagE*(cos(aci)*f*12.*g+sin(uT*.9+aci)*1.8*g);
        float b=g*(5.5+14.*pow(f,.7))*(.85+.3*aTohum.z);
        gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);
        return;
      }
      float f=fract(uT*.085+aTohum.x);vF=f;
      vA=smoothstep(0.,.07,f)*pow(1.-f,1.55)*.46*gorus(aBas.xy);
      if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);return;}
      // İnce ve dümdüz yükselen soğuk sabah soba dumanı
      vec3 o=vec3(aBas.x,.5,aBas.y)+yukE*(f*34.*g)+sagE*(f*f*5.5*g+sin(uT*.45+aTohum.y*6.283)*.9*f*g);
      float b=g*(2.2+7.5*pow(f,.85))*(.88+.24*aTohum.z);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);}`, `
    uniform float uT;varying vec2 vP;varying float vA;varying float vF;varying float vS;varying float vTip;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){float g=n(vP*1.7+vS+vec2(0.,-uT*.25))*.65+n(vP*3.6+vS*2.)*.35,r=length(vP)+(g-.5)*.72;
      float a=(1.-smoothstep(.12,.92,r))*vA*(.55+.75*g);if(a<.004) discard;
      vec3 duman=mix(vec3(.62,.64,.67),vec3(.92,.91,.89),clamp(vF*1.1+(g-.4)*.4-vP.x*.10,0.,1.));
      vec3 serp=mix(vec3(.78,.87,.91),vec3(.96,.98,1.),clamp(g*.65+.35,0.,1.));
      gl_FragColor=vec4(mix(duman,serp,vTip),a);}`), 5.2);
  grup.add(dumanSerpMesh);

  // 4) Sabah pusu: suyun hemen üstünde 9 uzun, alçak, çok yavaş bant (saydamlık ≤ .22)
  const pBas = [], pBoy = [], pTohum = [], pusNoktalar = [];
  for (const [ad, u, v, en, boy] of PUS_BANT) {
    const a = ada(ad); if (!a) continue;
    const [x, z] = nokta(a, u, v);
    pusNoktalar.push([x, z, 35]);
    pBas.push(x, z); pBoy.push(en, boy); pTohum.push(rnd(), rnd());
  }
  const pusMesh = kopya(kare, [['aBas', 2, pBas], ['aBoy', 2, pBoy], ['aTohum', 2, pTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec2 aBoy;attribute vec2 aTohum;varying vec2 vP;varying float vA;varying float vS;
    void main(){${KAMERAYA}
      float kay=sin(uT*.045+aTohum.x*6.283)*18.;
      vec3 o=vec3(aBas.x,1.6,aBas.y)+sagE*kay+yukE*(sin(uT*.03+aTohum.y*6.283)*4.);
      vA=(.15+.06*sin(uT*.08+aTohum.y*6.283))*gorus(o.xz);
      if(vA<.002){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vS=0.;return;}
      vP=position.xy*2.;vS=aTohum.x*30.;
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*position.x*aBoy.x+yukE*position.y*aBoy.y,1.);}`, `
    uniform float uT;varying vec2 vP;varying float vA;varying float vS;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){
      float g=n(vP*vec2(1.4,2.4)+vS+vec2(-uT*.02,0.))*.65+n(vP*3.2+vS*1.7)*.35;
      float e=length(vP);
      float a=(1.-smoothstep(.15,.98,e))*min(.22,vA*(.65+.65*g));
      if(a<.003) discard;
      gl_FragColor=vec4(vec3(.82,.88,.92),a);}`), 5.15);
  grup.add(pusMesh);

  // 5-6) Kuşlar: 2 düzgün V dizilişli yaban kazı sürüsü (dokuzar kuş, 20-24 m/sn, 90 sn'de haritayı geçer) + kıyı martıları
  const kus = new THREE.BufferGeometry();
  {
    const p = [0, 0, .42, .06, 0, .1, 0, 0, -.42, .5, 0, .2, .46, 0, -.06, 1, 0, -.12, -.06, 0, .1, -.5, 0, .2, -.46, 0, -.06, -1, 0, -.12, .1, 0, -.12, -.1, 0, -.12, .13, 0, -.52, -.13, 0, -.52];
    kus.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    kus.setIndex([1, 3, 4, 1, 4, 10, 3, 5, 4, 6, 8, 7, 6, 11, 8, 7, 8, 9, 0, 1, 10, 0, 10, 11, 0, 11, 6, 11, 10, 2, 10, 12, 2, 11, 2, 13]);
  }
  // aMerkez: martıda merkez [x,z], kazda rota başlangıcı [x,z]
  // aYol: martıda [R, yukseklik, hiz], kazda [siraIleri, siraYan, hiz]
  // aTohum: [faz, tohum2, tip (0=marti, 1=kaz), rotaAcisi]
  const kMerkez = [], kYol = [], kTohum = [], martiAdalar = [];
  for (const [ad, adet, R] of MARTI) {
    const a = ada(ad); if (!a) continue;
    martiAdalar.push([a.x, a.z, R * 2.1 + 40]);
    for (let i = 0; i < adet; i++) {
      kMerkez.push(a.x + (rnd() - .5) * R * .75, a.z + (rnd() - .5) * R * .75);
      kYol.push(Math.max(48, R * (.65 + .65 * rnd())), 26 + 18 * rnd(), (rnd() < .5 ? -1 : 1) * (23 + 7 * rnd()));
      kTohum.push(rnd(), rnd(), 0, 0);
    }
  }
  // 2 V sürüsü × 9 yaban kazı (20-24 m/sn, 90 saniyede ~1980 m haritayı baştan başa geçer)
  const KAZ_SURU = [
    { x0: -960, z0: -340, aci: .28, hiz: 22, faz: 0.08 },
    { x0: -960, z0: 420, aci: -.34, hiz: 21, faz: 0.56 }
  ];
  for (const s of KAZ_SURU) {
    for (let i = 0; i < 9; i++) {
      const sira = i === 0 ? 0 : Math.ceil(i / 2);
      const taraf = i === 0 ? 0 : (i % 2 === 1 ? -1 : 1);
      kMerkez.push(s.x0, s.z0);
      kYol.push(-sira * 12.5, taraf * sira * 10.5, s.hiz);
      kTohum.push(s.faz, rnd(), 1, s.aci);
    }
  }
  const KUS_VS = golge => `
    uniform float uT;attribute vec2 aMerkez;attribute vec3 aYol;attribute vec4 aTohum;
    varying float vK;varying float vG;varying float vTip;
    vec2 martiYol(float t){float p=t*aYol.z/aYol.x+aTohum.x*6.283,a=p+.16*sin(p+aTohum.y*6.283),r=aYol.x*(1.+.16*sin(a*.62+aTohum.y*9.)+.05*sin(a*1.7+aTohum.x*17.));
      return aMerkez+vec2(cos(a),sin(a)*.76)*r+vec2(sin(t*.11+aTohum.y*6.283),cos(t*.083+aTohum.x*6.283))*16.;}
    void main(){
      vTip=aTohum.z;float kanat=abs(position.x);vK=kanat;
      vec2 o0,il,ya;float yatis=0.,cirp=1.,yuk=34.,b=5.2,faz;
      if(aTohum.z>.5){
        // Yaban kazları: 90 sn'lik periyotla haritayı düzgün V hâlinde baştan başa geçer
        float f=fract(uT/90.+aTohum.x);
        float ac=aTohum.w;il=vec2(cos(ac),sin(ac));ya=vec2(il.y,-il.x);
        float mes=f*(aYol.z*90.);
        o0=aMerkez+il*(mes+aYol.x)+ya*(aYol.y+sin(uT*.6+aTohum.y*6.283)*1.2);
        yuk=38.+sin(uT*.5+aTohum.y*6.283)*1.5;b=6.2;
        cirp=.85+.15*sin(uT*.7+aTohum.y*11.);
        faz=uT*(12.5+1.8*aTohum.y)+aTohum.y*25.;
      } else {
        o0=martiYol(uT);vec2 h1=o0-martiYol(uT-.3),h2=martiYol(uT+.3)-o0;
        il=normalize(h1+h2);ya=vec2(il.y,-il.x);
        yatis=clamp((h1.x*h2.y-h1.y*h2.x)/(length(h1)*.3)*.055,-.42,.42);
        cirp=smoothstep(-.15,.45,sin(uT*(.55+.25*aTohum.y)+aTohum.x*23.)+.35*sin(uT*1.3+aTohum.y*31.));
        yuk=aYol.y+sin(uT*.35+aTohum.y*6.283)*4.;
        faz=uT*(15.+4.*aTohum.y)+aTohum.x*40.;
      }
      float y=mix(.22*kanat-.15*kanat*kanat,kanat*(.10+.50*sin(faz-kanat*1.15)),cirp);
      vec3 o=vec3(o0.x,yuk-cirp*.35*sin(faz-.4),o0.y);
      vec2 q=ya*position.x*b*(1.-.14*cirp*kanat*(.5-.5*cos(faz-kanat*1.15)))+il*(position.z-.10*cirp*kanat*cos(faz))*b;
      vG=gorus(o.xz);
      if(vG<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
      ${golge ? 'vec3 s=vec3(o.x+q.x+o.y*.42,.4,o.z+q.y-o.y*.16);' : 'vec3 s=o+vec3(q.x,(y+position.x*yatis)*b,q.y);'}
      gl_Position=projectionMatrix*viewMatrix*vec4(s,1.);}`;
  const kusOz = [['aMerkez', 2, kMerkez], ['aYol', 3, kYol], ['aTohum', 4, kTohum]];
  const kusGolgeMesh = kopya(kus, kusOz, malzeme(KUS_VS(true), 'varying float vG;void main(){gl_FragColor=vec4(.03,.07,.11,.20*vG);}'), 5.1);
  const kusGovdeMesh = kopya(kus, kusOz, malzeme(KUS_VS(false), `
    varying float vK;varying float vG;varying float vTip;
    void main(){
      vec3 marti=mix(vec3(.97,.96,.93),vec3(.74,.77,.80),smoothstep(.12,.6,vK));
      marti=mix(marti,vec3(.16,.17,.19),smoothstep(.80,.92,vK));
      vec3 kaz=mix(vec3(.34,.28,.24),vec3(.48,.42,.36),smoothstep(.10,.55,vK));
      kaz=mix(kaz,vec3(.13,.12,.12),smoothstep(.74,.90,vK));
      gl_FragColor=vec4(mix(marti,kaz,vTip),vG);}`), 5.4);
  grup.add(kusGolgeMesh, kusGovdeMesh);

  const menzildeMi = (liste, x, z, r) => {
    for (let i = 0; i < liste.length; i++) {
      const m = liste[i], dx = m[0] - x, dz = m[1] - z, mr = r + m[2];
      if (dx * dx + dz * dz <= mr * mr) return true;
    }
    return false;
  };
  const kazMenzildeMi = (t, x, z, r) => {
    const mr2 = (r + 95) * (r + 95);
    for (let i = 0; i < KAZ_SURU.length; i++) {
      const s = KAZ_SURU[i], f = ((t / 90 + s.faz) % 1 + 1) % 1, mes = f * s.hiz * 90;
      const dx = s.x0 + Math.cos(s.aci) * mes - x, dz = s.z0 + Math.sin(s.aci) * mes - z;
      if (dx * dx + dz * dz <= mr2) return true;
    }
    return false;
  };

  S.add(grup);
  return {
    guncelle(t, x, z, sisBas, sisBit) {
      uT.value = t; uOyuncu.value.set(x, z); uSinir.value.set(sisBas, sisBit);
      yaprakKarMesh.visible = menzildeMi(yaprakKarAdalar, x, z, sisBit);
      dumanSerpMesh.visible = menzildeMi(dumanNoktalar, x, z, sisBit);
      pusMesh.visible = menzildeMi(pusNoktalar, x, z, sisBit);
      kusGolgeMesh.visible = kusGovdeMesh.visible = menzildeMi(martiAdalar, x, z, sisBit) || kazMenzildeMi(t, x, z, sisBit);
    },
    gorunurAyarla(v) { grup.visible = v; },
    sil() { S.remove(grup); grup.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture && !u.value.userData?.paylasimli) u.value.dispose(); m.dispose(); } }); }
  };
}
