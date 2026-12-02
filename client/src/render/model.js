import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

// Hazır 3D gemi modeli: client/public/modeller/ içinde gemi.glb, gemi.fbx ya da gemi.obj varsa (bu sırayla) yüklenir.
// donme: model ters/yan duruyorsa 90/180/270 dene · uzunluk: oyundaki gemi boyu · suHatti: modelin dibi (daha küçük = daha derin)
export const MODEL = { klasor: 'modeller/', uzunluk: 18, donme: 0, suHatti: -1.6 };

function yerlestir(m, oyuncu, dusmanlar, url) {
  m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  let b = new THREE.Box3().setFromObject(m), sz = b.getSize(new THREE.Vector3());
  if (sz.z > sz.x) m.rotation.y = Math.PI / 2; m.rotation.y += MODEL.donme * Math.PI / 180;
  const w = new THREE.Group(); w.add(m);
  b = new THREE.Box3().setFromObject(w); sz = b.getSize(new THREE.Vector3()); w.scale.setScalar(MODEL.uzunluk / Math.max(sz.x, sz.z));
  b = new THREE.Box3().setFromObject(w); const c = b.getCenter(new THREE.Vector3()); w.position.set(-c.x, MODEL.suHatti - b.min.y, -c.z);
  oyuncu.children.forEach(o => o.visible = false); oyuncu.add(w);
  dusmanlar.forEach(d => {
    const we = w.clone(true);
    we.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(x => x.clone()) : o.material.clone(); [].concat(o.material).forEach(x => { if (x.color) x.color.multiplyScalar(.55).add(new THREE.Color(0x2a0505)); }); } });
    d.children.forEach(o => o.visible = false); d.add(we);
  });
  console.log('Gemi modeli yüklendi:', url);
}

export function modelYukle(oyuncu, dusmanlar) {
  const L = [['gemi.glb', GLTFLoader, g => g.scene], ['gemi.fbx', FBXLoader, g => g], ['gemi.obj', OBJLoader, g => g]];
  const dene = i => {
    if (i >= L.length) { console.log('Model bulunamadı, kodla çizilen gemi kullanılıyor'); return; }
    const [ad, Yukleyici, sec] = L[i], url = MODEL.klasor + ad;
    // Dosya yoksa geliştirme sunucusu index.html döndürebilir; önce gerçekten var mı diye bak.
    fetch(url, { method: 'HEAD' }).then(r => {
      const tur = r.headers.get('content-type') || '';
      if (!r.ok || tur.includes('text/html')) return dene(i + 1);
      new Yukleyici().load(url, g => yerlestir(sec(g), oyuncu, dusmanlar, url), undefined, () => dene(i + 1));
    }).catch(() => dene(i + 1));
  };
  dene(0);
}
