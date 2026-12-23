// Çam Denizi (harita 'cam'): koyu petrol deniz + resimden pişirilmiş adalar (zümrüt sığlık, ön kıyı köpüğü).
// Deniz, oyunun deniz.js'inin AYRI bir örneğidir; renk ve dalga ayarları yalnız bu haritada geçerlidir.
// Ada dosyaları harita açılınca yüklenir, başka haritaya geçince GPU'dan silinir.
import * as THREE from 'three';
import { KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';
import { denizKur } from './deniz.js';
import { grafikAyarAl, gurultuDokusuAl } from './grafikProfil.js';
import { CAM_ADALAR } from '../../../shared/camYerlesim.js';

const renk = (r, g, b) => new THREE.Color(r / 255, g / 255, b / 255);
const KOYU = renk(6, 50, 62), ACIK = renk(10, 61, 74), SIS_SU = renk(12, 66, 79), SIS_HAVA = renk(72, 114, 126);

// İnce rüzgâr kırışığı (resimdeki sık dalga dokusu); gürültü dokudan okunur, işlemciye yük değil
const KIRISIK = `float kr=vnT(vec2(p.x*.55+p.y*.20,p.y*1.15-p.x*.10)+vec2(t*.55,t*.30))-.5;
float kr2=vnT(p*1.9-vec2(t*.40,t*.65))-.5;
float kb=vnT(p*.03-vec2(0.,t*.01));`;

// Oyun denizinin shader metninde yalnız bu haritanın farkları: renk, kostik/parıltı kısma, doğal dalga dokusu
function denizShader(orj) {
  const degistir = (metin, ara, yeni) => {
    if (!metin.includes(ara)) { console.warn('Çam denizi: deniz shader değişmiş →', ara); return metin; }
    return metin.replace(ara, yeni);
  };
  let fs = orj;
  fs = degistir(fs, 'uniform float t;', 'uniform float t;uniform vec3 uKoyu;uniform vec3 uAcik;uniform float uKostik;uniform float uKirisik;uniform float uParilti;uniform float uKabar;uniform float uDalga;uniform sampler2D uDalgaDoku;uniform vec2 uSag2;uniform vec2 uYuk2;');
  fs = degistir(fs, 'col=mix(vec3(.06,.46,.54),vec3(.13,.57,.62),smoothstep(.28,.72,b));', 'col=mix(uKoyu,uAcik,smoothstep(.28,.72,b));');
  fs = fs.replaceAll('*ca*.34;', '*ca*.34*uKostik;');
  // kabarma ışığı koyu suda gezen leke yapıyor: kapalı
  fs = degistir(fs, 'col+=vec3(.04)*clamp(vW.y*2.,-1.,1.);', 'col+=uKabar*vec3(.04)*clamp(vW.y*2.,-1.,1.);');
  fs = fs.replace('col+=(spec*.11+glint*.26)', 'col+=uParilti*(spec*.11+glint*.26)').replace('col+=(spec*.095+glint*.20)', 'col+=uParilti*(spec*.095+glint*.20)');
  fs = degistir(fs, '// Radyal ufuk', `${KIRISIK}
  col*=1.+uKirisik*(kr*.22+kr2*.12);
  col+=uKirisik*vec3(.10,.17,.19)*smoothstep(.28,.47,kr)*smoothstep(.35,.8,kb);
  if(uDalga>0.){
    vec2 ek=vec2(dot(p,uSag2),dot(p,uYuk2));
    float d1=texture2D(uDalgaDoku,ek/vec2(114.,86.)+vec2(t*.011,-t*.007)).r-.5;
    float d2=texture2D(uDalgaDoku,ek/vec2(187.,141.)+vec2(.37-t*.006,.61+t*.004)).r-.5;
    float dl=(d1+d2*.8)*uDalga;
    col*=1.+dl*.52+(vnT(p*.011+vec2(t*.004,0.))-.5)*.16*uDalga;
    col+=vec3(.05,.10,.12)*smoothstep(.12,.55,dl);
  }
  // Radyal ufuk`);
  return fs;
}

const ADA_VS = `uniform vec3 uYon;varying vec2 vUv;varying vec2 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);
vW=w.xz-uYon.xz*(w.y/uYon.y); // ekranda bu pikselin altındaki deniz noktası
gl_Position=projectionMatrix*viewMatrix*w;}`;
const ADA_FS = `uniform sampler2D uTex;uniform sampler2D uMaske;uniform sampler2D uNoise;uniform float uT;uniform float uCanli;uniform float uKirisik;
uniform float uBias;uniform float uTexelM;uniform vec2 uPx;uniform float uOn;uniform vec3 uDeniz;uniform vec4 uKirp;uniform vec3 uBg[4];varying vec2 vUv;varying vec2 vW;
float vnT(vec2 p){return texture2D(uNoise,p*.0625).r;}
void main(){
  vec3 m=texture2D(uMaske,vUv).rgb;
  if(m.r<.004) discard;
  float dt=m.g*255.,dm=dt*uTexelM;          // kıyıya uzaklık: resim pikseli ve metre
  vec2 p=vW;float t=uT;
  float su=m.b; // 1 = bize bakan taraftaki su
  float on=1.-smoothstep(uOn-.03,uOn+.12,uKirp.y+vUv.y*uKirp.w); // 1 = ön taraf
  // Su hafifçe kırılır; kıyının dibinde sıfır, kaya kenarı oynamaz
  float k=su*on*uCanli*smoothstep(.5,3.,dm);
  vec2 kay=k>0.?(vec2(vnT(p*.16+vec2(t*.33,t*.21)),vnT(p*.16+vec2(7.3-t*.27,3.1+t*.30)))-.5)*k*.0009:vec2(0.);
  vec3 c=texture2D(uTex,vUv+kay,uBias).rgb;
  // Resmin açık deniz rengi oyun denizine taşınır (kıyıdan uzaklığa göre yumuşak) → dikiş kalmaz
  vec2 g=uKirp.xy+vUv*uKirp.zw;
  vec3 bg=mix(mix(uBg[2],uBg[3],g.x),mix(uBg[0],uBg[1],g.x),g.y);
  c=max(c+(uDeniz-bg)*smoothstep(2.,45.,dt),0.);
  if(su>0.){
    // Sığlıkta yumuşak güneş ağı
    float n1=vnT(p*.20+vec2(t*.24,t*.15)+vnT(p*.07)*2.),n2=vnT(p*.24-vec2(t*.19,-t*.22)+4.7);
    c+=vec3(.08,.19,.16)*pow(max(0.,1.-abs(n1-n2)*3.2),4.)*su*on*uCanli*smoothstep(.24,.62,c.g)*.34;
    ${KIRISIK}
    float derin=1.-smoothstep(.16,.36,c.g);
    c*=1.+su*on*uKirisik*(kr*.22+kr2*.12)*mix(.25,1.,derin)*smoothstep(8.,60.,dt);
    c+=su*on*derin*smoothstep(10.,70.,dt)*uKirisik*vec3(.10,.17,.19)*smoothstep(.28,.47,kr)*smoothstep(.35,.8,kb);
    // Kıyıya gelip çekilen köpük: yalnız kıyının bize bakan yüzünde ve yalnız su renginde
    if(dm<10.&&on>0.&&uCanli>0.){
      float yuz=smoothstep(.15,.7,(dt-texture2D(uMaske,vUv+vec2(0.,4.*uPx.y)).g*255.)/4.); // 1 = kara ekranda yukarıda
      float suRengi=smoothstep(.02,.08,c.g-c.r); // kayanın üstüne taşmaz
      if(yuz*suRengi>0.){
        float faz=t*.19+vnT(p*.045)*1.8; // kıyı boyunca kayan faz: her yerde aynı anda vurmaz
        float x=fract(faz);
        float cephe=x<.65?mix(7.5,.4,pow(x/.65,1.3)):mix(.4,3.,(x-.65)/.35); // gelir, çekilir
        float guc=smoothstep(0.,.22,x)*(1.-smoothstep(.7,1.,x));
        float b=dm+(vnT(p*.21+vec2(t*.05,0.))-.5)*2.;
        float dantel=1.-smoothstep(0.,.22,abs(vnT(p*.55+vec2(t*.09,t*.05))-vnT(p*.68-vec2(t*.07,-t*.04)+5.)));
        float parca=smoothstep(.22,.6,vnT(p*.16+vec2(t*.04,-t*.03)+9.)); // yay kesik kesik: çizgi gibi durmaz
        float tepe=(1.-smoothstep(0.,1.05,abs(b-cephe)/1.25))*(.45+.55*dantel)*parca*(1.-.35*smoothstep(2.5,7.5,cephe));
        float iz=smoothstep(cephe,cephe+.4,b)*(1.-smoothstep(cephe+.4,cephe+2.8,b))*dantel;
        float dip=(1.-smoothstep(.2,1.8,b))*dantel*(.6+.4*sin(faz*6.283+2.)); // kaya dibinde çalkantı
        float kopuk=clamp((tepe*1.15+iz*.75)*guc+dip*.75,0.,1.);
        c=mix(c,vec3(.82,.92,.92),kopuk*yuz*suRengi*su*on*uCanli*.86);
      }
    }
  }
  gl_FragColor=vec4(c,m.r);
}`;

export function camDeniziKur(S) {
  const once = S.children.length;
  const deniz = denizKur(S);
  const yeni = S.children.slice(once);
  const denizMesh = yeni.find(m => m.material?.uniforms?.kSag);
  const sisMesh = yeni.find(m => m.material?.uniforms?.uVurguRenk);
  const U = denizMesh.material.uniforms;
  Object.assign(U, {
    uKoyu: { value: KOYU }, uAcik: { value: ACIK }, uKostik: { value: .05 }, uKirisik: { value: .12 }, uParilti: { value: .08 },
    uKabar: { value: 0 }, uDalga: { value: 1 }, uDalgaDoku: { value: null },
    // dalga dokusu ekrana hizalı okunur: zemin [x,z] → ekran düzlemi [sağ, yukarı]
    uSag2: { value: new THREE.Vector2(-KAMERA_SAG.x, -KAMERA_SAG.z) }, uYuk2: { value: new THREE.Vector2(KAMERA_YUKARI.x, KAMERA_YUKARI.z) }
  });
  U.uSisRenk.value.copy(SIS_SU);
  sisMesh.material.uniforms.uRenk.value.copy(SIS_HAVA);
  denizMesh.material.fragmentShader = denizShader(denizMesh.material.fragmentShader);
  deniz.gorunurAyarla(false);

  const adaU = {
    uNoise: { value: gurultuDokusuAl() }, uT: { value: 0 }, uCanli: { value: 1 },
    uYon: { value: KAMERA_YON }, uKirisik: U.uKirisik, uDeniz: { value: KOYU.clone().lerp(ACIK, .5) }
  };
  const grup = new THREE.Group(); S.add(grup);
  const yukleyici = new THREE.TextureLoader();
  let dokular = [], nesil = 0, acik = false;

  function adalariYukle() {
    const n = ++nesil, bekleyen = new Map(); // aynı resmi kullanan adacıklar tek dokuyu paylaşır
    const doku = (url, ayar) => {
      let p = bekleyen.get(url);
      if (!p) {
        p = yukleyici.loadAsync(url).then(t => {
          if (n !== nesil) { t.dispose(); return null; }
          ayar(t); dokular.push(t); return t;
        });
        bekleyen.set(url, p);
      }
      return p;
    };
    U.uDalgaDoku.value || doku('/cam/dalga.webp', t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; })
      .then(t => { if (t) U.uDalgaDoku.value = t; });
    for (const a of CAM_ADALAR) {
      Promise.all([
        doku(a.doku, t => { t.anisotropy = grafikAyarAl().adaAnisotropy; }),
        doku(a.maske, t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; })
      ]).then(([tex, maske]) => {
        if (n !== nesil || !tex || !maske) return;
        const mat = new THREE.ShaderMaterial({
          uniforms: {
            ...adaU, uTex: { value: tex }, uMaske: { value: maske }, uBias: { value: -.3 }, uTexelM: { value: a.texelM },
            uKirp: { value: new THREE.Vector4(...a.kirp) }, uPx: { value: new THREE.Vector2(...a.uPx) },
            uBg: { value: a.bg.map(c => new THREE.Vector3(...c)) }, uOn: { value: a.uOn }
          },
          transparent: true, depthWrite: false, vertexShader: ADA_VS, fragmentShader: ADA_FS
        });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(a.genislik, a.boyM), mat);
        m.quaternion.copy(KAMERA_DONUS); m.rotateY(Math.PI); m.renderOrder = -1;
        m.position.set(a.x, 0, a.z).addScaledVector(KAMERA_YON, -95);
        grup.add(m);
      }).catch(e => console.warn('Çam adası yüklenemedi:', a.doku, e));
    }
  }
  function adalariSil() {
    nesil++;
    for (const m of [...grup.children]) { grup.remove(m); m.geometry.dispose(); m.material.dispose(); }
    dokular.forEach(t => t.dispose()); dokular = [];
    U.uDalgaDoku.value = null;
  }

  return {
    arkaplan: KOYU,
    gorunurAyarla(gorunur) {
      deniz.gorunurAyarla(gorunur);
      grup.visible = !!gorunur;
      if (gorunur && !acik) adalariYukle();
      else if (!gorunur && acik) adalariSil();
      acik = !!gorunur;
    },
    guncelle(t, kamera, x, z, sisBas, sisBit) {
      adaU.uT.value = t;
      deniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    }
  };
}
