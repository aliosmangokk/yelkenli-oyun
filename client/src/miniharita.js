import { ADALAR, LIMAN, aktifHaritaAl } from '../../shared/sim.js';
import { KORSAN_AILELERI, aileBul } from '../../shared/aileler.js';
import { NPC_KAPALI_HARITALAR } from '../../shared/npcHarita.js';
import { LONCA_KONUMLAR } from './kralKatiliLonca.js';
import { haritaBul, gecerliHaritaId } from '../../shared/haritalar.js';
import { haritaKomsu } from '../../shared/haritaDuzeni.js';
import { adaKucukAl } from './render/adaYukle.js';
import { KAMERA_SAG, KAMERA_YUKARI } from './render/sahne.js';

// V1 Arayüz · Oyma Ahşap & Barok Pirinç Mini Harita
// Gerçek 4K ada görselleri (oyundaki kamera izdüşümüyle birebir), aile devriye halkaları & mühürleri, canlı gemiler.
// Tıklayınca gemin doğrudan tıklanan koordinata A* rota çizer!
export function miniharitaKur({ canvas, tiklandi }) {
  if (!canvas) return { ciz() {} };
  const g = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const K = W / 176; // 176px tabanlı tüm işaret boyutları HiDPI tuvale ölçeklenir
  let YARICAP = haritaBul(aktifHaritaAl()).yaricap; // Kare harita sınırı (±m), haritaya özel
  const R = W / 2 - 6 * K;

  const dunyaToPx = (x, z) => [W / 2 + (x / YARICAP) * R, H / 2 + (z / YARICAP) * R];
  const pxToDunya = (px, py) => ({ x: ((px - W / 2) / R) * YARICAP, z: ((py - H / 2) / R) * YARICAP });

  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    if (tiklandi) tiklandi(pxToDunya(px, py));
  });

  // Statik katman (deniz, pusula gülü, adalar, halkalar, mühürler) yalnız açılışta + her ada görseli yüklendiğinde 1 kez çizilir
  const statikCv = document.createElement('canvas');
  statikCv.width = W; statikCv.height = H;
  const sg = statikCv.getContext('2d');

  // Ada görselinin zemin izdüşümü (dunya.js uvBul'un tersi): görsel uv → dünya (x, z)
  const Sx = KAMERA_SAG.x, Sz = KAMERA_SAG.z, Yx = KAMERA_YUKARI.x, Yz = KAMERA_YUKARI.z;
  const det = Sx * Yz - Sz * Yx;
  const uvDunya = (A, u, w) => {
    const uu = A.ayna ? 1 - u : u;
    const a = (uu - .5) * A.en, b = (w - .5) * A.boy;
    return [A.x + (a * Yz - b * Sz) / det, A.z + (b * Sx - a * Yx) / det];
  };

  let aktifHaritaId = aktifHaritaAl();
  let adaImg = [];
  function adaGorselYukle(hid) {
    aktifHaritaId = gecerliHaritaId(hid);
    const hCfg = haritaBul(aktifHaritaId);
    YARICAP = hCfg.yaricap;
    const liste = adaImg = hCfg.adalar.map(() => null);
    liste.forEach((_, i) => {
      const a = hCfg.adaGorsel[i % hCfg.adaGorsel.length];
      adaKucukAl(a.url, !!a.karli).then(kucuk => {
        liste[i] = kucuk;
        if (liste === adaImg) statikCiz();
      }, () => {});
    });
    statikCiz();
  }

  function limanMuhru(x, y) {
    sg.save();
    sg.translate(x, y); sg.scale(K, K);
    sg.beginPath(); sg.arc(0, 0, 7, 0, 6.283);
    sg.fillStyle = '#0b2a3d'; sg.shadowColor = 'rgba(0,0,0,.7)'; sg.shadowBlur = 5; sg.fill();
    sg.shadowBlur = 0; sg.lineWidth = 1.5; sg.strokeStyle = '#ffd46e'; sg.stroke();
    // Çapa: halka, gövde, kol, tırnaklar
    sg.lineWidth = 1.25; sg.lineCap = 'round'; sg.strokeStyle = '#ffe9b0';
    sg.beginPath(); sg.arc(0, -3.6, 1.1, 0, 6.283);
    sg.moveTo(0, -2.5); sg.lineTo(0, 4.3);
    sg.moveTo(-2, -1); sg.lineTo(2, -1);
    sg.moveTo(-3.7, 1.2); sg.quadraticCurveTo(-3.2, 4.3, 0, 4.3); sg.quadraticCurveTo(3.2, 4.3, 3.7, 1.2);
    sg.stroke();
    sg.restore();
  }

  function statikCiz() {
    const hCfg = haritaBul(aktifHaritaId);
    // Derin turkuaz / buz-lacivert deniz + kenarda koyulaşan vinyet
    const bg = sg.createRadialGradient(W / 2, H / 2, 10 * K, W / 2, H / 2, W * .72);
    if (aktifHaritaId === 'map2') {
      bg.addColorStop(0, '#24566d'); bg.addColorStop(.7, '#1a4256'); bg.addColorStop(1, '#0e2735');
    } else if (aktifHaritaId === 'map3') {
      bg.addColorStop(0, '#26728c'); bg.addColorStop(.7, '#164d62'); bg.addColorStop(1, '#0c2c3a');
    } else if (aktifHaritaId === 'cam') {
      bg.addColorStop(0, '#0f4553'); bg.addColorStop(.7, '#0a323e'); bg.addColorStop(1, '#051d26');
    } else if (aktifHaritaId === 'baharat') {
      bg.addColorStop(0, '#1b5563'); bg.addColorStop(.7, '#143e4a'); bg.addColorStop(1, '#0b2831');
    } else if (aktifHaritaId === 'karayip') {
      bg.addColorStop(0, '#1c5f73'); bg.addColorStop(.7, '#144a5e'); bg.addColorStop(1, '#0b2c3b');
    } else if (aktifHaritaId === 'endulus') {
      bg.addColorStop(0, '#1d5b7d'); bg.addColorStop(.7, '#154663'); bg.addColorStop(1, '#0b2a3f');
    } else if (aktifHaritaId === 'avustralya') {
      bg.addColorStop(0, '#1f728c'); bg.addColorStop(.7, '#16576e'); bg.addColorStop(1, '#0b3242');
    } else if (aktifHaritaId === 'misir') {
      bg.addColorStop(0, '#1e4a56'); bg.addColorStop(.7, '#133642'); bg.addColorStop(1, '#091f27');
    } else if (aktifHaritaId === 'japonya') {
      bg.addColorStop(0, '#2a4c62'); bg.addColorStop(.7, '#1d394c'); bg.addColorStop(1, '#0e212e');
    } else if (aktifHaritaId === 'afrika') {
      bg.addColorStop(0, '#1e4648'); bg.addColorStop(.7, '#143235'); bg.addColorStop(1, '#0a1d1f');
    } else if (aktifHaritaId === 'sibirya') {
      bg.addColorStop(0, '#14394c'); bg.addColorStop(.7, '#0d2837'); bg.addColorStop(1, '#061620');
    } else if (aktifHaritaId === 'kanada') {
      bg.addColorStop(0, '#1b485b'); bg.addColorStop(.7, '#143a49'); bg.addColorStop(1, '#081d26');
    } else if (aktifHaritaId === 'muson') {
      bg.addColorStop(0, '#1d6262'); bg.addColorStop(.7, '#144c4d'); bg.addColorStop(1, '#0a2b2c');
    } else if (aktifHaritaId === 'cin') {
      bg.addColorStop(0, '#2b5f55'); bg.addColorStop(.7, '#1f4a43'); bg.addColorStop(1, '#11302c');
    } else if (aktifHaritaId === 'map1') {
      bg.addColorStop(0, '#1c4c46'); bg.addColorStop(.7, '#143a37'); bg.addColorStop(1, '#0a2423');
    } else if (aktifHaritaId === 'ruh') {
      bg.addColorStop(0, '#101230'); bg.addColorStop(.68, '#08091b'); bg.addColorStop(1, '#03030d');
    } else {
      bg.addColorStop(0, '#1f6f7e'); bg.addColorStop(.7, '#124a57'); bg.addColorStop(1, '#0a2a33');
    }
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.fillStyle = bg; sg.fillRect(0, 0, W, H);

    // 16 kollu pusula gülü + 2 mesafe çemberi
    sg.strokeStyle = 'rgba(226,196,130,.15)'; sg.lineWidth = .8 * K;
    sg.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      sg.moveTo(W / 2, H / 2); sg.lineTo(W / 2 + Math.cos(a) * W, H / 2 + Math.sin(a) * H);
    }
    sg.stroke();
    sg.beginPath(); sg.arc(W / 2, H / 2, W * .28, 0, 6.283); sg.stroke();
    sg.beginPath(); sg.arc(W / 2, H / 2, W * .44, 0, 6.283); sg.stroke();

    // Map 1: Aile devriye halkaları (Map 2'de yok!)
    if (aktifHaritaId === 'map1' && !NPC_KAPALI_HARITALAR.includes('map1')) {
      for (const aile of KORSAN_AILELERI) {
        const [fx, fy] = dunyaToPx(aile.merkezX, aile.merkezZ);
        sg.save();
        sg.setLineDash([3 * K, 3 * K]);
        sg.strokeStyle = aile.renkHex; sg.globalAlpha = .42; sg.lineWidth = 1.1 * K;
        sg.beginPath(); sg.arc(fx, fy, (aile.devriyeMaxR / YARICAP) * R, 0, 6.283); sg.stroke();
        sg.restore();
      }
    }

    // Gerçek ada görselleri (oyundaki kamera açısı + ayna ile birebir aynı yön)
    hCfg.adalar.forEach(([ax, az, ar], i) => {
      const img = adaImg[i];
      const a = hCfg.adaGorsel[i % hCfg.adaGorsel.length];
      if (!img) {
        const [px, py] = dunyaToPx(ax, az);
        sg.beginPath(); sg.arc(px, py, Math.max(4 * K, (ar / YARICAP) * R), 0, 6.283);
        sg.fillStyle = aktifHaritaId === 'map2' ? '#b8d7e6' : '#4a4332'; sg.fill();
        return;
      }
      const A = { x: a.mx != null ? a.x : ax, z: a.mx != null ? a.z : az, en: a.genislik, boy: a.genislik * a.boy / a.en, ayna: !!a.ayna };
      const [o0, o1] = dunyaToPx(...uvDunya(A, 0, 1));
      const [r0, r1] = dunyaToPx(...uvDunya(A, 1, 1));
      const [b0, b1] = dunyaToPx(...uvDunya(A, 0, 0));
      const iw = img.width, ih = img.height;
      sg.save();
      sg.setTransform((r0 - o0) / iw, (r1 - o1) / iw, (b0 - o0) / ih, (b1 - o1) / ih, o0, o1);
      sg.shadowColor = 'rgba(0,0,0,.55)'; sg.shadowBlur = 40;
      sg.drawImage(img, 0, 0);
      sg.restore();
    });

    // Kare harita dış sınırı (net görünür çerçeve)
    sg.save();
    sg.strokeStyle = aktifHaritaId === 'map2' ? 'rgba(130,236,255,.72)' : aktifHaritaId === 'ruh' ? 'rgba(168,98,255,.78)' : 'rgba(255,212,120,.65)';
    sg.lineWidth = 1.6 * K;
    // Komşu denize açılan kenar altın çizgi, kapalı kenar kırmızı (Ruh Ağacı Koyu düzende yok, tek renk kalır)
    const duzende = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => haritaKomsu(aktifHaritaId, dx, dz));
    if (!duzende) sg.strokeRect(W / 2 - R, H / 2 - R, R * 2, R * 2);
    else for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const acik = !!haritaKomsu(aktifHaritaId, dx, dz);
      sg.strokeStyle = acik ? 'rgba(255,212,120,.85)' : 'rgba(196,62,44,.85)';
      sg.beginPath();
      sg.moveTo(W / 2 + (dx || -1) * R, H / 2 + (dz || -1) * R);
      sg.lineTo(W / 2 + (dx || 1) * R, H / 2 + (dz || 1) * R);
      sg.stroke();
    }
    sg.restore();

    // Map 1: Aile kale mühürleri
    if (aktifHaritaId === 'map1' && !NPC_KAPALI_HARITALAR.includes('map1')) {
      for (const aile of KORSAN_AILELERI) {
        const [fx, fy] = dunyaToPx(aile.merkezX, aile.merkezZ);
        sg.beginPath(); sg.arc(fx, fy, 6.2 * K, 0, 6.283);
        sg.fillStyle = '#140d07'; sg.fill();
        sg.lineWidth = 1.5 * K; sg.strokeStyle = aile.renkHex; sg.stroke();
        sg.fillStyle = aile.renkHex;
        sg.font = `700 ${7.5 * K}px Georgia,serif`; sg.textAlign = 'center'; sg.textBaseline = 'middle';
        sg.fillText(aile.harf || 'K', fx, fy + .5 * K);
      }
    }

    // Kral Katili Pazarı mührü (statik katman — 0 per-frame maliyet)
    const loncaKnm = LONCA_KONUMLAR[aktifHaritaId];
    if (loncaKnm) {
      const [lx, ly] = dunyaToPx(loncaKnm.x, loncaKnm.z);
      sg.beginPath(); sg.arc(lx, ly, 6.5 * K, 0, 6.283);
      sg.fillStyle = '#3b0e0a'; sg.fill();
      sg.lineWidth = 1.6 * K; sg.strokeStyle = '#ffd46e'; sg.stroke();
      sg.fillStyle = '#ffd46e';
      sg.font = `700 ${7.8 * K}px Georgia,serif`; sg.textAlign = 'center'; sg.textBaseline = 'middle';
      sg.fillText('⚔', lx, ly + .4 * K);
    }

    // Ana liman işareti: liman ağzında altın çapalı mühür (statik katman; tıklayınca rota limana gider)
    limanMuhru(...dunyaToPx(hCfg.liman.guvenli.x, hCfg.liman.guvenli.z));

    // K / G / D / B pusula harfleri
    sg.fillStyle = 'rgba(240,214,150,.78)'; sg.font = `700 ${8 * K}px Georgia,serif`; sg.textAlign = 'center'; sg.textBaseline = 'middle';
    sg.fillText('K', W / 2, 7 * K); sg.fillText('G', W / 2, H - 7 * K);
    sg.fillText('B', 7 * K, H / 2); sg.fillText('D', W - 7 * K, H / 2);

    // Kenar vinyeti
    const v = sg.createRadialGradient(W / 2, H / 2, W * .36, W / 2, H / 2, W * .72);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)');
    sg.fillStyle = v; sg.fillRect(0, 0, W, H);
  }
  adaGorselYukle(aktifHaritaId);

  // Dinamik katman: dizi üretmeyen (Zero-GC) satır içi dönüşüm
  const mx = x => W / 2 + (x / YARICAP) * R, my = z => H / 2 + (z / YARICAP) * R;
  let gx = 0, gz = 0, gR2 = 0;
  const gorulur = (x, z) => (x - gx) * (x - gx) + (z - gz) * (z - gz) <= gR2;
  function ciz({ oyuncu, hedef, dusmanlar, sandiklar, ficilar, uzakOyuncular, t, gorusYaricap = 240, tipiAktif = false, gecitAcik = false, benimFiloKisaltma = '', filoIsaretler = null }) {
    g.drawImage(statikCv, 0, 0);
    const etkinR = tipiAktif ? Math.min(gorusYaricap, 115) : gorusYaricap;
    gx = oyuncu.x; gz = oyuncu.z; gR2 = etkinR * etkinR;

    // Buz Geçidi / Güney Geçidi işareti
    const bg = haritaBul(aktifHaritaId).buzGecidi;
    if (bg && gecitAcik) {
      const gxP = mx(bg.x), gyP = my(bg.z);
      const nabiz = 4.6 + 1.4 * Math.sin(t * 4);
      g.save();
      g.fillStyle = 'rgba(130, 240, 255, 0.92)';
      g.strokeStyle = '#ffe594';
      g.lineWidth = 1.4 * K;
      g.beginPath();
      g.moveTo(gxP, gyP - nabiz * K);
      g.lineTo(gxP + nabiz * K, gyP);
      g.lineTo(gxP, gyP + nabiz * K);
      g.lineTo(gxP - nabiz * K, gyP);
      g.closePath();
      g.fill(); g.stroke();
      g.restore();
    }

    // Hedef rota çizgisi
    if (hedef) {
      const ox = mx(oyuncu.x), oy = my(oyuncu.z), hx = mx(hedef.x), hy = my(hedef.z);
      g.save(); g.setLineDash([3 * K, 3 * K]); g.strokeStyle = 'rgba(255,222,135,.75)'; g.lineWidth = 1.2 * K;
      g.beginPath(); g.moveTo(ox, oy);
      if (oyuncu.yol?.length) for (const q of oyuncu.yol) g.lineTo(mx(q.x), my(q.z)); // geminin gerçek kavisli yolu
      else g.lineTo(hx, hy);
      g.stroke();
      g.restore();
    }

    // Yüzen ganimet sandıkları (nabız atan altın / zümrüt)
    g.globalAlpha = .6 + .4 * Math.sin(t * 6);
    for (const s of sandiklar) {
      if (!gorulur(s.x, s.z)) continue;
      g.fillStyle = s.nadir ? '#6effbe' : '#ffd65c';
      g.beginPath(); g.arc(mx(s.x), my(s.z), 3 * K, 0, 6.283); g.fill();
    }
    g.globalAlpha = 1;

    // Barut fıçıları
    for (const f of ficilar) {
      if (!gorulur(f.x, f.z)) continue;
      g.fillStyle = '#ff6b4a'; g.fillRect(mx(f.x) - 1.5 * K, my(f.z) - 1.5 * K, 3 * K, 3 * K);
    }

    // Düşmanlar: yalnız görüş alanındakiler (AOI dışındakiler sunucudan konum almaz → sahte küme çizilmez!)
    for (const d of dusmanlar) {
      if (d.kule) { // Filo Adası kulesi yerinde durur: hep görünür, yıkılınca söner
        const kx = mx(d.s.x), ky = my(d.s.z), a = 2.6 * K, var_ = d.s.hp > 0;
        g.fillStyle = var_ ? d.sahipRenk || '#f0c766' : '#6d655a'; g.strokeStyle = '#1c130a'; g.lineWidth = 1 * K;
        g.beginPath(); g.rect(kx - a, ky - a, a * 2, a * 2); g.fill(); g.stroke();
        continue;
      }
      if (d.s.hp <= 0 || d.aoiAktif === false || !gorulur(d.s.x, d.s.z)) continue;
      const dx = mx(d.s.x), dy = my(d.s.z);
      const aile = d.aileId ? aileBul(d.aileId) : null;
      g.beginPath();
      if (d.dost) {
        g.arc(dx, dy, 3 * K, 0, 6.283); g.fillStyle = '#7fe3ff'; g.fill();
        g.strokeStyle = '#140d07'; g.lineWidth = 1 * K; g.stroke();
      } else if (d.s.tip === 'boss') {
        g.arc(dx, dy, 5 * K, 0, 6.283); g.fillStyle = '#ff3b2f'; g.fill();
        g.strokeStyle = '#ffe07a'; g.lineWidth = 1.6 * K; g.stroke();
      } else if (aile) {
        const buyuk = (d.kademe || 1) >= 3 || d.s.tip === 'buyuk';
        const rutbe = d.rutbe || 0;
        const r = (buyuk ? 3.9 : 3.1) * K + (rutbe >= 2 ? 0.8 * K : rutbe >= 1 ? 0.4 * K : 0);
        if (rutbe >= 1) {
          g.beginPath();
          g.arc(dx, dy, r + (rutbe >= 2 ? 2.4 : 1.7) * K, 0, 6.283);
          g.strokeStyle = rutbe >= 3 ? '#ff9442' : '#ffe07a';
          g.lineWidth = (rutbe >= 2 ? 1.5 : 1.1) * K;
          g.stroke();
          g.beginPath();
        }
        g.arc(dx, dy, r, 0, 6.283); g.fillStyle = aile.renkHex; g.fill();
        g.lineWidth = (buyuk || rutbe >= 1 ? 1.3 : 1) * K; g.strokeStyle = (buyuk || rutbe >= 1) ? '#fff1c4' : '#140d07'; g.stroke();
        // Filo sancağı: tepesinde küçük altın flama
        if (d.sancak) {
          g.beginPath(); g.moveTo(dx, dy - r); g.lineTo(dx, dy - r - 7 * K); g.strokeStyle = '#ffe07a'; g.lineWidth = 1.2 * K; g.stroke();
          g.beginPath(); g.moveTo(dx, dy - r - 7 * K); g.lineTo(dx + 5 * K, dy - r - 5 * K); g.lineTo(dx, dy - r - 3 * K); g.fillStyle = '#ffd24a'; g.fill();
        }
      } else if (d.s.tip === 'kraken') {
        g.arc(dx, dy, 4 * K, 0, 6.283); g.fillStyle = '#c56eff'; g.fill();
        g.strokeStyle = '#f5d0ff'; g.lineWidth = 1 * K; g.stroke();
      } else {
        g.arc(dx, dy, 3.2 * K, 0, 6.283); g.fillStyle = '#eb483e'; g.fill();
      }
    }

    // Çevrimiçi diğer kaptanlar: filo üyesi (filo rengi elmas + altın çerçeve, harita genelinde görünür),
    // grup üyesi (zümrüt daire), AOI içindeki diğer kaptanlar (turkuaz nokta)
    if (uzakOyuncular) {
      const ox0 = mx(oyuncu.x), oy0 = my(oyuncu.z);
      for (const u of uzakOyuncular.values()) {
        const ayniFilo = !!(u.filoIliski === 'ayni' || (!u.filoIliski && benimFiloKisaltma && u.filoKisaltma && u.filoKisaltma === benimFiloKisaltma));
        const muttefikFilo = u.filoIliski === 'muttefik';
        const dusmanFilo = u.filoIliski === 'dusman';
        const refakatBag = !!u.refakatBag;
        if (!u.aoiAktif && !u.ayniGrup && !ayniFilo && !muttefikFilo && !refakatBag) continue;
        if ((u.s?.hp ?? 1) <= 0) continue;
        const uwx = u.s ? u.s.x : u.x, uwz = u.s ? u.s.z : u.z;
        if (!u.ayniGrup && !ayniFilo && !muttefikFilo && !refakatBag && !gorulur(uwx, uwz)) continue;
        const ux = mx(uwx), uy = my(uwz);
        if (refakatBag) {
          g.save();
          g.setLineDash([3.5 * K, 3 * K]);
          g.strokeStyle = 'rgba(255, 224, 130, 0.85)';
          g.lineWidth = 1.4 * K;
          g.beginPath(); g.moveTo(ox0, oy0); g.lineTo(ux, uy); g.stroke();
          g.restore();
        }
        if (ayniFilo || muttefikFilo) {
          const r = (ayniFilo ? 4.9 : 4.4) * K;
          g.save();
          g.beginPath();
          g.moveTo(ux, uy - r);
          g.lineTo(ux + r, uy);
          g.lineTo(ux, uy + r);
          g.lineTo(ux - r, uy);
          g.closePath();
          g.fillStyle = muttefikFilo ? '#4eff9c' : (u.filoRenk || '#f5db98');
          g.fill();
          g.lineWidth = 1.4 * K;
          g.strokeStyle = muttefikFilo ? '#d8fff0' : '#fff5cf';
          g.stroke();
          g.restore();
        } else {
          g.beginPath(); g.arc(ux, uy, (u.ayniGrup || dusmanFilo ? 4.2 : 3.6) * K, 0, 6.283);
          g.fillStyle = u.ayniGrup ? '#4eff9c' : dusmanFilo ? '#ff4646' : '#5ef0ff'; g.fill();
          g.strokeStyle = dusmanFilo ? '#ffd0cc' : '#ffffff'; g.lineWidth = 1 * K; g.stroke();
        }
      }
    }

    // Aktif Filo Hızlı İşaret Bayrakları (aynı haritada 18 sn nabız halkası + ikon)
    if (Array.isArray(filoIsaretler) && filoIsaretler.length) {
      for (let i = 0; i < filoIsaretler.length; i++) {
        const is = filoIsaretler[i];
        if (!is || is.haritaId !== aktifHaritaId) continue;
        const ix = mx(is.x), iy = my(is.z);
        const faz = ((t * 1.4 + i * 0.37) % 1);
        const halkaR = (4.5 + faz * 12) * K;
        g.save();
        g.globalAlpha = Math.max(0.12, 1 - faz);
        g.strokeStyle = is.renk || '#ffe078';
        g.lineWidth = 1.8 * K;
        g.beginPath(); g.arc(ix, iy, halkaR, 0, 6.283); g.stroke();
        g.globalAlpha = 1;
        g.fillStyle = '#07131a';
        g.beginPath(); g.arc(ix, iy, 5.8 * K, 0, 6.283); g.fill();
        g.lineWidth = 1.4 * K;
        g.strokeStyle = is.renk || '#ffe078';
        g.stroke();
        g.fillStyle = '#fff6dc';
        g.font = `700 ${7.2 * K}px -apple-system,sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(is.ikon || '⚓', ix, iy + 0.5 * K);
        g.restore();
      }
    }

    // Oyuncunun görüş / sis ufuk çemberi
    const ox = mx(oyuncu.x), oy = my(oyuncu.z);
    const gorPx = Math.max(12 * K, (etkinR / YARICAP) * R);

    // Tipi Fırtınası sırasında mini haritayı yumuşakça örten sinematik buzlu sis perdesi
    if (tipiAktif) {
      g.save();
      const fg = g.createRadialGradient(ox, oy, gorPx * 0.25, ox, oy, gorPx * 1.95);
      fg.addColorStop(0, 'rgba(205, 238, 252, 0)');
      fg.addColorStop(0.38, 'rgba(182, 224, 242, 0.24)');
      fg.addColorStop(0.72, 'rgba(148, 198, 222, 0.62)');
      fg.addColorStop(1, 'rgba(112, 164, 190, 0.86)');
      g.fillStyle = fg;
      g.fillRect(0, 0, W, H);
      g.restore();
    }

    g.save();
    g.setLineDash([4 * K, 4 * K]);
    g.strokeStyle = tipiAktif ? 'rgba(215,245,255,.72)' : 'rgba(155,232,245,.40)'; g.lineWidth = 1 * K;
    g.beginPath(); g.arc(ox, oy, gorPx, 0, 6.283); g.stroke();
    g.restore();

    // Oyuncu gemisi (yön oku)
    g.save(); g.translate(ox, oy); g.rotate(-oyuncu.h); g.scale(K, K);
    g.fillStyle = '#7affb8'; g.strokeStyle = '#081810'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(6.5, 0); g.lineTo(-4.5, -4); g.lineTo(-2.5, 0); g.lineTo(-4.5, 4); g.closePath();
    g.fill(); g.stroke();
    g.restore();
  }

  return { ciz, haritaYenile: adaGorselYukle, statikTazele: statikCiz };
}
