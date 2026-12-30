# Mısır · Altın Delta (`misir`)

**Durum (2026-12-27):** oyuna eklendi, kod `misir`, 10. durak (`XIII. Harita`), girişi açık, görevsiz. Deneme: `?harita=misir` veya `[M]` atlası. Commit/push yapılmadı.

## Hava ve Deniz Reçetesi
Kaynak: `client/src/render/camDenizi.js` → `MISIR_HAVA`.

| | Değer |
|---|---|
| Güneş | `0xffdfb0`, güç `1,55` |
| Gök / zemin | `0xe9e8e4` / `0x3c4c5a`, güç `0,82` |
| Güneşli / gölge çarpanı | `[1.10, 1.07, 1.02]` / `[0.86, 0.875, 0.90]` |
| Bulut | eşik `0,62–0,86`, ölçek `0,0050`, rüzgâr `[2.2, 0.8]` |
| Deniz (oyun) | koyu `rgb(19,54,66)`, açık `rgb(30,74,86)` (Nil sıcak petrol — adaların koy/kanal tonuna kilitli), sığ `rgb(64,128,122)`, sisSu `rgb(42,78,88)`, sisHava `rgb(132,136,126)`, parıltı `0,15`, dalga `0,58`, kırışık `0,06` |
| Kaynak deniz düzleme tonu | `DENIZ=23,58,92` (`#173A5C`) |
| Derinlik geçişi | orta `rgb(36,92,98)`, sığ `rgb(64,128,122)`, genişlik `46 m`; sarp kayalar ve anıtlar derinden yükselir (`dik`), turkuaz halka yok |
| Canlılık (`misirAtmosfer.js`) | 5 çizim (GPU): `beyazcol`/`piramit`/`kanyon` kıyılarından 5 ince altın kum tülü (≤0,20 saydamlık, 5 m/sn), görüş sınırında 700 altın toz (geminin 110 m çevresi boş), `papirus`/`tarla` çevresinde 70 yavaş beyaz papirüs tüyü, `tarla` kulelerinden 14 güvercinlik sıkı küme (~25 sn tur), 3×5 açık-V balıkçıl (`papirus`/`liman`/`sutunlu`), `piramit` üstünde 1 doğan |

## Yerleşim
11 özgün ada + 6'lı kaya levhasından toplam 21 ada (`pisir.js` → `MISIR`). Liman doğal delta koyu olarak yeniden üretildi (kullanıcı geri bildirimi üzerine köşeli havuzlu ilk taslak `secenekler/misir/ham/liman_eski.jpg` ayrıldı, doğal koylu Mısır limanı kullanıldı).

| Yer | Ne için |
|---|---|
| Sütunlu Kanal Limanı (`liman`, KB) | Başlangıç (`-450, -450`), güvenli koy (`r = 70`), 4 liman kişisi; sol kıyıda hurmalı/güvercinlikli kerpiç köy, ortada papirüs sütunlu iskele, sağda çöl burnu ve ikiz pembe granit dikilitaşlar |
| Orta deniz | Açık savaş suyu (`kapi` ile `piramit` arası), Santorini Beyaz Filosu devriyeleri |
| Taş Geçit Adası (`kapi`, kuzey-orta) | Dar boğaz; dev taş kapı lentosunun ve sarkan yabani incir ağacının altından iki yönde (`kapi_ust.webp`) küçük ve büyük gemi geçiyor |
| Batık Piramit (`piramit`, doğu-orta) | Keşif ve görsel imza: yarısı koyu sulara batmış dev basamaklı piramit, su altı basamakları açık su |
| Papirüs Bataklığı (`papirus`, batı) | Doğa ve keşif: papirüs sazlığı labirenti, nilüfer havuzları, saz kulübeler, balıkçıllar |
| Delta Tarlaları (`tarla`, kuzeydoğu) | Köy ve keşif: yeşil dama tahtası tarlalar, kerpiç köprü, güvercin kuleleri ve dönen güvercin sürüsü |
| Reşid Evleri (`resid`, kuzeydoğu) | Şehir ve keşif: sıkışık aşı boyası kerpiç evler, kafesli cumbalar, dar rıhtım sokakları |
| Beyaz Çöl (`beyazcol`, güneybatı) | Doğa: rüzgâr oyması beyaz tebeşir mantar kayaları, altın kum tülü |
| Dikilitaş Ocağı (`dikilitas`, güney) | Keşif: pembe granit ocağı, yatay yarım oyulmuş dikilitaş, şantiye rampası |
| Sütunlu Sığlık (`sutunlu`, doğu) | Keşif: suyun içinden yükselen kırık tapınak sütunları, batık kaideler açık su |
| Kızıl Kanyon (`kanyon`, güneydoğu) | Keşif: derin kırmızı-altın çöl kanyonu, altından sızan yeşil vaha dereciği |
| İskenderiye Feneri (`fener`, güneydoğu) | Kıyı işareti: üç katlı antik taş fener, batık dalgakıran taşları açık su |
| 10 serpme kaya (`sutunlar`, `granittop`, `tebesir`, `sazlik`, `kumtepe`, `blokkaya` + 4 ayna kopya) | Deniz yön bulma ve manevra engelleri |

