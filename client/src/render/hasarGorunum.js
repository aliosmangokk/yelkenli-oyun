// Gemi hasar görünümü (önizleme aşaması): can düştükçe gövdede gülle yanık izleri ve kurum, yelkenlerde
// yanık kenarlı delikler ve alt etek yırtıkları, ağır hasarda çatlaklarda kor.
// - Modele bağlı değil: gövde efekti gemi yerel koordinatında, yelken efekti yelken UV'sinde hesaplanır (20 GLB + kod yelkenler).
// - Yeni doku / draw call yok: yalnız materyal shader'ına birkaç satır eklenir.
// - Her gemi kendi materyal kopyasını alır (aynı ailenin gemileri materyal paylaştığı için); shader programı paylaşılır.
import * as THREE from 'three';

const IZ_MAX = 10;
const _m4 = new THREE.Matrix4();

// Stil: kurum (is/kararma), delik (yelken delikleri), kor (çatlak parıltısı), iz (gülle yanığı boyu),
// egim (ağır hasarda arma yana yatışı, derece), sark (yelkenlerin rüzgârı kaybedip sarkması)
export const HASAR_STILLERI = {
  gercekci: { ad: 'A · Gerçekçi', kurum: 1, delik: 1, kor: .8, iz: 1, egim: 4.5, sark: .8 },
  agir:     { ad: 'B · Ağır Savaş', kurum: 1.35, delik: 1.5, kor: 1.4, iz: 1.25, egim: 8, sark: 1.15 },
  agirArti: { ad: 'C · Ağır Savaş+ (V4.2 oyun içi)', kurum: 1.9, delik: 1.6, kor: 2, iz: 1.6, egim: 11, sark: 1.35 },
  // D · Harap: kullanıcı kararıyla ileride gelecek YAKICI GÜLLE için ayrıldı — o gülleyle vurulan gemi bu tarzda yanar. Şimdilik oyunda kullanılmıyor.
  harap:    { ad: 'D · Harap (yakıcı gülle için ayrıldı)', kurum: 2.5, delik: 1.75, kor: 2.6, iz: 1.95, egim: 14, sark: 1.6 }
};

const GLSL_GURULTU = /* glsl */`
float hsH(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hsN(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hsH(i), hsH(i + vec3(1,0,0)), f.x), mix(hsH(i + vec3(0,1,0)), hsH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hsH(i + vec3(0,0,1)), hsH(i + vec3(1,0,1)), f.x), mix(hsH(i + vec3(0,1,1)), hsH(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float hsF(vec3 p){ return hsN(p) * .55 + hsN(p * 2.07 + 13.1) * .3 + hsN(p * 4.13 + 31.7) * .15; }
`;

const ORTAK_UNIFORM = /* glsl */`
uniform float uHasar; uniform float uKarar; uniform float uTohum; uniform float uZaman;
uniform vec4 uStil; // x kurum, y delik, z kor, w iz
uniform float uSark;
uniform vec4 uIz[${IZ_MAX}]; uniform int uIzSay;
varying vec3 vHL;
`;

