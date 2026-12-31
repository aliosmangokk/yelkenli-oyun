import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { kameraSinematikKur } from './kameraSinematik.js';
import { grafikAyarAl, grafikProfilDinle, cozunurlukDinle } from './grafikProfil.js';

// Renderer, sahne, sabit açılı 2.5D kamera, güneş ışığı ve son işlem (2x MSAA + tek geçiş CAS netleştirme).
// r187'de eski (r128) görünüm birebir korunur: renk yönetimi kapalı (renkYonetimi.js), doğrusal çıkış, tonlama yok,
// ışıklar eski "legacy" şiddetin π katı (r155+ fiziksel ışık birimi), IBL ve bloom yok.
export const SIS = new THREE.Color(0x3a9fbd);
// Güneş hafif sol-önden vurur: yelkenlerin kameraya bakan yüzü doğrudan sıcak güneş ışığı alır, renkler ve kıvrımlar patlar.
export const GUNES = new THREE.Vector3(-.52, .80, .42).normalize();
// Kamera yönü: hep aynı açı (yaklaşık 55° yukarıdan, hafif sağdan). Ortografik kamera → perspektif bozulması yok, gerçek 2.5D görünüm.
export const KAMERA_YON = new THREE.Vector3(.12, .82, .56).normalize();
// Kameranın ekran-sağ ve ekran-yukarı yönleri (dünya uzayında): 2.5D ada görsellerini zemine eşlemek için.
const _k = new THREE.Object3D(); _k.position.copy(KAMERA_YON); _k.lookAt(0, 0, 0);
export const KAMERA_DONUS = _k.quaternion.clone();
export const KAMERA_SAG = new THREE.Vector3(1, 0, 0).applyQuaternion(KAMERA_DONUS), KAMERA_YUKARI = new THREE.Vector3(0, 1, 0).applyQuaternion(KAMERA_DONUS);
// r128 legacy ışık → r187 fiziksel ışık çevrimi
export const ESKI_ISIK = Math.PI;

