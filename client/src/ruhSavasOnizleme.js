// Ruh Ağacı Koyu — A & B Odaklı 2×2 Canlı Karşılaştırma & Tam Ekran Sinema Önizlemesi
// İlk import ZORUNLU: r128 doğrusal renk düzeni (99-kod-uyarilari.md)
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI, ESKI_ISIK } from './render/sahne.js';
import {
  gemiYap, gemiPoz, dusmanGemisi, yelkenFloatUygula, yelkenGuncelle,
  yelkenGorselleriHazir, govdeBoyaUygula, glbBoyaUygula, glbGovdeHazirDinle
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { biyoDenizKur, biyoDumenSuyuKur } from './render/biyoDeniz.js';
import {
  SAF_RUH_STILLERI,
  npcSuKesmeVeStilBagla,
  ruhGemiKonturKur,
  ruhSavasVeCikisKur
} from './render/ruhGemiVeEfekt.js';
import { sesKur } from './ses.js';

const canvas = document.getElementById('ortak-webgl');
const izgaraEl = document.getElementById('kart-izgara');
const ustDurumEl = document.getElementById('ust-durum');

// Tek Paylaşımlı Yüksek Keskinlikli WebGLRenderer + y >= 0 Su Kesme Düzlemi Aktif!
const R = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance'
});
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
R.localClippingEnabled = true; // KRİTİK: y < 0 su altı kısımlarını donanımsal olarak jilet gibi keser!
R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
R.setSize(window.innerWidth, window.innerHeight, false);
R.autoClear = false;

const ses = sesKur();
let sesEtkin = false;
const sesProxy = {
  top: () => { if (sesEtkin) ses.top?.(0.55); },
  sicrama: () => { if (sesEtkin) ses.sicrama?.(0.65); },
  kritik: () => { if (sesEtkin) ses.kritik?.(0.75); },
  batma: () => { if (sesEtkin) ses.batma?.(0.75); },
  hazine: () => { if (sesEtkin) ses.hazine?.(); }
};

const texLoader = new THREE.TextureLoader();
let arkaAdaTex = null;
texLoader.load('/ruh-agaci-koyu/ada4_ikiz_salkim_koru.webp', (t) => {
  t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  arkaAdaTex = t;
  for (const h of hucreler) h.arkaAdaKur(t);
});

// A ve B üzerinden geliştirilen 4 odak seçenek
const STIL_SIRASI = [
  SAF_RUH_STILLERI.a1_obsidyen_ametist,
  SAF_RUH_STILLERI.b1_ucan_hollandali,
  SAF_RUH_STILLERI.a2_obsidyen_kraliyet,
  SAF_RUH_STILLERI.ab_hibrit_hayalet_mor
];

const elitSablon = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaProtoGemi = gemiYap({ ...elitSablon.armaDna, prototip: true });

let bazKameraYukseklik = 82;
let tamEkranId = null;

const _projV = new THREE.Vector3();
const hucreler = [];