function yamaGovde(shader, U, erkenCikis = false) {
  Object.assign(shader.uniforms, U.ortak);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform mat4 uKokTers; varying vec3 vHL;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvHL = (uKokTers * modelMatrix * vec4(transformed, 1.0)).xyz;');
  const izDongu = erkenCikis ? /* glsl */`
      for (int i = 0; i < ${IZ_MAX}; i++) {
        if (i >= uIzSay) break;
        vec4 iz = uIz[i];
        vec3 dq = q - iz.xyz;
        float maxR = iz.w * uStil.w * 1.25;
        if (dot(dq, dq) < maxR * maxR) {
          float r = iz.w * uStil.w * (.75 + hsN(q * 1.7 + float(i) * 7.3) * .5);
          float d = length(dq) / r;
          yan = max(yan, 1.0 - smoothstep(.35, 1.0, d));
          cek = max(cek, 1.0 - smoothstep(.12, .38, d));
        }
      }` : /* glsl */`
      for (int i = 0; i < ${IZ_MAX}; i++) {
        if (i >= uIzSay) break;
        vec4 iz = uIz[i];
        float r = iz.w * uStil.w * (.75 + hsN(q * 1.7 + float(i) * 7.3) * .5);
        float d = distance(q, iz.xyz) / r;
        yan = max(yan, 1.0 - smoothstep(.35, 1.0, d));
        cek = max(cek, 1.0 - smoothstep(.12, .38, d));
      }`;
  const korBlok = erkenCikis ? /* glsl */`
      float korGuc = smoothstep(.25, .85, uKarar) * uStil.z;
      if (korGuc > .0005) {
        float catlak = 1.0 - smoothstep(.0, .06, abs(hsN(q * 2.3 + uTohum * 3.0) - .5));
        hsKor = (cek * .8 + yan * catlak * .9 + kurum * catlak * .35) * korGuc
              * (.7 + .3 * sin(uZaman * 7.0 + hsN(q * 3.0) * 20.0));
      }` : /* glsl */`
      float catlak = 1.0 - smoothstep(.0, .06, abs(hsN(q * 2.3 + uTohum * 3.0) - .5));
      hsKor = (cek * .8 + yan * catlak * .9 + kurum * catlak * .35) * smoothstep(.25, .85, uKarar) * uStil.z
            * (.7 + .3 * sin(uZaman * 7.0 + hsN(q * 3.0) * 20.0));`;
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + ORTAK_UNIFORM + GLSL_GURULTU + 'float hsYanik = 0.0, hsKor = 0.0;')
    .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
    {
      vec3 q = vHL;
      // 1) Kurum: can düştükçe genişleyen düzensiz is lekeleri (alttan ve kenarlardan)
      float n = hsF(q * .32 + uTohum);
      float kurum = smoothstep(.0, .25, uKarar * uStil.x - (n - .25) * .9);
      // 2) Gülle yanıkları: isabet noktalarında kömürleşmiş çekirdek + yanık hale
      float yan = 0.0, cek = 0.0;${izDongu}
      hsYanik = cek;
      float koy = max(kurum * .62, yan * .82);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.16, .13, .11), koy);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.025, .02, .018), cek * .9);
      // 3) Ağır hasar: kömürleşmiş yerlerde ince çatlak çizgilerinde titrek kor${korBlok}
    }`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, .36, .08) * hsKor * 1.6;')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 1.0, hsYanik);');
}

function yamaYelken(shader, U, birlesik = false) {
  Object.assign(shader.uniforms, U.ortak);
  if (birlesik) {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aYelkenMeta; varying vec3 vHL; varying float vYelkenNo; uniform float uSark; uniform float uZaman;')
      .replace('#include <begin_vertex>', /* glsl */`#include <begin_vertex>
      vYelkenNo = aYelkenMeta.x;
      #ifdef USE_MAP
      {
        float alt = 1.0 - vMapUv.y;
        float kokX = aYelkenMeta.y;
        transformed.x = kokX + (transformed.x - kokX) * (1.0 - uSark * .55);
        transformed.y -= uSark * alt * alt * .9;
        transformed.x += sin(uZaman * 5.3 + vMapUv.y * 6.0 + vMapUv.x * 9.0 + aYelkenMeta.x * 2.1) * .14 * uSark * alt;
      }
      #endif`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvHL = vec3(0.0);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + ORTAK_UNIFORM + GLSL_GURULTU + 'varying float vYelkenNo;')
      .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
      #ifdef USE_MAP
      {
        vec2 uv = vMapUv;
        vec3 t = vec3(uv * vec2(4.0, 5.0), uTohum + vYelkenNo * 3.7);
        float h = uHasar * uStil.y;
        float dn = hsN(vec3(uv * vec2(7.0, 8.0), uTohum * 1.3 + vYelkenNo * 5.1));
        float delikEsik = 1.0 - h * .34;
        float kenar = dn - delikEsik;
        float yn = hsN(vec3(uv.x * 14.0, uv.y * 2.0, uTohum + vYelkenNo * 2.3));
        float yirtik = (h * .42) * (.35 + yn) - uv.y;
        float acik = max(kenar, yirtik * 1.4);
        if (acik > 0.0) discard;
        float yanik = 1.0 - smoothstep(0.0, .07 + h * .03, -acik);
        float kurum = smoothstep(.0, .35, uKarar * uStil.x * (1.0 - uv.y * .65) - (hsF(t) - .35) * .8);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.38, .32, .26), kurum * .7);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.06, .035, .02), yanik * step(.001, h));
      }
      #endif`);
    return;
  }
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vHL; uniform float uSark; uniform float uZaman; uniform float uYelkenNo;')
    .replace('#include <begin_vertex>', /* glsl */`#include <begin_vertex>
    #ifdef USE_MAP
    {
      // Yelken sarkması: delinen kumaş rüzgârı tutamaz → karın söner, alt etek aşağı sarkar, gevşek kumaş çırpınır.
      // (yelken yerel ekseni: x = karın/şişme, y = yükseklik, z = genişlik)
      float alt = 1.0 - vMapUv.y;
      transformed.x *= 1.0 - uSark * .55;
      transformed.y -= uSark * alt * alt * .9;
      transformed.x += sin(uZaman * 5.3 + vMapUv.y * 6.0 + vMapUv.x * 9.0 + uYelkenNo * 2.1) * .14 * uSark * alt;
    }
    #endif`)
    .replace('#include <project_vertex>', '#include <project_vertex>\nvHL = vec3(0.0);');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + ORTAK_UNIFORM + GLSL_GURULTU + 'uniform float uYelkenNo;')
    .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
    #ifdef USE_MAP
    {
      vec2 uv = vMapUv;
      vec3 t = vec3(uv * vec2(4.0, 5.0), uTohum + uYelkenNo * 3.7);
      float h = uHasar * uStil.y;
      // 1) Gülle delikleri: can düştükçe açılan ve büyüyen yuvarlak-düzensiz delikler
      float dn = hsN(vec3(uv * vec2(7.0, 8.0), uTohum * 1.3 + uYelkenNo * 5.1));
      float delikEsik = 1.0 - h * .34;               // h=0 → delik yok
      float kenar = dn - delikEsik;
      // 2) Alt etek yırtıkları: aşağıdan yukarı uzanan dişli yırtıklar
      float yn = hsN(vec3(uv.x * 14.0, uv.y * 2.0, uTohum + uYelkenNo * 2.3));
      float yirtik = (h * .42) * (.35 + yn) - uv.y;
      float acik = max(kenar, yirtik * 1.4);
      if (acik > 0.0) discard;
      // 3) Delik ve yırtık kenarında yanık bant + genel is
      float yanik = 1.0 - smoothstep(0.0, .07 + h * .03, -acik);
      float kurum = smoothstep(.0, .35, uKarar * uStil.x * (1.0 - uv.y * .65) - (hsF(t) - .35) * .8);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.38, .32, .26), kurum * .7);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.06, .035, .02), yanik * step(.001, h));
    }
    #endif`);
}

