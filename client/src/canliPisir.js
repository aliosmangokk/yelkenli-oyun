// YALNIZ GELİŞTİRME: canliKaynak.js benzetimini çalıştırır, hareketi + suyu + damlayı kaydeder ve yerel alıcıya (alici.py) yollar.
// Elle açılmaz; tools/deniz-canlisi/uret.mjs çalıştırır.
import * as THREE from 'three';
globalThis.__orkaKayit = true; globalThis.__canliAyar = JSON.parse(new URLSearchParams(location.search).get('ayar') || '{}');
const { orkaKur, kopukDokusu } = await import('./canliKaynak.js');
let toh = 20261231; Math.random = () => (toh = (toh * 16807) % 2147483647) / 2147483647; // her pişirmede aynı sonuç
const ALICI = 'http://127.0.0.1:' + (new URLSearchParams(location.search).get('alici') || 8791) + '/', yaz = m => { document.getElementById('d').textContent += '\n' + m; console.log(m); fetch(ALICI + 'log', { method: 'POST', body: m }).catch(() => {}); };
addEventListener('error', e => yaz('HATA ' + e.message)); addEventListener('unhandledrejection', e => yaz('HATA ' + (e.reason?.stack || e.reason)));
const R = new THREE.WebGLRenderer(); R.setSize(8, 8); R.getContext().getExtension('EXT_color_buffer_float');
const BOY = 38, N = 16, DUG = 32, HZ = 30, DT = 1 / 120, NX = 128, NZ = 48, TEX = .8, SFPS = 10, KAR = [16, 6], IZ_X = 144, IZ_Z = 64, IZ_T = .5, IZ_X0 = -64, IZ_D = 16;
const kis = (x, a, b) => Math.min(b, Math.max(a, x)), yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Su penceresinden istenen dikdörtgeni okur: köpük, hava, eğim x, eğim z
const okuM = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: { uSu: { value: null }, uM: { value: 0 }, uB: { value: new THREE.Vector4() }, uAd: { value: 1 } }, vertexShader: 'out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D uSu;uniform float uM,uAd;uniform vec4 uB;const float T=1./512.;
vec4 al(vec2 u){vec4 s=texture(uSu,u);return vec4(s.b,s.a,texture(uSu,u+vec2(T,0.)).r-texture(uSu,u-vec2(T,0.)).r,texture(uSu,u+vec2(0.,T)).r-texture(uSu,u-vec2(0.,T)).r);}
void main(){vec2 p=uB.xy+v*uB.zw,u=(p-vec2(uM,0.))/288.+.5;float e=uAd*.25/288.;vec4 s=(al(u+vec2(e,e))+al(u+vec2(-e,e))+al(u+vec2(e,-e))+al(u-vec2(e,e)))*.25;s.zw/=2.*288.*T;o=s;}` });
const okuS = new THREE.Scene(); okuS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), okuM)); okuS.children[0].frustumCulled = false; const okuC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), hed = {};
function suOku(o, x0, z0, lx, lz, nx, nz) {
  const h = hed[nx] ||= new THREE.WebGLRenderTarget(nx, nz, { type: THREE.FloatType, depthBuffer: false }), f = new Float32Array(nx * nz * 4), U = okuM.uniforms;
  U.uSu.value = o.su(); U.uM.value = o.suMerkez; U.uB.value.set(x0, z0, lx, lz); U.uAd.value = lx / nx; R.setRenderTarget(h); R.render(okuS, okuC); R.readRenderTargetPixels(h, 0, 0, nx, nz, f); R.setRenderTarget(null); return f;
}
const egK = g => 128 + Math.round(127 * Math.sign(g) * Math.sqrt(Math.min(1, Math.abs(g) / 3))), birim = x => Math.round(255 * kis(x, 0, 1));

async function kosu(yap, { suMerkez = 0, sus = null, sure = 60, oku = null, bitir = null } = {}) {
  const o = await orkaKur(new THREE.Scene(), { boy: BOY, sarsit: (g, s, t) => { vur ??= t; } }); o.acik = true; o.suMerkez = suMerkez; let T = 0; const s = o.s, kare = [], damla = []; let durgun = 0, vur = null;
  // düzenli yüzüşe oturana kadar yüzer, kuyruk vuruşunun başında (faz = 0) kayda girer
  const isin = 16; o.sus = sus ? 40 : 0; o.yerlestir(-o.V0 * isin, 0, 0); s.v = s.hedefV = o.V0; let on = 0;
  for (;;) { o.guncelle(R, DT, T += DT); const f = s.faz % (4 * Math.PI); if (T > isin - 2 && f < on) break; on = f; }
  const x0 = s.x, T0 = T; vur = null; o.suMerkez = suMerkez + x0; damla.length = 0; o.kayit = (x, y, z, t, ...a) => damla.push([x - x0, y, z, t - T0, ...a]);
  const al = () => { let ust = -99; for (let n = 0; n < N; n++) ust = Math.max(ust, o.P[n].y); kare.push({ x: s.x - x0, y: s.y, v: s.v, eg: s.eg, roll: s.roll, faz: s.faz, hal: s.hal, ust, isl: islak(o), yuz: o.yuz.toArray(), n: Array.from(o.P, (p, i) => [p.x - x0, p.y, p.z]) }); };
  al(); if (yap) o.yap(...yap); let son = null;
  for (let i = 1; i * DT <= sure; i++) {
    const t = i * DT; if (sus) o.sus = 40 * (1 - sus(t)); o.guncelle(R, DT, T += DT); al(); oku?.(o, t, i, x0);
    if (!o.mesgul()) s.hedefV = o.V0; const k = kare[i];
    const dingin = yap && t > 2 && !o.mesgul() && Math.abs(s.v - o.V0) < .3 && Math.abs(Math.sin(s.roll)) < .03 && Math.abs(s.eg) < .02; durgun = dingin ? durgun + 1 : 0;
    if (son === null && durgun * DT > BOY / o.V0) { son = i; if (bitir) break; } // baş oturduktan sonra kuyruk da yola girene kadar
    if (!yap && i * DT > 6 && !oku) break; if (i % 600 === 0) await new Promise(r => setTimeout(r));
  }
  for (let i = 1; i < kare.length; i++) { let d = kare[i].roll - kare[i - 1].roll; while (d > Math.PI) { kare[i].roll -= 2 * Math.PI; d -= 2 * Math.PI; } while (d < -Math.PI) { kare[i].roll += 2 * Math.PI; d += 2 * Math.PI; } }
  return { kare, damla, son, o, vur: vur === null ? null : vur - T0 };
}
// Sudan çıkmış düğümlerin ortalama ıslaklığı
function islak(o) { let a = 0, b = 0; for (let n = 0; n < N; n++) if (o.P[n].y > -1) { a += o.isl[n]; b++; } return b ? a / b : 1; }
// 16 düğümü 32'ye çıkarır; her satır: düz gövdeye göre ileri kayma, yükseklik, eğim, yana kayma
const _p = [0, 0, 0, 0];
function satir(k, cikti, ofs) {
  const cr = (a, b, c, d, t) => { const m0 = (c - a) * .5, m1 = (d - b) * .5, e = c - b; return b + t * (m0 + t * (3 * e - 2 * m0 - m1 + t * (m0 + m1 - 2 * e))); }, tr = (a, b, c, d, t) => { const m0 = (c - a) * .5, m1 = (d - b) * .5, e = c - b; return m0 + t * (2 * (3 * e - 2 * m0 - m1) + t * 3 * (m0 + m1 - 2 * e)); };
  for (let i = 0; i < DUG; i++) {
    const f = i / (DUG - 1) * (N - 1), j = Math.min(N - 2, Math.floor(f)), t = f - j, b = k.n[j], c = k.n[j + 1], a = j ? k.n[j - 1] : b.map((q, m) => 2 * q - c[m]), d = j < N - 2 ? k.n[j + 2] : c.map((q, m) => 2 * q - b[m]);
    cikti[ofs + i * 4] = THREE.DataUtils.toHalfFloat(cr(a[0], b[0], c[0], d[0], t) - (k.x - i / (DUG - 1) * BOY)); cikti[ofs + i * 4 + 1] = THREE.DataUtils.toHalfFloat(cr(a[1], b[1], c[1], d[1], t));
    cikti[ofs + i * 4 + 2] = THREE.DataUtils.toHalfFloat(Math.atan2(-tr(a[1], b[1], c[1], d[1], t), -tr(a[0], b[0], c[0], d[0], t))); cikti[ofs + i * 4 + 3] = THREE.DataUtils.toHalfFloat(cr(a[2], b[2], c[2], d[2], t));
  }
}
const ara = (A, t) => { const f = Math.min(A.length - 1.001, t / DT), i = Math.floor(f), u = f - i, a = A[i], b = A[i + 1], l = (p, q) => p + (q - p) * u; return { x: l(a.x, b.x), y: l(a.y, b.y), v: l(a.v, b.v), roll: l(a.roll, b.roll), ust: l(a.ust, b.ust), isl: l(a.isl, b.isl), yuz: a.yuz.map((q, i) => l(q, b.yuz[i])), n: a.n.map((q, i) => q.map((w, m) => l(w, b.n[i][m]))) }; };
const satirlar = [], serit = [], klip = {};
function klipEkle(ad, A, sure, kac, w, ek = {}) { // w(t): yüzerken bıraktığı izin ağırlığı
  const ofs = satirlar.length; for (let i = 0; i <= kac; i++) { const k = ara(A, sure * i / kac), h = new Uint16Array(DUG * 4); satir(k, h, 0); satirlar.push(h); serit.push([k.x, k.roll, ...k.yuz, k.ust, w(sure * i / kac), k.isl]); }
  klip[ad] = { ofs, kac, sure, ...ek };
}

// 1) Yüzüş döngüsü + arkasında bıraktığı iz: iki kuyruk vuruşu boyunca 16 dilim, canlıyla giden çerçevede
const izD = []; let V0 = 0;
{ const d = await kosu(null, { sure: 4.4, oku: (o, t, i, x0) => { V0 = o.V0; if (i % 32 === 0 && izD.length < IZ_D) izD.push(suOku(o, o.s.x + IZ_X0, -IZ_Z * IZ_T / 2, IZ_X * IZ_T, IZ_Z * IZ_T, IZ_X, IZ_Z)); }, suMerkez: 10 });
  let i = 1; while (d.kare[i].faz % (4 * Math.PI) > d.kare[i - 1].faz % (4 * Math.PI)) i++; const T2 = i * DT; klipEkle('suz', d.kare, T2, Math.round(T2 * HZ), () => 1, { v: V0, y: d.kare[0].y }); yaz('yüzüş ' + T2.toFixed(3) + ' sn, iz dilimi ' + izD.length); }

// 2) Hareketler
const HAR = [['nefes', ['nefes']], ['yunus', ['yunus', 1]], ['sicra', ['sicra']], ['dalis', ['dalis']]], HACIM = [], DAMLA = {}; let derin = 0;
for (const [ad, yap] of HAR) {
  const m = await kosu(yap, { bitir: true, sure: 40 }), A = m.kare, sure = m.son * DT, Y0 = A[0].y; let c = 1; while (A[c].ust < 0) c++; // ilk çıkış anı
  let g = m.son; while (g > 0 && A[g].n[8][1] < Y0 * .86) g--; const tc = c * DT, tg = g * DT, tm = ad === 'sicra' ? tc - .9 : Math.max(.5, tc - 1.6), x = t => ara(A, t).x, donus = ad !== 'dalis';
  const xa = Math.max(x(tm) - 14, x(tg) + 12 - NX * TEX); let tk = tm; while (x(tk) - 16 < xa + 6 && tk < tc + .2) tk += DT; // yüzüş izi, kayıtlı suyun alanına girince devreder
  const kap = ad === 'sicra' ? [.2, 1.1] : [tk, tk + .7], sus = t => yum(tm, tm + .4, t) * (1 - yum(tg, tg + .8, t));
  klipEkle(ad, A, sure, Math.round(sure * HZ), t => t < tg ? 1 - yum(...kap, t) : donus ? yum(tg, tg + 1, t) : 0, { faz: (A[m.son].faz % (4 * Math.PI)) / (4 * Math.PI), olay: [[ad, 0, 0]], bitis: donus ? 'suz' : 'derin', yson: A[m.son].y, vur: m.vur });
  // su: aynı hareket yeniden koşulur, yalnız olayın kendi suyu kaydedilir
  const dil = []; Math.random(); const o2 = await kosu(yap, { suMerkez: xa + NX * TEX / 2, sus, sure: Math.min(tm + 12.7, tg + 8), oku: (o, t, i, x0) => { const k = (t - tm) * SFPS; if (k > -1e-6 && Math.abs(k - Math.round(k)) < .5 * DT * SFPS - 1e-9 + 1e-6 && dil.length <= Math.round(k)) dil.push(suOku(o, x0 + xa, -NZ * TEX / 2, NX * TEX, NZ * TEX, NX, NZ)); } });
  let son = dil.length - 1; const dolu = f => { for (let i = 0; i < f.length; i += 4) if (f[i] > .05 || f[i + 1] > .05 || Math.hypot(f[i + 2], f[i + 3]) > .06) return true; return false; }; while (son > 0 && !dolu(dil[son])) son--;
  HACIM.push({ ad, tm, xa, dil: dil.slice(0, son + 2) }); DAMLA[ad] = o2.damla.filter(d => d[7] > 0 && d[3] < tg + .3).sort((a, b) => a[3] - b[3]); const dson = Math.max(...DAMLA[ad].map(d => d[3] + d[7]));
  klip[ad].su = { tm, xa, dilim: son + 2 }; klip[ad].damlaSon = dson; yaz(`${ad}: ${sure.toFixed(2)} sn, yol ${x(sure).toFixed(0)} m, çıkış ${tc.toFixed(2)}, batış ${tg.toFixed(2)}, su ${xa.toFixed(0)}..${(xa + NX * TEX).toFixed(0)} m, ${son + 2} dilim, damla ${DAMLA[ad].length} (son ${dson.toFixed(1)} sn)`);
  if (ad === 'yunus') { // üçlü yunuslama: aynı su kaydı her çıkışta yeniden kullanılır
    const u = await kosu(['yunus', 3], { bitir: true, sure: 40 }), B = u.kare, cik = []; for (let i = 1; i < B.length; i++) if (B[i].n[0][1] > 0 && B[i - 1].n[0][1] <= 0) cik.push(i); let c1 = 1; while (!(A[c1].n[0][1] > 0 && A[c1 - 1].n[0][1] <= 0)) c1++;
    let g3 = u.son; while (g3 > 0 && B[g3].n[8][1] < Y0 * .86) g3--; const tg3 = g3 * DT, s3 = u.son * DT;
    klipEkle('yunus3', B, s3, Math.round(s3 * HZ), t => t < tg3 ? 1 - yum(...kap, t) : yum(tg3, tg3 + 1, t), { faz: (B[u.son].faz % (4 * Math.PI)) / (4 * Math.PI), olay: cik.map((i, k) => [ad, k ? (i - c1) * DT : 0, k ? B[i].x - A[c1].x : 0]), bitis: 'suz', yson: B[u.son].y }); yaz('üçlü: ' + JSON.stringify(klip.yunus3.olay));
  }
}

// 3) Paketle
const D = Math.max(...HACIM.map(h => h.dil.length)) + 1, K = HACIM.length, hac = new Uint8Array(NX * NZ * K * D * 4), kar = new Uint8Array(KAR[0] * KAR[1] * K * D); for (let i = 0; i < hac.length; i += 4) hac[i + 2] = hac[i + 3] = 128;
HACIM.forEach((h, k) => h.dil.forEach((f, d) => { for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { // kenarda sıfıra iner
  const i = (z * NX + x) * 4, o = ((d * NZ * K + k * NZ + z) * NX + x) * 4, ke = kis(Math.min(x, NX - 1 - x) / 6, 0, 1) * kis(Math.min(z, NZ - 1 - z) / 5, 0, 1), kop = f[i] < .015 ? 0 : f[i] * ke, ha = f[i + 1] < .015 ? 0 : f[i + 1] * ke;
  const gx = f[i + 2] * ke, gz = f[i + 3] * ke, kucuk = Math.hypot(gx, gz) < .035; hac[o] = birim(kop / 1.4); hac[o + 1] = birim(ha); hac[o + 2] = kucuk ? 128 : egK(gx); hac[o + 3] = kucuk ? 128 : egK(gz);
  if (hac[o] > 2 || hac[o + 1] > 4 || !kucuk) for (const dx of [-1, 1]) for (const dz of [-1, 1]) { const tx = Math.floor(kis(x + dx, 0, NX - 1) / (NX / KAR[0])), tz = Math.floor(kis(z + dz, 0, NZ - 1) / (NZ / KAR[1])); kar[d * KAR[0] * KAR[1] * K + k * KAR[0] * KAR[1] + tz * KAR[0] + tx] = 255; }
} }));
const iz = new Uint8Array(IZ_X * IZ_Z * IZ_D * 4); izD.forEach((f, d) => { for (let z = 0; z < IZ_Z; z++) for (let x = 0; x < IZ_X; x++) { const i = (z * IZ_X + x) * 4, o = d * IZ_X * IZ_Z * 4 + i, ke = kis(Math.min(x / 40, (IZ_X - 1 - x) / 5), 0, 1) * kis(Math.min(z, IZ_Z - 1 - z) / 14, 0, 1); iz[o] = birim(f[i] * ke / 1.4); iz[o + 1] = birim(f[i + 1] * ke); iz[o + 2] = egK(f[i + 2] * ke); iz[o + 3] = egK(f[i + 3] * ke); } });
const kop = kopukDokusu().image.data, kop2 = new Uint8Array(256 * 256 * 2); for (let i = 0; i < 65536; i++) { kop2[i * 2] = kop[i * 4]; kop2[i * 2 + 1] = kop[i * 4 + 1]; }
const har = new Uint16Array(satirlar.length * DUG * 4); satirlar.forEach((h, i) => har.set(h, i * DUG * 4));
const parca = { har, serit: new Float32Array(serit.flat()), hacim: hac, karo: kar, iz, kopuk: kop2 }; for (const ad in DAMLA) parca['d_' + ad] = new Float32Array(DAMLA[ad].flat());
const bas = { boy: BOY, dug: DUG, hz: HZ, satir: satirlar.length, klip, hacim: { nx: NX, nz: NZ, d: D, k: HACIM.map(h => h.ad), tex: TEX, fps: SFPS, karo: KAR }, iz: { nx: IZ_X, nz: IZ_Z, d: IZ_D, sure: 32 * DT, tex: IZ_T, x0: IZ_X0 }, parca: {} }; let of = 0; const L = [];
for (const ad in parca) { const b = new Uint8Array(parca[ad].buffer); bas.parca[ad] = [of, b.length]; L.push(b); of += b.length; const e = (4 - of % 4) % 4; if (e) { L.push(new Uint8Array(e)); of += e; } }
yaz(`hacim ${NX}x${NZ * K}x${D} = ${(hac.length / 1e6).toFixed(1)} MB, dolu karo %${(100 * kar.reduce((a, b) => a + (b ? 1 : 0), 0) / kar.length).toFixed(0)}, hareket ${satirlar.length} satır`);
for (const [ad, g] of [['pisik.json', JSON.stringify(bas)], ['pisik.bin', new Blob(L)]]) await fetch(ALICI + ad, { method: 'POST', body: g });
yaz('BİTTİ'); window.__bitti = true;