function sahneHucresiOlustur(stilCfg, indeks) {
  const kart = document.createElement('div');
  kart.className = 'kart' + (indeks === 0 || indeks === 1 ? ' onerilen' : '') + (indeks === 0 ? ' secili' : '');
  kart.dataset.id = stilCfg.id;
  kart.innerHTML = `
    <div class="kart-ust">
      <div class="kart-sol">
        <span class="kod-rozet">${stilCfg.kod}</span>
        <span class="kart-ad">${stilCfg.ad}</span>
      </div>
      <div class="kart-butonlar">
        <button type="button" class="mini-btn" data-aks="cikis" title="Yuvarlak abis deliğinden sıfırdan çıkıp ZANK diye oturur">🌊 Çıkış</button>
        <button type="button" class="mini-btn" data-aks="dalis" title="Önündeki deliğe dalıp küçülerek tamamen kaybolur">🌀 Dal &amp; Kaybol</button>
        <button type="button" class="mini-btn" data-aks="salvo" title="Ruh Salvosu ateşle">💥 Salvo</button>
        <button type="button" class="mini-btn" data-aks="batis" title="Ruh sporlarına çözünerek batış">💎 Batış</button>
        <button type="button" class="mini-btn buyut" data-aks="buyut">⛶ Tam Ekran</button>
      </div>
    </div>
    <div class="sahne-pencere">
      <div class="sahne-katman">
        <div class="gemi-etiket ruh" style="display:none">Saf Ruh Sancak Gemisi</div>
        <div class="gemi-etiket oyuncu">Kaptan (Oyuncu)</div>
      </div>
      <div class="sahne-durum">Deniz 4: Koyu Çivit &amp; İmparator Moru · 0 Yakamoz</div>
    </div>
    <div class="kart-alt">${stilCfg.ozet}</div>
  `;
  izgaraEl.appendChild(kart);

  const pencereEl = kart.querySelector('.sahne-pencere');
  const katmanEl = kart.querySelector('.sahne-katman');
  const durumEl = kart.querySelector('.sahne-durum');
  const ruhEtiketEl = kart.querySelector('.gemi-etiket.ruh');
  const oyuncuEtiketEl = kart.querySelector('.gemi-etiket.oyuncu');

  const S = new THREE.Scene();
  S.background = new THREE.Color(0x040413);

  const K = new THREE.OrthographicCamera(-60, 60, 40, -40, 1, 1400);

  const hemi = new THREE.HemisphereLight(0x5256b8, 0x060518, 0.68 * ESKI_ISIK);
  S.add(hemi);

  const anaIsik = new THREE.DirectionalLight(0x9ec0ff, 0.96 * ESKI_ISIK);
  anaIsik.position.set(85, 135, 75);
  S.add(anaIsik);

  const kenarRimIsik = new THREE.DirectionalLight(stilCfg.anaRenk, 1.15 * ESKI_ISIK);
  kenarRimIsik.position.set(-110, 78, -95);
  S.add(kenarRimIsik);

  const deniz = biyoDenizKur(S);
  deniz.stilUygula('civit_abis');
  deniz.konturRenkAyarla(stilCfg.ikinciRenk, stilCfg.anaRenk);
  const dumenSuyu = biyoDumenSuyuKur(S, 180);

  function arkaAdaKur(tex) {
    const en = 92, boy = en * (tex.image.height / tex.image.width);
    const adaMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(en, boy),
      new THREE.ShaderMaterial({
        uniforms: { uTex: { value: tex } },
        transparent: true, depthWrite: false,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform sampler2D uTex; varying vec2 vUv;
          void main(){
            vec4 c = texture2D(uTex, vUv);
            if (c.a < 0.02) discard;
            float mor = smoothstep(0.08, 0.34, (c.b - c.g) * 0.95 + (c.r - c.g) * 0.72);
            vec3 kaya = c.rgb * 0.52;
            vec3 par = vec3(pow(c.r, 1.25)*0.85, pow(c.g, 1.8)*0.34, pow(c.b, 1.02)*1.25) * 1.42;
            vec3 col = mix(kaya, par, mor);
            float suErit = smoothstep(0.02, 0.10, c.b - c.r) * (1.0 - mor);
            col = mix(col, vec3(0.02, 0.025, 0.08), suErit * 0.9);
            gl_FragColor = vec4(col, smoothstep(0.02, 0.65, c.a) * 0.95);
          }`
      })
    );
    adaMesh.quaternion.copy(KAMERA_DONUS);
    adaMesh.position.set(-48, 0, -26).addScaledVector(KAMERA_YON, -35);
    adaMesh.renderOrder = -1;
    S.add(adaMesh);
  }
  if (arkaAdaTex) arkaAdaKur(arkaAdaTex);

  const SPOR_N = 56;
  const spPos = new Float32Array(SPOR_N * 3);
  for (let i = 0; i < SPOR_N; i++) {
    spPos[i * 3] = (Math.random() - 0.5) * 130;
    spPos[i * 3 + 1] = 1.5 + Math.random() * 22;
    spPos[i * 3 + 2] = (Math.random() - 0.5) * 110;
  }
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const spU = { uZaman: { value: 0 }, uRenk: { value: new THREE.Color(stilCfg.anaRenk) } };
  const spPoints = new THREE.Points(spGeo, new THREE.ShaderMaterial({
    uniforms: spU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uZaman;
      varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uZaman * 0.45 + position.z * 0.12) * 3.2;
        p.y += sin(uZaman * 0.75 + position.x * 0.15) * 1.4;
        vA = 0.45 + 0.55 * sin(uZaman * 1.8 + position.x);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = 3.6 * 220.0 / max(1.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uRenk; varying float vA;
      void main(){
        float r = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, r) * vA;
        gl_FragColor = vec4(uRenk * a * 1.3, 1.0);
      }`
  }));
  spPoints.renderOrder = 18;
  S.add(spPoints);

  // OYUNCU GEMİSİ (Sol-Alt Borda Hattı)
  const oyuncuGemi = gemiYap({ ...elitSablon.armaDna, prototip: true });
  const oyuncuOlcek = 1.12;
  oyuncuGemi.grup.scale.setScalar(oyuncuOlcek);
  S.add(oyuncuGemi.grup);

  const oyuncuBoya = { id: 'elit_ozel', bitis: 'zirhli', govde: '#101624', guverte: '#1b2234', serit: '#38a8ff', susleme: '#9ecbff', direk: '#0d121d' };
  const oyuncuBoyayiYenile = () => {
    if (oyuncuGemi.govde) glbBoyaUygula(oyuncuGemi.govde, oyuncuBoya);
  };
  govdeBoyaUygula(oyuncuBoya);
  oyuncuBoyayiYenile();

  const oyuncuKontur = ruhGemiKonturKur(S, stilCfg, { oyuncuModu: true });
  const oyuncu = {
    mesh: oyuncuGemi.grup,
    durum: { x: -16, z: 13, h: -0.62, spd: 3.2, v: 3.2, hp: 600, dead: 0, gemiOlcek: oyuncuOlcek, ph: indeks * 1.3 }
  };

  // SAF RUH NPC SANCAK GEMİSİ — BAŞLANGIÇTA GİZLİ (Delikten çıkana kadar %0 görünür!)
  const npcMesh = dusmanGemisi(anaProtoGemi, {
    protoTip: 'elit',
    yelken: stilCfg.yelkenRenk,
    gorselId: 'mor_kraken',
    float: 0.03,
    glbTema: 'kara_lotus',
    bayrak: stilCfg.bayrakRenk
  });
  const npcOlcek = 1.26;
  npcMesh.scale.setScalar(npcOlcek);
  npcMesh.visible = false; // EN BAŞTA GEMİ HİÇ YOK!
  S.add(npcMesh);

  const npcBoyaVeKesmeYenile = () => {
    const govde = npcMesh.children.find(c => c.userData?.npcGovde);
    if (govde) glbBoyaUygula(govde, stilCfg.boya);
    npcSuKesmeVeStilBagla(npcMesh, stilCfg);
  };
  npcBoyaVeKesmeYenile();
  glbGovdeHazirDinle(() => {
    npcBoyaVeKesmeYenile();
    oyuncuBoyayiYenile();
  });

  const npcKontur = ruhGemiKonturKur(S, stilCfg, { oyuncuModu: false });
  npcKontur.gorunurlukAyarla(0);

  const npc = {
    mesh: npcMesh,
    evX: 13,
    evZ: -11,
    hedefH: -0.62,
    durum: { x: 13, z: -11, h: -0.62, spd: 3.6, v: 3.6, hp: 900, dead: 0, gemiOlcek: npcOlcek, ph: indeks * 2.1 + 0.7 }
  };

  const efekt = ruhSavasVeCikisKur(S, stilCfg, sesProxy);

  let ozelZoom = 1.0;
  pencereEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    ozelZoom = Math.max(0.58, Math.min(1.85, ozelZoom + e.deltaY * 0.001));
  }, { passive: false });

  function dunyaToKatman(wx, wy, wz) {
    _projV.set(wx, wy, wz).project(K);
    const w = pencereEl.clientWidth || 1;
    const h = pencereEl.clientHeight || 1;
    return {
      x: (_projV.x * 0.5 + 0.5) * w,
      y: (-_projV.y * 0.5 + 0.5) * h
    };
  }

  function ucanYaziEkle(wx, wy, wz, metin, sinif = '') {
    const p = dunyaToKatman(wx, wy, wz);
    const el = document.createElement('div');
    el.className = 'ucan-yazi' + (sinif ? ' ' + sinif : '');
    el.style.left = `${p.x}px`;
    el.style.top = `${p.y}px`;
    el.textContent = metin;
    katmanEl.appendChild(el);
    setTimeout(() => el.remove(), 1280);
  }

  const aksiyonlar = {
    cikis() {
      durumEl.textContent = '🌊 Abisin Uyanışı (6.8 sn): Mürekkep karartısı & 3D uçurum + derin kalp nabzı → ağır yükseliş → ZANK oturma!';
      efekt.ucanHollandaliCikisBaslat(npc, npcKontur);
    },
    dalis() {
      durumEl.textContent = '🌀 Karanlık Abise Veda (6.4 sn): 3D uçurum yarılır → ağır çekim süzülüş & sönen ışıklar → sessiz mühür!';
      efekt.suyaDalKaybolBaslat(npc, npcKontur);
    },
    salvo(kritik = false) {
      if (efekt.sekans.mod === 'kayip' || !npc.mesh.visible) {
        durumEl.textContent = '🌊 Gemi abiste kayıptı → Önce uçurumdan uyanıyor, yüzeye oturunca salvo ateşleyecek!';
        efekt.ucanHollandaliCikisBaslat(npc, npcKontur);
        setTimeout(() => {
          if (efekt.sekans.mod === 'yuzey' || efekt.sekans.mod === 'cikis') aksiyonlar.salvo(kritik);
        }, 4600);
        return;
      }
      durumEl.textContent = kritik
        ? '⚡ Kritik Ruh Yarığı: Sıfır sarı ateş · Kırık ametist kıymıkları & dikey ruh sütunu'
        : '💥 Ruh Salvosu: Gerçek namlulardan vakumlu mor şok + elektrik kontur dalgası';
      efekt.ruhSalvosuAtesle(npc, oyuncu, oyuncuKontur, kritik, (x, y, z, kr) => {
        ucanYaziEkle(x, y, z, kr ? '⚡ -418 KRİTİK!' : '-186', kr ? 'kritik' : '');
      }, 0);
      efekt.ruhSalvosuAtesle(oyuncu, npc, npcKontur, kritik, (x, y, z, kr) => {
        ucanYaziEkle(x, y, z, kr ? '⚡ -462 KRİTİK!' : '-204', kr ? 'kritik' : '');
      }, 0.36);
    },
    batis() {
      durumEl.textContent = '💎 Kadim Ruhun Dağılışı (7.2 sn): İçten çatlayan zırh → göğe sarmal akan ruh nehri → 3D Ruh Kristali doğuşu';
      efekt.ruhBatisBaslat(npc, npcKontur, (x, z) => {
        ucanYaziEkle(x, 4.5, z, '💎 +3 Ruh Kristali', 'kristal');
      });
    }
  };

  kart.querySelectorAll('[data-aks]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      seciliYap();
      const a = btn.dataset.aks;
      if (a === 'cikis') aksiyonlar.cikis();
      else if (a === 'dalis') aksiyonlar.dalis();
      else if (a === 'salvo') aksiyonlar.salvo(false);
      else if (a === 'batis') aksiyonlar.batis();
      else if (a === 'buyut') tamEkranDegistir(stilCfg.id, btn);
    });
  });

  pencereEl.addEventListener('click', () => {
    seciliYap();
    if (efekt.sekans.mod === 'kayip') aksiyonlar.cikis();
    else if (efekt.sekans.mod === 'yuzey') aksiyonlar.dalis();
  });

  function seciliYap() {
    document.querySelectorAll('.kart').forEach(el => el.classList.toggle('secili', el === kart));
  }

  let izSayac = 0;

  function guncelleVeCiz(dt, topZaman, tamBoyutW, tamBoyutH) {
    if (tamEkranId && tamEkranId !== stilCfg.id) return;

    const rect = pencereEl.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > tamBoyutH || rect.width < 10 || rect.height < 10) return;

    const gorYuk = bazKameraYukseklik * ozelZoom * (tamEkranId === stilCfg.id ? 0.92 : 1.0);
    const oran = rect.width / Math.max(1, rect.height);
    K.top = gorYuk / 2;
    K.bottom = -gorYuk / 2;
    K.right = (gorYuk * oran) / 2;
    K.left = -(gorYuk * oran) / 2;
    const odakX = -1.5, odakZ = 1.0;
    K.position.set(odakX, 0, odakZ).addScaledVector(KAMERA_YON, 600);
    K.lookAt(odakX, 0, odakZ);
    // Sinematik kütle & kalp nabzı kamera sarsıntısı (düşük frekanslı ağır sinema titremesi!)
    if (efekt.sekans.kameraSarsinti > 0.005) {
      const sg = efekt.sekans.kameraSarsinti * efekt.sekans.kameraSarsinti * 1.45;
      const sx = (Math.sin(topZaman * 34.0) * 0.65 + Math.cos(topZaman * 53.0) * 0.35) * sg;
      const sy = (Math.cos(topZaman * 29.0) * 0.65 + Math.sin(topZaman * 47.0) * 0.35) * sg * 0.85;
      K.position.addScaledVector(KAMERA_SAG, sx);
      K.position.addScaledVector(KAMERA_YUKARI, sy);
    }
    K.updateProjectionMatrix();

    // Uçurum yarılırken sahne ışığını hafifçe kısarak korku & gerilim atmosferini güçlendir
    const karart = 1.0 - (efekt.sekans.ortamKarartma || 0);
    hemi.intensity = 0.68 * ESKI_ISIK * karart;
    anaIsik.intensity = 0.96 * ESKI_ISIK * karart;

    if (efekt.sekans.mod === 'yuzey') {
      npc.durum.x = npc.evX + Math.cos(topZaman * 0.42 + indeks) * 2.2;
      npc.durum.z = npc.evZ + Math.sin(topZaman * 0.42 + indeks) * 1.6;
      npc.durum.h = npc.hedefH + Math.sin(topZaman * 0.55 + indeks) * 0.05;
    }
    oyuncu.durum.x = -16 + Math.sin(topZaman * 0.38 + indeks) * 1.6;
    oyuncu.durum.z = 13 + Math.cos(topZaman * 0.38 + indeks) * 1.2;

    gemiPoz(oyuncu.mesh, oyuncu.durum, topZaman, true, dt);
    yelkenGuncelle(oyuncuGemi, oyuncu.durum, topZaman, 0.68);

    // ÖNEMLİ: Perde I (t < 1.90 sn) boyunca gemi %100 GİZLİ kalır; yalnız karanlık 3D uçurum ve sis görünür!
    const gorunmeli = efekt.sekans.mod !== 'kayip' && !(efekt.sekans.mod === 'cikis' && efekt.sekans.t < 1.90);
    const dondur = !!window.__ruhDondur;
    if (gorunmeli && !dondur) {
      gemiPoz(npc.mesh, npc.durum, topZaman, false, dt);
    } else if (!gorunmeli) {
      npc.mesh.visible = false;
    }
    if (!dondur) efekt.guncelle(dt, topZaman, npc, npcKontur);

    oyuncuKontur.guncelle(dt, topZaman, oyuncu.mesh, true);
    npcKontur.guncelle(dt, topZaman + indeks * 1.7, npc.mesh, npc.mesh.visible);

    izSayac += dt;
    if (izSayac >= 0.055) {
      izSayac = 0;
      dumenSuyu.gemiIzEkle(oyuncu.durum.x, oyuncu.durum.z, oyuncu.durum.h, 5.5, oyuncuOlcek);
      if (npc.mesh.visible && efekt.sekans.ekY > -1.5 && efekt.sekans.gorunurluk > 0.6) {
        dumenSuyu.gemiIzEkle(npc.durum.x, npc.durum.z, npc.durum.h, 7.2, npcOlcek);
      }
    }
    dumenSuyu.guncelle(dt, topZaman);
    deniz.gemiYansimaYaz(0, oyuncu.durum.x, oyuncu.durum.z, oyuncuOlcek, true);
    deniz.gemiYansimaYaz(1, npc.durum.x, npc.durum.z, npcOlcek * efekt.sekans.olcekCarpan, npc.mesh.visible && efekt.sekans.gorunurluk > 0.4);
    deniz.guncelle(topZaman, K, odakX, odakZ);
    spU.uZaman.value = topZaman;

    // Gemi tamamen sudan çıkıp görünür olana kadar isim etiketini GİZLE!
    if (npc.mesh.visible && efekt.sekans.gorunurluk > 0.75 && efekt.sekans.ekY > -4.0) {
      const np = dunyaToKatman(npc.durum.x, 16.5 * npcOlcek * efekt.sekans.olcekCarpan + Math.max(0, efekt.sekans.ekY), npc.durum.z);
      ruhEtiketEl.style.display = 'block';
      ruhEtiketEl.style.left = `${np.x}px`;
      ruhEtiketEl.style.top = `${Math.max(22, np.y)}px`;
    } else {
      ruhEtiketEl.style.display = 'none';
    }
    const op = dunyaToKatman(oyuncu.durum.x, 15.2 * oyuncuOlcek, oyuncu.durum.z);
    oyuncuEtiketEl.style.left = `${op.x}px`;
    oyuncuEtiketEl.style.top = `${Math.max(22, op.y)}px`;

    const sol = Math.floor(rect.left);
    const alt = Math.floor(tamBoyutH - rect.bottom);
    const gen = Math.floor(rect.width);
    const yuk = Math.floor(rect.height);

    R.setViewport(sol, alt, gen, yuk);
    R.setScissor(sol, alt, gen, yuk);
    R.setScissorTest(true);
    R.clear(true, true, true);
    R.render(S, K);
  }

  return { id: stilCfg.id, kart, aksiyonlar, arkaAdaKur, guncelleVeCiz, efekt };
}