function rolu(o) {
  const r = o.userData?.rol;
  if (r === 'yelken' || r === 'yelkenDuz') return 'yelken';
  if (r === 'bayrak' || o.userData?.bayrak) return null;
  return 'govde';
}

// Gemi hasarlıyken yelken ya da gövde boyası değişirse boya asıl malzemeye işlenir; hasar kopyası çizilmeden önce onu izler.
const IZ_DOKU = ['map', 'emissiveMap', 'normalMap'], IZ_SAYI = ['emissiveIntensity', 'roughness', 'metalness'], IZ_RENK = ['color', 'emissive'];
function kaynagiIzle(m, kaynak) {
  const son = {};
  for (const k of IZ_DOKU) son[k] = kaynak[k];
  for (const k of IZ_SAYI) son[k] = kaynak[k];
  for (const k of IZ_RENK) son[k] = kaynak[k].clone();
  m.onBeforeRender = () => {
    for (const k of IZ_DOKU) if (son[k] !== kaynak[k]) {
      if (!son[k] !== !kaynak[k]) m.needsUpdate = true;
      son[k] = m[k] = kaynak[k];
      if (k === 'normalMap') m.normalScale.copy(kaynak.normalScale);
    }
    for (const k of IZ_SAYI) if (son[k] !== kaynak[k]) son[k] = m[k] = kaynak[k];
    for (const k of IZ_RENK) if (!son[k].equals(kaynak[k])) { son[k].copy(kaynak[k]); m[k].copy(kaynak[k]); }
  };
}

