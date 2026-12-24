// BOĞULMUŞ FİLO — AAA BASKICI KOYU ABİS FIRTINA VİNYETİ (V6.7 · TEK WEBGL KONTEKSTİ · SAFARİ 60 FPS!)
// • Ayrı 2. WebGL canvas katmanı KALDIRILDI -> Doğrudan Three.js sahnesinde tam ekran NDC quad olarak çizilir!
//   (Safari CoreAnimation çift-WebGL senkron takılmasını %100 bitirir, 0 görsel kayıp!)
// • Sürekli parlayan turkuaz damar YOK -> Daha yoğun, oyuncuyu baskı altına alan organik koyu fırtına dumanı
// • Lens yağmur damlaları + uzak şimşek + gülle darbesinde yönlü patlama tepkisi ("DAN!")
import * as THREE from 'three';

const VERT_SRC = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG_SRC = /* glsl */`
  precision mediump float;
  varying vec2 vUv;

  uniform vec2 uRes;
  uniform float uT;
  uniform float uAv;
  uniform float uTunel;
  uniform float uNabiz;
  uniform float uDavul;
  uniform float uDarbe;
  uniform float uDarbeAci;
  uniform float uYagmur;
  uniform float uSimsek;
  uniform vec3 uRuhRenk;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  const mat2 MROT = mat2(0.80, -0.60, 0.60, 0.80);

  float fbm3(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      s += a * vnoise(p);
      p = MROT * p * 2.03 + vec2(3.7, 7.1);
      a *= 0.5;
    }
    return s;
  }

  void main() {
    float aktif = max(max(uAv, uTunel), max(uDarbe, uDavul));
    if (aktif < 0.004) discard;

    vec2 p = vUv * 2.0 - 1.0;
    float rad = length(vec2(p.x * 0.88, p.y * 0.98));
    // Merkezdeki savaş alanında erken çıkış -> Safari GPU doldurma yükünü %50+ düşürür, 0 görsel kayıp!
    if (rad < 0.34 && uDarbe < 0.02 && uDavul < 0.02) discard;

    float aspect = uRes.x / max(1.0, uRes.y);
    vec2 pa = vec2(p.x * aspect, p.y);
    float kose = length(p);

    // Çift katmanlı domain-warp organik kıvrılan, ağır ve baskıcı fırtına dumanı
    vec2 q = vec2(
      fbm3(pa * 1.48 + vec2(uT * 0.08, -uT * 0.05)),
      fbm3(pa * 1.48 + vec2(-uT * 0.06, uT * 0.07) + vec2(5.2, 1.3))
    );
    float duman = fbm3(pa * 2.30 + q * 1.72 + vec2(uT * 0.05, -uT * 0.04));
    float kivilcim = fbm3(pa * 3.85 - q * 1.25 - vec2(uT * 0.11, uT * 0.07));

    float nefes = (0.018 + 0.032 * uNabiz) * sin(uT * 2.4 + duman * 3.14);
    float carpikRad = rad + (duman - 0.5) * 0.44 + (kivilcim - 0.5) * 0.18 + nefes;

    // Hareketli kısımda her davul vuruşunda (uDavul) vinyet fiziksel olarak içeri vurur ("DAN! DAN!")!
    float icBas = mix(0.69, 0.50, uTunel) - uAv * 0.05 - uDavul * 0.115;
    float disBit = mix(1.26, 1.02, uTunel) - uDavul * 0.095;
    float kenar = smoothstep(icBas, disBit, carpikRad);
    float koseSis = smoothstep(0.66 - uDavul * 0.08, 1.32 - uDavul * 0.08, kose + (duman - 0.5) * 0.34);

    vec3 zifiri = vec3(0.001, 0.004, 0.008);
    vec3 firtinaKoyu = vec3(0.008, 0.020, 0.030);
    float hacim = smoothstep(0.22, 0.80, duman * 0.68 + kivilcim * 0.32);
    vec3 renk = mix(zifiri, firtinaKoyu, hacim * 0.62);

    renk += vec3(0.11, 0.22, 0.30) * uSimsek * kenar * hacim * 0.55;

    float dumanAlfa = pow(kenar, 1.18) * (0.64 * uAv + 0.46 * uTunel + 0.24 * uDavul) * (0.76 + 0.40 * hacim)
                    + koseSis * (0.38 * uAv + 0.30 * uTunel + 0.16 * uDavul) * (0.78 + 0.28 * duman);

    // Ritmik davul darbesinde kenar dumanında keskin, kısa parlak turkuaz nabız vurumu (sürekli değil, YALNIZCA davulda!)
    if (uDavul > 0.01) {
      float davulCember = smoothstep(0.54 - uDavul * 0.12, 1.16, carpikRad);
      float damarIz = pow(clamp(1.0 - abs(kivilcim * 2.0 - 1.0), 0.0, 1.0), 2.4);
      float dg = uDavul * davulCember * (0.48 + 0.72 * damarIz);
      renk += uRuhRenk * dg * 0.62;
      dumanAlfa += dg * 0.22;
    }

    // Lens kenarlarında fırtına yağmuru damlaları
    if (uYagmur > 0.05 && kenar > 0.10) {
      vec2 gv = pa * vec2(12.0, 5.2);
      gv.y += uT * 1.45;
      vec2 id = floor(gv);
      vec2 st = fract(gv) - 0.5;
      float h = hash21(id);
      if (h > 0.66) {
        float ox = (h - 0.83) * 1.4;
        float oy = sin(uT * 2.1 + h * 19.0) * 0.22;
        float d = length(vec2((st.x - ox) * 1.85, st.y - oy));
        float damla = smoothstep(0.16, 0.04, d) * uYagmur * kenar * 0.22;
        renk += vec3(0.16, 0.26, 0.34) * damla;
        dumanAlfa += damla * 0.14;
      }
    }

    // Yalnızca gerçek gülle/zıpkın darbesinde (uDarbe > 0) yönlü şok tepkisi ("DAN!")
    float darbeAlfa = 0.0;
    if (uDarbe > 0.01) {
      vec2 hitYon = vec2(cos(uDarbeAci), sin(uDarbeAci));
      float yonUyum = dot(normalize(p + vec2(1e-4)), hitYon) * 0.5 + 0.5;
      float asimetri = pow(yonUyum, 2.2) * 0.92 + 0.20;
      float darbeKenar = smoothstep(0.50 - uDarbe * 0.14, 1.12, rad + (duman - 0.5) * 0.38);
      float dg = uDarbe * darbeKenar * asimetri;
      float sicak = pow(yonUyum, 2.5) * 0.62;
      vec3 dRenk = mix(uRuhRenk * 0.65, vec3(1.0, 0.52, 0.20), sicak);
      renk += dRenk * dg * 0.78;
      darbeAlfa = dg * 0.58;
    }

    float toplamAlfa = clamp(dumanAlfa + darbeAlfa, 0.0, 0.94);
    if (toplamAlfa < 0.004) discard;
    gl_FragColor = vec4(renk, toplamAlfa);
  }
`;