for (let i = 0; i < STIL_SIRASI.length; i++) {
  hucreler.push(sahneHucresiOlustur(STIL_SIRASI[i], i));
}
window.__ruhHucreler = hucreler; // Yalnız önizleme hata ayıklama

function oyuncuYelkenYukle() {
  yelkenFloatUygula({ paketId: 'kara_lotus', gorselId: 'kara_lotus', float: 0.04, tohum: 701 });
}
oyuncuYelkenYukle();
yelkenGorselleriHazir(oyuncuYelkenYukle);

function tamEkranDegistir(id, btn) {
  if (tamEkranId === id) {
    tamEkranId = null;
    document.body.classList.remove('tam-ekran-mod');
    document.querySelectorAll('.kart').forEach(k => k.classList.remove('tam-aktif'));
    document.querySelectorAll('[data-aks="buyut"]').forEach(b => { b.textContent = '⛶ Tam Ekran'; });
  } else {
    tamEkranId = id;
    document.body.classList.add('tam-ekran-mod');
    document.querySelectorAll('.kart').forEach(k => k.classList.toggle('tam-aktif', k.dataset.id === id));
    document.querySelectorAll('[data-aks="buyut"]').forEach(b => {
      b.textContent = (b === btn) ? '✕ 2×2 Izgaraya Dön' : '⛶ Tam Ekran';
    });
  }
  boyutGuncelle();
}