export function sahneKur(kap, { genislik, yukseklik, pikselOrani = 2, golgeBoyu = null }) {
  let gAyar = grafikAyarAl();
  const ozelGolge = typeof golgeBoyu === 'number' && golgeBoyu > 0;
  let aktifGolgeBoyu = ozelGolge ? golgeBoyu : gAyar.golgeBoyu;

  const R = new THREE.WebGLRenderer({ antialias: false, stencil: false, depth: true, powerPreference: 'high-performance' });
  // Netlik: ekranın gerçek piksel yoğunluğunda çizilir (Retina / 4K'da ölçekleme bulanıklığı yok)
  const dpr = Math.min(devicePixelRatio || 1, pikselOrani);
  // V4: 3D sahne piksel bütçesi (ör. 2K) — tuval ekranın tam çözünürlüğünde kalır, yalnız 3D hedefi küçülür.
  // pikselButce tanımsızsa (V2/V3) sahne dpr ile birebir eskisi gibi çizilir.
  const sahneDprHesapla = (cfg) => {
    const w = Math.max(1, genislik()), h = Math.max(1, yukseklik());
    if (cfg.cozYukseklik) return Math.min(dpr, cfg.cozYukseklik / h); // Ayarlar → Çözünürlük (720p/1080p/1440p satır)
    return cfg.pikselButce ? Math.min(dpr, Math.sqrt(cfg.pikselButce / (w * h))) : dpr;
  };
  let sahneDpr = sahneDprHesapla(gAyar);
  let kompozitor = null, renkGecis = null;
  let aktifMsaa = 2;
  // V4.3: 2 geçişli kompozitörde writeBuffer hiç kullanılmaz (renkGecis doğrudan ekrana yazar); 1x1 yaparak ~95-160 MB VRAM tasarrufu!
  function ikinciTamponHazirla() {
    if (!kompozitor || !renkGecis) return;
    const wb = kompozitor.writeBuffer;
    if (!wb || wb === kompozitor.readBuffer) return;
    if (!gAyar.tekMsaaTampon) {
      renkGecis.needsSwap = true;
      if (wb.samples !== aktifMsaa) { wb.dispose(); wb.samples = aktifMsaa; }
    }
  }
  function ikinciTamponOptimizeEt() {
    if (!kompozitor || !renkGecis) return;
    const wb = kompozitor.writeBuffer;
    if (!wb || wb === kompozitor.readBuffer) return;
    if (gAyar.tekMsaaTampon) {
      renkGecis.needsSwap = false;
      wb.dispose();
      wb.samples = 0;
      wb.setSize(1, 1);
    }
  }
  // Kompozitör hedefini boyutlar. V4 (pikselButce) tam sayı piksel kullanır; V2/V3 eskisi gibi dpr ile.
  function kompozitorBoyutla(w, h) {
    ikinciTamponHazirla();
    if (gAyar.pikselButce || gAyar.cozYukseklik) {
      const kw = Math.max(1, Math.round(w * sahneDpr)), kh = Math.max(1, Math.round(h * sahneDpr));
      kompozitor.setPixelRatio(1); kompozitor.setSize(kw, kh);
      renkGecis.uniforms.uTexel.value.set(1 / kw, 1 / kh);
    } else {
      kompozitor.setPixelRatio(sahneDpr); kompozitor.setSize(w, h);
      renkGecis.uniforms.uTexel.value.set(1 / (w * sahneDpr), 1 / (h * sahneDpr));
    }
    ikinciTamponOptimizeEt();
  }
  R.setPixelRatio(dpr); R.setSize(genislik(), yukseklik());
  R.outputColorSpace = THREE.LinearSRGBColorSpace;
  R.toneMapping = THREE.NoToneMapping;
  // Gerçek 3D gemi & yelken gölgeleri (PCFShadowMap)
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  R.shadowMap.autoUpdate = false;
  R.shadowMap.needsUpdate = true;
  kap.appendChild(R.domElement);
  const cv = R.domElement; cv.tabIndex = 0; cv.style.outline = 'none'; cv.style.display = 'block';

  const S = new THREE.Scene(); S.background = SIS;
  const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
  let gorus = 380; // ekranın dikeyde gösterdiği dünya yüksekliği (380m varsayılan başlangıç)
  const boyutla = () => { const a = genislik() / yukseklik(); C.top = gorus / 2; C.bottom = -gorus / 2; C.left = -gorus * a / 2; C.right = gorus * a / 2; C.updateProjectionMatrix(); };
  boyutla();
  const hemi = new THREE.HemisphereLight(0xf2f9ff, 0x245566, .95 * ESKI_ISIK);
  S.add(hemi);
  const gunes = new THREE.DirectionalLight(0xfff3dc, 1.38 * ESKI_ISIK);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(aktifGolgeBoyu, aktifGolgeBoyu);
  let golgeYari = gAyar.golgeZoomUyarla ? Math.max(115, Math.min(280, gorus * 0.72)) : gAyar.golgeYariAlan;
  Object.assign(gunes.shadow.camera, { left: -golgeYari, right: golgeYari, top: golgeYari, bottom: -golgeYari, near: 1, far: 340 });
  gunes.shadow.bias = -.00035; gunes.shadow.normalBias = .028;
  S.add(gunes, gunes.target);

  // Paylaşımlı Zero-GC Anlık Namlu Işığı (1 adet PointLight — top ateşlendiğinde yelken altını & suyu kısa süre sıcak turuncu parlatır)
  // Eski legacy düşüşü (56 m, 1.65) gemi yakınında (~8 m) aynı parlaklığı verecek şekilde çevrildi.
  const NAMLU_K = ESKI_ISIK * 24;
  const namluIsik = new THREE.PointLight(0xff9e38, 0, 56, 1.65);
  namluIsik.position.set(0, -100, 0);
  S.add(namluIsik);
  let namluIsikT = 0, namluIsikMax = .15, namluIsikGuc = 0;
  let namluTaban = 0xff9e38; // renk verilmezse ışık bu renkte yanar
  function namluIsigiYak(x, y, z, guc = 2.4, sure = .15, renk = null) {
    // Daha güçlü veya güncel patlama ışığı anında devralır (0 GC, 1 ışık)
    if (guc >= namluIsikGuc * (namluIsikT / Math.max(.01, namluIsikMax)) * .7) {
      namluIsik.position.set(x, y, z);
      namluIsik.color.setHex(renk ?? namluTaban);
      namluIsikGuc = Math.min(4.2, guc);
      namluIsikMax = sure;
      namluIsikT = sure;
      namluIsik.intensity = namluIsikGuc * NAMLU_K;
    }
  }

  // Kenar yumuşatma: V2'de 2x / V3'te 4x donanımsal MSAA (8 bit hedef, titremesiz) + tek geçiş CAS keskinleştirme
  const maxOrnek = R.capabilities?.maxSamples || 4;
  // ÖNEMLİ: EffectComposer.setPixelRatio(dpr) hedefi dpr ile çarpar — hedefYap CSS boyutunu vermeli (w*dpr verilirse 4x taşma/zoom olur!)
  const hedefYap = (ornek) => new THREE.WebGLRenderTarget(Math.max(1, genislik()), Math.max(1, yukseklik()), {
    samples: Math.min(ornek || 2, maxOrnek), type: THREE.UnsignedByteType, format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter
  });
  aktifMsaa = Math.min(gAyar.msaaOrnek || 2, maxOrnek);
  kompozitor = new EffectComposer(R, hedefYap(aktifMsaa));
  kompozitor.setPixelRatio(sahneDpr);
  kompozitor.setSize(genislik(), yukseklik());
  kompozitor.addPass(new RenderPass(S, C));
  renkGecis = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTexel: { value: new THREE.Vector2(1 / (genislik() * sahneDpr), 1 / (yukseklik() * sahneDpr)) },
      uKeskinBuyut: { value: (gAyar.keskinBuyutme && sahneDpr < dpr - 0.01) ? 1.0 : 0.0 },
      uBuyutGuc: { value: gAyar.buyutKeskinlik || 0.5 },
      uGercekCas: { value: gAyar.gercekCas ? 1.0 : 0.0 },
      uCasGuc: { value: gAyar.casGuc || 0.145 },
      uTutulma: { value: 0 },
      uFlas: { value: 0 },
      uOran: { value: genislik() / Math.max(1, yukseklik()) }
    },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uTexel;uniform float uKeskinBuyut;uniform float uBuyutGuc;uniform float uGercekCas;uniform float uCasGuc;uniform float uTutulma;uniform float uFlas;uniform float uOran;varying vec2 vUv;
      // V4: 5 okumalı Catmull-Rom bikübik büyütme (2K sahne → Retina ekran, bulanıklaşmadan)
      vec3 bikubik(vec2 uv){
        vec2 sp=uv/uTexel; vec2 t1=floor(sp-.5)+.5; vec2 f=sp-t1;
        vec2 w0=f*(-.5+f*(1.-.5*f)); vec2 w1=1.+f*f*(-2.5+1.5*f); vec2 w2=f*(.5+f*(2.-1.5*f)); vec2 w3=f*f*(-.5+.5*f);
        vec2 w12=w1+w2; vec2 t0=(t1-1.)*uTexel; vec2 t3=(t1+2.)*uTexel; vec2 t12=(t1+w2/w12)*uTexel;
        float a=w12.x*w0.y, b=w0.x*w12.y, cc=w12.x*w12.y, d=w3.x*w12.y, e=w12.x*w3.y;
        vec3 r=texture2D(tDiffuse,vec2(t12.x,t0.y)).rgb*a+texture2D(tDiffuse,vec2(t0.x,t12.y)).rgb*b+texture2D(tDiffuse,t12).rgb*cc
          +texture2D(tDiffuse,vec2(t3.x,t12.y)).rgb*d+texture2D(tDiffuse,vec2(t12.x,t3.y)).rgb*e;
        return r/(a+b+cc+d+e);
      }
      void main(){
        vec3 c=uKeskinBuyut>.5?max(bikubik(vUv),0.):texture2D(tDiffuse,vUv).rgb;
        vec3 n=texture2D(tDiffuse,vUv+vec2(0.,uTexel.y)).rgb;
        vec3 s=texture2D(tDiffuse,vUv-vec2(0.,uTexel.y)).rgb;
        vec3 e=texture2D(tDiffuse,vUv+vec2(uTexel.x,0.)).rgb;
        vec3 w=texture2D(tDiffuse,vUv-vec2(uTexel.x,0.)).rgb;
        vec3 x;
        if(uGercekCas>.5){
          // V3: Gerçek Contrast-Adaptive Sharpening (AMD CAS) — aynı 5 okuma, halat/yelken kenarlarında 0 halo!
          vec3 mn=min(c,min(min(n,s),min(e,w)));
          vec3 mx=max(c,max(max(n,s),max(e,w)));
          vec3 amp=sqrt(clamp(min(mn,1.-mx)/max(mx,vec3(1e-4)),0.,1.));
          vec3 wCas=amp*-uCasGuc;
          x=(c+(n+s+e+w)*wCas)/(1.+4.*wCas);
        }else{
          // V2 (Kayıtlı): klasik keskinleştirme
          vec3 ort=(n+s+e+w)*.25;
          x=c+(c-ort)*(uKeskinBuyut>.5?uBuyutGuc:.22);
        }
        // Güneş Tutulması: sahne bakır-kızıl karanlığa gömülür, ateş ve fenerler karanlıkta parlamaya devam eder
        if(uTutulma>.001){
          float L=dot(x,vec3(.299,.587,.114));
          vec3 k=mix(vec3(L),x,.5)*vec3(.58,.40,.38);
          float parlak=smoothstep(.5,.92,L);
          k=mix(k,x*vec3(1.18,.82,.55),parlak*.8);
          float ates=smoothstep(.18,.55,x.r-x.b)*smoothstep(.22,.6,x.r);
          k=mix(k,x*vec3(1.12,.92,.8),ates*.85); // doygun ateş (alev, kor, fener) karanlıkta solmaz, canlı kalır
          float r=length((vUv-.5)*vec2(uOran,1.))/max(.5,.5*uOran);
          float kenar=smoothstep(.35,1.1,r);
          k=k*(1.-kenar*.62)+vec3(.16,.035,.012)*kenar*(1.-kenar*.5);
          x=mix(x,k,uTutulma);
        }
        if(uFlas>.001){
          // Şimşek: sahneyi soğuk mavi-beyaz ışıkla aydınlatır ama şekilleri silmez
          x=x*(1.+uFlas*1.05)+vec3(.12,.16,.26)*uFlas*.55;
        }
        // Doğal sinematik sıcaklık & yumuşak kenar vinyeti
        x*=vec3(1.015,1.,.985);
        x*=mix(.82,1.,smoothstep(.98,.38,length(vUv-.5)));
        gl_FragColor=vec4(clamp(x,0.,1.),1.);
      }`
  });
  kompozitor.addPass(renkGecis);
  kompozitorBoyutla(genislik(), yukseklik());

  const kamSinematik = kameraSinematikKur(gorus);
  let sars = 0, sarsSure = .35, sarsGuc = 0, sarsFaz = 0; // sinematik darbe sarsıntısı (trauma shake)
  const sarsit = (guc = 1.1, sure = .35) => {
    sarsGuc = Math.max(sarsGuc, guc);
    sars = Math.max(sars, sure);
    sarsSure = Math.max(sarsSure, sure, .12);
  };
  let golgeTexel = (golgeYari * 2) / Math.max(256, aktifGolgeBoyu);
  let golgeKare = 0, sonDt = 1 / 60;

  function golgeFrustumUygula(yeniYari) {
    if (Math.abs(yeniYari - golgeYari) < 4) return;
    golgeYari = yeniYari;
    gunes.shadow.camera.left = -golgeYari;
    gunes.shadow.camera.right = golgeYari;
    gunes.shadow.camera.top = golgeYari;
    gunes.shadow.camera.bottom = -golgeYari;
    gunes.shadow.camera.updateProjectionMatrix();
    golgeTexel = (golgeYari * 2) / Math.max(256, aktifGolgeBoyu);
    R.shadowMap.needsUpdate = true;
  }

  // Çözünürlük değişimi: yalnız 3D sahne hedefinin boyutu (ve büyütme keskinliği) güncellenir
  cozunurlukDinle((_profil, cfg) => {
    gAyar = cfg;
    sahneDpr = sahneDprHesapla(cfg);
    renkGecis.uniforms.uKeskinBuyut.value = (cfg.keskinBuyutme && sahneDpr < dpr - 0.01) ? 1.0 : 0.0;
    kompozitorBoyutla(genislik(), yukseklik());
  });
  // V4.2 ↔ V4.3 canlı profil değişimi (sayfa yenilemeden anlık kıyas!)
  grafikProfilDinle((_profil, cfg) => {
    const eskiButce = gAyar.pikselButce;
    const eskiTekTampon = !!gAyar.tekMsaaTampon;
    gAyar = cfg;
    const yeniSahneDpr = sahneDprHesapla(cfg);
    const dprDegisti = Math.abs(yeniSahneDpr - sahneDpr) > 0.001;
    sahneDpr = yeniSahneDpr;
    renkGecis.uniforms.uKeskinBuyut.value = (cfg.keskinBuyutme && sahneDpr < dpr - 0.01) ? 1.0 : 0.0;
    renkGecis.uniforms.uBuyutGuc.value = cfg.buyutKeskinlik || 0.5;
    renkGecis.uniforms.uGercekCas.value = cfg.gercekCas ? 1.0 : 0.0;
    renkGecis.uniforms.uCasGuc.value = cfg.casGuc || 0.145;
    const yeniMsaa = Math.min(cfg.msaaOrnek || 2, maxOrnek);
    if (yeniMsaa !== aktifMsaa) {
      aktifMsaa = yeniMsaa;
      const w0 = genislik(), h0 = yukseklik();
      const eski1 = kompozitor.renderTarget1, eski2 = kompozitor.renderTarget2;
      kompozitor.reset(hedefYap(aktifMsaa));
      kompozitorBoyutla(w0, h0);
      eski1?.dispose();
      eski2?.dispose();
    } else if (dprDegisti || !!cfg.pikselButce !== !!eskiButce || !!cfg.tekMsaaTampon !== eskiTekTampon) {
      kompozitorBoyutla(genislik(), yukseklik());
    }
    const yeniBoy = ozelGolge ? golgeBoyu : cfg.golgeBoyu;
    if (yeniBoy !== aktifGolgeBoyu) {
      aktifGolgeBoyu = yeniBoy;
      gunes.shadow.mapSize.set(aktifGolgeBoyu, aktifGolgeBoyu);
      if (gunes.shadow.map) { gunes.shadow.map.dispose(); gunes.shadow.map = null; }
      golgeTexel = (golgeYari * 2) / Math.max(256, aktifGolgeBoyu);
    }
    const hedefYari = cfg.golgeZoomUyarla ? Math.max(115, Math.min(280, gorus * 0.72)) : cfg.golgeYariAlan;
    golgeYari = -1; // zorla güncelle
    golgeFrustumUygula(hedefYari);
    R.shadowMap.needsUpdate = true;
  });

  const _Y_EKSEN = new THREE.Vector3(0, 1, 0);
  const _kamYonTmp = new THREE.Vector3();
  const _kamSagTmp = new THREE.Vector3();
  const _kamYukTmp = new THREE.Vector3();

  // Yaylı Kadife Kamera + +%5 Hız Nefesi (5 sn hareketsizlikte geri zoom) — mantık kameraSinematik.js içinde izole!
  function kameraTakip(x, z, hedefGorus, dt, sagKayma = 0, yukariKayma = 0, vx = 0, vz = 0, azimut = 0) {
    const step = Math.min(.05, dt || 1 / 60);
    sonDt = step;
    const don = azimut !== 0;
    const yon = don ? _kamYonTmp.copy(KAMERA_YON).applyAxisAngle(_Y_EKSEN, azimut) : KAMERA_YON;
    const sag = don ? _kamSagTmp.copy(KAMERA_SAG).applyAxisAngle(_Y_EKSEN, azimut) : KAMERA_SAG;
    const yuk = don ? _kamYukTmp.copy(KAMERA_YUKARI).applyAxisAngle(_Y_EKSEN, azimut) : KAMERA_YUKARI;
    const { bak, gorus: yeniGorus } = kamSinematik.guncelle(x, z, hedefGorus, dt, sagKayma, yukariKayma, vx, vz, sag, yuk);
    if (Math.abs(yeniGorus - gorus) > .02) {
      gorus = yeniGorus;
      boyutla();
      if (gAyar.golgeZoomUyarla) {
        golgeFrustumUygula(Math.max(115, Math.min(280, gorus * 0.72)));
      }
    }

    C.position.copy(bak).addScaledVector(yon, 600); C.lookAt(bak);
    if (sars > 0) {
      sars = Math.max(0, sars - step);
      sarsFaz += step;
      const k = sars / Math.max(.12, sarsSure);
      const darbe = k * k; // karesel yumuşak sönüm — dijital titreme yok!
      const g = sarsGuc * (gorus / 145) * darbe;
      const ox = (Math.sin(sarsFaz * 42) * .68 + Math.cos(sarsFaz * 67 + 1.3) * .32) * 1.45 * g;
      const oy = (Math.cos(sarsFaz * 37 + .7) * .65 + Math.sin(sarsFaz * 59) * .35) * 1.15 * g;
      C.position.addScaledVector(sag, ox);
      C.position.addScaledVector(yuk, oy);
      if (sars <= 0) { sarsGuc = 0; sarsSure = .35; }
    }
    // Anlık namlu ışığı sönümlemesi
    if (namluIsikT > 0) {
      namluIsikT = Math.max(0, namluIsikT - step);
      const lk = namluIsikT / Math.max(.01, namluIsikMax);
      namluIsik.intensity = namluIsikGuc * NAMLU_K * lk * lk;
      if (namluIsikT <= 0) { namluIsik.intensity = 0; namluIsikGuc = 0; }
    }
    // Texel-snapped güneş gölge kamerası: gemi hareket ederken gölge kenarlarında sıfır titreme/shimmer!
    const gx = Math.round(bak.x / golgeTexel) * golgeTexel;
    const gz = Math.round(bak.z / golgeTexel) * golgeTexel;
    gunes.position.set(gx + GUNES.x * 100, GUNES.y * 100, gz + GUNES.z * 100);
    gunes.target.position.set(gx, 0, gz);
  }
  let sonBoyut = '';
  // three.js ara kopyayı samples > 0 ise yapar. samples yalnız gölge geçişinden SONRA sıfırlanmalı: gölge geçişi
  // hedefi samples'a bakarak yeniden bağlar, daha önce sıfırlanırsa o karede kenar yumuşatma kaybolur.
  let araKopyasiz = null;
  const golgeCiz = R.shadowMap.render;
  R.shadowMap.render = function (...a) {
    golgeCiz.apply(this, a);
    if (araKopyasiz) araKopyasiz.samples = 0;
  };
  // Pencere sıfır boyuttayken (arka plan sekmesi) çizme; boyut değişmişse önce uyarla.
  function ciz(limanSakin = false) {
    const w = genislik(), h = yukseklik(); if (!w || !h) return;
    const b = w + 'x' + h;
    if (b !== sonBoyut) {
      sonBoyut = b;
      R.setPixelRatio(dpr); R.setSize(w, h); boyutla();
      renkGecis.uniforms.uOran.value = w / Math.max(1, h);
      sahneDpr = sahneDprHesapla(gAyar);
      renkGecis.uniforms.uKeskinBuyut.value = (gAyar.keskinBuyutme && sahneDpr < dpr - 0.01) ? 1.0 : 0.0;
      kompozitorBoyutla(w, h);
    }
    // V3: 75+ FPS'te (veya 60 FPS güvenli liman modunda) gölge haritası 2 karede 1 güncellenir → %50 daha az gölge geçişi, texel-snapped sıfır titreme!
    const ciftKare = gAyar.golgeCiftKare && sonDt < (limanSakin ? 0.021 : 0.0135);
    if (!ciftKare || (golgeKare++ & 1) === 0) {
      R.shadowMap.needsUpdate = true;
    }
    // Normal seyirde son işlem filtresi atlanır (Amaterasu V2 · ısı): sahne kenar yumuşatmalı hedefe çizilir ve
    // ekrana shader'sız tek kopyayla aktarılır. Tutulma, şimşek ve düşük çözünürlükte büyütme varsa filtre aynen çalışır.
    const u = renkGecis.uniforms;
    if (u.uTutulma.value <= .001 && u.uFlas.value <= .001 && u.uKeskinBuyut.value < .5) {
      const rt = kompozitor.readBuffer;
      // Tek kopya (ısı): boyutlar birebirse yumuşatılmış hedef ara dokuya uğramadan doğrudan ekrana aktarılır.
      const gl = R.getContext(), ornek = rt.samples;
      const tekKopya = ornek > 0 && rt.width === gl.drawingBufferWidth && rt.height === gl.drawingBufferHeight;
      R.setRenderTarget(rt);
      araKopyasiz = tekKopya ? rt : null;
      try { R.render(S, C); } finally { araKopyasiz = null; rt.samples = ornek; }
      R.setRenderTarget(null);
      const hedef = R.properties.get(rt), fb = tekKopya ? hedef.__webglMultisampledFramebuffer : hedef.__webglFramebuffer;
      if (fb) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
        gl.blitFramebuffer(0, 0, rt.width, rt.height, 0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
        return;
      }
    }
    kompozitor.render();
  }
  // Güneş Tutulması atmosferi: k=0 normal gün, k=1 tam tutulma; flas=anlık şimşek beyazlığı (0 ek draw call)
  const _gunesR0 = new THREE.Color(0xfff3dc), _gunesR1 = new THREE.Color(0xff5a2a);
  const _hemiU0 = new THREE.Color(0xf2f9ff), _hemiU1 = new THREE.Color(0x6a5a8a);
  const _hemiA0 = new THREE.Color(0x245566), _hemiA1 = new THREE.Color(0x2a0c08);
  const _arka1 = new THREE.Color(0x1c0e12), _arka = new THREE.Color();
  const _ruhArka = new THREE.Color(0x040413);
  let _sonTut = -1, _sonFlas = -1, _ruhModu = false;
  let _hava = null, _gunesG = 1.38, _hemiG = .95;
  function ruhAtmosferAyarla(aktif) {
    const a = !!aktif;
    if (_ruhModu === a) return;
    _ruhModu = a;
    if (a) {
      gunes.intensity = 0.76 * ESKI_ISIK;
      gunes.color.setHex(0x7aa0e8);
      hemi.intensity = 0.72 * ESKI_ISIK;
      hemi.color.setHex(0x2c4b86);
      hemi.groundColor.setHex(0x050918);
      namluIsik.color.setHex(namluTaban = 0xb46bff);
      S.background = _ruhArka;
    } else {
      _sonTut = -1;
      namluIsik.color.setHex(namluTaban = 0xff9e38);
      gunes.intensity = _gunesG * ESKI_ISIK;
      gunes.color.copy(_gunesR0);
      hemi.intensity = _hemiG * ESKI_ISIK;
      hemi.color.copy(_hemiU0);
      hemi.groundColor.copy(_hemiA0);
      S.background = SIS;
    }
  }
  // Haritaya özel gün ışığı (Baharat · Altın Saat). null: normal gün; yalnız taban değerler değişir
  function havaIsigiAyarla(h = null) {
    if (_hava === h) return;
    _hava = h;
    _gunesR0.setHex(h ? h.gunes : 0xfff3dc);
    _hemiU0.setHex(h ? h.gok : 0xf2f9ff);
    _hemiA0.setHex(h ? h.zemin : 0x245566);
    _gunesG = h ? h.gunesGuc : 1.38;
    _hemiG = h ? h.gokGuc : .95;
    _sonTut = -1;
    if (_ruhModu) return;
    gunes.intensity = _gunesG * ESKI_ISIK;
    gunes.color.copy(_gunesR0);
    hemi.intensity = _hemiG * ESKI_ISIK;
    hemi.color.copy(_hemiU0);
    hemi.groundColor.copy(_hemiA0);
  }
  function tutulmaAtmosfer(k = 0, flas = 0) {
    if (_ruhModu || _hava) return;
    k = Math.max(0, Math.min(1, k)); flas = Math.max(0, Math.min(1.4, flas));
    if (Math.abs(k - _sonTut) < 1e-4 && Math.abs(flas - _sonFlas) < 1e-4) return;
    _sonTut = k; _sonFlas = flas;
    renkGecis.uniforms.uTutulma.value = k;
    renkGecis.uniforms.uFlas.value = flas;
    const e = k * k * (3 - 2 * k);
    gunes.intensity = (1.38 - 1.02 * e) * ESKI_ISIK + flas * .9 * ESKI_ISIK;
    gunes.color.copy(_gunesR0).lerp(_gunesR1, e);
    hemi.intensity = (.95 - .5 * e) * ESKI_ISIK + flas * .7 * ESKI_ISIK;
    hemi.color.copy(_hemiU0).lerp(_hemiU1, e);
    hemi.groundColor.copy(_hemiA0).lerp(_hemiA1, e);
    S.background = k > 0.001 ? _arka.copy(SIS).lerp(_arka1, e) : SIS;
  }
  return { R, S, C, cv, kameraTakip, ciz, sarsit, namluIsigiYak, tutulmaAtmosfer, ruhAtmosferAyarla, havaIsigiAyarla, gunes, hemi };
}
