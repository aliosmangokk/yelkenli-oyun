import * as THREE from 'three';

// Envanter sol üstündeki sabit 3/4 açılı Gemi Portresi + 4 Gemi Modeli için atmosferik 3D stüdyo ikon/vitrin üreticisi!
// Her gemi sınıfı kendi dramatik atmosferi, ufuk ışığı, sis derinliği ve siluetiyle 1 kez (0 FPS maliyetle) fotoğraflanır.
export function portreKur(R, anaGrup, hedefCanvas) {
  const W = hedefCanvas?.width || 560, H = hedefCanvas?.height || 440;
  const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x11252e);

  const hemi = new THREE.HemisphereLight(0xf2f8ff, 0x1c3a44, 1.05); sahne.add(hemi);
  const l1 = new THREE.DirectionalLight(0xfff1d6, 1.45); l1.position.set(-22, 28, 24); sahne.add(l1);
  const l2 = new THREE.DirectionalLight(0x7cc8e0, .55); l2.position.set(24, 12, -18); sahne.add(l2);

  const suMat = new THREE.MeshStandardMaterial({ color: 0x184e5e, roughness: .42, metalness: .12 });
  const su = new THREE.Mesh(new THREE.CircleGeometry(64, 40), suMat);
  su.rotation.x = -Math.PI / 2; su.position.y = -.35; sahne.add(su);

  // Sabit 3/4 kahraman açısı kamerası — geminin tamamı (en üst bayraktan pruva/kıça kadar) kutuya rahatça sığar!
  const cam = new THREE.PerspectiveCamera(31, W / H, .5, 220);
  cam.position.set(24.5, 17.2, 33.5);
  cam.lookAt(.6, 7.6, 0);

  const tampon = new Uint8Array(W * H * 4);
  const g2d = hedefCanvas?.getContext('2d');
  const imgData = g2d ? g2d.createImageData(W, H) : null;

  function cizKare(tuvalCtx, tuvalImgData, o = {}) {
    if (!anaGrup || !tuvalCtx || !tuvalImgData) return;
    const eskiParent = anaGrup.parent;
    const eskiPos = anaGrup.position.clone();
    const eskiRot = anaGrup.rotation.clone();
    const eskiScale = anaGrup.scale.clone();
    const eskiVis = anaGrup.visible;

    sahne.background.setHex(o.bg ?? 0x11252e);
    suMat.color.setHex(o.su ?? 0x184e5e);
    l1.color.setHex(o.l1 ?? 0xfff1d6); l1.intensity = o.l1i ?? 1.45;
    l2.color.setHex(o.l2 ?? 0x7cc8e0); l2.intensity = o.l2i ?? .55;

    const cPos = o.camPos || [24.5, 17.2, 33.5];
    const cLook = o.camLook || [.6, 7.6, 0];
    cam.position.set(cPos[0], cPos[1], cPos[2]);
    cam.lookAt(cLook[0], cLook[1], cLook[2]);

    sahne.add(anaGrup);
    anaGrup.visible = true;
    anaGrup.position.set(0, 0, 0);
    anaGrup.rotation.set(0, o.rotY ?? .24, 0);
    anaGrup.scale.setScalar(o.olcek ?? 1);

    const eskiRT = R.getRenderTarget();
    R.setRenderTarget(rt);
    R.clear();
    R.render(sahne, cam);
    R.readRenderTargetPixels(rt, 0, 0, W, H, tampon);
    R.setRenderTarget(eskiRT);

    if (eskiParent) eskiParent.add(anaGrup);
    anaGrup.position.copy(eskiPos);
    anaGrup.rotation.copy(eskiRot);
    anaGrup.scale.copy(eskiScale);
    anaGrup.visible = eskiVis;

    const d = tuvalImgData.data;
    for (let y = 0; y < H; y++) {
      const srcRow = (H - 1 - y) * W * 4;
      const dstRow = y * W * 4;
      for (let x = 0; x < W * 4; x++) d[dstRow + x] = tampon[srcRow + x];
    }
    tuvalCtx.putImageData(tuvalImgData, 0, 0);

    // Atmosferik derinlik: ufuk parıltısı + sinematik vinyet + gizemli ışık huzmesi
    if (o.ufuk) {
      tuvalCtx.save();
      tuvalCtx.globalCompositeOperation = 'screen';
      const uGr = tuvalCtx.createRadialGradient(W * (o.ux ?? .68), H * (o.uy ?? .34), 8, W * (o.ux ?? .68), H * (o.uy ?? .34), W * .52);
      uGr.addColorStop(0, o.ufuk); uGr.addColorStop(.5, o.ufuk2 || 'rgba(0,0,0,0)'); uGr.addColorStop(1, 'rgba(0,0,0,0)');
      tuvalCtx.fillStyle = uGr;
      tuvalCtx.fillRect(0, 0, W, H);
      tuvalCtx.restore();
    }
    const gr = tuvalCtx.createRadialGradient(W / 2, H / 2, H * .30, W / 2, H / 2, W * .62);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, o.vinyet || 'rgba(6,5,4,.68)');
    tuvalCtx.fillStyle = gr;
    tuvalCtx.fillRect(0, 0, W, H);
  }

  function guncelle(o) {
    cizKare(g2d, imgData, o);
  }

  // Gemi Modelleri için benzersiz atmosferik, derinlikli & merak uyandıran 3D stüdyo vitrin fotoğrafları üretir!
  const katalog = {};
  function katalogUret(gemiBoyaCb, armaDegisCb) {
    const tmpCv = document.createElement('canvas');
    tmpCv.width = W; tmpCv.height = H;
    const tCtx = tmpCv.getContext('2d');
    const tImg = tCtx.createImageData(W, H);

    const stiller = {
      salopa: {
        bg: 0x0f2730, su: 0x164a58, l1: 0xffe9c2, l1i: 1.35, l2: 0x6ab4c8, l2i: .5,
        camPos: [26, 17, 36], camLook: [.4, 7.2, 0], rotY: .26, olcek: .92,
        ufuk: 'rgba(255,214,140,.28)', ufuk2: 'rgba(95,180,195,.08)',
        boya: { govde: '#6a3c1d', guverte: '#54321a', serit: '#946a38', susleme: '#b88b4a', direk: '#362112' }
      },
      korvet: {
        bg: 0x241612, su: 0x1e3844, l1: 0xffa858, l1i: 1.65, l2: 0x58a2c8, l2i: .6,
        camPos: [24, 15.5, 32], camLook: [.8, 7.4, 0], rotY: .36, olcek: 1.0,
        ufuk: 'rgba(255,148,66,.38)', ufuk2: 'rgba(180,72,36,.12)',
        boya: { govde: '#4c2614', guverte: '#3e2012', serit: '#e0a938', susleme: '#f2c862', direk: '#231309' }
      },
      kalyon: {
        bg: 0x091628, su: 0x0d324c, l1: 0x9ce2ff, l1i: 1.55, l2: 0x4288c8, l2i: .9,
        camPos: [22.5, 16, 30.5], camLook: [.5, 7.8, 0], rotY: .22, olcek: 1.08,
        ufuk: 'rgba(110,224,255,.36)', ufuk2: 'rgba(42,110,195,.14)', ux: .32, uy: .28,
        boya: { govde: '#182b48', guverte: '#24354c', serit: '#7ed8ff', susleme: '#bfe8ff', direk: '#141a24' }
      },
      buyuk_firkateyn: {
        bg: 0x1a0e0a, su: 0x142c36, l1: 0xffd268, l1i: 1.85, l2: 0xff6e38, l2i: .75,
        camPos: [21, 14.5, 29], camLook: [.7, 8.2, 0], rotY: .30, olcek: 1.14,
        ufuk: 'rgba(255,216,102,.46)', ufuk2: 'rgba(220,88,32,.18)', ux: .52, uy: .26, vinyet: 'rgba(10,4,2,.72)',
        boya: { govde: '#231618', guverte: '#322018', serit: '#ffd25a', susleme: '#ffe284', direk: '#160f0d' }
      },
      dogu_firkateyn: {
        bg: 0x160c08, su: 0x102a34, l1: 0xffcf70, l1i: 1.95, l2: 0xff8442, l2i: .85,
        camPos: [30, 19.5, 43], camLook: [.8, 10.8, 0], rotY: .34, olcek: 1.0,
        ufuk: 'rgba(255,194,76,.48)', ufuk2: 'rgba(220,90,32,.20)', ux: .58, uy: .24, vinyet: 'rgba(8,4,2,.68)',
        boya: { govde: '#121417', guverte: '#1b1e23', serit: '#d2a238', susleme: '#ebb94a', direk: '#0d0f12' },
        yelken: { gorselId: 'obsidyen_anka', temelRenk: '#171b22', amblem: '#ffbe2e', amblem2: '#ffe98a', desen: 'gunes', float: 0.04, tohum: 701 },
        armaDna: { direkTip: '3', kat: 2, kesim: 'yelpaze', yanKanat: 'yok', pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.40, kavis: 1.30, egimDeg: 6 }
      }
    };

    for (const [id, st] of Object.entries(stiller)) {
      if (st.armaDna) armaDegisCb?.(st.armaDna);
      else armaDegisCb?.(null);
      gemiBoyaCb?.(st.boya, st.yelken || null);
      cizKare(tCtx, tImg, st);
      katalog[id] = tmpCv.toDataURL('image/jpeg', .88);
    }
    armaDegisCb?.('__geri__');
    gemiBoyaCb?.(null, null); // oyuncunun gerçek gövde & yelkenine geri dön!
    return katalog;
  }

  // 5 Kademeli Yelken Float Vitrini: oyuncunun AKTİF gemisini her Float kademesi için canlı fotoğraflar!
  function floatVitriniUret(yelkenListesi, siyahBoya, uygulaCb, ekOpt = null) {
    const tmpCv = document.createElement('canvas');
    tmpCv.width = W; tmpCv.height = H;
    const tCtx = tmpCv.getContext('2d');
    const tImg = tCtx.createImageData(W, H);
    const sonuclar = [];
    const opt = {
      bg: 0x0e1c24, su: 0x154452, l1: 0xfff4df, l1i: 1.62, l2: 0x8ad0e8, l2i: .68,
      camPos: ekOpt?.camPos || [24.2, 16.5, 32.8], camLook: ekOpt?.camLook || [.5, 7.6, 0], rotY: .26, olcek: 1.02,
      ufuk: 'rgba(255,222,160,.22)', ufuk2: 'rgba(65,155,175,.08)', ux: .55, uy: .30, vinyet: 'rgba(6,8,10,.56)'
    };
    for (const y of yelkenListesi) {
      uygulaCb?.(siyahBoya, y);
      cizKare(tCtx, tImg, opt);
      sonuclar.push(tmpCv.toDataURL('image/jpeg', .88));
    }
    uygulaCb?.(null, null); // mevcut gövde & yelkene geri dön
    return sonuclar;
  }

  return { guncelle, katalogUret, floatVitriniUret, katalog };
}