// Varsayılan olarak Oto-Gösteri KAPALI: Dalıp kaybolan gemi kendi kendine geri gelmez!
let otoGosteri = false;
let otoSayac = 0;
let otoAdim = 0;

function tumundeCalistir(fn) {
  for (const h of hucreler) {
    if (!tamEkranId || tamEkranId === h.id) fn(h);
  }
}

document.getElementById('btn-tum-cikis')?.addEventListener('click', () => {
  otoSayac = -5.5;
  tumundeCalistir(h => h.aksiyonlar.cikis());
});
document.getElementById('btn-tum-dalis')?.addEventListener('click', () => {
  otoSayac = -5.5;
  tumundeCalistir(h => h.aksiyonlar.dalis());
});
document.getElementById('btn-tum-salvo')?.addEventListener('click', () => {
  otoSayac = -4.0;
  tumundeCalistir(h => h.aksiyonlar.salvo(false));
});
document.getElementById('btn-tum-kritik')?.addEventListener('click', () => {
  otoSayac = -4.0;
  tumundeCalistir(h => h.aksiyonlar.salvo(true));
});
document.getElementById('btn-tum-batis')?.addEventListener('click', () => {
  otoSayac = -6.0;
  tumundeCalistir(h => h.aksiyonlar.batis());
});

