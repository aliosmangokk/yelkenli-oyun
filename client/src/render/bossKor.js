// Amaterasu (Map 1 bossu) · Alev Dilleri: gövde, direk ve güverte kenarlarından yukarı yalayan alev, yanan yelken kenarları + kıvılcımlar.
// Gemi materyallerine dokunmaz (hasar görünümü kendi kopyalarını yönetir): gövde parçalarının geometrisi
// eklemeli (additive) tek bir shader ile ikinci kez çizilir.
// Performans:
// - Gürültü her pikselde hesaplanmaz: açılışta bir kez üretilen 128px döşenebilir doku kaydırılır (4 doku okuması).
// - Tüm animasyon 40 sn'lik kusursuz döngüdür (kaydırma, nabız ve kıvılcım ömrü 40'a tam bölünür): uzun oturumda hassasiyet kaybı yok.
// - Kıvılcımlar tamamen ekran kartında döner: karede işlemci işi ve veri yüklemesi yok.
// - Katman konumu çizimden hemen önce gövdeden kopyalanır (ek updateMatrixWorld yok); ekran dışındaysa çizilmez.
import * as THREE from 'three';

const DONGU = 40;      // sn · kaydırma (.325, .5 doku/sn), nabız (13 tur) ve kıvılcım ömrü (1.6 sn → 25 tur) buna tam oturur
const KIV = 170;
const KIV_YELKEN = 70;  // kıvılcımların bir kısmı yanan yelken kenarlarından kopar
const KIV_OMUR = 1.6;

