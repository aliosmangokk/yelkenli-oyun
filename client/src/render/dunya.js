import * as THREE from 'three';
import { ADALAR, karaAyarla, karaYenile } from '../../../shared/sim.js';
import { doku } from './doku.js';
import { GUNES, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

// Map 1 — 4K Tropikal Takımada (3 Ana Liman + 3 Doğal Boğaz Adası · 225m taban ölçek · Real-ESRGAN 4K)
// Her ada kameraya dönük düzlemde durur; MPAY=0.60 / 6px Gaussian sığlık ve piksel-doğru kuru-kara çarpışma üretilir.
export const ADA_GORSEL = [
  { url: '/map1/liman1_demir_tac.webp',    genislik: 287, en: 3423, boy: 2128, ayna: true }, // 0: Demir Taç Başkenti (V3-B · Taş Köprülü 4K)
  { url: '/map1/ada4_ikiz_zirve.webp',     genislik: 203, en: 3235, boy: 1994, ayna: true }, // 1: Uzak Doğu Tarikatı (İkiz Zirve · 4K)
  { url: '/map1/liman2_kara_falez.webp',   genislik: 259, en: 3536, boy: 1796, ayna: true }, // 2: Kara Lotus Hanedanı (Kara Falez Limanı · 4K)
  { url: '/map1/ada5_zumrut_koyu.webp',    genislik: 194, en: 3152, boy: 1801, ayna: true }, // 3: Zümrüt Kemer Koyu (4K)
  { url: '/map1/ada6_yel_degirmeni.webp',  genislik: 198, en: 3260, boy: 1859, ayna: true }, // 4: Rüzgârlı Yel Değirmeni (4K)
  { url: '/map1/liman3_fener_kalesi.webp', genislik: 234, en: 3566, boy: 1954, ayna: true }  // 5: Kara Kanlı Kızılbaşlar (Güney Fener Limanı · 4K)
];

const MPAY = 0.60; // Kilitlenen tropikal sığlık payı
const BLUR_PX = 6; // Kilitlenen keskin-yumuşak kıyı sığlık bulanıklığı (256px maskede)

// Gerçek 256px Gaussian blur sığlık maskesi (R: geniş raf, G: orta kum, B: keskin kıyı) + piksel-doğru kuru kara ızgarası.
function maskeler(img) {
  const W = 256;
  const oran = img.height / img.width;
  const iw = W / (1 + 2 * MPAY);
  const ih = iw * oran;
  const p = iw * MPAY;
  const H = Math.max(2, Math.round(ih + 2 * p));

  const bulanikCiz = (px) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };

  const kat = [bulanikCiz(BLUR_PX), bulanikCiz(Math.max(3, Math.round(BLUR_PX * 0.45))), bulanikCiz(2.5)];
  const birlesik = document.createElement('canvas');
  birlesik.width = W;
  birlesik.height = H;
  const bg = birlesik.getContext('2d');
  const out = bg.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    out.data[i * 4]     = kat[0].data[i * 4 + 3];
    out.data[i * 4 + 1] = kat[1].data[i * 4 + 3];
    out.data[i * 4 + 2] = kat[2].data[i * 4 + 3];
    out.data[i * 4 + 3] = 255;
  }
  bg.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(birlesik);
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;

  const kw = 240, kh = Math.max(2, Math.round(kw * oran));
  const kc = document.createElement('canvas');
  kc.width = kw;
  kc.height = kh;
  const kg = kc.getContext('2d');
  kg.imageSmoothingQuality = 'high';
  kg.drawImage(img, 0, 0, kw, kh);
  const d = kg.getImageData(0, 0, kw, kh).data;
  const kara = new Uint8Array(kw * kh);
  // shared/adaMaskeleri.js ile birebir kuru-kara kuralı: dış şeffaf turkuaz su yüzülebilir, kum/kaya/kale/iskele kesin kara!
  for (let i = 0; i < kara.length; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
    const acikSu = (b > r + 14 && g > r + 10 && a < 245);
    kara[i] = (a > 120 && !acikSu) ? 1 : 0;
  }
  return { kiyi, kara, kw, kh };
}

