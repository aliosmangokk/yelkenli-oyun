# Kanada · Akçaağaç Kıyısı

**Durum (2026-12-27):** oyuna eklendi, kod `kanada`, 14. durak (`10. Harita`), girişi açık, görevsiz. Deneme: `?harita=kanada` veya `[M]` atlası. Yerel `main` üzerinde; commit ve canlıya alma kullanıcı onayıyla yapılır.

## Hava reçetesi
Kaynak: `client/src/render/camDenizi.js` → `KANADA_HAVA`.

| | Değer |
|---|---|
| Işık yönü | Soldan ve hafif alttan (`sahne.js` → `GUNES`) |
| Güneş | `0xffe8c6`, güç 1,52 |
| Gök / zemin | `0xe0e8f0` / `0x2e4049`, güç 0,86 |
| Güneşli alan çarpanı | 1,12 · 1,08 · 1,04 |
| Bulut gölgesi çarpanı | 0,83 · 0,865 · 0,905 |
| Bulut | eşik 0,52–0,78, ölçek 0,0058, hız 4,0 · 1,5 |
| Deniz (oyun) | koyu `rgb(12,42,62)`, açık `rgb(20,58,78)`, sığ `rgb(84,120,104)` |
| Ada resimlerinin düzlendiği ton (kaynak) | `rgb(20,58,73)` (`#143A49`) |
| Derinlik geçişi | kıyı `rgb(80,116,100)` → orta `rgb(34,82,92)` → açık deniz; genişlik 40 m (`hava.derinlik`) |

## Yerleşim
12 özgün ada + 6 küçük kaya sayfasından 22 ada (`pisir.js` → `KANADA`).

| Kod | Ad | Konum (x, z) | Genişlik | Özellik |
|---|---|---|---|---|
| `liman` | Çağlayan Limanı | `(450, -590)` | 445 m | Ana liman (21:9, 4K), ikiz yarımada şelale havuzu |
| `akca` | Kızıl Orman | `(-70, -670)` | 320 m | Kızıl akçaağaç sırtları, ilk kar, iki gizli göl, şeker evi |
| `kopru` | Kapalı Köprü Boğazı | `(120, -240)` | 340 m | İki yüksek kaya arasında kırmızı kapalı köprü (`kopru_ust.webp`), altından iki yönde gemi geçer |
| `ayna` | Ayna Göl | `(-560, -480)` | 300 m | Dağ çemberi içinde süt mavisi buzul gölü ve şelale |
| `sedir` | Dev Sedirler | `(690, -180)` | 260 m | Bin yıllık sedir/köknar ormanı, devrik gövde köprüsü, üç koy |
| `kunduz` | Kunduz Gölleri | `(-500, -60)` | 280 m | Beş basamaklı kunduz bendi, su altı yamaç (`sol: [170, 340]`) |
| `balikci` | Renkli Balıkçı Köyü | `(640, 250)` | 235 m | Pembe granit üstünde renkli ahşap evler, üç koy, balık kurutma rafları |
| `kale` | Kürk Kalesi | `(260, 430)` | 230 m | Dört kuleli kütük palisad, ticaret avlusu, dış kulübeler |
| `kizilcik` | Kızılcık Gölleri | `(-650, 390)` | 240 m | Yedi kızılcık hasat havuzu, yüzer tomruk hatları, uzun iskele |
| `saksi` | Saksı Kayalar | `(-290, 630)` | 230 m | Fundy Körfezi tarzı kumtaşı saksı kayalar, su altı yamaç (`sol: [170, 340]`) |
| `tomruk` | Tomruk Koyu | `(620, 640)` | 190 m | At nalı koyda yüzen tomruklar, bıçkıhane ve su çarkı |
| `fener` | Sis Feneri | `(40, 720)` | 120 m | Sekizgen beyaz fener, granit kubbeler, su altı yamaç (`sol: [170, 340]`) |
| 6 kaya + 4 çevrilmiş kopya | `saksikaya`, `granitkubbe`, `akcakaya`, `ladinkaya`, `tomrukkaya`, `balikkafes` | Harita geneli | 44–58 m | 16:9 kaya sayfasından `kuzeySerpme.py` ile bölündü |

**Gemiler (12):** Geçici olarak Santorini Beyaz Filosu (aynı can, hasar, ödül): 4 Gözcü, 4 Fırkateyn, 3 Kalyon, 1 Talos.

