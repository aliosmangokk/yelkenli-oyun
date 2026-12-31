// Blender kalıbı (tools/blender-kalip) okuyucusu: az üçgenli parça + işlenmiş doku.
import * as THREE from 'three';

const coz = (s, T) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); };
const inen = [];
const dokuOnbellek = new Map();
export const kalipDokuHazir = () => Promise.all(inen);
// Dokuyu arka planda indirir; inene kadar düz renk durur (gemi siyah görünmez) — aynı URL tek GPU dokusunu paylaşır
export function kalipDoku(yol, renk) {
  const mevcut = dokuOnbellek.get(yol);
  if (mevcut) return mevcut;
  const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.fillStyle = renk; x.fillRect(0, 0, 1, 1);
  const t = new THREE.CanvasTexture(c);
  dokuOnbellek.set(yol, t);
  const p = new THREE.ImageLoader().loadAsync(yol).then(i => { t.dispose(); t.image = i; t.needsUpdate = true; }, () => { dokuOnbellek.delete(yol); console.warn('Kalıp dokusu inmedi:', yol); });
  inen.push(p);
  p.finally(() => { const idx = inen.indexOf(p); if (idx >= 0) inen.splice(idx, 1); });
  return t;
}
const depo = new Map();
// Sıkıştırılmış parçayı gövde birleştirmesine uygun, sırasız geometriye açar (her çağrı kendi kopyasını alır)
export function kalipParca(p) {
  if (!depo.has(p)) {
    const k = coz(p.konum, Int16Array), n = coz(p.normal, Int8Array), u = coz(p.uv, Uint16Array), s = coz(p.sira, Uint16Array), g = new THREE.BufferGeometry();
    const P = new Float32Array(s.length * 3), N = new Float32Array(s.length * 3), U = new Float32Array(s.length * 2);
    s.forEach((q, i) => {
      for (let e = 0; e < 3; e++) { P[i * 3 + e] = k[q * 3 + e] / 32767 * p.olcek; N[i * 3 + e] = n[q * 3 + e] / 127; }
      U[i * 2] = u[q * 2] / 65535; U[i * 2 + 1] = u[q * 2 + 1] / 65535;
    });
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    depo.set(p, g);
  }
  return depo.get(p).clone();
}
// İşlemeli şerit: nokta(i / n, d, dy) yüzeydeki yeri, boy(p) doku boyunca ilerlemeyi verir
export function kalipSerit(t, n, nokta, boy, ters = false) {
  const P = [], U = [], I = [];
  for (let e = 0; e < t.p.length - 1; e++) {
    const b = P.length / 3;
    for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) { const [d, y] = t.p[e + k], p = nokta(i, d, y); P.push(p.x, p.y, p.z); U.push(boy(p), t.v[e + k]); }
    for (let i = 0; i < n; i++) { const a = b + i, c = a + n + 1; ters ? I.push(a, c, a + 1, a + 1, c, c + 1) : I.push(a, a + 1, c, a + 1, c + 1, c); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals(); return g.toNonIndexed();
}

// Ayna gümüşü: gök, parlak ufuk ve deniz yansıması dokudaki işlenmiş yüzeyden hesaplanır; her perçin ve oyma ayrı parlar.
// uGuc: oyunun ortak yansıma gücü uniform'u (grafik ayarı kapatırsa bu da kapanır)
export function kalipMalzeme(renk, normal, orm, uGuc, { ayna = .52, gunes = 1.85, capraz = 3 } = {}) {
  renk.colorSpace = THREE.SRGBColorSpace;
  for (const t of [renk, normal, orm]) { t.anisotropy = 16; t.wrapS = THREE.RepeatWrapping; }
  const u = { uGuc, uAyna: { value: ayna }, uGunes: { value: gunes }, uYumusak: { value: 1.3 }, uUfuk: { value: 1 }, uCapraz: { value: capraz }, uSakin: { value: 8 } };
  const m = new THREE.MeshStandardMaterial({ map: renk, normalMap: normal, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: .88 });
  m.userData.ayar = u; m.userData.ozelYama = true; // hasar görünümü malzemeyi kopyalar: ayna kopyada da kalır
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uKalipGuc: uGuc, uAyna: u.uAyna, uGunes: u.uGunes, uYumusak: u.uYumusak, uUfuk: u.uUfuk, uCapraz: u.uCapraz, uSakin: u.uSakin });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKalipPos;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvKalipPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uKalipGuc, uAyna, uGunes, uYumusak, uUfuk, uCapraz, uSakin;\nvarying vec3 vKalipPos;')
      // İnce işleme ekranda bir pikselden küçükse normal, dokunun ortalamasına kayar: hareket ederken titremez
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )', 'texture2D( normalMap, vNormalMapUv, uYumusak )'))
      .replace('#include <opaque_fragment>', `
        vec3 kN = inverseTransformDirection(normal, viewMatrix);
        vec3 kV = isOrthographic ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])) : normalize(cameraPosition - vKalipPos);
        vec3 kR = reflect(-kV, kN), kL = normalize(vec3(-.52, .80, .42));
        float kP = clamp(1.0 - roughnessFactor * 1.15, 0.0, 1.0), kY = kR.y;
        vec3 kGok = mix(vec3(1.0, .98, .94), vec3(.64, .71, .79), smoothstep(.10, .95, kY));
        vec3 kDeniz = mix(vec3(.34, .52, .58), vec3(.05, .13, .17), smoothstep(-.02, -.75, kY));
        float kD = fwidth(kY), kU = .10 + roughnessFactor * .4 + min(kD * uUfuk, 1.2); // ufuk çizgisi pikselden inceyse yumuşar
        vec3 kCevre = mix(kDeniz, kGok, smoothstep(-kU, kU, kY));
        float kG = max(dot(kR, kL), 0.0), kF = pow(1.0 - max(dot(kN, kV), 0.0), 4.0);
        // Çapraz parıltı: gemi ekranda çapraza dönünce namlu sırtı ve pahlar çakar. abs(x) iki çaprazı tek hesapta toplar;
        // bir pikselde hızla dönen yüzeyde (kD) kısılır: hareket ederken kırpışmaz
        // üs alma sayısı eskisiyle aynı (30. kuvvet 10.'dan çıkar), ek doku veya ışık yok
        float kA = pow(kG, 10.0), kC = pow(max(dot(vec3(abs(kN.x), kN.yz), vec3(.54, .645, .54)), 0.0), 48.0);
        vec3 kM = mix(mix(vec3(1.0), diffuseColor.rgb * 1.35 + .25, .55), vec3(1.0), kF * .5);
        outgoingLight += (kCevre * uAyna + vec3(1.0, .96, .86) * uGunes * (kA * .42 + kA * kA * kA * 1.35 + pow(kG, 220.0) * 2.0) + vec3(.97, .99, 1.0) * uCapraz * kC * (.35 + kC * kC) / (1.0 + kD * uSakin)) * kM * kP * metalnessFactor * uKalipGuc;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'gemi_kalip_ayna2';
  return m;
}
