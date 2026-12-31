// Zıpkın, halat, zıpkının suda açtığı yarık ve seçilen balığın halkası (şimdilik yalnız av önizlemesinde).
// Halat atışta kıvrılarak açılır, gevşekken sarkar, gerilince düzleşip titrer, kopunca geri savrulur.
// Yük: halat ve gölgesi, zıpkınlar, yarık (yalnız 2 sn) ve halka (yalnız yanaşırken) birer çizim. Karede yeni nesne üretilmez. Su sıçraması ve duman burada değil: oyunun kayıtlı suyu ve duman havuzu kullanılır.
import * as THREE from 'three';
import { GUNES, KAMERA_YON } from './sahne.js';
import { gurultuDokusuAl } from './grafikProfil.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const N = 30, kis = (x, a, b) => x < a ? a : x > b ? b : x;

function zipkinGeo() { // 6 m: ahşap sap, bilezikler, demir gövde, geniş ağızlı kancalı uç. +z ileri. aM: seviyenin rengini alan maden
  const parca = (g, c, m, maden = 0) => { const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(m); const n = q.attributes.position.count, r = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(r, i * 3); q.setAttribute('color', new THREE.BufferAttribute(r, 3)); q.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(n).fill(maden), 1)); q.deleteAttribute('uv'); return q; };
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)), X = Math.PI / 2;
  const agiz = new THREE.Shape(); agiz.moveTo(0, 1.55); agiz.quadraticCurveTo(.34, .75, .62, -.42); agiz.quadraticCurveTo(.40, -.12, .13, .02); agiz.lineTo(-.13, .02); agiz.quadraticCurveTo(-.40, -.12, -.62, -.42); agiz.quadraticCurveTo(-.34, .75, 0, 1.55); // kancaları geriye bakan yaprak uç
  const uc = new THREE.ExtrudeGeometry(agiz, { depth: .10, bevelEnabled: true, bevelThickness: .07, bevelSize: .05, bevelSegments: 1, curveSegments: 4 }); uc.translate(0, 0, -.05);
  const g = mergeGeometries([
    parca(new THREE.CylinderGeometry(.15, .21, 3.1, 8), 0x6f4a2a, M(0, 0, -1.75, X)), parca(new THREE.CylinderGeometry(.235, .235, .22, 8), 0xffffff, M(0, 0, -.25, X), .8), parca(new THREE.CylinderGeometry(.225, .225, .16, 8), 0xffffff, M(0, 0, -1.6, X), .8), parca(new THREE.CylinderGeometry(.24, .20, .30, 8), 0xffffff, M(0, 0, -3.2, X), .8),
    parca(new THREE.TorusGeometry(.24, .07, 5, 9), 0x2b2e31, M(0, 0, -3.45, 0, X)), parca(new THREE.CylinderGeometry(.085, .13, 1.9, 7), 0x8d969b, M(0, 0, .65, X), .25), parca(uc, 0xffffff, M(0, 0, 1.45, X), 1)
  ]); g.computeVertexNormals(); return g;
}

