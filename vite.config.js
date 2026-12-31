import { defineConfig } from 'vite';
import { resolve } from 'path';
import fs from 'fs';

// Yerel geliştirme sırasında Elit Gemi & Yelken Otomasyon Stüdyosu'ndan tek tıkla koda ve assets klasörüne yazma API'si
function atolyeOtomasyonPlugin() {
  const kok = __dirname;
  const ekipmanYol = resolve(kok, 'shared/ekipman.js');
  const envanterYol = resolve(kok, 'client/src/envanter.js');
  const yelkenKlasor = resolve(kok, 'client/src/assets/yelkenler');

  const bodyOku = req => new Promise((ok, err) => {
    const parcalar = [];
    req.on('data', c => parcalar.push(c));
    req.on('end', () => {
      try { ok(JSON.parse(Buffer.concat(parcalar).toString('utf8') || '{}')); }
      catch (e) { err(e); }
    });
    req.on('error', err);
  });

  const jsonYanit = (res, kod, veri) => {
    res.statusCode = kod;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(veri));
  };

  return {
    name: 'yelkenli-atolye-otomasyon',
    // Üretim derlemesinde (dist/) oyunda hiç kullanılmayan ~304 MB ham PSD/JPG kaynak klasörlerini temizler (client/public diskteki asıllarına dokunmaz!)
    closeBundle() {
      const distKok = resolve(kok, 'dist');
      const silYollar = [resolve(distKok, 'unutulmuslar/flow4k_kaynak')];
      const atolyeDir = resolve(distKok, 'atolye_haritalar');
      if (fs.existsSync(atolyeDir)) {
        for (const alt of fs.readdirSync(atolyeDir)) silYollar.push(resolve(atolyeDir, alt, 'kaynak'));
      }
      for (const y of silYollar) {
        try { if (fs.existsSync(y)) fs.rmSync(y, { recursive: true, force: true }); } catch {}
      }
    },
    configureServer(server) {
      server.middlewares.use('/api/atolye/ana-elit', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        try {
          const d = await bodyOku(req);
          const metin = fs.readFileSync(ekipmanYol, 'utf8');
          const bas = '// <<<ANA_ELIT_BASLANGIC>>>';
          const bit = '// <<<ANA_ELIT_BITIS>>>';
          const i1 = metin.indexOf(bas), i2 = metin.indexOf(bit);
          if (i1 < 0 || i2 < 0) return jsonYanit(res, 500, { ok: false, hata: 'ekipman.js işaretçisi bulunamadı' });

          const boya = d.boya || { id: 'obsidyen_kor', ad: 'Obsidyen & Kor', bitis: 'zirhli', govde: '#141214', guverte: '#241a18', serit: '#d65a28', susleme: '#ff8a48', direk: '#0e0c0d' };
          const arma = { ...(d.armaDna || {}), boya };
          const blok = `${bas}
  {
    id: 'elit_gemi', anaElit: true, ad: 'ELİT GEMİ', sinif: 'Sv.4 · Ana Elit Savaş Gemisi', gerekSv: 18,
    para: 'inci', fiyat: 1800, maxHp: 1750, zirh: 10, olcek: ${Number(d.olcek || 1.22).toFixed(2)}, govdeUzunluk: ${Number(d.govdeUzunluk || 1.18).toFixed(2)},
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#ffe278', kaliteSinif: 5,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    boya: ${JSON.stringify(boya)},
    armaDna: ${JSON.stringify(arma)},
    dnaOzet: ${JSON.stringify(d.dnaOzet || 'Elit Gemi Özel Tasarım')},
    aciklama: 'Zirve Ana Elit Gemi! Sabit zırhlı gövdesi ve Beyaz Pamuk Yelken (SV.1) ile gelir; Elit Yelkenlerin kilidini açar · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  ${bit}`;

          const yeniMetin = metin.slice(0, i1) + blok + metin.slice(i2 + bit.length);
          fs.writeFileSync(ekipmanYol, yeniMetin, 'utf8');
          return jsonYanit(res, 200, { ok: true, mesaj: 'shared/ekipman.js güncellendi!' });
        } catch (e) {
          return jsonYanit(res, 500, { ok: false, hata: String(e?.message || e) });
        }
      });

      server.middlewares.use('/api/atolye/yelken', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        try {
          const d = await bodyOku(req);
          const { liste, yeniGorselId, imageDataUrl } = d;
          if (yeniGorselId && imageDataUrl) {
            const m = String(imageDataUrl).match(/^data:image\/(webp|png|jpeg|jpg);base64,(.+)$/);
            if (!m) return jsonYanit(res, 400, { ok: false, hata: 'Geçersiz görsel verisi' });
            const temizId = String(yeniGorselId).replace(/[^a-z0-9_]/gi, '_');
            const buf = Buffer.from(m[2], 'base64');
            fs.mkdirSync(yelkenKlasor, { recursive: true });
            fs.writeFileSync(resolve(yelkenKlasor, `${temizId}.webp`), buf);
          }
          if (Array.isArray(liste) && liste.length) {
            const metin = fs.readFileSync(envanterYol, 'utf8');
            const bas = '// <<<ELIT_YELKENLER_BASLANGIC>>>';
            const bit = '// <<<ELIT_YELKENLER_BITIS>>>';
            const i1 = metin.indexOf(bas), i2 = metin.indexOf(bit);
            if (i1 < 0 || i2 < 0) return jsonYanit(res, 500, { ok: false, hata: 'envanter.js işaretçisi bulunamadı' });
            const temizListe = liste.map(p => {
              const { gorselUrl, gorselSurum, ...rest } = p || {};
              return rest;
            });
            const satirlar = temizListe.map(p => `  ${JSON.stringify(p)}`).join(',\n');
            const blok = `${bas}\nexport const OZEL_YELKEN_PAKETLERI = [\n${satirlar}\n];\n${bit}`;
            const yeniMetin = metin.slice(0, i1) + blok + metin.slice(i2 + bit.length);
            fs.writeFileSync(envanterYol, yeniMetin, 'utf8');
          }
          return jsonYanit(res, 200, { ok: true, mesaj: 'Yelken dosyası & envanter.js güncellendi!' });
        } catch (e) {
          return jsonYanit(res, 500, { ok: false, hata: String(e?.message || e) });
        }
      });
    }
  };
}

// İstemci client/ klasöründe; ortak oyun mantığı shared/ klasöründe (ileride sunucu da kullanacak).
export default defineConfig({
  root: 'client',
  publicDir: 'public',
  plugins: [atolyeOtomasyonPlugin()],
  server: {
    port: 5173,
    fs: { allow: ['..'] },
    proxy: {
      '/api/canli-ozellestirme': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/api/canli-yelken': { target: 'http://127.0.0.1:8080', changeOrigin: true }
    }
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'client/index.html'),
        onizleme: resolve(__dirname, 'client/onizleme.html'),
        elitAtolye: resolve(__dirname, 'client/elit-atolye.html'),
        rutbeOnizleme: resolve(__dirname, 'client/rutbe-onizleme.html'),
        rutbeHalkaOnizleme: resolve(__dirname, 'client/rutbe-halka-onizleme.html')
      }
    }
  }
});
