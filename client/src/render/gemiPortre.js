import * as THREE from 'three';
import { GOVDE_TIPLERI, glbSahneAl, yelkenGorselHazirTek } from './gemi.js';
import { kalyonDokuHazir } from './kraliyetKalyonu.js';
import { ruzgarDokuHazir } from './celikRuzgar.js';
import { babaOlumDokuHazir } from './babaOlum.js';
import { kalipDokuHazir } from './gemiKalip.js';
import { firkateynDokuHazir } from './buyukFirkateyn.js';
import { gemiSprite, sahneCekiciKaydet, KORSAN_BOYA, KORSAN_YELKEN } from './kervanSahne.js';

// AAA Obsidyen Vitrin 3D Gemi Stüdyosu (Sabit Ortografik Açı):
// - Kilitli sabit açı: GEMI_ACI = { azimut: 125.0, egim: 5.0, gorus: 50.0, hedefY: 22.0, dir: [0.816, 0.087, -0.571] }
// - Tüm gemiler (Korvet, Kalyon, Fırkateyn, Büyük Fırkateyn, Paladin, Özel Koleksiyon…) aynı sabit ortografik açıda
//   ve aynı çerçeve doluluğunda, sıfır perspektif yamulmasıyla çekilir
// - Gürültüsüz, göz yormayan Obsidyen Vitrin & yumuşak tema halesi arka planı (sıfır deniz shader yükü)
// - 2× Supersampling (SSAA) ile jilet keskinliğinde direk/halat/yelken kenarları
// - GLB ve yelken dokuları tamamen yüklenmeden çekim yapmaz (sıfır kırık/boş kart)
export const GEMI_ACI = Object.freeze({
  azimut: 125.0,
  egim: 5.0,
  gorus: 50.0,
  hedefY: 22.0,
  dir: [0.816, 0.087, -0.571]
});

