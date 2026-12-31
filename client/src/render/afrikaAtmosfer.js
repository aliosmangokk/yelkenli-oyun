// Batı Afrika · Baobab Kıyısı'nın canlılığı: görüş sınırında bakır akşam tozu ve kapok tüyleri, alev çiçeği yaprakları,
// ocak dumanları, su üstünde süzülen pelikan grupları ve baobab/kuleler üstünde hızlı arıkuşu sürüsü.
// Hareketin tamamı ekran kartında (köşe gölgelendiricisi): 5 çizim, kare başına yalnız saat ve görüş sınırı güncellenir.
// Hepsi köprünün (5) üstünde, bulut gölgesi (6) ile sisin (7) ALTINDA çizilir: haritanın ışığını alır, görüş alanının dışında görünmez.
import * as THREE from 'three';
import { AFRIKA_ADALAR } from '../../../shared/afrikaYerlesim.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const ada = ad => AFRIKA_ADALAR.find(a => a.url.endsWith(`/${ad}_k.webp`));
const SAG = [-KAMERA_SAG.x, -KAMERA_SAG.z], YUK = [KAMERA_YUKARI.x, KAMERA_YUKARI.z], DET = SAG[0] * YUK[1] - SAG[1] * YUK[0];
const nokta = (a, u, v) => {
  const s = (u - .5) * a.genislik, y = (.5 - v) * a.boyM;
  return [a.x + (s * YUK[1] - SAG[1] * y) / DET, a.z + (SAG[0] * y - s * YUK[0]) / DET];
};
const zar = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };

// [ada, adet, renk, tip]: tip 0 = alev çiçeği yaprağı (turuncu), tip 1 = kapok tüyü (beyaz, yavaş yukarı-aşağı)
const UCAN = [
  ['alev', 80, 0xE8602A, 0],
  ['liman', 20, 0xE8602A, 0],
  ['kapok', 60, 0xF2EFE6, 1]
];
// Görüş sınırı (650 zerre): bakır akşam tozu + kapok tüyü; yakın çevre temiz kalır, sise varmadan erir
const SINIR = [
  [260, 0xD89A5A, 1],
  [160, 0xC67E42, 1],
  [230, 0xF2EFE6, 0]
], SINIR_ALAN = 760;

// Ocak dumanı: liman 2, altin 1, boyali 1
const BACA = [
  ['liman', .50, .205, .50],
  ['liman', .30, .47, .48],
  ['altin', .56, .59, .52],
  ['boyali', .44, .50, .52]
];
// Pelikanlar: 3 grup × 4 büyük kuş, suya yakın (13–16 m/sn, uzun süzülüş)
const PELIKAN = [['liman', 4, 125], ['gelgit', 4, 115], ['kabuk', 4, 95]];
// Arıkuşu sürüsü: baobab + kuleler üstünde 10 küçük hızlı turkuaz-kızıl kuş
const ARIKUSU = [['baobab', 5, 85], ['kuleler', 5, 80]];

