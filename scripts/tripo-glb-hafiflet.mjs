// Tripo GLB (meshopt sıkıştırmalı) → oyunun GLTFLoader'ının okuduğu sade GLB. Kullanım: node scripts/tripo-glb-hafiflet.mjs girdi.glb cikti.glb
// Geometriye dokunmaz; yalnız sıkıştırmayı açar ve PNG metal/pürüz haritasını aynı çözünürlükte (2K) yüksek kalite JPEG yapar.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const [girdi, cikti] = process.argv.slice(2);
const b = fs.readFileSync(girdi), jn = b.readUInt32LE(12);
const j = JSON.parse(b.subarray(20, 20 + jn).toString('utf8'));
const bin = b.subarray(20 + jn + 8);
await MeshoptDecoder.ready;
const gorsel = new Map(j.images.map(i => [i.bufferView, i]));
const parcalar = []; let yer = 0;
j.bufferViews = j.bufferViews.map((v, i) => {
  const x = v.extensions?.EXT_meshopt_compression;
  let veri;
  if (x) {
    veri = new Uint8Array(x.count * x.byteStride);
    MeshoptDecoder.decodeGltfBuffer(veri, x.count, x.byteStride, bin.subarray(x.byteOffset || 0, (x.byteOffset || 0) + x.byteLength), x.mode, x.filter);
  } else veri = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
  const g = gorsel.get(i);
  if (g?.mimeType === 'image/png') {
    const gec = fs.mkdtempSync(path.join(os.tmpdir(), 'tripo-'));
    const a = path.join(gec, 'a.png'), c = path.join(gec, 'a.jpg');
    fs.writeFileSync(a, veri);
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', a, '--out', c], { stdio: 'ignore' });
    veri = fs.readFileSync(c); g.mimeType = 'image/jpeg';
    fs.rmSync(gec, { recursive: true });
  }
  const dolgu = (4 - veri.length % 4) % 4;
  const yeni = { buffer: 0, byteOffset: yer, byteLength: veri.length };
  if (v.byteStride) yeni.byteStride = v.byteStride;
  if (v.target) yeni.target = v.target;
  parcalar.push(Buffer.from(veri), Buffer.alloc(dolgu)); yer += veri.length + dolgu;
  return yeni;
});
j.buffers = [{ byteLength: yer }];
for (const k of ['extensionsUsed', 'extensionsRequired']) {
  if (j[k]) { j[k] = j[k].filter(e => e !== 'EXT_meshopt_compression'); if (!j[k].length) delete j[k]; }
}
let jb = Buffer.from(JSON.stringify(j)); jb = Buffer.concat([jb, Buffer.alloc((4 - jb.length % 4) % 4, 32)]);
const bas = Buffer.alloc(20); bas.write('glTF', 0); bas.writeUInt32LE(2, 4); bas.writeUInt32LE(28 + jb.length + yer, 8); bas.writeUInt32LE(jb.length, 12); bas.write('JSON', 16);
const bh = Buffer.alloc(8); bh.writeUInt32LE(yer, 0); bh.write('BIN\0', 4);
fs.writeFileSync(cikti, Buffer.concat([bas, jb, bh, ...parcalar]));
const uc = j.meshes.flatMap(m => m.primitives).reduce((t, p) => t + j.accessors[p.indices].count / 3, 0);
console.log(path.basename(cikti), `${uc} üçgen`, `${(fs.statSync(cikti).size / 1e6).toFixed(2)} MB`);
