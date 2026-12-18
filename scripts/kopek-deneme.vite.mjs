// Köpekbalığı gemisini GERÇEK oyunda deneme sunucusu (yalnız yerel). Oyunun hiçbir dosyası değişmez:
// üç küçük ek, dosyalar tarayıcıya giderken bellekte yapılır. Çalıştır: npx vite --config scripts/kopek-deneme.vite.mjs
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
const kok = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Namlu uçları gövdeden ölçüldü: [x, z]; y = .85 (gövde uzayı → modelin ham uzayı)
const UC = [[-3, 3.46], [-1.62, 3.66], [-.3, 3.81], [1.05, 3.91], [2.4, 4], [3.75, 3.94], [5.25, 3.86], [6.75, 3.72]];
const ham = (x, y, z) => [.02804 * z, .03505 * y + .0771, -.03081 * x + .03697].map(v => +v.toFixed(4));
const namlu = { sag: UC.map(([x, z]) => ham(x, .85, z)), sol: UC.map(([x, z]) => ham(x, .85, -z)), pruva: ham(13.2, 1.2, 0) };

const EKLER = [
  ['client/src/render/namlular.js', 'const GLB_NAMLULAR = {', m => `${m}\n  '/modeller3d/kopekbaligi_tam_kisa.glb': ${JSON.stringify(namlu)},`],
  // Hasar görünümü gövdenin malzemesini kopyalar; köpekbalığının kendi ışığı kopyada kaybolmasın
  ['client/src/render/hasarGorunum.js', 'm.onBeforeCompile = sh => {', m => `${m}\n      if (kaynak.userData.kopek) kaynak.onBeforeCompile(sh);`],
  ['client/src/render/hasarGorunum.js', "m.customProgramCacheKey = () => 'hasar-' + tur;", () => "m.customProgramCacheKey = () => 'hasar-' + tur + (kaynak.userData.kopek ? kaynak.customProgramCacheKey() : '');"]
];
const SON = `
import('/src/kopekbaligiDeneme.js').then(m => m.denemeyiBaslat({ ana, oyuncu, profil, env, dusmanlar, GEMI_MODELLERI, gemiModeliUygula }));`;

export default {
  root: resolve(kok, 'client'), publicDir: 'public', cacheDir: resolve(kok, 'node_modules/.vite-kopek'),
  server: { port: 5198, strictPort: true, fs: { allow: [kok, resolve(kok, '../../..')] } },
  plugins: [{
    name: 'kopek-deneme', enforce: 'pre', apply: 'serve',
    transform(kod, id) {
      const yol = id.split('?')[0]; let yeni = kod;
      for (const [dosya, ara, yap] of EKLER) if (yol === resolve(kok, dosya)) {
        if (!yeni.includes(ara)) this.error(`kopek-deneme: "${ara}" bulunamadı (${dosya})`);
        yeni = yeni.replace(ara, yap);
      }
      if (yol === resolve(kok, 'client/src/main.js')) yeni += SON;
      return yeni === kod ? null : { code: yeni, map: null };
    }
  }]
};