export function dunyaKur(S, deniz) {
  const yukleyici = new THREE.TextureLoader(), adalar = [], karaVeri = [];
  const v = new THREE.Vector3();
  // Zemin noktası → ada görselinin uv'si (kamera ekran eksenleri boyunca izdüşüm).
  const uvBul = (A, x, z) => { v.set(x - A.x, 0, z - A.z); let u = v.dot(KAMERA_SAG) / A.en + .5; const w = v.dot(KAMERA_YUKARI) / A.boy + .5; if (A.ayna) u = 1 - u; return [u, w]; };
  const karaMi = (A, x, z) => { const [u, w] = uvBul(A, x, z); if (u < 0 || u > 1 || w < 0 || w > 1) return false; const ix = Math.min(A.kw - 1, (u * A.kw) | 0), iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0); return A.kara[iy * A.kw + ix] === 1; };
  // 8 yönlü dairesel kıyı çarpışma kontrolü + görsel gövde payı: gemiler asla ada piksellerinin üstüne binmez / iç içe geçmez!
  karaAyarla((x, z, pay) => {
    for (let i = 0; i < karaVeri.length; i++) {
      const A = karaVeri[i];
      const r = (pay || 0) + (A.adaIdx === 0 ? 4.2 : 3.4);
      if (Math.abs(x - A.x) > A.en * 0.65 + r || Math.abs(z - A.z) > A.boy * 0.65 + r) continue;
      if (karaMi(A, x, z)) return true;
      if (r > 0) {
        const d = r * 0.7071;
        if (
          karaMi(A, x + r, z) || karaMi(A, x - r, z) || karaMi(A, x, z + r) || karaMi(A, x, z - r) ||
          karaMi(A, x + d, z + d) || karaMi(A, x - d, z + d) || karaMi(A, x + d, z - d) || karaMi(A, x - d, z - d)
        ) return true;
      }
    }
    return false;
  });
  // Kilitli 4K Tropikal Ada Shader'ı: dış turkuaz alfa kenarı yeni deniz.js rengine sıfır dikişle erir, gemiler depthTest:true ile her zaman önde kalır!
  const adaMatYap = (tex) => new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uLagun: { value: new THREE.Color(0x147b89) },
      uGunes: { value: new THREE.Color(0xf6ead0) }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uLagun; uniform vec3 uGunes;
