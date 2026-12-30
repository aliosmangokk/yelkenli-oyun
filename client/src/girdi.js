import * as THREE from 'three';
import { v2SpaceAktifMi } from '../../shared/atisMekanik.js';

// Fare ve klavye:
// · V2 Space Mekaniği (Varsayılan): Space = Oto-Saldırı Aç/Kapa, Sağ tık = Serbest seyir (düşman üstünde saldırı başlatır, suda seyrederken saldırıyı kesmez!), Sol tık = Hedef seç.
export function girdiKur(cv, kamera, olaylar) {
  const ray = new THREE.Raycaster(), zemin = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(0, .3);
  const durum = { fare: new THREE.Vector3(), sagBasili: false };
  let _cvRect = null;
  const _rectYenile = () => { _cvRect = cv.getBoundingClientRect(); };
  addEventListener('resize', _rectYenile, { passive: true });
  const ndcAyarla = e => {
    const r = _cvRect || (_cvRect = cv.getBoundingClientRect());
    if (!r.width || !r.height) return;
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  };
  const zemineIsin = () => { ray.setFromCamera(ndc, kamera); ray.ray.intersectPlane(zemin, durum.fare); };
  cv.addEventListener('mousemove', ndcAyarla);
  cv.addEventListener('mouseenter', () => {
    _rectYenile();
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
    cv.focus({ preventScroll: true });
  });
  cv.addEventListener('mousedown', e => {
    _rectYenile();
    cv.focus({ preventScroll: true });
    ndcAyarla(e); zemineIsin();
    if (e.button === 2) {
      const sonuc = olaylar.hedef(durum.fare.clone());
      durum.sagBasili = sonuc !== 'saldiri';
    }
    if (e.button === 0) { olaylar.kilitle(durum.fare.clone()); }
  });
  addEventListener('mouseup', e => { if (e.button === 2) durum.sagBasili = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('contextmenu', e => {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    e.preventDefault();
  });
  cv.addEventListener('wheel', e => { e.preventDefault(); if (olaylar.zoom) olaylar.zoom(e.deltaY); }, { passive: false });
  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    // Kısayollar (kullanıcı kararı 2026-12-13): yalnız Space (saldırı), C (saldırıyı kes), R (tamir), M (harita), Tab (sıralama).
    // K (2026-12-23): yalnız admin, Santorini denizini değiştirir.
    // Esc panelleri kapatır, Enter sohbete yazar.
    if (e.code === 'Digit1' && !e.metaKey && (e.ctrlKey || e.altKey || e.shiftKey)) { e.preventDefault(); olaylar.rutbeGoster?.(); return; }
    if (e.code === 'Space') { e.preventDefault(); zemineIsin(); olaylar.otomatikAtes?.(durum.fare.clone()); }
    if (e.code === 'KeyC') { e.preventDefault(); olaylar.saldiriDurdur?.(); }
    if (e.code === 'KeyR') olaylar.tamir();
    if (e.code === 'KeyM') olaylar.dunyaHaritasi?.();
    if (e.code === 'KeyK' && !e.metaKey && !e.ctrlKey) olaylar.denizDegistir?.();
    if (e.code === 'Tab') { e.preventDefault(); olaylar.pvpTablo?.(); }
    if (e.code === 'Escape') olaylar.envanterKapat();
    if (e.code === 'Enter') { e.preventDefault(); olaylar.sohbetOdak?.(); }
  });
  return { durum, guncelle: zemineIsin };
}
