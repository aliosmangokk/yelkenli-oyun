// Kor Ağız: Tripo gövde dokusundaki turuncu ateş piksellerini gerçek ışımaya çevirir ve ağzın önüne ışık halesi koyar.
// Gündüz denizinde, 55° oyun kamerasında bile ağız / göz / solungaç gövdeden ayrı okunsun diye gölgeden ve güneşten bağımsızdır.
import * as THREE from 'three';
import { ZAFER_GLSL } from './kopekZafer.js';
import { BUZ_GLSL, buzla } from './kopekBuz.js';

// Kor maskesi: altın süsleme (soluk sarı) girmez, yalnız doygun ve parlak turuncu girer → R: kor şiddeti
function korMaskesi(doku) {
  const img = doku.image, w = img.width, h = img.height;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h);
  const veri = g.getImageData(0, 0, w, h), d = veri.data;
  const gecis = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, ye = d[i + 1] / 255, b = d[i + 2] / 255;
    const doy = r > .001 ? (r - b) / r : 0;
    const k = gecis(.52, .78, r) * gecis(.62, .82, doy) * gecis(.0, .12, r - ye);
    d[i] = Math.round(k * 255); d[i + 1] = Math.round(ye * 255); d[i + 2] = 0; d[i + 3] = 255;
  }
  g.putImageData(veri, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.NoColorSpace; t.flipY = doku.flipY; t.wrapS = doku.wrapS; t.wrapT = doku.wrapT;
  t.channel = doku.channel; t.anisotropy = 8;
  return t;
}

export const hale = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.62)');
  r.addColorStop(.55, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
})();

// Çıkış doğrusal ve ton eşlemesiz: renkler ham değerle verilir. Dış hale normal karışır (mavi denizde pembeleşmez), çekirdek toplamalıdır.
export const ham = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const isikMat = (renk, derinlik, topla) => new THREE.SpriteMaterial({
  map: hale, color: renk, transparent: true, blending: topla ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, depthTest: derinlik, fog: false
});

// Renk düzenleri (koyu → orta → parlak): her malzeme kendi üç tonunu alır, kaplamanın çizgileri ve lekeleri aydınlık olarak korunur.
export const KOPEK_PALET = {
  // Siyah düzenler: abanoz güverte siyah gövdeden bir ton açıktır, üçüncü rengi yalnız top kuşağı verir; ayrımı altın çizgi yapar.
  tac: { celik: [[.009, .009, .009], [.104, .102, .102], [.70, .68, .66]], borda: [[.004, .004, .004], [.030, .028, .028], [.34, .31, .29]], kusak: [[.026, .002, .002], [.225, .012, .011], [.68, .10, .07]], guverte: [[.018, .018, .019], [.104, .102, .103], [.36, .35, .35]], kenar: [.80, .70, .56], yuzgec: [.74, .73, .72], maske: [.185, .183, .184] },
  obsidyen: { celik: [[.009, .009, .009], [.098, .096, .097], [.70, .68, .66]], borda: [[.004, .004, .004], [.028, .027, .027], [.34, .32, .31]], kusak: [[.010, .010, .010], [.072, .070, .071], [.46, .44, .42]], guverte: [[.016, .016, .017], [.092, .090, .092], [.34, .33, .33]], kenar: [.80, .74, .64], yuzgec: [.70, .69, .69], maske: [.17, .169, .171] },
  // Siyah, mavi, buz mavisi: gemide sıcak renk yoktur (C'nin seçili düzeni)
  buz: { celik: [[.006, .009, .014], [.070, .100, .140], [.55, .70, .82]], borda: [[.003, .004, .006], [.020, .026, .034], [.24, .32, .40]], kusak: [[.004, .014, .034], [.016, .085, .215], [.16, .46, .78]], guverte: [[.013, .016, .021], [.072, .088, .108], [.29, .35, .41]], kenar: [.45, .78, 1], yuzgec: [.60, .72, .86], maske: [.150, .180, .225] },
  // İlk üçü tek sıcak ailedendir: gemide mavi yok, soğuk rengi deniz verir
  koz: { celik: [[.010, .007, .005], [.105, .080, .062], [.74, .60, .43]], borda: [[.014, .004, .002], [.135, .040, .016], [.58, .24, .09]], guverte: [[.022, .009, .004], [.19, .088, .036], [.62, .36, .16]], kenar: [.85, .48, .20], yuzgec: [.86, .74, .62] },
  kara: { celik: [[.008, .007, .007], [.070, .062, .056], [.46, .42, .37]], borda: [[.005, .004, .004], [.038, .030, .026], [.28, .22, .17]], guverte: [[.014, .007, .004], [.115, .060, .030], [.46, .29, .15]], kenar: [.85, .50, .22], yuzgec: [.52, .47, .42] },
  kizil: { celik: [[.012, .009, .008], [.105, .084, .072], [.54, .45, .36]], borda: [[.030, .003, .002], [.30, .022, .010], [.72, .17, .06]], guverte: [[.018, .008, .004], [.145, .068, .030], [.52, .31, .15]], kenar: [.90, .42, .18], yuzgec: [.72, .62, .53] },
  mavi: { celik: [[.008, .018, .042], [.095, .19, .32], [.42, .62, .82]], borda: [[.022, .006, .005], [.21, .042, .022], [.66, .24, .11]], guverte: [[.03, .010, .004], [.25, .105, .036], [.74, .42, .17]], kenar: [.36, .70, .92], yuzgec: [.66, .94, 1.22] }
};
const uc = v => ({ value: v.map(x => new THREE.Vector3(...x)) });

