import { defineConfig } from 'vite';
import { resolve } from 'path';
import fs from 'fs';

// Yerel geliştirme sırasında Gemi & Yelken V2 Otomasyon Stüdyosu'ndan tek tıkla koda ve assets klasörüne yazma API'si
function atolyeOtomasyonPlugin() {
  const kok = __dirname;
  const ekipmanYol = resolve(kok, 'shared/ekipman.js');
  const envanterYol = resolve(kok, 'client/src/envanter.js');
  const gemiYol = resolve(kok, 'client/src/render/gemi.js');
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

  const webpKaydet = (id, dataUrl) => {
    if (!id || !dataUrl) return null;
    const m = String(dataUrl).match(/^data:image\/(webp|png|jpeg|jpg);base64,(.+)$/);
    if (!m) return null;
    const temizId = String(id).replace(/[^a-z0-9_]/gi, '_').toLowerCase();
    const buf = Buffer.from(m[2], 'base64');
    fs.mkdirSync(yelkenKlasor, { recursive: true });
    fs.writeFileSync(resolve(yelkenKlasor, `${temizId}.webp`), buf);
    return temizId;
  };

  const temaBoyaGuncelle = (temaId, boya) => {
    if (!temaId || temaId === 'orijinal' || !boya) return;
    const temiz = String(temaId).replace(/[^a-z0-9_]/gi, '_').toLowerCase();
    const metin = fs.readFileSync(gemiYol, 'utf8');
    const bas = metin.indexOf('const GLB_TEMA_BOYALAR = {');
    if (bas < 0) return;
    const bit = metin.indexOf('\n};', bas);
    if (bit < 0) return;
    const satir = `  ${temiz}: ${JSON.stringify({
      bitis: boya.bitis || 'lake',
      govde: boya.govde || '#16171c',
      guverte: boya.guverte || '#2b241d',
      serit: boya.serit || '#e5ba4c',
      susleme: boya.susleme || '#f8d676',
      direk: boya.direk || '#111216'
    })},`;
    const ic = metin.slice(bas, bit);
    const re = new RegExp(`^\\s*${temiz}\\s*:[^\\n]*$`, 'm');
    let yeniIc;
    if (re.test(ic)) {
      yeniIc = ic.replace(re, satir);
    } else {
      const ekKonum = ic.lastIndexOf('\n  korsan:');
      yeniIc = ekKonum > 0 ? ic.slice(0, ekKonum) + '\n' + satir + ic.slice(ekKonum) : ic + '\n' + satir;
    }
    fs.writeFileSync(gemiYol, metin.slice(0, bas) + yeniIc + metin.slice(bit), 'utf8');
  };

  // shared/ekipman.js içinde GEMI_MODELLERI içindeki id:'...' nesne bloğunun { ... } aralığını bulur
  const gemiBlokBul = (metin, hedefId) => {
    const gmBas = metin.indexOf('export const GEMI_MODELLERI = [');
    if (gmBas < 0) return null;
    const idRe = new RegExp(`id\\s*:\\s*['"]${hedefId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`);
    const es = idRe.exec(metin.slice(gmBas));
    if (!es) return null;
    const idPos = gmBas + es.index;
    let objBas = metin.lastIndexOf('{', idPos);
    if (objBas < gmBas) return null;
    let derinlik = 0, str = null, esc = false;
    for (let i = objBas; i < metin.length; i++) {
      const ch = metin[i];
      if (str) {
        if (esc) { esc = false; continue; }
        if (ch === '\\') { esc = true; continue; }
        if (ch === str) str = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') { str = ch; continue; }
      if (ch === '{') derinlik++;
      else if (ch === '}') {
        derinlik--;
        if (derinlik === 0) return { bas: objBas, bit: i + 1, metin: metin.slice(objBas, i + 1) };
      }
    }
    return null;
  };

  // Nesne metni içindeki belirli bir anahtarın değerini (iç içe {} dahil) değiştirir veya ekler
  const alanGuncelle = (blok, anahtar, degerKod) => {
    const re = new RegExp(`(\\b${anahtar}\\s*:\\s*)`);
    const m = re.exec(blok);
    if (!m) {
      const son = blok.lastIndexOf('}');
      return blok.slice(0, son) + `,\n    ${anahtar}: ${degerKod}\n  }`;
    }
    const valBas = m.index + m[1].length;
    let i = valBas;
    while (i < blok.length && /\s/.test(blok[i])) i++;
    let valBit = i;
    if (blok[i] === '{' || blok[i] === '[') {
      const ac = blok[i], kap = ac === '{' ? '}' : ']';
      let der = 0, str = null, esc = false;
      for (; i < blok.length; i++) {
        const ch = blok[i];
        if (str) { if (esc) { esc = false; continue; } if (ch === '\\') { esc = true; continue; } if (ch === str) str = null; continue; }
        if (ch === '"' || ch === "'" || ch === '`') { str = ch; continue; }
        if (ch === ac) der++;
        else if (ch === kap) { der--; if (der === 0) { valBit = i + 1; break; } }
      }
    } else if (blok[i] === '"' || blok[i] === "'") {
      const q = blok[i++];
      for (; i < blok.length; i++) {
        if (blok[i] === '\\') { i++; continue; }
        if (blok[i] === q) { valBit = i + 1; break; }
      }
    } else {
      while (i < blok.length && blok[i] !== ',' && blok[i] !== '\n' && blok[i] !== '}') i++;
      valBit = i;
    }
    return blok.slice(0, valBas) + degerKod + blok.slice(valBit);
  };

  return {
    name: 'yelkenli-atolye-otomasyon',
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
          if (arma.glbGovde) {
            const tema = d.orijinalDoku ? 'orijinal' : 'ana_elit';
            arma.glbGovde = { ...arma.glbGovde, tema };
            if (!d.orijinalDoku) temaBoyaGuncelle('ana_elit', boya);
          }
          const blok = `${bas}
  {
    id: 'elit_gemi', anaElit: true, ad: 'ELİT GEMİ', sinif: 'Sv.4 · Ana Elit Savaş Gemisi', gerekSv: 18,
    para: 'inci', fiyat: 1800, maxHp: 560, zirh: 9, olcek: ${Number(d.olcek || 1.22).toFixed(2)}, govdeUzunluk: ${Number(d.govdeUzunluk || 1.18).toFixed(2)},
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 9, donusEk: 10, hasarC: 1.22, menzilEk: 12,
    renkKod: '#ffe278', kaliteSinif: 5,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    boya: ${JSON.stringify(boya)},
    armaDna: ${JSON.stringify(arma)},
    dnaOzet: ${JSON.stringify(d.dnaOzet || 'Elit Gemi Özel Tasarım')},
    aciklama: 'Zirve Ana Elit Gemi! Sabit zırhlı gövdesi ve Beyaz Pamuk Yelken (SV.1) ile gelir; Elit Yelkenlerin kilidini açar · 560 Can · 25 Top · +%22 Hasar.'
  },
  ${bit}`;

          const yeniMetin = metin.slice(0, i1) + blok + metin.slice(i2 + bit.length);
          fs.writeFileSync(ekipmanYol, yeniMetin, 'utf8');
          return jsonYanit(res, 200, { ok: true, mesaj: 'Ana Elit Gemi shared/ekipman.js + GLB teması güncellendi!' });
        } catch (e) {
          return jsonYanit(res, 500, { ok: false, hata: String(e?.message || e) });
        }
      });

      // V2: Tersanedeki herhangi bir mevcut gemiyi doğrudan shared/ekipman.js + GLB_TEMA_BOYALAR içinde günceller!
      server.middlewares.use('/api/atolye/gemi-guncelle', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        try {
          const d = await bodyOku(req);
          const hedefId = String(d.id || '').trim();
          if (!hedefId) return jsonYanit(res, 400, { ok: false, hata: 'Gemi id gerekli' });
          const metin = fs.readFileSync(ekipmanYol, 'utf8');
          const bulunan = gemiBlokBul(metin, hedefId);
          if (!bulunan) return jsonYanit(res, 404, { ok: false, hata: `"${hedefId}" gemisi shared/ekipman.js içinde bulunamadı` });

          const temaId = hedefId === 'elit_gemi' ? 'ana_elit' : hedefId;
          const boya = d.boya ? { id: temaId, ...d.boya } : null;
          const arma = { ...(d.armaDna || {}) };
          if (boya) arma.boya = boya;
          if (arma.glbGovde) {
            const tema = d.orijinalDoku ? 'orijinal' : temaId;
            arma.glbGovde = { ...arma.glbGovde, tema };
            if (!d.orijinalDoku && boya) temaBoyaGuncelle(temaId, boya);
          }

          let yeniBlok = bulunan.metin;
          if (d.olcek) yeniBlok = alanGuncelle(yeniBlok, 'olcek', Number(d.olcek).toFixed(2));
          if (d.govdeUzunluk) yeniBlok = alanGuncelle(yeniBlok, 'govdeUzunluk', Number(d.govdeUzunluk).toFixed(2));
          if (boya) yeniBlok = alanGuncelle(yeniBlok, 'boya', JSON.stringify(boya));
          yeniBlok = alanGuncelle(yeniBlok, 'armaDna', JSON.stringify(arma));
          if (d.dnaOzet) yeniBlok = alanGuncelle(yeniBlok, 'dnaOzet', JSON.stringify(d.dnaOzet));

          if (d.yelkenGuncelle && d.varsayilanYelken) {
            const yId = d.imageDataUrl
              ? webpKaydet(d.varsayilanYelken.gorselId || hedefId, d.imageDataUrl)
              : d.varsayilanYelken.gorselId;
            if (yId) {
              const vy = { ...d.varsayilanYelken, paketId: yId, gorselId: yId };
              yeniBlok = alanGuncelle(yeniBlok, 'varsayilanYelken', JSON.stringify(vy));
            }
          }

          const yeniMetin = metin.slice(0, bulunan.bas) + yeniBlok + metin.slice(bulunan.bit);
          fs.writeFileSync(ekipmanYol, yeniMetin, 'utf8');
          return jsonYanit(res, 200, { ok: true, id: hedefId, mesaj: `"${hedefId}" gemisi koda kaydedildi!` });
        } catch (e) {
          return jsonYanit(res, 500, { ok: false, hata: String(e?.message || e) });
        }
      });

      // V2: Sıfırdan yeni özel gemiyi shared/ekipman.js + GLB_TEMA_BOYALAR + assets/yelkenler/*.webp içine ekler!
      server.middlewares.use('/api/atolye/yeni-gemi', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        try {
          const d = await bodyOku(req);
          const rawId = String(d.id || d.ad || '').toLowerCase()
            .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
            .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
          const id = rawId || ('ozel_' + Date.now().toString(36));
          const ad = String(d.ad || 'Özel Savaş Gemisi').trim();
          const metin = fs.readFileSync(ekipmanYol, 'utf8');
          if (gemiBlokBul(metin, id)) {
            return jsonYanit(res, 409, { ok: false, hata: `"${id}" kimliği zaten var — farklı bir ad gir veya "Mevcut Gemiyi Güncelle" kullan.` });
          }

          const para = d.para === 'sikke' ? 'sikke' : d.para === 'altin' ? 'altin' : 'inci';
          const koleksiyon = d.kategori !== 'ana';
          const kralKatili = d.kategori === 'kral_katili' || para === 'sikke';
          const boya = { id, ad: d.boya?.ad || `${ad} Boyası`, ...(d.boya || { bitis: 'lake', govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }) };
          const arma = { ...(d.armaDna || {}), boya };
          if (arma.glbGovde) {
            const tema = d.orijinalDoku ? 'orijinal' : id;
            arma.glbGovde = { ...arma.glbGovde, tema };
            if (!d.orijinalDoku) temaBoyaGuncelle(id, boya);
          }

          let gorselId = d.varsayilanYelken?.gorselId || id;
          if (d.imageDataUrl) {
            const kayitId = webpKaydet(id, d.imageDataUrl);
            if (kayitId) gorselId = kayitId;
          }
          const varsayilanYelken = {
            paketId: gorselId,
            gorselId,
            ad: `${ad} Sancağı`,
            temelRenk: d.varsayilanYelken?.temelRenk || '#1a1816',
            amblem: d.varsayilanYelken?.amblem || '#e8c45e',
            amblem2: d.varsayilanYelken?.amblem2 || '#ffffff',
            desen: d.varsayilanYelken?.desen || 'tac',
            float: 0.04
          };

          const maxHp = Math.max(200, Math.min(1200, Number(d.maxHp) || 600));
          const zirh = Math.max(0, Math.min(25, Number(d.zirh) || 10));
          const hizEk = Math.max(0, Math.min(25, Number(d.hizEk) || 10));
          const donusEk = Math.max(0, Math.min(25, Number(d.donusEk) || 11));
          const hasarC = +(Math.max(1.0, Math.min(1.5, Number(d.hasarC) || 1.24))).toFixed(2);
          const menzilEk = Math.max(0, Math.min(25, Number(d.menzilEk) || 14));
          const fiyat = Math.max(0, Math.round(Number(d.fiyat) || (para === 'sikke' ? 100 : para === 'altin' ? 12000 : 2400)));
          const gerekSv = kralKatili ? 1 : (Number(d.gerekSv) || 18);
          const renkKod = d.renkKod || '#ffd864';
          const sinif = kralKatili ? 'Sv.7 · Kral Katili Tasarımı' : koleksiyon ? 'Sv.7 · Özel Koleksiyon' : 'Sv.5 · Ana Filo';

          const yeniObj = `  {
    id: ${JSON.stringify(id)}, ad: ${JSON.stringify(ad)}, sinif: ${JSON.stringify(sinif)}, ${koleksiyon ? 'koleksiyon: true, ' : ''}${kralKatili ? 'kralKatili: true, ' : ''}gerekSv: ${gerekSv},
    para: ${JSON.stringify(para)}, fiyat: ${fiyat}, maxHp: ${maxHp}, zirh: ${zirh}, olcek: ${Number(d.olcek || 1.24).toFixed(2)}, govdeUzunluk: ${Number(d.govdeUzunluk || 1.24).toFixed(2)},
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: ${hizEk}, donusEk: ${donusEk}, hasarC: ${hasarC}, menzilEk: ${menzilEk},
    renkKod: ${JSON.stringify(renkKod)}, kaliteSinif: 5,
    boya: ${JSON.stringify(boya)},
    varsayilanYelken: ${JSON.stringify(varsayilanYelken)},
    armaDna: ${JSON.stringify(arma)},
    dnaOzet: ${JSON.stringify(d.dnaOzet || `${ad} 3D Özel Tasarım`)},
    aciklama: ${JSON.stringify(d.aciklama || `${ad} · ${maxHp} Can · ${zirh} Zırh · 25 Top · +%${Math.round((hasarC - 1) * 100)} Hasar · +${menzilEk}m Menzil · +%${hizEk} Hız.`)}
  },\n`;

          const ekYer = metin.indexOf('  ...KUZEY_OZEL_GEMILER');
          if (ekYer < 0) return jsonYanit(res, 500, { ok: false, hata: 'GEMI_MODELLERI ekleme noktası bulunamadı' });
          fs.writeFileSync(ekipmanYol, metin.slice(0, ekYer) + yeniObj + metin.slice(ekYer), 'utf8');
          return jsonYanit(res, 200, { ok: true, id, ad, mesaj: `"${ad}" yeni özel gemisi oyuna eklendi!` });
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
            const okId = webpKaydet(yeniGorselId, imageDataUrl);
            if (!okId) return jsonYanit(res, 400, { ok: false, hata: 'Geçersiz görsel verisi' });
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
        onizlemeV2: resolve(__dirname, 'client/onizleme-v2.html'),
        elitAtolye: resolve(__dirname, 'client/elit-atolye.html')
      }
    }
  }
});
