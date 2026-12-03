import * as THREE from 'three';

// AAA 3D Gemi Stüdyo Fotoğrafçısı:
// Şeffaf WebGL gemi render'ını dramatik gün batımı / fırtına / altın ufuk gökyüzü, yansıyan dalgalar ve
// alçak kahraman kamera açısıyla birleştirerek her gemiyi heybetli ve heyecan verici gösterir!
// Katalogdaki tüm gemiler doğal kahverengi ahşap gövde + özel yelkensiz sade keten yelkenle fotoğraflanır.
export function portreKur(R, anaGrup, hedefCanvas) {
  const W = hedefCanvas?.width || 560, H = hedefCanvas?.height || 440;
  const KW = 760, KH = 440; // Geniş sinematik gemi vitrini çözünürlüğü!
  const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
  const rtK = new THREE.WebGLRenderTarget(KW, KH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });

  const sahne = new THREE.Scene();
  sahne.background = null; // Şeffaf fon → arkada zengin dramatik gökyüzü & okyanus tablosu!

  const hemi = new THREE.HemisphereLight(0xfff5e4, 0x163442, 1.15); sahne.add(hemi);
  const l1 = new THREE.DirectionalLight(0xffeed0, 1.85); l1.position.set(-20, 24, 28); sahne.add(l1);
  const l2 = new THREE.DirectionalLight(0x70c6e8, .85); l2.position.set(28, 12, -20); sahne.add(l2);
  const l3 = new THREE.DirectionalLight(0xffb458, .55); l3.position.set(6, 5, -30); sahne.add(l3); // Arka dramatik rim ışığı!

  const cam = new THREE.PerspectiveCamera(30, W / H, .5, 240);
  const tampon = new Uint8Array(W * H * 4);
  const tamponK = new Uint8Array(KW * KH * 4);

  const g2d = hedefCanvas?.getContext('2d');
  const tmpGemiCv = document.createElement('canvas');
  tmpGemiCv.width = W; tmpGemiCv.height = H;
  const tmpGemiCtx = tmpGemiCv.getContext('2d');
  const tmpGemiImg = tmpGemiCtx.createImageData(W, H);

  const tmpKatCv = document.createElement('canvas');
  tmpKatCv.width = KW; tmpKatCv.height = KH;
  const tmpKatCtx = tmpKatCv.getContext('2d');
  const tmpKatImg = tmpKatCtx.createImageData(KW, KH);

  // Sinematik Gökyüzü, Güneş/Ay Huzmesi & Yansıyan Okyanus Fonunu Çizer (0 FPS yükü — 1 kez çizilir!)
  function fonCiz(ctx, w, h, o = {}) {
    const ufukY = h * (o.ufukY ?? .64);

    // 1) Dramatik Gökyüzü Gradyanı
    const gok = ctx.createLinearGradient(0, 0, 0, ufukY);
    gok.addColorStop(0, o.gok1 || '#081520');
    gok.addColorStop(.55, o.gok2 || '#143344');
    gok.addColorStop(1, o.gok3 || '#2a5662');
    ctx.fillStyle = gok;
    ctx.fillRect(0, 0, w, ufukY + 2);

    // 2) Ufuk Güneş / Fırtına Işık Patlaması + Işık Huzmeleri
    const gx = w * (o.ux ?? .64), gy = ufukY * (o.uy ?? .82);
    const pat = ctx.createRadialGradient(gx, gy, 6, gx, gy, w * .62);
    pat.addColorStop(0, o.ufuk || 'rgba(255,214,132,.62)');
    pat.addColorStop(.32, o.ufuk2 || 'rgba(225,138,62,.24)');
    pat.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, ufukY + 40);

    // Volümetrik bulut katmanları (derinlik hissi!)
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const bx = w * (.12 + i * .16), by = ufukY * (.28 + (i % 3) * .18);
      const br = w * (.18 + (i % 2) * .09);
      const bGr = ctx.createRadialGradient(bx, by, 4, bx, by, br);
      bGr.addColorStop(0, o.bulut || 'rgba(255,232,190,.10)');
      bGr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bGr;
      ctx.beginPath(); ctx.ellipse(bx, by, br, br * .34, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 3) Derin Okyanus Suyu Gradyanı
    const deniz = ctx.createLinearGradient(0, ufukY, 0, h);
    deniz.addColorStop(0, o.su1 || '#195668');
    deniz.addColorStop(.45, o.su2 || '#0e3645');
    deniz.addColorStop(1, o.su3 || '#061822');
    ctx.fillStyle = deniz;
    ctx.fillRect(0, ufukY, w, h - ufukY);

    // 4) Ufuk Çizgisi Işıltısı & Suda Parlayan Altın/Gümüş Dalga Yansımaları
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const ufCizgi = ctx.createLinearGradient(0, ufukY - 3, 0, ufukY + 12);
    ufCizgi.addColorStop(0, 'rgba(0,0,0,0)');
    ufCizgi.addColorStop(.35, o.ufuk || 'rgba(255,220,145,.45)');
    ufCizgi.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ufCizgi;
    ctx.fillRect(0, ufukY - 3, w, 15);

    // Su yüzeyinde perspektif dalga pırıltıları
    for (let i = 0; i < 24; i++) {
      const k = i / 24;
      const y = ufukY + 4 + Math.pow(k, 1.45) * (h - ufukY - 12);
      const gen = (18 + k * 95) * (.75 + (i % 3) * .25);
      const x = gx + Math.sin(i * 2.1) * (24 + k * 140) - gen / 2;
      ctx.fillStyle = o.yansima || `rgba(255,228,168,${(.24 - k * .14).toFixed(3)})`;
      ctx.fillRect(x, y, gen, 1.2 + k * 2.2);
    }
    ctx.restore();
  }

  function cizKare(tuvalCtx, w, h, hedefRT, buf, gemiCv, gemiCtx, gemiImg, o = {}) {
    if (!anaGrup || !tuvalCtx) return;
    const eskiParent = anaGrup.parent;
    const eskiPos = anaGrup.position.clone();
    const eskiRot = anaGrup.rotation.clone();
    const eskiScale = anaGrup.scale.clone();
    const eskiVis = anaGrup.visible;

    l1.color.setHex(o.l1 ?? 0xffeed0); l1.intensity = o.l1i ?? 1.85;
    l2.color.setHex(o.l2 ?? 0x70c6e8); l2.intensity = o.l2i ?? .85;
    l3.color.setHex(o.l3 ?? 0xffb458); l3.intensity = o.l3i ?? .55;

    cam.aspect = w / h;
    cam.fov = o.fov ?? 29;
    cam.updateProjectionMatrix();
    const cPos = o.camPos || [24.5, 11.2, 31.5];
    const cLook = o.camLook || [.5, 7.6, 0];
    cam.position.set(cPos[0], cPos[1], cPos[2]);
    cam.lookAt(cLook[0], cLook[1], cLook[2]);

    sahne.add(anaGrup);
    anaGrup.visible = true;
    anaGrup.position.set(0, 0, 0);
    anaGrup.rotation.set(0, o.rotY ?? .34, 0);
    anaGrup.scale.setScalar(o.olcek ?? 1);

    const eskiRT = R.getRenderTarget();
    const eskiClear = R.getClearColor(new THREE.Color());
    const eskiAlpha = R.getClearAlpha();
    R.setRenderTarget(hedefRT);
    R.setClearColor(0x000000, 0);
    R.clear(true, true, true);
    R.render(sahne, cam);
    R.readRenderTargetPixels(hedefRT, 0, 0, w, h, buf);
    R.setClearColor(eskiClear, eskiAlpha);
    R.setRenderTarget(eskiRT);

    if (eskiParent) eskiParent.add(anaGrup);
    anaGrup.position.copy(eskiPos);
    anaGrup.rotation.copy(eskiRot);
    anaGrup.scale.copy(eskiScale);
    anaGrup.visible = eskiVis;

    // 1) Arka plana sinematik gökyüzü + okyanus + ışık huzmesi çiz
    fonCiz(tuvalCtx, w, h, o);

    // 2) Gemi gövdesinin altına yumuşak su gölgesi + pruva deniz köpüğü
    const suAltY = h * (o.ufukY ?? .64) + h * .16;
    const golge = tuvalCtx.createRadialGradient(w * .50, suAltY, 10, w * .50, suAltY, w * .34);
    golge.addColorStop(0, 'rgba(3,10,14,.62)');
    golge.addColorStop(.6, 'rgba(3,10,14,.24)');
    golge.addColorStop(1, 'rgba(3,10,14,0)');
    tuvalCtx.fillStyle = golge;
    tuvalCtx.beginPath(); tuvalCtx.ellipse(w * .50, suAltY, w * .34, h * .09, 0, 0, Math.PI * 2); tuvalCtx.fill();

    // 3) Şeffaf 3D gemiyi üstüne kusursuz kompozitle
    const d = gemiImg.data;
    for (let y = 0; y < h; y++) {
      const srcRow = (h - 1 - y) * w * 4;
      const dstRow = y * w * 4;
      for (let x = 0; x < w * 4; x++) d[dstRow + x] = buf[srcRow + x];
    }
    gemiCtx.putImageData(gemiImg, 0, 0);
    tuvalCtx.drawImage(gemiCv, 0, 0);

    // 4) Pruva su hattında ince beyaz deniz sisi / sprey parıltısı + sinematik vinyet
    tuvalCtx.save();
    tuvalCtx.globalCompositeOperation = 'screen';
    const sis = tuvalCtx.createRadialGradient(w * .52, suAltY + 4, 8, w * .52, suAltY + 4, w * .30);
    sis.addColorStop(0, 'rgba(195,244,252,.18)');
    sis.addColorStop(1, 'rgba(0,0,0,0)');
    tuvalCtx.fillStyle = sis;
    tuvalCtx.fillRect(0, suAltY - 35, w, 90);
    tuvalCtx.restore();

    const gr = tuvalCtx.createRadialGradient(w / 2, h * .46, h * .28, w / 2, h / 2, w * .64);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, o.vinyet || 'rgba(5,4,3,.64)');
    tuvalCtx.fillStyle = gr;
    tuvalCtx.fillRect(0, 0, w, h);
  }

  function guncelle(o) {
    cizKare(g2d, W, H, rt, tampon, tmpGemiCv, tmpGemiCtx, tmpGemiImg, {
      gok1: '#0a1a26', gok2: '#183f50', gok3: '#326670',
      su1: '#1a5c70', su2: '#0f3b4a', su3: '#071a24',
      ufuk: 'rgba(255,216,144,.48)', ufuk2: 'rgba(180,120,65,.18)',
      camPos: o?.camPos || [24.5, 11.6, 31.8], camLook: o?.camLook || [.5, 7.8, 0],
      rotY: .34, ...(o || {})
    });
  }

  // Tüm Gemi Modelleri: Doğal kahverengi ahşap gövde + özel yelkensiz sade keten yelkenle HEYBETLİ sinematik 3D portreler!
  const SADE_KAHVE_BOYA = { govde: '#6a3c1d', guverte: '#54321a', serit: '#b88946', susleme: '#d4a652', direk: '#362112' };
  const SADE_KETEN_YELKEN = {
    temelRenk: '#dfd4bc', amblem: '#dfd4bc', amblem2: '#dfd4bc',
    desen: 'sade', float: 0.22, tohum: 101
  };

  const katalog = {};
  function katalogUret(gemiBoyaCb, armaDegisCb) {
    const tmpCv = document.createElement('canvas');
    tmpCv.width = KW; tmpCv.height = KH;
    const tCtx = tmpCv.getContext('2d');

    const stiller = {
      salopa: {
        gok1: '#091c28', gok2: '#174052', gok3: '#3c6e72', su1: '#1c5e70', su2: '#0f3b4a', su3: '#061a24',
        ufuk: 'rgba(255,218,148,.48)', ufuk2: 'rgba(210,145,75,.16)', ux: .68, uy: .76, ufukY: .68,
        l1: 0xffe9c2, l1i: 1.28, l2: 0x72c8e0, l2i: .62, l3: 0xffc878, l3i: .32,
        camPos: [26.5, 12.2, 32.5], camLook: [.5, 5.2, 0], rotY: .36, olcek: .96, fov: 27,
        boya: { ...SADE_KAHVE_BOYA }, yelken: SADE_KETEN_YELKEN
      },
      korvet: {
        gok1: '#1c1014', gok2: '#42201b', gok3: '#8c4424', su1: '#2b4752', su2: '#152b36', su3: '#07121a',
        ufuk: 'rgba(255,152,72,.58)', ufuk2: 'rgba(220,76,34,.22)', ux: .70, uy: .78, ufukY: .68,
        l1: 0xffc88a, l1i: 1.35, l2: 0x64b0d4, l2i: .65, l3: 0xff8442, l3i: .38,
        camPos: [25.0, 11.8, 30.8], camLook: [.7, 5.4, 0], rotY: .42, olcek: 1.02, fov: 27,
        boya: { govde: '#6e3d1d', guverte: '#543018', serit: '#e0ae3e', susleme: '#f0c858', direk: '#301c0e' },
        yelken: SADE_KETEN_YELKEN
      },
      kalyon: {
        gok1: '#071222', gok2: '#112a4a', gok3: '#244f72', su1: '#164a66', su2: '#0b2c40', su3: '#05121e',
        ufuk: 'rgba(130,225,255,.52)', ufuk2: 'rgba(55,135,215,.22)', ux: .32, uy: .74, ufukY: .68,
        yansima: 'rgba(155,230,255,.22)',
        l1: 0xe6f4ff, l1i: 1.32, l2: 0x5ca8e6, l2i: .75, l3: 0x8ce2ff, l3i: .38,
        camPos: [23.8, 11.4, 29.5], camLook: [.5, 5.8, 0], rotY: .34, olcek: 1.08, fov: 27,
        boya: { govde: '#66381a', guverte: '#4d2b16', serit: '#dca848', susleme: '#f0c668', direk: '#2c190c' },
        yelken: SADE_KETEN_YELKEN
      },
      buyuk_firkateyn: {
        gok1: '#180d08', gok2: '#422214', gok3: '#965422', su1: '#244b58', su2: '#112c38', su3: '#061218',
        ufuk: 'rgba(255,216,108,.62)', ufuk2: 'rgba(235,112,38,.26)', ux: .55, uy: .78, ufukY: .68,
        l1: 0xffe2a4, l1i: 1.38, l2: 0xff9452, l2i: .65, l3: 0xffe49c, l3i: .42,
        camPos: [23.2, 11.2, 29.0], camLook: [.6, 6.2, 0], rotY: .38, olcek: 1.12, fov: 27,
        boya: { govde: '#623418', guverte: '#4a2814', serit: '#ebb948', susleme: '#ffd86e', direk: '#28150b' },
        yelken: SADE_KETEN_YELKEN
      },
      dogu_firkateyn: {
        gok1: '#1a0a08', gok2: '#4c1e12', gok3: '#b85a20', su1: '#264652', su2: '#122832', su3: '#061016',
        ufuk: 'rgba(255,204,88,.66)', ufuk2: 'rgba(235,88,28,.28)', ux: .62, uy: .76, ufukY: .70,
        l1: 0xffe0a6, l1i: 1.36, l2: 0xff924e, l2i: .66, l3: 0xffea9a, l3i: .38,
        camPos: [34.0, 14.8, 45.0], camLook: [.8, 8.2, 0], rotY: .40, olcek: 1.04, fov: 28,
        boya: { govde: '#6a381a', guverte: '#4e2a15', serit: '#edb948', susleme: '#ffdc74', direk: '#2a160b' },
        yelken: SADE_KETEN_YELKEN,
        armaDna: { direkTip: '3', kat: 2, kesim: 'yelpaze', yanKanat: 'yok', pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.40, kavis: 1.30, egimDeg: 6 }
      }
    };

    for (const [id, st] of Object.entries(stiller)) {
      if (st.armaDna) armaDegisCb?.(st.armaDna);
      else armaDegisCb?.(null);
      gemiBoyaCb?.(st.boya, st.yelken);
      cizKare(tCtx, KW, KH, rtK, tamponK, tmpKatCv, tmpKatCtx, tmpKatImg, st);
      katalog[id] = tmpCv.toDataURL('image/jpeg', .90);
    }
    armaDegisCb?.('__geri__');
    gemiBoyaCb?.(null, null);
    return katalog;
  }

  // Yelken sekmesindeki yarım boy dikey kartlar için: oyuncunun AKTİF gemisini her Float kademesi için canlı fotoğraflar!
  function floatVitriniUret(yelkenListesi, govdeBoya, uygulaCb, ekOpt = null) {
    const tmpCv = document.createElement('canvas');
    tmpCv.width = W; tmpCv.height = H;
    const tCtx = tmpCv.getContext('2d');
    const sonuclar = [];
    const opt = {
      gok1: '#0a1822', gok2: '#153848', gok3: '#2a5a66', su1: '#185468', su2: '#0d3444', su3: '#061620',
      ufuk: 'rgba(255,222,150,.42)', ufuk2: 'rgba(90,175,195,.16)', ux: .58, uy: .78,
      l1: 0xfff2dc, l1i: 1.85, l2: 0x8ad0e8, l2i: .82, l3: 0xffd088, l3i: .52,
      camPos: ekOpt?.camPos || [24.2, 11.4, 31.8], camLook: ekOpt?.camLook || [.5, 7.6, 0], rotY: .34, olcek: 1.02,
      vinyet: 'rgba(6,8,10,.52)'
    };
    for (const y of yelkenListesi) {
      uygulaCb?.(govdeBoya, y);
      cizKare(tCtx, W, H, rt, tampon, tmpGemiCv, tmpGemiCtx, tmpGemiImg, opt);
      sonuclar.push(tmpCv.toDataURL('image/jpeg', .88));
    }
    uygulaCb?.(null, null);
    return sonuclar;
  }

  return { guncelle, katalogUret, floatVitriniUret, katalog };
}