const PARCA_FS = `
  varying vec2 vP;varying vec4 vC;varying float vN;
  void main(){
    float r=length(vec2(vP.x,vP.y*mix(1.15+.3*vP.x,1.,step(.4,vN))));
    float u=1.-smoothstep(.65-vN*.45,.98,r);
    if(u*vC.a<.008) discard;
    vec3 c=vC.rgb*mix(vec3(.76,.70,.72),vec3(1.06,1.02,.94),smoothstep(-.7,.7,vP.y-vP.x*.5));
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

export function afrikaAtmosferKur(S) {
  const grup = new THREE.Group(), uT = { value: 0 }, rnd = zar(941);
  const uOyuncu = { value: new THREE.Vector2() }, uSinir = { value: new THREE.Vector2(195, 300) };
  const malzeme = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    uniforms: { uT, uOyuncu, uSinir },
    vertexShader: GORUS + vertexShader,
    fragmentShader,
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false
  });
  const kare = new THREE.PlaneGeometry(1, 1);

  // 1) Alev çiçeği yaprakları (alev 80 + liman 20) + Kapok tüyleri (kapok 60)
  const yBas = [], yRenk = [], yTohum = [], yTip = [], ucanAdalar = [], c = new THREE.Color();
  for (const [ad, adet, renk, tip] of UCAN) {
    const a = ada(ad);
    if (!a) continue;
    ucanAdalar.push([a.x, a.z, Math.hypot(a.genislik, a.boyM) * .45 + 15]);
    c.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) {
      const aci = rnd() * 6.283, r = Math.sqrt(rnd()) * (tip ? .42 : .34);
      const [x, z] = nokta(a, .5 + Math.cos(aci) * r, .46 + Math.sin(aci) * r * .82);
      yBas.push(x, z); yRenk.push(c.r, c.g, c.b); yTohum.push(rnd(), rnd(), rnd(), rnd()); yTip.push(tip);
    }
  }
  const ucanMesh = kopya(kare, [['aBas', 2, yBas], ['aRenk', 3, yRenk], ['aTohum', 4, yTohum], ['aTip', 1, yTip]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;attribute float aTip;
    varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      float hiz=mix(.072+.042*aTohum.y,.024+.016*aTohum.y,aTip);
      float f=fract(uT*hiz+aTohum.x);
      float alfa=smoothstep(0.,.12,f)*(1.-smoothstep(.74,1.,f))*mix(.90,.74,aTip)*gorus(aBas);
      if(alfa<.007){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float d=uT*mix(1.1+aTohum.z*1.3,.45+aTohum.z*.55,aTip)+aTohum.w*6.283;
      vec3 o=vec3(aBas.x,mix(3.+10.*f*(1.-f)*4.,5.+6.*sin(d*.8)+4.*f,aTip),aBas.y);
      float yatay=mix(f*(58.+44.*aTohum.z)+sin(d*.8)*2.4,f*(26.+18.*aTohum.z)+sin(d*.65)*4.2,aTip);
      float dikey=mix(f*f*(18.+22.*aTohum.w)-sin(d*.55+1.7)*2.2,-sin(d*.9+aTohum.y*6.283)*4.8,aTip);
      o+=sagE*yatay-yukE*dikey;
      float b=mix(1.85+.85*aTohum.w,1.65+.95*aTohum.w,aTip),ca=cos(d),sa=sin(d);
      vec2 sekil=mix(vec2(1.,.60)*vec2(1.,.38+.62*abs(cos(d*1.3))),vec2(1.,1.),aTip);
      vec2 q=mat2(ca,sa,-sa,ca)*(position.xy*sekil*b);
      vN=mix(0.,.65,aTip);vP=position.xy*2.;
      vC=vec4(aRenk*(.88+.12*sa),alfa);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, PARCA_FS), 5.3);
  grup.add(ucanMesh);

  // 2) Görüş sınırı: bakır akşam tozu (imza) + kapok tüyü; geminin yakın çevresi tamamen temiz
  const sBas = [], sRenk = [], sTohum = [], sTip = [];
  for (const [adet, renk, tip] of SINIR) {
    c.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) {
      sBas.push(rnd() * SINIR_ALAN, rnd() * SINIR_ALAN);
      sRenk.push(c.r, c.g, c.b);
      sTohum.push(rnd(), rnd(), rnd(), rnd());
      sTip.push(tip);
    }
  }
  grup.add(kopya(kare, [['aBas', 2, sBas], ['aRenk', 3, sRenk], ['aTohum', 4, sTohum], ['aTip', 1, sTip]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;attribute float aTip;
    varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      vec2 sag=sagE.xz,yuk=normalize(yukE.xz);const float L=${SINIR_ALAN.toFixed(1)};
      vec2 hiz=mix(sag*(6.+4.*aTohum.x)-yuk*(1.5+2.5*aTohum.y),sag*(10.+6.*aTohum.x)-yuk*(2.2+2.6*aTohum.y),aTip);
      vec2 e=mod(aBas+hiz*uT-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float r=length(e);
      float kusak=smoothstep(uSinir.x*.52,uSinir.x*.92,r)*gorus(w);
      float esinti=.5+.25*(sin(w.x*.019+w.y*.011+uT*.09)+sin(w.y*.023-w.x*.014-uT*.06));
      float a=kusak*mix(.20,1.,smoothstep(.32,.68,esinti+(aTohum.w-.5)*.22));
      if(a<.015){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float yakin=step(.93,aTohum.z),d=uT*mix(.45+.5*aTohum.z,.7+.8*aTohum.z,aTip)+aTohum.w*6.283;
      float b=mix(mix(1.8+1.4*aTohum.y,4.6+1.8*aTohum.y,yakin),mix(2.2+2.0*aTohum.y,6.2+2.2*aTohum.y,yakin),aTip);
      float ca=cos(d),sa=sin(d);
      vec2 q=mat2(ca,sa,-sa,ca)*(position.xy*b);
      vec3 o=vec3(w.x,7.5,w.y)+sagE*sin(d*.6)*2.8-yukE*sin(d*.55+1.4)*2.4;
      vN=mix(.55,.85,aTip)+.25*yakin;vP=position.xy*2.;
      vC=vec4(aRenk*(.90+.10*sa),a*mix(mix(.68,.38,yakin),mix(.44,.22,yakin),aTip));
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, PARCA_FS), 5.3));

  // 3) Ocak dumanı: liman 2, altin 1, boyali 1
  const dBas = [], dTohum = [], bacaNoktalar = [];
  for (const [ad, u, v, guc] of BACA) {
    const a = ada(ad);
    if (!a) continue;
    const n = 7, [x, z] = nokta(a, u, v);
    bacaNoktalar.push([x, z, 10]);
    for (let i = 0; i < n; i++) { dBas.push(x, z, guc); dTohum.push(i / n, rnd(), rnd()); }
  }
  const dumanMesh = kopya(kare, [['aBas', 3, dBas], ['aTohum', 3, dTohum]], malzeme(`
    uniform float uT;attribute vec3 aBas;attribute vec3 aTohum;varying vec2 vP;varying float vA;varying float vF;varying float vS;
    void main(){${KAMERAYA}
      float f=fract(uT*.095+aTohum.x),g=aBas.z;
      vA=smoothstep(0.,.07,f)*pow(1.-f,1.55)*.40*gorus(aBas.xy);
      if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vF=0.;vS=0.;return;}
      vec3 o=vec3(aBas.x,.5,aBas.y)+yukE*(f*28.*g*(1.-.28*f))+sagE*(f*f*28.*g+sin(uT*.55+aTohum.y*6.283)*1.3*f*g);
      float b=g*(3.0+13.*pow(f,.8))*(.85+.3*aTohum.z);
      vP=position.xy*2.;vF=f;vS=aTohum.y*40.;
      gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);}`, `
    uniform float uT;varying vec2 vP;varying float vA;varying float vF;varying float vS;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){float g=n(vP*1.7+vS+vec2(0.,-uT*.24))*.65+n(vP*3.6+vS*2.)*.35,r=length(vP)+(g-.5)*.75;
      float a=(1.-smoothstep(.12,.92,r))*vA*(.55+.75*g);if(a<.004) discard;
      vec3 c=mix(vec3(.52,.46,.41),vec3(.92,.86,.78),clamp(vF*1.2+(g-.4)*.5-vP.x*.12,0.,1.));
      gl_FragColor=vec4(c,a);}`), 5.2);
  grup.add(dumanMesh);

  // 4 & 5) Pelikan grupları (3×4, suya yakın, uzun süzülüş) + Arıkuşu sürüsü (10 küçük hızlı turkuaz-kızıl kuş) + deniz gölgeleri
  const kus = new THREE.BufferGeometry();
  {
    const p = [0, 0, .46, .06, 0, .1, 0, 0, -.42, .5, 0, .2, .46, 0, -.06, 1, 0, -.12, -.06, 0, .1, -.5, 0, .2, -.46, 0, -.06, -1, 0, -.12, .1, 0, -.12, -.1, 0, -.12, .13, 0, -.52, -.13, 0, -.52];
    kus.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    kus.setIndex([1, 3, 4, 1, 4, 10, 3, 5, 4, 6, 8, 7, 6, 11, 8, 7, 8, 9, 0, 1, 10, 0, 10, 11, 0, 11, 6, 11, 10, 2, 10, 12, 2, 11, 2, 13]);
  }
  const kMerkez = [], kYol = [], kTohum = [], kTur = [], kusAdalar = [];
  // Pelikanlar: 3 sıkı grup × 4 büyük kuş (aynı yön/hız etrafında V-hattı, 13–16 m/sn, suya yakın)
  for (const [ad, adet, R] of PELIKAN) {
    const a = ada(ad);
    if (!a) continue;
    kusAdalar.push([a.x, a.z, R * 1.8 + 40]);
    const yon = rnd() < .5 ? -1 : 1, grupFaz = rnd(), grupHiz = 13 + 3 * rnd(), grupYuk = 13 + 5 * rnd();
    const gx = a.x + (rnd() - .5) * R * .4, gz = a.z + (rnd() - .5) * R * .4;
    for (let i = 0; i < adet; i++) {
      kMerkez.push(gx + (i - 1.5) * 9, gz + Math.abs(i - 1.5) * 6);
      kYol.push(R * (.82 + .06 * i), grupYuk + i * 1.1, yon * grupHiz);
      kTohum.push(grupFaz - i * .028, .2 + .15 * rnd());
      kTur.push(0); // 0 = pelikan
    }
  }
  // Arıkuşları: baobab + kuleler üstünde 10 küçük hızlı turkuaz-kızıl kuş
  for (const [ad, adet, R] of ARIKUSU) {
    const a = ada(ad);
    if (!a) continue;
    kusAdalar.push([a.x, a.z, R * 1.9 + 40]);
    for (let i = 0; i < adet; i++) {
      kMerkez.push(a.x + (rnd() - .5) * R * .75, a.z + (rnd() - .5) * R * .75);
      kYol.push(Math.max(42, R * (.55 + .55 * rnd())), 22 + 12 * rnd(), (rnd() < .5 ? -1 : 1) * (25 + 6 * rnd()));
      kTohum.push(rnd(), rnd());
      kTur.push(1); // 1 = arıkuşu
    }
  }
  const KUS_VS = golge => `
    uniform float uT;attribute vec2 aMerkez;attribute vec3 aYol;attribute vec2 aTohum;attribute float aTur;
    varying float vK;varying float vG;varying float vT;
    vec2 yol(float t){
      float p=t*aYol.z/aYol.x+aTohum.x*6.283;
      float dalga=mix(.10,.22,aTur);
      float a=p+dalga*sin(p+aTohum.y*6.283);
      float r=aYol.x*(1.+.14*sin(a*.62+aTohum.y*9.)+.05*sin(a*1.7+aTohum.x*17.));
      return aMerkez+vec2(cos(a),sin(a)*.78)*r+vec2(sin(t*.09+aTohum.y*6.283),cos(t*.075+aTohum.x*6.283))*mix(12.,18.,aTur);
    }
    void main(){
      vec2 o0=yol(uT),h1=o0-yol(uT-.3),h2=yol(uT+.3)-o0,il=normalize(h1+h2),ya=vec2(il.y,-il.x);
      float yatis=clamp((h1.x*h2.y-h1.y*h2.x)/(length(h1)*.3)*mix(.045,.075,aTur),-.45,.45);
      float cirpPel=smoothstep(.42,.82,sin(uT*.42+aTohum.x*19.)+.25*sin(uT*.95+aTohum.y*13.)); // pelikan: uzun süzülüş, nadir çırpış
      float cirpAri=smoothstep(-.45,.20,sin(uT*1.4+aTohum.x*29.)+.35*sin(uT*2.7+aTohum.y*23.)); // arıkuşu: hızlı sık çırpış
      float cirp=mix(cirpPel,cirpAri,aTur);
      float kanat=abs(position.x),faz=uT*mix(9.5+2.*aTohum.y,21.+5.*aTohum.y,aTur)+aTohum.x*40.;
      float y=mix(.18*kanat-.12*kanat*kanat,kanat*(.10+.48*sin(faz-kanat*1.15)),cirp);
      float b=mix(6.8,2.85,aTur);
      vec3 o=vec3(o0.x,aYol.y+sin(uT*.32+aTohum.y*6.283)*mix(2.2,4.2,aTur)-cirp*.30*sin(faz-.4),o0.y);
      vec2 q=ya*position.x*b*(1.-.14*cirp*kanat*(.5-.5*cos(faz-kanat*1.15)))+il*(position.z-.10*cirp*kanat*cos(faz))*b;
      vK=kanat;vG=gorus(o.xz);vT=aTur;
      if(vG<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
      ${golge ? 'vec3 s=vec3(o.x+q.x+o.y*.42,.4,o.z+q.y-o.y*.16);' : 'vec3 s=o+vec3(q.x,(y+position.x*yatis)*b,q.y);'}
      gl_Position=projectionMatrix*viewMatrix*vec4(s,1.);}`;
  const kusOz = [['aMerkez', 2, kMerkez], ['aYol', 3, kYol], ['aTohum', 2, kTohum], ['aTur', 1, kTur]];
  const kusGolgeMesh = kopya(kus, kusOz, malzeme(KUS_VS(true), 'varying float vG;void main(){gl_FragColor=vec4(.03,.08,.10,.20*vG);}'), 5.1);
  const kusGovdeMesh = kopya(kus, kusOz, malzeme(KUS_VS(false), `
    varying float vK;varying float vG;varying float vT;
    void main(){
      vec3 pel=mix(vec3(.96,.93,.86),vec3(.78,.74,.68),smoothstep(.15,.62,vK));
      pel=mix(pel,vec3(.18,.16,.15),smoothstep(.76,.92,vK));
      vec3 ari=mix(vec3(.14,.74,.76),vec3(.88,.26,.18),smoothstep(.18,.68,vK));
      ari=mix(ari,vec3(.96,.76,.22),smoothstep(.78,.95,vK));
      gl_FragColor=vec4(mix(pel,ari,vT),vG);}`), 5.4);
  grup.add(kusGolgeMesh, kusGovdeMesh);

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
      ucanMesh.visible = menzildeMi(ucanAdalar, x, z, sisBit);
      dumanMesh.visible = menzildeMi(bacaNoktalar, x, z, sisBit);
      kusGolgeMesh.visible = kusGovdeMesh.visible = menzildeMi(kusAdalar, x, z, sisBit);
    },
    gorunurAyarla(v) { grup.visible = v; },
    sil() { S.remove(grup); grup.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture && !u.value.userData?.paylasimli) u.value.dispose(); m.dispose(); } }); }
  };
}
