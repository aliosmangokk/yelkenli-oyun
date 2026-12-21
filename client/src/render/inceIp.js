import * as THREE from 'three';

// Bir pikselden ince ip, kenar yumuşatmada kesik kesik (tırtıklı) görünür. İp ekranda en az EN_AZ piksel kalınlıkta çizilir,
// kalınlaştığı oranda saydamlaşır: uzaktan aynı incelikte ama kesintisiz durur. Üçgen, çizim ve çözünürlük artmaz.
// Geometri şartı: normal ip ekseninden dışa bakar, uv.x ipin yarıçapıdır.
export const inceIpAyar = { uAcik: { value: 1 }, uEnAz: { value: .62 } }; // uEnAz: yarı kalınlık (piksel)
// Çizim alanının piksel yüksekliği; getter olduğu için gemi/hasar kopyalarında da hep günceldir
let cizer = null; const alan = new THREE.Vector4(), uPiksel = { get value() { return cizer ? cizer.getCurrentViewport(alan).w : 1000; } };
export function inceIpEkle(mat) {
  mat.transparent = true; mat.depthWrite = false; mat.userData.ozelYama = true; // hasar kopyasında da çalışır
  mat.onBeforeCompile = (s, R) => {
    if (R) cizer = R;
    Object.assign(s.uniforms, { uIpPiksel: uPiksel, uIpAcik: inceIpAyar.uAcik, uIpEnAz: inceIpAyar.uEnAz });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uIpPiksel, uIpAcik, uIpEnAz;\nvarying float vIpSaydam;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float ipR = max(uv.x, .001), ipMin = uIpAcik * uIpEnAz * 2.0 / (projectionMatrix[1][1] * uIpPiksel * length(modelMatrix[0].xyz));
        float ipYeni = max(ipR, ipMin); transformed += normalize(normal) * (ipYeni - ipR); vIpSaydam = ipR / ipYeni;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vIpSaydam;')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a *= vIpSaydam;');
  };
  mat.customProgramCacheKey = () => 'ince_ip';
  return mat;
}
