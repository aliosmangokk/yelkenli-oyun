import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { sablonYukle, renkliGemi, MODELLER, YUVALAR, YUVA_AD, VARSAYILAN, BOLGE_RENK } from './render/renkliGemi.js';

// Boya Tezgâhı: renk maskeli gemiyi oyundan bağımsız dener. Oyundaki ışığa yakın kurulum.
const R = new THREE.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = true;
document.getElementById('sahne').appendChild(R.domElement);
const S = new THREE.Scene(); S.background = new THREE.Color(0x0f4552); S.fog = new THREE.Fog(0x0f4552, 60, 140);
const C = new THREE.PerspectiveCamera(32, 1, .1, 400); C.position.set(26, 17, 26);
const K = new OrbitControls(C, R.domElement); K.target.set(0, 3.5, 0); K.enableDamping = true; K.autoRotate = true; K.autoRotateSpeed = .8;
S.add(new THREE.HemisphereLight(0xf2f9ff, 0x245566, .95));
const gunes = new THREE.DirectionalLight(0xfff3dc, 1.38); gunes.position.set(18, 30, 12); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048);
Object.assign(gunes.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 }); S.add(gunes);
const deniz = new THREE.Mesh(new THREE.CircleGeometry(120, 64), new THREE.MeshStandardMaterial({ color: 0x17707a, roughness: .35, metalness: .1 }));
deniz.rotation.x = -Math.PI / 2; deniz.position.y = .6; deniz.receiveShadow = true; S.add(deniz);

const HAZIR = {
  'Klasik Meşe': { ...VARSAYILAN },
  'Kraliyet': { govde: '#1d3f7a', serit: '#d8a531', direk: '#4a3322', susleme: '#f1d27a', yelken: '#f4efe2', bayrak: '#1d3f7a', metal: '#2d2f36' },
  'Kızıl Korsan': { govde: '#2a1a14', serit: '#8e1b1b', direk: '#1e1410', susleme: '#c9a24a', yelken: '#9a1d1d', bayrak: '#111111', metal: '#1c1c1f' },
  'Zümrüt': { govde: '#1e5a44', serit: '#e3c27a', direk: '#4a3622', susleme: '#f0e2b0', yelken: '#e9f2e4', bayrak: '#1e5a44', metal: '#2f3a36' },
  'Gece Altını': { govde: '#17161c', serit: '#c99a2e', direk: '#2a2420', susleme: '#e6b84a', yelken: '#26242c', bayrak: '#c99a2e', metal: '#0e0e10' },
  'Fildişi': { govde: '#e8dcc3', serit: '#2f5d8a', direk: '#5a4430', susleme: '#2f5d8a', yelken: '#ffffff', bayrak: '#2f5d8a', metal: '#4a4d55' }
};

let gemi = null, renk = { ...VARSAYILAN }, bolgeAcik = false;
const sec = document.getElementById('model');
Object.entries(MODELLER).forEach(([k, ad]) => sec.add(new Option(ad, k)));
const kutu = document.getElementById('renkler'), girdi = {};
YUVALAR.forEach(y => {
  const l = document.createElement('label'); l.textContent = YUVA_AD[y];
  const i = document.createElement('input'); i.type = 'color'; i.value = renk[y];
  i.oninput = () => { renk[y] = i.value; bolgeAcik = false; boya(); };
  l.appendChild(i); kutu.appendChild(l); girdi[y] = i;
});
const hz = document.getElementById('hazir');
Object.entries(HAZIR).forEach(([ad, r]) => {
  const b = document.createElement('button'); const s = document.createElement('i'); s.style.background = `linear-gradient(90deg,${r.govde} 50%,${r.yelken} 50%)`;
  b.append(s, ad); b.onclick = () => { renk = { ...r }; YUVALAR.forEach(y => girdi[y].value = renk[y]); bolgeAcik = false; boya(); }; hz.appendChild(b);
});
document.getElementById('bolge').onclick = () => { bolgeAcik = !bolgeAcik; boya(); };
const boya = () => { if (gemi) gemi.boya(bolgeAcik ? BOLGE_RENK : renk); document.getElementById('bolge').textContent = bolgeAcik ? 'Renklere dön' : 'Bölgeleri göster'; };

async function modelKur(ad) {
  const s = await sablonYukle(ad); if (gemi) S.remove(gemi);
  gemi = renkliGemi(s, bolgeAcik ? BOLGE_RENK : renk); S.add(gemi);
  const b = new THREE.Box3().setFromObject(gemi); gemi.position.y = .6 - b.min.y - .9;
  K.target.set(0, (b.max.y - b.min.y) * .35, 0);
}
sec.onchange = () => modelKur(sec.value);
modelKur('ship-large');
window.tezgah = { renk: r => { renk = { ...renk, ...r }; boya(); }, bolge: a => { bolgeAcik = a; boya(); }, model: modelKur, K };

const boyut = () => { R.setSize(innerWidth, innerHeight); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); };
addEventListener('resize', boyut); boyut();
R.setAnimationLoop(() => { K.update(); R.render(S, C); });
