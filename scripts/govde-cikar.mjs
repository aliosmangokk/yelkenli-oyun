// Shark gövdesini yeniden üretme (ham model: scripts/kaynak/shark-sade.glb):
//  1) node scripts/govde-cikar.mjs scripts/kaynak/shark-sade.glb ag.bin   2) govde-pisir ag.bin ao.bin 2048 64
//  3) python scripts/govde-boya.py scripts/kaynak/shark-sade.glb ao.bin client/public/modeller3d/kopekbaligi_dovme.glb
import fs from 'node:fs';
const b=fs.readFileSync(process.argv[2]),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),B=b.subarray(28+n),p=j.meshes[0].primitives[0];
const al=(a,k,f)=>{a=j.accessors[a];const v=j.bufferViews[a.bufferView],o=(v.byteOffset||0)+(a.byteOffset||0),bs={5120:1,5123:2,5125:4,5126:4}[a.componentType],st=v.byteStride||k*bs,r=f?new Uint32Array(a.count*k):new Float32Array(a.count*k);
for(let i=0;i<a.count;i++)for(let q=0;q<k;q++){const z=o+i*st+q*bs;r[i*k+q]=bs==1?B.readInt8(z)/127:bs==2?B.readUInt16LE(z):a.componentType==5125?B.readUInt32LE(z):B.readFloatLE(z)}return r};
const P=al(p.attributes.POSITION,3),N=al(p.attributes.NORMAL,3),U=al(p.attributes.TEXCOORD_0,2),I=al(p.indices,1,1);
fs.writeFileSync(process.argv[3],Buffer.concat([Buffer.from(new Int32Array([P.length/3,I.length/3]).buffer),...[P,N,U,I].map(x=>Buffer.from(x.buffer))]));
