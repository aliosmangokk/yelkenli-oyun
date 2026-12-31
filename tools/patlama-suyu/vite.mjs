// Önizleme sunucusu ayarı: oyunun kodu ve görselleri ana klasörün O ANKİ hâlinden salt okunur gelir; yalnız BENIM listesindeki dosyalar bu klasörden.
// Dosyalar ana klasöre alındığında bu ayara gerek kalmaz, normal sunucu yeter.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
export const BURA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), ANA = path.dirname(execFileSync('git', ['-C', BURA, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).trim());
const BENIM = ['client/src/patlamaPisir.js', 'client/src/patlamaSuyuOnizleme.js', 'client/src/render/kayitliSu.js', 'client/src/render/kritikV41.js'];
export const ayar = (port, ek = {}) => ({
  configFile: false, root: path.join(BURA, 'client'), publicDir: path.join(ANA, 'client/public'), cacheDir: path.join(BURA, 'node_modules/.vite-patlama'), logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] },
  resolve: { alias: [{ find: /^three$/, replacement: path.join(ANA, 'node_modules/three/build/three.module.js') }, { find: /^three\/(.*)$/, replacement: path.join(ANA, 'node_modules/three') + '/$1' }] },
  server: { port, strictPort: true, open: false, hmr: false, fs: { allow: [ANA, BURA] }, ...ek },
  plugins: [{
    name: 'ana-klasorden-oku', enforce: 'pre',
    resolveId(src, kim) { if (!kim || !/^\.\.?\//.test(src)) return; const [yol, soru] = src.split('?'), p = path.resolve(path.dirname(kim.split('?')[0]), yol); for (const k of [BURA, ANA]) if (p.startsWith(k + '/')) { const g = path.relative(k, p); if (g.startsWith('node_modules') || g.startsWith('.claude')) continue; return path.join(BENIM.includes(g) ? BURA : ANA, g) + (soru ? '?' + soru : ''); } },
    configureServer(s) { s.middlewares.use((q, c, n) => { const u = q.url.split('?')[0]; if (u === '/') q.url = '/patlama-suyu-onizleme.html'; if (u.startsWith('/efekt/')) { const f = path.join(BURA, 'client/public', path.normalize(u)); if (fs.existsSync(f)) { c.setHeader('Cache-Control', 'no-store'); return fs.createReadStream(f).pipe(c); } } n(); }); }
  }]
});
if (process.argv[1] === fileURLToPath(import.meta.url)) { const { createServer } = await import('vite'), s = await createServer(ayar(+process.argv[2] || 5181)); await s.listen(); console.log('önizleme: ' + s.resolvedUrls.local[0]); }
