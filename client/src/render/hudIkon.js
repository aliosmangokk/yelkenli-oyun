import * as THREE from 'three';
import demirUrl from '../assets/hud/demir.webp';
import zincirUrl from '../assets/hud/zincir.webp';
import alevUrl from '../assets/hud/alev.webp';
import mayinUrl from '../assets/hud/mayin.webp';

// Alt Bar İçin Sinematik Karanlık Yağlıboya / 3D PBR İkon Motoru:
// - Demir, Zincir, Alev, Mayın: Gerçek yüksek detaylı yağlıboya WebP sanat eserleri
// - Rüzgâr, Envanter, Tamir: Aynı karanlık obsidyen atmosfer + 3D PBR ışıklandırma & sis/kıvılcım efektleriyle 1 kez (0 FPS yükle) üretilir!
function sinematik3DIkonCiz(R, tip) {
  const S = 192;
  const rt = new THREE.WebGLRenderTarget(S, S, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 50);
  cam.position.set(0, 1.45, 5.2);
  cam.lookAt(0, .1, 0);

  const hemi = new THREE.HemisphereLight(0xdce8ff, 0x120c08, .55 * Math.PI);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffcf88, 2.4 * Math.PI);
  key.position.set(-3.5, 4.5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(tip === 'ruzgar' ? 0x4de0ff : tip === 'tamir' ? 0x52ffa8 : 0xffb248, 2.1 * Math.PI);
  rim.position.set(4, 2.2, -2.5);
  scene.add(rim);

  const g = new THREE.Group();
  scene.add(g);

  // Prosedürel ahşap/metal pürüzlülük dokusu
  const dokuYap = (renk1, renk2, cizgi = true) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = renk1; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 420; i++) {
      x.fillStyle = i % 2 ? renk2 : 'rgba(0,0,0,.22)';
      x.fillRect(Math.random() * 128, Math.random() * 128, cizgi ? 18 : 3, cizgi ? 2 : 3);
    }
    const tx = new THREE.CanvasTexture(c);
    tx.needsUpdate = true;
    return tx;
  };

  if (tip === 'envanter') {
    // 3D Karanlık Maun & Dövme Pirinç Korsan Hazine Sandığı (içinden altın ışık sızar!)
    const odunMat = new THREE.MeshStandardMaterial({ map: dokuYap('#3d2210', '#5a341a', true), roughness: .72, metalness: .08 });
    const pirincMat = new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: .32, metalness: .82 });
    const altinGlow = new THREE.MeshStandardMaterial({ color: 0xffe484, emissive: 0xffa624, emissiveIntensity: 2.2, roughness: .2 });

    const govde = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.05, 1.38), odunMat);
    govde.position.y = -.28; g.add(govde);
    // Çelik-pirinç şeritler
    [-.78, 0, .78].forEach(bx => {
      const bant = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.09, 1.44), pirincMat);
      bant.position.set(bx, -.28, 0); g.add(bant);
    });
    // Altın ışık yayan hazine iç katmanı
    const hazine = new THREE.Mesh(new THREE.BoxGeometry(1.9, .18, 1.16), altinGlow);
    hazine.position.y = .26; g.add(hazine);
    // Hafif aralık kubbeli kapak
    const kapakGrup = new THREE.Group();
    kapakGrup.position.set(0, .26, -.66);
    kapakGrup.rotation.x = -.32;
    const kapak = new THREE.Mesh(new THREE.CylinderGeometry(.69, .69, 2.15, 14, 1, false, 0, Math.PI), odunMat);
    kapak.rotation.z = Math.PI / 2; kapak.position.set(0, 0, .66); kapakGrup.add(kapak);
    [-.78, 0, .78].forEach(bx => {
      const kBant = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, .16, 14, 1, false, 0, Math.PI), pirincMat);
      kBant.rotation.z = Math.PI / 2; kBant.position.set(bx, 0, .66); kapakGrup.add(kBant);
    });
    g.add(kapakGrup);
    // Ön dövme pirinç kilit
    const kilit = new THREE.Mesh(new THREE.BoxGeometry(.42, .46, .16), pirincMat);
    kilit.position.set(0, .06, .72); g.add(kilit);
    const pt = new THREE.PointLight(0xffb838, 3.2 * Math.PI, 6, 1);
    pt.position.set(0, .45, .4); scene.add(pt);
    g.rotation.set(.12, -.46, 0);
  } else if (tip === 'tamir') {
    // 3D Ağır Tersane Çekici + Çivili Meşe Kalaslar + Zümrüt-Altın Onarım Işıltısı
    const kalasMat = new THREE.MeshStandardMaterial({ map: dokuYap('#4a2c16', '#693f20', true), roughness: .78 });
    const demirMat = new THREE.MeshStandardMaterial({ map: dokuYap('#3b424a', '#5f6b76', false), roughness: .38, metalness: .86 });
    const sapMat = new THREE.MeshStandardMaterial({ map: dokuYap('#543118', '#734522', true), roughness: .7 });
    const pirincMat = new THREE.MeshStandardMaterial({ color: 0xd4a448, roughness: .3, metalness: .82 });

    // Arkada çapraz 2 sağlam meşe kalas + pirinç çiviler
    [-.28, .28].forEach((z, idx) => {
      const k = new THREE.Mesh(new THREE.BoxGeometry(2.35, .42, .16), kalasMat);
      k.position.set(0, idx ? -.38 : .18, -.55);
      k.rotation.z = idx ? .14 : -.12;
      g.add(k);
      [-.82, .82].forEach(cx => {
        const civi = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 8), pirincMat);
        civi.position.set(cx, idx ? -.38 : .18, -.44);
        g.add(civi);
      });
    });
    // Önde çapraz ağır dövme demir tersane çekici
    const cekic = new THREE.Group();
    const sap = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, 2.55, 10), sapMat);
    cekic.add(sap);
    const bas = new THREE.Mesh(new THREE.BoxGeometry(1.12, .48, .48), demirMat);
    bas.position.y = 1.02; cekic.add(bas);
    const yuzuk = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .16, 10), pirincMat);
    yuzuk.position.y = .72; cekic.add(yuzuk);
    cekic.rotation.set(.15, -.25, -.68);
    cekic.position.set(.08, .05, .35);
    g.add(cekic);
    const pt = new THREE.PointLight(0x4dffaa, 2.8 * Math.PI, 6.5, 1);
    pt.position.set(.3, .4, 1.4); scene.add(pt);
  } else {
    // 3D Altın Denizci Pusulası + Şişkin Fırtına Rüzgâr Halkaları (Rüzgâr Patlaması)
    const pirincMat = new THREE.MeshStandardMaterial({ color: 0xdca846, roughness: .28, metalness: .88 });
    const koyuMat = new THREE.MeshStandardMaterial({ color: 0x10222e, roughness: .42, metalness: .6 });
    const pariltiMat = new THREE.MeshStandardMaterial({ color: 0x9ef4ff, emissive: 0x38d8ff, emissiveIntensity: 1.6, roughness: .2, metalness: .3 });

    const cerceve = new THREE.Mesh(new THREE.TorusGeometry(1.06, .14, 12, 32), pirincMat);
    g.add(cerceve);
    const kadran = new THREE.Mesh(new THREE.CylinderGeometry(.98, .98, .12, 28), koyuMat);
    kadran.rotation.x = Math.PI / 2; kadran.position.z = -.06; g.add(kadran);
    // 4 ana pusula oku (altın + parlayan turkuaz!)
    for (let i = 0; i < 4; i++) {
      const ok = new THREE.Mesh(new THREE.ConeGeometry(.20, 1.15, 4), i === 0 ? pariltiMat : pirincMat);
      ok.rotation.z = i * Math.PI / 2;
      ok.position.set(-Math.sin(i * Math.PI / 2) * .48, Math.cos(i * Math.PI / 2) * .48, .12);
      g.add(ok);
    }
    const gobek = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 12), pariltiMat);
    gobek.position.z = .16; g.add(gobek);
    // Etrafında dönen rüzgâr girdap yayları
    for (let i = 0; i < 3; i++) {
      const yay = new THREE.Mesh(new THREE.TorusGeometry(1.32 + i * .22, .048, 8, 28, Math.PI * 1.15), pariltiMat);
      yay.rotation.set(.35 * (i - 1), .25 * i, i * 2.1);
      g.add(yay);
    }
    const pt = new THREE.PointLight(0x52e8ff, 3.0 * Math.PI, 6.5, 1);
    pt.position.set(0, .2, 1.8); scene.add(pt);
    g.rotation.set(.18, -.28, -.12);
  }

  const buf = new Uint8Array(S * S * 4);
  const eskiRT = R.getRenderTarget();
  const eskiClear = R.getClearColor(new THREE.Color());
  const eskiAlpha = R.getClearAlpha();
  R.setRenderTarget(rt);
  R.setClearColor(0x000000, 0);
  R.clear(true, true, true);
  R.render(scene, cam);
  R.readRenderTargetPixels(rt, 0, 0, S, S, buf);
  R.setClearColor(eskiClear, eskiAlpha);
  R.setRenderTarget(eskiRT);

  // Obsidyen atmosferik fon + duman/kıvılcım + 3D objeyi kompozitle!
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  const ctx = cv.getContext('2d');
  const bg = ctx.createRadialGradient(S * .48, S * .42, 8, S * .5, S * .5, S * .74);
  if (tip === 'ruzgar') { bg.addColorStop(0, '#133a4c'); bg.addColorStop(.55, '#091822'); bg.addColorStop(1, '#04080d'); }
  else if (tip === 'tamir') { bg.addColorStop(0, '#163829'); bg.addColorStop(.55, '#0b1812'); bg.addColorStop(1, '#040806'); }
  else { bg.addColorStop(0, '#382210'); bg.addColorStop(.55, '#160e08'); bg.addColorStop(1, '#060504'); }
  ctx.fillStyle = bg; ctx.fillRect(0, 0, S, S);

  // Atmosferik sis/ışık katmanı
  for (let i = 0; i < 6; i++) {
    const gx = S * (.2 + (i % 3) * .3), gy = S * (.25 + Math.floor(i / 3) * .45);
    const rg = ctx.createRadialGradient(gx, gy, 4, gx, gy, 54);
    const c = tip === 'ruzgar' ? 'rgba(90,235,255,.16)' : tip === 'tamir' ? 'rgba(85,255,168,.15)' : 'rgba(255,190,82,.18)';
    rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, S, S);
  }

  const tmp = document.createElement('canvas'); tmp.width = S; tmp.height = S;
  const tCtx = tmp.getContext('2d');
  const img = tCtx.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    const sr = (S - 1 - y) * S * 4, dr = y * S * 4;
    for (let x = 0; x < S * 4; x++) img.data[dr + x] = buf[sr + x];
  }
  tCtx.putImageData(img, 0, 0);
  ctx.drawImage(tmp, 0, 0);

  // Sinematik parlak kıvılcımlar / sprey parçacıkları + koyu kenar vinyeti
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 24; i++) {
    const px = 18 + ((i * 53) % (S - 36)), py = 18 + ((i * 71) % (S - 36));
    const pr = 1 + (i % 3) * .85;
    ctx.fillStyle = tip === 'ruzgar' ? 'rgba(180,250,255,.72)' : tip === 'tamir' ? 'rgba(170,255,205,.72)' : 'rgba(255,222,130,.78)';
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  const vin = ctx.createRadialGradient(S / 2, S / 2, S * .26, S / 2, S / 2, S * .68);
  vin.addColorStop(0, 'rgba(0,0,0,0)'); vin.addColorStop(1, 'rgba(0,0,0,.62)');
  ctx.fillStyle = vin; ctx.fillRect(0, 0, S, S);

  rt.dispose();
  g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  return cv.toDataURL('image/jpeg', .90);
}

export function hudIkonlariniUygula(R) {
  const eslesme = {
    'alt-demir': demirUrl,
    'alt-zincir': zincirUrl,
    'alt-alev': alevUrl,
    'alt-hiz': sinematik3DIkonCiz(R, 'ruzgar'),
    'alt-fici': mayinUrl,
    'alt-tamir': sinematik3DIkonCiz(R, 'tamir')
  };
  for (const [id, src] of Object.entries(eslesme)) {
    const el = document.getElementById(id);
    if (!el) continue;
    const eski = el.querySelector('svg, img.alt-resim');
    const img = document.createElement('img');
    img.className = 'alt-resim';
    img.src = src;
    img.alt = id;
    img.draggable = false;
    if (eski) eski.replaceWith(img);
    else el.prepend(img);
  }
}
