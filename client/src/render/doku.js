import * as THREE from 'three';

// Kanvas üzerine çizilen doku yardımcısı.
export function doku(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

export const yumusakDoku = doku(64, 64, g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});
