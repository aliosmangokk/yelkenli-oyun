# 21 · Toplar (Demir / Altın / İnci, gelişim, özellikler)
**Bağlı paketler:** 20 (hasar zinciri — top statları oradan salvoya akar), 22 (güverte = top yuvası), 26 (envanter `[Z] → Toplar` arayüzü, tersane satışı), 60 (top ikon dili)

## Kodla doğrulanmış (aktif V2)
- Tablolar: `shared/atisMekanik.js` → `V2_TOP_SEVIYELER` (aktif), `V1_TOP_SEVIYELER` (arşiv), `INCI_TOP_GELISIM_TABLO`, `AKTIF_MAX_INCI_TOP_SV = 5`, tavanlar `MAX_TOP_MENZIL = 150`, `MAX_KRITIK_SANS = 60`, `MAX_ZIRH_DELME = 15`.
- Fiyatlar: Demir `350 Altın`, Altın `1.400 Altın`, İnci `800 İnci` (kod yorumu: "100 Kış NPC"). İnci geliştirme maliyetleri tablodaki `maliyet` (150 → 2400).
- Statlar (Demir / Altın / İnci 1.Sv): hasar 2.20 / 2.60 / 3.00 · dolum 5.0 / 4.0 / 2.5 sn · menzil 70 / 90 / 130 m · isabet 50 / 65 / 75 · kritik 8 / 14 / 22 · kritik hasar 45 · zırh delme 0 / 0 / 8. Tam tablo: 20.
- Üretim ve göç: `shared/ekipman.js` → `topUret` (yeni top), `topStatYenile` (eski kayıtları güncel tabloya kayıpsız çevirir — tabloyu değiştirince oyuncu envanterleri bununla güncellenir), `TOP_OZELLIKLER` (Can Çalma, Zırh Delme, Keskin Nişan, Uzun Namlu), `TOP_KATEGORILER` (tek kategori `denge`).
- Toplar 3 kademe grubunda ayrı dolum döngüsüyle ateşlenir (`topGruplariHesapla`, `kademeSalvoAtis`); havada her 10 top için 1 görsel gülle (en fazla 8).
- İstemci: `client/src/envanter.js` → `topOlustur`, `INCI_TOP_GORSEL`, `INCI_TOP_RENK`, `inciTopGelisimSv`, `inciTopGorselAl`; satış `client/src/tersane.js`; özellik sıralı gösterim `client/src/limanPanel.js` (İsabet · Kritik Şansı · Menzil · Kritik Hasar · Doldurma Süresi · Zırh Delme); geliştirme atölyesi metinleri `main.js` `ses.topYukselt`.
- Şarapnel sıçraması: vurulan geminin merkezinden **100 m** (`SARAPNEL_YARICAP`, `shared/atisMekanik.js`; sunucu ve istemci oradan okur; kullanıcı kararı 2026-12-31, eskileri 24 ve 60). En yakından başlayarak Sv.1-2: 1, Sv.3-4: 2, Sv.5: 3 gemi. Alandaki başka kaptanlara da sıçrar; grup arkadaşı, liman içi ve korumalı kaptan hariç. Görünüşü "Delip Geçen" (kullanıcı seçimi 2026-12-31): parça gövdeyi delip öteki yandan çıkar; hasar anında işler, yalnız yazı, bar, parlama ve ses parçanın varışını bekler (bkz. 52, 61).
- Sunucu doğrulaması: `ekipmanUygula` → `topListesiDogrula` + kapasite sınırı (bkz. 20 §2).
- Önizleme: `client/top-onizleme.html`, `top-adet-onizleme.html`, `top-ses-onizleme.html`.

## Kurallar (V1 §3'ten taşındı — V1 modu değerleri)
- **Menzil & İsabet (`shared/ekipman.js`, `shared/sim.js`):**
  - **Altın Top:** `menzil: 82`, `isabet: 80` (**%20 sapma**).
  - **İnci Top:** `menzil: 108`, `isabet: 80` (**%20 sapma**).
  - İsabet zarı (%80) tuttuğunda mermi doğrudan güverte içine sıkı oturur (`[-2.1, 2.1]`), ıska (%20) suya düşer.
- ⚠ Bu üç satır **V1 (Q/W/E) modunun** değerleridir (`V1_TOP_SEVIYELER`). Aktif V2'de menzil Altın 90 / İnci 130, isabet hasar oranıdır ve oyuncu gülleleri ıskalamaz (`zorlaVurur: true`). İsabet zarı ve suya düşme yalnız NPC atışlarında ve V1'de geçerlidir.
- Top ikon tasarım dili (Demir/Altın/İnci referans ikonları, `top_inci.webp` şablonu) → `60-arayuz-dili.md`.
- Envanter `[Z] → Toplar` istif/borda arayüzü → `26-esyalar-envanter-tersane.md`.
