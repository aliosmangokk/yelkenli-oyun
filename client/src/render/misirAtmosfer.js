// Mısır · Altın Delta canlılığı: çöl kıyılarından alçaktan akan ince altın kum tülleri, görüş sınırında altın toz,
// papirüs tüyleri, tarla güvercin kulelerinden kalkan sıkı güvercin sürüsü, açık V balıkçıllar ve piramit üstünde tek doğan.
// Hareketin tamamı ekran kartında (köşe gölgelendiricisi): 5 çizim, kare başına yalnız saat ve görüş sınırı güncellenir.
// Hepsi köprünün (5) üstünde, bulut gölgesi (6) ile sisin (7) ALTINDA çizilir.
import * as THREE from 'three';
import { MISIR_ADALAR } from '../../../shared/misirYerlesim.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const ada = ad => MISIR_ADALAR.find(a => a.url.endsWith(`/${ad}_k.webp`));
const SAG = [-KAMERA_SAG.x, -KAMERA_SAG.z], YUK = [KAMERA_YUKARI.x, KAMERA_YUKARI.z], DET = SAG[0] * YUK[1] - SAG[1] * YUK[0];
const nokta = (a, u, v) => {
  const s = (u - .5) * a.genislik, y = (.5 - v) * a.boyM;
  return [a.x + (s * YUK[1] - SAG[1] * y) / DET, a.z + (SAG[0] * y - s * YUK[0]) / DET];
};
const zar = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };

// 5 ince altın kum tülü bandı: beyazcol, piramit, kanyon kıyılarından denize doğru (saydamlık ≤ .20, hız 5 m/sn)
const KUM_TULU = [
  ['beyazcol', .46, .52, 54, 15, .17, .00],
  ['beyazcol', .62, .44, 48, 14, .16, .48],
  ['piramit',  .56, .54, 58, 16, .18, .22],
  ['piramit',  .42, .62, 50, 14, .15, .71],
  ['kanyon',   .52, .52, 56, 15, .18, .37]
];
// Görüş sınırında 700 altın toz zerresi (geminin 110 m çevresi boş)
const TOZ = [[360, 0xe8cf9c], [340, 0xd9b77a]], TOZ_ALAN = 760;
// Papirüs tüyü: papirus ve tarla çevresinde 70 yavaş beyaz tüy
const TUY = [['papirus', 42], ['tarla', 28]];
// Balıkçıl grupları: 3 grup × 5 kuş, açık V, 15–19 m/sn
const BALIKCIL = [
  ['papirus', 108, 34, 16.5, .15],
  ['liman',   138, 38, 18.2, .47],
  ['sutunlu',  92, 32, 15.6, .81]
];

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

