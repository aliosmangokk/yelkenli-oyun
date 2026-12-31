// Sibirya · Buz Kapısı Denizi'nin canlılığı: havada ve görüş sınırında asılı durup güneşe dönünce parlayan buz tozu,
// Tek Pencere'de (hus) sıcak pencere ışığı ve su yansıması (liman ve kürk şehrinde daha küçükleri), uyuyan yanardağın
// uzun eğilen dumanı, gayzerin aralıklı buhar sütunları, soğuk deniz üstünde alçak deniz dumanı, karaçam iğneleri ve
// yanardağ üstünde süzülen tek kartal. Tamamı ekran kartında (6 çizim); köprü (5) üstünde, bulut (6) ve sis (7) altında.
import * as THREE from 'three';
import { SIBIRYA_ADALAR } from '../../../shared/sibiryaYerlesim.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const ada = ad => SIBIRYA_ADALAR.find(a => a.url.endsWith(`/${ad}_k.webp`));
const SAG = [-KAMERA_SAG.x, -KAMERA_SAG.z], YUK = [KAMERA_YUKARI.x, KAMERA_YUKARI.z], DET = SAG[0] * YUK[1] - SAG[1] * YUK[0];
const nokta = (a, u, v) => {
  const s = (u - .5) * a.genislik, y = (.5 - v) * a.boyM;
  return [a.x + (s * YUK[1] - SAG[1] * y) / DET, a.z + (SAG[0] * y - s * YUK[0]) / DET];
};
const zar = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };

// Pencere ışıkları: [ada, u, v, çap(m), tip(0=pencere, 1=su yansıması)]
const PENCERELER = [
  ['hus', .378, .592, 8.0, 0], // haritanın kalbi: sıcak pencere ışığı (0xffc27a, 8 m, yavaş solur)
  ['hus', .345, .745, 7.6, 1], // karanlık suda ince yansıma
  // liman (7 küçük pencere)
  ['liman', .27, .32, 3.0, 0], ['liman', .37, .32, 2.8, 0], ['liman', .48, .325, 3.1, 0],
  ['liman', .42, .365, 2.8, 0], ['liman', .46, .435, 3.0, 0], ['liman', .51, .155, 2.7, 0], ['liman', .37, .465, 2.6, 0],
  // kurk (6 küçük pencere)
  ['kurk', .53, .38, 2.8, 0], ['kurk', .58, .44, 2.6, 0], ['kurk', .50, .50, 2.9, 0],
  ['kurk', .64, .56, 2.7, 0], ['kurk', .55, .62, 2.6, 0], ['kurk', .44, .64, 2.8, 0]
];

// Gayzer ağızları: [ada, u, v, döngü(sn), faz] — her 45-70 saniyede bir 6 saniyelik beyaz buhar sütunu
const GAYZERLER = [
  ['gayzer', .608, .248, 54, .12],
  ['gayzer', .642, .385, 62, .48],
  ['gayzer', .315, .572, 48, .79]
];

// Soğuk deniz üstünde 10 alçak, ince deniz dumanı bandı (liman kanalı, kapi, baykal çevresi; saydamlık ≤ 0.20)
const DENIZ_DUMAN = [
  ['liman', .62, .46], ['liman', .72, .51], ['liman', .82, .46],
  ['kapi', .42, .42], ['kapi', .49, .58], ['kapi', .51, .74],
  ['baykal', .38, .66], ['baykal', .58, .62], ['baykal', .46, .74], ['baykal', .52, .45]
];

// Karaçam altın iğneleri: 110 küçük altın iğne (karacam, liman, hus)
const IGNELER = [['karacam', 50, 0xe8b84a], ['liman', 38, 0xdca236], ['hus', 22, 0xf2ca62]];

const BUZ_TOZU_ADET = 700, SINIR_ALAN = 760;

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