varying vec2 vUv;
void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.02) discard;
  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, 1.10); // ada doygunluğu 1.10 (yalnızca 6 ada, deniz/gemiler değişmez)
  float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.12;
  col = mix(col, uLagun * (0.62 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.08;
  col = mix(col, col * uGunes * 1.02, aydinK);
  float kenarA = smoothstep(0.02, 0.42, c.a);
  float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.48;
  col = mix(col, vec3(0.11, 0.54, 0.60), kiyiTint);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
}`,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Ada maskelerini kare başına 1 ada işleyerek açılıştaki takılmayı sıfırla (Ada 0 başlangıç limanı öncelikli!)
  const maskeKuyruk = [];
  let maskeRaf = 0;
  function maskeKuyrukIsle() {
    maskeRaf = 0;
    const is = maskeKuyruk.shift();
    if (is) {
      const M = maskeler(is.img);
      deniz.adaMaskesi(is.i, M.kiyi, is.x, is.z, is.gen * (1 + 2 * MPAY), is.boy + 2 * MPAY * is.gen, is.ayna);
      karaVeri.push({ adaIdx: is.i, x: is.x, z: is.z, en: is.gen, boy: is.boy, ayna: is.ayna, kara: M.kara, kw: M.kw, kh: M.kh });
      karaYenile();
    }
    if (maskeKuyruk.length) maskeRaf = requestAnimationFrame(maskeKuyrukIsle);
  }

  ADALAR.forEach(([x, z], i) => {
    const a = ADA_GORSEL[i % ADA_GORSEL.length], boy = a.genislik * a.boy / a.en;
    const tex = yukleyici.load(a.url, t => {
      const oge = { i, x, z, gen: a.genislik, boy, ayna: !!a.ayna, img: t.image };
      if (i === 0) maskeKuyruk.unshift(oge);
      else maskeKuyruk.push(oge);
      if (!maskeRaf) maskeRaf = requestAnimationFrame(maskeKuyrukIsle);
    });
    tex.anisotropy = 8;
    const mat = adaMatYap(tex);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(a.genislik, boy), mat);
    if (a.ayna) m.scale.x = -1;
    m.position.set(x, 0, z).addScaledVector(KAMERA_YON, -95); m.quaternion.copy(KAMERA_DONUS); m.renderOrder = -1; // gemiler depthTest:true ile HER ZAMAN önde kalır!
    m.userData = { wx: x, wz: z };
    m.visible = i === 0;
    S.add(m); adalar.push(m);
  });

  // ---- 3) Canlı 3D Ada Mikro Detayları (InstancedMesh: Fener Işıkları + Uçan Martılar + Liman/Volkan Dumanı = Toplam 3 Draw Call!) ----
  const fenerDoku = doku(64, 64, g => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,248,200,1)');
    gr.addColorStop(0.28, 'rgba(255,186,74,0.82)');
    gr.addColorStop(0.62, 'rgba(255,122,36,0.26)');
    gr.addColorStop(1, 'rgba(255,90,20,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
  const martiDoku = doku(64, 64, g => {
    g.strokeStyle = 'rgba(252,250,242,0.95)';
    g.lineWidth = 4.5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(8, 36); g.quadraticCurveTo(20, 18, 32, 32); g.quadraticCurveTo(44, 18, 56, 36); g.stroke();
  });
  const dumanDoku = doku(64, 64, g => {
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(218,214,205,0.46)');
    gr.addColorStop(0.55, 'rgba(170,174,178,0.20)');
    gr.addColorStop(1, 'rgba(150,158,165,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });

  const fenerler = [];
  const martilar = [];
  const dumanlar = [];
  ADALAR.forEach(([ax, az], i) => {
    const a = ADA_GORSEL[i % ADA_GORSEL.length];
    const r = a.genislik * 0.28;
    // Fenerler: Ana kale limanında 8 sıcak liman feneri, diğer adalarda 3'er fener/meşale
    const fSay = i === 0 ? 8 : 3;
    for (let k = 0; k < fSay; k++) {
      const aci = (k / fSay) * Math.PI * 2 + i * 0.7;
      const uzak = i === 0 ? r * (0.72 + (k % 2) * 0.28) : r * (0.45 + (k % 2) * 0.35);
      fenerler.push({
        x: ax + Math.cos(aci) * uzak,
        z: az + Math.sin(aci) * uzak,
        y: 2.8 + (k % 3) * 1.4,
        boy: i === 0 ? 6.8 : 5.4,
        faz: i * 1.9 + k * 2.3,
        hiz: 2.2 + (k % 3) * 0.7
      });
    }
    // Martılar: Her ada üstünde süzülen 3'er deniz kuşu
    for (let k = 0; k < 3; k++) {
      martilar.push({
        ax, az,
        yaricap: a.genislik * (0.28 + k * 0.14),
        aci: i * 1.4 + k * 2.1,
        hiz: (0.26 + k * 0.08) * (k % 2 ? 1 : -1),
        yuk: 14 + k * 4.2,
        boy: 3.1 + (k % 2) * 0.7
      });
    }
    // Liman Baca Dumanı: 3 Ana Liman (0: Demir Taç, 2: Kara Falez, 5: Güney Fener)
    if (i === 0 || i === 2 || i === 5) {
      const dSay = i === 0 ? 7 : 5;
      for (let k = 0; k < dSay; k++) {
        dumanlar.push({
          ox: ax + (i === 0 ? -14 : 0) + (k % 3 - 1) * 5,
          oz: az + (i === 0 ? -12 : 0) + (k % 2 - 0.5) * 4,
          faz: k / dSay,
          omur: 6.4,
          maxBoy: 13,
          yuk: 16
        });
      }
    }
  });

  const billGeo = new THREE.PlaneGeometry(1, 1);
  const fenerInst = new THREE.InstancedMesh(
    billGeo,
    new THREE.MeshBasicMaterial({ map: fenerDoku, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0.78, fog: false }),
    fenerler.length
  );
  fenerInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  fenerInst.frustumCulled = false;
  fenerInst.renderOrder = 2;

  const martiGeo = new THREE.PlaneGeometry(1, 1);
  martiGeo.rotateX(-Math.PI / 2);
  const martiInst = new THREE.InstancedMesh(
    martiGeo,
    new THREE.MeshBasicMaterial({ map: martiDoku, transparent: true, depthWrite: false, opacity: 0.85, fog: false }),
    martilar.length
  );
  martiInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  martiInst.frustumCulled = false;
  martiInst.renderOrder = 6;

  const dumanInst = new THREE.InstancedMesh(
    billGeo,
    new THREE.MeshBasicMaterial({ map: dumanDoku, transparent: true, depthWrite: false, depthTest: false, opacity: 0.42, fog: false }),
    dumanlar.length
  );
  dumanInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  dumanInst.frustumCulled = false;
  dumanInst.renderOrder = 3;

  S.add(fenerInst, martiInst, dumanInst);

  const bulutDoku = doku(256, 256, g => { for (let i = 0; i < 16; i++) { const x = 50 + Math.random() * 156, y = 70 + Math.random() * 116, r = 28 + Math.random() * 48, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  // InstancedMesh Batching: 12 bulut + 12 gölge = 24 draw call yerine 2 draw call!
  const BULUT_SAYI = 12;
  const bulutGeo = new THREE.PlaneGeometry(1, 1);
  bulutGeo.rotateX(-Math.PI / 2);
  const bulutInst = new THREE.InstancedMesh(
    bulutGeo,
    new THREE.MeshBasicMaterial({ map: bulutDoku, transparent: true, depthWrite: false, opacity: .32, fog: false }),
    BULUT_SAYI
  );
  bulutInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bulutInst.frustumCulled = false;
  bulutInst.renderOrder = 8;
  const golgeInst = new THREE.InstancedMesh(
    bulutGeo,
    new THREE.MeshBasicMaterial({ map: bulutDoku, color: 0x000000, transparent: true, depthWrite: false, opacity: .12 }),
    BULUT_SAYI
  );
  golgeInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  golgeInst.frustumCulled = false;
  S.add(bulutInst, golgeInst);

  const bulutlar = [];
  for (let i = 0; i < BULUT_SAYI; i++) {
    bulutlar.push({
      x: (Math.random() - .5) * 1050,
      z: (Math.random() - .5) * 1050,
      y: 30 + Math.random() * 8,
      sx: 40 + Math.random() * 45,
      sz: 30 + Math.random() * 30
    });
  }
  const _bm = new THREE.Matrix4();
  const _be = _bm.elements;
  const _pos = new THREE.Vector3();
  const _scl = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const cwx = 1.4, cwz = -.9; // bulutların yavaş, sabit süzülüşü (yalnız görsel)
  const gunesOranX = GUNES.x / GUNES.y, gunesOranZ = GUNES.z / GUNES.y;
  let oncekiFn = 0, oncekiMarti = 0, oncekiDuman = 0, mikroKare = 0;
  return {
    guncelle(t, dt, px, pz, kamera, sisYaricap = 360) {
      const gorR = sisYaricap + 90;
      const gorRKare = gorR * gorR;
      // Ekran & sis menzili dışındaki adaları gizle (gerçek dünya koordinatı üzerinden!)
      for (let i = 0; i < adalar.length; i++) {
        const m = adalar[i];
        const a = ADA_GORSEL[i % ADA_GORSEL.length];
        const dx = (m.userData?.wx ?? m.position.x) - px, dz = (m.userData?.wz ?? m.position.z) - pz, lim = sisYaricap + a.genislik * 0.9;
        m.visible = (dx * dx + dz * dz) < lim * lim;
      }
      // Yavaş ortam detayları (fener, martı, duman) 2 karede 1 güncellenir + boşken GPU upload atlanır!
      if ((mikroKare++ & 1) === 0) {
        let fnSay = 0;
        for (let i = 0; i < fenerler.length; i++) {
          const f = fenerler[i];
          const dx = f.x - px, dz = f.z - pz;
          if (dx * dx + dz * dz > gorRKare) continue;
          const nabiz = 0.84 + 0.16 * Math.sin(t * f.hiz + f.faz) + 0.06 * Math.sin(t * f.hiz * 2.7 + f.faz);
          const s = f.boy * nabiz;
          _pos.set(f.x, f.y, f.z);
          _scl.set(s, s, 1);
          _bm.compose(_pos, KAMERA_DONUS, _scl);
          fenerInst.setMatrixAt(fnSay++, _bm);
        }
        fenerInst.count = fnSay;
        if (fnSay > 0 || oncekiFn > 0) { fenerInst.instanceMatrix.needsUpdate = true; oncekiFn = fnSay; }

        let mSay = 0;
        for (let i = 0; i < martilar.length; i++) {
          const g = martilar[i];
          const dx0 = g.ax - px, dz0 = g.az - pz;
          if (dx0 * dx0 + dz0 * dz0 > gorRKare) continue;
          const aci = g.aci + t * g.hiz;
          const mx = g.ax + Math.cos(aci) * g.yaricap;
          const mz = g.az + Math.sin(aci) * g.yaricap;
          const my = g.yuk + Math.sin(t * 2.1 + i) * 1.1;
          const yon = -aci + (g.hiz > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          const kanat = 0.82 + 0.22 * Math.sin(t * 7.5 + i * 1.7);
          _pos.set(mx, my, mz);
          _e.set(0, yon, 0);
          _q.setFromEuler(_e);
          _scl.set(g.boy, 1, g.boy * kanat);
          _bm.compose(_pos, _q, _scl);
          martiInst.setMatrixAt(mSay++, _bm);
        }
        martiInst.count = mSay;
        if (mSay > 0 || oncekiMarti > 0) { martiInst.instanceMatrix.needsUpdate = true; oncekiMarti = mSay; }

        let dSay = 0;
        for (let i = 0; i < dumanlar.length; i++) {
          const d = dumanlar[i];
          const dx = d.ox - px, dz = d.oz - pz;
          if (dx * dx + dz * dz > gorRKare) continue;
          const k = (t / d.omur + d.faz) % 1;
          const s = (0.28 + k * 0.92) * d.maxBoy * (1 - Math.pow(k, 3) * 0.72);
          if (s < 0.8) continue;
          _pos.set(d.ox + k * 9.5 + Math.sin(t * 0.8 + i) * 1.6, 3.5 + k * d.yuk, d.oz - k * 6.0);
          _scl.set(s, s, 1);
          _bm.compose(_pos, KAMERA_DONUS, _scl);
          dumanInst.setMatrixAt(dSay++, _bm);
        }
        dumanInst.count = dSay;
        if (dSay > 0 || oncekiDuman > 0) { dumanInst.instanceMatrix.needsUpdate = true; oncekiDuman = dSay; }
      }

      for (let i = 0; i < BULUT_SAYI; i++) {
        const c = bulutlar[i];
        c.x += cwx * dt; c.z += cwz * dt;
        if (c.x - px > 300) c.x -= 600; if (c.x - px < -300) c.x += 600;
        if (c.z - pz > 300) c.z -= 600; if (c.z - pz < -300) c.z += 600;
        _be[0] = c.sx; _be[1] = 0; _be[2] = 0; _be[3] = 0;
        _be[4] = 0; _be[5] = 1; _be[6] = 0; _be[7] = 0;
        _be[8] = 0; _be[9] = 0; _be[10] = c.sz; _be[11] = 0;
        _be[12] = c.x; _be[13] = c.y; _be[14] = c.z; _be[15] = 1;
        bulutInst.setMatrixAt(i, _bm);
        _be[12] = c.x - gunesOranX * c.y; _be[13] = .5; _be[14] = c.z - gunesOranZ * c.y;
        golgeInst.setMatrixAt(i, _bm);
      }
      bulutInst.instanceMatrix.needsUpdate = true;
      golgeInst.instanceMatrix.needsUpdate = true;
    }
  };
}
