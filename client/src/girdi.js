import * as THREE from 'three';

// Fare ve klavye: sağ tık = gidilecek yer, sol tık = düşmana kilitle, Q = sol borda ateş, W = ağır merkez ateş,
// E = sağ borda ateş, R = kalkan, C = yakın bakış, K = kaplama (deneme), M = ses.
// Online sürümde bu girdiler sunucuya "komut" olarak gönderilecek; şimdilik doğrudan yerel oyuna gidiyor.
export function girdiKur(cv, kamera, olaylar) {
  const ray = new THREE.Raycaster(), zemin = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(0, .3);
  const durum = { fare: new THREE.Vector3(), sagBasili: false };
  const ndcAyarla = e => { const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  const zemineIsin = () => { ray.setFromCamera(ndc, kamera); ray.ray.intersectPlane(zemin, durum.fare); };
  cv.addEventListener('mousemove', ndcAyarla);
  cv.addEventListener('mouseenter', () => cv.focus({ preventScroll: true }));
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
    if (e.code === 'KeyQ') { e.preventDefault(); zemineIsin(); olaylar.ates(-1, durum.fare.clone()); }
    if (e.code === 'KeyW') { e.preventDefault(); zemineIsin(); olaylar.ates(0, durum.fare.clone()); }
    if (e.code === 'KeyE') { e.preventDefault(); zemineIsin(); olaylar.ates(1, durum.fare.clone()); }
    if (e.code === 'Space') { e.preventDefault(); zemineIsin(); olaylar.otomatikAtes?.(durum.fare.clone()); }
    if (e.code === 'KeyR') olaylar.kalkan();
    if (e.code === 'KeyZ') olaylar.envanter();
    if (e.code === 'KeyB') olaylar.tersane?.();
    if (e.code === 'KeyK') olaylar.skiller?.();
    if (e.code === 'Escape') olaylar.envanterKapat();
    if (e.code === 'Digit1') olaylar.muhimmat?.('demir');
    if (e.code === 'Digit2') olaylar.muhimmat?.('kar');
    if (e.code === 'Digit4') { zemineIsin(); olaylar.zipkin?.(durum.fare.clone()); }
    if (e.code === 'Digit5') olaylar.hiz?.();
    if (e.code === 'Digit6') olaylar.fici?.();
    if (e.code === 'Digit8') olaylar.tamir();
    if (e.code === 'KeyC') olaylar.yakinlik();
    if (e.code === 'KeyN') olaylar.kaplama();
    if (e.code === 'KeyM') olaylar.dunyaHaritasi?.();
    if (e.code === 'KeyU') olaylar.ses();
  });
  return { durum, guncelle: zemineIsin };
}