document.getElementById('btn-oto')?.addEventListener('click', (e) => {
  otoGosteri = !otoGosteri;
  e.currentTarget.classList.toggle('aktif', otoGosteri);
  e.currentTarget.textContent = otoGosteri ? '🎬 Oto-Gösteri: Açık' : '⏸ Oto-Gösteri: Kapalı';
  otoSayac = 0;
});

document.getElementById('btn-kamera')?.addEventListener('click', (e) => {
  const yakinMi = bazKameraYukseklik < 120;
  bazKameraYukseklik = yakinMi ? 195 : 82;
  e.currentTarget.classList.toggle('aktif', !yakinMi);
  e.currentTarget.textContent = !yakinMi ? '🎥 Kamera: Sinema (82m)' : '🎥 Kamera: Oyun (195m)';
});

document.getElementById('btn-ses')?.addEventListener('click', (e) => {
  sesEtkin = !sesEtkin;
  if (sesEtkin) ses.ac?.();
  e.currentTarget.classList.toggle('aktif', sesEtkin);
  e.currentTarget.textContent = sesEtkin ? '🔊 Ses: Açık' : '🔇 Ses: Kapalı';
});

function boyutGuncelle() {
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  R.setSize(window.innerWidth, window.innerHeight, false);
}
window.addEventListener('resize', boyutGuncelle);

