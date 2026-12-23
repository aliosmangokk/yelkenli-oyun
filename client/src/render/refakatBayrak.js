// Kervan muhafızlarının sancağı. Seçilen desen SECILI_BAYRAK; her muhafız türü kendi renginde dalgalandırır.
import * as THREE from 'three';

const RENK = {
  altin: { zemin: '#15293b', kenar: '#e9bd5c', motif: '#f6cf72', koyu: '#15293b' },
  inci: { zemin: '#eef4f5', kenar: '#1b7f9c', motif: '#0f5f78', koyu: '#eef4f5' }
};
// Motifler 0,0 merkezli, yaklaşık 110 birim yüksekliğinde
const MOTIF = {
  kalkan: r => `<path d="M0-54C18-42 33-39 45-39 45 6 30 38 0 55-30 38-45 6-45-39-33-39-18-42 0-54z" fill="${r.motif}"/>
    <g fill="none" stroke="${r.koyu}" stroke-width="7" stroke-linecap="round"><circle cy="-23" r="7"/><path d="M0-15v44M-14-4h28M-23 11c2 13 12 19 23 19s21-6 23-19"/></g>`,
  kilic: r => `<g fill="none" stroke="${r.motif}" stroke-width="10" stroke-linecap="round"><path d="M-44-44L38 38M44-44L-38 38M18 40L40 18M-18 40L-40 18"/></g>
    <circle r="17" fill="${r.zemin}" stroke="${r.motif}" stroke-width="7"/>`,
  terazi: r => `<g fill="none" stroke="${r.motif}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M0-46v86M-22 44h44M-44-28h88M-44-28l-15 34h30zM44-28L29 6h30z"/></g>
    <path d="M-60 7h32a16 16 0 0 1-32 0zM28 7h32a16 16 0 0 1-32 0z" fill="${r.motif}"/>`,
  pusula: r => `<circle r="38" fill="none" stroke="${r.motif}" stroke-width="6"/><path d="M0-56L12-12 56 0 12 12 0 56-12 12-56 0-12-12z" fill="${r.motif}"/><circle r="8" fill="${r.koyu}"/>`
};
export const BAYRAKLAR = Object.keys(MOTIF);
export const SECILI_BAYRAK = 'kalkan';

export function bayrakSvg(desen, tip) {
  const r = RENK[tip] || RENK.altin;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="384" height="192" viewBox="0 0 384 192">
    <path d="M0 0H384L316 96 384 192H0z" fill="${r.kenar}"/><path d="M0 14H352L298 96 352 178H0z" fill="${r.zemin}"/>
    <path d="M0 0h16v192H0z" fill="${r.kenar}"/><g transform="translate(152 96) scale(1.18)">${MOTIF[desen](r)}</g></svg>`;
}

const matlar = {};
function bayrakMat(tip) {
  if (matlar[tip]) return matlar[tip];
  const mat = matlar[tip] = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, alphaTest: .5, transparent: false });
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = 384; c.height = 192;
    c.getContext('2d').drawImage(img, 0, 0);
    mat.map = new THREE.CanvasTexture(c);
    mat.map.colorSpace = THREE.NoColorSpace;
    mat.map.anisotropy = 4;
    mat.needsUpdate = true;
  };
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(bayrakSvg(SECILI_BAYRAK, tip))}`;
  return mat;
}

const kutu = new THREE.Box3();
// Ana direğin tepesine büyük sancak takar; eski küçük bayrak gizlenir
export function refakatBayragiTak(gemi, tip) {
  const eski = gemi.userData.gemiObj?.bayrak;
  const olcek = gemi.scale.x || 1;
  const x = gemi.position.x, y = gemi.position.y, z = gemi.position.z, ry = gemi.rotation.y;
  gemi.position.set(0, 0, 0); gemi.rotation.y = 0; gemi.updateMatrixWorld(true);
  kutu.setFromObject(gemi);
  const tepe = kutu.max.y / olcek;
  gemi.position.set(x, y, z); gemi.rotation.y = ry;
  if (eski) eski.visible = false;
  const geo = new THREE.PlaneGeometry(13, 6.5, 10, 1);
  geo.translate(6.5, 0, 0);
  const m = new THREE.Mesh(geo, bayrakMat(tip));
  m.position.set(eski?.position.x || 0, tepe + 1.5, 0);
  m.castShadow = false;
  const direk = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, 7, 5), new THREE.MeshLambertMaterial({ color: 0x4a3018 }));
  direk.position.set(m.position.x, tepe - .1, 0);
  gemi.add(m, direk);
  gemi.userData.refakatBayrak = m;
}
// Sancak rüzgârla hep ekranın sağına dalgalanır ve kameraya dönüktür: gemi nereye giderse gitsin okunur
const dunyaQ = new THREE.Quaternion(), tersQ = new THREE.Quaternion();
export function sancakYonuKur(kameraYon) {
  const n = kameraYon.clone().normalize(), sag = new THREE.Vector3(0, 1, 0).cross(n).normalize();
  dunyaQ.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sag, n.clone().cross(sag), n));
}
export function refakatBayragiDalgala(gemi, T) {
  const m = gemi.userData.refakatBayrak;
  if (!m || !gemi.visible) return;
  m.quaternion.copy(tersQ.copy(gemi.quaternion).invert()).multiply(dunyaQ);
  const p = m.geometry.attributes.position, d = p.array, n = d.length / 6;
  for (let i = 0; i < n; i++) {
    const x = d[i * 3], y = Math.sin(T * 5.2 - x * .8) * x * .06;
    d[i * 3 + 1] = 3.25 + y;
    d[(i + n) * 3 + 1] = -3.25 + y;
  }
  p.needsUpdate = true;
}
