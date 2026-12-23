import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';

// Seyir rotası: geminin gerçekte izlediği yol üzerinde akan ince "çift çentik"ler + varışta oyma pusula gülü.
// Geometri yalnız rota değişince yazılır; dalga, akış ve tükenme tümüyle shader'da (kare başına 0 tahsis).
const MAX_N = 1800, ADIM = 2;

// Catmull-Rom ile 2 m aralıklı pürüzsüz noktalar
function siklastir(P) {
  const D = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    const n = Math.max(1, Math.round(Math.hypot(c.x - b.x, c.z - b.z) / ADIM));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3);
      D.push({ x: f('x'), z: f('z') });
    }
  }
  D.push(P[P.length - 1]);
  let s = 0;
  for (let i = 0; i < D.length; i++) { if (i) s += Math.hypot(D[i].x - D[i - 1].x, D[i].z - D[i - 1].z); D[i].s = s; }
  return D.slice(0, MAX_N);
}

// ---- Şerit geometrisi: rota değişince bir kez yazılır; dalga, akış ve tükenme tümüyle shader'da ----
function seritGeo() {
  const g = new THREE.BufferGeometry();
  const ek = (ad, n) => g.setAttribute(ad, new THREE.BufferAttribute(new Float32Array(MAX_N * 2 * n), n));
  ek('position', 3); ek('aN', 2); ek('aS', 1); ek('aV', 1);
  const idx = [];
  for (let i = 0; i < MAX_N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setIndex(idx);
  g.setDrawRange(0, 0);
  return g;
}
function seritYaz(g, D) {
  const P = g.attributes.position, N = g.attributes.aN, S = g.attributes.aS, V = g.attributes.aV;
  for (let i = 0; i < D.length; i++) {
    const a = D[Math.max(0, i - 1)], b = D[Math.min(D.length - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
    for (let k = 0; k < 2; k++) {
      const j = i * 2 + k;
      P.setXYZ(j, D[i].x, 0, D[i].z); N.setXY(j, -tz, tx); S.setX(j, D[i].s); V.setX(j, k ? 1 : -1);
    }
  }
  P.needsUpdate = N.needsUpdate = S.needsUpdate = V.needsUpdate = true;
  g.setDrawRange(0, Math.max(0, D.length - 1) * 6);
}

const DALGA = `float dalga(vec2 p, float t){ return .45*(.35*sin(p.x*.12+t*1.1)+.25*sin(p.y*.17+t*1.4+p.x*.05)+.15*sin((p.x+p.y)*.31+t*2.)+.08*sin((p.x-p.y)*.55+t*2.6)); }`;
const VERT = `
  attribute vec2 aN; attribute float aS; attribute float aV;
  uniform float uT, uGen, uYuk;
  varying float vS; varying float vV;
  ${DALGA}
  void main(){
    vS = aS; vV = aV;
    vec3 p = position;
    p.xz += aN * aV * uGen;
    p.y = dalga(p.xz, uT) + uYuk;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`;

// Her çentik TEK PARÇA olarak belirip söner (yarım ok görünmez), koyu ince gölgeyle suda okunur.
const FRAG = `
  uniform float uT, uBas, uSon, uGen, uAralik, uBoy;
  varying float vS; varying float vV;
  float parca(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
  void main(){
    float x = abs(vV * uGen);
    float u = mod(vS - uT * 5., uAralik);   // ok kuyruğundan ileri mesafe (m)
    float o = vS - u + uBoy * .5;           // okun rota üzerindeki merkezi: tüm ok aynı solma değerini alır
    float f = smoothstep(uBas + 7., uBas + 17., o) * (1. - smoothstep(uSon - 15., uSon - 9., o));
    float d1 = parca(vec2(u, x), vec2(uBoy, 0.), vec2(uBoy - 2.6, 1.95));
    float d2 = parca(vec2(u, x), vec2(uBoy - 2.5, 0.), vec2(uBoy - 5.1, 1.95));
    float d = min(d1, d2), soluk = d2 < d1 ? .55 : 1.;
    float aa = fwidth(d) + .001;
    float ok = (1. - smoothstep(.27 - aa, .27 + aa, d)) * soluk;
    float golge = exp(-d * d * 2.8) * .36;
    vec3 col = mix(vec3(.0, .03, .05), vec3(.93, .84, .62), ok);
    gl_FragColor = vec4(col, max(golge, ok * .92) * f);
  }`;

// ---- Varış işareti: oyma pusula gülü (yüksek çözünürlük tuval) ----
function pusulaDoku() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d'); g.translate(512, 512);
  const altin = g.createLinearGradient(-400, -400, 400, 400);
  altin.addColorStop(0, '#f1e2bd'); altin.addColorStop(.45, '#c4a169'); altin.addColorStop(.7, '#e6d3a6'); altin.addColorStop(1, '#94743f');
  g.shadowColor = 'rgba(0,10,16,.85)'; g.shadowBlur = 26;
  const daire = (r, en) => { g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.lineWidth = en; g.strokeStyle = altin; g.stroke(); };
  daire(462, 16); daire(418, 6); daire(196, 8);
  g.lineWidth = 7; g.strokeStyle = altin;
  for (let i = 0; i < 72; i++) {
    g.save(); g.rotate(i / 72 * 6.2832); g.beginPath(); g.moveTo(0, -418); g.lineTo(0, i % 9 ? -438 : -460); g.stroke(); g.restore();
  }
  const uc = (aci, boy, en) => {
    g.save(); g.rotate(aci);
    g.beginPath(); g.moveTo(0, -boy); g.lineTo(-en, -en * 1.25); g.lineTo(0, 0); g.closePath(); g.fillStyle = altin; g.fill();
    g.beginPath(); g.moveTo(0, -boy); g.lineTo(en, -en * 1.25); g.lineTo(0, 0); g.closePath(); g.fillStyle = '#6d4a17'; g.fill();
    g.restore();
  };
  for (let i = 0; i < 4; i++) uc(i * 1.5708 + .7854, 262, 44);
  for (let i = 0; i < 4; i++) uc(i * 1.5708, 392, 62);
  g.beginPath(); g.arc(0, 0, 40, 0, 6.2832); g.fillStyle = '#0b1c26'; g.fill(); daire(40, 12);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
  return t;
}

function varisKur(S) {
  const grup = new THREE.Group(); grup.visible = false; S.add(grup);
  const pusula = new THREE.Mesh(new THREE.PlaneGeometry(17, 17), new THREE.MeshBasicMaterial({ map: pusulaDoku(), transparent: true, depthWrite: false }));
  pusula.rotation.x = -Math.PI / 2; pusula.renderOrder = 4; grup.add(pusula);
  const u = { uT: { value: 0 }, uYas: { value: 0 }, uRenk: { value: new THREE.Color(0xe6d3a6) }, uGuc: { value: .55 } };
  const UV = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const dalgalar = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: UV,
    fragmentShader: `varying vec2 vUv; uniform float uT, uYas, uGuc; uniform vec3 uRenk;
      void main(){ float r = length(vUv-.5)*2.; float a = 0.;
        for(int i=0;i<3;i++){ float c = fract(uT*.45 + float(i)/3.); float d = (r - (.16 + c*.8))*34.; a += exp(-d*d)*(1.-c)*(1.-c); }
        float vur = (r - min(1., uYas*1.9))*14.; a += exp(-vur*vur)*max(0., 1.-uYas*1.6)*1.6;
        a += exp(-r*r*26.)*.35;
        gl_FragColor = vec4(uRenk, a*.55*uGuc*smoothstep(1., .86, r)); }`
  }));
  dalgalar.rotation.x = -Math.PI / 2; dalgalar.position.y = -.12; dalgalar.renderOrder = 3; grup.add(dalgalar);
  return { grup, pusula, u };
}