// Açılışta deniz bomboş başlar -> 0.4 sn sonra yuvarlak abis deliği açılıp içinden çıkar!
setTimeout(() => {
  tumundeCalistir(h => h.aksiyonlar.cikis());
}, 400);

let sonZaman = performance.now();
let topZaman = 0;
let fpsKare = 0, fpsSure = 0;

function dongu(simdi) {
  requestAnimationFrame(dongu);
  const dt = window.__ruhDondur ? 0 : Math.min(0.05, Math.max(0.001, (simdi - sonZaman) / 1000));
  sonZaman = simdi;
  topZaman += dt;

  if (otoGosteri) {
    otoSayac += dt;
    if (otoSayac >= 5.5) {
      otoSayac = 0;
      otoAdim = (otoAdim + 1) % 4;
      if (otoAdim === 0) tumundeCalistir(h => h.aksiyonlar.cikis());
      else if (otoAdim === 1) tumundeCalistir(h => h.aksiyonlar.salvo(false));
      else if (otoAdim === 2) tumundeCalistir(h => h.aksiyonlar.salvo(true));
      else if (otoAdim === 3) tumundeCalistir(h => h.aksiyonlar.dalis());
    }
  }

  const w = window.innerWidth;
  const h = window.innerHeight;

  R.setScissorTest(false);
  R.clear(true, true, true);

  for (let i = 0; i < hucreler.length; i++) {
    hucreler[i].guncelleVeCiz(dt, topZaman, w, h);
  }

  fpsKare++;
  fpsSure += dt;
  if (fpsSure >= 0.6) {
    const fps = Math.round(fpsKare / fpsSure);
    fpsKare = 0;
    fpsSure = 0;
    if (ustDurumEl) {
      ustDurumEl.textContent = `${fps} FPS · A & B Geliştirme Stüdyosu · Sahneye tıklayarak veya üst butonlarla Delikten Çıkış ve Tamamen Kaybolan Dalışı test edin`;
    }
  }
}

requestAnimationFrame(dongu);
