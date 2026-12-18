// Gövdenin ortasını kısaltır, baş ve kıçı korur. Kullanım: node scripts/govde-kisalt.mjs girdi.glb cikti.glb <kıçSınır> <başSınır> <ortaOran> <uçOran>
// Boy ekseni ham modelde z'dir (-0.5 kıç … +0.5 pruva). Oranlar arası geçiş yumuşaktır; üçgen ve doku sayısı değişmez.
import fs from 'node:fs';
const [gir, cik, ...say] = process.argv.slice(2), [kic, bas, orta, uc] = say.map(Number);
const b = Buffer.from(fs.readFileSync(gir)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), B = b.subarray(28 + n);
const N = 4000, Y = .05, yum = t => (t = Math.max(0, Math.min(1, t))) * t * (3 - 2 * t);
const oran = z => uc + (orta - uc) * yum((z - kic) / (2 * Y) + .5) * yum((bas - z) / (2 * Y) + .5);
const top = [0]; for (let i = 0; i < N; i++) top.push(top[i] + oran(-.5 + (i + .5) / N) / N);
const yeni = z => { const t = Math.max(0, Math.min(N, (z + .5) * N)), i = Math.min(N - 1, Math.floor(t)); return top[i] + (top[i + 1] - top[i]) * (t - i) - top[N] / 2; };
for (const p of j.meshes.flatMap(m => m.primitives)) {
  const al = ad => { const a = j.accessors[p.attributes[ad]], v = j.bufferViews[a.bufferView]; return { a, o: (v.byteOffset || 0) + (a.byteOffset || 0), s: v.byteStride }; };
  const P = al('POSITION'), M = al('NORMAL');
  if (P.a.componentType !== 5126 || M.a.componentType !== 5120) throw new Error('beklenmeyen köşe biçimi');
  P.s ||= 12; M.s ||= 4;
  const mn = [9, 9, 9], mx = [-9, -9, -9];
  for (let i = 0; i < P.a.count; i++) {
    const po = P.o + i * P.s, no = M.o + i * M.s, z = B.readFloatLE(po + 8);
    const nv = [0, 1, 2].map(k => B.readInt8(no + k)); nv[2] /= oran(z);
    const L = Math.hypot(...nv) || 1; nv.forEach((v, k) => B.writeInt8(Math.round(v / L * 127), no + k));
    B.writeFloatLE(yeni(z), po + 8);
    for (let k = 0; k < 3; k++) { const v = B.readFloatLE(po + k * 4); mn[k] = Math.min(mn[k], v); mx[k] = Math.max(mx[k], v); }
  }
  P.a.min = mn; P.a.max = mx;
}
let jb = Buffer.from(JSON.stringify(j)); jb = Buffer.concat([jb, Buffer.alloc((4 - jb.length % 4) % 4, 32)]);
const h = Buffer.from(b.subarray(0, 20)); h.writeUInt32LE(28 + jb.length + B.length, 8); h.writeUInt32LE(jb.length, 12);
fs.writeFileSync(cik, Buffer.concat([h, jb, b.subarray(20 + n, 28 + n), B]));
console.log('boy oranı', top[N].toFixed(4)); for (const z of [-.5, -.35, 0, .26, .38, .42, .5]) console.log(z, '→', yeni(z).toFixed(4));
