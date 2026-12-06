import * as THREE from 'three';

// Gemilerin gerçek top namlusu uçları: alev, duman, gülle ve fitil hep buradan çıkar.
// Noktalar GLB modelinin kendi (ham) uzayında, kıçtan pruvaya sıralı; model yüzeyi taranarak ölçüldü.
// Yeni GLB gövde eklenince buraya satır eklenmezse atış, main.js'teki yaklaşık formüle düşer.
const GLB_NAMLULAR = {
  '/modeller3d/obsidyen_korvet.glb': {
    sag: [[-0.1904, 0.0037, -0.2501], [-0.1985, 0.0019, -0.1458], [-0.2039, 0.0012, -0.0407], [-0.2033, 0.0012, 0.0603], [-0.1958, 0.0031, 0.1597]],
    sol: [[0.1908, 0.0056, -0.2493], [0.1988, 0.0019, -0.145], [0.2031, -0.0006, -0.0415], [0.2031, 0.0006, 0.0603], [0.1956, 0.0031, 0.1597]],
    pruva: [-0.0001, 0.1065, 0.4552]
  },
  '/modeller3d/obsidyen_amiral.glb': {
    sag: [[-0.1548, 0.0273, -0.2361], [-0.162, -0.0229, -0.2163], [-0.1577, 0.0273, -0.1553], [-0.1644, -0.0224, -0.1356], [-0.1616, 0.0289, -0.0752], [-0.1659, -0.0229, -0.0561], [-0.1625, 0.0278, 0.0025], [-0.1635, -0.0224, 0.024], [-0.162, 0.0289, 0.0789], [-0.1649, -0.0224, 0.0986], [-0.1606, 0.0268, 0.1566], [-0.1611, -0.024, 0.1781]],
    sol: [[0.1553, 0.0252, -0.2361], [0.1615, -0.025, -0.2182], [0.1572, 0.0268, -0.1553], [0.1644, -0.0245, -0.1362], [0.1601, 0.0289, -0.074], [0.1658, -0.025, -0.0567], [0.1625, 0.0294, 0.0031], [0.1649, -0.0229, 0.021], [0.161, 0.0289, 0.0801], [0.163, -0.0224, 0.0999], [0.1625, 0.03, 0.1572], [0.162, -0.0234, 0.1787]],
    pruva: [0, 0.0614, 0.4661]
  },
  '/modeller3d/elit_uzun_amiral.glb': {
    sag: [[-0.1154, 0.0312, -0.2854], [-0.1272, -0.0118, -0.2614], [-0.1252, 0.0304, -0.2192], [-0.1342, -0.013, -0.1965], [-0.1277, 0.0291, -0.1538], [-0.1395, -0.0088, -0.1307], [-0.1317, 0.0287, -0.0863], [-0.1407, -0.0092, -0.061], [-0.1326, 0.0312, -0.0246], [-0.1411, -0.0135, 0.0012], [-0.1326, 0.0283, 0.039], [-0.1387, -0.0143, 0.0678], [-0.1305, 0.0274, 0.1061], [-0.1358, -0.0156, 0.1318], [-0.1236, 0.0287, 0.1691], [-0.1289, -0.0139, 0.1971], [-0.1162, 0.0304, 0.2309]],
    sol: [[0.116, 0.0312, -0.2862], [0.127, -0.0126, -0.264], [0.1241, 0.03, -0.2178], [0.1348, -0.0122, -0.1947], [0.1294, 0.0308, -0.1534], [0.1384, -0.013, -0.1316], [0.1315, 0.0278, -0.0881], [0.1388, -0.0113, -0.0637], [0.1311, 0.0304, -0.0237], [0.1405, -0.0118, 0.0039], [0.1315, 0.0278, 0.0416], [0.138, -0.0143, 0.0696], [0.1294, 0.0261, 0.1052], [0.1368, -0.0122, 0.1354], [0.1233, 0.0274, 0.1665], [0.1286, -0.0113, 0.198], [0.1168, 0.0308, 0.2305]],
    pruva: [-0.0001, 0.0618, 0.4729]
  }
};

const _v = new THREE.Vector3();

// GLB gövde takılırken 1 kez: ham namlu noktalarını geminin kendi (ölçeksiz) uzayına taşır.
export function glbNamlulari(url, modelMatrix) {
  const ham = GLB_NAMLULAR[url];
  if (!ham) return null;
  const tasi = p => _v.fromArray(p).applyMatrix4(modelMatrix).toArray();
  return { sag: ham.sag.map(tasi), sol: ham.sol.map(tasi), pruva: tasi(ham.pruva) };
}

function namluVerisi(mesh) {
  const ch = mesh?.children;
  if (!ch) return null;
  for (let i = 0; i < ch.length; i++) if (ch[i].userData?.namlular) return ch[i].userData.namlular;
  return null;
}

// Bir topun namlu ucunun dünya konumunu `out`a yazar (0 nesne üretimi). Geminin yönü, yalpası, geri tepmesi ve ölçeği dahildir.
// sg: +1 sancak / -1 iskele / 0 pruva · oran: bordada 0 = kıç … 1 = pruva · yanal: pruva topları arası yan açıklık
export function namluUcu(mesh, s, sg, oran, yanal, out) {
  const n = namluVerisi(mesh);
  if (!n) return false;
  if (sg === 0) {
    out.set(n.pruva[0], n.pruva[1], n.pruva[2] + yanal);
  } else {
    const l = sg > 0 ? n.sag : n.sol;
    const p = l[Math.round(Math.max(0, Math.min(1, oran)) * (l.length - 1))];
    out.set(p[0], p[1], p[2]);
  }
  out.multiply(mesh.scale).applyQuaternion(mesh.quaternion);
  out.x += s.x; out.y += mesh.position.y; out.z += s.z;
  return true;
}
