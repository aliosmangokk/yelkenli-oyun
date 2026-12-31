import * as THREE from 'three';
import { OZEL_TIP } from './ozelTopEfekt.js';

// Zero-GC 512-Gülle Gerçek FIFO Nesne Havuzu + InstancedMesh Batching (50 gemili tam borda savaşında taşmasız, 0 GC!)
export const GULLE_HAVUZ_BOY = 512;

const MUH_DEMIR = 0;
const MUH_ZINCIR = 1;
const MUH_ALEV = 2;
const MUH_KAR = 3;
const MUH_GUNES = 4; // Amaterasu (Map 1 bossu): ateş gibi parlayan gülle — oynanışta alev güllesiyle aynı, yalnız görünüm
const MUH_RUH = 5;   // Saf Ruh (Ruh Ağacı Koyu): spektral viyole-ametist ruh küresi (0 sarı ateş!)
const GUNES_OLCEK = 1.15 * 1.2; // normal gülleden %20 büyük

// Kar Güllesi (E · Kar topu + dökülen kar): yumru kar topu şekli, mat sıkışmış kar dokusu, dönerek uçar, suya yumuşak gölge lekesi düşürür.
function karTopuGeo(r, guc) {
  const g = new THREE.SphereGeometry(r, 22, 16), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const f = 1 + guc * (Math.sin(v.x * 5.1 + 1.3) * Math.sin(v.y * 4.7 + .4) * Math.sin(v.z * 5.3 + 2.0))
                + guc * .55 * Math.sin(v.x * 11.3 + v.y * 9.1 - v.z * 10.7);
    p.setXYZ(i, v.x * r * f, v.y * r * f, v.z * r * f);
  }
  g.computeVertexNormals();
  return g;
}
const KAR_GURULTU = /* glsl */`
float kH(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float kN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(kH(i), kH(i + vec3(1,0,0)), f.x), mix(kH(i + vec3(0,1,0)), kH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(kH(i + vec3(0,0,1)), kH(i + vec3(1,0,1)), f.x), mix(kH(i + vec3(0,1,1)), kH(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function karTopuMat() {
  const m = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: .95, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKarP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKarP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKarP;' + KAR_GURULTU)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { float tane = kN(vKarP * 7.0) * .6 + kN(vKarP * 19.0) * .4;
        diffuseColor.rgb *= mix(.80, 1.0, smoothstep(.25, .75, tane));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.70, .82, .96), (1.0 - smoothstep(.2, .55, tane)) * .45); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float pir = step(.965, kH(floor(vKarP * 26.0))) * pow(clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
        totalEmissiveRadiance += vec3(.85, .93, 1.0) * pir * .9; }`);
  };
  return m;
}
function golgeLekeDoku() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(.55, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const muhTipBul = m => (m === 'ruh' ? MUH_RUH : m === 'kar' ? MUH_KAR : m === 'alev' || m === 'kor' || m === 'havai' ? MUH_ALEV : m === 'zincir' || m === 'firtina' ? MUH_ZINCIR : MUH_DEMIR);

// ozel: efsanevi topların gülle çizimi (ozelTopEfekt.js); verilmezse hepsi olağan gülledir
// kor: Kor, Fırtına ve Havai Fişek güllelerinin uçuşu (korGulle.js, firtinaGulle.js, havaiGulle.js) { at(B, hedefDurumu) → kayıt, sil(kayıt) }
export function gulleHavuzKur(S, ozel = null, kor = null) {
  const ozelSil = B => { if (B.ozG >= 0) { ozel.gulleSil(B.ozG); B.ozG = -1; } if (B.korG) { kor.sil(B.korG); B.korG = null; } };
  const geo = new THREE.SphereGeometry(.713, 12, 10); // V3 +%20 büyütülmüş net gülle (.594 → .713)
  const matlar = [
    new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .4, metalness: .3 }),
    new THREE.MeshStandardMaterial({ color: 0x7cb8e8, emissive: 0x1e4d7a, roughness: .35, metalness: .7 }),
    new THREE.MeshStandardMaterial({ color: 0xff8c30, emissive: 0xff4510, emissiveIntensity: 1.2, roughness: .3 }),
    karTopuMat(),
    // Güneş güllesi çekirdeği: akkor sarı-turuncu, ışıktan bağımsız parlar (tutulma karanlığında da yanar)
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, .72, .2), toneMapped: false }),
    // Saf Ruh küresi: soğuk ametist-viyole çekirdek, gece abisinde ışıktan bağımsız parlar
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.22, .52, 2.0), toneMapped: false })
  ];
  const karGeo = karTopuGeo(.713, .08);

  // Her mühimmat türü için tek InstancedMesh (4 tür = en fazla 4 draw call!)
  const gruplar = matlar.map((mat, tip) => {
    const im = new THREE.InstancedMesh(tip === MUH_KAR ? karGeo : geo, mat, GULLE_HAVUZ_BOY);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.castShadow = false; // Uçan minik gülle gölgesi suda görünmez; savaşta gölge geçişinden 28k üçgen tasarruf!
    im.frustumCulled = false;
    im.count = 0;
    S.add(im);
    return im;
  });
  // Güneş güllesi alev halesi: çekirdeği saran, titreyen eklemeli küre (tek draw call, ekran kartında canlanır)
  const haleMat = new THREE.ShaderMaterial({
    uniforms: { uZaman: { value: 0 } },
    vertexShader: `
      uniform float uZaman; varying float vI; varying float vT;
      void main(){
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vec3 n = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vec3 v = normalize(cameraPosition - w.xyz);
        float ic = max(0.0, dot(n, v));
        float faz = instanceMatrix[3].x * .37 + instanceMatrix[3].z * .23;
        float dil = .5 + .5 * sin(position.y * 9.0 + position.x * 5.0 - uZaman * 16.0 + faz);
        vI = pow(ic, 1.25) * (.55 + .45 * dil);
        vT = ic;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform float uZaman; varying float vI; varying float vT;
      void main(){
        vec3 renk = mix(vec3(1.0, .12, .02), vec3(1.0, .55, .12), vT * vT);
        gl_FragColor = vec4(renk * vI * 2.4, 1.0);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  });
  const hale = new THREE.InstancedMesh(geo, haleMat, GULLE_HAVUZ_BOY);
  hale.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  hale.frustumCulled = false; hale.count = 0; hale.renderOrder = 3;
  S.add(hale);
  let haleOnceki = 0, haleZaman = 0;
  const oncekiSayi = new Int16Array(6);
  // Demir ve kar güllesinin suya düşen yumuşak gölge lekesi (gerçek gölge haritası her kare yenilenmediği için ucuz sahte leke, tek draw call)
  const leke = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: golgeLekeDoku(), transparent: true, depthWrite: false }), GULLE_HAVUZ_BOY);
  leke.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  leke.frustumCulled = false; leke.renderOrder = 2; leke.count = 0;
  S.add(leke);
  let lekeOnceki = 0;
  const _eu = new THREE.Euler();
  const _mL = new THREE.Matrix4(), _meL = _mL.elements;

  // Sabit 512 slot — hiç yeni nesne (new Object / new Mesh) üretilmez!
  const slotlar = new Array(GULLE_HAVUZ_BOY);
  const bosYigin = new Int16Array(GULLE_HAVUZ_BOY);
  const aktifListe = new Int16Array(GULLE_HAVUZ_BOY);
  let bosUst = GULLE_HAVUZ_BOY;
  let aktifSayi = 0;
  let dogusSira = 0;

  for (let i = 0; i < GULLE_HAVUZ_BOY; i++) {
    slotlar[i] = {
      _idx: i,
      _sira: 0,
      aktif: false,
      cikti: false,
      izVar: false,
      izBirik: 0,
      izAdim: 0,
      izX: 0, izY: 0, izZ: 0,
      ox: 0, oy: 0, oz: 0,
      px: 0, py: 0, pz: 0,
      cx: 0, cy: 0, cz: 0,
      h: 4, t: 0, ft: 1,
      dx: 1, dz: 0,
      off: 0, sg: 1,
      namluIdx: -1, namluTop: 0,
      muhimmat: 'demir',
      muhTip: MUH_DEMIR,
      agir: false,
      barutlu: false,
      tekSes: false,
      sahip: 'p',
      dusmanAtisi: false,
      sid: 0,
      kademeSv: 0,
      ozelTip: '',
      kiyametTetik: false,
      yankiAtis: false,
      ozG: -1,
      sarapnelHedef: 0,
      sarapnelOran: 0,
      sarapnelTekOran: 0,
      sarapnelSalvoHasar: 0,
      hasar: 7,
      sapmaHazir: false,
      kritikSans: 0,
      kritikHasarC: 1.12,
      kritikHasarEk: 0,
      yakinMenzil: false,
      canCalma: 0,
      zirhDelme: 0,
      infazHasar: 0,
      zirhKirma: 0,
      armadaTetik: false,
      yan: 0,
      gorselIska: false,
      vurur: true,
      kaynak: null,
      aticiId: '',
      hedefTip: '',
      hedefId: '',
      yerelKervan: false,
      sapX: 0,
      sapZ: 0
    };
    bosYigin[i] = GULLE_HAVUZ_BOY - 1 - i;
  }

  // Tekrar kullanılan geçici diziler ve matris (0 GC)
  const cikan = [];
  const inen = [];
  const iptal = [];
  const bekleyenIptal = [];
  const _m4 = new THREE.Matrix4();
  const _me = _m4.elements;

  function slotAl() {
    let idx;
    if (bosUst > 0) {
      idx = bosYigin[--bosUst];
    } else {
      // Gerçek FIFO: 512 yuva doluysa doğuş sırası en eski aktif gülleyi devral (2-slot ping-pong hatası sıfır!)
      let minA = 0;
      let minSira = slotlar[aktifListe[0]]._sira;
      for (let a = 1; a < aktifSayi; a++) {
        const sira = slotlar[aktifListe[a]]._sira;
        if (sira < minSira) { minSira = sira; minA = a; }
      }
      idx = aktifListe[minA];
      const eski = slotlar[idx];
      if (eski.sid > 0) bekleyenIptal.push(eski.sid);
      eski.kaynak = null;
      ozelSil(eski);
      aktifListe[minA] = aktifListe[--aktifSayi];
    }
    const B = slotlar[idx];
    B.aktif = true;
    B._sira = ++dogusSira;
    aktifListe[aktifSayi++] = idx;
    return B;
  }

  function ekle(veri, y0, py, kaynak = null) {
    const B = slotAl();
    B.cikti = false;
    B.izVar = false;
    B.izBirik = 0;
    B.izAdim = 0;
    B.izX = veri.ox;
    B.izY = y0;
    B.izZ = veri.oz;
    B.ox = veri.ox;
    B.oy = y0;
    B.oz = veri.oz;
    B.px = veri.px;
    B.py = py;
    B.pz = veri.pz;
    B.cx = veri.ox;
    B.cy = y0;
    B.cz = veri.oz;
    B.h = veri.h;
    B.t = veri.t;
    B.ft = veri.ft || 1;
    B.dx = veri.dx || 0;
    B.dz = veri.dz || 0;
    B.off = veri.off || 0;
    B.sg = veri.sg || 1;
    B.namluIdx = veri.namluIdx ?? -1;
    B.namluTop = veri.namluTop || 0;
    B.muhimmat = veri.muhimmat || 'demir';
    B.muhTip = veri.gunes ? MUH_GUNES : veri.yankiAtis ? MUH_ZINCIR : muhTipBul(B.muhimmat);
    B.agir = !!veri.agir;
    B.barutlu = !!veri.barutlu;
    B.tekSes = !!veri.tekSes;
    B.sahip = veri.sahip || 'p';
    B.dusmanAtisi = !!veri.dusmanAtisi;
    B.sid = veri.sid || 0;
    B.kademeSv = veri.kademeSv || 0;
    B.ozelTip = veri.ozelTip || '';
    B.kiyametTetik = !!veri.kiyametTetik;
    B.yankiAtis = !!veri.yankiAtis;
    B.sarapnelHedef = veri.sarapnelHedef || 0;
    B.sarapnelOran = veri.sarapnelOran || 0;
    B.sarapnelTekOran = veri.sarapnelTekOran || 0;
    B.sarapnelSalvoHasar = veri.sarapnelSalvoHasar || 0;
    B.gorselIska = !!veri.gorselIska;
    B.vurur = veri.vurur !== false;
    B.hasar = B.gorselIska ? 0 : (typeof veri.hasar === 'number' ? veri.hasar : 7);
    B.sapmaHazir = !!veri.sapmaHazir;
    B.kritikSans = veri.kritikSans || 0;
    B.kritikHasarC = veri.kritikHasarC || 1.12;
    B.kritikHasarEk = veri.kritikHasarEk || 0;
    B.yakinMenzil = !!veri.yakinMenzil;
    B.canCalma = veri.canCalma || 0;
    B.zirhDelme = veri.zirhDelme || 0;
    B.infazHasar = veri.infazHasar || 0;
    B.zirhKirma = veri.zirhKirma || 0;
    B.armadaTetik = !!veri.armadaTetik;
    B.yan = veri.yan ?? 0;
    B.kaynak = kaynak;
    B.aticiId = veri.aticiId || '';
    B.hedefTip = veri.hedefTip || '';
    B.hedefId = veri.hedefId || '';
    B.yerelKervan = !!veri.yerelKervan; // kervan sunucuda yok: isabeti istemci işler, taşınmazsa gülle suya düşmüş sayılır
    B.sapX = veri.sapX || 0;
    B.sapZ = veri.sapZ || 0;
    B.korMu = !!kor && (B.muhimmat === 'kor' || B.muhimmat === 'firtina' || B.muhimmat === 'havai') && !B.yankiAtis; // kendi topu çizilmez, onu korGulle.js / firtinaGulle.js / havaiGulle.js uçurur
    B.korSira = veri.korSira ?? -1;
    B.korAdet = veri.korAdet || 0;
    return B;
  }

  // Batan gemi/NPC'nin havadaki görsel güllelerini ANINDA temizler (ölü NPC'den gülle uçmaz!)
  function kaynakTemizle(kaynak) {
    if (!kaynak) return 0;
    let silinen = 0;
    for (let a = aktifSayi - 1; a >= 0; a--) {
      const idx = aktifListe[a];
      const B = slotlar[idx];
      if (B.kaynak === kaynak) {
        ozelSil(B);
        if (B.sid > 0) bekleyenIptal.push(B.sid);
        B.aktif = false;
        B.kaynak = null;
        B.aticiId = '';
        B.hedefTip = '';
        B.hedefId = '';
        aktifListe[a] = aktifListe[--aktifSayi];
        bosYigin[bosUst++] = idx;
        silinen++;
      }
    }
    return silinen;
  }

  function aticiTemizle(id) {
    if (!id) return 0;
    let silinen = 0;
    for (let a = aktifSayi - 1; a >= 0; a--) {
      const idx = aktifListe[a];
      const B = slotlar[idx];
      if (B.aticiId === id) {
        ozelSil(B);
        if (B.sid > 0) bekleyenIptal.push(B.sid);
        B.aktif = false;
        B.kaynak = null;
        B.aticiId = '';
        B.hedefTip = '';
        B.hedefId = '';
        aktifListe[a] = aktifListe[--aktifSayi];
        bosYigin[bosUst++] = idx;
        silinen++;
      }
    }
    return silinen;
  }

  function adim(dt, gorunurTest, izCb, hedefBul = null, cikisCb = null) {
    // Önceki karede inenlerin referanslarını şimdi boşalt (main.js aynı karede B.kaynak'ı okuyabilsin!)
    for (let i = 0; i < inen.length; i++) {
      // Yuva bu arada yeni bir atışa verildiyse o atışın gemisini silme (yoksa alev gemiden kopuk çıkar)
      if (!inen[i].aktif) inen[i].kaynak = null;
    }
    cikan.length = 0;
    inen.length = 0;
    iptal.length = 0;
    for (let i = 0; i < bekleyenIptal.length; i++) iptal.push(bekleyenIptal[i]);
    bekleyenIptal.length = 0;
    const sayac = [0, 0, 0, 0, 0, 0];
    let lekeSay = 0, haleSay = 0;
    haleZaman += dt; haleMat.uniforms.uZaman.value = haleZaman % 62.8318; // 2π·10: dalga döngüsü kesintisiz

    // Geriye doğru tarayarak O(1) swap-remove yap
    for (let a = aktifSayi - 1; a >= 0; a--) {
      const idx = aktifListe[a];
      const B = slotlar[idx];
      B.t += dt;
      if (B.t < 0) continue;

      // Kilitli hareketli hedef (PvP/NPC) uçuş sırasında canlı takip edilir → görsel gülle hedefe tam oturur!
      let hs = null;
      if (hedefBul && B.hedefId && B.hedefTip) {
        hs = hedefBul(B.hedefTip, B.hedefId);
        if (hs && hs.hp > 0) {
          B.px = hs.x + B.sapX;
          B.pz = hs.z + B.sapZ;
          if (B.ozG >= 0) ozel.gulleHedef(B.ozG, B.px, B.py, B.pz);
        }
      }

      if (!B.cikti) {
        B.cikti = true;
        // İlk görünür kare çizilmeden HEMEN ÖNCE geminin anlık 3D GLB top lumbuzuna kilitle (eski suda zıplama/kayma sıfır!)
        if (cikisCb) cikisCb(B);
        if (ozel && !B.korMu && (B.yankiAtis || (B.ozelTip && B.muhTip === MUH_DEMIR))) {
          B.ozG = ozel.gulle(OZEL_TIP[B.ozelTip] ?? 0, B.ox, B.oy, B.oz, B.px, B.py, B.pz, B.h, B.ft, { hayalet: B.yankiAtis, t: B.t });
        }
        if (B.korMu) B.korG = kor.at(B, hs);
        cikan.push(B);
      }

      if (B.t >= B.ft) {
        inen.push(B);
        B.aktif = false;
        B.ozG = -1; // dumanı kendiliğinden söner
        B.korG = null;
        B.hedefTip = '';
        B.hedefId = '';
        aktifListe[a] = aktifListe[--aktifSayi];
        bosYigin[bosUst++] = idx;
        continue;
      }

      const k = B.t / B.ft;
      const ax = B.cx, ay = B.cy, az = B.cz;
      const nx = B.ox + (B.px - B.ox) * k;
      const ny = B.oy + (B.py - B.oy) * k + 4 * B.h * k * (1 - k);
      const nz = B.oz + (B.pz - B.oz) * k;
      B.cx = nx; B.cy = ny; B.cz = nz;

      // Ekran/AOI dışı mermilerin GPU matrisi ve parçacık izi atlanır
      const gor = !gorunurTest || gorunurTest(nx, nz);
      if (gor && !B.korMu) {
        // Gülle boyutu mühimmat türüne göre sabit (Demir: 1.265×, Kar Güllesi: 1.69×, diğerleri: 1.15×; barut gülle boyutunu değiştirmez)
        const sc = (B.agir ? 1.32 : 1) * (B.muhTip === MUH_KAR ? 1.69 : B.muhTip === MUH_GUNES ? GUNES_OLCEK : B.muhTip === MUH_DEMIR ? 1.265 : 1.15);
        if (B.muhTip === MUH_KAR) {
          // Kar topu uçarken yuvarlanır
          _eu.set(B.t * 2.1 + B._idx, 0, -B.t * 6 - B._idx * .7);
          _m4.makeRotationFromEuler(_eu);
          for (let e = 0; e < 11; e++) if (e !== 3 && e !== 7) _me[e] *= sc;
        } else {
          _me[0] = sc; _me[1] = 0;  _me[2] = 0;
          _me[4] = 0;  _me[5] = sc; _me[6] = 0;
          _me[8] = 0;  _me[9] = 0;  _me[10] = sc;
        }
        // Suya gölge lekesi (güneş hafif yandan: leke biraz kayar). Demir ve kar aynı tek çizimi paylaşır; alevli/ruh gülleleri ışık saçar, gölgesizdir.
        if (B.muhTip === MUH_KAR || B.muhTip === MUH_DEMIR) {
          _meL[0] = 2.4; _meL[5] = 1; _meL[10] = 2.4;
          _meL[12] = nx + ny * .18; _meL[13] = .7; _meL[14] = nz + ny * .1;
          leke.setMatrixAt(lekeSay++, _mL);
        }
        _me[3] = 0; _me[7] = 0; _me[11] = 0;
        _me[12] = nx; _me[13] = ny; _me[14] = nz; _me[15] = 1;
        const tip = B.muhTip;
        if (B.ozG < 0) gruplar[tip].setMatrixAt(sayac[tip]++, _m4);
        if (tip === MUH_GUNES) { // hale: aynı merkez, 2.1× boyut
          for (let e = 0; e < 11; e++) if (e !== 3 && e !== 7) _me[e] *= 2.3;
          hale.setMatrixAt(haleSay++, _m4);
        }
        if (B.izVar && izCb && tip !== MUH_DEMIR && B.ozG < 0) { // demir gülle iz bırakmaz
          const adimMes = 1.15;
          B.izBirik += Math.hypot(nx - ax, ny - ay, nz - az);
          if (B.izBirik >= adimMes) {
            const adim = Math.min(8, Math.floor(B.izBirik / adimMes));
            B.izBirik = adim >= 8 ? 0 : (B.izBirik - adim * adimMes);
            B.izAdim = adim;
            izCb(B, B.izX, B.izY, B.izZ, nx, ny, nz);
            B.izX = nx; B.izY = ny; B.izZ = nz;
          }
        }
        if (!B.izVar) {
          B.izVar = true;
          B.izX = nx; B.izY = ny; B.izZ = nz;
          B.izBirik = 0;
        }
      } else {
        B.izVar = false;
        B.izBirik = 0;
      }
    }

    for (let tip = 0; tip < 6; tip++) {
      const c = sayac[tip];
      gruplar[tip].count = c;
      if (c > 0 || oncekiSayi[tip] > 0) {
        gruplar[tip].instanceMatrix.needsUpdate = true;
        oncekiSayi[tip] = c;
      }
    }

    hale.count = haleSay;
    if (haleSay > 0 || haleOnceki > 0) { hale.instanceMatrix.needsUpdate = true; haleOnceki = haleSay; }
    leke.count = lekeSay;
    if (lekeSay > 0 || lekeOnceki > 0) { leke.instanceMatrix.needsUpdate = true; lekeOnceki = lekeSay; }

    return { cikan, inen, iptal };
  }

  function hepsiniTemizle() {
    for (let a = aktifSayi - 1; a >= 0; a--) {
      const idx = aktifListe[a];
      const B = slotlar[idx];
      ozelSil(B);
      B.aktif = false;
      B.kaynak = null;
      B.aticiId = '';
      B.hedefTip = '';
      B.hedefId = '';
      bosYigin[bosUst++] = idx;
    }
    aktifSayi = 0;
    cikan.length = 0;
    inen.length = 0;
    iptal.length = 0;
    bekleyenIptal.length = 0;
    for (let tip = 0; tip < 6; tip++) {
      gruplar[tip].count = 0;
      oncekiSayi[tip] = 0;
    }
    hale.count = 0; haleOnceki = 0;
    leke.count = 0; lekeOnceki = 0;
  }

  return {
    ekle,
    adim,
    kaynakTemizle,
    aticiTemizle,
    hepsiniTemizle,
    get aktifSayi() { return aktifSayi; },
    get kapasite() { return GULLE_HAVUZ_BOY; },
    get drawCalls() { return (gruplar[0].count > 0 ? 1 : 0) + (gruplar[1].count > 0 ? 1 : 0) + (gruplar[2].count > 0 ? 1 : 0) + (gruplar[3].count > 0 ? 1 : 0) + (gruplar[4].count > 0 ? 2 : 0) + (gruplar[5].count > 0 ? 1 : 0); },
    gruplar
  };
}
