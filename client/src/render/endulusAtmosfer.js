// Endülüs Kıyıları'nın canlılığı: adaların üstünde dönen martılar, bahçelerden denize savrulan çiçek yaprakları,
// çini fırınlarının ve bacaların dumanı. Hareketin tamamı ekran kartında (köşe gölgelendiricisi): 5 çizim, kare başına yalnız saat ve görüş sınırı güncellenir.
// Hepsi köprünün (5) üstünde, bulut gölgesi (6) ile sisin (7) ALTINDA çizilir: haritanın ışığını alır, görüş alanının dışında görünmez.
import * as THREE from 'three';
import { ENDULUS_ADALAR } from '../../../shared/endulusYerlesim.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

const ada = ad => ENDULUS_ADALAR.find(a => a.url.endsWith(`/${ad}_k.webp`));
// Ada resmindeki nokta (u, v: 0-1, sol üstten) → deniz düzleminde [x, z]
const SAG = [-KAMERA_SAG.x, -KAMERA_SAG.z], YUK = [KAMERA_YUKARI.x, KAMERA_YUKARI.z], DET = SAG[0] * YUK[1] - SAG[1] * YUK[0];
const nokta = (a, u, v) => {
  const s = (u - .5) * a.genislik, y = (.5 - v) * a.boyM;
  return [a.x + (s * YUK[1] - SAG[1] * y) / DET, a.z + (SAG[0] * y - s * YUK[0]) / DET];
};
// Tekrarlanabilir rastgele: her girişte aynı düzen
const zar = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };

// [ada, adet, renk]: badem pembesi, portakal çiçeği beyazı, lavanta moru, saray ve köyde begonvil
const YAPRAK = [['badem', 110, 0xecbccb], ['portakal', 44, 0xf1e8d4], ['lavanta', 46, 0xa892c6], ['kizilsaray', 34, 0xbd5b83], ['beyazkoy', 24, 0xbd5b83]];
// [ada, u, v, büyüklük]: çini fırınlarının ağızları, sonra şehirlerin ocak bacaları
const BACA = [['cini', .437, .055, 1], ['cini', .497, .012, 1.15], ['cini', .484, .105, .9], ['cini', .543, .05, 1.05], ['cini', .583, .055, .85],
  ['liman', .241, .322, .5], ['liman', .361, .364, .5], ['liman', .755, .352, .5], ['isbiliye', .27, .3, .5], ['isbiliye', .8, .4, .5], ['kizilsaray', .62, .56, .5]];
// [ada, kuş sayısı, yarıçap]
const MARTI = [['liman', 7, 105], ['isbiliye', 5, 95], ['bogaz', 5, 90], ['tuzla', 4, 80], ['herkul', 5, 70], ['magara', 4, 60], ['kumluk', 3, 34], ['vaha', 3, 80]];

// Görüş alanının kenarındaki yapraklar: [adet, renk]; sise varmadan erir, geminin çevresi boş kalır
const SINIR = [[430, 0xecbccb], [270, 0xbd5b83], [210, 0xf1e8d4], [190, 0xa892c6]], SINIR_ALAN = 760;

const YAPRAK_FS = `
    varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){float u=1.-smoothstep(.72-vN,.95,length(vec2(vP.x,vP.y*(1.15+.35*vP.x))));if(u*vC.a<.01) discard;vec3 c=vC.rgb*mix(vec3(.70,.66,.76),vec3(1.05,1.01,.94),smoothstep(-.7,.7,vP.y-vP.x*.5)); // güneş sol üstten: bir yanı sıcak, bir yanı gölgeli
      gl_FragColor=vec4(c,u*vC.a);}`;
// Görüş sınırı: sisin başladığı yerde erimeye başlar, sis kapanmadan biter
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

