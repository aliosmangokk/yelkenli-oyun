import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const mergeBufferGeometries = (l, g) => mergeGeometries(l, g);

// Performans: bir grubun içindeki sabit (hareket etmeyen) parçaları malzemeye göre tek bir ağa birleştirir.
// Yüzlerce küçük parça yerine malzeme başına bir çizim çağrısı kalır. Çok-malzemeli ağlar ve `haric` ile seçilenler dokunulmadan kalır.
const BOS_UV = n => new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2);
export function birlestir(kok, haric = () => false) {
  kok.updateMatrixWorld(true);
  const ters = new THREE.Matrix4().copy(kok.matrixWorld).invert(), m4 = new THREE.Matrix4();
  const kovalar = new Map(), kaldir = [];
  kok.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material) || haric(o)) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const ad of Object.keys(g.attributes)) if (ad !== 'position' && ad !== 'normal' && ad !== 'uv') g.deleteAttribute(ad);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', BOS_UV(g.attributes.position.count));
    g.applyMatrix4(m4.multiplyMatrices(ters, o.matrixWorld));
    if (!kovalar.has(o.material)) kovalar.set(o.material, []);
    kovalar.get(o.material).push({ g, cShadow: !!o.castShadow, rShadow: !!o.receiveShadow }); kaldir.push(o);
  });
  const silGeo = new Set();
  kaldir.forEach(o => {
    o.parent.remove(o);
    if (o.geometry && !o.userData?.glbPaylasimli && !o.userData?.paylasimliGeo && !silGeo.has(o.geometry)) {
      silGeo.add(o.geometry);
      o.geometry.dispose();
    }
  });
  kovalar.forEach((liste, mat) => {
    const m = new THREE.Mesh(mergeBufferGeometries(liste.map(x => x.g), false), mat);
    m.castShadow = liste.some(x => x.cShadow);
    m.receiveShadow = liste.some(x => x.rShadow);
    m.userData.birlesikGeo = true;
    kok.add(m);
    liste.forEach(x => x.g.dispose());
  });
  return kok;
}

// V4.4: Kalyon ve Elit V2/Fırkateyn yelkenlerini malzeme + kumaş türüne göre tek mesh'te birleştirir (15 yelken → 3 mesh!).
// Her köşeye aYelkenMeta = (yelkenNo, kokX) yazılır; hasarGorunum, bossKor ve ruhGemiKontur birebir aynı sarkma/delik üretir.
// KRİTİK: `color` köşe özniteliği (vertexColors = true) kesinlikle korunur!
export function yelkenleriBirlestir(kok) {
  kok.updateMatrixWorld(true);
  const ters = new THREE.Matrix4().copy(kok.matrixWorld).invert();
  const m4 = new THREE.Matrix4();
  const kovalar = new Map();
  const kaldir = [];
  let sayac = 0;

  kok.traverse(o => {
    if (!o.isMesh || !o.geometry || Array.isArray(o.material)) return;
    const kumas = o.userData?.kumas;
    if (!kumas || kumas === 'flama') return;
    const rol = o.userData?.rol || 'yelken';
    const rel = new THREE.Matrix4().multiplyMatrices(ters, o.matrixWorld);
    const kokX = rel.elements[12];
    const no = sayac++;
    const anahtar = o.material.uuid + '|' + rol + '|' + kumas;
    if (!kovalar.has(anahtar)) kovalar.set(anahtar, { mat: o.material, rol, kumas, liste: [] });
    kovalar.get(anahtar).liste.push({ o, rel, no, kokX, cShadow: !!o.castShadow, rShadow: !!o.receiveShadow });
    kaldir.push(o);
  });

  if (!kaldir.length) return [];

  const birlesikMeshes = [];
  kovalar.forEach(({ mat, rol, kumas, liste }) => {
    const hepsiIndeksli = liste.every(x => !!x.o.geometry.index);
    const hepsiRenkli = liste.every(x => !!x.o.geometry.attributes.color);
    const geolar = [];
    for (let i = 0; i < liste.length; i++) {
      const x = liste[i];
      const g = (!hepsiIndeksli && x.o.geometry.index) ? x.o.geometry.toNonIndexed() : x.o.geometry.clone();
      for (const ad of Object.keys(g.attributes)) {
        if (ad === 'position' || ad === 'normal' || ad === 'uv') continue;
        if (ad === 'color' && hepsiRenkli) continue;
        g.deleteAttribute(ad);
      }
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) g.setAttribute('uv', BOS_UV(g.attributes.position.count));
      g.applyMatrix4(x.rel);
      const vSay = g.attributes.position.count;
      const meta = new Float32Array(vSay * 2);
      for (let v = 0; v < vSay; v++) {
        meta[v * 2] = x.no;
        meta[v * 2 + 1] = x.kokX;
      }
      g.setAttribute('aYelkenMeta', new THREE.Float32BufferAttribute(meta, 2));
      geolar.push(g);
    }
    const merged = mergeBufferGeometries(geolar, false);
    for (let i = 0; i < geolar.length; i++) geolar[i].dispose();
    if (!merged) return;
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = liste.some(x => x.cShadow);
    m.receiveShadow = liste.some(x => x.rShadow);
    m.userData = { rol, kumas, birlesikGeo: true, birlesikYelken: true };
    kok.add(m);
    birlesikMeshes.push(m);
  });

  const silGeo = new Set();
  kaldir.forEach(o => {
    o.parent?.remove(o);
    if (o.geometry && !o.userData?.glbPaylasimli && !o.userData?.paylasimliGeo && !silGeo.has(o.geometry)) {
      silGeo.add(o.geometry);
      o.geometry.dispose();
    }
  });
  return birlesikMeshes;
}