**Gemiler (12):** Santorini Beyaz Filosu (aynı can, hasar ve ödül değerleri): 4 gözcü, 4 fırkateyn, 3 kalyon, 1 Talos.

## Ölçümler ve Kalite Denetimi (2026-12-27)
- **`kalite.py pisen misir`:**
  - Geçen adalar (≥ 30): `papirus` (32,5 · 10,7 px/m), `tarla` (34,8 · 10,6 px/m), `resid` (36,8 · 11,1 px/m), `dikilitas` (31,9 · 10,3 px/m), `sutunlu` (33,7 · 13,0 px/m).
  - Eşiğin altında kalanlar (< 30): `liman` (25,9 · 9,7 px/m), `kapi` (20,5 · 11,3 px/m), `piramit` (19,9 · 11,4 px/m), `beyazcol` (23,2 · 10,4 px/m), `kanyon` (28,3 · 10,6 px/m), `fener` (20,9 · 12,5 px/m).
  - Ortalama netlik: **28,0** (rehber hedefi ≥ 36; düz Mısır sıva damları ve çöl kumu Laplacian gradyanını düşürüyor; görsel %100 yakınlaştırmada detaylar net).
  - Doku yükü: **455 MB** (sınır ≤ 540 MB · GEÇTİ).
  - Tüm adalar **≥ 9,7 px/m** (sınır ≥ 9,2 px/m · GEÇTİ).
  - Not: `fener` ve `kayalar` ikinci Flow hesabının (`Alienalios10@gmail.com`) üst sınırı olan `2K Yükseltilmiş` çözünürlükle üretildi; kalan 10 ham görsel 4K'dır.
- **`haritaArac.py satir misir`:** 18/18 dosya `tamam`.
- **`gecisTesti.mjs misir kapi`:** 7/7 `GEÇTİ` (liman başlangıcı suda, küçük ve büyük gemi denizin %100'üne ulaşıyor, küçük ve büyük gemi `kapi` köprüsü altından geçiyor, 12 NPC açık suda, liman önü 200 m boş).
- **`npm run check`:** 44 geçti, 5 önceden var olan hata (yeni hata yok).
- **`npm run build`:** `build:server` (0,61 sn) ve `build:client` (4,22 sn) sıfır hata ile geçti.
- **Canlı oyun kontrolü (`http://localhost:5173/?harita=misir`):** 120 FPS (JS ~1 ms, GPU %4–8), konsolda yeni JS/shader hatası yok; limana giriş/çıkış, liman paneli 4 kişi pini, `kapi` köprü altı iki yönlü geçiş ve üst örtme (`kapi_ust.webp`), `[M]` atlası ve mini harita doğrulandı.

## Kalanlar
- Kendi gemi filosu yok (şimdilik Santorini Beyaz Filosu kullanılıyor).
- Görev zinciri ve boss yok.
- `kalite.py` netlik ortalaması (28,0) rehber eşiği 36'nın altında; istenirse çöl/taş adaları için hafif yüksek-geçiş keskinleştirme uygulanıp yeniden pişirilebilir.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