## Hava ve canlılık (`client/src/render/kanadaAtmosfer.js`)
6 çizim çağrısı, tüm hareket ekran kartında (köşe gölgelendiricisi), yeni ışık/gölge yok, `GORUS` ile yumuşak erime:
- Takla atan akçaağaç yaprakları (`0xc9341c`, `0xec7a1c`, `0xf3b72c`): `akca`, `liman`, `kopru` çevresinde 160 + görüş sınırında 1000.
- İlk kar: yalnız `ayna` ve `akca` sırtlarında 80 seyrek küçük tane (`karYagisi: false`).
- Çağlayan serpintisi: `liman` şelalesi dibinde 3 öbek, `kunduz` ve `ayna` şelalelerinde 1'er küçük öbek.
- Sabah pusu: `kunduz`, `kopru`, `saksi`, `fener` çevresinde 9 alçak, yavaş bant (saydamlık ≤ 0,22).
- Soba dumanı: `liman` 3, `balikci` 2, `kale` 2, `akca` 1 (ince, dümdüz yükselen).
- Yaban kazları (2 × 9 kuşluk V sürüsü, 20–24 m/sn, 90 sn geçiş) + `liman`, `balikci`, `fener` üstünde martılar.

## Ölçümler ve denemeler (2026-12-27)
- **`haritaArac.py satir kanada`:** 18/18 dosya `tamam`, 0 eksik satır.
- **`gecisTesti.mjs kanada kopru`:** 7/7 `GEÇTİ` — liman başlangıcı `(450, -440)` açık suda, küçük/büyük gemi denizin %99,9'una ulaşıyor, `kopru` altından her iki yönde geçiyor, 12 NPC açık suda doğuyor, liman önü 200 m boş.
- **`kalite.py pisen kanada`:**
  - `liman` (4K): `GEÇTİ` (`469 m · 9.9 px/m · netlik 37.8`)
  - `fener` (4K): `GEÇTİ` (`136 m · 11.2 px/m · netlik 44.7`)
  - `tomruk` (2K): `GEÇTİ` (`200 m · 10.6 px/m · netlik 35.3`)
  - Toplam doku yükü: **533 MB** (sınır ≤ 540 MB), tüm adalar 9,9–11,7 px/m (≥ 9,2).
  - **Not (4K engeli):** Google Flow'un `4K Upscaled` servisi (`LcEY2c`) bu oturumda `PUBLIC_ERROR_UNUSUAL_ACTIVITY_TOO_MUCH_TRAFFIC` hatası verdiği için kalan 9 büyük ada (`akca`, `kopru`, `ayna`, `sedir`, `kunduz`, `balikci`, `kale`, `kizilcik`, `saksi`) ve `kayalar` orijinal 2K (`2048×2048` / `2720×1530`) olarak pişirildi; bu 9 adada pişen netlik 11,5–24,6 (ortalama 22,9) çıktı. Flow 4K indirimi açıldığında yalnızca o 9 dosya `secenekler/kanada/ham/` içine 4K olarak konup `kuzeyHazirla.py` + `pisir.html?harita=kanada` tekrar çalıştırılabilir.
- **`npm run check`:** yalnız mevcut 5 taban hatası (0 yeni hata).
- **`npm run build`:** istemci + sunucu (`tsc`) hatasız derlendi.
- **Canlı tarayıcı (`?harita=kanada`):** 112–117 FPS, %6–7 GPU, 150–152 MB RAM, 37–52 çizim çağrısı, köprü üst katmanı gemi yelkenlerini örtüyor, Endülüs ve Santorini geçişleri hatasız.

## Kalanlar
- Kendi gemi filosu yok (geçici Santorini Beyaz Filosu kullanılıyor).
- Flow 4K upscaler yoğunluk engeli kalktığında 9 büyük adanın (`akca`, `kopru`, `ayna`, `sedir`, `kunduz`, `balikci`, `kale`, `kizilcik`, `saksi`) 4K indirilip yeniden pişirilmesiyle pişen netlik ortalaması 36+ üzerine çıkarılabilir.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `kaynak/kanada/ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`. 8. kule yeri Flow çiziminde kanal ağzındaki kulenin hemen arkasındaydı; güney burnuna taşındı.