/** kok: gemi grubu. tohum: gemiye özgü sayı (online'da gemi kimliğinden türetilirse herkes aynı delikleri görür). */
export function hasarKur(kok, tohum = Math.random() * 100, erkenCikis = false) {
  const U = {
    kokTers: { value: new THREE.Matrix4() },
    ortak: {
      uHasar: { value: 0 }, uKarar: { value: 0 }, uTohum: { value: tohum % 97 }, uZaman: { value: 0 },
      uStil: { value: new THREE.Vector4(1, 1, .8, 1) }, uSark: { value: 0 },
      uIz: { value: Array.from({ length: IZ_MAX }, () => new THREE.Vector4(0, -999, 0, 0)) }, uIzSay: { value: 0 }
    }
  };
  const orijinal = [];
  let yelkenNo = 0;
  const kopya = new Map(), ekKopya = [];
  let stilAyar = HASAR_STILLERI.gercekci, hasar = 0, sonHasar = -1, sonKararEsik = -1;
  const yeniMat = (kaynak, tur, no, kokTersU) => {
    const m = kaynak.clone();
    const yelkenNoU = { value: no };
    const ozel = kaynak.userData?.ozelYama ? kaynak : null; // kendi shader yaması olan malzeme (Shark) hasarda rengini korur
    m.onBeforeCompile = sh => {
      ozel?.onBeforeCompile(sh);
      if (tur === 'yelkenB') { yamaYelken(sh, U, true); }
      else if (tur === 'yelken') { yamaYelken(sh, U, false); sh.uniforms.uYelkenNo = yelkenNoU; }
      else { yamaGovde(sh, U, erkenCikis); sh.uniforms.uKokTers = kokTersU; }
    };
    m.customProgramCacheKey = () => 'hasar-' + (erkenCikis && tur === 'govde' ? 'e-' : '') + tur + (ozel ? ozel.customProgramCacheKey() : '');
    kaynagiIzle(m, kaynak);
    m.userData.hasar = { kaynak, tur: tur === 'yelkenB' ? 'yelken' : tur, birlesikYelken: tur === 'yelkenB', no, U: U.ortak, yelkenNo: no }; // U: boss alev katmanı yelken sarkmasını aynen izler
    return m;
  };
  const yamala = (mat, tur, no) => {
    const anahtar = mat.uuid + tur + no;
    if (!kopya.has(anahtar)) kopya.set(anahtar, yeniMat(mat, tur, no, U.kokTers));
    return kopya.get(anahtar);
  };
  // Arma (direk + yelken) grupları: ağır hasarda güverte hizasından yana yatar
  const armalar = [];
  for (const c of kok.children) {
    let yel = false, gov = false;
    c.traverse(m => {
      const r = m.userData?.rol;
      if (r === 'yelken' || r === 'yelkenDuz' || r === 'bayrak' || m.userData?.bayrak) yel = true;
      if (r === 'govde' || m.userData?.govde || m.userData?.npcGovde || m.userData?.glbModel) gov = true;
    });
    if (yel && !gov) armalar.push({ o: c, p0: c.position.clone(), q0: c.quaternion.clone() });
  }
  const egimYon = (Math.floor(tohum * 7) % 2) ? 1 : -1;
  const _q = new THREE.Quaternion(), _x = new THREE.Vector3(1, 0, 0), _p = new THREE.Vector3();
  function armaEgimUygula() {
    const k = Math.max(0, (hasar - .45) / .55);
    const a = THREE.MathUtils.degToRad(stilAyar.egim) * Math.pow(k, 1.4) * egimYon;
    const piv = _p.set(0, kutu.max.y, 0);
    for (const ar of armalar) {
      _q.setFromAxisAngle(_x, a);
      ar.o.quaternion.copy(_q).multiply(ar.q0);
      ar.o.position.copy(ar.p0).sub(piv).applyQuaternion(_q).add(piv);
    }
    U.ortak.uSark.value = stilAyar.sark * Math.pow(Math.max(0, (hasar - .3) / .7), 1.3);
  }
  const parcalar = [];
  kok.traverse(o => {
    if (!o.isMesh || o.userData?.sabitGolge || o.userData?.parlamaKatmani || !o.material) return;
    const tur = rolu(o); if (!tur) return;
    const ok = mat => mat && (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial);
    const birlesikY = tur === 'yelken' && !!o.userData?.birlesikYelken && !!o.geometry?.attributes?.aYelkenMeta;
    const matTur = birlesikY ? 'yelkenB' : tur;
    const no = birlesikY ? 0 : (tur === 'yelken' ? yelkenNo++ : 0);
    const eski = o.material;
    o.material = Array.isArray(o.material) ? o.material.map(m => ok(m) ? yamala(m, matTur, no) : m) : ok(o.material) ? yamala(o.material, matTur, no) : o.material;
    if (o.material !== eski) orijinal.push([o, eski, o.material]);
  });

  // Gövde kutusu (gülle noktası seçimi için, gemi yerel)
  kok.updateMatrixWorld(true);
  const ters = new THREE.Matrix4().copy(kok.matrixWorld).invert();
  const kutu = new THREE.Box3(), _k = new THREE.Box3();
  // Yalnız gövde: arma (direk/yelken) grupları kutuya girmez, yoksa direk yatırma pivotu güverte yerine direk tepesine kayar
  const armaSet = new Set(armalar.map(a => a.o));
  const armaIcinde = o => { for (let p = o; p && p !== kok; p = p.parent) if (armaSet.has(p)) return true; return false; };
  kok.traverse(o => {
    if (!o.isMesh || rolu(o) !== 'govde' || o.userData?.sabitGolge || o.userData?.parlamaKatmani || !o.geometry || armaIcinde(o)) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    kutu.union(_k.copy(o.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(ters, o.matrixWorld)));
  });
  if (kutu.isEmpty()) kutu.setFromObject(kok).applyMatrix4(ters); // gövde bulunamazsa tüm gemi
  let izSira = 0, meshSay = 0;
  kok.traverse(o => { if (o.isMesh && !o.userData?.parlamaKatmani) meshSay++; });
  const _v = new THREE.Vector3();

  return {
    kutu,
    parcaVarMi: () => parcalar.length > 0,
    // kararmaEsik: genel kararma (is/kurum) ve kor, can bu oranın altına inince başlar (oyuncu .4, NPC .6); üstünde gemi parlak kalır
    ayarla(hasar01, kararmaEsik = .6) {
      const yeniH = Math.max(0, Math.min(1, hasar01));
      if (Math.abs(yeniH - sonHasar) < 1e-4 && Math.abs(kararmaEsik - sonKararEsik) < 1e-4) return;
      sonHasar = yeniH; sonKararEsik = kararmaEsik;
      hasar = yeniH; U.ortak.uHasar.value = hasar;
      U.ortak.uKarar.value = Math.max(0, (hasar - (1 - kararmaEsik)) / kararmaEsik);
      armaEgimUygula();
    },
    stil(ad) { stilAyar = HASAR_STILLERI[ad] || HASAR_STILLERI.gercekci; const s = stilAyar; U.ortak.uStil.value.set(s.kurum, s.delik, s.kor, s.iz); sonHasar = -1; sonKararEsik = -1; armaEgimUygula(); },
    // Kritik parçalanmada: hasar görünümü parçalarla birlikte hareket etsin (gövde izleri parçanın üstünde sabit kalır).
    // g: parça grubu, pv: parçanın gemi yerelindeki pivotu (gemiParcala bu ikisini verir).
    parcaBagla(g, pv) {
      const kt = { value: new THREE.Matrix4() };
      const benim = new Map();
      g.traverse(o => {
        if (!o.isMesh || o.userData?.parlamaKatmani) return;
        const cevir = m => {
          const hz = m?.userData?.hasar; if (!hz || hz.tur !== 'govde') return m;
          if (!benim.has(m)) { const y = yeniMat(hz.kaynak, 'govde', 0, kt); benim.set(m, y); ekKopya.push(y); }
          return benim.get(m);
        };
        o.material = Array.isArray(o.material) ? o.material.map(cevir) : cevir(o.material);
      });
      parcalar.push({ g, pv: pv.clone(), kt, mats: [...benim.values()] });
    },
    // Dünya konumundaki isabeti gemi yerel koordinatına çevirip yanık izi bırakır (en eski iz yenisiyle değişir)
    izEkle(dunyaPos, yaricap = 1.4) {
      kok.updateMatrixWorld(true);
      _v.copy(dunyaPos).applyMatrix4(ters.copy(kok.matrixWorld).invert());
      U.ortak.uIz.value[izSira % IZ_MAX].set(_v.x, _v.y, _v.z, yaricap);
      izSira++; U.ortak.uIzSay.value = Math.min(IZ_MAX, izSira);
    },
    // Gemi yerelindeki noktayı gövde yüzeyine oturtup iz bırakır (oyun içi isabetler)
    izYerel(v, yaricap = 1.4) {
      if (kutu.isEmpty()) return;
      const x = Math.min(kutu.max.x - .3, Math.max(kutu.min.x + .3, v.x));
      const y = Math.min(kutu.max.y - .2, Math.max(kutu.min.y + (kutu.max.y - kutu.min.y) * .45, v.y));
      const z = v.z < (kutu.min.z + kutu.max.z) / 2 ? kutu.min.z + .15 : kutu.max.z - .15;
      U.ortak.uIz.value[izSira % IZ_MAX].set(x, y, z, yaricap);
      izSira++; U.ortak.uIzSay.value = Math.min(IZ_MAX, izSira);
    },
    // Hasar katmanı hâlâ yerinde mi (başka kod yelken/gövde materyalini değiştirdiyse yeniden kurulmalı)
    saglam() {
      let n = 0;
      kok.traverse(o => { if (o.isMesh && !o.userData?.parlamaKatmani) n++; });
      if (n !== meshSay) return false;
      for (const [o, , yeni] of orijinal) if (o.material !== yeni) return false;
      return true;
    },
    // Gövde yüzeyinde rastgele bir isabet noktası (gemi yerel → dünya)
    rastgeleIsabet(yan = Math.random() < .5 ? -1 : 1) {
      const x = kutu.min.x + (kutu.max.x - kutu.min.x) * (.15 + Math.random() * .7);
      const y = kutu.min.y + (kutu.max.y - kutu.min.y) * (.45 + Math.random() * .45);
      const z = yan < 0 ? kutu.min.z + .15 : kutu.max.z - .15;
      return kok.localToWorld(new THREE.Vector3(x, y, z));
    },
    sifirla() { hasar = 0; sonHasar = -1; sonKararEsik = -1; U.ortak.uHasar.value = 0; U.ortak.uKarar.value = 0; U.ortak.uIzSay.value = 0; izSira = 0; armaEgimUygula(); },
    guncelle(t) {
      U.kokTers.value.copy(kok.matrixWorld).invert(); U.ortak.uZaman.value = t;
      // parça: gemiYerel = T(pivot) · (parçaDünya)^-1 · dünya — batan/sahneden silinen enkaz materyalleri anında serbest bırakılır
      for (let i = parcalar.length - 1; i >= 0; i--) {
        const pr = parcalar[i];
        if (!pr.g.parent) {
          for (const m of pr.mats) {
            m.dispose();
            const idx = ekKopya.indexOf(m);
            if (idx >= 0) ekKopya.splice(idx, 1);
          }
          parcalar.splice(i, 1);
          continue;
        }
        pr.kt.value.copy(pr.g.matrixWorld).invert().premultiply(_m4.makeTranslation(pr.pv.x, pr.pv.y, pr.pv.z));
      }
    },
    kaldir() {
      for (const ar of armalar) { ar.o.position.copy(ar.p0); ar.o.quaternion.copy(ar.q0); }
      for (const [o, m, yeni] of orijinal) if (o.material === yeni) o.material = m; // başka kod değiştirdiyse dokunma
      for (const m of kopya.values()) m.dispose();
      for (const m of ekKopya) m.dispose();
      ekKopya.length = 0;
      parcalar.length = 0;
    }
  };
}
