import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { yumusakDoku } from './doku.js';
import { guverteY } from './gemi.js';

// Parçacıklar (duman, alev, su), köpük izi, can çubukları ve kalkan balonları.
const SICAK = new Set([0xffb347, 0xff6a2a, 0xffd27a, 0x7fe8ff]);
const tmp = new THREE.Vector3();

export function efektlerKur(S) {
  // Parçacık havuzu: sabit sayıda sprite önceden yaratılır ve yeniden kullanılır (her efekt için yeni nesne/malzeme yok).
  const HAVUZ = 700, pts = []; let pi = 0;
  for (let i = 0; i < HAVUZ; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: yumusakDoku, transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 4; S.add(m); pts.push({ m, l: 0 }); }
  // x,y,z konum · vx,vy,vz hız · c renk · s boy · L ömür · g yerçekimi · gr büyüme · add ışıltılı karışım
  function puf(x, y, z, vx, vy, vz, c, s, L, g, gr, add) {
    const ad = add || SICAK.has(c), P = pts[pi++ % HAVUZ], mt = P.m.material;
    mt.color.set(c); mt.blending = ad ? THREE.AdditiveBlending : THREE.NormalBlending; mt.opacity = .9;
    P.m.position.set(x, y, z); P.m.scale.setScalar(s * 2); P.m.visible = true;
    Object.assign(P, { vx, vy, vz, s: s * 2, l: L, L, g, gr, o: ad ? 1 : .85 });
  }
  const FG = new THREE.PlaneGeometry(1, 1); FG.rotateX(-Math.PI / 2); const kopuk = []; let ki = 0;
  for (let i = 0; i < 320; i++) { const m = new THREE.Mesh(FG, new THREE.MeshBasicMaterial({ map: yumusakDoku, transparent: true, depthWrite: false, opacity: 0 })); m.visible = false; S.add(m); kopuk.push({ m, l: 0, L: 1, vx: 0, vz: 0, s: 1, o: .45, b: 1.6 }); }
  function iz(x, z, vx, vz, s, L, o = .45, b = 1.6) { const f = kopuk[ki++ % kopuk.length]; f.m.position.set(x, 0, z); Object.assign(f, { vx, vz, s, l: L, L, o, b }); f.m.visible = true; }

  const R = Math.random;
  const zamanli = [], yazilar = [];
  // Havada yükselip sönen yazı (ör. KRİTİK ATIŞ).
  function yazi(metin, x, y, z, renk, boy = 1) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.font = '900 64px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = 'rgba(30,10,0,.85)'; g.strokeText(metin, 256, 64); g.fillStyle = renk; g.fillText(metin, 256, 64);
    const t = new THREE.CanvasTexture(c), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    m.scale.set(26 * boy, 6.5 * boy, 1); m.position.set(x, y, z); m.renderOrder = 12; S.add(m); yazilar.push({ m, l: 1.8, L: 1.8 });
  }
  const e = {
    yazi,
    puf, iz,
    namlu(o, dx, dz) {
      for (let i = 0; i < 6; i++) puf(o.x + dx * 1.5, o.y, o.z + dz * 1.5, dx * (2 + R() * 3) + (R() - .5) * 2, .8 + R(), dz * (2 + R() * 3) + (R() - .5) * 2, 0xd6d3cc, .7 + R() * .5, 1.4, 0, 1.8);
      for (let i = 0; i < 3; i++) puf(o.x + dx * 2, o.y, o.z + dz * 2, dx * 6, .5, dz * 6, i ? 0xffb347 : 0xffd27a, .7, .16, 0, 1);
    },
    patlama(p, t) {
      const y = dalga(p.x, p.z, t) + 2.5;
      for (let i = 0; i < 10; i++) puf(p.x, y, p.z, (R() - .5) * 6, 2 + R() * 3, (R() - .5) * 6, [0xffd27a, 0xffb347, 0xff6a2a][i % 3], 1 + R() * .8, .4, 0, 2);
      for (let i = 0; i < 10; i++) puf(p.x, y, p.z, (R() - .5) * 8, 5 + R() * 6, (R() - .5) * 8, 0x5a3418, .25 + R() * .2, 1, 1, 0);
      for (let i = 0; i < 6; i++) puf(p.x, y + 1, p.z, (R() - .5) * 2, 2 + R() * 2, (R() - .5) * 2, 0x6f6c68, 1.2 + R(), 2, 0, 2.2);
    },
    // Kritik atış: beyaz-mavi şok dalgası, büyük ateş topu, havaya fırlayan kıvılcımlar.
    kritik(p, t) {
      const y = dalga(p.x, p.z, t) + 2.5;
      for (let i = 0; i < 3; i++) puf(p.x, y + 1, p.z, 0, .5, 0, i ? 0xbfe8ff : 0xffffff, 3 + i * 1.5, .35 + i * .12, 0, 4, true);
      for (let i = 0; i < 18; i++) { const a = R() * 6.283, sp = 6 + R() * 8; puf(p.x, y, p.z, Math.cos(a) * sp, 3 + R() * 6, Math.sin(a) * sp, i % 2 ? 0xffd27a : 0xfff0a0, .45 + R() * .3, .7, .6, -.3, true); }
      for (let i = 0; i < 12; i++) puf(p.x + (R() - .5) * 4, y, p.z + (R() - .5) * 4, (R() - .5) * 4, 3 + R() * 4, (R() - .5) * 4, [0xffd27a, 0xff6a2a, 0xffb347][i % 3], 1.6 + R(), .55, 0, 2.2);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; iz(p.x + Math.cos(a) * 2, p.z + Math.sin(a) * 2, Math.cos(a) * 9, Math.sin(a) * 9, 2.2, 1.2, .6, 2); }
    },
    // Gemi batarken: gövde boyunca art arda patlamalar ve büyük duman.
    gemiPatlamasi(mesh, t) {
      [[0, -3], [.35, 4], [.7, -6], [1.05, 1], [1.5, 6]].forEach(([gec, x]) => zamanli.push({ k: gec, f: tt => {
        const w = mesh.localToWorld(tmp.set(x, guverteY(x) + .5, (R() - .5) * 2));
        for (let i = 0; i < 12; i++) puf(w.x, w.y, w.z, (R() - .5) * 7, 2 + R() * 4, (R() - .5) * 7, [0xffd27a, 0xffb347, 0xff6a2a][i % 3], 1.3 + R(), .5, 0, 2.2);
        for (let i = 0; i < 8; i++) puf(w.x, w.y, w.z, (R() - .5) * 10, 6 + R() * 7, (R() - .5) * 10, 0x4a2a14, .3 + R() * .25, 1.3, 1, 0);
        for (let i = 0; i < 5; i++) puf(w.x, w.y + 1.5, w.z, (R() - .5) * 2, 2.5 + R() * 2, (R() - .5) * 2, 0x2e2c2a, 1.8 + R(), 3, 0, 2.4);
      } }));
    },
    kalkanKivilcim(p, t) { const y = dalga(p.x, p.z, t) + 3; for (let i = 0; i < 10; i++) { const a = R() * 6.283; puf(p.x, y, p.z, Math.cos(a) * 5, 2 + R() * 3, Math.sin(a) * 5, 0x7fe8ff, .5 + R() * .4, .45, 0, 1); } },
    sicrama(p) {
      for (let i = 0; i < 7; i++) puf(p.x + (R() - .5) * .6, p.y + .3, p.z + (R() - .5) * .6, (R() - .5) * .6, 9 + R() * 7, (R() - .5) * .6, 0xffffff, .55 + R() * .3, 1.1, .75, 1.3);
      for (let i = 0; i < 10; i++) { const a = R() * 6.283, sp = 1.5 + R() * 3; puf(p.x, p.y + .3, p.z, Math.cos(a) * sp, 4 + R() * 5, Math.sin(a) * sp, 0xeefcff, .3 + R() * .2, 1, 1, .2); }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; iz(p.x + Math.cos(a) * .8, p.z + Math.sin(a) * .8, Math.cos(a) * 4.5, Math.sin(a) * 4.5, 1.8, 1.8); }
    },
    // Hasarlı gemide güverte alevi ve duman (can < 60).
    yangin(mesh, hp, dt) {
      if (hp >= 60) return; const k = hp <= 0 ? 3 : hp < 30 ? 2 : 1; // hp<=0: batarken yoğun yangın
      if (R() < dt * 16 * k) { const rx = (R() - .5) * 10, rz = (R() - .5) * 2.5, w = mesh.localToWorld(tmp.set(rx, guverteY(rx) + .5, rz)); puf(w.x, w.y, w.z, (R() - .5) * .6, 2.5 + R() * 2.5, (R() - .5) * .6, R() < .5 ? 0xffd27a : 0xff6a2a, .55 + R() * .5, .6, 0, -.6); }
      if (R() < dt * 5 * k) { const rx = (R() - .5) * 10, w = mesh.localToWorld(tmp.set(rx, guverteY(rx) + 1.5, 0)); puf(w.x, w.y, w.z, (R() - .5), 3 + R() * 2, (R() - .5), k > 1 ? 0x2e2c2a : 0x6f6c68, 1 + R() * .6, 2.4, 0, 2.2); }
    },
    guncelle(dt, t) {
      for (let i = zamanli.length - 1; i >= 0; i--) { const z = zamanli[i]; z.k -= dt; if (z.k <= 0) { z.f(t); zamanli.splice(i, 1); } }
      for (let i = yazilar.length - 1; i >= 0; i--) {
        const Y = yazilar[i]; Y.l -= dt; if (Y.l <= 0) { S.remove(Y.m); Y.m.material.map.dispose(); Y.m.material.dispose(); yazilar.splice(i, 1); continue; }
        const k = Y.l / Y.L; Y.m.position.y += dt * 6; Y.m.material.opacity = Math.min(1, k * 2.5); const b = 1 + (1 - k) * .25; Y.m.scale.set(26 * b, 6.5 * b, 1);
      }
      for (let i = 0; i < HAVUZ; i++) {
        const P = pts[i]; if (P.l <= 0) continue; P.l -= dt;
        if (P.l <= 0) { P.m.visible = false; continue; }
        const k = P.l / P.L; P.vy -= P.g * 14 * dt; P.m.position.x += P.vx * dt; P.m.position.y += P.vy * dt; P.m.position.z += P.vz * dt; P.vx *= .97; P.vz *= .97;
        P.m.scale.setScalar(Math.max(.01, P.s * (1 + (1 - k) * P.gr))); P.m.material.opacity = P.o * k;
      }
      kopuk.forEach(f => {
        if (!f.m.visible) return; f.l -= dt; if (f.l <= 0) { f.m.visible = false; return; }
        const k = f.l / f.L; f.m.position.x += f.vx * dt; f.m.position.z += f.vz * dt; f.m.position.y = dalga(f.m.position.x, f.m.position.z, t) + .28;
        f.m.scale.setScalar(f.s * (1 + (1 - k) * f.b)); f.m.material.opacity = f.o * k;
      });
    }
  };
  return e;
}

