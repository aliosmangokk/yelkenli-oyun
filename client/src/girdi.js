import * as THREE from 'three';
import { v2SpaceAktifMi } from '../../shared/atisMekanik.js';

// Fare ve klavye:
// · V2 Space Mekaniği (Varsayılan): Space = Oto-Saldırı Aç/Kapa, Sağ tık = Serbest seyir (düşman üstünde saldırı başlatır, suda seyrederken saldırıyı kesmez!), Sol tık = Hedef seç.
// · V1 QWE Mekaniği (Arşivli): Q = Sol borda, W = Ağır merkez, E = Sağ borda.
export function girdiKur(cv, kamera, olaylar) {
  const ray = new THREE.Raycaster(), zemin = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(0, .3);
  const durum = { fare: new THREE.Vector3(), sagBasili: false };
  const ndcAyarla = e => { const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  const zemineIsin = () => { ray.setFromCamera(ndc, kamera); ray.ray.intersectPlane(zemin, durum.fare); };
  cv.addEventListener('mousemove', ndcAyarla);
  cv.addEventListener('mouseenter', () => {
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
    cv.focus({ preventScroll: true });
  });
  cv.addEventListener('mousedown', e => {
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
  cv.addEventListener('wheel', e => { e.preventDefault(); if (olaylar.zoom) olaylar.zoom(e.deltaY); }, { passive: false });
  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'KeyQ') { e.preventDefault(); zemineIsin(); if (!v2SpaceAktifMi()) olaylar.ates(-1, durum.fare.clone()); else olaylar.qweIpucu?.(); }
    if (e.code === 'KeyW') { e.preventDefault(); zemineIsin(); if (!v2SpaceAktifMi()) olaylar.ates(0, durum.fare.clone()); else olaylar.qweIpucu?.(); }
    if (e.code === 'KeyE') { e.preventDefault(); zemineIsin(); if (!v2SpaceAktifMi()) olaylar.ates(1, durum.fare.clone()); else olaylar.qweIpucu?.(); }
    if (e.code === 'Space') { e.preventDefault(); zemineIsin(); olaylar.otomatikAtes?.(durum.fare.clone()); }
    if (e.code === 'KeyX') { e.preventDefault(); olaylar.saldiriDurdur?.(); }
    if (e.code === 'KeyR' || e.code === 'Digit8') olaylar.tamir();
    if (e.code === 'KeyZ') olaylar.envanter();
    if (e.code === 'KeyB') olaylar.tersane?.();
    if (e.code === 'KeyK') olaylar.skiller?.();
    if (e.code === 'KeyP') olaylar.kaptanProfil?.();
    if (e.code === 'Escape') olaylar.envanterKapat();
    if (e.code === 'Digit1') olaylar.gulleDegistir?.();
    if (e.code === 'Digit2') olaylar.barut?.();
    if (e.code === 'Digit3') olaylar.fici?.();
    if (e.code === 'KeyC') olaylar.yakinlik();
    if (e.code === 'KeyN') olaylar.kaplama();
    if (e.code === 'KeyM') olaylar.dunyaHaritasi?.();
    if (e.code === 'Tab') { e.preventDefault(); olaylar.pvpTablo?.(); }
    if (e.code === 'KeyU') olaylar.ses();
    if (e.code === 'Enter') { e.preventDefault(); olaylar.sohbetOdak?.(); }
  });
  return { durum, guncelle: zemineIsin };
}
