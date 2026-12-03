import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const mergeBufferGeometries = (l, g) => BufferGeometryUtils.mergeBufferGeometries(l, g);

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
  kaldir.forEach(o => o.parent.remove(o));
  kovalar.forEach((liste, mat) => {
    const m = new THREE.Mesh(mergeBufferGeometries(liste.map(x => x.g), false), mat);
    m.castShadow = liste.some(x => x.cShadow);
    m.receiveShadow = liste.some(x => x.rShadow);
    kok.add(m);
    liste.forEach(x => x.g.dispose());
  });
  return kok;
}