// ayar (gövde uzayında metre): agiz [x,y,z], agizCap, agizIc [x,y,z] (ağız boşluğunun ortası), gozler [[x,y,z]…], su [x, uzunluk, en], onX (bu x'ten ileride tam ışık)
export function korAgizTak(gemi, ayar, uZafer = { value: -99 }) {
  const U = { uKor: { value: 1 }, uKorOn: { value: ayar.onX }, uKorIc: { value: new THREE.Vector3(...ayar.agizIc) }, uKorIcR: { value: ayar.icYaricap ?? 3.4 }, uKorGuv: { value: ayar.kiris ? 1 : 0 }, uKorKiris: { value: new THREE.Vector3(...(ayar.kiris || [0, 0, 0])) },
    uKorGecis: { value: new THREE.Vector2(...(ayar.gecis || [98, 99])) } };
  const P = { uBuz: { value: ayar.buz ? 1 : 0 }, uPal: { value: 0 }, uDuzen: { value: 0 }, uZafer, uHat: { value: Array.from({ length: 20 }, (_, i) => { const h = ayar.hat?.[i]; return new THREE.Vector2(h ? h[0] : 90 + i, h ? h[2] : 0); }) }, uKusak: uc(KOPEK_PALET.tac.kusak), uCelik: uc(KOPEK_PALET.koz.celik), uBorda: uc(KOPEK_PALET.koz.borda), uGuverte: uc(KOPEK_PALET.koz.guverte), uKenar: { value: new THREE.Vector3(...KOPEK_PALET.koz.kenar) } };
  const govde = gemi.govde;
  govde.updateWorldMatrix(true, true);
  const govdeTers = govde.matrixWorld.clone().invert();
  const katmanlar = new Map();
  govde.traverse(o => {
    if (!o.isMesh || !o.userData.glbUcGrup) return;
    const src = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!src?.map) return;
    if (ayar.kes) { // modelin kendi ağzı: üçgenleri yalnız bu geminin kopyasından çıkarılır
      const eski = o.geometry, g = eski.clone(), ix = eski.index, p = eski.attributes.position, m = govdeTers.clone().multiply(o.matrixWorld), v = new THREE.Vector3(), yeni = [];
      const on = i => v.fromBufferAttribute(p, i).applyMatrix4(m).x > ayar.kes;
      g.clearGroups();
      for (const gr of eski.groups) { const bas = yeni.length; for (let i = gr.start; i < gr.start + gr.count; i += 3) { const [a, b, c] = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!(on(a) && on(b) && on(c))) yeni.push(a, b, c); } g.addGroup(bas, yeni.length - bas, gr.materialIndex); }
      g.setIndex(yeni); g.uuid = eski.uuid; o.geometry = g; // boya sistemi geometriyi uuid ile tanır
    }
    let mat = katmanlar.get(src);
    if (!mat) {
      mat = src.clone();
      mat.color.setScalar(ayar.koyuluk ?? .62); // koyu gövde: kor ışığı ancak karanlık ahşabın üstünde ayrışır
      const maske = { value: korMaskesi(src.map) };
      const yerel = { value: govdeTers.clone().multiply(o.matrixWorld) };
      mat.customProgramCacheKey = () => 'kor-agiz-20';
      mat.onBeforeCompile = s => {
        Object.assign(s.uniforms, P); s.uniforms.uKor = U.uKor; s.uniforms.uKorOn = U.uKorOn; s.uniforms.uKorIc = U.uKorIc; s.uniforms.uKorIcR = U.uKorIcR; s.uniforms.uKorGuv = U.uKorGuv; s.uniforms.uKorKiris = U.uKorKiris; s.uniforms.uKorGecis = U.uKorGecis; s.uniforms.uKorMaske = maske; s.uniforms.uKorYerel = yerel;
        s.vertexShader = s.vertexShader
          .replace('#include <common>', '#include <common>\nuniform mat4 uKorYerel; varying vec3 vKorP, vKorN;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKorP = (uKorYerel * vec4(position, 1.)).xyz; vKorN = mat3(uKorYerel) * normal;');
        s.fragmentShader = s.fragmentShader
          .replace('#include <common>', `#include <common>\nuniform sampler2D uKorMaske; uniform float uKor, uKorOn, uKorIcR, uKorGuv; uniform vec3 uKorIc, uKorKiris; uniform vec2 uKorGecis; varying vec3 vKorP, vKorN;
${ZAFER_GLSL}
${BUZ_GLSL}
uniform float uBuz, uPal, uDuzen; uniform vec2 uHat[20]; uniform vec3 uKusak[3], uCelik[3], uBorda[3], uGuverte[3], uKenar;
float palMetal, palAltin;
vec3 palTon(vec3 t[3], float k) { return k < .5 ? mix(t[0], t[1], k * 2.) : mix(t[1], t[2], k * 2. - 1.); }`)
          .replace('#include <map_fragment>', `#include <map_fragment>
            // Gövde → köpekbalığı geçişi: kaplama tahtaları boyundan başa doğru kesintisiz sürer ve çeliğin içinde yumuşakça erir
            float gecT = smoothstep(uKorGecis.x, uKorGecis.y, vKorP.x);
            float gecBas = smoothstep(uKorGecis.x - .8, uKorGecis.x + .8, vKorP.x);
            float gecIsik = dot(diffuseColor.rgb, vec3(.3, .59, .11));
            vec3 gecN = abs(normalize(vKorN));
            float gecYol = mix(vKorP.y - .035 * (vKorP.x - uKorGecis.x), vKorP.z, smoothstep(.55, .85, gecN.y));
            float gecF = abs(fract(gecYol / .46) - .5) * 2., gecW = fwidth(gecYol / .46) * 2.;
            float gecDerz = smoothstep(.90 - gecW, .97, gecF) * (1. - smoothstep(.5, 1.2, gecW));
            vec3 gecAhsap = (gecIsik * .62 + .035) * vec3(1.16, .98, .80) * (1. - .55 * gecDerz);
            // Güverte üstündeki turuncu boyalı kiriş kor değildir: hem ışımaz hem ahşap tonuna döner
            float korKiris = 1. - uKorGuv * step(uKorKiris.x, vKorP.x) * step(vKorP.x, uKorKiris.y) * step(2.2, vKorP.y) * (1. - smoothstep(uKorKiris.z - .2, uKorKiris.z, abs(vKorP.z)));
            korKiris *= 1. - uDuzen * step(7.6, vKorP.x); // boyundaki ışığı yeni baş verir
            float gecKor = texture2D(uKorMaske, vMapUv).r * korKiris;
            diffuseColor.rgb = mix(gecAhsap, diffuseColor.rgb, korKiris);
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(gecAhsap, diffuseColor.rgb * .86, gecT), gecBas * (1. - gecKor));
            // Renk düzeni: baş, yüzgeç ve kuyruk çelik; borda ve güverte ayrı ahşap; küpeşte üstü ile top altı kuşak altın
            vec3 palN = normalize(vKorN); float palZ = abs(vKorP.z), palX = vKorP.x, palY = vKorP.y;
            float palK = clamp((sqrt(max(dot(diffuseColor.rgb, vec3(.3, .59, .11)), 0.)) - .10) * 1.5, 0., 1.);
            palK = mix(palK, smoothstep(0., 1., palK), .75);
            palMetal = max(gecT * gecBas, max(smoothstep(3.45, 3.7, palZ) * step(4.5, palX) * (1. - smoothstep(.1, .4, palY)), 1. - smoothstep(-8.5, -7.9, palX)));
            float palGuv = smoothstep(.55, .75, palN.y) * step(1.2, palY);
            // Güverte: düzgün, boyuna tahtalar; derz ve ek yerleri nettir, her tahtanın tonu az farklıdır. Uzakta kendiliğinden düzleşir.
            float tz = vKorP.z / .30, tS = floor(tz), tH = fract(sin(tS * 12.99) * 437.5), tx = vKorP.x / 3.1 + tH * 5., tE = fract(sin(dot(vec2(tS, floor(tx)), vec2(12.99, 78.23))) * 437.5);
            float tw = fwidth(vKorP.z / .30) + .001, txw = fwidth(vKorP.x / 3.1) + .0005;
            float tD = max(smoothstep(.41 - tw, .47, abs(fract(tz) - .5)), smoothstep(.488 - txw, .496, abs(fract(tx) - .5))) * (1. - smoothstep(.25, .6, tw));
            float palKG = mix(palK, clamp(mix(.5, palK, .48) + (tE - .5) * .17 - .34 * tD, 0., 1.), uDuzen);
            // Top kuşağı: altın çizgiden küpeşte altına kadar tek renk; namlular ve üst bordalar siyah kalır
            float ksW = fwidth(palY) + .02, ksU = 1.98 + .030 * max(palX - 5., 0.) + .040 * max(-palX - 3., 0.);
            float palKus = smoothstep(.54 - ksW, .54 + ksW, palY) * (1. - smoothstep(ksU - ksW, ksU + ksW, palY)) * smoothstep(-7.0, -6.8, palX) * (1. - smoothstep(8.2, 8.4, palX)) * step(1.2, palZ) * (1. - palGuv) * uDuzen;
            vec3 palBo = mix(palTon(uBorda, palK), palTon(uKusak, clamp(mix(.5, palK, .72) + .02, 0., 1.)), palKus);
            vec3 palR = mix(palBo, palTon(uGuverte, palKG), palGuv);
            // Altın kakma: küpeşteye paralel, biri kalın biri ince iki çizgi güverteyi çerçeveler
            float kkW = uHat[0].y; for (int i = 1; i < 20; i++) kkW = mix(kkW, uHat[i].y, clamp((palX - uHat[i - 1].x) / (uHat[i].x - uHat[i - 1].x), 0., 1.));
            float kkD = kkW - palZ, kkA = fwidth(kkD) + .006;
            float palKak = (1. - smoothstep(.045, .045 + kkA, abs(kkD - .74))) + (1. - smoothstep(.018, .018 + kkA, abs(kkD - .92))) * .8;
            palKak = clamp(palKak, 0., 1.) * palGuv * uDuzen * smoothstep(-6.6, -6.4, palX) * (1. - smoothstep(7.2, 7.4, palX));
            palR = mix(palR, palTon(uCelik, min(1., palK * 1.12 + .05)), palMetal);
            float palW = fwidth(palY) + .02;
            palAltin = (smoothstep(.24 - palW, .24 + palW, palY) * (1. - smoothstep(.54 - palW, .54 + palW, palY)) * smoothstep(-5.4, -5.2, palX) * (1. - smoothstep(8.2, 8.4, palX)) * step(1.5, palZ));
            palAltin *= 1. - palMetal;
            palR = mix(palR, mix(vec3(.22, .155, .055), vec3(1., .78, .37), smoothstep(.05, .8, palK)), palAltin);
            palR = mix(palR, vec3(.84, .64, .29), palKak * .9); palAltin = max(palAltin, palKak);
            // Ağız içi kendi dokusunda kalır: dişler kemik, damak köz
            vec3 palI = uKorIc - vKorP; float palD = length(palI * vec3(1., 1.35, 1.)) / uKorIcR;
            float palIc = exp(-palD * palD * 1.6) * smoothstep(-.15, .55, dot(palN, palI / max(length(palI), .001))) * (1. - smoothstep(uKorIc.y + 1.1, uKorIc.y + 1.8, palY));
            diffuseColor.rgb = mix(diffuseColor.rgb, palR, uPal * (1. - gecKor) * (1. - smoothstep(.08, .3, palIc)));`)
          .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
            roughnessFactor = mix(roughnessFactor, mix(.86, max(roughnessFactor, .46), gecT), gecBas);
            roughnessFactor = mix(roughnessFactor, mix(mix(.62, .33, uDuzen), .34, max(palMetal, palAltin)), uPal); // yeni düzen: cilalı abanoz`)
          .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
            metalnessFactor *= mix(1., gecT, gecBas);
            metalnessFactor = mix(metalnessFactor, .22 * max(palMetal, palAltin), uPal);`)
          .replace('#include <opaque_fragment>', `
            // Kenar ışığı: gemiyi denizden ayırır, yalnız yukarı bakan sırtlarda
            float palF = pow(1. - clamp(dot(normal, normalize(isOrthographic ? vec3(0., 0., 1.) : vViewPosition)), 0., 1.), 3.);
            outgoingLight += uKenar * palF * smoothstep(-.1, .6, normal.y) * mix(.16, .5, palMetal) * uPal;
            outgoingLight += vec3(1., .74, .34) * palAltin * zaferIsik(vKorP) * 1.7 * uPal;
            vec3 korM = texture2D(uKorMaske, vMapUv).rgb;
            float korOn = smoothstep(uKorOn - 1.2, uKorOn + .6, vKorP.x);
            // Işık rengi: kenarda derin turuncu, çekirdekte sarı-beyaz. Beyaza patlamaz, hep "kor" okunur.
            vec3 korRenk = mix(vec3(1., .40, .05), vec3(1., .86, .40), smoothstep(.34, .78, korM.g));
            // Ağız içindeki ateş: dişleri, damağı ve boğazı kendi dokularıyla içeriden aydınlatır (dışarı bakan yüzler almaz)
            vec3 icYon = uKorIc - vKorP; float icD = length(icYon * vec3(1., 1.35, 1.)) / uKorIcR;
            float icIsik = exp(-icD * icD * 1.6) * smoothstep(-.15, .55, dot(normalize(vKorN), icYon / max(length(icYon), .001))) * (1. - smoothstep(uKorIc.y + 1.1, uKorIc.y + 1.8, vKorP.y));
            outgoingLight += (diffuseColor.rgb * 1.7 + .22) * mix(vec3(1., .36, .04), vec3(1., .66, .22), icIsik) * icIsik * korKiris * uKor * mix(2.6, 2.0, uPal);
            outgoingLight = mix(outgoingLight, outgoingLight * mix(vec3(1.05, .56, .20), vec3(1.25, 1.02, .62), smoothstep(.35, .95, icIsik)), uPal * uKor * smoothstep(.12, .5, icIsik) * korKiris);
            float korK = korM.r * mix(mix(.55, 1., uPal), 1., korOn) * korKiris;
            // Kıç kamarası pencereleri içeriden yanar
            vec3 penT = texture2D(map, vMapUv).rgb;
            float pen = step(vKorP.x, -4.5) * step(-7.4, vKorP.x) * step(1.4, abs(vKorP.z)) * step(.8, vKorP.y) * step(vKorP.y, 2.5) * smoothstep(.36, .60, penT.r - penT.b) * uPal * uKor;
            outgoingLight = mix(outgoingLight, mix(vec3(1., .42, .05), vec3(1., .80, .32), smoothstep(.2, .6, penT.r)), pen * .95);
            outgoingLight = mix(outgoingLight, korRenk * mix(.8, 1.12, uKor), clamp(korK * uKor * 1.15, 0., 1.));
            outgoingLight = mix(outgoingLight, buzTon(outgoingLight), uBuz);
            #include <opaque_fragment>`);
      };
      katmanlar.set(src, mat);
    }
    o.material = [mat, mat, mat];
  });

  const grup = new THREE.Group(); grup.userData.korAgiz = true;
  const parca = [];
  const sprite = (p, cap, renk, guc, topla) => {
    const s = new THREE.Sprite(isikMat(renk, true, topla)); s.position.set(...p); s.scale.setScalar(cap); s.renderOrder = 6;
    s.userData.guc = guc; s.userData.cap = cap; grup.add(s); parca.push(s);
  };
  sprite(ayar.agiz, ayar.agizCap, ham(1, .40, .05), .55, false);
  if (ayar.cekirdek !== false) sprite(ayar.agiz, ayar.agizCap * .45, ham(1, .78, .34), .8, true);
  for (const p of ayar.gozler || []) { sprite(p, ayar.gozCap ?? 1.6, ham(1, .46, .06), .95, true); sprite(p, (ayar.gozCap ?? 1.6) * .42, ham(1, .86, .42), 1, true); }

  // Ağızdaki ocak suya yalnız çenenin dibinde, başın biçimini izleyen dar ve yumuşak bir yansıma bırakır; alev ya da huzme yoktur.
  const suMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uG: { value: 1 }, uBoy: { value: new THREE.Vector2(ayar.su[1], ayar.su[2]) } }, transparent: true, depthWrite: false, premultipliedAlpha: true,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `${BUZ_GLSL}\nvarying vec2 vU; uniform float uT, uG; uniform vec2 uBoy;
      void main() {
        vec2 p = vec2(vU.x * uBoy.x, abs(vU.y - .5) * uBoy.y); // x: çene kökünden ileri, y: yana
        float t = clamp(p.x / 3.6, 0., 1.), d = length(vec2(max(p.x - 3.6, 0.), max(p.y - mix(1.75, .35, t * t), 0.)));
        float dal = .93 + .07 * sin(p.x * 2.3 - uT * 1.1) * sin(p.y * 2.7 + uT * .8);
        float s = exp(-d * 1.15) * smoothstep(0., 1.6, p.x) * dal * uG;
        float a = s * .62;
        vec3 r = mix(vec3(.62, .13, .02), vec3(1., .46, .09), smoothstep(.2, .95, s));
        gl_FragColor = vec4(${ayar.buz ? 'buzTon(r)' : 'r'} * a, a);
      }` });
  const su = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), suMat);
  su.rotation.x = -Math.PI / 2; su.position.set(ayar.su[0] + ayar.su[1] / 2, .55, 0); su.scale.set(ayar.su[1], ayar.su[2], 1); su.renderOrder = 5;
  grup.add(su);
  if (ayar.buz) buzla(grup);
  gemi.govde.add(grup);

  let acik = true;
  return {
    ac(v) { acik = v; grup.visible = v; U.uKor.value = v ? 1 : 0; },
    palet(ad) {
      const p = KOPEK_PALET[ad]; P.uPal.value = p ? 1 : 0; if (!p) return;
      P.uDuzen.value = p.kusak ? 1 : 0; if (p.kusak) P.uKusak.value.forEach((v, i) => v.set(...p.kusak[i]));
      for (const [u, k] of [[P.uCelik, 'celik'], [P.uBorda, 'borda'], [P.uGuverte, 'guverte']]) u.value.forEach((v, i) => v.set(...p[k][i]));
      P.uKenar.value.set(...p.kenar);
    },
    guncelle(T, faz = 0) {
      if (!acik) return;
      // Yavaş nefes + hafif ateş oynaması (titreme yok)
      const n = .5 + .5 * Math.sin(T * 1.5 + faz), a = Math.sin(T * 7.3 + faz * 2) * .035 + Math.sin(T * 11.9) * .02;
      const k = .84 + n * .16 + a;
      U.uKor.value = k;
      for (const s of parca) { s.material.opacity = s.userData.guc * k; s.scale.setScalar(s.userData.cap * (.94 + n * .1)); }
      suMat.uniforms.uT.value = T; suMat.uniforms.uG.value = k;
    }
  };
}