export function misirAtmosferKur(S) {
  const grup = new THREE.Group(), uT = { value: 0 }, rnd = zar(1309);
  const uOyuncu = { value: new THREE.Vector2() }, uSinir = { value: new THREE.Vector2(195, 300) };
  const malzeme = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    uniforms: { uT, uOyuncu, uSinir },
    vertexShader: GORUS + vertexShader,
    fragmentShader,
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false
  });
  const kare = new THREE.PlaneGeometry(1, 1);

  // 1) Kum tülü (imza): çöl adalarından denize alçaktan akan 5 ince altın kum bandı (hız 5 m/sn, saydamlık ≤ .20)
  const kumBas = [], kumBoy = [], kumTohum = [], kumMerkezler = [];
  for (const [ad, u, v, en, boy, sayd, faz] of KUM_TULU) {
    const a = ada(ad);
    if (!a) continue;
    const [x, z] = nokta(a, u, v);
    kumBas.push(x, z);
    kumMerkezler.push([x, z]);
    kumBoy.push(en, boy, sayd);
    kumTohum.push(faz, rnd(), rnd());
  }
  const kumMesh = kopya(kare, [['aBas', 2, kumBas], ['aBoy', 3, kumBoy], ['aTohum', 3, kumTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aBoy;attribute vec3 aTohum;varying vec2 vUv;varying float vA;varying float vS;
    void main(){${KAMERAYA}
      vec2 akis=normalize(sagE.xz*.92-yukE.xz*.38);
      vec2 yan=vec2(-akis.y,akis.x);
      float sure=26.+6.*aTohum.y; // 5 m/sn × 26–32 sn = 130–160 m akış
      float f=fract(uT/sure+aTohum.x);
      float yol=f*sure*5.;
      vec2 merkez=aBas+akis*yol+yan*sin(f*6.283+aTohum.z*6.283)*4.5;
      vA=smoothstep(0.,.18,f)*(1.-smoothstep(.65,1.,f))*aBoy.z*gorus(merkez);
      if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);vUv=vec2(0.);vS=0.;return;}
      vec2 p=merkez+akis*(position.x*aBoy.x)+yan*(position.y*aBoy.y);
      vUv=position.xy+.5;vS=aTohum.z*31.7;
      gl_Position=projectionMatrix*viewMatrix*vec4(p.x,2.6+1.2*f,p.y,1.);}`, `
    uniform float uT;varying vec2 vUv;varying float vA;varying float vS;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){
      vec2 q=vUv;
      float iz=n(vec2(q.x*3.2-uT*.16+vS,q.y*4.5+vS))*.65+n(vec2(q.x*7.5-uT*.28,q.y*9.0+vS*1.7))*.35;
      float kenar=smoothstep(0.,.28,q.x)*(1.-smoothstep(.68,1.,q.x))*smoothstep(0.,.34,q.y)*(1.-smoothstep(.66,1.,q.y));
      float a=min(.20,kenar*(.45+.85*iz)*vA);
      if(a<.004) discard;
      vec3 c=mix(vec3(.86,.72,.47),vec3(.96,.85,.62),iz);
      gl_FragColor=vec4(c,a);}`), 5.2);
  grup.add(kumMesh);

  // 2) Görüş sınırında altın toz: 700 zerre, geminin 110 m çevresi boş
  const tBas = [], tRenk = [], tTohum = [], c = new THREE.Color();
  for (const [adet, renk] of TOZ) {
    c.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) {
      tBas.push(rnd() * TOZ_ALAN, rnd() * TOZ_ALAN);
      tRenk.push(c.r, c.g, c.b);
      tTohum.push(rnd(), rnd(), rnd(), rnd());
    }
  }
  grup.add(kopya(kare, [['aBas', 2, tBas], ['aRenk', 3, tRenk], ['aTohum', 4, tTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;
    void main(){${KAMERAYA}
      vec2 sag=sagE.xz,yuk=normalize(yukE.xz);const float L=${TOZ_ALAN.toFixed(1)};
      vec2 e=mod(aBas+(sag*(4.6+2.6*aTohum.x)-yuk*(1.4+1.6*aTohum.y))*uT-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float r=length(e);
      float kusak=smoothstep(110.,165.,r)*gorus(w); // geminin 110 m çevresi tamamen boş
      float ruz=.5+.25*(sin(w.x*.018+w.y*.011+uT*.08)+sin(w.y*.023-w.x*.014-uT*.06));
      float a=kusak*mix(.22,.74,smoothstep(.35,.68,ruz+(aTohum.w-.5)*.2));
      if(a<.015){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);return;}
      float d=uT*(.7+.8*aTohum.z)+aTohum.w*6.283;
      float b=1.2+1.4*aTohum.y;
      vec3 o=vec3(w.x,7.5+4.*aTohum.z,w.y)+sagE*sin(d*.6)*1.8-yukE*sin(d*.45+1.3)*1.4;
      vP=position.xy*2.;vC=vec4(aRenk*(.88+.12*sin(d)),a);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);}`, `
    varying vec2 vP;varying vec4 vC;
    void main(){float u=1.-smoothstep(.15,.95,length(vP));if(u*vC.a<.006) discard;gl_FragColor=vec4(vC.rgb,u*vC.a);}`), 5.3));

  // 3) Papirüs tüyü: papirus ve tarla çevresinde 70 yavaş beyaz tüy
  const pBas = [], pTohum = [], tuyAdalar = [];
  for (const [ad, adet] of TUY) {
    const a = ada(ad);
    if (!a) continue;
    tuyAdalar.push([a.x, a.z]);
    for (let i = 0; i < adet; i++) {
      const aci = rnd() * 6.283, r = Math.sqrt(rnd()) * .42, [x, z] = nokta(a, .5 + Math.cos(aci) * r, .5 + Math.sin(aci) * r * .82);
      pBas.push(x, z);
      pTohum.push(rnd(), rnd(), rnd(), rnd());
    }
  }
  const tuyMesh = kopya(kare, [['aBas', 2, pBas], ['aTohum', 4, pTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec4 aTohum;varying vec2 vP;varying float vA;
    void main(){${KAMERAYA}
      float f=fract(uT*(.028+.016*aTohum.y)+aTohum.x),d=uT*(.55+.45*aTohum.z)+aTohum.w*6.283;
      vec3 o=vec3(aBas.x,2.5+8.*sin(f*3.14159),aBas.y);
      o+=sagE*(f*(30.+20.*aTohum.z)+sin(d)*2.2)-yukE*(f*(8.+10.*aTohum.w)-cos(d*.7)*1.8);
      vA=smoothstep(0.,.14,f)*(1.-smoothstep(.76,1.,f))*.76*gorus(o.xz);
      if(vA<.006){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);return;}
      float b=1.4+.9*aTohum.w;
      vP=position.xy*2.;
      gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);}`, `
    varying vec2 vP;varying float vA;
    void main(){float r=length(vP),u=1.-smoothstep(.12,.92,r);if(u*vA<.006) discard;
      vec3 c=mix(vec3(.92,.91,.86),vec3(1.,.99,.96),1.-r);gl_FragColor=vec4(c,u*vA);}`), 5.3);
  grup.add(tuyMesh);

  // 4) Kuşlar (tek çizimde gölge + tek çizimde gövde): 14 güvercin + 3×5 açık-V balıkçıl + piramit üstünde 1 doğan
  const kus = new THREE.BufferGeometry();
  {
    const p = [0, 0, .44, .06, 0, .1, 0, 0, -.44, .5, 0, .2, .46, 0, -.06, 1, 0, -.12, -.06, 0, .1, -.5, 0, .2, -.46, 0, -.06, -1, 0, -.12, .1, 0, -.12, -.1, 0, -.12, .13, 0, -.54, -.13, 0, -.54];
    kus.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    kus.setIndex([1, 3, 4, 1, 4, 10, 3, 5, 4, 6, 8, 7, 6, 11, 8, 7, 8, 9, 0, 1, 10, 0, 10, 11, 0, 11, 6, 11, 10, 2, 10, 12, 2, 11, 2, 13]);
  }
  const kMerkez = [], kYol = [], kTohum = [], kMeta = [];
  // 4a) 14 güvercin: tarla güvercin kulelerinden kalkıp dönen sıkı küme (16–20 m/sn, ~25 sn tur)
  const tarlaAda = ada('tarla');
  if (tarlaAda) {
    const [tx, tz] = nokta(tarlaAda, .48, .44);
    for (let i = 0; i < 14; i++) {
      const aci = (i / 14) * 6.283;
      const dx = Math.cos(aci) * (3 + 4 * rnd()), dz = Math.sin(aci) * (3 + 4 * rnd());
      kMerkez.push(tx, tz);
      // R ≈ 71 m, hız ≈ 17.8 m/sn → tur süresi ≈ 25 sn; küme içinde sıkı faz/konum ofseti
      kYol.push(71 + (rnd() - .5) * 6, 20 + 6 * rnd(), 17.8);
      kTohum.push(.18 + (rnd() - .5) * .045, rnd());
      kMeta.push(0, dx, dz, 3.1); // tip 0 = güvercin, x/z küme içi ofset, kanat ölçeği
    }
  }
  // 4b) Balıkçıllar: 3 grup × 5 kuş, açık V, 15–19 m/sn (papirus, liman, sutunlu)
  for (const [ad, R, yuk, hiz, faz] of BALIKCIL) {
    const a = ada(ad);
    if (!a) continue;
    for (const sira of [-2, -1, 0, 1, 2]) {
      const yanOfset = sira * 8.5;
      const geriOfset = -Math.abs(sira) * 7.8;
      kMerkez.push(a.x, a.z);
      kYol.push(R, yuk + Math.abs(sira) * .8, hiz);
      kTohum.push(faz, (sira + 2) * .17);
      kMeta.push(1, yanOfset, geriOfset, 5.4); // tip 1 = balıkçıl, V kol ofsetleri
    }
  }
  // 4c) Piramit tepesinde daire çizen tek doğan
  const piramitAda = ada('piramit');
  if (piramitAda) {
    const [px, pz] = nokta(piramitAda, .5, .48);
    kMerkez.push(px, pz);
    kYol.push(56, 46, 20.5);
    kTohum.push(.33, .61);
    kMeta.push(2, 0, 0, 4.7); // tip 2 = doğan
  }

  const KUS_VS = golge => `
    uniform float uT;attribute vec2 aMerkez;attribute vec3 aYol;attribute vec2 aTohum;attribute vec4 aMeta;
    varying float vK;varying float vG;varying float vTip;
    vec2 yol(float t){
      float tip=aMeta.x;
      float p=t*aYol.z/aYol.x+aTohum.x*6.283;
      float r=aYol.x*(tip>.5&&tip<1.5 ? (1.+.12*sin(p*.6+aTohum.x*9.)) : tip<0.5 ? (1.+.14*sin(p+1.1)) : (1.+.07*sin(p*.5)));
      vec2 sal=tip>1.5 ? vec2(0.) : vec2(sin(t*.09+aTohum.x*6.283),cos(t*.07+aTohum.x*6.283))*10.;
      return aMerkez+vec2(cos(p),sin(p)*.80)*r+sal;
    }
    void main(){
      float tip=aMeta.x;
      vec2 o0=yol(uT),h1=o0-yol(uT-.3),h2=yol(uT+.3)-o0,il=normalize(h1+h2),ya=vec2(il.y,-il.x);
      // Güvercin küme içi yayılım / Balıkçıl açık-V dizilimi
      o0+=ya*aMeta.y+il*aMeta.z;
      float yatis=clamp((h1.x*h2.y-h1.y*h2.x)/(length(h1)*.3)*.05,-.38,.38);
      float cirpHiz=tip<.5 ? 21. : tip<1.5 ? 10.5 : 14.;
      float cirp=tip>1.5
        ? smoothstep(.55,.88,sin(uT*.42+1.2)) // doğan çoğunlukla süzülür
        : tip<0.5
          ? smoothstep(-.45,.25,sin(uT*1.1+aTohum.y*19.)) // güvercin sık ve canlı kanat çırpar
          : smoothstep(-.25,.35,sin(uT*.45+aTohum.y*12.)); // balıkçıl ağır ve ritmik
      float kanat=abs(position.x),faz=uT*cirpHiz+aTohum.y*25.;
      float y=mix(.20*kanat-.13*kanat*kanat,kanat*(.08+.48*sin(faz-kanat*1.1)),cirp);
      float b=aMeta.w;
      vec3 o=vec3(o0.x,aYol.y+sin(uT*.45+aTohum.y*6.283)*(tip<.5?2.5:3.2)-cirp*.3*sin(faz-.4),o0.y);
      vec2 q=ya*position.x*b*(1.-.14*cirp*kanat*(.5-.5*cos(faz-kanat*1.1)))+il*(position.z-.10*cirp*kanat*cos(faz))*b;
      vK=kanat;vG=gorus(o.xz);vTip=tip;
      if(vG<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
      ${golge ? 'vec3 s=vec3(o.x+q.x+o.y*.42,.4,o.z+q.y-o.y*.16);' : 'vec3 s=o+vec3(q.x,(y+position.x*yatis)*b,q.y);'}
      gl_Position=projectionMatrix*viewMatrix*vec4(s,1.);}`;
  const kusOz = [['aMerkez', 2, kMerkez], ['aYol', 3, kYol], ['aTohum', 2, kTohum], ['aMeta', 4, kMeta]];
  const kusMerkezler = [];
  for (let i = 0; i < kMerkez.length; i += 2) {
    const kx = kMerkez[i], kz = kMerkez[i + 1];
    if (!kusMerkezler.some(m => Math.hypot(m[0] - kx, m[1] - kz) < 12)) kusMerkezler.push([kx, kz]);
  }
  const kusGolgeMesh = kopya(kus, kusOz, malzeme(KUS_VS(true), 'varying float vG;void main(){gl_FragColor=vec4(.04,.07,.11,.19*vG);}'), 5.1);
  const kusGovdeMesh = kopya(kus, kusOz, malzeme(KUS_VS(false), `
    varying float vK;varying float vG;varying float vTip;
    void main(){
      vec3 c;
      if(vTip<.5){ // güvercin: krem-gümüş ve yumuşak arduvaz kanat ucu
        c=mix(vec3(.93,.91,.87),vec3(.58,.63,.68),smoothstep(.2,.82,vK));
      } else if(vTip<1.5){ // balıkçıl: fildişi-beyaz gövde, açık kurşuni kanat ucu
        c=mix(vec3(.96,.95,.91),vec3(.68,.72,.76),smoothstep(.42,.88,vK));
      } else { // doğan: sıcak kehribar-kahve kanat, koyu uç
        c=mix(vec3(.68,.50,.32),vec3(.28,.20,.14),smoothstep(.35,.9,vK));
      }
      gl_FragColor=vec4(c,vG);
    }`), 5.4);
  grup.add(kusGolgeMesh, kusGovdeMesh);

  const menzildeMi = (liste, x, z, r) => {
    const r2 = r * r;
    for (let i = 0; i < liste.length; i++) {
      const dx = liste[i][0] - x, dz = liste[i][1] - z;
      if (dx * dx + dz * dz <= r2) return true;
    }
    return false;
  };

  S.add(grup);
  return {
    guncelle(t, x, z, sisBas, sisBit) {
      uT.value = t; uOyuncu.value.set(x, z); uSinir.value.set(sisBas, sisBit);
      kumMesh.visible = menzildeMi(kumMerkezler, x, z, sisBit + 210);
      tuyMesh.visible = menzildeMi(tuyAdalar, x, z, sisBit + 190);
      const kusGor = menzildeMi(kusMerkezler, x, z, sisBit + 185);
      kusGolgeMesh.visible = kusGovdeMesh.visible = kusGor;
    },
    gorunurAyarla(v) { grup.visible = v; },
    sil() { S.remove(grup); grup.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture && !u.value.userData?.paylasimli) u.value.dispose(); m.dispose(); } }); }
  };
}