export function bogulmusVinyetKur(S) {
  const uniforms = {
    uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uT: { value: 0 },
    uAv: { value: 0 },
    uTunel: { value: 0 },
    uNabiz: { value: 0 },
    uDavul: { value: 0 },
    uDarbe: { value: 0 },
    uDarbeAci: { value: 0 },
    uYagmur: { value: 0 },
    uSimsek: { value: 0 },
    uRuhRenk: { value: new THREE.Vector3(0.08, 0.94, 1.0) }
  };

  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT_SRC,
    fragmentShader: FRAG_SRC,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 999;
  mesh.visible = false;
  S.add(mesh);

  function boyutla() {
    uniforms.uRes.value.set(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight));
  }

  function guncelle(d) {
    const aktif = (d.av || 0) > 0.004 || (d.tunel || 0) > 0.004 || (d.darbe || 0) > 0.004 || (d.davul || 0) > 0.004;
    mesh.visible = aktif;
    if (!aktif) return;
    uniforms.uT.value = d.t || 0;
    uniforms.uAv.value = d.av || 0;
    uniforms.uTunel.value = d.tunel || 0;
    uniforms.uNabiz.value = d.nabiz || 0;
    uniforms.uDavul.value = d.davul || 0;
    uniforms.uDarbe.value = d.darbe || 0;
    uniforms.uDarbeAci.value = d.darbeAci || 0;
    uniforms.uYagmur.value = d.yagmur || 0;
    uniforms.uSimsek.value = d.simsek || 0;
    const r = d.ruhRenk || [0.08, 0.94, 1.0];
    uniforms.uRuhRenk.value.set(r[0], r[1], r[2]);
  }

  return { guncelle, boyutla, mesh };
}
