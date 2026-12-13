import * as THREE from 'three';
import { denizKur } from './deniz.js';
import { GUNES, KAMERA_YON } from './sahne.js';
import { GOVDE_TIPLERI } from './gemi.js';

// Birebir Oyun İçi 2.5D Ortografik (55°) Koyu Lagün Denizi Gemi Stüdyosu!
// Gemi Oluşturma Simülasyonu ve ana oyunla 1:1 aynı deniz shader'ı, kostik halkalar, gerçek güneş gölgesi ve 2.5D açı —
// sadece daha yakından ve yüksek çözünürlükte (840×540) çekilir!
export function portreKur(R, anaGrup, hedefCanvas) {
  const W = hedefCanvas?.width || 560, H = hedefCanvas?.height || 440;
  const KW = 512, KH = 330; // Hızlı 0-takılmalı 2.5D oyun içi gemi kartı önizlemesi!
  const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
  const rtK = new THREE.WebGLRenderTarget(KW, KH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });

  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x135064);

  // Oyunla birebir aynı ışıklandırma + suya gerçek gemi gölgesi!
  const hemi = new THREE.HemisphereLight(0xf2f9ff, 0x245566, .98 * Math.PI); sahne.add(hemi);
  const gunes = new THREE.DirectionalLight(0xfff3dc, 1.42 * Math.PI);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(512, 512);
  Object.assign(gunes.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 180 });
  gunes.shadow.bias = -.0004;
  gunes.shadow.normalBias = .03;
  gunes.position.copy(GUNES).multiplyScalar(75);
  gunes.target.position.set(0, 0, 0);
  sahne.add(gunes, gunes.target);

  // Birebir oyun içi Koyu Lagün deniz shader'ı + gölge düzlemi!
  const deniz = denizKur(sahne);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1200);

  const tampon = new Uint8Array(W * H * 4);
  const tamponK = new Uint8Array(KW * KH * 4);
  const g2d = hedefCanvas?.getContext('2d');
  const imgData = g2d ? g2d.createImageData(W, H) : null;

  function cizKare(tuvalCtx, tuvalImg, w, h, hedefRT, buf, o = {}) {
    if (!anaGrup || !tuvalCtx || !tuvalImg) return;
    const eskiParent = anaGrup.parent;
    const eskiPos = anaGrup.position.clone();
    const eskiRot = anaGrup.rotation.clone();
    const eskiScale = anaGrup.scale.clone();
    const eskiVis = anaGrup.visible;

    // Birebir oyun içi 55° 2.5D ortografik kamera — yakın yüksek çözünürlüklü kadraj!
    const gorus = o.gorus ?? 44;
    const asp = w / h;
    cam.top = gorus / 2;
    cam.bottom = -gorus / 2;
    cam.left = -gorus * asp / 2;
    cam.right = gorus * asp / 2;
    cam.updateProjectionMatrix();

    const bakY = o.bakY ?? 4.8;
    const bakX = o.bakX ?? 0;
    const bakZ = o.bakZ ?? 0;
    cam.position.set(bakX, bakY, bakZ).addScaledVector(KAMERA_YON, 420);
    cam.lookAt(bakX, bakY, bakZ);

    deniz.guncelle(o.zaman ?? 4.2, cam, 0, 0);

    sahne.add(anaGrup);
    anaGrup.visible = true;
    anaGrup.position.set(0, .35, 0);
    // İkonik 2.5D çapraz pruva duruşu (tüm direkler, yelken kavisi, gövde lumbozları & su gölgesi net görünür!)
    anaGrup.rotation.set(0, o.rotY ?? -.78, 0);
    anaGrup.scale.setScalar(o.olcek ?? 1);

    const eskiRT = R.getRenderTarget();
    R.setRenderTarget(hedefRT);
    R.clear(true, true, true);
    R.render(sahne, cam);
    R.readRenderTargetPixels(hedefRT, 0, 0, w, h, buf);
    R.setRenderTarget(eskiRT);

    if (eskiParent) eskiParent.add(anaGrup);
    anaGrup.position.copy(eskiPos);
    anaGrup.rotation.copy(eskiRot);
    anaGrup.scale.copy(eskiScale);
    anaGrup.visible = eskiVis;

    const d = tuvalImg.data;
    for (let y = 0; y < h; y++) {
      const srcRow = (h - 1 - y) * w * 4;
      const dstRow = y * w * 4;
      for (let x = 0; x < w * 4; x++) d[dstRow + x] = buf[srcRow + x];
    }
    tuvalCtx.putImageData(tuvalImg, 0, 0);

    // Çok hafif sinematik kenar vinyeti (gerçek lagün suyunu bozmadan derinlik verir)
    const gr = tuvalCtx.createRadialGradient(w / 2, h / 2, h * .34, w / 2, h / 2, w * .66);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(5,16,22,.46)');
    tuvalCtx.fillStyle = gr;
    tuvalCtx.fillRect(0, 0, w, h);
  }

  function guncelle(o) {
    cizKare(g2d, imgData, W, H, rt, tampon, {
      gorus: o?.gorus ?? 46,
      bakY: o?.bakY ?? 5.4,
      rotY: -.78,
      olcek: 1.0,
      zaman: 4.2,
      ...(o || {})
    });
  }

  // Tüm Gemi Modelleri: Doğal kahverengi ahşap gövde + özel yelkensiz sade keten yelkenle birebir 2.5D oyun içi yakın yüksek çözünürlüklü çekim!
  const SADE_KAHVE_BOYA = { govde: '#6a3c1d', guverte: '#54321a', serit: '#b88946', susleme: '#d4a652', direk: '#362112' };
  const SADE_KETEN_YELKEN = {
    temelRenk: '#dfd4bc', amblem: '#dfd4bc', amblem2: '#dfd4bc',
    desen: 'sade', float: 0.22, tohum: 101
  };

  const katalog = {};
  const tmpCv = document.createElement('canvas');
  tmpCv.width = KW; tmpCv.height = KH;
  const tCtx = tmpCv.getContext('2d');
  const tImg = tCtx.createImageData(KW, KH);

  const temelStiller = {
    salopa: { gorus: 40, bakY: 4.1, rotY: -.78, olcek: 0.98, zaman: 3.1, boya: { ...SADE_KAHVE_BOYA } },
    korvet: { gorus: 43, bakY: 4.5, rotY: -.74, olcek: 1.06, zaman: 5.4, boya: { govde: '#5e3318', guverte: '#4a2915', serit: '#cfa042', susleme: '#e5b84c', direk: '#2c190d' } },
    kalyon: { gorus: 47, bakY: 5.0, rotY: -.80, olcek: 1.14, zaman: 7.8, boya: { govde: '#552d15', guverte: '#422413', serit: '#d8a846', susleme: '#f0c45c', direk: '#27150a' } },
    buyuk_firkateyn: { gorus: 54, bakY: 6.2, rotY: -.76, olcek: 1.22, zaman: 10.2, boya: { govde: '#4d2612', guverte: '#3c1f10', serit: '#e6b842', susleme: '#ffd468', direk: '#221208' } },
    dogu_firkateyn: { gorus: 68, bakY: 8.2, rotY: -.74, olcek: 1.24, zaman: 12.6, boya: { govde: '#582c14', guverte: '#452312', serit: '#eab846', susleme: '#ffd872', direk: '#26140a' } }
  };

  function tekModelCek(m, idx, gemiBoyaCb, armaDegisCb) {
    const baz = temelStiller[m.id];
    const dna = m.armaDna ? { ...m.armaDna, govdeUzunluk: m.govdeUzunluk || m.armaDna.govdeUzunluk || 1 } : null;
    const gt = dna?.govdeTip ? GOVDE_TIPLERI.find(g => g.id === dna.govdeTip) : null;
    const yOlcek = dna?.yelkenOlcek || 1;
    const mOlcek = Math.min(1.26, m.olcek || baz?.olcek || 1.16);
    const st = baz
      ? { ...baz, armaDna: dna }
      : {
          gorus: Math.round(52 + (yOlcek - 1) * 34 + (mOlcek - 1) * 20),
          bakY: +(6.2 + (yOlcek - 1) * 4.4).toFixed(1),
          rotY: -.76,
          olcek: mOlcek,
          zaman: 4.2 + idx * 1.9,
          boya: m.boya || dna?.boya || gt?.boya || { govde: '#2a221c', guverte: '#3a2d22', serit: '#e6b846', susleme: '#ffd872', direk: '#1c1612' },
          armaDna: dna
        };
    const yelken = m.varsayilanYelken
      ? { temelRenk: m.varsayilanYelken.temelRenk || '#2a1d14', amblem: m.varsayilanYelken.amblem || '#f0cf6a', amblem2: m.varsayilanYelken.amblem2 || '#fff2b0', desen: m.varsayilanYelken.desen || 'tac', paketId: m.varsayilanYelken.paketId, gorselId: m.varsayilanYelken.gorselId, float: m.varsayilanYelken.float ?? 0.04, tohum: 701 }
      : SADE_KETEN_YELKEN;

    armaDegisCb?.(st.armaDna || null);
    gemiBoyaCb?.(st.boya, yelken);
    cizKare(tCtx, tImg, KW, KH, rtK, tamponK, st);
    katalog[m.id] = tmpCv.toDataURL('image/jpeg', .88);
    armaDegisCb?.('__geri__');
    gemiBoyaCb?.(null, null);
  }

  let kademeRaf = 0;
  let kademeToken = 0;
  // Kare başına 1 gemi çekerek sıfır takılmayla Tersane kataloğunu doldurur!
  function katalogUretKademeli(gemiBoyaCb, armaDegisCb, modeller = [], herAdimCb = null, bittiCb = null) {
    if (kademeRaf) { cancelAnimationFrame(kademeRaf); kademeRaf = 0; }
    const token = ++kademeToken;
    const liste = Array.isArray(modeller) && modeller.length ? modeller.slice() : Object.keys(temelStiller).map(id => ({ id }));
    let i = 0;
    const adim = () => {
      kademeRaf = 0;
      if (token !== kademeToken) return;
      if (i >= liste.length) { bittiCb?.(katalog); return; }
      tekModelCek(liste[i], i, gemiBoyaCb, armaDegisCb);
      i++;
      herAdimCb?.(katalog, i, liste.length);
      if (i < liste.length) kademeRaf = requestAnimationFrame(adim);
      else bittiCb?.(katalog);
    };
    kademeRaf = requestAnimationFrame(adim);
    return katalog;
  }

  function katalogUret(gemiBoyaCb, armaDegisCb, modeller = []) {
    const liste = Array.isArray(modeller) && modeller.length ? modeller : Object.keys(temelStiller).map(id => ({ id }));
    liste.forEach((m, idx) => tekModelCek(m, idx, gemiBoyaCb, armaDegisCb));
    return katalog;
  }

  return { guncelle, katalogUret, katalogUretKademeli, katalog };
}