export function sibiryaAtmosferKur(S) {
  const grup = new THREE.Group(), uT = { value: 0 }, rnd = zar(977);
  const uOyuncu = { value: new THREE.Vector2() }, uSinir = { value: new THREE.Vector2(195, 300) };
  const malzeme = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    uniforms: { uT, uOyuncu, uSinir },
    vertexShader: GORUS + vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    toneMapped: false
  });
  const kare = new THREE.PlaneGeometry(1, 1);

  // 1) Duman, gayzer buharı ve deniz dumanı (1 çizim, renderOrder 5.2)
  // aBas: [x, z, tip(0=yanardag, 1=gayzer, 2=deniz dumani), olcek/periyot]
  // aTohum: [faz/sira, tohum1, tohum2]
  const dBas = [], dTohum = [], dumanNoktalar = [];
  {
    const aY = ada('yanardag');
    if (aY) {
      const [x, z] = nokta(aY, .525, .312);
      dumanNoktalar.push([x, z, 10]);
      for (let i = 0; i < 14; i++) {
        dBas.push(x, z, 0, 1.35);
        dTohum.push(i / 14, rnd(), rnd());
      }
    }
    for (const [ad, u, v, periyot, faz] of GAYZERLER) {
      const aG = ada(ad);
      if (!aG) continue;
      const [x, z] = nokta(aG, u, v);
      dumanNoktalar.push([x, z, 10]);
      for (let i = 0; i < 12; i++) {
        dBas.push(x, z, 1, periyot);
        dTohum.push(i / 12, faz, rnd());
      }
    }
    for (const [ad, u, v] of DENIZ_DUMAN) {
      const aD = ada(ad);
      if (!aD) continue;
      const [x, z] = nokta(aD, u, v);
      dumanNoktalar.push([x, z, 10]);
      dBas.push(x, z, 2, 26 + 14 * rnd());
      dTohum.push(rnd(), rnd(), rnd());
    }
  }
  const dumanMesh = kopya(kare, [['aBas', 4, dBas], ['aTohum', 3, dTohum]], malzeme(`
    uniform float uT;attribute vec4 aBas;attribute vec3 aTohum;
    varying vec2 vP;varying float vA;varying float vF;varying float vS;varying float vTip;
    void main(){${KAMERAYA}
      float tip=aBas.z;vTip=tip;vP=position.xy*2.;vS=aTohum.y*37.+aTohum.z*19.;
      vec3 o;float bw=1.,bh=1.,a=0.,f=0.;
      if(tip<.5){
        // Yanardağ dumanı: 14 öbek, tek uzun ve çok yavaş eğilen sütun
        f=fract(uT*.042+aTohum.x);
        float g=aBas.w;
        o=vec3(aBas.x,2.,aBas.y)+yukE*(f*52.*g*(1.-.22*f))+sagE*(pow(f,1.45)*46.*g+sin(uT*.35+aTohum.y*6.283)*1.8*f);
        bw=bh=(4.5+21.*pow(f,.85))*(.86+.28*aTohum.z);
        a=smoothstep(0.,.08,f)*pow(1.-f,1.4)*.44;
      } else if(tip<1.5){
        // Gayzer: her 45-70 saniyede bir, 6 saniyelik dik beyaz buhar sütunu
        float per=aBas.w,tC=mod(uT+aTohum.y*per,per);
        float pusk=smoothstep(0.,.7,tC)*(1.-smoothstep(5.0,6.6,tC));
        f=fract(uT*.42+aTohum.x);
        o=vec3(aBas.x,.8,aBas.y)+yukE*(f*28.*(.2+.8*pusk))+sagE*(f*f*5.5+sin(uT*1.4+aTohum.z*6.283)*.9*f);
        bw=(2.2+7.5*pow(f,.75))*(.82+.35*aTohum.z)*(.35+.65*pusk);
        bh=bw*(1.15+.35*pusk);
        a=pusk*smoothstep(0.,.08,f)*pow(1.-f,1.35)*.78;
      } else {
        // Deniz dumanı: soğuk su üstünde 10 alçak, ince bant (saydamlık ≤ 0.20)
        float kay=sin(uT*.14+aTohum.x*6.283)*12.;
        o=vec3(aBas.x,.4,aBas.y)+sagE*kay+yukE*(sin(uT*.11+aTohum.y*6.283)*2.5);
        bw=aBas.w*(1.5+.4*aTohum.z);bh=aBas.w*.34;
        f=.5+.5*sin(uT*.18+aTohum.y*6.283);
        a=(.11+.08*f);
      }
      vF=f;vA=a*gorus(aBas.xy);
      if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);return;}
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*(position.x*bw)+yukE*(position.y*bh),1.);}`, `
    uniform float uT;varying vec2 vP;varying float vA;varying float vF;varying float vS;varying float vTip;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){
      if(vA<.003) discard;
      float g=n(vP*1.6+vS+vec2(0.,-uT*.18))*.65+n(vP*3.3+vS*1.9)*.35;
      float r=length(vP)+(g-.5)*.65;
      float a=(1.-smoothstep(.12,.92,r))*vA*(.62+.65*g);
      if(vTip>1.5) a=min(a,.20);
      if(a<.004) discard;
      vec3 c;
      if(vTip<.5) c=mix(vec3(.56,.60,.64),vec3(.88,.91,.93),clamp(vF*1.1+(g-.4)*.5-vP.x*.12,0.,1.));
      else if(vTip<1.5) c=mix(vec3(.86,.92,.95),vec3(.98,.99,1.),clamp(vF*.9+g*.3,0.,1.));
      else c=vec3(.76,.85,.90);
      gl_FragColor=vec4(c,a);}`), 5.2);
  grup.add(dumanMesh);

  // 2) Sıcak pencere ışıkları + hus su yansıması (1 çizim, renderOrder 5.25)
  const pBas = [], pTohum = [], pencereNoktalar = [];
  for (const [ad, u, v, cap, tip] of PENCERELER) {
    const aP = ada(ad);
    if (!aP) continue;
    const [x, z] = nokta(aP, u, v);
    pencereNoktalar.push([x, z, 10]);
    pBas.push(x, z, cap, tip);
    pTohum.push(rnd(), rnd());
  }
  const pencereMesh = kopya(kare, [['aBas', 4, pBas], ['aTohum', 2, pTohum]], malzeme(`
    uniform float uT;attribute vec4 aBas;attribute vec2 aTohum;
    varying vec2 vP;varying float vA;varying float vTip;varying float vSol;
    void main(){${KAMERAYA}
      vA=(aBas.w>.5?.54:(aBas.z>5.?.92:.76))*gorus(aBas.xy);
      if(vA<.004){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vTip=0.;vSol=0.;return;}
      vP=position.xy*2.;vTip=aBas.w;
      float sol=.86+.14*sin(uT*(aBas.z>5.?.55:.75)+aTohum.x*6.283);
      vSol=sol;
      float bw=aBas.z*(aBas.w>.5?.34:1.)*(.96+.06*sol);
      float bh=aBas.z*(aBas.w>.5?1.55:1.)*(.96+.06*sol);
      vec3 o=vec3(aBas.x,aBas.w>.5?.35:2.2,aBas.y);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*(position.x*bw)+yukE*(position.y*bh),1.);}`, `
    uniform float uT;varying vec2 vP;varying float vA;varying float vTip;varying float vSol;
    void main(){
      if(vA<.004) discard;
      vec3 sicak=vec3(1.,.761,.478); // 0xffc27a
      vec3 oz=vec3(1.,.93,.76);
      float a=0.;
      if(vTip<.5){
        float r=length(vP);
        float cek=exp(-r*r*9.5);
        float hale=exp(-r*r*2.4)*.55;
        a=(cek+hale)*vA*vSol;
        vec3 c=mix(sicak,oz,clamp(cek*1.15,0.,1.));
        if(a<.006) discard;
        gl_FragColor=vec4(c,min(a,.95));
      } else {
        // Suda ince, hafif titreyen yansıma şeridi
        float dalga=sin(vP.y*11.-uT*2.6)*.18+sin(vP.y*19.+uT*1.9)*.12;
        float xMes=abs(vP.x+dalga);
        float serit=exp(-xMes*xMes*7.5)*(1.-smoothstep(.1,.98,abs(vP.y)));
        float parca=.68+.32*sin(vP.y*14.-uT*3.1);
        a=serit*parca*vA*vSol;
        if(a<.006) discard;
        gl_FragColor=vec4(mix(sicak,oz,.28*serit),min(a,.58));
      }}`), 5.25);
  grup.add(pencereMesh);

  // 3) Buz tozu (imza): 700 çok küçük parıltı; görüş sınırında ve havada asılı durur, güneşe dönünce bir an parlar sonra söner (1 çizim, renderOrder 5.3)
  const bBas = [], bTohum = [];
  for (let i = 0; i < BUZ_TOZU_ADET; i++) {
    bBas.push(rnd() * SINIR_ALAN, rnd() * SINIR_ALAN);
    bTohum.push(rnd(), rnd(), rnd(), rnd());
  }
  grup.add(kopya(kare, [['aBas', 2, bBas], ['aTohum', 4, bTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec4 aTohum;
    varying vec2 vP;varying float vA;varying float vTon;
    void main(){${KAMERAYA}
      vec2 sag=sagE.xz,yuk=normalize(yukE.xz);const float L=${SINIR_ALAN.toFixed(1)};
      // Kar gibi düşmez: çok yavaş sürüklenip havada asılı kalır
      vec2 e=mod(aBas+(sag*(1.8+1.6*aTohum.x)+yuk*(.6-1.2*aTohum.y))*uT-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float r=length(e);
      float sinirda=smoothstep(uSinir.x*.46,uSinir.x*.84,r);
      float havada=step(.72,aTohum.z)*smoothstep(28.,70.,r); // dörtte biri havada seyrek asılı, çoğu görüş sınırı halkasında
      float alan=max(sinirda,havada*.65)*gorus(w);
      // Güneşe dönünce bir an keskin parlar, sonra söner
      float aci=uT*(.65+1.15*aTohum.w)+aTohum.x*6.283+aTohum.y*19.;
      float parilti=pow(max(0.,sin(aci)),14.);
      float taban=.06+.08*max(0.,sin(aci*.5+aTohum.z*6.283));
      float a=alan*(taban+parilti*.92);
      if(a<.015){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vA=0.;vTon=0.;return;}
      float b=1.05+1.35*aTohum.y+1.4*parilti;
      vec3 o=vec3(w.x,4.5+14.*aTohum.z+sin(uT*.4+aTohum.x*6.283)*1.1,w.y);
      vP=position.xy*2.;vA=a;vTon=parilti;
      gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);}`, `
    varying vec2 vP;varying float vA;varying float vTon;
    void main(){
      if(vA<.01) discard;
      float r=length(vP);
      float yildiz=exp(-r*r*9.)+max(0.,1.-abs(vP.x)*4.8)*max(0.,1.-abs(vP.y)*1.2)*.42*vTon+max(0.,1.-abs(vP.y)*4.8)*max(0.,1.-abs(vP.x)*1.2)*.42*vTon;
      float a=yildiz*vA;
      if(a<.01) discard;
      vec3 c=mix(vec3(.80,.93,.98),vec3(1.,.96,.88),clamp(.35+.65*vTon,0.,1.));
      gl_FragColor=vec4(c,min(a,.95));}`), 5.3));

  // 4) Karaçam altın iğneleri: 110 küçük altın iğne (karacam, liman, hus çevresi; 1 çizim, renderOrder 5.35)
  const iBas = [], iRenk = [], iTohum = [], igneAdalar = [], c = new THREE.Color();
  for (const [ad, adet, renk] of IGNELER) {
    const aI = ada(ad);
    if (!aI) continue;
    igneAdalar.push([aI.x, aI.z, Math.hypot(aI.genislik, aI.boyM) * .45 + 15]);
    c.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) {
      const aci = rnd() * 6.283, r = Math.sqrt(rnd()) * .36;
      const [x, z] = nokta(aI, .5 + Math.cos(aci) * r, .46 + Math.sin(aci) * r * .82);
      iBas.push(x, z); iRenk.push(c.r, c.g, c.b); iTohum.push(rnd(), rnd(), rnd(), rnd());
    }
  }
  const igneMesh = kopya(kare, [['aBas', 2, iBas], ['aRenk', 3, iRenk], ['aTohum', 4, iTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;
    varying vec2 vP;varying vec4 vC;
    void main(){${KAMERAYA}
      float f=fract(uT*(.065+.04*aTohum.y)+aTohum.x);
      float al=smoothstep(0.,.1,f)*(1.-smoothstep(.74,1.,f))*.88*gorus(aBas);
      if(al<.008){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);return;}
      float d=uT*(1.2+aTohum.z*1.6)+aTohum.w*6.283;
      vec3 o=vec3(aBas.x,2.5+8.5*f*(1.-f)*4.,aBas.y);
      o+=sagE*(f*(48.+34.*aTohum.z)+sin(d*.8)*2.0)-yukE*(f*f*(16.+18.*aTohum.w)-sin(d*.55+1.7)*1.6);
      float b=1.7+.7*aTohum.w,ca=cos(d),sa=sin(d);
      vec2 q=position.xy*vec2(1.,.32)*b; // ince karaçam iğnesi
      q=mat2(ca,sa,-sa,ca)*q;
      vP=position.xy*2.;
      vC=vec4(aRenk*(.88+.12*sa),al);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, `
    varying vec2 vP;varying vec4 vC;
    void main(){
      float u=1.-smoothstep(.55,.95,length(vec2(vP.x,vP.y*1.2)));
      if(u*vC.a<.01) discard;
      gl_FragColor=vec4(vC.rgb,u*vC.a);}`), 5.35);
  grup.add(igneMesh);

  // 5 & 6) Yanardağ üstünde neredeyse hiç çırpmayan tek kartal (12-15 m/sn) + deniz/yamaç gölgesi (2 çizim, renderOrder 5.1 & 5.4)
  const kartal = new THREE.BufferGeometry();
  {
    const p = [0, 0, .44, .08, 0, .12, 0, 0, -.44, .54, 0, .18, .50, 0, -.08, 1, 0, -.06, -.08, 0, .12, -.54, 0, .18, -.50, 0, -.08, -1, 0, -.06, .12, 0, -.12, -.12, 0, -.12, .16, 0, -.54, -.16, 0, -.54];
    kartal.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    kartal.setIndex([1, 3, 4, 1, 4, 10, 3, 5, 4, 6, 8, 7, 6, 11, 8, 7, 8, 9, 0, 1, 10, 0, 10, 11, 0, 11, 6, 11, 10, 2, 10, 12, 2, 11, 2, 13]);
  }
  const aYan = ada('yanardag');
  const kMerkez = [aYan ? aYan.x : -20, aYan ? aYan.z : -620];
  const kartalMerkez = [[kMerkez[0], kMerkez[1], 180]];
  const kYol = [115, 44, 13.5]; // yarıçap 115 m, yükseklik 44 m, hız 13.5 m/sn (12-15 m/sn)
  const kTohum = [.23, .67];
  const KARTAL_VS = golge => `
    uniform float uT;attribute vec2 aMerkez;attribute vec3 aYol;attribute vec2 aTohum;varying float vK;varying float vG;
    vec2 yol(float t){float p=t*aYol.z/aYol.x+aTohum.x*6.283,a=p+.14*sin(p+aTohum.y*6.283),r=aYol.x*(1.+.18*sin(a*.55+aTohum.y*9.)+.06*sin(a*1.4+aTohum.x*13.));
      return aMerkez+vec2(cos(a),sin(a)*.80)*r+vec2(sin(t*.07+aTohum.y*6.283),cos(t*.055+aTohum.x*6.283))*22.;}
    void main(){vec2 o0=yol(uT),h1=o0-yol(uT-.4),h2=yol(uT+.4)-o0,il=normalize(h1+h2),ya=vec2(il.y,-il.x);
      float yatis=clamp((h1.x*h2.y-h1.y*h2.x)/(length(h1)*.4)*.075,-.38,.38);
      // Neredeyse hiç çırpmaz: uzun süzülüş, çok seyrek tek yavaş çırpış
      float cirp=smoothstep(.86,.97,sin(uT*.28+aTohum.x*11.));
      float kanat=abs(position.x),faz=uT*6.5+aTohum.x*20.;
      float y=mix(.14*kanat-.08*kanat*kanat,kanat*(.08+.30*sin(faz-kanat*1.0)),cirp);
      float b=7.4;
      vec3 o=vec3(o0.x,aYol.y+sin(uT*.22+aTohum.y*6.283)*3.5,o0.y);
      vec2 q=ya*position.x*b+il*position.z*b;vK=kanat;vG=gorus(o.xz);
      if(vG<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
      ${golge ? 'vec3 s=vec3(o.x+q.x+o.y*.42,.4,o.z+q.y-o.y*.16);' : 'vec3 s=o+vec3(q.x,(y+position.x*yatis)*b,q.y);'}
      gl_Position=projectionMatrix*viewMatrix*vec4(s,1.);}`;
  const kOz = [['aMerkez', 2, kMerkez], ['aYol', 3, kYol], ['aTohum', 2, kTohum]];
  const kartalGolgeMesh = kopya(kartal, kOz, malzeme(KARTAL_VS(true), 'varying float vG;void main(){gl_FragColor=vec4(.02,.05,.08,.18*vG);}'), 5.1);
  const kartalGovdeMesh = kopya(kartal, kOz, malzeme(KARTAL_VS(false), 'varying float vK;varying float vG;void main(){vec3 c=mix(vec3(.24,.19,.15),vec3(.42,.34,.24),smoothstep(.15,.65,vK));c=mix(c,vec3(.14,.12,.10),smoothstep(.82,.95,vK));gl_FragColor=vec4(c,vG);}'), 5.4);
  grup.add(kartalGolgeMesh, kartalGovdeMesh);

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
      uT.value = t; uOyuncu.value.set(x, z); uSinir.value.set(sisBas, sisBit);
      dumanMesh.visible = menzildeMi(dumanNoktalar, x, z, sisBit);
      pencereMesh.visible = menzildeMi(pencereNoktalar, x, z, sisBit);
      igneMesh.visible = menzildeMi(igneAdalar, x, z, sisBit);
      kartalGolgeMesh.visible = kartalGovdeMesh.visible = menzildeMi(kartalMerkez, x, z, sisBit);
    },
    gorunurAyarla(v) { grup.visible = v; },
    sil() { S.remove(grup); grup.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture && !u.value.userData?.paylasimli) u.value.dispose(); m.dispose(); } }); }
  };
}
