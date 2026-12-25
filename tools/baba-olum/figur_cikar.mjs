// Baş figürünün oyundaki az üçgenli ağını JSON olarak yazar (Blender kalıbının girdisi).
// Çalıştır (proje kökünden): node tools/baba-olum/figur_cikar.mjs <çıktı.json>
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const bos = new Proxy(function () {}, { get: (_, k) => k === 'data' ? new Uint8ClampedArray(4) : k === Symbol.toPrimitive ? () => 0 : bos, apply: () => bos, construct: () => bos, set: () => true });
globalThis.window = globalThis; globalThis.document = { createElement: () => bos, createElementNS: () => bos };
const sunucu = await createServer({ root: 'client', server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { babaOlumFigurHam } = await sunucu.ssrLoadModule('/src/render/babaOlumGovde.js');
const { figur, kafaYeri } = babaOlumFigurHam(), cikti = { kafaYeri, parca: {} };
for (const [k, g] of Object.entries(figur)) cikti.parca[k] = { konum: Array.from(g.attributes.position.array), normal: Array.from(g.attributes.normal.array) };
writeFileSync(process.argv[2], JSON.stringify(cikti));
console.log(Object.entries(cikti.parca).map(([k, p]) => `${k} ${p.konum.length / 9}`).join(', '));
await sunucu.close();
