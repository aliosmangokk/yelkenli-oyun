// Harita kenarı sisi: deniz sınırda düz bir sise erir, önünde ince tüller gezer, geçilebilen kenarda içinden beyaz oklar seçilir.
// Pişmiş tek dokudan okunur (scripts/bulut_pisir.py): R ışık, G yoğunluk, B tül. Tek çizimdir, yalnız kenara
// yaklaşınca çizilir; kare başına nesne üretmez.
import * as THREE from 'three';
import { HARITA_YARI } from '../../../shared/sim.js';
import { KAMERA_YON } from './sahne.js';

const IC = 165, DIS = 400; // kuşak: bulut sınır çizgisinin üstünde başlar, içeri en çok 85 m taşar (kalanı eğim payı)
const EGIM = KAMERA_YON.x / KAMERA_YON.z; // kamera hafif yandan bakar; bulut kenarı bununla ekranda dik ve düz durur
// secenekler(): o an geçilebilen komşular [{ dx, dz }]; yalnız kenara varınca ya da harita değişince sorulur
export function kenarBulutKur(S, secenekler) {
  const doku = new THREE.TextureLoader().load('/atlas/kenar_bulut.webp');
  doku.wrapS = doku.wrapT = THREE.RepeatWrapping;
  doku.colorSpace = THREE.NoColorSpace;
  doku.anisotropy = 4;
  const uDoku = { value: doku }, uT = { value: 0 };

  // Kenar kuşağı: ortası boş kare çerçeve
  const kose = [[-1, -1], [1, -1], [1, 1], [-1, 1]], yer = [], sira = [];
  for (const dis of [0, 1]) for (const [x, z] of kose) yer.push(x, dis, z);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; sira.push(i, i + 4, j, j, i + 4, j + 4); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(yer, 3));
  geo.setIndex(sira);
  const kenarU = { uDoku, uT, uYari: { value: HARITA_YARI }, uOyuncu: { value: new THREE.Vector2() }, uSis: { value: new THREE.Vector2(195, 300) }, uAcik: { value: new THREE.Vector4() }, uOk: { value: new THREE.Vector4() } };
  const kenar = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: kenarU,
    vertexShader: `uniform float uYari;varying vec2 vW;
void main(){vW=position.xz*(uYari+mix(${-IC}.,${DIS}.,position.y));gl_Position=projectionMatrix*viewMatrix*vec4(vW.x,.7,vW.y,1.);}`,
    fragmentShader: `uniform sampler2D uDoku;uniform float uT;
const vec3 GOLGE=vec3(.335,.40,.435),ISIK=vec3(.70,.735,.735),OK=vec3(.98,.985,.96);
float kalin(float g){return g*g*5.;} // karekökle saklanan optik kalınlık
uniform float uYari;uniform vec2 uOyuncu;uniform vec2 uSis;uniform vec4 uAcik;uniform vec4 uOk;varying vec2 vW;
vec2 uv(vec2 p){return vec2(p.x,-p.y);}
void main(){
  float d=length(vW-uOyuncu);
  if(d>uSis.y+30.) discard;
  // Sınır geminin hizasında tam yerindedir, oradan ekranın dik ve yatay yönünde uzar
  vec2 e=vW+vec2(-1.,1.)*(vW-uOyuncu).yx*${EGIM.toFixed(4)};
  float fark=max(abs(e.x),abs(e.y))-uYari;
  vec2 r=vec2(uT*1.5,uT*.55);
  vec4 A=texture2D(uDoku,uv(vW+r)/420.,1.),B=texture2D(uDoku,uv(vW-r*.7)/233.+.37,1.5);
  float n=A.b*.55+B.b*.45;
  // Sis duvarı: sınıra yaklaştıkça deniz pürüzsüzce sise erir
  float duvar=smoothstep(-66.,20.,fark+(n-.5)*40.);
  // Duvarın önünde gezen ince tüller
  float tul=smoothstep(-86.,-14.,fark)*(1.-exp(-kalin(A.g)*.16-kalin(B.g)*.09));
  // Geminin çevresi seyrelir: oyuncu kendi gemisini hep görür
  float ac=mix(.22,1.,smoothstep(14.,66.,d+(n-.5)*22.));
  float o=(1.-(1.-duvar*.97)*(1.-tul*.62))*ac;
  float l=.46+((A.r*.6+B.r*.4-.5)*.30+(n-.5)*.20)*(1.-duvar*.45)+tul*.10; // derine indikçe düz ve gizemli griye oturur
  o*=1.-smoothstep(uSis.x+20.,uSis.y+20.,d)*.85; // uzakta denizin sisine karışır
  // Geçilebilen kenarda sisin içinden seçilen beyaz oklar: "bu taraftan geçebilirsin"
  bool yanda=abs(e.x)>abs(e.y);
  float izin=yanda?(e.x<0.?uAcik.x:uAcik.y):(e.y<0.?uAcik.z:uAcik.w);
  // Üç ok denize çakılıdır (uOk: kenar boyunca yeri, zw görünürlüğü); gemi gezerken kaymaz, yalnız olduğu yerde sırayla parlar
  float yon=yanda?sign(e.x):sign(e.y),eg=${EGIM.toFixed(4)},yer=yanda?uOk.x:uOk.y,gor=yanda?uOk.z:uOk.w;
  float v=abs(yanda?vW.y-yer+(vW.x-yon*uYari)*eg:vW.x-yer-(vW.y-yon*uYari)*eg);
  float u=yon*(yanda?vW.x-(vW.y-yer)*eg:vW.y+(vW.x-yer)*eg)-uYari+12.+v*.8,ok=0.;
  if(izin*gor>.004&&v<12.) for(int i=0;i<3;i++){
    float isilti=.7+.3*smoothstep(-.2,1.,sin(uT*1.7-float(i)*.9));
    ok=max(ok,(1.-smoothstep(1.15,2.5,abs(u-float(i)*11.)))*isilti);
  }
  ok*=(1.-smoothstep(7.5,10.5,v))*(.86+.14*n)*gor*.95;
  vec3 c=mix(mix(GOLGE,ISIK,clamp(l,0.,1.)),OK,ok);
  o=max(o,ok);
  if(o<.004) discard;
  gl_FragColor=vec4(c,o);
}`,
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide
  }));
  kenar.frustumCulled = false; kenar.renderOrder = 8; kenar.visible = false;
  S.add(kenar);

  // Oklar: gemi kenara yaklaşınca hizasında bir kez yer tutar; gemi uzaklaşırsa söner, yeni hizada yeniden belirir
  const OK_UZAK = 150, OK_BIRAK = 140;
  const okYeri = [null, null], okGuc = [0, 0];
  function okGuncelle(i, dik, boy, dt) { // i 0: doğu/batı kenarı, 1: kuzey/güney kenarı
    const uzak = HARITA_YARI - Math.abs(dik);
    if (uzak > OK_UZAK) { okYeri[i] = null; okGuc[i] = 0; }
    else {
      if (okYeri[i] === null) okYeri[i] = Math.max(60 - HARITA_YARI, Math.min(HARITA_YARI - 60, boy + (i ? 1 : -1) * Math.sign(dik) * uzak * EGIM)); // eğim payı: ekranda tam geminin hizası
      const ayril = Math.abs(boy - okYeri[i]) > OK_BIRAK;
      okGuc[i] = Math.max(0, Math.min(1, okGuc[i] + (ayril ? -dt : dt) * 1.4));
      if (ayril && !okGuc[i]) okYeri[i] = null;
    }
    kenarU.uOk.value.setComponent(i, okYeri[i] || 0);
    kenarU.uOk.value.setComponent(i + 2, okGuc[i] * (1 - THREE.MathUtils.smoothstep(uzak, 80, OK_UZAK)));
  }

  let sonHarita = null, sonT = 0;
  return {
    guncelle(t, haritaId, px, pz, sisBas, sisBit, acik) {
      const uzak = HARITA_YARI - IC - sisBit;
      kenar.visible = acik && (Math.abs(px) > uzak || Math.abs(pz) > uzak);
      if (!kenar.visible) { sonHarita = null; return; }
      if (sonHarita !== haritaId) {
        sonHarita = haritaId;
        okYeri[0] = okYeri[1] = null;
        okGuc[0] = okGuc[1] = 0;
        const y = secenekler(), yonde = (dx, dz) => y.some(k => k.dx === dx && k.dz === dz) ? 1 : 0;
        kenarU.uAcik.value.set(yonde(-1, 0), yonde(1, 0), yonde(0, -1), yonde(0, 1));
      }
      const dt = Math.max(0, Math.min(.05, t - sonT));
      sonT = t;
      okGuncelle(0, px, pz, dt);
      okGuncelle(1, pz, px, dt);
      uT.value = t % 3300; // 3300 sn: kayma tam doku katına denk gelir
      kenarU.uYari.value = HARITA_YARI; kenarU.uOyuncu.value.set(px, pz); kenarU.uSis.value.set(sisBas, sisBit);
    }
  };
}