export function halatKur(S, su, { adet = 8 } = {}) {
  // ---- Halat: 30 düğümlü ip; her karede birkaç mikrosaniye ----
  const P = new Float32Array(N * 3), O = new Float32Array(N * 3), V = new Float32Array(N * 4 * 3), K = new Float32Array(N * 4 * 3); // köşe: ip (iki kenar) + gölgesi (iki kenar)
  const ix = []; for (let q = 0; q < 2; q++) for (let i = 0; i < N - 1; i++) { const a = q * N * 2 + i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const geo = new THREE.BufferGeometry(), pA = new THREE.BufferAttribute(V, 3).setUsage(THREE.DynamicDrawUsage), kA = new THREE.BufferAttribute(K, 3).setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position', pA); geo.setAttribute('aK', kA); geo.setIndex(ix.slice(N * 6 - 6).concat(ix.slice(0, N * 6 - 6))); // önce gölge, sonra ip
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uG: { value: 0 }, uA: { value: 1 } },
    vertexShader: 'attribute vec3 aK;varying vec3 vK;void main(){vK=aK;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vK;uniform float uG,uA;
    void main(){ float x=vK.y*2.-1.;
      if(vK.z>.5){gl_FragColor=vec4(.01,.04,.06,(1.-x*x)*.30*uA);return;}
      float b=fract(vK.x*1.05+x*.34),t=smoothstep(.0,.30,b)*smoothstep(1.,.62,b),n=sqrt(max(0.,1.-x*x)); // üç kollu büküm, üstten ışık
      vec3 c=mix(vec3(.40,.31,.20),vec3(.74,.63,.45),t)*(.38+.72*smoothstep(-.9,.55,x*.7+n*.6));c+=vec3(1.,.93,.78)*pow(n,6.)*t*.16;c=mix(c,vec3(1.,.44,.20)*(.6+.5*n),smoothstep(.74,1.,uG)*.8);
      gl_FragColor=vec4(c,smoothstep(1.,.72,abs(x))*uA);
      #include <colorspace_fragment>
    }` });
  const ip = new THREE.Mesh(geo, mat); ip.name = 'halat'; ip.frustumCulled = false; ip.renderOrder = 4; ip.visible = false; S.add(ip);
  let acik = false, serbest = 0, T = 0, birik = 0, gerY = 0, kivrim = 0, atT = 0, duzY = 0;
  const kopar = () => { if (acik) serbest = 1.1; };
  function basla(a) { acik = true; serbest = 0; kivrim = 1; atT = T; gerY = duzY = 0; ip.visible = true; mat.uniforms.uA.value = 1; for (let i = 0; i < N; i++) { P[i * 3] = O[i * 3] = a.x; P[i * 3 + 1] = O[i * 3 + 1] = a.y; P[i * 3 + 2] = O[i * 3 + 2] = a.z; } }
  function gizle() { acik = false; ip.visible = false; }
  /** a: gemideki uç, b: zıpkındaki uç (koptuysa yok sayılır), boy: salınmış halat (m), ger: kopma tehlikesi 0-1 (renk, titreme), duz: 0 sarkık, 1 dümdüz, ucuyor: zıpkın havada (halat kıvrılarak açılır) */
  function guncelle(dt, t, a, b, boy, ger, duz = ger, ucuyor = false) {
    T = t; if (!acik) return; kivrim += ((ucuyor ? 1 : 0) - kivrim) * Math.min(1, dt * (ucuyor ? 20 : 6)); duzY += (duz - duzY) * Math.min(1, dt * 9); if (serbest > 0) { serbest -= dt; if (serbest <= 0) { gizle(); return; } mat.uniforms.uA.value = Math.min(1, serbest * 2.2); boy *= .35 + .65 * serbest / 1.1; }
    const bos = serbest > 0, seg = boy / (N - 1); birik = Math.min(birik + dt, 1 / 20);
    while (birik >= 1 / 120) { birik -= 1 / 120;
      for (let i = 0; i < N * 3; i += 3) { const y = P[i + 1], w = su(P[i], P[i + 2], t) + .12, s = y <= w + .05 ? .90 : .985; for (let j = 0; j < 3; j++) { const v = (P[i + j] - O[i + j]) * s; O[i + j] = P[i + j]; P[i + j] += v; } P[i + 1] -= 14 / 14400; if (P[i + 1] < w) P[i + 1] = w; }
      for (let k = 0; k < 9; k++) {
        P[0] = a.x; P[1] = a.y; P[2] = a.z; if (!bos) { P[N * 3 - 3] = b.x; P[N * 3 - 2] = b.y; P[N * 3 - 1] = b.z; }
        for (let i = 0; i < N * 3 - 3; i += 3) { const x = P[i + 3] - P[i], y = P[i + 4] - P[i + 1], z = P[i + 5] - P[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-4, f = Math.max(0, d - seg) / d, w0 = i ? .5 : 0, w1 = !bos && i === N * 3 - 6 ? 0 : i ? .5 : 1; if (!f) continue; P[i] += x * f * w0; P[i + 1] += y * f * w0; P[i + 2] += z * f * w0; P[i + 3] -= x * f * w1; P[i + 4] -= y * f * w1; P[i + 5] -= z * f * w1; }
      } }
    gerY += (ger - gerY) * Math.min(1, dt * 10); mat.uniforms.uG.value = gerY; yaz(t, gerY, a, bos ? null : b);
  }
  function yaz(t, ger, a, b) {
    const e = .24, tit = Math.max(0, ger - .72) * 1.1 + Math.max(0, duzY - .8) * .22, gx = GUNES.x / GUNES.y, gz = GUNES.z / GUNES.y, duz = b ? kis((duzY - .2) / .35, 0, 1) : 0; let yol = 0;
    for (let i = 0; i < N; i++) {
      const k = i * 3, u = i / (N - 1), k0 = Math.max(0, i - 1) * 3, k1 = Math.min(N - 1, i + 1) * 3; let x = P[k], y = P[k + 1], z = P[k + 2];
      if (duz) { x += (a.x + (b.x - a.x) * u - x) * duz; z += (a.z + (b.z - a.z) * u - z) * duz; y += (a.y + (b.y - a.y) * u - (1 - duzY * .85) * 3 * 4 * u * (1 - u) - y) * duz; y = Math.max(y, su(x, z, t) + .12); } // gergin ip düz çizgidir
      const tx = P[k1] - P[k0], ty = P[k1 + 1] - P[k0 + 1], tz = P[k1 + 2] - P[k0 + 2]; let sx = ty * KAMERA_YON.z - tz * KAMERA_YON.y, sy = tz * KAMERA_YON.x - tx * KAMERA_YON.z, sz = tx * KAMERA_YON.y - ty * KAMERA_YON.x; const m = 1 / (Math.sqrt(sx * sx + sy * sy + sz * sz) || 1); sx *= m; sy *= m; sz *= m;
      if (kivrim > .02 && b) { const q = kivrim * Math.pow(Math.max(0, Math.sin(u * 3.1416)), .7) * (1.25 - u * .8), f = u * 30 - (t - atT) * 34, c = Math.cos(f) * q, h = Math.abs(Math.sin(f)) * q * .9; x += sx * c; y += sy * c + h; z += sz * c; } // atışta gemiden boşalan kangallar
      if (tit) { const q = Math.sin(t * 95 + u * 25) * tit * Math.sin(u * 3.1416); x += sx * q; y += sy * q; z += sz * q; }
      if (i) yol += Math.hypot(P[k] - P[k - 3], P[k + 1] - P[k - 2], P[k + 2] - P[k - 1]);
      const w = su(x, z, t) + .10, h = Math.max(0, y - w), vx = x - gx * h, vz = z - gz * h;
      for (let q = 0; q < 2; q++) { const s = q ? e : -e, o = (i * 2 + q) * 3, r = (N * 2 + i * 2 + q) * 3; V[o] = x + sx * s; V[o + 1] = y + sy * s; V[o + 2] = z + sz * s; K[o] = yol; K[o + 1] = q; K[o + 2] = 0; const gs = s * 1.7; V[r] = vx + sx * gs; V[r + 1] = w; V[r + 2] = vz + sz * gs; K[r] = yol; K[r + 1] = q; K[r + 2] = 1; }
    }
    pA.needsUpdate = kA.needsUpdate = true;
  }

  // ---- Zıpkınlar: uçan, saplı ve kaçan balığın sırtında kalanlar. Madeni takılı seviyenin rengindedir ----
  const zMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .35 }); zMat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aM;attribute vec3 iR;varying float vM;varying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vR=iR;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vM;varying vec3 vR;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vR,vM);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vR*vM*.22;');
  };
  const zg = zipkinGeo(), zR = new THREE.InstancedBufferAttribute(new Float32Array(adet * 3).fill(1), 3).setUsage(THREE.DynamicDrawUsage); zg.setAttribute('iR', zR);
  const zm = new THREE.InstancedMesh(zg, zMat, adet); zm.name = 'zıpkın'; zm.count = 0; zm.castShadow = true; zm.customDepthMaterial = new THREE.MeshDepthMaterial(); /* ortak gölge malzemesini paylaşırsa gemininki ara sıra yeniden derlenir ve oyun takılır */ zm.frustumCulled = false; zm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.add(zm);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), qR = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  const zipkinSil = () => { zm.count = 0; }, zipkinYaz = (x, y, z, dx, dy, dz, renk, boy = 1.1, don = 0) => { const i = zm.count; if (i >= adet) return; q4.setFromUnitVectors(Z, v2.set(dx, dy, dz).normalize()); if (don) q4.multiply(qR.setFromAxisAngle(Z, don)); zm.setMatrixAt(zm.count++, m4.compose(v1.set(x, y, z), q4, v3.setScalar(boy))); zR.setXYZ(i, renk.r, renk.g, renk.b); zm.instanceMatrix.needsUpdate = zR.needsUpdate = true; };

  // ---- Zıpkının suda açtığı yarık: alçaktan geçen demir suyu ikiye böler, iki yana köpük duvarı açılıp dağılır. Tek şerit, 2 sn yaşar ----
  const YB = 7, ym = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uN: { value: gurultuDokusuAl() }, uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uG: { value: 0 } },
    vertexShader: `uniform vec4 uA,uB;varying vec2 vP;varying vec3 vS;void main(){float L=uB.x,s=(uv.x)*(L+5.),v=(uv.y-.5)*2.;vec2 y=uA.zw,n=vec2(-y.y,y.x);vec2 w=uA.xy+y*s+n*v*${YB}.;vP=w;vS=vec3(s,v*${YB}.,L);gl_Position=projectionMatrix*viewMatrix*vec4(w.x,.34,w.y,1.);}`,
    fragmentShader: `uniform sampler2D uN;uniform vec4 uB;uniform float uG;varying vec2 vP;varying vec3 vS;
    void main(){
      float yas=uB.y-vS.x/uB.z;if(yas<0.)discard;float guc=smoothstep(.06,.34,vS.x/vS.z)*smoothstep(vS.z+1.5,vS.z-3.,vS.x),x=abs(vS.y),yan=sign(vS.y);
      vec4 a=texture2D(uN,vP*.050),b=texture2D(uN,vP*.17+vec2(uB.y*.05,0.)),c=texture2D(uN,vec2(vS.x*.085-x*.10,x*.05+yan*.3));
      float W=.45+4.6*(1.-exp(-yas*1.75))*(.62+.76*a.g),son=smoothstep(1.95,.55,yas+a.r*.45);
      float duvar=exp(-pow((x-W)/(.34+yas*.95),2.)),ic=smoothstep(W,W*.35,x);
      float k=duvar*(.62+.9*(b.g-.42)+.55*(c.r-.4))+ic*(smoothstep(.62,.05,yas)*.95+smoothstep(.40,.74,b.g+a.g*.35-yas*.22)*.55);
      k=smoothstep(.22,.74,k*son*1.12)*guc;
      float cukur=ic*smoothstep(1.1,.05,yas)*guc*.42*(1.-k),isik=.80+.26*(vS.y>0.?uG:-uG)*duvar+.20*(b.r-.45);
      vec3 r=vec3(.88,.955,.965)*isik*k;float al=k*.96+cukur;gl_FragColor=vec4(r+vec3(.02,.07,.09)*cukur,al);
    }` });
  const yar = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), ym); yar.name = 'yarık'; yar.frustumCulled = false; yar.renderOrder = -.895; yar.visible = false; S.add(yar); let yarT = 9;
  function yarik(a, b, hiz) { const x = b.x - a.x, z = b.z - a.z, L = Math.hypot(x, z) || 1, u = ym.uniforms; u.uA.value.set(a.x, a.z, x / L, z / L); u.uB.value.set(L, 0, hiz, 0); u.uG.value = kis((-z / L * GUNES.x + x / L * GUNES.z) * -1.4, -1, 1); yarT = 0; yar.visible = true; }
  const yarikHedef = (a, b) => { const u = ym.uniforms, x = b.x - a.x, z = b.z - a.z, L = Math.hypot(x, z) || 1; u.uA.value.z = x / L; u.uA.value.w = z / L; u.uB.value.x = L; };
  const yarikAdim = dt => { if (!yar.visible) return; yarT += dt; ym.uniforms.uB.value.y = yarT; if (yarT > 2.8) yar.visible = false; };

  // ---- Seçilen balığın halkası: yalnız gemi yanaşırken; zıpkın saplanınca yerini halata bırakır ----
  const nm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { t: { value: 0 }, uA: { value: 0 } }, vertexShader: 'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vU;uniform float t,uA;void main(){float r=length(vU),a=atan(vU.y,vU.x),h=smoothstep(.045,.012,abs(r-.90)),k=smoothstep(.22,.10,abs(fract(a/6.283185*4.+t*.12)-.5));gl_FragColor=vec4(1.,.87,.60,h*(.38+.5*k)*uA);}' });
  const nis = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), nm); nis.name = 'halka'; nis.frustumCulled = false; nis.renderOrder = 3; nis.visible = false; S.add(nis);
  function halka(acikMi, dt, t, x, z, r) { const u = nm.uniforms; u.uA.value += ((acikMi ? 1 : 0) - u.uA.value) * Math.min(1, dt * 9); nis.visible = u.uA.value > .02; u.t.value = t; if (!acikMi) return; nis.position.set(x, .6, z); nis.scale.setScalar(r); }
  /** Yüklemede: iki kare boyunca her parça görüş dışında bir kez çizilir, ilk atışta takılma olmaz. isitma(false) geri kapatır. */
  function isitma(ac) { if (ac) { zipkinSil(); zipkinYaz(1e6, 0, 1e6, 1, 0, 0, new THREE.Color(1, 1, 1)); ym.uniforms.uA.value.set(1e6, 1e6, 1, 0); nis.position.set(1e6, 0, 1e6); } else zipkinSil(); ip.visible = nis.visible = yar.visible = ac; }
  return { basla, kopar, gizle, guncelle, halka, yarik, yarikHedef, yarikAdim, isitma, zipkinSil, zipkinYaz, get acik() { return acik; }, get koptu() { return serbest > 0; }, meshler: [ip, zm, nis, yar] };
}
