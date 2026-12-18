// Köpekbalığı yelkeni: resimdeki köz gözler ve alev etek gerçekten ışır, kemik ve altın arma siyah kumaştan sert ayrılır.
// Oyunun ortak yelken malzemesine dokunmaz; yalnız bu geminin yelkenlerine kopyasını takar.
import { ZAFER_GLSL } from './kopekZafer.js';
import { BUZ_GLSL } from './kopekBuz.js';

export function kopekYelkenTak(gemi, kaynak, duzKaynak, uZafer = { value: -99 }) {
  const U = { uZafer, uYan: { value: 1 }, uNefes: { value: 1 } }, mat = kaynak.clone();
  mat.customProgramCacheKey = () => 'kopek-yelken-8';
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vZf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZf = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uYan, uNefes; varying vec3 vZf;\n${ZAFER_GLSL}\n${BUZ_GLSL}`)
      .replace('#include <opaque_fragment>', `
        vec3 yRen = pow(max(diffuseColor.rgb, 0.), vec3(1. / 2.2)); // resmin gözle görülen rengi
        float yPar = max(yRen.r, max(yRen.g, yRen.b)), yDoy = (yRen.r - yRen.b) / max(yRen.r, .01);
        float yKoz = smoothstep(.16, .42, yRen.r) * smoothstep(.58, .80, yDoy) * smoothstep(.70, .52, yRen.g / max(yRen.r, .01)); // altın (yeşili yüksek) girmez
        float yGoz = smoothstep(.80, .95, yRen.r) * smoothstep(.42, .62, yDoy) * smoothstep(.0, .08, yRen.r - yRen.g) * smoothstep(.36, .44, vMapUv.y);
        vec3 yKon = outgoingLight * mix(.62, 1.42, smoothstep(.20, .62, yPar)); // siyah daha siyah, arma daha parlak
        vec3 yAlev = mix(vec3(.60, .06, .005), mix(vec3(1., .36, .03), vec3(1., .80, .32), smoothstep(.45, .85, yRen.g)), smoothstep(.35, .95, yRen.r));
        yKon = mix(yKon, yAlev * uNefes, max(yKoz, yGoz) * .92);
        // Kenar şeridi kahverengi değil parlak altın okunur
        float yAlt = smoothstep(.58, .66, yRen.g / max(yRen.r, .01)) * smoothstep(.30, .44, yDoy) * smoothstep(.50, .64, yRen.r) * (1. - max(yKoz, yGoz));
        // Siyahtan aleve geçişteki kahverengi bölge koyu kızıla çekilir
        float yKah = smoothstep(.16, .34, yDoy) * smoothstep(.62, .46, yRen.r) * (1. - yAlt);
        yKon = mix(yKon, vec3(yKon.r * .80, yKon.r * .10, yKon.r * .05), yKah);
        yKon = mix(yKon, vec3(1., .77, .36) * (.42 + yPar * .72), yAlt * .85);
        // Zafer ışığı kumaşta aşağıdan yukarı: arma ve altın şerit alev alev, siyah kumaş hafif
        float yVur = max(yAlt, smoothstep(.30, .75, yPar));
        yKon += mix(vec3(.42, .07, .012), vec3(1.2, .84, .36), yVur) * zaferIsik(vZf); // siyah kumaş köz kızılı, arma altın yanar
        outgoingLight = buzTon(mix(outgoingLight, yKon, uYan));
        #include <opaque_fragment>`);
  };
  const duz = duzKaynak.clone(); let acik = true; // arka yelken ön yelkenlerle aynı: siyah kumaş, altta köz etek
  duz.customProgramCacheKey = () => 'kopek-randa-8';
  duz.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vZf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZf = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uYan, uNefes; varying vec3 vZf;\n${ZAFER_GLSL}\n${BUZ_GLSL}`)
      .replace('#include <opaque_fragment>', `
        float rI = dot(outgoingLight, vec3(.3, .59, .11)), rU = min(min(vMapUv.x, 1. - vMapUv.x), min(vMapUv.y, 1. - vMapUv.y));
        float rE = smoothstep(.42, .0, vMapUv.y + .05 * sin(vMapUv.x * 37.) + .03 * sin(vMapUv.x * 83.));
        vec3 rK = mix(vec3(min(rI, .10 + rI * .25)) * vec3(.42, .36, .33), mix(vec3(.42, .03, .003), vec3(1., .30, .022), rE) * uNefes * (.55 + rI * 1.6), rE * .92);
        rK += vec3(.42, .07, .012) * zaferIsik(vZf);
        rK = mix(rK, vec3(.92, .70, .32), smoothstep(.20, .34, rI) * smoothstep(.10, .05, rU)); // yalnız kenar şeridi altın, ortadaki parlama kumaşta kalır
        outgoingLight = buzTon(mix(outgoingLight, rK, uYan));
        #include <opaque_fragment>`);
  };
  gemi.grup.traverse(o => { if (!o.isMesh) return; if (o.material === kaynak) o.material = mat; else if (o.material === duzKaynak) o.material = duz; });
  return {
    esle() { for (const k of ['map', 'emissiveMap', 'normalMap']) mat[k] = kaynak[k]; mat.normalScale.copy(kaynak.normalScale); mat.color.copy(kaynak.color); mat.emissive.copy(kaynak.emissive); for (const k of ['emissiveIntensity', 'roughness', 'metalness']) mat[k] = kaynak[k]; mat.needsUpdate = true;
      duz.map = duzKaynak.map; duz.normalMap = duzKaynak.normalMap; duz.emissiveIntensity = duzKaynak.emissiveIntensity; duz.emissive.copy(duzKaynak.emissive); duz.roughness = duzKaynak.roughness; duz.metalness = duzKaynak.metalness; duz.needsUpdate = true; this.ac(acik); },
    ac(v) { acik = v; U.uYan.value = v ? 1 : 0; duz.color.copy(duzKaynak.color); },
    guncelle(T, faz = 0) { U.uNefes.value = .92 + .10 * Math.sin(T * 1.5 + faz) + .03 * Math.sin(T * 7.3 + faz); }
  };
}