// Döşenebilir değer gürültüsü (8×8 hücre, 4 bağımsız kanal); eski GLSL gürültüsüyle aynı dağılım
function gurultuDokusu() {
  const N = 128, H = 8, px = N / H;
  const veri = new Uint8Array(N * N * 4);
  const tohum = [17.3, 41.9, 73.1, 5.7];
  const hash = (x, y, s) => { const v = Math.sin((x % H) * 127.1 + (y % H) * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const yum = f => f * f * (3 - 2 * f);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const gx = x / px, gy = y / px, ix = Math.floor(gx), iy = Math.floor(gy), fx = yum(gx - ix), fy = yum(gy - iy);
    for (let c = 0; c < 4; c++) {
      const s = tohum[c];
      const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), d = hash(ix, iy + 1, s), e = hash(ix + 1, iy + 1, s);
      const alt = a + (b - a) * fx, ust = d + (e - d) * fx;
      veri[(y * N + x) * 4 + c] = Math.round((alt + (ust - alt) * fy) * 255);
    }
  }
  const t = new THREE.DataTexture(veri, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.colorSpace = THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

const VERT = /* glsl */`
uniform mat4 uKokTers;
varying vec3 vQ; varying vec3 vN; varying vec3 vV; varying vec3 vNL;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vQ = (uKokTers * w).xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vNL = mat3(uKokTers) * vN;
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Birleşik çizim: tüm gövde parçaları tek geometride; her köşe kendi parçasının matrislerini kullanır.
// Matematik VERT ile birebir aynı (modelMatrix → uParcaW[i], modelViewMatrix → uParcaMV[i]; MV, three gibi işlemcide hesaplanır).
const PARCA_MAX = 24;
const VERT_BIRLESIK = /* glsl */`
uniform mat4 uKokTers;
uniform mat4 uParcaW[${PARCA_MAX}]; uniform mat4 uParcaMV[${PARCA_MAX}];
attribute float aParca;
varying vec3 vQ; varying vec3 vN; varying vec3 vV; varying vec3 vNL;
void main(){
  int i = int(aParca + .5);
  mat4 mW = uParcaW[i];
  vec4 w = mW * vec4(position, 1.0);
  vQ = (uKokTers * w).xyz;
  vN = normalize(mat3(mW) * normal);
  vNL = mat3(uKokTers) * vN;
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * uParcaMV[i] * vec4(position, 1.0);
}`;

const FRAG = /* glsl */`
uniform sampler2D uGur;
uniform float uZaman, uGuc, uUzun, uMinY, uYuk, uParlak;
varying vec3 vQ; varying vec3 vN; varying vec3 vV; varying vec3 vNL;
void main(){
  vec3 q = vQ / max(.001, uUzun) * 9.0;           // gemi boyunca ~9 hücre: ölçekten bağımsız desen
  float yuk = clamp((vQ.y - uMinY) / max(.001, uYuk), 0.0, 1.0);
  float rim = pow(1.0 - max(0.0, dot(normalize(vN), normalize(vV))), 2.4); // siluet: direkler, küpeşte, gövde kenarı
  vec3 nl = abs(vNL);
  vec2 P = nl.x > nl.z ? q.zy : q.xy;              // yüzeyin baskın düzlemi (borda / baş-kıç)
  vec4 a = texture2D(uGur, P * (1.1 / 8.0) + vec2(.39, .17));
  vec4 b = texture2D(uGur, P * (2.6 / 8.0) + vec2(.71, .53));
  float catlak = max(1.0 - smoothstep(0.0, .08, abs(a.b - .5)), (1.0 - smoothstep(0.0, .05, abs(b.a - .5))) * .65);
  float nabiz = .62 + .38 * sin(uZaman * 2.0420352 + a.g * 6.2832);
  float f1 = texture2D(uGur, vec2(P.x * 1.6, P.y * 2.2) / 8.0 - vec2(0.0, uZaman * .325)).r;
  float f2 = texture2D(uGur, vec2(P.x * 3.4, P.y * 4.5) / 8.0 - vec2(0.0, uZaman * .5)).g;
  float alev = smoothstep(.42, .78, f1 * .65 + f2 * .35) * (rim * 1.4 + yuk * .35);
  vec3 renk = mix(vec3(1.0, .22, .02), vec3(1.0, .72, .25), alev);
  float I = alev * 3.0 + catlak * nabiz + rim * .7;
  gl_FragColor = vec4(renk * I * uGuc * 1.9 * uParlak, 1.0);
}`;

// Yelken kenarı yanığı: kumaş koordinatında (uv 0…1) kenar bandı. Hasar görünümü yelkeni sarkıtıyorsa aynı formülle izler.
const YELKEN_VERT = /* glsl */`
uniform float uSark, uHZaman, uNo;
varying vec2 vUv2;
void main(){
  vUv2 = uv;
  vec3 p = position;
  float alt = 1.0 - uv.y;
  p.x *= 1.0 - uSark * .55;
  p.y -= uSark * alt * alt * .9;
  p.x += sin(uHZaman * 5.3 + uv.y * 6.0 + uv.x * 9.0 + uNo * 2.1) * .14 * uSark * alt;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const YELKEN_FRAG = /* glsl */`
uniform sampler2D uGur;
uniform float uZaman, uGuc, uNo, uParlak;
varying vec2 vUv2;
void main(){
  vec2 uv = vUv2;
  float e = min(min(uv.x, 1.0 - uv.x), min(uv.y * .7, 1.0 - uv.y)); // alt etek bandı daha kalın
  vec2 o = vec2(uNo * .37, uNo * .61);
  float f1 = texture2D(uGur, vec2(uv.x * 1.4, uv.y * 1.7) + o - vec2(0.0, uZaman * .325)).r;
  float f2 = texture2D(uGur, vec2(uv.x * 3.2, uv.y * 3.6) + o - vec2(0.0, uZaman * .5)).g;
  float akis = f1 * .65 + f2 * .35;
  float gen = .035 + .09 * smoothstep(.35, .85, akis);                  // alev dilleri kenardan içeri yalar
  float bant = 1.0 - smoothstep(0.0, gen, e);
  float cizgi = 1.0 - smoothstep(0.0, .012, e);                         // en dışta ince, hep yanan kor çizgisi
  float nabiz = .7 + .3 * sin(uZaman * 2.0420352 + f1 * 6.2832);
  float I = bant * (.3 + 1.35 * smoothstep(.4, .8, akis)) + cizgi * 1.3 * nabiz;
  vec3 renk = mix(vec3(1.0, .2, .02), vec3(1.0, .7, .24), clamp(bant * akis * 1.3, 0.0, 1.0));
  gl_FragColor = vec4(renk * I * uGuc * 1.9 * uParlak, 1.0);
}`;

const YELKEN_VERT_BIRLESIK = /* glsl */`
uniform float uSark, uHZaman;
attribute vec2 aYelkenMeta;
varying vec2 vUv2;
varying float vNo;
void main(){
  vUv2 = uv;
  vNo = aYelkenMeta.x;
  vec3 p = position;
  float alt = 1.0 - uv.y;
  float kokX = aYelkenMeta.y;
  p.x = kokX + (p.x - kokX) * (1.0 - uSark * .55);
  p.y -= uSark * alt * alt * .9;
  p.x += sin(uHZaman * 5.3 + uv.y * 6.0 + uv.x * 9.0 + aYelkenMeta.x * 2.1) * .14 * uSark * alt;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const YELKEN_FRAG_BIRLESIK = /* glsl */`
uniform sampler2D uGur;
uniform float uZaman, uGuc, uParlak;
varying vec2 vUv2;
varying float vNo;
void main(){
  vec2 uv = vUv2;
  float e = min(min(uv.x, 1.0 - uv.x), min(uv.y * .7, 1.0 - uv.y));
  vec2 o = vec2(vNo * .37, vNo * .61);
  float f1 = texture2D(uGur, vec2(uv.x * 1.4, uv.y * 1.7) + o - vec2(0.0, uZaman * .325)).r;
  float f2 = texture2D(uGur, vec2(uv.x * 3.2, uv.y * 3.6) + o - vec2(0.0, uZaman * .5)).g;
  float akis = f1 * .65 + f2 * .35;
  float gen = .035 + .09 * smoothstep(.35, .85, akis);
  float bant = 1.0 - smoothstep(0.0, gen, e);
  float cizgi = 1.0 - smoothstep(0.0, .012, e);
  float nabiz = .7 + .3 * sin(uZaman * 2.0420352 + f1 * 6.2832);
  float I = bant * (.3 + 1.35 * smoothstep(.4, .8, akis)) + cizgi * 1.3 * nabiz;
  vec3 renk = mix(vec3(1.0, .2, .02), vec3(1.0, .7, .24), clamp(bant * akis * 1.3, 0.0, 1.0));
  gl_FragColor = vec4(renk * I * uGuc * 1.9 * uParlak, 1.0);
}`;

const KIV_VERT = /* glsl */`
uniform float uZaman, uGuc;
attribute vec3 aHiz; attribute float aFaz;
varying float vY;
void main(){
  float y = fract(uZaman / ${KIV_OMUR.toFixed(1)} + aFaz);  // ömür döngüsü: doğar, yükselir, söner, yeniden doğar
  vY = y;
  vec4 mv = modelViewMatrix * vec4(position + aHiz * (y * ${KIV_OMUR.toFixed(1)}), 1.0);
  gl_PointSize = (2.0 + 5.0 * (1.0 - y)) * 300.0 / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const KIV_FRAG = /* glsl */`
uniform float uGuc; varying float vY;
void main(){
  vec2 d = gl_PointCoord - .5;
  float a = smoothstep(.5, .0, length(d)) * (1.0 - vY);
  gl_FragColor = vec4(vec3(1.0, .45 + .35 * (1.0 - vY), .12) * a * 1.6 * uGuc, 1.0);
}`;

const gorunur = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const bayrakMi = o => o.userData?.rol === 'bayrak' || !!o.userData?.bayrak;
const yelkenMi = o => {
  const r = o.userData?.rol;
  return r === 'yelken' || r === 'yelkenDuz' || bayrakMi(o);
};
const kumasMi = o => { const r = o.userData?.rol; return r === 'yelken' || r === 'yelkenDuz'; };

let _gurOrtak = null; // tüm yanan gemiler aynı gürültü dokusunu paylaşır
const _birlesikOnbellek = new Map(); // parça geometrileri → birleşik geometri (aynı tür gemiler tek kopya kullanır)
// parcalar: [{ o, no }] · no = parçanın matris dizisindeki yeri. Hepsi indeksli ya da hepsi indekssiz:
// ekran kartı aynı üçgenleri indeksli/indekssiz çizince kenar piksellerini farklı tarar, bu yüzden her parça kendi biçiminde kalır.
function birlesikGeometri(parcalar, ters, indeksli) {
  const anahtar = (indeksli ? 'i:' : 'd:') + parcalar.map(p => p.o.geometry.uuid + '@' + p.no).join(',');
  let g = _birlesikOnbellek.get(anahtar);
  if (g) return g;
  let n = 0, ni = 0;
  for (const { o } of parcalar) { n += o.geometry.attributes.position.count; if (indeksli) ni += o.geometry.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), par = new Float32Array(n);
  const idx = indeksli ? (n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni)) : null;
  const kure = new THREE.Box3(), _b = new THREE.Box3(), _r = new THREE.Matrix4();
  let j = 0, ji = 0;
  for (const { o, no } of parcalar) {
    const G = o.geometry, P = G.attributes.position, N = G.attributes.normal, I = G.index;
    const taban = j;
    for (let v = 0; v < P.count; v++, j++) {
      pos[j * 3] = P.getX(v); pos[j * 3 + 1] = P.getY(v); pos[j * 3 + 2] = P.getZ(v);
      nor[j * 3] = N.getX(v); nor[j * 3 + 1] = N.getY(v); nor[j * 3 + 2] = N.getZ(v);
      par[j] = no;
    }
    if (indeksli) for (let k = 0; k < I.count; k++) idx[ji++] = I.getX(k) + taban;
    if (!G.boundingBox) G.computeBoundingBox();
    kure.union(_b.copy(G.boundingBox).applyMatrix4(_r.multiplyMatrices(ters, o.matrixWorld)));
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aParca', new THREE.BufferAttribute(par, 1));
  if (idx) g.setIndex(new THREE.BufferAttribute(idx, 1));
  // ekran dışı kontrolü: gemi yerelinde tüm parçaları saran küre (+%35 pay: ağır hasarda direk eğilmesi)
  g.boundingSphere = kure.getBoundingSphere(new THREE.Sphere());
  g.boundingSphere.radius *= 1.35;
  g.boundingBox = null;
  _birlesikOnbellek.set(anahtar, g);
  return g;
}
const _sifir = new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);

// secenek.parlak: ateşin parlaklık çarpanı (Amaterasu'da daha güçlü yanar)
// secenek.kivilcim: kıvılcım sayısı (yanan NPC'lerde daha az)
export function bossKorKur(S, secenek = {}) {
  const KIVS = Math.min(KIV, secenek.kivilcim ?? KIV), KIVS_Y = Math.round(KIVS * KIV_YELKEN / KIV);
  const grup = new THREE.Group();
  grup.name = 'bossKor';
  S.add(grup);
  const U = {
    uGur: { value: _gurOrtak || (_gurOrtak = gurultuDokusu()) },
    uKokTers: { value: new THREE.Matrix4() }, uZaman: { value: 0 }, uGuc: { value: 0 },
    uUzun: { value: 20 }, uMinY: { value: 0 }, uYuk: { value: 10 }, uParlak: { value: secenek.parlak ?? 1 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, vertexShader: VERT, fragmentShader: FRAG,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false
  });
  const yelkenSablon = new THREE.ShaderMaterial({
    uniforms: { uGur: U.uGur, uZaman: U.uZaman, uGuc: U.uGuc, uParlak: U.uParlak, uSark: { value: 0 }, uHZaman: { value: 0 }, uNo: { value: 0 } },
    vertexShader: YELKEN_VERT, fragmentShader: YELKEN_FRAG, side: THREE.DoubleSide,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false
  });
  const parcaW = Array.from({ length: PARCA_MAX }, () => new THREE.Matrix4());
  const parcaMV = Array.from({ length: PARCA_MAX }, () => new THREE.Matrix4());
  const matB = new THREE.ShaderMaterial({
    uniforms: { ...U, uParcaW: { value: parcaW }, uParcaMV: { value: parcaMV } }, vertexShader: VERT_BIRLESIK, fragmentShader: FRAG,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false
  });
  let birlesikler = [], birlesikParca = [], birlesikGor = [];
  const yelkenBirlesikMat = new THREE.ShaderMaterial({
    uniforms: { uGur: U.uGur, uZaman: U.uZaman, uGuc: U.uGuc, uParlak: U.uParlak, uSark: { value: 0 }, uHZaman: { value: 0 } },
    vertexShader: YELKEN_VERT_BIRLESIK, fragmentShader: YELKEN_FRAG_BIRLESIK, side: THREE.DoubleSide,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false
  });
  const yelkenMatlar = [];
  const yelkenMatAl = no => {
    if (!yelkenMatlar[no]) {
      const m = yelkenSablon.clone();
      Object.assign(m.uniforms, { uGur: U.uGur, uZaman: U.uZaman, uGuc: U.uGuc, uParlak: U.uParlak }); // ortak; uSark/uHZaman/uNo yelkene özel
      m.uniforms.uNo.value = no;
      yelkenMatlar[no] = m;
    }
    return yelkenMatlar[no];
  };
  const kMat = new THREE.ShaderMaterial({
    uniforms: { uZaman: U.uZaman, uGuc: U.uGuc }, vertexShader: KIV_VERT, fragmentShader: KIV_FRAG,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  });
  const kGeo = new THREE.BufferGeometry();
  const kPosAttr = new THREE.BufferAttribute(new Float32Array(KIVS * 3), 3);
  const kHizAttr = new THREE.BufferAttribute(new Float32Array(KIVS * 3), 3);
  const kFazAttr = new THREE.BufferAttribute(new Float32Array(KIVS), 1);
  kGeo.setAttribute('position', kPosAttr);
  kGeo.setAttribute('aHiz', kHizAttr);
  kGeo.setAttribute('aFaz', kFazAttr);
  kGeo.boundingSphere = new THREE.Sphere();
  const kivilcim = new THREE.Points(kGeo, kMat);
  kivilcim.matrixAutoUpdate = false;
  kivilcim.matrixWorldAutoUpdate = false;
  kivilcim.visible = false;
  kivilcim.renderOrder = 3;
  grup.add(kivilcim);

  let hedef = null, kaynaklar = [], yelkenler = [], kontrol = 0, guc = 0, meshSay = -1, kokKare = -1, kare = 0;
  const _v = new THREE.Vector3(), _k = new THREE.Box3(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();

  // Çizimden hemen önce: sahne matrisleri bu kare için güncellenmiş olur, katman gövdeden geri kalmaz
  const kokTazele = () => { if (kokKare !== kare && hedef) { kokKare = kare; U.uKokTers.value.copy(hedef.matrixWorld).invert(); } };
  kivilcim.onBeforeRender = () => { if (hedef) kivilcim.matrixWorld.copy(hedef.matrixWorld); };

  function temizle() {
    for (const k of kaynaklar) if (k.o) grup.remove(k.o);
    for (const k of yelkenler) grup.remove(k.o);
    for (const b of birlesikler) grup.remove(b);
    birlesikler = [];
    kaynaklar = []; yelkenler = []; birlesikParca = []; birlesikGor = [];
    kivilcim.visible = false;
  }
  function topla() {
    temizle();
    if (!hedef) return;
    hedef.updateMatrixWorld(true);
    const ters = _m.copy(hedef.matrixWorld).invert();
    const kutu = new THREE.Box3();
    let n = 0;
    let yNo = 0;
    const govdeler = [];
    hedef.traverse(o => {
      if (o.isMesh) n++;
      if (o.isMesh && kumasMi(o) && o.geometry?.attributes?.uv) {
        const birlesikY = !!o.userData?.birlesikYelken && !!o.geometry.attributes?.aYelkenMeta;
        const m = birlesikY ? yelkenBirlesikMat : yelkenMatAl(yNo++);
        const ov = new THREE.Mesh(o.geometry, m);
        ov.matrixAutoUpdate = false;
        ov.matrixWorldAutoUpdate = false;
        ov.matrixWorld.copy(o.matrixWorld);
        ov.renderOrder = 2;
        ov.onBeforeRender = () => {
          ov.matrixWorld.copy(o.matrixWorld);
          const hz = o.material?.userData?.hasar; // hasar görünümü açıksa yelken sarkmasını aynen izle
          m.uniforms.uSark.value = hz?.U ? hz.U.uSark.value : 0;
          m.uniforms.uHZaman.value = hz?.U ? hz.U.uZaman.value : 0;
          if (!birlesikY && hz) m.uniforms.uNo.value = hz.yelkenNo;
        };
        grup.add(ov);
        yelkenler.push({ src: o, o: ov });
        return;
      }
      if (!o.isMesh || !o.geometry?.attributes?.normal || o.userData?.sabitGolge || yelkenMi(o)) return;
      for (let p = o.parent; p && p !== hedef; p = p.parent) if (yelkenMi(p)) return;
      govdeler.push(o);
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      kutu.union(_k.copy(o.geometry.boundingBox).applyMatrix4(_m2.multiplyMatrices(ters, o.matrixWorld)));
    });
    if (govdeler.length && govdeler.length <= PARCA_MAX) { // en fazla 2 çizim: indeksli + indekssiz parçalar (birebir aynı görüntü)
      birlesikParca = govdeler;
      birlesikGor = govdeler.map(gorunur);
      const matrisYaz = (_r, _s, kam) => {
        kokTazele();
        for (let i = 0; i < birlesikParca.length; i++) {
          if (!birlesikGor[i]) { parcaW[i].copy(_sifir); parcaMV[i].copy(_sifir); continue; }
          const mw = birlesikParca[i].matrixWorld;
          parcaW[i].copy(mw);
          parcaMV[i].multiplyMatrices(kam.matrixWorldInverse, mw);
        }
      };
      const liste = govdeler.map((o, no) => ({ o, no }));
      for (const indeksli of [true, false]) {
        const grupP = liste.filter(p => !!p.o.geometry.index === indeksli);
        if (!grupP.length) continue;
        const b = new THREE.Mesh(birlesikGeometri(grupP, ters, indeksli), matB);
        b.matrixAutoUpdate = false;
        b.matrixWorldAutoUpdate = false;
        b.matrixWorld.copy(hedef.matrixWorld);
        b.renderOrder = 2;
        b.onBeforeRender = matrisYaz;
        grup.add(b);
        birlesikler.push(b);
      }
      for (const o of govdeler) kaynaklar.push({ src: o, o: null });
    } else for (const o of govdeler) { // çok parçalı gemi: eski yol (parça başına çizim)
      const ov = new THREE.Mesh(o.geometry, mat);
      ov.matrixAutoUpdate = false;
      ov.matrixWorldAutoUpdate = false; // matrixWorld çizimden önce kaynaktan kopyalanır
      ov.matrixWorld.copy(o.matrixWorld);
      ov.renderOrder = 2;
      ov.onBeforeRender = () => { kokTazele(); ov.matrixWorld.copy(o.matrixWorld); };
      grup.add(ov);
      kaynaklar.push({ src: o, o: ov });
    }
    meshSay = n;
    if (!kutu.isEmpty()) {
      const b = kutu.getSize(_v);
      U.uUzun.value = Math.max(b.x, b.z);
      U.uMinY.value = kutu.min.y;
      U.uYuk.value = Math.max(.001, b.y);
    }
    kivilcimKur(ters);
  }
  // Kıvılcımlar önceden ayrılmış tek VBO üzerinde güncellenir (yeni Float32Array / WebGLBuffer / VAO üretimi sıfır!)
  function kivilcimKur(ters) {
    if (!kaynaklar.length) return;
    const olcek = hedef.scale.x || 1;
    const pos = kPosAttr.array, hiz = kHizAttr.array, faz = kFazAttr.array;
    for (let i = 0; i < KIVS; i++) {
      const yelkenden = i < KIVS_Y && yelkenler.length;
      const k = yelkenden ? yelkenler[(Math.random() * yelkenler.length) | 0].src : kaynaklar[(Math.random() * kaynaklar.length) | 0].src;
      const pa = k.geometry.attributes.position;
      let idx = (Math.random() * pa.count) | 0;
      if (yelkenden) { // yelkenin kenarındaki bir nokta
        const uv = k.geometry.attributes.uv;
        for (let d = 0; d < 12; d++) {
          const u = uv.getX(idx), v = uv.getY(idx);
          if (Math.min(u, 1 - u, v, 1 - v) < .07) break;
          idx = (Math.random() * pa.count) | 0;
        }
      }
      _v.fromBufferAttribute(pa, idx).applyMatrix4(_m2.multiplyMatrices(ters, k.matrixWorld));
      pos[i * 3] = _v.x; pos[i * 3 + 1] = _v.y; pos[i * 3 + 2] = _v.z;
      hiz[i * 3] = (Math.random() - .5) * 1.6 / olcek; hiz[i * 3 + 1] = (2.5 + Math.random() * 4) / olcek; hiz[i * 3 + 2] = (Math.random() - .5) * 1.6 / olcek;
      faz[i] = Math.random();
    }
    kPosAttr.needsUpdate = true; kHizAttr.needsUpdate = true; kFazAttr.needsUpdate = true;
    kGeo.computeBoundingSphere(); // kıvılcım ömrü boyunca en fazla ~(6.5/ölçek × 1.6) yol alır: küre buna göre büyütülür
    let vmax = 0; for (let i = 0; i < KIVS; i++) vmax = Math.max(vmax, Math.hypot(hiz[i * 3], hiz[i * 3 + 1], hiz[i * 3 + 2]));
    kGeo.boundingSphere.radius += vmax * KIV_OMUR + 1;
    kivilcim.visible = true;
  }

  return {
    get guc() { return guc; },
    grup,
    sifirla() { hedef = null; meshSay = -1; kontrol = 0; guc = 0; temizle(); grup.visible = false; },
    birak(malzemeSil = false) {
      hedef = null; guc = 0; temizle(); grup.visible = false; S.remove(grup); kGeo.dispose();
      if (malzemeSil) { mat.dispose(); yelkenSablon.dispose(); matB.dispose(); yelkenBirlesikMat.dispose(); kMat.dispose(); for (const m of yelkenMatlar) m?.dispose(); }
    },
    // mesh: boss gemi grubu (yoksa null) · aktif: boss sahnede ve canlı
    guncelle(dt, t, mesh, aktif) {
      kare++;
      if (mesh !== hedef) { hedef = mesh; meshSay = -1; kontrol = 0; temizle(); }
      guc += ((aktif ? 1 : 0) - guc) * Math.min(1, dt * (aktif ? 1.2 : 2.5));
      const gor = !!hedef && guc > .01 && !!hedef.parent && gorunur(hedef);
      grup.visible = gor;
      if (!gor) return;
      kontrol -= dt;
      if (kontrol <= 0) { // GLB geç yüklenir, parça gizlenir: saniyede bir parça sayısı ve görünürlük kontrolü
        kontrol = 1;
        let n = 0; hedef.traverse(o => { if (o.isMesh) n++; });
        if (n !== meshSay) topla();
        for (const k of kaynaklar) if (k.o) k.o.visible = gorunur(k.src);
        for (let i = 0; i < birlesikParca.length; i++) birlesikGor[i] = gorunur(birlesikParca[i]);
        for (const k of yelkenler) k.o.visible = gorunur(k.src);
      }
      // ekran dışı kontrolü için (çizimde onBeforeRender bu karenin kesin konumunu yazar)
      for (const k of kaynaklar) if (k.o) k.o.matrixWorld.copy(k.src.matrixWorld);
      for (const k of yelkenler) k.o.matrixWorld.copy(k.src.matrixWorld);
      for (const b of birlesikler) b.matrixWorld.copy(hedef.matrixWorld);
      kivilcim.matrixWorld.copy(hedef.matrixWorld);
      U.uZaman.value = t % DONGU; U.uGuc.value = guc;
    }
  };
}

// Açılış ısıtması: katmanın bütün gölgelendirici çeşitleri (birleşik ve ayrı gövde, birleşik ve ayrı yelken, kıvılcım) minik sahte gemilerle hazırlanır.
// Gerçek gemi beklenmez: gövdeler geç yüklendiği için ilk yanan gemide derleme takılması oluyordu. Üç kare gerçekten çizilince kendini kaldırır.
export function bossKorIsit(S) {
  for (const govde of [1, PARCA_MAX + 1]) {
    const geciciGeo = [], oncekiAnahtarlar = new Set(_birlesikOnbellek.keys());
    const gemi = new THREE.Group(), parca = (rol, birlesik) => {
      const g = new THREE.PlaneGeometry(1, 1);
      geciciGeo.push(g);
      const m = new THREE.Mesh(g);
      m.userData = { rol, birlesikYelken: birlesik };
      if (birlesik) m.geometry.setAttribute('aYelkenMeta', new THREE.BufferAttribute(new Float32Array(8), 2));
      gemi.add(m);
    };
    new THREE.Group().add(gemi); // sahneye girmez: yalnız katmanı çizilir
    gemi.position.y = -50; gemi.scale.setScalar(.001);
    for (let i = 0; i < govde; i++) parca('govde');
    parca('yelken', false); parca('yelken', true);
    const k = bossKorKur(S, { kivilcim: 2, parlak: 0 });
    k.guncelle(1, 0, gemi, true);
    const yeniAnahtarlar = [..._birlesikOnbellek.keys()].filter(a => !oncekiAnahtarlar.has(a));
    k.grup.traverse(o => { o.frustumCulled = false; });
    const o = k.grup.children[0], once = o.onBeforeRender;
    let kare = 0;
    o.onBeforeRender = (...a) => {
      once(...a);
      if (++kare === 3) setTimeout(() => {
        k.birak(false);
        for (const g of geciciGeo) g.dispose();
        for (const a of yeniAnahtarlar) { _birlesikOnbellek.get(a)?.dispose(); _birlesikOnbellek.delete(a); }
      });
    };
  }
}