export function portreKur(R, anaGrup, hedefCanvas) {
  const W = hedefCanvas?.width || 560, H = hedefCanvas?.height || 440;
  // 2× SSAA iç çözünürlük (yüksek keskinlik, WebGL readPixels %100 güvenli)
  const SW = Math.min(1120, W * 2), SH = Math.min(880, H * 2);
  // Katalog kartları: 1536×960 SSAA → 768×480 (16:10) jilet keskinliğinde WebP/JPEG çıktı
  const KSW = 1536, KSH = 960;
  const KW = 768, KH = 480;

  const rtOpt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat };
  let rt = null, rtK = null, tampon = null, tamponK = null, bosaltTimer = 0;

  const sahne = new THREE.Scene();
  sahne.background = null;

  // Patlamasız, tok yelken renkleri ve net gövde silueti veren AAA Stüdyo 3-Noktalı Işık
  const hemi = new THREE.HemisphereLight(0xeef6ff, 0x1a3b4c, 0.78 * Math.PI);
  sahne.add(hemi);

  const gunes = new THREE.DirectionalLight(0xfff2d8, 0.92 * Math.PI);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(1024, 1024);
  Object.assign(gunes.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 210 });
  gunes.shadow.bias = -0.00035;
  gunes.shadow.normalBias = 0.028;
  gunes.position.set(0.24, 0.88, -0.41).normalize().multiplyScalar(92);
  gunes.target.position.set(0, 0, 0);
  sahne.add(gunes, gunes.target);

  // Sıcak altın kenar (rim) ışığı: koyu abanoz ve zırhlı gövdeleri obsidyen vitrinden jilet gibi ayırır
  const kenarAltin = new THREE.DirectionalLight(0xffd796, 0.44 * Math.PI);
  kenarAltin.position.set(-54, 24, 56);
  sahne.add(kenarAltin);

  // Çok hafif serin dolgu: gölge taraftaki top yuvaları ve oymaları okunur kılar
  const serinDolgu = new THREE.DirectionalLight(0x78c8e8, 0.24 * Math.PI);
  serinDolgu.position.set(48, 12, 54);
  sahne.add(serinDolgu);

  // Şeffaf zeminde yalnızca yumuşak gövde gölgesi
  const golgeZemin = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.42 })
  );
  golgeZemin.rotation.x = -Math.PI / 2;
  golgeZemin.position.y = 0.25;
  golgeZemin.receiveShadow = true;
  sahne.add(golgeZemin);

  // Kilitli Sabit Ortografik Kamera Eksenleri: GEMI_ACI.dir = [0.816, 0.087, -0.571]
  const SABIT_YON = new THREE.Vector3(...GEMI_ACI.dir).normalize();
  const SABIT_ILERI = SABIT_YON.clone().negate();
  const SABIT_SAG = new THREE.Vector3().crossVectors(SABIT_ILERI, new THREE.Vector3(0, 1, 0)).normalize();
  const SABIT_UST = new THREE.Vector3().crossVectors(SABIT_SAG, SABIT_ILERI).normalize();
  const SABIT = { yon: SABIT_YON, sag: SABIT_SAG, ust: SABIT_UST };
  // Kervan sahnesi: gövde boyu ve yelkenler birlikte görünsün diye daha yandan bakar
  const SAHNE = (() => {
    const a = THREE.MathUtils.degToRad(142), e = THREE.MathUtils.degToRad(7);
    const yon = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
    const sag = new THREE.Vector3().crossVectors(yon.clone().negate(), new THREE.Vector3(0, 1, 0)).normalize();
    return { yon, sag, ust: new THREE.Vector3().crossVectors(yon, sag).normalize() };
  })();

  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1400);
  const kutu = new THREE.Box3(), tmpKutu = new THREE.Box3(), hedef = new THREE.Vector3(), _suV = new THREE.Vector3();
  const noktaHavuz = [];
  let noktaSay = 0;
  const noktaAl = () => noktaHavuz[noktaSay++] || (noktaHavuz[noktaSay - 1] = new THREE.Vector3());
  const eskiClear = new THREE.Color();

  const ssCv = document.createElement('canvas');
  const ssCtx = ssCv.getContext('2d');
  let ssImg = null, ssW = 0, ssH = 0;

  function rtAl(katalogMu) {
    if (bosaltTimer) { clearTimeout(bosaltTimer); bosaltTimer = 0; }
    if (katalogMu) {
      if (!rtK) rtK = new THREE.WebGLRenderTarget(KSW, KSH, rtOpt);
      if (!tamponK) tamponK = new Uint8Array(KSW * KSH * 4);
      return { hedefRT: rtK, buf: tamponK, rtW: KSW, rtH: KSH };
    }
    if (!rt) rt = new THREE.WebGLRenderTarget(SW, SH, rtOpt);
    if (!tampon) tampon = new Uint8Array(SW * SH * 4);
    return { hedefRT: rt, buf: tampon, rtW: SW, rtH: SH };
  }
  function kaynakBosaltPlanla() {
    if (bosaltTimer) clearTimeout(bosaltTimer);
    bosaltTimer = setTimeout(() => {
      bosaltTimer = 0;
      if (portreRaf || kademeRaf) { kaynakBosaltPlanla(); return; }
      rt?.dispose(); rt = null; tampon = null;
      rtK?.dispose(); rtK = null; tamponK = null;
      gunes.shadow.map?.dispose(); gunes.shadow.map = null;
      ssImg = null; ssW = 0; ssH = 0; ssCv.width = 1; ssCv.height = 1;
      if (tmpCv) { tmpCv.width = 1; tmpCv.height = 1; }
      noktaHavuz.length = 0; noktaSay = 0;
    }, 2500);
  }

  function hexToRgba(hex, alpha) {
    const h = String(hex || '#8cc8e6').replace('#', '').trim();
    const tam = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    const n = parseInt(tam, 16);
    if (Number.isNaN(n)) return `rgba(140,200,230,${alpha})`;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }

  // Göz yormayan Obsidyen Vitrin & yumuşak tema halesi arka planı
  function obsidyenZeminCiz(ctx, w, h, renkKod = '#8cc8e6') {
    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, w, h);

    // 1) Koyu obsidyen-lacivert radyal derinlik
    const rBaz = Math.max(w, h) * 0.72;
    const baz = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, rBaz);
    baz.addColorStop(0, '#121822');
    baz.addColorStop(0.58, '#090d14');
    baz.addColorStop(1, '#05070b');
    ctx.fillStyle = baz;
    ctx.fillRect(0, 0, w, h);

    // 2) Geminin tema renginde çok kısık, göz yormayan atmosferik arka hale
    ctx.save();
    ctx.translate(w * 0.5, h * 0.47);
    ctx.scale(1.08, 0.96);
    const hale = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.min(w, h) * 0.54);
    hale.addColorStop(0, hexToRgba(renkKod, 0.17));
    hale.addColorStop(0.62, hexToRgba(renkKod, 0.05));
    hale.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hale;
    ctx.fillRect(-w, -h, w * 2, h * 2);
    ctx.restore();

    // 3) Alt vitrin yüzeyinde çok hafif yatay yansıma parıltısı
    ctx.save();
    ctx.translate(w * 0.5, h * 0.76);
    ctx.scale(1.35, 0.28);
    const yansima = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.34);
    yansima.addColorStop(0, hexToRgba(renkKod, 0.11));
    yansima.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = yansima;
    ctx.fillRect(-w, -h, w * 2, h * 2);
    ctx.restore();

    // 4) İnce üst ışık + yumuşak alt derinlik geçişi
    const dikey = ctx.createLinearGradient(0, 0, 0, h);
    dikey.addColorStop(0, 'rgba(255,255,255,0.025)');
    dikey.addColorStop(0.32, 'rgba(0,0,0,0)');
    dikey.addColorStop(1, 'rgba(0,0,0,0.40)');
    ctx.fillStyle = dikey;
    ctx.fillRect(0, 0, w, h);
  }

  function gorunurKutu(kok) {
    kutu.makeEmpty();
    noktaSay = 0;
    kok.updateMatrixWorld(true);
    (function gez(o) {
      if (!o.visible) return;
      if (o.isMesh && o.geometry) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        tmpKutu.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        kutu.union(tmpKutu);
        const pos = o.geometry.attributes?.position;
        if (pos && !o.isInstancedMesh && !o.isSkinnedMesh) {
          const adim = Math.max(1, Math.floor(pos.count / 340));
          for (let i = 0; i < pos.count; i += adim) {
            noktaAl().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          }
        } else {
          for (let k = 0; k < 8; k++) {
            noktaAl().set(
              k & 1 ? tmpKutu.max.x : tmpKutu.min.x,
              k & 2 ? tmpKutu.max.y : tmpKutu.min.y,
              k & 4 ? tmpKutu.max.z : tmpKutu.min.z
            );
          }
        }
      }
      for (const c of o.children) gez(c);
    })(kok);
    return kutu;
  }

  // Analitik ortografik kadraj: her gemiyi aynı sabit açıda (GEMI_ACI.dir) ve aynı tutarlı çerçeve oranında oturtur
  function kadrajla(asp, eksen = SABIT) {
    const { yon: SABIT_YON, sag: SABIT_SAG, ust: SABIT_UST } = eksen;
    let minS = 1e9, maxS = -1e9, minU = 1e9, maxU = -1e9, minD = 1e9, maxD = -1e9;
    for (let i = 0; i < noktaSay; i++) {
      const p = noktaHavuz[i];
      const s = p.dot(SABIT_SAG);
      const u = p.dot(SABIT_UST);
      const d = p.dot(SABIT_YON);
      if (s < minS) minS = s;
      if (s > maxS) maxS = s;
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (d < minD) minD = d;
      if (d > maxD) maxD = d;
    }
    if (minS > maxS) {
      // Yedek güvenlik (boş mesh durumunda GEMI_ACI varsayılanı)
      const g = GEMI_ACI.gorus;
      cam.left = -g * asp / 2; cam.right = g * asp / 2;
      cam.top = g / 2; cam.bottom = -g / 2;
      cam.updateProjectionMatrix();
      hedef.set(1.2, GEMI_ACI.hedefY, 0);
      cam.position.copy(hedef).addScaledVector(SABIT_YON, 420);
      cam.lookAt(hedef);
      return;
    }

    const en = Math.max(1, maxS - minS);
    const boy = Math.max(1, maxU - minU);
    // GEMI_ACI { gorus: 50.0, hedefY: 22.0 } oranıyla birebir eşleşen tutarlı doluluk:
    // dikeyde %82, yatayda en fazla %86 → hiçbir gemi ne küçücük kalır ne kenarlardan taşar
    const gorus = Math.max(boy / 0.82, (en / asp) / 0.86);

    const merkezS = (minS + maxS) / 2;
    const merkezU = (minU + maxU) / 2 + boy * 0.025;
    const merkezD = (minD + maxD) / 2;

    hedef
      .copy(SABIT_SAG).multiplyScalar(merkezS)
      .addScaledVector(SABIT_UST, merkezU)
      .addScaledVector(SABIT_YON, merkezD);

    cam.left = -gorus * asp / 2;
    cam.right = gorus * asp / 2;
    cam.top = gorus / 2;
    cam.bottom = -gorus / 2;
    cam.updateProjectionMatrix();

    cam.position.copy(hedef).addScaledVector(SABIT_YON, 420);
    cam.lookAt(hedef);
  }

  const g2d = hedefCanvas?.getContext('2d');
  if (hedefCanvas) hedefCanvas.style.cursor = 'default';

  function cizKare(hedefCtx, outW, outH, katalogMu, o = {}) {
    if (!anaGrup || !hedefCtx) return;
    const { hedefRT, buf, rtW, rtH } = rtAl(katalogMu);
    const eskiParent = anaGrup.parent;
    const eskiPos = anaGrup.position.clone();
    const eskiRot = anaGrup.rotation.clone();
    const eskiScale = anaGrup.scale.clone();
    const eskiVis = anaGrup.visible;

    sahne.add(anaGrup);
    anaGrup.visible = true;
    anaGrup.position.set(0, 0.25, 0);
    anaGrup.rotation.set(0, 0, 0);
    anaGrup.scale.setScalar(1);

    gorunurKutu(anaGrup);
    kadrajla(outW / outH, o.eksen);
    // Su çizgisinin ham çekimdeki piksel yüksekliği (kervan sahnesi gövdeyi buradan keser)
    const suY = (1 - _suV.set((kutu.min.x + kutu.max.x) / 2, 0.25, (kutu.min.z + kutu.max.z) / 2).project(cam).y) / 2 * rtH;

    const eskiRT = R.getRenderTarget();
    R.getClearColor(eskiClear);
    const eskiAlpha = R.getClearAlpha();

    R.setRenderTarget(hedefRT);
    R.setClearColor(0x000000, 0);
    R.clear(true, true, true);
    R.shadowMap.needsUpdate = true;
    R.render(sahne, cam);
    R.readRenderTargetPixels(hedefRT, 0, 0, rtW, rtH, buf);

    R.setClearColor(eskiClear, eskiAlpha);
    R.setRenderTarget(eskiRT);

    if (eskiParent) eskiParent.add(anaGrup);
    anaGrup.position.copy(eskiPos);
    anaGrup.rotation.copy(eskiRot);
    anaGrup.scale.copy(eskiScale);
    anaGrup.visible = eskiVis;

    if (ssW !== rtW || ssH !== rtH || !ssImg) {
      ssW = rtW; ssH = rtH;
      ssCv.width = rtW; ssCv.height = rtH;
      ssImg = ssCtx.createImageData(rtW, rtH);
    }
    const d = ssImg.data;
    const rowBytes = rtW * 4;
    for (let y = 0; y < rtH; y++) {
      const srcRow = (rtH - 1 - y) * rowBytes;
      const dstRow = y * rowBytes;
      d.set(buf.subarray(srcRow, srcRow + rowBytes), dstRow);
    }
    ssCtx.putImageData(ssImg, 0, 0);
    kaynakBosaltPlanla();
    if (o.ham) return suY;

    // 1) Göz yormayan Obsidyen Vitrin arka planı
    hedefCtx.save();
    hedefCtx.clearRect(0, 0, outW, outH);
    obsidyenZeminCiz(hedefCtx, outW, outH, o.renkKod || '#8cc8e6');

    // 2) 2× SSAA şeffaf gemi + yumuşak zemin temas gölgesi
    hedefCtx.imageSmoothingEnabled = true;
    hedefCtx.imageSmoothingQuality = 'high';
    hedefCtx.filter = 'drop-shadow(0 10px 14px rgba(0,0,0,0.58)) contrast(1.04) saturate(1.06)';
    hedefCtx.drawImage(ssCv, 0, 0, rtW, rtH, 0, 0, outW, outH);
    hedefCtx.filter = 'none';

    // 3) Kenarlarda çok hafif vitrin derinliği
    const gr = hedefCtx.createRadialGradient(outW * 0.5, outH * 0.48, outH * 0.42, outW * 0.5, outH * 0.5, outW * 0.72);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(3,5,9,0.34)');
    hedefCtx.fillStyle = gr;
    hedefCtx.fillRect(0, 0, outW, outH);
    hedefCtx.restore();
  }

  let sonPortreOpt = {};
  let portreRaf = 0;
  function guncelle(o) {
    if (o) sonPortreOpt = { ...o };
    if (portreRaf) return;
    portreRaf = requestAnimationFrame(() => {
      portreRaf = 0;
      const yId = sonPortreOpt?.yelken?.gorselId;
      const ciz = () => cizKare(g2d, W, H, false, {
        renkKod: '#d8b268',
        ...sonPortreOpt
      });
      if (yId) yelkenGorselHazirTek(yId).then(ciz);
      else ciz();
    });
  }

  const SADE_KAHVE_BOYA = { govde: '#6a3c1d', guverte: '#54321a', serit: '#b88946', susleme: '#d4a652', direk: '#362112' };
  const SADE_KETEN_YELKEN = {
    temelRenk: '#dfd4bc', amblem: '#dfd4bc', amblem2: '#dfd4bc',
    desen: 'sade', float: 0.22, tohum: 101
  };

  const katalog = {};
  const katalogImza = {};
  const saydam = {}; // aynı çekimin zeminsiz hâli (kervan pusu masası)
  const syCv = document.createElement('canvas');
  syCv.width = 230; syCv.height = 240;
  const syCtx = syCv.getContext('2d');
  const tmpCv = document.createElement('canvas');
  tmpCv.width = KW; tmpCv.height = KH;
  const tCtx = tmpCv.getContext('2d');

  // WebP tarayıcı desteği kontrolü (JPEG'den daha net ve hafif)
  const webpOk = (() => {
    try { return tmpCv.toDataURL('image/webp').startsWith('data:image/webp'); }
    catch { return false; }
  })();

  function modelStilHazirla(m) {
    const dna = m.armaDna ? { ...m.armaDna, govdeUzunluk: m.govdeUzunluk || m.armaDna.govdeUzunluk || 1 } : null;
    const gt = dna?.govdeTip ? GOVDE_TIPLERI.find(g => g.id === dna.govdeTip) : null;
    const boya = m.boya || dna?.boya || gt?.boya || SADE_KAHVE_BOYA;
    const yelken = m.varsayilanYelken
      ? {
          temelRenk: m.varsayilanYelken.temelRenk || '#2a1d14',
          amblem: m.varsayilanYelken.amblem || '#f0cf6a',
          amblem2: m.varsayilanYelken.amblem2 || '#fff2b0',
          desen: m.varsayilanYelken.desen || 'tac',
          paketId: m.varsayilanYelken.paketId,
          gorselId: m.varsayilanYelken.gorselId,
          float: m.varsayilanYelken.float ?? 0.04,
          tohum: 701
        }
      : SADE_KETEN_YELKEN;
    return {
      dna,
      boya,
      yelken,
      renkKod: m.renkKod || '#8cc8e6'
    };
  }

  function modelImzaHesapla(m, st) {
    return JSON.stringify([m.id, m.govdeUzunluk, m.renkKod, st.dna, st.boya, st.yelken]);
  }

  function tekModelCek(m, idx, gemiBoyaCb, armaDegisCb, hazirSt = null) {
    const st = hazirSt || modelStilHazirla(m, idx);
    if (tmpCv.width !== KW || tmpCv.height !== KH) { tmpCv.width = KW; tmpCv.height = KH; }
    armaDegisCb?.(st.dna || null);
    gemiBoyaCb?.(st.boya, st.yelken);
    cizKare(tCtx, KW, KH, true, st);
    katalog[m.id] = webpOk ? tmpCv.toDataURL('image/webp', 0.92) : tmpCv.toDataURL('image/jpeg', 0.92);
    katalogImza[m.id] = modelImzaHesapla(m, st);
    syCtx.clearRect(0, 0, syCv.width, syCv.height);
    syCtx.drawImage(ssCv, KSW * 0.2, 0, KSW * 0.6, KSH, 0, 0, syCv.width, syCv.height);
    saydam[m.id] = syCv.toDataURL(webpOk ? 'image/webp' : 'image/png', 0.92);
    armaDegisCb?.('__geri__');
    gemiBoyaCb?.(null, null);
    // Kervan korsan sahnesi: yalnız istenince çekilir
    sahneCekiciKaydet(R, m.id, korsan => {
      const s = modelStilHazirla(m, idx);
      if (tmpCv.width !== KW || tmpCv.height !== KH) { tmpCv.width = KW; tmpCv.height = KH; }
      armaDegisCb?.(s.dna || null);
      gemiBoyaCb?.(korsan ? KORSAN_BOYA : s.boya, korsan ? KORSAN_YELKEN : s.yelken);
      const suY = cizKare(tCtx, KW, KH, true, { eksen: SAHNE, ham: true });
      armaDegisCb?.('__geri__');
      gemiBoyaCb?.(null, null);
      return gemiSprite(ssCv, suY, korsan);
    });
  }

  // Dışarıdaki herhangi bir tuvale de aynı sabit açıyla çizer
  function canliModelCiz(tuval, m, gemiBoyaCb, armaDegisCb) {
    if (!tuval || !m) return;
    const ctx = tuval.getContext('2d');
    if (!ctx) return;
    const st = modelStilHazirla(m, 0);
    armaDegisCb?.(st.dna || null);
    gemiBoyaCb?.(st.boya, st.yelken);
    cizKare(ctx, tuval.width, tuval.height, true, st);
    armaDegisCb?.('__geri__');
    gemiBoyaCb?.(null, null);
  }

  let kademeRaf = 0;
  let kademeToken = 0;

  // Her geminin GLB gövdesini ve yalnız o geminin yelkenini yükler; değişmeyen gemileri 0 ms'de atlayıp kare başına 1 yeni gemi çeker!
  function katalogUretKademeli(gemiBoyaCb, armaDegisCb, modeller = [], herAdimCb = null, bittiCb = null) {
    if (kademeRaf) { cancelAnimationFrame(kademeRaf); kademeRaf = 0; }
    const token = ++kademeToken;
    const liste = Array.isArray(modeller) && modeller.length ? modeller.slice() : [];
    let i = 0;

    const adim = async () => {
      kademeRaf = 0;
      if (token !== kademeToken) return;
      while (i < liste.length) {
        const m = liste[i];
        const st = modelStilHazirla(m, i);
        if (katalog[m.id] && katalogImza[m.id] === modelImzaHesapla(m, st)) {
          i++;
          continue;
        }
        const glbUrl = m?.armaDna?.glbGovde?.url;
        if (glbUrl) {
          try { await glbSahneAl(glbUrl); } catch {}
        }
        if (st.yelken?.gorselId) {
          try { await yelkenGorselHazirTek(st.yelken.gorselId); } catch {}
        }
        if (m?.armaDna?.kraliyetKalyonu) await kalyonDokuHazir(m.armaDna.kraliyetKalyonu);
        if (m?.armaDna?.celikRuzgar) await ruzgarDokuHazir(m.armaDna.celikRuzgar);
        if (m?.armaDna?.babaOlum) await babaOlumDokuHazir(m.armaDna.babaOlum);
        if (m?.armaDna?.glbGovde?.duzelt) await kalipDokuHazir();
        if (m?.armaDna?.buyukFirkateyn) await firkateynDokuHazir(m.armaDna.buyukFirkateyn);
        if (token !== kademeToken) return;
        tekModelCek(m, i, gemiBoyaCb, armaDegisCb, st);
        i++;
        herAdimCb?.(katalog, i, liste.length, m.id);
        if (i < liste.length) kademeRaf = requestAnimationFrame(() => { adim(); });
        else { kaynakBosaltPlanla(); bittiCb?.(katalog); }
        return;
      }
      kaynakBosaltPlanla();
      bittiCb?.(katalog);
    };

    kademeRaf = requestAnimationFrame(() => { adim(); });
    return katalog;
  }

  function katalogUret(gemiBoyaCb, armaDegisCb, modeller = []) {
    const liste = Array.isArray(modeller) ? modeller : [];
    liste.forEach((m, idx) => tekModelCek(m, idx, gemiBoyaCb, armaDegisCb));
    return katalog;
  }

  return { guncelle, canliModelCiz, katalogUret, katalogUretKademeli, katalog, saydam };
}
