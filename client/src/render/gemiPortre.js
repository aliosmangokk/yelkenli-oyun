import * as THREE from 'three';

// Envanter sol üstündeki sabit 3/4 açılı Gemi Portresi:
// Canlı oyun kamerası yerine, mevcut renderer ile tek karelik (0 FPS maliyetli) stüdyo fotoğrafı çeker!
// Yelken, Float yıpranması, desen veya gövde/güverte boyası değiştiğinde anında güncellenir.
export function portreKur(R, anaGrup, hedefCanvas) {
  if (!hedefCanvas) return { guncelle() {} };
  const W = hedefCanvas.width || 560, H = hedefCanvas.height || 440;
  const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x11252e);

  // Stüdyo ışıkları: yelken desenini, float yıpranmasını ve gövde/güverte rengini net gösterir
  sahne.add(new THREE.HemisphereLight(0xf2f8ff, 0x1c3a44, 1.05));
  const l1 = new THREE.DirectionalLight(0xfff1d6, 1.45); l1.position.set(-22, 28, 24); sahne.add(l1);
  const l2 = new THREE.DirectionalLight(0x7cc8e0, .55); l2.position.set(24, 12, -18); sahne.add(l2);

  // Altında sakin derin deniz plakası (liman/halka karmaşası yok!)
  const su = new THREE.Mesh(
    new THREE.CircleGeometry(64, 40),
    new THREE.MeshStandardMaterial({ color: 0x184e5e, roughness: .42, metalness: .12 })
  );
  su.rotation.x = -Math.PI / 2; su.position.y = -.35; sahne.add(su);

  // Sabit 3/4 kahraman açısı kamerası — geminin tamamı (en üst bayraktan pruva/kıça kadar) kutuya rahatça sığar!
  const cam = new THREE.PerspectiveCamera(31, W / H, .5, 220);
  cam.position.set(24.5, 17.2, 33.5);
  cam.lookAt(.6, 7.6, 0);

  const tampon = new Uint8Array(W * H * 4);
  const g2d = hedefCanvas.getContext('2d');
  const imgData = g2d.createImageData(W, H);

  function guncelle() {
    if (!anaGrup || !g2d) return;
    const eskiParent = anaGrup.parent;
    const eskiPos = anaGrup.position.clone();
    const eskiRot = anaGrup.rotation.clone();
    const eskiScale = anaGrup.scale.clone();
    const eskiVis = anaGrup.visible;

    // 1 kareliğine stüdyo sahnesine al, tam ortala, fotoğrafını çek, anında oyun sahnesine geri koy!
    sahne.add(anaGrup);
    anaGrup.visible = true;
    anaGrup.position.set(0, 0, 0);
    anaGrup.rotation.set(0, .24, 0);
    anaGrup.scale.setScalar(1);

    const eskiRT = R.getRenderTarget();
    R.setRenderTarget(rt);
    R.clear();
    R.render(sahne, cam);
    R.readRenderTargetPixels(rt, 0, 0, W, H, tampon);
    R.setRenderTarget(eskiRT);

    // Geri yükle
    if (eskiParent) eskiParent.add(anaGrup);
    anaGrup.position.copy(eskiPos);
    anaGrup.rotation.copy(eskiRot);
    anaGrup.scale.copy(eskiScale);
    anaGrup.visible = eskiVis;

    // WebGL alt-üst eksenini 2D kanvasa çevir + yumuşak vinyet çerçevesi
    const d = imgData.data;
    for (let y = 0; y < H; y++) {
      const srcRow = (H - 1 - y) * W * 4;
      const dstRow = y * W * 4;
      for (let x = 0; x < W * 4; x++) d[dstRow + x] = tampon[srcRow + x];
    }
    g2d.putImageData(imgData, 0, 0);

    // Şık antik çerçeve vinyeti
    const gr = g2d.createRadialGradient(W / 2, H / 2, H * .34, W / 2, H / 2, W * .62);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(8,6,4,.62)');
    g2d.fillStyle = gr;
    g2d.fillRect(0, 0, W, H);
  }

  return { guncelle };
}
