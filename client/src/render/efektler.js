import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { yumusakDoku, doku } from './doku.js';
import { guverteY } from './gemi.js';

// Parçacıklar (duman, alev, su), köpük izi, can çubukları ve kalkan balonları.
const SICAK = new Set([0xffb347, 0xff6a2a, 0xffd27a, 0x7fe8ff]);
const tmp = new THREE.Vector3();

// ---- patlama dokuları (bir kez çizilir) ----
// Ateş topu: üst üste binen karnabahar kümeleri; beyaz-sarı çekirdek, turuncu gövde, kahve is lekeleri.
const atesDoku = tohum => doku(128, 128, g => {
  let s = tohum; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 11; i++) {
    const a = r() * 6.283, d = r() * 30, x = 64 + Math.cos(a) * d, y = 66 + Math.sin(a) * d * .85, rad = 20 + r() * 20;
    const gr = g.createRadialGradient(x - rad * .25, y - rad * .3, rad * .1, x, y, rad);
    gr.addColorStop(0, 'rgba(255,253,235,1)'); gr.addColorStop(.35, 'rgba(255,214,110,1)'); gr.addColorStop(.7, 'rgba(240,130,40,.95)'); gr.addColorStop(1, 'rgba(160,60,20,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
  }
  for (let i = 0; i < 5; i++) { const x = 30 + r() * 68, y = 30 + r() * 68, rad = 6 + r() * 12, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(90,45,15,.55)'); gr.addColorStop(1, 'rgba(90,45,15,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
});
const ATES = [atesDoku(11), atesDoku(37), atesDoku(91)];
// Duman: koyu, kabarık, yumuşak kenarlı bulut.
const DUMAN = doku(128, 128, g => { for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, d = Math.random() * 28, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, rad = 18 + Math.random() * 22, gr = g.createRadialGradient(x, y - rad * .2, 0, x, y, rad); gr.addColorStop(0, 'rgba(245,245,245,.75)'); gr.addColorStop(.6, 'rgba(200,200,200,.45)'); gr.addColorStop(1, 'rgba(160,160,160,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill(); } });
// Tahta kıymığı: uzun, kırık uçlu kalas parçası.
const KIYMIK = doku(64, 16, g => { g.fillStyle = '#7a5230'; g.beginPath(); g.moveTo(2, 5); g.lineTo(58, 3); g.lineTo(63, 8); g.lineTo(56, 13); g.lineTo(4, 12); g.lineTo(0, 9); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(4, 8, 52, 1.5); g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(4, 4.5, 50, 1.2); });
// 1-C: Şeffaf, hızla dağılan taktik duman halkası (ekranı kapatmaz!)
const HALKA_DUMAN = doku(128, 128, g => {
  const gr = g.createRadialGradient(64, 64, 24, 64, 64, 60);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(.48, 'rgba(240,244,248,.12)');
  gr.addColorStop(.72, 'rgba(246,248,250,.72)');
  gr.addColorStop(.86, 'rgba(232,238,244,.38)');
  gr.addColorStop(1, 'rgba(220,228,236,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
// 2-B: Suda genişleyen keskin şok dalgası & dönen köpük girdabı halkası
const SOK_HALKA = doku(128, 128, g => {
  const gr = g.createRadialGradient(64, 64, 38, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(.55, 'rgba(255,248,230,.12)');
  gr.addColorStop(.78, 'rgba(255,255,255,.95)');
  gr.addColorStop(.91, 'rgba(255,240,200,.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
// Sürekli 3D Kurdele Arka İz Dokusu (derin okyanus V-dalga kabarması + belirgin parlak lagün köpük şeritleri!)
const KURDELE_DOKU = doku(128, 128, g => {
  g.clearRect(0, 0, 128, 128);
  // Yatay (U: 0..1 şerit eni boyunca): belirgin parlak dış V dalga sırtları + ortada katmanlı köpük izi!
  const enGr = g.createLinearGradient(0, 0, 128, 0);
  enGr.addColorStop(0,   'rgba(130, 228, 240, 0)');
  enGr.addColorStop(.10, 'rgba(235, 252, 255, .98)');
  enGr.addColorStop(.19, 'rgba(170, 240, 250, .72)');
  enGr.addColorStop(.32, 'rgba(125, 218, 232, .44)');
  enGr.addColorStop(.50, 'rgba(215, 250, 255, .78)');
  enGr.addColorStop(.68, 'rgba(125, 218, 232, .44)');
  enGr.addColorStop(.81, 'rgba(170, 240, 250, .72)');
  enGr.addColorStop(.90, 'rgba(235, 252, 255, .98)');
  enGr.addColorStop(1,   'rgba(130, 228, 240, 0)');
  g.fillStyle = enGr;
  g.fillRect(0, 0, 128, 128);
  // Doğal parlak köpük dalgacıkları (derinlik ve hareket hissi!)
  for (let i = 0; i < 95; i++) {
    const x = 10 + Math.random() * 108, y = Math.random() * 128, r = 2 + Math.random() * 6;
    g.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, .44)' : 'rgba(210, 248, 255, .32)';
    g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
  }
});
KURDELE_DOKU.wrapS = THREE.ClampToEdgeWrapping;
KURDELE_DOKU.wrapT = THREE.RepeatWrapping;

// Su-Gemi ilişkisi: gövdenin suyla temas ettiği su hattında ince, şeffaf lagün köpük yakası (waterline collar)
const SU_HATTI = doku(256, 128, g => {
  g.clearRect(0, 0, 256, 128);
  g.save();
  g.strokeStyle = 'rgba(150, 232, 242, .42)';
  g.lineWidth = 10;
  g.shadowColor = 'rgba(130, 224, 236, .6)'; g.shadowBlur = 10;
  g.beginPath();
  g.moveTo(234, 64);
  g.quadraticCurveTo(186, 20, 74, 22);
  g.quadraticCurveTo(22, 28, 22, 64);
  g.quadraticCurveTo(22, 100, 74, 106);
  g.quadraticCurveTo(186, 108, 234, 64);
  g.closePath();
  g.stroke();
  g.lineWidth = 3.5;
  g.strokeStyle = 'rgba(215, 248, 252, .52)';
  g.stroke();
  g.restore();
});

export function efektlerKur(S) {
  // Parçacık havuzu: sabit sayıda sprite önceden yaratılır ve yeniden kullanılır (her efekt için yeni nesne/malzeme yok).
  const HAVUZ = 700, pts = []; let pi = 0;
  for (let i = 0; i < HAVUZ; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: yumusakDoku, transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 4; S.add(m); pts.push({ m, l: 0 }); }
  // x,y,z konum · vx,vy,vz hız · c renk · s boy · L ömür · g yerçekimi · gr büyüme · add ışıltılı karışım
  function puf(x, y, z, vx, vy, vz, c, s, L, g, gr, add) {
    const ad = add || SICAK.has(c), P = pts[pi++ % HAVUZ], mt = P.m.material;
    mt.color.set(c); mt.blending = ad ? THREE.AdditiveBlending : THREE.NormalBlending; mt.opacity = .9; mt.depthTest = true;
    P.m.position.set(x, y, z); P.m.scale.setScalar(s * 2); P.m.visible = true;
    mt.map = yumusakDoku; mt.rotation = 0; P.m.scale.y = s * 2;
    Object.assign(P, { vx, vy, vz, s: s * 2, l: L, L, g, gr, o: ad ? 1 : .85, s2: 0, c2: null, vr: 0, egri: 0, oran: 1 });
  }
  // Gelişmiş parçacık: doku, renk geçişi (c→c2), hızlı kabarıp yavaş büyüme (s→s2), dönüş (vr), "tut sonra sön" saydamlık (egri=1).
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  function puf2({ x, y, z, vx = 0, vy = 0, vz = 0, tex = yumusakDoku, c = 0xffffff, c2: cc2 = null, s = 1, s2 = 0, L = 1, g = 0, add = false, rot = 0, vr = 0, o = 1, egri = 1, oran = 1, ust = false }) {
    const P = pts[pi++ % HAVUZ], mt = P.m.material; mt.depthTest = !ust; // ust: gemi/yelken arkasında kalmasın
    mt.map = tex; mt.color.set(c); mt.rotation = rot; mt.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; mt.opacity = o;
    P.m.position.set(x, y, z); P.m.scale.set(s * oran, s, 1); P.m.visible = true;
    Object.assign(P, { vx, vy, vz, s, s2, l: L, L, g, gr: 0, o, c1: c, c2: cc2, vr, egri, oran });
  }
  const FG = new THREE.PlaneGeometry(1, 1); FG.rotateX(-Math.PI / 2); const kopuk = []; let ki = 0;
  for (let i = 0; i < 420; i++) { const m = new THREE.Mesh(FG, new THREE.MeshBasicMaterial({ map: yumusakDoku, transparent: true, depthWrite: false, opacity: 0 })); m.visible = false; m.renderOrder = 2; S.add(m); kopuk.push({ m, l: 0, L: 1, vx: 0, vz: 0, s: 1, sx: 1, sz: 1, o: .45, b: 1.6, vr: 0 }); }
  function iz(x, z, vx, vz, s, L, o = .45, b = 1.6) {
    const f = kopuk[ki++ % kopuk.length];
    f.m.material.map = yumusakDoku; f.m.material.color.set(0xffffff); f.m.material.blending = THREE.NormalBlending;
    f.m.position.set(x, 0, z); f.m.rotation.y = 0;
    Object.assign(f, { vx, vz, s, sx: 1, sz: 1, l: L, L, o, b, vr: 0 }); f.m.visible = true;
  }
  // 3-B Stilize Lagün Köpük Şeridi (yönlü, keskin parlak turkuaz-beyaz şerit!)
  function izSerit(x, z, aci, vx, vz, boy = 4.2, en = 1.6, L = 1.45, o = .78, renk = 0xe8feff, b = .85) {
    const f = kopuk[ki++ % kopuk.length];
    f.m.material.map = KURDELE_DOKU; f.m.material.color.set(renk); f.m.material.blending = THREE.NormalBlending;
    f.m.position.set(x, 0, z); f.m.rotation.y = aci;
    Object.assign(f, { vx, vz, s: 1, sx: boy, sz: en, l: L, L, o, b, vr: 0 }); f.m.visible = true;
  }
  // 2-B Suda Genişleyen Şok Halkası / Dönen Girdap Halkası
  function suHalkasi(x, z, basBoy, buyume, L, o = .9, renk = 0xffdf96, add = true, vr = 0) {
    const f = kopuk[ki++ % kopuk.length];
    f.m.material.map = SOK_HALKA; f.m.material.color.set(renk); f.m.material.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending;
    f.m.position.set(x, 0, z); f.m.rotation.y = R() * 6.283;
    Object.assign(f, { vx: 0, vz: 0, s: basBoy, sx: 1, sz: 1, l: L, L, o, b: buyume, vr }); f.m.visible = true;
  }

  // 3-B: Kesintisiz 3D Kurdele Arka İz Sistemi (Three.js r128 uyumlu ShaderMaterial + per-vertex alpha — asla kopmaz, asla dalganın altında kaybolmaz!)
  function kurdeleOlustur(N = 44, bazOp = .62) {
    const pos = new Float32Array(N * 2 * 3);
    const uv = new Float32Array(N * 2 * 2);
    const alpha = new Float32Array(N * 2);
    const idx = [];
    for (let i = 0; i < N; i++) {
      uv[i * 4] = 0; uv[i * 4 + 1] = 0;
      uv[i * 4 + 2] = 1; uv[i * 4 + 3] = 0;
      if (i < N - 1) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: KURDELE_DOKU },
        uColor: { value: new THREE.Color(0xa6f0fa) },
      },
      vertexShader: `
        attribute float aAlpha;
        varying vec2 vUv;
        varying float vAlpha;
        void main() {
          vUv = uv;
          vAlpha = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uColor;
        varying vec2 vUv;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          float a = tex.a * vAlpha;
          if (a < 0.004) discard;
          gl_FragColor = vec4(tex.rgb * uColor, a);
        }
      `,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 3; S.add(mesh);
    return { N, pos, alpha, uv, geo, mat, mesh, bazOp, noktalar: [], toplamDist: 0 };
  }
  const kurdeleler = new WeakMap();
  function kurdeleGuncelle(s, t, dt, olcek, _oyuncuMu) {
    // Ana gemi ve NPC gemileri birebir aynı, derin ve temiz kıç deniz izini kullanır!
    let K = kurdeleler.get(s);
    if (!K) { K = kurdeleOlustur(42, .80); kurdeleler.set(s, K); }
    const c = Math.cos(s.h), sn = -Math.sin(s.h), sx = Math.sin(s.h), sz = Math.cos(s.h);
    const kx = s.x - c * 6.4 * olcek, kz = s.z - sn * 6.4 * olcek;
    const omur = 2.95;
    const hizOran = Math.min(1.3, (s.v || 0) / 12);

    // Gemi dirilip uzağa ışınlandıysa eski kurdeleyi sıfırla (ekranı kesen çizgi olmasın!)
    if (K.noktalar.length && Math.hypot(kx - K.noktalar[0].x, kz - K.noktalar[0].z) > 35) {
      K.noktalar.length = 0;
    }

    // Mevcut noktaları yaşlandır
    for (let i = K.noktalar.length - 1; i >= 0; i--) {
      K.noktalar[i].yas += dt;
      if (K.noktalar[i].yas > omur) K.noktalar.pop();
    }
    // Gemi hareket ederken baş noktayı sürekli kıça yapıştır + belirli mesafede yeni düğüm ekle (sıfır boşluk!)
    if (s.hp > 0 && s.v > .3) {
      if (!K.noktalar.length) {
        K.toplamDist = 0;
        const bas = { x: kx, z: kz, sx, sz, yas: 0, hiz: hizOran, olcek, dist: 0 };
        K.noktalar.unshift(bas, { ...bas, x: kx - c * .6, z: kz - sn * .6, yas: .03, dist: -.6 });
      } else {
        const ikinci = K.noktalar[1] || K.noktalar[0];
        const d = Math.hypot(kx - ikinci.x, kz - ikinci.z);
        K.toplamDist = ikinci.dist + d;
        const bas = { x: kx, z: kz, sx, sz, yas: 0, hiz: hizOran, olcek, dist: K.toplamDist };
        K.noktalar[0] = bas;
        if (d >= 1.52) {
          K.noktalar.unshift({ ...bas });
          if (K.noktalar.length > K.N) K.noktalar.pop();
        }
      }
    }

    const len = K.noktalar.length;
    if (len < 2) { K.mesh.visible = false; return; }
    K.mesh.visible = true;

    const ruzgar = s.hizSure > 0;
    K.mat.uniforms.uColor.value.setRGB(ruzgar ? .84 : .78, ruzgar ? 1.0 : .97, 1.0);
    for (let i = 0; i < K.N; i++) {
      const p = K.noktalar[Math.min(i, len - 1)];
      const k = Math.min(1, p.yas / omur);
      const gorunur = i < len ? 1 : 0;
      // Kıçta gövde enine uyumlu belirgin başlangıç (1.25), kuyruğa doğru derin lagün V-açılımı
      const yariEn = (1.25 + k * 3.25 * (.62 + p.hiz * .50)) * p.olcek;
      const lx = p.x - p.sx * yariEn, lz = p.z - p.sz * yariEn;
      const rx = p.x + p.sx * yariEn, rz = p.z + p.sz * yariEn;
      const ly = dalga(lx, lz, t) + .46, ry = dalga(rx, rz, t) + .46;
      const pi3 = i * 6;
      K.pos[pi3] = lx; K.pos[pi3 + 1] = ly; K.pos[pi3 + 2] = lz;
      K.pos[pi3 + 3] = rx; K.pos[pi3 + 4] = ry; K.pos[pi3 + 5] = rz;

      // Başta yumuşak giriş, ortada derin ve belirgin sürekli köpük izi, sonda pürüzsüz erime!
      const giris = i === 0 ? .36 : Math.min(1, i / 1.8);
      const a = gorunur * giris * Math.pow(1 - k, 1.18) * K.bazOp * Math.min(1, .55 + p.hiz * .60);
      K.alpha[i * 2] = a;
      K.alpha[i * 2 + 1] = a;
      const vCoord = p.dist * .15;
      K.uv[i * 4 + 1] = vCoord;
      K.uv[i * 4 + 3] = vCoord;
    }
    K.geo.attributes.position.needsUpdate = true;
    K.geo.attributes.aAlpha.needsUpdate = true;
    K.geo.attributes.uv.needsUpdate = true;
  }

  // Oyuncu gemisinin suyla temas ettiği su hattı köpük yakası (gemiyi suyun içine gerçekçi oturtur!)
  const suHattiMat = new THREE.MeshBasicMaterial({ map: SU_HATTI, transparent: true, opacity: .38, depthWrite: false, color: 0x8be4ee });
  const suHattiMesh = new THREE.Mesh(new THREE.PlaneGeometry(17.8, 6.2), suHattiMat);
  suHattiMesh.geometry.rotateX(-Math.PI / 2);
  suHattiMesh.renderOrder = 3; suHattiMesh.visible = false; S.add(suHattiMesh);

  // 2-B: Kırılıp yana devrilen 3D ahşap direk & seren parçaları (geçici enkaz listesi)
  const direkMat = new THREE.MeshStandardMaterial({ color: 0x3b2414, roughness: .85 });
  const yirtikYelMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: .95, side: THREE.DoubleSide });
  const enkaz3D = [];
  function kirikDirekFirlat(x, y, z, h, olcek = 1) {
    const g = new THREE.Group();
    const direk = new THREE.Mesh(new THREE.CylinderGeometry(.18 * olcek, .28 * olcek, 12.5 * olcek, 7), direkMat);
    direk.position.y = 6.2 * olcek; g.add(direk);
    const seren = new THREE.Mesh(new THREE.CylinderGeometry(.11 * olcek, .11 * olcek, 6.8 * olcek, 6), direkMat);
    seren.rotation.x = Math.PI / 2; seren.position.y = 9.2 * olcek; g.add(seren);
    const bez = new THREE.Mesh(new THREE.PlaneGeometry(5.6 * olcek, 4.2 * olcek), yirtikYelMat);
    bez.rotation.y = Math.PI / 2; bez.position.set(.2, 7.1 * olcek, 0); g.add(bez);
    g.position.set(x, y + 1.8, z);
    g.rotation.y = h;
    S.add(g);
    const yon = R() < .5 ? 1 : -1;
    enkaz3D.push({ g, t: 0, maxT: 4.4, yon, olcek, suyaVurdu: false, vx: (R() - .5) * 3.5, vz: (R() - .5) * 3.5 });
  }

  const R = Math.random;
  const zamanli = [], yazilar = [], parlayan = [];
  // İsabet parlaması: geminin ağlarının üstüne aynı şekilde, eklemeli beyaz bir katman (ilk isabette bir kez kurulur).
  function parla(grup, sure = .12) {
    let P = grup.userData.parlama;
    if (!P) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      mat.visible = false; const ekle = [];
      grup.traverse(o => { if (o.isMesh && !o.userData.parlamaKatmani) ekle.push(o); });
      ekle.forEach(o => { const m = new THREE.Mesh(o.geometry, mat); m.userData.parlamaKatmani = true; m.renderOrder = 5; o.add(m); });
      P = grup.userData.parlama = { mat, l: 0, L: sure };
    }
    P.l = P.L = sure; if (!parlayan.includes(P)) parlayan.push(P);
  }
  // KRİTİK yazısı: altın ışın patlaması, parlayan degrade harfler, altında hasar; "pat" diye büyüyüp oturur, sonra süzülüp söner.
  function kritikYazi(hasar, x, y, z) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), cx = 512, cy = 220;
    for (let i = 0; i < 18; i++) { // ışın patlaması
      const a = i / 18 * 6.283 + .08, a1 = a - .07, a2 = a + .07, r = i % 2 ? 330 : 250;
      const gr = g.createRadialGradient(cx, cy, 20, cx, cy, r); gr.addColorStop(0, 'rgba(255,240,170,.7)'); gr.addColorStop(1, 'rgba(255,170,40,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r * .62); g.lineTo(cx + Math.cos(a2) * r, cy + Math.sin(a2) * r * .62); g.closePath(); g.fill();
    }
    const hale = g.createRadialGradient(cx, cy, 0, cx, cy, 230); hale.addColorStop(0, 'rgba(255,220,120,.55)'); hale.addColorStop(1, 'rgba(255,140,0,0)'); g.fillStyle = hale; g.fillRect(0, 0, 1024, 512);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const yaz = (metin, yy, boy, ust, orta, alt) => {
      g.font = `900 ${boy}px "Arial Black", Impact, sans-serif`;
      g.shadowColor = 'rgba(255,120,0,.95)'; g.shadowBlur = 34; g.lineWidth = boy * .2; g.strokeStyle = '#3a1000'; g.strokeText(metin, cx, yy);
      g.shadowBlur = 0; const gr = g.createLinearGradient(0, yy - boy / 2, 0, yy + boy / 2); gr.addColorStop(0, ust); gr.addColorStop(.5, orta); gr.addColorStop(1, alt);
      g.fillStyle = gr; g.fillText(metin, cx, yy); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.strokeText(metin, cx, yy - 2);
    };
    yaz('KRİTİK!', cy, 150, '#fffbe0', '#ffd23f', '#ff6a00');
    yaz('-' + hasar, cy + 165, 104, '#ffffff', '#ffe0d0', '#ff4a3a');
    const t = new THREE.CanvasTexture(c), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    m.position.set(x, y, z); m.renderOrder = 13; m.scale.set(1, .5, 1); S.add(m); yazilar.push({ m, l: 1.7, L: 1.7, pop: true, w: 44 });
  }
  // Havada yükselip sönen yazı (ör. KRİTİK ATIŞ).
  function yazi(metin, x, y, z, renk, boy = 1) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.font = '900 64px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = 'rgba(30,10,0,.85)'; g.strokeText(metin, 256, 64); g.fillStyle = renk; g.fillText(metin, 256, 64);
    const t = new THREE.CanvasTexture(c), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    m.scale.set(26 * boy, 6.5 * boy, 1); m.position.set(x, y, z); m.renderOrder = 12; S.add(m); yazilar.push({ m, l: 1.8, L: 1.8 });
  }
  // Net, yüksek görünürlüklü yüzen hasar & kritik hasar rakamı (geniş 512×144 tuval, asla kesilmez!)
  function hasarYazi(metin, x, y, z, renk = '#fff6dc', boy = 1, kritik = false) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 144; const g = c.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = kritik
      ? '900 62px "Arial Black", Impact, -apple-system, sans-serif'
      : '900 58px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    g.shadowColor = kritik ? 'rgba(255,110,0,.95)' : 'rgba(0,0,0,.95)';
    g.shadowBlur = kritik ? 18 : 10;
    g.lineWidth = kritik ? 14 : 12;
    g.strokeStyle = kritik ? '#3a0e00' : 'rgba(14,8,4,.96)';
    g.strokeText(metin, 256, 72);
    g.shadowBlur = 0;
    if (kritik) {
      const gr = g.createLinearGradient(0, 34, 0, 110);
      gr.addColorStop(0, '#fffce0'); gr.addColorStop(.5, '#ffd84a'); gr.addColorStop(1, '#ff7a1a');
      g.fillStyle = gr;
    } else {
      g.fillStyle = renk;
    }
    g.fillText(metin, 256, 72);
    const t = new THREE.CanvasTexture(c);
    t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    const w = (kritik ? 34 : 23) * boy, h = w * (144 / 512);
    m.scale.set(w, h, 1);
    m.position.set(x + (R() - .5) * 6, y, z + (R() - .5) * 6);
    m.renderOrder = 15;
    S.add(m);
    const sure = kritik ? 1.65 : 1.25;
    yazilar.push({ m, l: sure, L: sure, kucuk: true, pop: kritik, w, h });
  }
  const e = {
    yazi, kritikYazi, hasarYazi, parla,
    puf, iz, izSerit, suHalkasi,
    // Kesintisiz 3D kurdele kıç izi (ana gemi ve NPC gemileri birebir aynı temiz deniz izini bırakır!)
    gemiSuIzi(s, h0, t, fr, oyuncuMu = false, dt = 1 / 60) {
      const olcek = s.gemiOlcek || (s.tip === 'boss' ? 1.42 : s.tip === 'buyuk' ? 1.24 : 1);
      suHattiMesh.visible = false;
      kurdeleGuncelle(s, t, dt, olcek, oyuncuMu);
    },
    // 1-C: Keskin, parlak altın-beyaz tracer izi (kalabalık savaşta kristal netliğinde!)
    gulleIzi(ax, ay, az, bx, by, bz, dusman, agir = false) {
      const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(1, Math.min(8, Math.round(L / .85)));
      for (let i = 1; i <= n; i++) {
        const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k;
        if (agir) {
          puf2({ x, y, z, vy: .45, tex: ATES[(R() * 3) | 0], c: 0xffe290, c2: 0xd94816, s: .72, s2: 1.35, L: .32 + R() * .08, o: .92, add: true, egri: 0 });
          if (R() < .35) puf2({ x, y, z, vx: (R() - .5) * 2.0, vy: .9 + R() * 1.6, vz: (R() - .5) * 2.0, c: 0xffb84a, s: .22, L: .35, g: .6, add: true, egri: 0 });
        } else {
          // 1-C net altın tracer parıltısı + ince hızla sönen iz
          puf2({ x, y, z, vy: .25, c: dusman ? 0xff9270 : 0xffe096, c2: dusman ? 0x9e5042 : 0xc8b48e, s: .36, s2: .72, L: .28 + R() * .08, o: .82, add: true, egri: 0 });
        }
      }
    },
    // Düşmanın ateşten önceki fitil parlaması: bordadaki top ağızlarında kabaran turuncu kıvılcımlar (k: 0→1 ilerleme).
    fitil(px, py, pz, k) {
      puf2({ x: px + (R() - .5) * .4, y: py + R() * .3, z: pz + (R() - .5) * .4, c: k > .65 ? 0xfff4c0 : 0xffa53a, s: .7 + k * 1.3, L: .09 + R() * .05, add: true, egri: 0, ust: true });
      if (R() < .6) puf2({ x: px, y: py + .3, z: pz, vx: (R() - .5) * 3, vy: 2.5 + R() * 3, vz: (R() - .5) * 3, c: 0xffd27a, s: .18 + R() * .12, L: .35, g: .5, add: true, egri: 0, ust: true });
      if (R() < .2) puf2({ x: px, y: py + .5, z: pz, vy: 1.2, tex: DUMAN, c: 0xcfcac2, s: .6, s2: 1.6, L: .6, o: .45 });
    },
    // 1-C Net & Temiz Taktik Namlu Efekti: keskin altın flaş + hızla dağılan şeffaf duman halkaları (kalabalık savaşta ekranı kapatmaz!)
    namlu(o, dx, dz, agir = false) {
      const m = agir ? 1.35 : 1;
      // 1) Keskin parlak altın-beyaz namlu parıltısı
      puf2({ x: o.x + dx * .75, y: o.y + .25, z: o.z + dz * .75, vx: dx * 3.2, vz: dz * 3.2, tex: yumusakDoku, c: 0xfff8de, s: 1.9 * m, s2: 4.4 * m, L: .13, add: true, egri: 0, ust: true });
      puf2({ x: o.x + dx * .95, y: o.y + .25, z: o.z + dz * .95, vx: dx * 4.8, vz: dz * 4.8, tex: ATES[(R() * 3) | 0], c: 0xffe288, c2: 0xd65a18, s: 1.9 * m, s2: 3.6 * m, L: .22, add: true, rot: R() * 6.28, egri: 0, ust: true });
      // 2) 1-C Şeffaf, ileri fırlayıp hızla dağılan duman halkaları (2–3 adet, 0.55–0.75 sn!)
      for (let i = 0; i < (agir ? 3 : 2); i++) {
        const sp = (4.8 + i * 2.8) * m;
        puf2({ x: o.x + dx * (.9 + i * .7), y: o.y + .2 + i * .15, z: o.z + dz * (.9 + i * .7), vx: dx * sp, vy: .5 + i * .3, vz: dz * sp,
          tex: HALKA_DUMAN, c: 0xf4f6f8, c2: 0x9aa4ad, s: (1.2 + i * .4) * m, s2: (4.6 + i * 1.4) * m, L: .55 + i * .12, o: .68, rot: R() * 6.28, vr: (R() - .5) * .6, egri: 0 });
      }
      // 3) Net altın kıvılcımlar
      for (let i = 0; i < (agir ? 7 : 4); i++) {
        const sp = (9 + R() * 10) * m;
        puf2({ x: o.x + dx * .6, y: o.y + .2, z: o.z + dz * .6, vx: dx * sp + (R() - .5) * 4.5, vy: 1.4 + R() * 3.5, vz: dz * sp + (R() - .5) * 4.5, c: i % 2 ? 0xffe896 : 0xff9a38, s: (.22 + R() * .12) * m, L: .38 + R() * .2, g: .95, add: true, egri: 0, ust: true });
      }
    },
    // Sinematik heyecanlı isabet patlaması: parlak şok parlaması, güçlü alev topu, kıvılcım sağanağı, dönen tahta kıymıkları, şok halkası ve kara duman.
    patlama(p, t, b = 1.65) {
      const y = dalga(p.x, p.z, t) + 2.2;
      puf2({ x: p.x, y: y + .6, z: p.z, tex: yumusakDoku, c: 0xfff8de, s: 3.8 * b, s2: 8.8 * b, L: .19, add: true, egri: 0, ust: true });
      const n = 5 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283, d = (.6 + R() * 1.7) * b;
        puf2({ x: p.x + Math.cos(a) * d, y: y + R() * 1.6 * b, z: p.z + Math.sin(a) * d, vx: Math.cos(a) * 2.2, vy: 1.5 + R() * 1.4, vz: Math.sin(a) * 2.2,
          tex: ATES[(R() * 3) | 0], c: 0xffffff, c2: 0x6e2e12, s: (2.8 + R()) * b, s2: (6.2 + R() * 2.2) * b, L: 1.05 + R() * .4, rot: R() * 6.28, vr: (R() - .5) * .9 });
      }
      for (let i = 0; i < 3; i++) puf2({ x: p.x + (R() - .5) * b, y: y + .9, z: p.z + (R() - .5) * b, tex: ATES[(R() * 3) | 0], c: 0xffdf8c, s: 2.5 * b, s2: 5.4 * b, L: .42, add: true, rot: R() * 6.28, ust: true });
      for (let i = 0; i < 5; i++) puf2({ x: p.x + (R() - .5) * 2 * b, y: y + 1.1, z: p.z + (R() - .5) * 2 * b, vx: (R() - .5) * 1.8, vy: 2.8 + R() * 2.2, vz: (R() - .5) * 1.8,
        tex: DUMAN, c: 0x6e5e4e, c2: 0x24201c, s: 2.7 * b, s2: (7.8 + R() * 2.5) * b, L: 2.5 + R() * .8, o: .84, rot: R() * 6.28, vr: (R() - .5) * .45 });
      for (let i = 0; i < 18; i++) {
        const a = R() * 6.283, sp = (6 + R() * 11) * Math.sqrt(b);
        puf2({ x: p.x, y: y + .8, z: p.z, vx: Math.cos(a) * sp, vy: 8 + R() * 10, vz: Math.sin(a) * sp, tex: KIYMIK, c: 0xffffff, s: (.24 + R() * .3) * b, oran: 4.6,
          L: 1.1 + R() * .5, g: 1.15, rot: R() * 6.28, vr: (R() - .5) * 20, egri: 1 });
      }
      for (let i = 0; i < 14; i++) {
        const a = R() * 6.283, sp = (7 + R() * 12) * Math.sqrt(b);
        puf2({ x: p.x, y: y + 1, z: p.z, vx: Math.cos(a) * sp, vy: 6 + R() * 10, vz: Math.sin(a) * sp, c: i % 2 ? 0xffe48a : 0xff7824, s: .34 * Math.sqrt(b), L: .65 + R() * .45, g: .95, add: true, egri: 0, ust: true });
      }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; iz(p.x + Math.cos(a) * 1.5, p.z + Math.sin(a) * 1.5, Math.cos(a) * 6.5, Math.sin(a) * 6.5, 1.8, .9, .45, 1.8); }
    },
    // Kritik atış: beyaz-mavi şok dalgası, büyük ateş topu, havaya fırlayan kıvılcımlar.
    kritik(p, t) {
      const y = dalga(p.x, p.z, t) + 2.5;
      for (let i = 0; i < 3; i++) puf(p.x, y + 1, p.z, 0, .5, 0, i ? 0xbfe8ff : 0xffffff, 3 + i * 1.5, .35 + i * .12, 0, 4, true);
      for (let i = 0; i < 18; i++) { const a = R() * 6.283, sp = 6 + R() * 8; puf(p.x, y, p.z, Math.cos(a) * sp, 3 + R() * 6, Math.sin(a) * sp, i % 2 ? 0xffd27a : 0xfff0a0, .45 + R() * .3, .7, .6, -.3, true); }
      e.patlama(p, t, 2.1);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; iz(p.x + Math.cos(a) * 2, p.z + Math.sin(a) * 2, Math.cos(a) * 9, Math.sin(a) * 9, 2.2, 1.2, .6, 2); }
    },
    // 2-B: Dev Cephanelik İnfilakı — gökyüzüne yükselen dev ateş topu, genişleyen şok dalgası, kırılıp yana devrilen 3D direk, yanan enkaz ve dönen köpük girdabı!
    gemiPatlamasi(mesh, t, olcek = 1) {
      const m = olcek || 1;
      const w0 = mesh.position;
      const y0 = dalga(w0.x, w0.z, t) + 2.4;

      // 1) Anlık dev cephanelik çekirdek flaşı & yükselen mantar ateş topu!
      puf2({ x: w0.x, y: y0 + 2.5, z: w0.z, tex: yumusakDoku, c: 0xfffce8, s: 8 * m, s2: 24 * m, L: .32, add: true, egri: 0, ust: true });
      for (let i = 0; i < 12; i++) {
        const a = R() * 6.283, d = (1 + R() * 3.8) * m;
        puf2({ x: w0.x + Math.cos(a) * d, y: y0 + R() * 3.5 * m, z: w0.z + Math.sin(a) * d,
          vx: Math.cos(a) * (3 + R() * 3), vy: (4.2 + R() * 5.2) * m, vz: Math.sin(a) * (3 + R() * 3),
          tex: ATES[(R() * 3) | 0], c: 0xfff0b2, c2: 0x6e2008, s: (4.2 + R() * 2.2) * m, s2: (11.5 + R() * 4.5) * m,
          L: 1.45 + R() * .65, rot: R() * 6.28, vr: (R() - .5) * 1.1, ust: i < 5 });
      }
      // Yükselen kara duman sütunu
      for (let i = 0; i < 10; i++) {
        const a = R() * 6.283, d = R() * 3.5 * m;
        puf2({ x: w0.x + Math.cos(a) * d, y: y0 + 2 + R() * 3, z: w0.z + Math.sin(a) * d,
          vx: Math.cos(a) * 1.8, vy: (5.0 + R() * 3.5) * m, vz: Math.sin(a) * 1.8,
          tex: DUMAN, c: 0x4e3c2e, c2: 0x161310, s: 4.5 * m, s2: (14 + R() * 5) * m, L: 3.1 + R() * 1.1, o: .84, rot: R() * 6.28, vr: (R() - .5) * .5 });
      }
      // 2) Suda hızla genişleyen çift şok dalgası halkası (altın-turuncu + beyaz köpük)
      suHalkasi(w0.x, w0.z, 6 * m, 6.2, 1.15, .95, 0xffcb78, true, .4);
      suHalkasi(w0.x, w0.z, 4 * m, 5.2, 1.55, .82, 0xe8fbff, false, -.3);
      // 3) Dönen batış köpük girdabı (batış boyunca gemiyi yutan beyaz girdap halkaları!)
      for (let k = 0; k < 3; k++) {
        zamanli.push({ k: .25 + k * .55, f: () => suHalkasi(w0.x, w0.z, (9 + k * 2.5) * m, 1.35, 2.2, .65, 0xd8fbff, false, 1.8) });
      }
      // 4) Kırılıp yana devrilen gerçek 3D ahşap direk & seren!
      kirikDirekFirlat(w0.x, y0 - 1.5, w0.z, mesh.rotation.y || 0, m);
      // 5) 360° uçuşan tahta kıymıkları + yanan kor enkaz parçaları!
      for (let i = 0; i < 30; i++) {
        const a = R() * 6.283, sp = (8 + R() * 15) * Math.sqrt(m);
        puf2({ x: w0.x + (R() - .5) * 4, y: y0 + 1.5, z: w0.z + (R() - .5) * 4,
          vx: Math.cos(a) * sp, vy: 11 + R() * 13, vz: Math.sin(a) * sp,
          tex: KIYMIK, c: i % 3 === 0 ? 0xffb868 : 0xffffff, s: (.30 + R() * .34) * m, oran: 4.8,
          L: 1.5 + R() * .7, g: 1.25, rot: R() * 6.28, vr: (R() - .5) * 22, egri: 1 });
      }
      for (let i = 0; i < 24; i++) {
        const a = R() * 6.283, sp = (9 + R() * 16) * Math.sqrt(m);
        puf2({ x: w0.x, y: y0 + 2, z: w0.z, vx: Math.cos(a) * sp, vy: 10 + R() * 14, vz: Math.sin(a) * sp,
          c: i % 2 ? 0xffe88c : 0xff6a1a, s: (.48 + R() * .32) * m, L: .95 + R() * .65, g: 1.05, add: true, egri: 0, ust: true });
      }
      // 6) Artçı cephanelik patlamaları
      [[.32, 4], [.74, -5], [1.18, 1]].forEach(([gec, x]) => zamanli.push({ k: gec, f: tt => {
        const w = mesh.localToWorld(tmp.set(x, guverteY(x) + .6, (R() - .5) * 2.5));
        e.patlama({ x: w.x, y: w.y, z: w.z }, tt, (2.2 + R() * .6) * m);
        suHalkasi(w.x, w.z, 4 * m, 3.8, .9, .75, 0xffd482, true, .2);
      } }));
    },
    kalkanKivilcim(p, t) { const y = dalga(p.x, p.z, t) + 3; for (let i = 0; i < 10; i++) { const a = R() * 6.283; puf(p.x, y, p.z, Math.cos(a) * 5, 2 + R() * 3, Math.sin(a) * 5, 0x7fe8ff, .5 + R() * .4, .45, 0, 1); } },
    sicrama(p) {
      for (let i = 0; i < 7; i++) puf(p.x + (R() - .5) * .6, p.y + .3, p.z + (R() - .5) * .6, (R() - .5) * .6, 9 + R() * 7, (R() - .5) * .6, 0xffffff, .55 + R() * .3, 1.1, .75, 1.3);
      for (let i = 0; i < 10; i++) { const a = R() * 6.283, sp = 1.5 + R() * 3; puf(p.x, p.y + .3, p.z, Math.cos(a) * sp, 4 + R() * 5, Math.sin(a) * sp, 0xeefcff, .3 + R() * .2, 1, 1, .2); }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; iz(p.x + Math.cos(a) * .8, p.z + Math.sin(a) * .8, Math.cos(a) * 4.5, Math.sin(a) * 4.5, 1.8, 1.8); }
    },
    // Hasarlı gemide güverte alevi ve duman (can < 60).
    yangin(mesh, hp, dt) {
      if (hp >= 60) return; const k = hp <= 0 ? 3 : hp < 30 ? 2 : 1; // hp<=0: batarken yoğun yangın
      if (R() < dt * 16 * k) { const rx = (R() - .5) * 10, rz = (R() - .5) * 2.5, w = mesh.localToWorld(tmp.set(rx, guverteY(rx) + .5, rz)); puf2({ x: w.x, y: w.y, z: w.z, vx: (R() - .5) * .6, vy: 2.5 + R() * 2.5, vz: (R() - .5) * .6, tex: ATES[(R() * 3) | 0], c: 0xffffff, c2: 0xa04a1a, s: .9 + R() * .5, s2: .4, L: .6, rot: R() * 6.28, vr: (R() - .5) * 2 }); }
      if (R() < dt * 5 * k) { const rx = (R() - .5) * 10, w = mesh.localToWorld(tmp.set(rx, guverteY(rx) + 1.5, 0)); puf2({ x: w.x, y: w.y, z: w.z, vx: (R() - .5), vy: 3 + R() * 2, vz: (R() - .5), tex: DUMAN, c: k > 1 ? 0x3a3430 : 0x7a7068, c2: 0x222020, s: 1.4 + R() * .6, s2: 4.5 + R() * 1.5, L: 2.4, o: .75, rot: R() * 6.28, vr: (R() - .5) * .5 }); }
    },
    guncelle(dt, t) {
      for (let i = parlayan.length - 1; i >= 0; i--) { const P = parlayan[i]; P.l -= dt; const o = Math.max(0, P.l / P.L) * .85; P.mat.opacity = o; P.mat.visible = o > 0; if (P.l <= 0) parlayan.splice(i, 1); }
      for (let i = zamanli.length - 1; i >= 0; i--) { const z = zamanli[i]; z.k -= dt; if (z.k <= 0) { z.f(t); zamanli.splice(i, 1); } }
      for (let i = yazilar.length - 1; i >= 0; i--) {
        const Y = yazilar[i]; Y.l -= dt; if (Y.l <= 0) { S.remove(Y.m); Y.m.material.map.dispose(); Y.m.material.dispose(); yazilar.splice(i, 1); continue; }
        const k = Y.l / Y.L;
        if (Y.pop) { // pat diye büyü (0.12 sn), otur, hafif titre, sonra yüksel ve sön
          const t = Y.L - Y.l, b = t < .12 ? .35 + 1.1 * (t / .12) : t < .26 ? 1.45 - .45 * ((t - .12) / .14) : 1 + (t - .26) * .05;
          const hh = Y.h || Y.w * .5;
          Y.m.scale.set(Y.w * b, hh * b, 1); Y.m.material.rotation = t < .35 ? Math.sin(t * 55) * .025 * (1 - t / .35) : 0;
          Y.m.position.y += dt * (t > .4 ? 8.5 : 3.5); Y.m.material.opacity = Math.min(1, k * 2.8);
        } else if (Y.kucuk) {
          Y.m.position.y += dt * 8.5; Y.m.material.opacity = Math.min(1, k * 2.4);
          const b = 1 + (1 - k) * .12; Y.m.scale.set(Y.w * b, Y.h * b, 1);
        } else { Y.m.position.y += dt * 6; Y.m.material.opacity = Math.min(1, k * 2.5); const b = 1 + (1 - k) * .25; Y.m.scale.set(26 * b, 6.5 * b, 1); }
      }
      for (let i = 0; i < HAVUZ; i++) {
        const P = pts[i]; if (P.l <= 0) continue; P.l -= dt;
        if (P.l <= 0) { P.m.visible = false; continue; }
        const k = P.l / P.L; P.vy -= P.g * 14 * dt; P.m.position.x += P.vx * dt; P.m.position.y += P.vy * dt; P.m.position.z += P.vz * dt; P.vx *= .97; P.vz *= .97;
        const sc = P.s2 ? P.s + (P.s2 - P.s) * (1 - k * k * k) : Math.max(.01, P.s * (1 + (1 - k) * P.gr));
        P.m.scale.set(sc * P.oran, sc, 1); const mt = P.m.material;
        mt.opacity = P.o * (P.egri ? Math.min(1, k * 2.2) : k);
        if (P.vr) mt.rotation += P.vr * dt;
        if (P.c2 !== null) { c1.set(P.c1); c2.set(P.c2); mt.color.copy(c1).lerp(c2, Math.min(1, Math.max(0, (1 - k) - .3) * 1.9)); } // önce sıcak beyaz-sarı, sonra kahve is
      }
      kopuk.forEach(f => {
        if (!f.m.visible) return; f.l -= dt; if (f.l <= 0) { f.m.visible = false; return; }
        const k = f.l / f.L; f.m.position.x += f.vx * dt; f.m.position.z += f.vz * dt; f.m.position.y = dalga(f.m.position.x, f.m.position.z, t) + .30;
        const sc = f.s * (1 + (1 - k) * f.b);
        f.m.scale.set(sc * (f.sx || 1), 1, sc * (f.sz || 1));
        if (f.vr) f.m.rotation.y += f.vr * dt;
        f.m.material.opacity = f.o * k;
      });
      // 2-B: Kırılıp yana devrilen 3D direk animasyonu
      for (let i = enkaz3D.length - 1; i >= 0; i--) {
        const d = enkaz3D[i]; d.t += dt;
        if (d.t >= d.maxT) { S.remove(d.g); enkaz3D.splice(i, 1); continue; }
        const dev = Math.min(1, d.t / 1.05);
        d.g.rotation.x = d.yon * (dev * dev) * (Math.PI * .52);
        d.g.position.x += d.vx * dt * Math.max(.1, 1 - d.t * .35);
        d.g.position.z += d.vz * dt * Math.max(.1, 1 - d.t * .35);
        if (dev >= 1 && !d.suyaVurdu) {
          d.suyaVurdu = true;
          suHalkasi(d.g.position.x, d.g.position.z, 3.5 * d.olcek, 3.4, 1.1, .75, 0xe8fbff, false, 0);
        }
        if (d.t > 1.3) d.g.position.y -= dt * 1.8;
      }
    }
  };
  return e;
}