// Geminin üstünde duran can çubuğu.
export function canCubugu(S, iyiRenk) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 16;
  const t = new THREE.CanvasTexture(c), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, fog: false })); s.scale.set(12, 1.5, 1); s.renderOrder = 10; S.add(s);
  let son = -1;
  const ciz = v => { if (v === son) return; son = v; const g = c.getContext('2d'); g.clearRect(0, 0, 128, 16); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, 128, 16); g.fillStyle = v > .5 ? iyiRenk : v > .25 ? '#f0b43c' : '#e2483d'; g.fillRect(2, 2, 124 * v, 12); t.needsUpdate = true; };
  ciz(1); return { s, ciz };
}

// Gemiyi saran saydam kalkan balonu (kenarları parlayan).
export function kalkanBalonu(S, renk) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(renk) }, t: { value: 0 }, a: { value: 0 } },
    vertexShader: `varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 c;uniform float t;uniform float a;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.2);float b=.5+.5*sin(t*4.+vN.y*9.+vN.x*5.);gl_FragColor=vec4(c*(.5+f*1.6),clamp((.06+f*.7)*a*(.8+.2*b),0.,1.));}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  }));
  m.scale.set(12.5, 8, 6.8); m.visible = false; m.renderOrder = 6; S.add(m);
  return {
    m,
    vur() { m.material.uniforms.a.value = 2.2; },
    guncelle(s, h0, t, dt) {
      const u = m.material.uniforms; u.a.value += ((s.sh > 0 ? 1 : 0) - u.a.value) * Math.min(1, dt * 4); u.t.value = t;
      m.visible = u.a.value > .02; m.position.set(s.x, h0 + 3, s.z); m.rotation.y = s.h;
    }
  };
}