export function rotaCizgisiKur(S) {
  const geo = seritGeo();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uBas: { value: 0 }, uSon: { value: 0 }, uGen: { value: 3.5 }, uYuk: { value: .7 }, uAralik: { value: 30 }, uBoy: { value: 5.4 } },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  const serit = new THREE.Mesh(geo, mat);
  serit.frustumCulled = false; serit.renderOrder = 3; serit.visible = false; S.add(serit);
  const varis = varisKur(S);
  let rota = null, D = null, sira = 0;

  return {
    // hedef: tıklanan nokta · gemi: oyuncu (gemi.rota = izlediği tam yol) · tikYas: son tıklamadan beri geçen süre
    guncelle(hedef, gemi, t, tikYas) {
      if (!hedef) { serit.visible = varis.grup.visible = false; rota = D = null; return; }
      if (gemi && gemi.rota !== rota) {
        rota = gemi.rota; sira = 0;
        D = rota ? siklastir(rota) : null;
        if (D) seritYaz(geo, D);
      }
      // Yeni tıklamada yol henüz hesaplanmadıysa eski rotayı gösterme
      const guncel = gemi && D && gemi.yolH && Math.hypot(gemi.yolH.x - hedef.x, gemi.yolH.z - hedef.z) < 40;
      serit.visible = !!guncel;
      let vx = hedef.x, vz = hedef.z;
      if (guncel) {
        let en = 1e9, i0 = sira;
        for (let i = sira, n = Math.min(D.length, sira + 40); i < n; i++) { const d = Math.hypot(D[i].x - gemi.x, D[i].z - gemi.z); if (d < en) { en = d; i0 = i; } }
        sira = i0;
        const uc = D[D.length - 1], u = mat.uniforms;
        u.uT.value = t; u.uBas.value = D[sira].s; u.uSon.value = uc.s;
        vx = uc.x; vz = uc.z; // geminin gerçekte varacağı su noktası
      }
      const k = 1 - Math.pow(1 - Math.min(1, tikYas / .5), 3);
      varis.grup.visible = true;
      varis.grup.position.set(vx, dalga(vx, vz, t) + .6, vz);
      varis.pusula.scale.setScalar(1.45 - .45 * k);
      varis.pusula.material.opacity = .88 * k;
      varis.pusula.rotation.z = t * .12 + (1 - k) * 1.4;
      varis.u.uT.value = t; varis.u.uYas.value = tikYas;
    }
  };
}
