// Shark renk tonu: buz mavisi baştan koyu kıça akan geçiş. Parlaklık korunur, yalnız renk değişir; hasar ve köz efektleri etkilenmez.
import * as THREE from 'three';

// Her durak [baş, orta, kıç]; koyu/orta/acik: yüzeyin gölge, yüz ve kenar rengi. top: namlu gövdesi ve bileziği
export const SHARK_TONLARI = {
  gece: {
    koyu: ['#0a2233', '#060d16', '#020408'], orta: ['#4d9abf', '#1b3a52', '#0c1622'], acik: ['#b0e2f5', '#9ee2fc', '#7cd2fa'],
    guc: [.9, .92, .96], top: ['#020407', '#142230', '#86dcfa']
  },
  buzul: {
    koyu: ['#0c304a', '#0a2c48', '#082038'], orta: ['#55a6cc', '#2c80b4', '#1a5f94'], acik: ['#b8e8fa', '#8ad8f4', '#78d6ff'],
    guc: [.9, .9, .92], top: ['#08243c', '#2f7cae', '#a4e6fa']
  }
};
const dizi = a => a.map(h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); });
const ONBELLEK = new Map();

// konum: gövde boyunca 0 (burun) → 1 (kıç) veren GLSL; topMu: 0 gövde, 1 namlu, 2 bilezik veren GLSL
export function sharkTonMalzeme(kaynak, tonAd, konum, topMu = '0.') {
  const t = SHARK_TONLARI[tonAd];
  if (!t) return kaynak;
  const anahtar = kaynak.uuid + tonAd;
  if (ONBELLEK.has(anahtar)) return ONBELLEK.get(anahtar);
  const m = kaynak.clone(), once = kaynak.userData?.ozelYama ? kaynak : null;
  m.userData = { ...m.userData, ozelYama: true };
  m.customProgramCacheKey = () => 'shark-ton-10' + konum + (once ? once.customProgramCacheKey() : '');
  const U = { uTKoyu: { value: dizi(t.koyu) }, uTOrta: { value: dizi(t.orta) }, uTAcik: { value: dizi(t.acik) }, uTTop: { value: dizi(t.top) }, uTGuc: { value: new THREE.Vector3(...t.guc) } };
  m.onBeforeCompile = s => {
    once?.onBeforeCompile(s);
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTonK;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvTonK = ${konum};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vTonK;
      uniform vec3 uTKoyu[3]; uniform vec3 uTOrta[3]; uniform vec3 uTAcik[3]; uniform vec3 uTTop[3]; uniform vec3 uTGuc;
      vec3 tonDurak(vec3 a, vec3 b, vec3 c, float k) { return mix(mix(a, b, smoothstep(.14, .56, k)), c, smoothstep(.46, .96, k)); }
      vec3 tonVer(vec3 r, float k, float top) {
        float L = dot(r, vec3(.25, .5, .25));
        vec3 q = tonDurak(uTKoyu[0], uTKoyu[1], uTKoyu[2], k), o = tonDurak(uTOrta[0], uTOrta[1], uTOrta[2], k), a = tonDurak(uTAcik[0], uTAcik[1], uTAcik[2], k);
        vec3 g = mix(mix(q, o, smoothstep(.02, .34, L)), a, smoothstep(.34, .78, L));
        vec3 n = mix(mix(uTTop[0], uTTop[1], smoothstep(.04, .62, L)), uTTop[2] * smoothstep(-.12, .55, L), clamp(top - 1., 0., 1.));
        return mix(mix(r, g, tonDurak(uTGuc.xxx, uTGuc.yyy, uTGuc.zzz, k).x), n, min(top, 1.));
      }`)
      // Ton, hasar karartmasından önce verilir: is ve yanık mavileşmez (dokulu gövdede resimden, dokusuz parçada köşe renginden)
      .replace('#include <map_fragment>', kaynak.map ? `${THREE.ShaderChunk.map_fragment}
        diffuseColor.rgb = tonVer(diffuseColor.rgb, vTonK, 0.);
        #undef USE_MAP
        #include <map_fragment>` : '#include <map_fragment>')
      .replace('#include <color_fragment>', kaynak.map ? '#include <color_fragment>' : 'vec3 tonHasar = diffuseColor.rgb; diffuseColor.rgb = vec3(1.);\n#include <color_fragment>')
      .replace('#include <alphamap_fragment>', kaynak.map ? '#include <alphamap_fragment>' : `diffuseColor.rgb = tonVer(diffuseColor.rgb, vTonK, ${topMu}) * tonHasar;\n#include <alphamap_fragment>`)
      // Işık resmi burada okunur ve tonlanır; asıl include boşalır ama yeri kalır: hasar közü ondan sonra eklenir, mavileşmez
      .replace('#include <emissivemap_fragment>', `${THREE.ShaderChunk.emissivemap_fragment}
        totalEmissiveRadiance = mix(totalEmissiveRadiance, tonVer(totalEmissiveRadiance, vTonK, 0.) * smoothstep(0., .12, dot(totalEmissiveRadiance, vec3(.33))), .8) * mix(.7, 1., smoothstep(.1, .4, vTonK)); // başta ışık kısık: detay beyaza boğulmaz
        #undef USE_EMISSIVEMAP
        #include <emissivemap_fragment>`);
  };
  ONBELLEK.set(anahtar, m);
  return m;
}
