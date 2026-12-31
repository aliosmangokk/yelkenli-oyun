// Gemi batışında suyun tepkisi: düz şok halkaları yerine, dışa koşan kırık köpük cephesi.
// Dünya uzayında gürültü kullanır (köpük büyütülmez, yerinde dağılır); güneş yönüne göre kabarma ışığı ve arkasında gölge çukuru taşır.
// Havuzludur: batış başına 1 çizim, ömür bitince 0.
import * as THREE from 'three';
import { GUNES } from './sahne.js';

const HAVUZ = 6, OMUR = 3.6, YARICAP = 27;

export function batisSuKur(S) {
  const geo = new THREE.PlaneGeometry(2, 2, 28, 28).rotateX(-Math.PI / 2);
  const temel = new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 }, uYas: { value: 9 }, uYari: { value: 1 }, uTohum: { value: 0 }, uGuc: { value: 1 },
      uMerkez: { value: new THREE.Vector2() }, uGunes: { value: new THREE.Vector2(GUNES.x, GUNES.z).normalize() }
    },
    vertexShader: /* glsl */`
      uniform float uT, uYari; uniform vec2 uMerkez; varying vec2 vP;
      void main() {
        vP = position.xz * uYari;
        vec2 w = vP + uMerkez;
        // shared/sim.js dalga() ile aynı
        float h = .45 * (.35 * sin(w.x * .12 + uT * 1.1) + .25 * sin(w.y * .17 + uT * 1.4 + w.x * .05)
          + .15 * sin((w.x + w.y) * .31 + uT * 2.) + .08 * sin((w.x - w.y) * .55 + uT * 2.6));
        gl_Position = projectionMatrix * viewMatrix * vec4(w.x, h + .28, w.y, 1.);
      }`,
    fragmentShader: /* glsl */`
      uniform float uYas, uYari, uTohum, uGuc; uniform vec2 uGunes; varying vec2 vP;
      vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      float n1(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h2(i).x, h2(i + vec2(1., 0.)).x, f.x), mix(h2(i + vec2(0., 1.)).x, h2(i + vec2(1., 1.)).x, f.x), f.y);
      }
      float fbm(vec2 p) { return n1(p) * .55 + n1(p * 2.1 + 7.3) * .29 + n1(p * 4.3 + 3.1) * .16; }
      // Köpük dantelinin damarı: hücre sınırında 1, hücre içinde 0
      float damar(vec2 p) {
        vec2 i = floor(p), f = fract(p); float a = 8., b = 8.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          vec2 g = vec2(float(x), float(y)), d = g + h2(i + g) - f; float m = dot(d, d);
          if (m < a) { b = a; a = m; } else if (m < b) b = m;
        }
        return 1. - smoothstep(.02, .30, sqrt(b) - sqrt(a));
      }
      void main() {
        float r = length(vP); if (r > uYari) discard;
        vec2 yon = vP / max(r, .001), w = vP + uTohum * 13.7;
        float k = uYas / ${OMUR.toFixed(1)};
        // Cephe hızlı fırlar, sonra ağırlaşır; her yöne eşit gitmez
        float cephe = uYari * .80 * (1. - exp(-uYas * 1.9));
        float yonG = fbm(yon * 1.5 + uTohum);
        cephe *= .66 + .52 * yonG + .22 * (fbm(yon * 5. + uTohum * 2.) - .5) + .10 * (fbm(w * .35) - .5);
        float d = r - cephe;
        float iz = 4. + uYas * 5.;                         // arkada kalan köpük kuşağı
        if (d > 4. || d < -iz * 1.5) discard;
        float kirik = smoothstep(.40, .66, fbm(yon * 2.6 + uTohum * 3.1) + .26 * exp(-uYas * 1.6)); // cephe yay yay kopar
        float en = mix(1.9, 1.1, k);
        float tepe = exp(-pow(d / en, 2.)) * kirik;
        float egim = clamp(-d / en, -1., 1.) * tepe;
        float isik = dot(yon, uGunes) * egim;
        float ic = smoothstep(-iz * 1.4, -iz * .1, d) * (1. - smoothstep(-.6, 1.6, d));
        vec2 q = w * .62 + 2.6 * (vec2(fbm(w * .3), fbm(w * .3 + 9.)) - .5);
        float ince = fbm(w * 1.15 + 3.);
        float doku = ince * .62 + .40 * damar(q) * (.35 + ince) + .16 * damar(q * 2.4 + 4.);
        float oba = smoothstep(.34, .64, fbm(w * .15 + 21.) + .16 * kirik); // köpük öbekleri, aralarında açık su
        float esik = mix(.30, .86, smoothstep(0., .95, k + .28 * (1. - ic)));  // zamanla erir
        float kopuk = ic * oba * smoothstep(esik, esik + .34, doku);
        float taze = tepe * smoothstep(.30, .72, fbm(w * .7) + tepe * .28);
        float beyaz = clamp(kopuk * .80 + taze * .85 * (1. - k * .6), 0., 1.);
        float golge = clamp(-isik * .9, 0., 1.) + .26 * exp(-pow((d + en * 1.9) / (en * 1.4), 2.)) * kirik;
        float son = smoothstep(0., .05, uYas) * (1. - smoothstep(.55, 1., k)) * uGuc;
        vec3 renk = mix(vec3(.03, .11, .14), vec3(.80, .85, .84) + .16 * clamp(isik, 0., 1.), beyaz / max(.001, beyaz + golge * (1. - beyaz) * .55));
        float a = clamp(beyaz * .82 + golge * (1. - beyaz) * .55, 0., .92) * son;
        if (a < .006) discard;
        gl_FragColor = vec4(renk, a);
      }`,
    transparent: true, depthWrite: false
  });
  const havuz = Array.from({ length: HAVUZ }, () => {
    const mat = temel.clone(), mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 2; S.add(mesh);
    return { mesh, u: mat.uniforms, yas: OMUR };
  });
  let sira = 0, isit = 2, silIstendi = false, silindi = false; // ilk karelerde görünmez çizilir: gölgelendirici ilk batışta takılma yapmasın
  function hemenSil() {
    if (silindi) return;
    silindi = true;
    for (const h of havuz) { S.remove(h.mesh); h.mesh.material.dispose(); }
    temel.dispose();
    geo.dispose();
  }
  return {
    ac(x, z, m = 1, guc = 1) {
      if (silindi) return;
      const h = havuz[sira++ % HAVUZ];
      h.yas = 0; h.u.uMerkez.value.set(x, z); h.u.uYari.value = YARICAP * m;
      h.u.uTohum.value = Math.random() * 40; h.u.uGuc.value = guc;
    },
    guncelle(dt, T) {
      if (silindi) return;
      if (isit > 0) isit--;
      let aktifVar = false;
      for (const h of havuz) {
        if (h.yas < OMUR) { h.yas += dt; if (h.yas < OMUR) aktifVar = true; }
        h.mesh.visible = isit > 0 || h.yas < OMUR;
        h.u.uYas.value = h.yas; h.u.uT.value = T;
      }
      if (silIstendi && isit <= 0 && !aktifVar) hemenSil();
    },
    sil() {
      silIstendi = true;
      if (isit <= 0 && havuz.every(h => h.yas >= OMUR)) hemenSil();
    }
  };
}
