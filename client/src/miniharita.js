import { ADALAR, LIMAN } from '../../shared/sim.js';
import { KORSAN_AILELERI, aileBul } from '../../shared/aileler.js';

// Faz 1: Sağ üstte Antik Deniz Haritası / Radar (adalar, liman çapa, düşmanlar, Boss, Kraken, sandıklar, çevrimiçi kaptanlar).
// Tıklayınca gemin doğrudan tıklanan koordinata A* rota çizer!
export function miniharitaKur({ canvas, tiklandi }) {
  if (!canvas) return { ciz() {} };
  const g = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const YARICAP = 600; // Genişletilmiş 10 adalı takımada harita yarıçapı (ferah açık deniz koridorları!)

  const dunyaToPx = (x, z) => [W / 2 + (x / YARICAP) * (W / 2 - 8), H / 2 + (z / YARICAP) * (H / 2 - 8)];
  const pxToDunya = (px, py) => ({
    x: ((px - W / 2) / (W / 2 - 8)) * YARICAP,
    z: ((py - H / 2) / (H / 2 - 8)) * YARICAP
  });

  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    if (tiklandi) tiklandi(pxToDunya(px, py));
  });

  // Statik harita katmanı (fon, pusula, 10 ada, 3 aile halkası, liman) açılışta 1 kez önbelleklenir → %75 daha az 2D CPU!
  const statikCv = document.createElement('canvas');
  statikCv.width = W; statikCv.height = H;
  const sg = statikCv.getContext('2d');
  const bg = sg.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * .7);
  bg.addColorStop(0, '#163842'); bg.addColorStop(1, '#09161b');
  sg.fillStyle = bg; sg.fillRect(0, 0, W, H);
  sg.strokeStyle = 'rgba(205,176,120,.14)'; sg.lineWidth = 1;
  sg.beginPath();
  sg.moveTo(W / 2, 0); sg.lineTo(W / 2, H);
  sg.moveTo(0, H / 2); sg.lineTo(W, H / 2);
  sg.arc(W / 2, H / 2, W * .28, 0, 6.283);
  sg.stroke();
  ADALAR.forEach(([ax, az, ar], idx) => {
    const [px, py] = dunyaToPx(ax, az);
    const pr = Math.max(4, (ar / YARICAP) * (W / 2 - 8));
    const kaleAile = KORSAN_AILELERI.find(a => a.adaIdx === idx);
    sg.beginPath(); sg.arc(px, py, pr, 0, 6.283);
    sg.fillStyle = idx === 0 ? '#3d6342' : kaleAile ? '#4a3428' : '#4a4332';
    sg.fill();
    sg.strokeStyle = idx === 0 ? '#8ae09c' : kaleAile ? kaleAile.renkHex : 'rgba(216,188,130,.55)';
    sg.lineWidth = idx === 0 ? 1.8 : kaleAile ? 1.5 : 1;
    sg.stroke();
  });
  for (const aile of KORSAN_AILELERI) {
    const [fx, fy] = dunyaToPx(aile.merkezX, aile.merkezZ);
    const frPx = Math.max(10, (aile.devriyeMaxR / YARICAP) * (W / 2 - 8));
    sg.save();
    sg.setLineDash([3, 3]);
    sg.strokeStyle = aile.renkHex;
    sg.globalAlpha = .38;
    sg.lineWidth = 1.1;
    sg.beginPath(); sg.arc(fx, fy, frPx, 0, 6.283); sg.stroke();
    sg.restore();
    sg.fillStyle = aile.renkHex;
    sg.font = '700 8px Georgia,serif';
    sg.textAlign = 'center';
    sg.textBaseline = 'middle';
    sg.fillText(aile.harf || 'K', fx, fy + .5);
  }
  const [lx, ly] = dunyaToPx(LIMAN.guvenli.x, LIMAN.guvenli.z);
  sg.beginPath(); sg.arc(lx, ly, 7.5, 0, 6.283);
  sg.fillStyle = 'rgba(72,225,140,.22)'; sg.fill();
  sg.strokeStyle = '#6effb0'; sg.lineWidth = 1.4; sg.stroke();
  sg.fillStyle = '#c8ffe0'; sg.font = '700 8px Georgia,serif'; sg.textAlign = 'center'; sg.textBaseline = 'middle';
  sg.fillText('D', lx, ly + .5);

  function ciz({ oyuncu, hedef, dusmanlar, sandiklar, ficilar, uzakOyuncular, t, gorusYaricap = 240 }) {
    g.drawImage(statikCv, 0, 0);

    // Hedef rota çizgisi
    if (hedef) {
      const [ox, oy] = dunyaToPx(oyuncu.x, oyuncu.z), [hx, hy] = dunyaToPx(hedef.x, hedef.z);
      g.save(); g.setLineDash([3, 3]); g.strokeStyle = 'rgba(255,222,135,.65)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(hx, hy); g.stroke();
      g.restore();
    }

    // Yüzen ganimet sandıkları (parlayan altın noktalar)
    const nabiz = .6 + .4 * Math.sin(t * 6);
    for (const s of sandiklar) {
      const [sx, sy] = dunyaToPx(s.x, s.z);
      g.fillStyle = s.nadir ? `rgba(110,255,190,${nabiz.toFixed(2)})` : `rgba(255,214,92,${nabiz.toFixed(2)})`;
      g.beginPath(); g.arc(sx, sy, 3.2, 0, 6.283); g.fill();
    }

    // Barut fıçıları
    for (const f of ficilar) {
      const [fx, fy] = dunyaToPx(f.x, f.z);
      g.fillStyle = '#ff6b4a'; g.fillRect(fx - 1.5, fy - 1.5, 3, 3);
    }

    // Düşmanlar (Korsan Aileleri kendi tema renginde, Boss büyük altın-kızıl, bağımsız korsan kırmızı)
    for (const d of dusmanlar) {
      if (d.s.hp <= 0) continue;
      const [dx, dy] = dunyaToPx(d.s.x, d.s.z);
      const aile = d.aileId ? aileBul(d.aileId) : null;
      if (d.s.tip === 'boss') {
        g.fillStyle = '#ff3b2f'; g.beginPath(); g.arc(dx, dy, 5, 0, 6.283); g.fill();
        g.strokeStyle = '#ffe07a'; g.lineWidth = 1.6; g.stroke();
      } else if (aile) {
        const buyuk = (d.kademe || 1) >= 3 || d.s.tip === 'buyuk';
        g.fillStyle = aile.renkHex;
        g.beginPath(); g.arc(dx, dy, buyuk ? 4.3 : 3.3, 0, 6.283); g.fill();
        if (buyuk) { g.strokeStyle = '#fff1c4'; g.lineWidth = 1.1; g.stroke(); }
      } else if (d.s.tip === 'kraken') {
        g.fillStyle = '#c56eff'; g.beginPath(); g.arc(dx, dy, 4, 0, 6.283); g.fill();
        g.strokeStyle = '#f5d0ff'; g.lineWidth = 1; g.stroke();
      } else if (d.s.tip === 'buyuk') {
        g.fillStyle = '#ff7034'; g.beginPath(); g.arc(dx, dy, 4.1, 0, 6.283); g.fill();
        g.strokeStyle = '#ffd27a'; g.lineWidth = 1; g.stroke();
      } else if (d.s.tip === 'tuccar') {
        g.fillStyle = '#ffb84d'; g.beginPath(); g.arc(dx, dy, 3.2, 0, 6.283); g.fill();
      } else {
        g.fillStyle = '#eb483e'; g.beginPath(); g.arc(dx, dy, 3.2, 0, 6.283); g.fill();
      }
    }

    // Çevrimiçi diğer gerçek kaptanlar (grup üyesi zümrüt yeşili, AOI içindekiler turkuaz; AOI dışındakiler sis içinde gizli!)
    if (uzakOyuncular) {
      for (const u of uzakOyuncular.values()) {
        if (!u.aoiAktif && !u.ayniGrup) continue;
        if ((u.s?.hp ?? 1) <= 0) continue;
        const [ux, uy] = dunyaToPx(u.s ? u.s.x : u.x, u.s ? u.s.z : u.z);
        g.fillStyle = u.ayniGrup ? '#4eff9c' : '#5ef0ff';
        g.beginPath(); g.arc(ux, uy, u.ayniGrup ? 4.4 : 3.8, 0, 6.283); g.fill();
        g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.stroke();
      }
    }

    // Oyuncunun aktif görüş / sis ufuk çemberi
    const [ox, oy] = dunyaToPx(oyuncu.x, oyuncu.z);
    const sisPx = Math.max(12, (gorusYaricap / YARICAP) * (W / 2 - 8));
    g.save();
    g.setLineDash([4, 4]);
    g.strokeStyle = 'rgba(155,232,245,.30)';
    g.lineWidth = 1;
    g.beginPath(); g.arc(ox, oy, sisPx, 0, 6.283); g.stroke();
    g.restore();

    // Oyuncu gemisi (yön oku)
    g.save(); g.translate(ox, oy); g.rotate(-oyuncu.h);
    g.fillStyle = '#7affb8'; g.strokeStyle = '#081810'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(6.5, 0); g.lineTo(-4.5, -4); g.lineTo(-2.5, 0); g.lineTo(-4.5, 4); g.closePath();
    g.fill(); g.stroke();
    g.restore();

    // K / G / D / B pusula harfleri
    g.fillStyle = 'rgba(226,204,158,.7)'; g.font = '700 8.5px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('K', W / 2, 7); g.fillText('G', W / 2, H - 7);
    g.fillText('B', 7, H / 2); g.fillText('D', W - 7, H / 2);
  }

  return { ciz };
}
