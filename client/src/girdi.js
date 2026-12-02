import * as THREE from 'three';

// Fare ve klavye: sağ tık = gidilecek yer, Q basılı = menzil doldur / bırak = ateş, E = kalkan, C = yakın bakış, K = kaplama (deneme).
// Online sürümde bu girdiler sunucuya "komut" olarak gönderilecek; şimdilik doğrudan yerel oyuna gidiyor.
export function girdiKur(cv, kamera, olaylar) {
  const ray = new THREE.Raycaster(), zemin = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(0, .3);
  const durum = { fare: new THREE.Vector3(), sagBasili: false, qBasili: false };
  const ndcAyarla = e => { const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  const zemineIsin = () => { ray.setFromCamera(ndc, kamera); ray.ray.intersectPlane(zemin, durum.fare); };
  cv.addEventListener('mousemove', ndcAyarla);
  cv.addEventListener('mouseenter', () => cv.focus({ preventScroll: true }));
  cv.addEventListener('mousedown', e => {
    cv.focus({ preventScroll: true });
    if (e.button === 2) { durum.sagBasili = true; ndcAyarla(e); zemineIsin(); olaylar.hedef(durum.fare.clone()); }
  });
  addEventListener('mouseup', e => { if (e.button === 2) durum.sagBasili = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (e.code === 'KeyC' && !e.repeat) olaylar.yakinlik();
    if (e.code === 'KeyE' && !e.repeat) olaylar.kalkan();
    if (e.code === 'KeyK' && !e.repeat) olaylar.kaplama();
    if (e.code === 'KeyD' && !e.repeat) olaylar.deniz();
    if (e.code === 'KeyM' && !e.repeat) olaylar.ses();
    if (e.code === 'KeyQ') { e.preventDefault(); if (!durum.qBasili && olaylar.nisanBasla()) durum.qBasili = true; }
  });
  addEventListener('keyup', e => { if (e.code === 'KeyQ' && durum.qBasili) { durum.qBasili = false; olaylar.ates(); } });
  cv.addEventListener('blur', () => { durum.qBasili = false; });
  return { durum, guncelle: zemineIsin };
}