export function endulusAtmosferKur(S) {
  const grup = new THREE.Group(), uT = { value: 0 }, rnd = zar(711);
  const uOyuncu = { value: new THREE.Vector2() }, uSinir = { value: new THREE.Vector2(195, 300) };
  const malzeme = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({ uniforms: { uT, uOyuncu, uSinir }, vertexShader: GORUS + vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false });
  const kare = new THREE.PlaneGeometry(1, 1);

  // 1) Çiçek yaprakları: bahçeden kalkar, rüzgârla ekranda sağa süzülür, denize inerken erir
  const yBas = [], yRenk = [], yTohum = [], yaprakAdalar = [], c = new THREE.Color();
  for (const [ad, adet, renk] of YAPRAK) {
    const a = ada(ad); if (!a) continue;
    yaprakAdalar.push([a.x, a.z, Math.hypot(a.genislik, a.boyM) * .45 + 15]);
    c.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) {
      const aci = rnd() * 6.283, r = Math.sqrt(rnd()) * .34, [x, z] = nokta(a, .5 + Math.cos(aci) * r, .45 + Math.sin(aci) * r * .8);
      yBas.push(x, z); yRenk.push(c.r, c.g, c.b); yTohum.push(rnd(), rnd(), rnd(), rnd());
    }
  }
  const yaprakMesh = kopya(kare, [['aBas', 2, yBas], ['aRenk', 3, yRenk], ['aTohum', 4, yTohum]], malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      float f=fract(uT*(.075+.045*aTohum.y)+aTohum.x);
      float al=smoothstep(0.,.1,f)*(1.-smoothstep(.72,1.,f))*.92*gorus(aBas);
      if(al<.008){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float d=uT*(1.1+aTohum.z*1.4)+aTohum.w*6.283;
      vec3 o=vec3(aBas.x,3.+10.*f*(1.-f)*4.,aBas.y);
      o+=sagE*(f*(62.+46.*aTohum.z)+sin(d*.8)*2.6)-yukE*(f*f*(20.+24.*aTohum.w)-sin(d*.55+1.7)*2.2);
      float b=1.9+.9*aTohum.w,ca=cos(d),sa=sin(d);
      vec2 q=position.xy*vec2(1.,.62)*b*vec2(1.,.35+.65*abs(cos(d*1.3))); // havada takla: yaprak incelip açılır
      q=mat2(ca,sa,-sa,ca)*q;
      vN=0.;vP=position.xy*2.;vC=vec4(aRenk*(.86+.14*sa),al);
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, YAPRAK_FS), 5.3);
  grup.add(yaprakMesh);

  // 1b) Görüş sınırı: denizde sabit duran bir yaprak tarlası geminin çevresinde kendini tekrarlar; yalnız sis kuşağına düşenler görünür
  const sBas = [], sRenk = [], sTohum = [];
  for (const [adet, renk] of SINIR) {
    c.setHex(renk, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < adet; i++) { sBas.push(rnd() * SINIR_ALAN, rnd() * SINIR_ALAN); sRenk.push(c.r, c.g, c.b); sTohum.push(rnd(), rnd(), rnd(), rnd()); }
  }
  const sinirMat = malzeme(`
    uniform float uT;attribute vec2 aBas;attribute vec3 aRenk;attribute vec4 aTohum;varying vec2 vP;varying vec4 vC;varying float vN;
    void main(){${KAMERAYA}
      vec2 sag=sagE.xz,yuk=normalize(yukE.xz);const float L=${SINIR_ALAN.toFixed(1)};
      vec2 e=mod(aBas+(sag*(11.+7.*aTohum.x)-yuk*(3.+4.*aTohum.y))*uT-uOyuncu+L*.5,L)-L*.5,w=e+uOyuncu;
      float r=length(e);
      float kusak=smoothstep(uSinir.x*.45,uSinir.x*.85,r)*gorus(w);
      float esinti=.5+.25*(sin(w.x*.021+w.y*.009+uT*.10)+sin(w.y*.027-w.x*.012-uT*.07)); // yapraklar öbek öbek gelir
      float a=kusak*mix(.16,1.,smoothstep(.34,.66,esinti+(aTohum.w-.5)*.22));
      if(a<.02){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vC=vec4(0.);vN=0.;return;}
      float yakin=step(.94,aTohum.z),d=uT*(.9+aTohum.z*1.3)+aTohum.w*6.283; // yirmide biri göze yakın: iri ve yumuşak
      float b=mix(2.3+1.9*aTohum.y,6.5+2.*aTohum.y,yakin),ca=cos(d),sa=sin(d);
      vec2 q=position.xy*vec2(1.,.62)*b*vec2(1.,.35+.65*abs(cos(d*1.3)));q=mat2(ca,sa,-sa,ca)*q;
      vec3 o=vec3(w.x,8.,w.y)+sagE*sin(d*.7)*3.-yukE*sin(d*.5+1.7)*2.6;
      vN=.55*yakin;vP=position.xy*2.;vC=vec4(aRenk*(.86+.14*sa),a*mix(1.,.5,yakin));
      gl_Position=projectionMatrix*viewMatrix*vec4(o+sagE*q.x+yukE*q.y,1.);}`, YAPRAK_FS);
  grup.add(kopya(kare, [['aBas', 2, sBas], ['aRenk', 3, sRenk], ['aTohum', 4, sTohum]], sinirMat, 5.3));

  // 2) Duman: ağızdan ince çıkar, rüzgârla yatarak genişler ve dağılır
  const dBas = [], dTohum = [], bacaNoktalar = [];
  for (const [ad, u, v, guc] of BACA) {
    const a = ada(ad); if (!a) continue;
    const n = guc > .6 ? 11 : 7, [x, z] = nokta(a, u, v);
    bacaNoktalar.push([x, z, 10]);
    for (let i = 0; i < n; i++) { dBas.push(x, z, guc); dTohum.push(i / n, rnd(), rnd()); }
  }
  const dumanMesh = kopya(kare, [['aBas', 3, dBas], ['aTohum', 3, dTohum]], malzeme(`
    uniform float uT;attribute vec3 aBas;attribute vec3 aTohum;varying vec2 vP;varying float vA;varying float vF;varying float vS;
    void main(){${KAMERAYA}
      float f=fract(uT*.10+aTohum.x),g=aBas.z;
      vA=smoothstep(0.,.06,f)*pow(1.-f,1.5)*(g>.6?.62:.44)*gorus(aBas.xy);
      if(vA<.003){gl_Position=vec4(2.,2.,2.,1.);vP=vec2(0.);vF=0.;vS=0.;return;}
      vec3 o=vec3(aBas.x,.5,aBas.y)+yukE*(f*30.*g*(1.-.28*f))+sagE*(f*f*30.*g+sin(uT*.6+aTohum.y*6.283)*1.4*f*g);
      float b=g*(3.2+14.*pow(f,.8))*(.85+.3*aTohum.z);
      vP=position.xy*2.;vF=f;vS=aTohum.y*40.;
      gl_Position=projectionMatrix*viewMatrix*vec4(o+(sagE*position.x+yukE*position.y)*b,1.);}`, `
    uniform float uT;varying vec2 vP;varying float vA;varying float vF;varying float vS;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){float g=n(vP*1.7+vS+vec2(0.,-uT*.25))*.65+n(vP*3.6+vS*2.)*.35,r=length(vP)+(g-.5)*.75;
      float a=(1.-smoothstep(.12,.92,r))*vA*(.55+.75*g);if(a<.004) discard;
      vec3 c=mix(vec3(.50,.46,.43),vec3(.90,.86,.80),clamp(vF*1.2+(g-.4)*.5-vP.x*.12,0.,1.)); // ışık soldan
      gl_FragColor=vec4(c,a);}`), 5.2);
  grup.add(dumanMesh);

  // 3) Martılar: iki kanatlı ince ağ; kimi süzülür kimi kanat çırpar. Aynı ağ, denizde gölge olarak bir kez daha
  const kus = new THREE.BufferGeometry(); // x: kanat açıklığı, z: ileri; y kanat eğimi gölgelendiricide
  {
    const p = [0, 0, .42, .06, 0, .1, 0, 0, -.42, .5, 0, .2, .46, 0, -.06, 1, 0, -.12, -.06, 0, .1, -.5, 0, .2, -.46, 0, -.06, -1, 0, -.12, .1, 0, -.12, -.1, 0, -.12, .13, 0, -.52, -.13, 0, -.52];
    kus.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    kus.setIndex([1, 3, 4, 1, 4, 10, 3, 5, 4, 6, 8, 7, 6, 11, 8, 7, 8, 9, 0, 1, 10, 0, 10, 11, 0, 11, 6, 11, 10, 2, 10, 12, 2, 11, 2, 13]);
  }
  const kMerkez = [], kYol = [], kTohum = [], kusAdalar = [];
  for (const [ad, adet, R] of MARTI) {
    const a = ada(ad); if (!a) continue;
    kusAdalar.push([a.x, a.z, R * 2.1 + 40]);
    for (let i = 0; i < adet; i++) {
      kMerkez.push(a.x + (rnd() - .5) * R * .8, a.z + (rnd() - .5) * R * .8);
      kYol.push(Math.max(50, R * (.65 + .7 * rnd())), 26 + 20 * rnd(), (rnd() < .5 ? -1 : 1) * (24 + 8 * rnd())); // yarıçap, yükseklik, m/sn (rüzgârla ±%30 değişir)
      kTohum.push(rnd(), rnd());
    }
  }
  // Yol tam çember değildir: sürü merkezi kayar, dönüş genişleyip daralır, rüzgârı arkasına alan hızlanır. Yön ve yatış gerçek yoldan hesaplanır.
  const KUS_VS = golge => `
    uniform float uT;attribute vec2 aMerkez;attribute vec3 aYol;attribute vec2 aTohum;varying float vK;varying float vG;
    vec2 yol(float t){float p=t*aYol.z/aYol.x+aTohum.x*6.283,a=p+.16*sin(p+aTohum.y*6.283),r=aYol.x*(1.+.16*sin(a*.62+aTohum.y*9.)+.05*sin(a*1.7+aTohum.x*17.));
      return aMerkez+vec2(cos(a),sin(a)*.76)*r+vec2(sin(t*.11+aTohum.y*6.283),cos(t*.083+aTohum.x*6.283))*16.;}
    void main(){vec2 o0=yol(uT),h1=o0-yol(uT-.3),h2=yol(uT+.3)-o0,il=normalize(h1+h2),ya=vec2(il.y,-il.x);
      float yatis=clamp((h1.x*h2.y-h1.y*h2.x)/(length(h1)*.3)*.055,-.42,.42); // döndüğü yana yatar, keskin dönüşte daha çok
      float cirp=smoothstep(-.15,.45,sin(uT*(.55+.25*aTohum.y)+aTohum.x*23.)+.35*sin(uT*1.3+aTohum.y*31.)); // birkaç çırpış, sonra süzülüş
      float kanat=abs(position.x),faz=uT*(15.+4.*aTohum.y)+aTohum.x*40.;
      float y=mix(.22*kanat-.15*kanat*kanat,kanat*(.10+.50*sin(faz-kanat*1.15)),cirp); // uç, kökün gerisinden gelir; süzülürken kanat gergin
      float b=5.2;
      vec3 o=vec3(o0.x,aYol.y+sin(uT*.35+aTohum.y*6.283)*4.-cirp*.35*sin(faz-.4),o0.y);
      vec2 q=ya*position.x*b*(1.-.14*cirp*kanat*(.5-.5*cos(faz-kanat*1.15)))+il*(position.z-.10*cirp*kanat*cos(faz))*b;vK=kanat;vG=gorus(o.xz);
      if(vG<.002){gl_Position=vec4(2.,2.,2.,1.);return;}
      ${golge ? 'vec3 s=vec3(o.x+q.x+o.y*.42,.4,o.z+q.y-o.y*.16);' : 'vec3 s=o+vec3(q.x,(y+position.x*yatis)*b,q.y);'}
      gl_Position=projectionMatrix*viewMatrix*vec4(s,1.);}`;
  const kusOz = [['aMerkez', 2, kMerkez], ['aYol', 3, kYol], ['aTohum', 2, kTohum]];
  const kusGolgeMesh = kopya(kus, kusOz, malzeme(KUS_VS(true), 'varying float vG;void main(){gl_FragColor=vec4(.03,.08,.12,.20*vG);}'), 5.1);
  const kusGovdeMesh = kopya(kus, kusOz, malzeme(KUS_VS(false), 'varying float vK;varying float vG;void main(){vec3 c=mix(vec3(.97,.96,.93),vec3(.74,.77,.80),smoothstep(.12,.6,vK));c=mix(c,vec3(.16,.17,.19),smoothstep(.80,.92,vK));gl_FragColor=vec4(c,vG);}'), 5.4);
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
      yaprakMesh.visible = menzildeMi(yaprakAdalar, x, z, sisBit);
      dumanMesh.visible = menzildeMi(bacaNoktalar, x, z, sisBit);
      kusGolgeMesh.visible = kusGovdeMesh.visible = menzildeMi(kusAdalar, x, z, sisBit);
    },
    gorunurAyarla(v) { grup.visible = v; },
    sil() { S.remove(grup); grup.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { for (const u of Object.values(m.uniforms || {})) if (u?.value?.isTexture && !u.value.userData?.paylasimli) u.value.dispose(); m.dispose(); } }); }
  };
}
