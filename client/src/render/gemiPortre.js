import * as THREE from 'three';
import { denizKur } from './deniz.js';
import { GUNES } from './sahne.js';
import { GOVDE_TIPLERI, glbSahneAl, yelkenGorselleriHazir } from './gemi.js';
import { kalyonDokuHazir } from './kraliyetKalyonu.js';

// AAA Fırtına Güvertesi 3D Gemi Stüdyosu:
// - 2× Supersampling (SSAA) ile jilet keskinliğinde direk/halat/yelken kenarları (WebGL1/2 %100 uyumlu)
// - 19° kahraman 3/4 yan açı (pruva heykeli, top yuvaları, gövde eğrisi ve yelkenler birlikte parlar)
// - Atmosferik ufuk gökyüzü kubbesi + 3 noktalı sinematik ışık + gerçek deniz gölgesi
// - GLB ve yelken dokuları tamamen yüklenmeden çekim yapmaz (sıfır kırık/boş kart)
// - Gemim ve Market detay panelinde fareyle 360° döndürülebilir canlı önizleme
export function portreKur(R, anaGrup, hedefCanvas) {
  const W = hedefCanvas?.width || 560, H = hedefCanvas?.height || 440;
  // 2× SSAA iç çözünürlük (yüksek keskinlik, WebGL readPixels %100 güvenli)
  const SW = Math.min(1120, W * 2), SH = Math.min(880, H * 2);
  // Katalog kartları: 1280×800 SSAA → 640×400 (16:10) net WebP/JPEG çıktı
  const KSW = 1280, KSH = 800;
  const KW = 640, KH = 400;

  const rtOpt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat };
  const rt = new THREE.WebGLRenderTarget(SW, SH, rtOpt);
  const rtK = new THREE.WebGLRenderTarget(KSW, KSH, rtOpt);

  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x091f2c);
  sahne.fog = new THREE.FogExp2(0x102e3e, 0.00145);

  // Atmosferik Fırtına Güvertesi Gökyüzü Kubbesi (derin okyanus üst + altın ufuk parıltısı)
  const gokMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uUst: { value: new THREE.Color(0x05131d) },
      uOrta: { value: new THREE.Color(0x0f3246) },
      uUfuk: { value: new THREE.Color(0x285468) },
      uParilti: { value: new THREE.Color(0xe9bc72) },
      uGunesYon: { value: new THREE.Vector3(-0.62, 0.24, -0.74).normalize() }
    },
    vertexShader: `
      varying vec3 vYon;
      void main() {
        vYon = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uUst, uOrta, uUfuk, uParilti, uGunesYon;
      varying vec3 vYon;
      void main() {
        vec3 d = normalize(vYon);
        float h = clamp(d.y * 1.45, 0.0, 1.0);
        vec3 col = mix(uUfuk, uOrta, smoothstep(0.0, 0.28, h));
        col = mix(col, uUst, smoothstep(0.24, 0.85, h));
        float ufukBant = exp(-abs(d.y - 0.02) * 14.0);
        col += uParilti * ufukBant * 0.22;
        float gDot = max(dot(d, uGunesYon), 0.0);
        col += uParilti * pow(gDot, 10.0) * 0.30;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const gokKubbe = new THREE.Mesh(new THREE.SphereGeometry(620, 24, 16), gokMat);
  sahne.add(gokKubbe);

  // 3 Noktalı AAA Deniz Stüdyosu Işıklandırması
  const hemi = new THREE.HemisphereLight(0xeef7ff, 0x1a485e, 1.02 * Math.PI);
  sahne.add(hemi);

  const gunes = new THREE.DirectionalLight(0xfff2d6, 1.72 * Math.PI);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(1024, 1024);
  Object.assign(gunes.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 210 });
  gunes.shadow.bias = -0.00035;
  gunes.shadow.normalBias = 0.028;
  gunes.position.copy(GUNES).multiplyScalar(82);
  gunes.target.position.set(0, 0, 0);
  sahne.add(gunes, gunes.target);

  // Sıcak altın kenar (rim) ışığı: koyu abanoz ve zırhlı gövdeleri denizden jilet gibi ayırır
  const kenarAltin = new THREE.DirectionalLight(0xffd088, 1.28 * Math.PI);
  kenarAltin.position.set(-68, 28, -58);
  sahne.add(kenarAltin);

  // Serin turkuaz deniz sekme (fill) ışığı: gölge taraftaki top yuvaları ve oymaları okunur kılar
  const denizDolgu = new THREE.DirectionalLight(0x6ad0f2, 0.56 * Math.PI);
  denizDolgu.position.set(52, 14, 62);
  sahne.add(denizDolgu);

  // Gerçek oyun içi deniz shader'ı + su gölgesi
  const deniz = denizKur(sahne);

  // Varsayılan Kahraman 3/4 Açısı: 19° yükselme, -34° yatay (pruva sol-öne heybetle uzanır)
  const VARS_YUK = 19;
  const VARS_YAT = -34;
  const cam = new THREE.PerspectiveCamera(25, 1, 0.5, 1400);
  const cekimYon = new THREE.Vector3();
  const kutu = new THREE.Box3(), tmpKutu = new THREE.Box3(), kose = new THREE.Vector3();
  const noktalar = [];

  const ssCv = document.createElement('canvas');
  const ssCtx = ssCv.getContext('2d');
  let ssImg = null, ssW = 0, ssH = 0;

  function gorunurKutu(kok) {
    kutu.makeEmpty();
    noktalar.length = 0;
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
            noktalar.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
          }
        } else {
          for (let k = 0; k < 8; k++) {
            noktalar.push(new THREE.Vector3(
              k & 1 ? tmpKutu.max.x : tmpKutu.min.x,
              k & 2 ? tmpKutu.max.y : tmpKutu.min.y,
              k & 4 ? tmpKutu.max.z : tmpKutu.min.z
            ));
          }
        }
      }
      for (const c of o.children) gez(c);
    })(kok);
    return kutu;
  }

  function kadrajla(asp, yukDeg = VARS_YUK, yatDeg = VARS_YAT, doluluk = 0.85, yakin = 1) {
    cam.aspect = asp;
    cam.updateProjectionMatrix();
    const yuk = THREE.MathUtils.degToRad(Math.max(9, Math.min(54, yukDeg)));
    const yat = THREE.MathUtils.degToRad(yatDeg);
    cekimYon.set(Math.cos(yuk) * Math.cos(yat), Math.sin(yuk), Math.cos(yuk) * Math.sin(yat)).normalize();

    const hedef = kutu.getCenter(new THREE.Vector3());
    let mesafe = Math.max(18, kutu.getSize(kose).length() * 2.1);
    const PAY_X = Math.min(0.92, doluluk + 0.03);
    const PAY_Y = Math.min(0.88, doluluk);

    for (let i = 0; i < 5; i++) {
      cam.position.copy(hedef).addScaledVector(cekimYon, mesafe);
      cam.lookAt(hedef);
      cam.updateMatrixWorld(true);
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (let j = 0; j < noktalar.length; j++) {
        kose.copy(noktalar[j]).project(cam);
        if (kose.x < minX) minX = kose.x;
        if (kose.x > maxX) maxX = kose.x;
        if (kose.y < minY) minY = kose.y;
        if (kose.y > maxY) maxY = kose.y;
      }
      const sag = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
      const ust = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      const yariY = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * mesafe;
      const yariX = yariY * asp;
      // Hafif aşağı optik oturma (-0.025) → gemi su çizgisinde sağlam durur, bayrak tepesi nefes alır
      hedef.addScaledVector(sag, ((minX + maxX) / 2) * yariX);
      hedef.addScaledVector(ust, ((minY + maxY) / 2 + 0.025) * yariY);
      const oranX = ((maxX - minX) / 2) / PAY_X;
      const oranY = ((maxY - minY) / 2) / PAY_Y;
      mesafe *= Math.max(oranX, oranY, 0.25);
    }
    mesafe = Math.max(12, mesafe / Math.max(0.65, Math.min(1.6, yakin)));
    cam.position.copy(hedef).addScaledVector(cekimYon, mesafe);
    cam.lookAt(hedef);
    gokKubbe.position.copy(cam.position);
  }

  const tampon = new Uint8Array(SW * SH * 4);
  const tamponK = new Uint8Array(KSW * KSH * 4);
  const g2d = hedefCanvas?.getContext('2d');

  function cizKare(hedefCtx, outW, outH, hedefRT, buf, rtW, rtH, o = {}) {
    if (!anaGrup || !hedefCtx) return;
    const eskiParent = anaGrup.parent;
    const eskiPos = anaGrup.position.clone();
    const eskiRot = anaGrup.rotation.clone();
    const eskiScale = anaGrup.scale.clone();
    const eskiVis = anaGrup.visible;

    sahne.add(anaGrup);
    anaGrup.visible = true;
    anaGrup.position.set(0, 0.28, 0);
    anaGrup.rotation.set(0, 0, 0);
    anaGrup.scale.setScalar(1);

    gorunurKutu(anaGrup);
    kadrajla(
      outW / outH,
      o.yukDeg ?? VARS_YUK,
      o.yatDeg ?? VARS_YAT,
      o.doluluk ?? 0.85,
      o.yakin ?? 1
    );
    deniz.guncelle(o.zaman ?? 4.2, cam, 0, 0, 320, 520);

    const eskiRT = R.getRenderTarget();
    R.setRenderTarget(hedefRT);
    R.clear(true, true, true);
    R.render(sahne, cam);
    R.readRenderTargetPixels(hedefRT, 0, 0, rtW, rtH, buf);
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

    // 2× SSAA yumuşak küçültme + dengeli sinematik kontrast (çamurlaştırmadan parlak detay)
    hedefCtx.save();
    hedefCtx.imageSmoothingEnabled = true;
    hedefCtx.imageSmoothingQuality = 'high';
    hedefCtx.clearRect(0, 0, outW, outH);
    hedefCtx.filter = 'contrast(1.07) saturate(1.12) brightness(1.04)';
    hedefCtx.drawImage(ssCv, 0, 0, rtW, rtH, 0, 0, outW, outH);
    hedefCtx.filter = 'none';

    // Çok hafif sinematik kenar derinliği (gemi gövdesini karartmadan çerçeveler)
    const gr = hedefCtx.createRadialGradient(outW * 0.5, outH * 0.46, outH * 0.38, outW * 0.5, outH * 0.5, outW * 0.72);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(3,11,18,0.36)');
    hedefCtx.fillStyle = gr;
    hedefCtx.fillRect(0, 0, outW, outH);
    hedefCtx.restore();
  }

  // Etkileşimli 360° kamera durumu (Gemim portre tuvali için)
  let portreYat = VARS_YAT;
  let portreYuk = VARS_YUK;
  let portreYakin = 1;
  let sonPortreOpt = {};

  function guncelle(o) {
    if (o) sonPortreOpt = { ...o };
    cizKare(g2d, W, H, rt, tampon, SW, SH, {
      zaman: 4.2,
      yukDeg: portreYuk,
      yatDeg: portreYat,
      yakin: portreYakin,
      ...sonPortreOpt
    });
  }

  // Gemim tuvalinde doğrudan 360° sürükleme + yakınlaştırma + çift tıkla sıfırlama (rAF sınırlı → 0 readPixels taşması)
  if (hedefCanvas) {
    let surukle = false, sonX = 0, sonY = 0, portreRaf = 0;
    const zamanlaGuncelle = () => {
      if (portreRaf) return;
      portreRaf = requestAnimationFrame(() => { portreRaf = 0; guncelle(); });
    };
    hedefCanvas.style.cursor = 'grab';
    hedefCanvas.addEventListener('pointerdown', e => {
      surukle = true; sonX = e.clientX; sonY = e.clientY;
      hedefCanvas.style.cursor = 'grabbing';
      hedefCanvas.setPointerCapture?.(e.pointerId);
    });
    hedefCanvas.addEventListener('pointermove', e => {
      if (!surukle) return;
      const dx = e.clientX - sonX, dy = e.clientY - sonY;
      sonX = e.clientX; sonY = e.clientY;
      portreYat = (portreYat - dx * 0.55) % 360;
      portreYuk = Math.max(10, Math.min(50, portreYuk + dy * 0.35));
      zamanlaGuncelle();
    });
    const birak = () => { surukle = false; hedefCanvas.style.cursor = 'grab'; };
    hedefCanvas.addEventListener('pointerup', birak);
    hedefCanvas.addEventListener('pointercancel', birak);
    hedefCanvas.addEventListener('wheel', e => {
      e.preventDefault();
      portreYakin = Math.max(0.82, Math.min(1.42, portreYakin - Math.sign(e.deltaY) * 0.08));
      zamanlaGuncelle();
    }, { passive: false });
    hedefCanvas.addEventListener('dblclick', () => {
      portreYat = VARS_YAT; portreYuk = VARS_YUK; portreYakin = 1;
      zamanlaGuncelle();
    });
  }

  const SADE_KAHVE_BOYA = { govde: '#6a3c1d', guverte: '#54321a', serit: '#b88946', susleme: '#d4a652', direk: '#362112' };
  const SADE_KETEN_YELKEN = {
    temelRenk: '#dfd4bc', amblem: '#dfd4bc', amblem2: '#dfd4bc',
    desen: 'sade', float: 0.22, tohum: 101
  };

  const katalog = {};
  const tmpCv = document.createElement('canvas');
  tmpCv.width = KW; tmpCv.height = KH;
  const tCtx = tmpCv.getContext('2d');

  // WebP tarayıcı desteği kontrolü (JPEG'den daha net ve hafif)
  const webpOk = (() => {
    try { return tmpCv.toDataURL('image/webp').startsWith('data:image/webp'); }
    catch { return false; }
  })();

  function modelStilHazirla(m, idx = 0) {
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
      zaman: 3.6 + idx * 1.45,
      yukDeg: 19,
      yatDeg: -34,
      doluluk: 0.86
    };
  }

  function tekModelCek(m, idx, gemiBoyaCb, armaDegisCb) {
    const st = modelStilHazirla(m, idx);
    armaDegisCb?.(st.dna || null);
    gemiBoyaCb?.(st.boya, st.yelken);
    cizKare(tCtx, KW, KH, rtK, tamponK, KSW, KSH, st);
    katalog[m.id] = webpOk ? tmpCv.toDataURL('image/webp', 0.90) : tmpCv.toDataURL('image/jpeg', 0.90);
    armaDegisCb?.('__geri__');
    gemiBoyaCb?.(null, null);
  }

  // Dışarıdaki herhangi bir tuvale (örn. Market / Tüccar canlı 360° gemi vitrini) istenen modeli anlık çizer
  function canliModelCiz(tuval, m, gemiBoyaCb, armaDegisCb, kamera = {}) {
    if (!tuval || !m) return;
    const ctx = tuval.getContext('2d');
    if (!ctx) return;
    const st = modelStilHazirla(m, 0);
    armaDegisCb?.(st.dna || null);
    gemiBoyaCb?.(st.boya, st.yelken);
    cizKare(ctx, tuval.width, tuval.height, rtK, tamponK, KSW, KSH, {
      ...st,
      yukDeg: kamera.yukDeg ?? st.yukDeg,
      yatDeg: kamera.yatDeg ?? st.yatDeg,
      yakin: kamera.yakin ?? 1
    });
    armaDegisCb?.('__geri__');
    gemiBoyaCb?.(null, null);
  }

  let kademeRaf = 0;
  let kademeToken = 0;
  let yelkenHazir = false;
  yelkenGorselleriHazir(() => { yelkenHazir = true; });

  // Her geminin GLB gövdesini önceden kesin yükler, sonra kare başına 1 gemiyi 2× SSAA çekerek kataloğu doldurur!
  function katalogUretKademeli(gemiBoyaCb, armaDegisCb, modeller = [], herAdimCb = null, bittiCb = null) {
    if (kademeRaf) { cancelAnimationFrame(kademeRaf); kademeRaf = 0; }
    const token = ++kademeToken;
    const liste = Array.isArray(modeller) && modeller.length ? modeller.slice() : [];
    let i = 0;

    const adim = async () => {
      kademeRaf = 0;
      if (token !== kademeToken) return;
      if (i >= liste.length) { bittiCb?.(katalog); return; }
      const m = liste[i];
      const glbUrl = m?.armaDna?.glbGovde?.url;
      if (glbUrl) {
        try { await glbSahneAl(glbUrl); } catch {}
      }
      if (m?.armaDna?.kraliyetKalyonu) await kalyonDokuHazir(m.armaDna.kraliyetKalyonu); // Paladin'in gümüş dokuları inmeden kart çekilmez
      if (token !== kademeToken) return;
      tekModelCek(m, i, gemiBoyaCb, armaDegisCb);
      i++;
      herAdimCb?.(katalog, i, liste.length);
      if (i < liste.length) kademeRaf = requestAnimationFrame(() => { adim(); });
      else bittiCb?.(katalog);
    };

    const baslat = () => {
      if (token !== kademeToken) return;
      kademeRaf = requestAnimationFrame(() => { adim(); });
    };
    if (yelkenHazir) baslat();
    else {
      // Yelken görselleri 1.2 sn içinde hazır olursa bekle, aksi halde doğrudan devam et
      let basladi = false;
      const go = () => { if (!basladi) { basladi = true; baslat(); } };
      yelkenGorselleriHazir(go);
      setTimeout(go, 1200);
    }
    return katalog;
  }

  function katalogUret(gemiBoyaCb, armaDegisCb, modeller = []) {
    const liste = Array.isArray(modeller) ? modeller : [];
    liste.forEach((m, idx) => tekModelCek(m, idx, gemiBoyaCb, armaDegisCb));
    return katalog;
  }

  return { guncelle, canliModelCiz, katalogUret, katalogUretKademeli, katalog };
}
