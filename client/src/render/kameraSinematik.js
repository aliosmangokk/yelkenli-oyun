import * as THREE from 'three';

// ============================================================================
// Sinematik Kamera & Hız Nefesi Modülü (Zero-GC, 0 FPS maliyeti)
// ----------------------------------------------------------------------------
// Neden ayrı dosyada?
//  - İleride tek satırda kapatılabilmesi (aktif: false), ince ayar yapılabilmesi
//    veya tamamen kaldırılabilmesi için sahne.js'ten izole edildi.
//
// Nasıl çalışır?
//  1. Tam yol hız ferahlığı (+%5): Gemi hareket edip hızlandıkça kamera
//     yumuşakça %5 geri açılır; savaş/manevra arası kısa duruşlarda zoom
//     ileri-geri oynamaz (açık görüş korunur).
//  2. 5 saniye hareketsizlikte geri zoom: Kullanıcı 5 saniye boyunca hareket
//     etmezse (hız <= hareketEsik) kamera nefes gibi yumuşakça eski yakın
//     odağına geri döner.
//  3. Gimbal yaylı takip (w=6.2): Kritik-sönümlü analitik 2. derece yay ile
//     0 aşma, 0 titreşim ve FPS'ten bağımsız ipeksi dönüş kavisi sağlar.
// ============================================================================

export const KAMERA_SINEMATIK_AYAR = {
  aktif: true,           // false yapılırsa tüm hız zoomu standart moda döner
  takipYayAktif: false,  // false = eski direkt yumuşak lerp(7.4) takibi; true = 2. derece gimbal yayı
  hizZoomOran: 0.05,     // Tam yolda kameranın dışa açılma oranı (+%5)
  hizRef: 22,            // Tam yol kabul edilen referans gemi hızı (m/sn)
  hareketEsik: 0.35,     // Bu hızın altı "hareketsiz" sayılır (m/sn)
  durgunBeklemeSn: 5.0,  // Hareketsiz kalınca geri zoom başlamadan önceki bekleme süresi (sn)
  zoomYay: 4.4,          // Zoom geçiş yayı (düşük = daha yavaş, nefes gibi açılıp kapanma)
  takipYay: 6.2,         // Kamera takip yayı (takipYayAktif: true iken)
  ileriBakisYum: 2.3,    // Gidiş yönüne ileri bakış yumuşatma hızı
  ileriBakisMax: 9.5     // Gidiş yönüne en fazla ileri bakış mesafesi (m)
};

export function kameraSinematikKur(baslangicGorus) {
  const bak = new THREE.Vector3();
  const yeniBak = new THREE.Vector3();
  const bakVel = new THREE.Vector3();
  const ileriBak = new THREE.Vector3();
  const hedefIleri = new THREE.Vector3();

  let bazGorus = baslangicGorus;
  let gorusVel = 0;
  let aktifZoomOran = 0; // Mevcut hedef hız zoom oranı (0 .. +0.05)
  let durgunSure = 0;    // Geminin hareketsiz kaldığı kesintisiz süre (sn)
  let bakHazir = false;
  const _sonuc = { bak, gorus: baslangicGorus };

  // Tek adımda hem zoom (gorus) hem de yumuşak kamera hedefini (bak) günceller (0 GC)
  function guncelle(x, z, hedefGorus, dt, sagKayma, yukariKayma, vx, vz, kameraSag, kameraYukari) {
    const ayar = KAMERA_SINEMATIK_AYAR;
    const aninda = !bakHazir || dt >= 1;
    const step = Math.min(.05, dt || 1 / 60);
    const hiz = Math.hypot(vx, vz);
    const acikDeniz = (sagKayma === 0 && yukariKayma === 0);

    // 1) +%5 Hız Ferahlığı + 5 sn Hareketsizlikte Geri Zoom
    let hedefOran = 0;
    if (ayar.aktif && acikDeniz) {
      if (hiz > ayar.hareketEsik) {
        durgunSure = 0;
        const anlikOran = Math.min(1, hiz / ayar.hizRef) * ayar.hizZoomOran;
        // Hareket hâlindeyken ulaşılan ferah açıyı koru (kısa yavaşlamalarda zoom zıplamaz)
        aktifZoomOran = Math.max(aktifZoomOran, anlikOran);
      } else {
        durgunSure += step;
        // 5 saniye boyunca hareket yoksa yumuşakça geri zoom yap (0'a dön)
        if (durgunSure >= ayar.durgunBeklemeSn) {
          aktifZoomOran = 0;
        }
      }
      hedefOran = aktifZoomOran;
    } else {
      durgunSure = 0;
      aktifZoomOran = 0;
      hedefOran = 0;
    }

    const hG = hedefGorus * (1 + hedefOran);
    if (aninda) {
      gorusVel = 0;
      bazGorus = hG;
    } else if (ayar.aktif) {
      const wg = ayar.zoomYay;
      const eg = Math.exp(-wg * step);
      const dg = bazGorus - hG;
      const tg = (gorusVel + wg * dg) * step;
      gorusVel = (gorusVel - wg * tg) * eg;
      bazGorus = hG + (dg + tg) * eg;
    } else {
      bazGorus += (hG - bazGorus) * (1 - Math.exp(-5.8 * step));
      gorusVel = 0;
    }

    // 2) Gidiş yönüne zarif ileri bakış
    if (acikDeniz) {
      const ileri = Math.min(ayar.ileriBakisMax, hiz * .58);
      if (hiz > ayar.hareketEsik) hedefIleri.set((vx / hiz) * ileri, 0, (vz / hiz) * ileri);
      else hedefIleri.set(0, 0, 0);
    } else {
      hedefIleri.set(0, 0, 0);
    }
    const ileriK = ayar.aktif ? ayar.ileriBakisYum : 2.3;
    ileriBak.lerp(hedefIleri, 1 - Math.exp(-ileriK * step));
    yeniBak
      .set(x + ileriBak.x, 2, z + ileriBak.z)
      .addScaledVector(kameraSag, sagKayma)
      .addScaledVector(kameraYukari, yukariKayma);

    // 3) Kamera Takibi (varsayılan: direkt pürüzsüz lerp; opsiyonel: 2. derece gimbal yayı)
    if (aninda) {
      bak.copy(yeniBak);
      bakVel.set(0, 0, 0);
      bakHazir = true;
    } else if (ayar.aktif && ayar.takipYayAktif) {
      const w = ayar.takipYay;
      const e = Math.exp(-w * step);
      const dx = bak.x - yeniBak.x;
      const dz = bak.z - yeniBak.z;
      const tx = (bakVel.x + w * dx) * step;
      const tz = (bakVel.z + w * dz) * step;
      bakVel.x = (bakVel.x - w * tx) * e;
      bakVel.z = (bakVel.z - w * tz) * e;
      bak.x = yeniBak.x + (dx + tx) * e;
      bak.z = yeniBak.z + (dz + tz) * e;
      bak.y = yeniBak.y;
    } else {
      bak.lerp(yeniBak, 1 - Math.exp(-7.4 * step));
      bakVel.set(0, 0, 0);
    }

    _sonuc.gorus = bazGorus;
    return _sonuc;
  }

  return { guncelle };
}
