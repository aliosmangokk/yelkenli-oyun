# 32 · Gemi Oluşturma Simülasyonu / Atölyeler / Önizleme Sahneleri
**Bağlı paketler:** 30 (gövde motoru ve Tripo kuralları), 31 (yelken), 40 (NPC aile görünümleri), 02 (önizleme standardı)

> **Yeni gemi yaparken önce `.claude/skills/gemi-olustur/SKILL.md` oku:** baştan sona adım sırası oradadır. Bu paket yalnız atölye sayfalarını anlatır.

## Kod haritası
| Sayfa | Kod | Ne |
|---|---|---|
| `client/onizleme.html` | `client/src/onizleme.js` | 3D Gemi & NPC Ailesi Üretim Atölyesi: ana elit gemi tasarımcısı, 1–10 slot NPC ailesi, `★ Tripo Gövdeler` rafı |
| `client/elit-atolye.html` | `client/src/elitAtolye.js` | Ana Elit Gemi & Elit Yelken otomasyon stüdyosu (koda ve assets klasörüne yazım) |
| `client/npc-atolyesi.html` | `client/src/npcAtolyesi.js` | `shared/npc/` gemilerini oyunun gerçek gemi/deniz/efekt modülleriyle gösterir |
| `client/gemi-tasarim-onizleme.html` | `client/src/gemiTasarimVeri.js` | 5 kademeli 20 savaş gemisi + Google Flow (4K · 16:9) prompt kataloğu (`docs/20_OZGUN_GEMI_PROMPTLARI.md`) |
| `client/aaa-onizleme.html` | `client/src/aaaOnizleme.js` | 2026 AAA 4K oyun içi önizleme |
| `client/boya-tezgahi.html` | `client/src/boyaTezgahi.js`, `render/renkliGemi.js` | Renk maskeli gemi deneme (eski/takipsiz — izinsiz stage etme, bkz. 02) |
| Sunucu | `server/src/canliOzellestirme.ts`, `DenizOdasi.canliOzellestirmeYayinla` | Canlı özelleştirme yayını; istemci `canliOzellestirmeIsle` (`main.js`), `canliOzellestirmeUygula`, `anaElitCanliUygula` (`envanter.js`) |
- Atölye çizimi oyunla aynı modülleri (`render/gemi.js`, `render/deniz.js`, `render/efektler.js`) kullanır; atölyede yapılan bir değişiklik oyunda da görünür.
