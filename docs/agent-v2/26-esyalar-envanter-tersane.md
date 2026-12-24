# 26 · Eşyalar, Envanter `[Z]`, Tersane `[B]`, Ekonomi & Ganimet
**Bağlı paketler:** 21 (top), 22 (güverte), 31 (yelken), 30 (gemi satışı), 60 (V1 arayüz ve ikon dili), 61 (satın alma / ganimet sesi)

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/ekipman.js` | Eşya tanımları: `TOP_SEVIYELER`, `YELKEN_SEVIYELER`, `ZIPKIN_SEVIYELER`, `GEMI_MODELLERI`, `topUret`, `zipkinUret`, `topStatYenile` (kayıt göçü), `bordaStatHesapla`, `topGruplariHesapla` |
| `client/src/envanter.js` → `envanterKur` | `[Z]` envanter: Toplar (3 borda + çanta), Yelkenler, Gülleler, Gövde Boyası, elit yelken kilitleri (`elitYelkenTamMi`, `elitYelkenSiraAcikMi`), `esyaDegeri`, `esyaOzetMetin`, `ganimetEsyaUret`, `esyaIkonSVG`, `canliOzellestirmeUygula` |
| `client/src/tersane.js` → `profilKur`, `tersaneKur` | Oyuncu profili (`profil.veri`: altın, inci, cephane, eşyalar, güverteler, skiller, özellik yuvaları — tarayıcıda kalıcı) ve `[B]` mağaza (Gemiler, Elit Yelkenler, 10 Seviye Güverteler) |
| `client/src/limanPanel.js` → `limanPanelKur` | **Liman Merkezi** (liman görseli üstünde kişiler: Amiral/Magnus → Görevler, Tüccar → vitrin sayfası (4 kart, `tersane.vitrinOzet()`; karta tıklayınca Market o sekmede açılır, satın alma mantığı yalnız Market'te), Demirci → İnci Top yükseltme, Depocu → Envanter; konumlar `LIMAN_KISILERI`), karartmalı giriş, Demirci sayfası (solda kişi, sağda yükseltme), alt pencere kapanınca limana dönüş (`donusKontrol`), ESC = `geri()` |
| `client/src/elitAtolye.js` | Elit gemi / elit yelken otomasyon stüdyosu (geliştirme aracı) |
| `client/src/main.js` → `ekonomiUiGuncelle`, `ekipmanPaketi`, `durumSimdiYolla`, `sandikDusur`, `sandikTopla`, `ganimetBildir`, `odulEkrana`, `batti` | Bakiye barı, sunucuya ekipman paketi, sandık/ganimet akışı |
| `server/src/rooms/DenizOdasi.ts` → `ekipmanUygula`, `npcBatti` | Sunucu eşya doğrulaması, NPC ödülleri (altın/inci/XP, aile inci şansı, rütbe ödül çarpanı, IV-6 ferman altını) |
| Önizleme | `client/market-onizleme.html`, `liman-onizleme.html`, `odul-onizleme.html`, `demirci-secenekler.html` |

## Kurallar (V1 §3'ten taşındı)
- **Envanter `[Z] → Toplar` (`78×78px` İstifli 3-Bölmeli Borda Sistemi — `client/src/envanter.js`, `client/index.html`):**
  - Üstte 3 eşit bölme: **`Sol Borda`**, **`Orta Borda`**, **`Sağ Borda`** (başlıkta yalnızca borda adı + en sağda V1 `dolu / kapasite` rozeti; `[Q]/[W]/[E]`, `Hasar/Menzil` ve `Doldur` kalabalığı yok), altta **`Çanta Deposu`** (`cantaBosSlotAl` dinamik genişler, 65+ top taşmaz).
  - Aynı tip toplar yan yana tekrar etmez; tek **`78×78px`** tam kare PBR ikonun sağ alt köşesinde adet rozeti (`.istif-sayi`) yazar.
  - Kontroller: **Sağ tık** 1 adet çıkarır/takar (`Shift + Sağ tık` tüm istif); **Sol tık sürükle-bırak** (Çanta ↔ Borda, Borda ↔ Borda) birden fazla top taşırken V1 **Miktar Seçici** (`#top-aktar-modal`: kaydırıcı + `1 / Yarısı / Tümü`) açar (`Shift + Sürükle` doğrudan taşır).
  - **Top Önizleme Tooltip & Punto Standardı:** `148×148px` büyük kare ikon, V1 `Georgia` + `-apple-system` puntoları (eski `--korsan` gotik fontu kullanılmaz), **`Top Başı Hasar`** (sapma yüzdesi yazılmaz), **`İsabet Yüzdesi`**, **`Kritik İsabet Olasılığı`** ve **`Kritik Hasar`** ayrı satırlarda gösterilir; `2 Top = 1 Gülle` ve `Sol tık sürükle...` ipucu satırları kaldırılmıştır. `[B]` ve `[Z]` bakiye barı AoE2 sade stilde yalnızca `Altın` ve `İnci` gösterir (`3. Seviye Denizci` gösterilmez).
- Güverte arayüzü kuralları → 22. Elit yelken / float kilidi → 31. Satın alma ve ganimet sesi/görünümü → 61.

## Market sekmeleri
- `#ter-sekmeler` eşit genişlikte grid (`grid-auto-flow:column; grid-auto-columns:minmax(0,1fr)`), 2026-12-12 kullanıcı isteği.

## Ekonomi (kod)
- Para birimleri: **Altın**, **İnci**, ayrıca Kral Katili Sikkesi (73). Gülle 2, barut 3 altın (`AYAR`).
- Güverte: Ahşap 4.500 Altın, İnci 120 İnci. Filo kurma 30.000 Altın (70). Yetenek sıfırlama 250 Altın (Sv.8 sonrası).
- Altın gemi basamakları: Savaş Kalyonu 12.000, Buzkıran 26.000 altın (`shared/ekipman.js`, `shared/kuzeyIcerik.js`).
- NPC batınca ekipman düşme olasılığı `AYAR.yelkenDusmeSansi = .35`; ödül çarpanları aile kademesi × rütbe `odulCarpan` (40); kaptan özelliği `altinYuzde`, `inciXpYuzde` (25); yetenek `altinCarpan 1.05`, IV-4 `aileInciEk`.