// AAA Deniz Savaşı Can Baremi: oyma demir & antik pirinç çerçeve, gecikmeli hasar izi (damage trail),
// 5 segmentli ölçek çentikleri, gemi adı & sayısal can, entegre kalkan/tamir alt şeridi, hedef kilit vurgusu.
export function canCubugu(S, ayar = {}) {
  const opt = typeof ayar === 'string'
    ? { tip: ayar === '#4fb3e8' ? 'oyuncu' : 'dusman', ad: ayar === '#4fb3e8' ? 'SANCAK GEMİSİ' : 'KORSAN FIRKATEYNİ' }
    : ayar;
  const tip = opt.tip || 'dusman';
  let ad = (opt.ad || (tip === 'oyuncu' ? 'KAPTAN' : 'KORSAN GEMİSİ')).toLocaleUpperCase('tr-TR');
  let maxCan = opt.maxCan || 100;

  const W = 520, H = 132, HD = 2;
  const c = document.createElement('canvas'); c.width = Math.round(W * HD); c.height = Math.round(H * HD);
  const g = c.getContext('2d');
  g.scale(HD, HD);
  const t = new THREE.CanvasTexture(c);
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false });
  const s = new THREE.Sprite(mat);
  const bazW = tip === 'oyuncu' ? 36.5 : 33.5, bazH = bazW * (H / W);
  s.scale.set(bazW, bazH, 1);
  s.renderOrder = 11;
  S.add(s);

  let hp = 1, hayalet = 1, bekle = 0, parla = 0, animSaat = 0;
  let sonDurum = '';

  function cizTuval(kalkanOran, tamirAktif, kilitli, zaman) {
    g.clearRect(0, 0, W, H);
    const v = Math.max(0, Math.min(1, hp));
    const h = Math.max(v, Math.min(1, hayalet));
    const kritik = v > 0 && v <= .26;
    const nabiz = kritik ? .5 + .5 * Math.sin(zaman * 9) : 0;

    // Kilitli düşman dış aura & nişangâh köşeleri
    const bx = 74, by = 54, bw = 416, bh = 36;
    if (kilitli) {
      g.save();
      g.shadowColor = 'rgba(245,190,90,.92)'; g.shadowBlur = 14;
      g.strokeStyle = '#ffdc8a'; g.lineWidth = 4.5;
      // Sol-sağ keskin hedef köşeleri
      g.beginPath();
      g.moveTo(16, 26); g.lineTo(6, 26); g.lineTo(6, 106); g.lineTo(16, 106);
      g.moveTo(W - 16, 26); g.lineTo(W - 6, 26); g.lineTo(W - 6, 106); g.lineTo(W - 16, 106);
      g.stroke();
      g.restore();
    }

    // ---- ÜST ŞERİT: 2× Retina Net Korsan Adı + Sayısal HP (270m kamerada jilet gibi okunur!) ----
    g.save();
    g.lineJoin = 'round';
    g.miterLimit = 2;
    g.textBaseline = 'alphabetic';

    // Yazı arkasında hafif koyu okuma şeridi (turkuaz deniz üstünde %100 kontrast sağlar!)
    const ustGr = g.createLinearGradient(bx - 6, 0, bx + bw + 6, 0);
    ustGr.addColorStop(0, 'rgba(6,10,14,.74)');
    ustGr.addColorStop(.55, 'rgba(6,10,14,.62)');
    ustGr.addColorStop(1, 'rgba(6,10,14,.74)');
    g.fillStyle = ustGr;
    g.beginPath();
    g.roundRect(bx - 4, by - 42, bw + 8, 34, 6);
    g.fill();

    // Korsan / Gemi Adı (kalın, dengeli punto — uzun isimler otomatik sığar!)
    g.font = tip === 'oyuncu'
      ? '800 28px -apple-system, BlinkMacSystemFont, "Segoe UI", "Trebuchet MS", sans-serif'
      : '800 24px -apple-system, BlinkMacSystemFont, "Segoe UI", "Trebuchet MS", sans-serif';
    g.textAlign = 'left';
    g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
    g.lineWidth = 6.5; g.strokeStyle = 'rgba(5,4,3,.98)';
    g.strokeText(ad, bx + 6, by - 14, bw - 144);
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = tip === 'oyuncu' ? '#fff7dc' : kilitli ? '#ffe396' : '#f7edd6';
    g.fillText(ad, bx + 6, by - 14, bw - 144);

    // Sayısal Can Değeri
    g.font = '800 26px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    g.textAlign = 'right';
    const hpSayi = Math.ceil(v * maxCan);
    const hpYazi = `${hpSayi} / ${maxCan}`;
    g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
    g.lineWidth = 6; g.strokeStyle = 'rgba(5,4,3,.98)';
    g.strokeText(hpYazi, bx + bw - 6, by - 14);
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = kritik ? '#ff9685' : '#ffffff';
    g.fillText(hpYazi, bx + bw - 6, by - 14);
    g.restore();

    // ---- ANA ÇUBUK ARKA PLAN & OYMA DEMİR ÇERÇEVE ----
    // Dış gölge
    g.save();
    g.fillStyle = 'rgba(4,3,2,.95)';
    g.fillRect(bx - 6, by - 6, bw + 12, bh + 12);

    // Oksitlenmiş antik pirinç çift çerçeve
    const cerceveGr = g.createLinearGradient(0, by - 4, 0, by + bh + 4);
    if (kilitli) {
      cerceveGr.addColorStop(0, '#ffe29c'); cerceveGr.addColorStop(.5, '#c8923a'); cerceveGr.addColorStop(1, '#5c3c16');
    } else if (kritik) {
      cerceveGr.addColorStop(0, `rgb(${Math.round(210 + nabiz * 45)},${Math.round(90 - nabiz * 30)},${Math.round(65 - nabiz * 20)})`);
      cerceveGr.addColorStop(1, '#4a1814');
    } else {
      cerceveGr.addColorStop(0, '#d8bc82'); cerceveGr.addColorStop(.45, '#8e7449'); cerceveGr.addColorStop(1, '#3e3222');
    }
    g.fillStyle = cerceveGr;
    g.fillRect(bx - 3, by - 3, bw + 6, bh + 6);

    // İç derin oluk
    const oluk = g.createLinearGradient(0, by, 0, by + bh);
    oluk.addColorStop(0, '#0a0908'); oluk.addColorStop(.5, '#171411'); oluk.addColorStop(1, '#0e0c0a');
    g.fillStyle = oluk;
    g.fillRect(bx, by, bw, bh);

    // 1) Gecikmeli Hasar İzi (Beyaz-Altın Eriyen Bant)
    if (h > v + .003) {
      const izGr = g.createLinearGradient(0, by, 0, by + bh);
      izGr.addColorStop(0, '#fff7dc'); izGr.addColorStop(.55, '#f2b84b'); izGr.addColorStop(1, '#b85a1c');
      g.fillStyle = izGr;
      g.fillRect(bx, by, bw * h, bh);
    }

    // 2) Ana Can Dolgusu (Çok katmanlı metalik degrade)
    if (v > 0) {
      const dolgu = g.createLinearGradient(0, by, 0, by + bh);
      if (tip === 'oyuncu') {
        if (v > .5) { dolgu.addColorStop(0, '#72f0b0'); dolgu.addColorStop(.38, '#28b878'); dolgu.addColorStop(.82, '#14784d'); dolgu.addColorStop(1, '#0b4a30'); }
        else if (v > .26) { dolgu.addColorStop(0, '#ffe082'); dolgu.addColorStop(.42, '#e2a12b'); dolgu.addColorStop(.85, '#9e6214'); dolgu.addColorStop(1, '#5e3608'); }
        else { dolgu.addColorStop(0, '#ff8e7a'); dolgu.addColorStop(.4, '#dc3528'); dolgu.addColorStop(.85, '#8f1912'); dolgu.addColorStop(1, '#4f0c08'); }
      } else {
        if (v > .26) { dolgu.addColorStop(0, '#ff7866'); dolgu.addColorStop(.38, '#cc2c22'); dolgu.addColorStop(.82, '#851610'); dolgu.addColorStop(1, '#4a0b08'); }
        else { dolgu.addColorStop(0, '#ffaa7a'); dolgu.addColorStop(.4, '#e62e1e'); dolgu.addColorStop(.85, '#8a120a'); dolgu.addColorStop(1, '#450704'); }
      }
      g.fillStyle = dolgu;
      g.fillRect(bx, by, bw * v, bh);

      // Üst ince parlak cam/metal yansıması
      const cam = g.createLinearGradient(0, by, 0, by + bh * .48);
      cam.addColorStop(0, 'rgba(255,255,255,.38)'); cam.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = cam;
      g.fillRect(bx, by, bw * v, bh * .48);

      // Canın bittiği uçta parlak keskin ışık çizgisi
      if (v < .995) {
        g.fillStyle = 'rgba(255,248,225,.82)';
        g.fillRect(bx + bw * v - 2, by, 2.2, bh);
      }
    }

    // 3) Tamir Aktifken Zümrüt Yenilenme Parıltısı
    if (tamirAktif && v > 0) {
      const kay = ((zaman * 180) % (bw + 90)) - 45;
      const tGr = g.createLinearGradient(bx + kay - 40, 0, bx + kay + 40, 0);
      tGr.addColorStop(0, 'rgba(130,255,195,0)'); tGr.addColorStop(.5, 'rgba(170,255,215,.55)'); tGr.addColorStop(1, 'rgba(130,255,195,0)');
      g.fillStyle = tGr;
      g.fillRect(bx, by, bw * v, bh);
    }

    // 4) 5 Segmentli Ölçek Çentikleri (%20, %40, %60, %80 — %50 ana çentik vurgulu)
    for (let i = 1; i < 5; i++) {
      const x = bx + (bw * i) / 5;
      g.fillStyle = 'rgba(8,6,4,.72)';
      g.fillRect(x - 1, by, 2, bh);
      g.fillStyle = 'rgba(225,198,142,.22)';
      g.fillRect(x + 1, by, 1, bh * .65);
    }
    // Orta %50 küçük pirinç üçgen çentik
    const mx = bx + bw * .5;
    g.fillStyle = '#d8bc82';
    g.beginPath(); g.moveTo(mx - 4, by - 3); g.lineTo(mx + 4, by - 3); g.lineTo(mx, by + 3); g.closePath(); g.fill();

    // 5) Darbe Parlaması (İsabet anında beyaz flaş)
    if (parla > .01) {
      g.fillStyle = `rgba(255,250,230,${(parla * .68).toFixed(3)})`;
      g.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    }

    // 6) Alt Entegre İkinci Şerit (Kalkan Süresi veya Tamir Durumu)
    const sy = by + bh + 6, sh = 7;
    if (kalkanOran > .005 || tamirAktif) {
      g.fillStyle = 'rgba(8,6,4,.85)';
      g.fillRect(bx - 2, sy - 1, bw + 4, sh + 2);
      if (kalkanOran > .005) {
        const kGr = g.createLinearGradient(bx, 0, bx + bw, 0);
        kGr.addColorStop(0, '#5ef0ff'); kGr.addColorStop(.5, '#9bf7ff'); kGr.addColorStop(1, '#36b5e8');
        g.fillStyle = kGr;
        g.fillRect(bx, sy, bw * Math.min(1, kalkanOran), sh);
      } else if (tamirAktif) {
        const a = .55 + .45 * Math.sin(zaman * 7);
        g.fillStyle = `rgba(110,255,180,${a.toFixed(2)})`;
        g.fillRect(bx, sy, bw, sh);
      }
    }

    // ---- SOL UÇ: OYMA ANTİK PİRİNÇ ARMA MADALYONU ----
    const cx = 42, cy = by + bh / 2, r = 28;
    // Dış koyu gölge & pirinç halka
    g.beginPath(); g.arc(cx, cy, r + 3, 0, 6.283); g.fillStyle = '#0a0806'; g.fill();
    const halkaGr = g.createLinearGradient(cx, cy - r, cx, cy + r);
    halkaGr.addColorStop(0, kilitli ? '#ffe39a' : '#dfbe7e'); halkaGr.addColorStop(.5, '#8c7042'); halkaGr.addColorStop(1, '#3b2e1c');
    g.beginPath(); g.arc(cx, cy, r + 1, 0, 6.283); g.fillStyle = halkaGr; g.fill();
    // İç koyu yağlıboya fon
    const icGr = g.createRadialGradient(cx, cy - 5, 2, cx, cy, r - 3);
    if (tip === 'oyuncu') { icGr.addColorStop(0, '#2a5a52'); icGr.addColorStop(1, '#0b1c1a'); }
    else { icGr.addColorStop(0, '#5e231d'); icGr.addColorStop(1, '#180908'); }
    g.beginPath(); g.arc(cx, cy, r - 3, 0, 6.283); g.fillStyle = icGr; g.fill();

    // Arma ikonu: Oyuncu = Altın Pusula/Taç · Düşman = Çapraz Kılıç/Korsan Arması
    g.strokeStyle = '#f0d8a2'; g.fillStyle = '#f0d8a2'; g.lineWidth = 2.2; g.lineCap = 'round'; g.lineJoin = 'round';
    if (tip === 'oyuncu') {
      // Kraliyet / Kaptan Yıldız-Pusula
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2, rr = i % 2 === 0 ? 12 : 4.5;
        const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
        i === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
      }
      g.closePath(); g.fill();
      g.beginPath(); g.arc(cx, cy, 3, 0, 6.283); g.fillStyle = '#15302c'; g.fill();
    } else {
      // Çapraz korsan kılıçları
      g.beginPath();
      g.moveTo(cx - 10, cy - 10); g.lineTo(cx + 10, cy + 10);
      g.moveTo(cx + 10, cy - 10); g.lineTo(cx - 10, cy + 10);
      g.stroke();
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(cx - 10, cy + 5); g.lineTo(cx - 5, cy + 10);
      g.moveTo(cx + 10, cy + 5); g.lineTo(cx + 5, cy + 10);
      g.stroke();
    }

    // Sağ uç süsleme perçini
    g.fillStyle = '#d4b578';
    g.beginPath(); g.moveTo(bx + bw + 3, by + bh / 2 - 5); g.lineTo(bx + bw + 10, by + bh / 2); g.lineTo(bx + bw + 3, by + bh / 2 + 5); g.closePath(); g.fill();
    g.restore();

    t.needsUpdate = true;
  }

  const ciz = v => {
    const yeni = Math.max(0, Math.min(1, v));
    if (yeni < hp - .001) { bekle = .28; parla = 1; }
    else if (yeni > hp + .001) { hayalet = Math.max(hayalet, yeni); }
    hp = yeni;
    if (hayalet < hp) hayalet = hp;
    cizTuval(0, false, false, 0);
    sonDurum = '';
  };

  function guncelle(v, dt, durum = {}) {
    const yeni = Math.max(0, Math.min(1, v));
    if (yeni < hp - .001) { bekle = .28; parla = 1; }
    hp = yeni;
    if (hayalet < hp) hayalet = hp;
    if (bekle > 0) bekle = Math.max(0, bekle - dt);
    else if (hayalet > hp) hayalet = Math.max(hp, hayalet - dt * .48);
    if (parla > 0) parla = Math.max(0, parla - dt * 4.5);

    const kalkanOran = durum.kalkanOran || 0;
    const tamirAktif = !!durum.tamirAktif;
    const kilitli = !!durum.kilitli;
    const zaman = durum.t || 0;

    // Kilitli düşman barı hafifçe öne çıksın
    const olcek = kilitli ? 1.12 : 1;
    s.scale.set(bazW * olcek, bazH * olcek, 1);

    const kritik = hp > 0 && hp <= .26;
    const animasyonlu = hayalet > hp + .002 || parla > .01 || kritik || tamirAktif;
    const imza = `${Math.round(hp * 200)}|${Math.round(kalkanOran * 40)}|${tamirAktif ? 1 : 0}|${kilitli ? 1 : 0}`;
    animSaat += dt;
    // Durum değiştiğinde ANINDA çiz; devam eden animasyonlarda 16 FPS throttle ile CPU/GPU yükünü %75 azalt!
    if (imza !== sonDurum || (animasyonlu && animSaat >= .062)) {
      sonDurum = imza;
      animSaat = 0;
      cizTuval(kalkanOran, tamirAktif, kilitli, zaman);
    }
  }

  const maxCanAyarla = n => { maxCan = Math.max(1, Math.round(n || 100)); sonDurum = ''; cizTuval(0, false, false, 0); };
  const adAyarla = yeniAd => {
    const temiz = String(yeniAd || '').trim();
    const guncel = (temiz || (tip === 'oyuncu' ? 'KAPTAN' : 'KORSAN GEMİSİ')).toLocaleUpperCase('tr-TR');
    if (guncel === ad) return;
    ad = guncel;
    sonDurum = '';
    cizTuval(0, false, false, 0);
  };
  cizTuval(0, false, false, 0);
  return { s, ciz, guncelle, maxCanAyarla, adAyarla };
}

// Gemiyi saran saydam kalkan balonu (kenarları parlayan).
export function kalkanBalonu(S, renk) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(renk) }, t: { value: 0 }, a: { value: 0 } },
    vertexShader: `varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 c;uniform float t;uniform float a;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.2);float b=.5+.5*sin(t*4.+vN.y*9.+vN.x*5.);gl_FragColor=vec4(c*(.5+f*1.6),clamp((.06+f*.7)*a*(.8+.2*b),0.,1.));}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  }));
  m.scale.set(12.5, 8, 6.8); m.visible = false; m.renderOrder = 6; S.add(m);
  return {
    m,
    vur() { m.material.uniforms.a.value = 2.2; },
    guncelle(s, h0, t, dt) {
      const u = m.material.uniforms; u.a.value += ((s.sh > 0 ? 1 : 0) - u.a.value) * Math.min(1, dt * 4); u.t.value = t;
      m.visible = u.a.value > .02; m.position.set(s.x, h0 + 3, s.z); m.rotation.y = s.h;
    }
  };
}
