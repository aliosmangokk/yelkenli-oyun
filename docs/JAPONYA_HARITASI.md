# Japonya · Kiraz Denizi

**Durum (2026-12-27):** oyuna eklendi, kod `japonya`, `durakNo: 11` (ekranda `6. Harita · Su Hisarı & Beş Kemer Boğazı`), girişi açık, görevsiz. Deneme: `?harita=japonya` veya `[M]` atlası. Yerel çalışma alanında; commit ve push yapılmadı.

## Tasarım kararları ve kullanıcı revizesi
İlk liman önizlemesinden sonra kullanıcının geri bildirimiyle bütün adalara başından şu çizgi uygulandı:
- **Doğal, büyümüş kıyı çizgisi:** mekanik/geometrik değil, dalgayla oyulmuş kayalık koylar, eğimli yamaçlar ve organik kasaba sokakları.
- **Doygun renkler:** soluk pastel yerine sıcak koyu pembe kiraz çiçekleri (`#E27A9C`–`#B94A72`) ve koyu mavi-yeşil kara çamlar (`#1F4A38`).
- **1650 Yelken Çağı atmosferi:** limanda ve köylerde yaşanmış ahşap iskeleler, tersane kızakları, halat/fıçı yığınları ve klasik siyah-gri kiremit çatılar.

## Deniz ve ışık reçetesi (`client/src/render/camDenizi.js` → `JAPONYA_HAVA`)
| | Değer |
|---|---|
| Işık yönü | Soldan ve hafif alttan (`sahne.js` → `GUNES`) |
| Güneş | `0xfff0e4`, güç `1.48` |
| Gök / zemin | `0xe8edf4` / `0x32505f`, güç `0.88` |
| Güneşli / gölge çarpanı | `[1.10, 1.075, 1.05]` / `[0.86, 0.88, 0.905]` |
| Bulut | eşik `[0.54, 0.80]`, ölçek `0.0056`, rüzgâr `[2.4, 1.0]` |
| Deniz (oyun) | koyu `rgb(22,60,82)`, açık `rgb(32,78,100)`, sığ `rgb(70,146,148)` |
| Sis | `sisSu: [46,84,104]`, `sisHava: [112,126,144]` |
| Ada kaynak deniz tonu | `DENIZ=42,76,98` (`#2A4C62`) |
| Derinlik geçişi | `orta: [40,104,122]`, `sig: [72,144,146]`, genişlik `48 m`; tüm 21 ada/kaya `dik` listesinde (turkuaz halka yok) |

## Yerleşim (`pisir.js` → `JAPONYA`, 17 özgün resimden 21 ada/kaya)
| Yer | Ne için |
|---|---|
| **Su Hisarı Limanı (`liman`)** (kuzey, `-90, -600`, 445 m) | Başlangıç ve güvenli liman; üç yandan sarılı iç havuz, 3 katlı beyaz-siyah hisar ve tersane; liman önü 200 m boş |
| **Orta açık su** (`0, -100` çevresi) | Açık savaş suyu ve gözlü/fırkateyn devriye koridoru |
| **Beş Kemer Boğazı (`bogaz`)** (kuzeydoğu, `430, -430`, 340 m) | Altından küçük ve büyük gemilerin iki yönde geçebildiği beş kemerli dar boğaz (`bogaz_ust.webp` üst katman, `gecitYari: 58`) |
| **Kiraz Vadisi (`kiraz`)** (kuzeybatı, `-600, -330`, 310 m) | İmza doğa adası; pembe kiraz örtüsü, şelaleli dere ağzı ve suya akan yaprak suyu |
| **Kayıkhane Koyu (`kayikhane`)** (güneybatı, `-480, 440`, 235 m) | Hilal koyu saran ahşap kayıkhaneler ve açık ağzı olan sığınak |
| **Saz Çatılı Köy (`gassho`)** (batı, `-650, 60`, 240 m) | Dik saz çatılı çiftlik evleri, pirinç tarlaları, değirmen ve ocak dumanları |
| **Bambu ve Şemsiye (`semsiye`)** (doğu, `660, -60`, 215 m) | Bambu ormanı içinde renkli yağlı kâğıt şemsiyelerin kurutulduğu atölye köyü |
| **Çamlı Adacıklar (`matsu`)** (orta-güney, `20, 380`, 210 m) | 9 beyaz taş adacık, dar su geçitleri ve su altı kayalıkları; üstünde turna çifti |
| **Morsalkım Bahçesi (`morsalkim`)** (güney, `-90, 690`, 235 m) | Mor salkım çardakları, davul köprülü gölet ve taş rıhtım; üstünde turna çifti |
| **Dumanlı Dağ (`yanardag`)** (güneydoğu, `610, 380`, 330 m) | Kraterinden ince duman yükselen pusula yanardağı, lav akıntısı ve kolza/mandalina terasları |
| **Kaplıca Koyağı (`kaplica`)** (güneydoğu, `330, 690`, 190 m) | Sedir ormanı içinde buharı tüten süt mavisi kademeli kaplıca havuzları ve ahşap han |
| **Kiraz Gemisi (`gemi`)** (orta-batı, `-330, 190`, 120 m) | Kum adacığında karaya oturmuş kargo gemisi ve güvertesinden büyümüş tek dev kiraz ağacı |
| **6 özgün kaya + 4 aynalı kaya** (`camkaya`, `ikizkaya`, `kirazkaya`, `bazalt`, `fenertas`, `yosunkaya`) | Açık denizde yön bulma ve manevra kayaları (`dik: 36`) |

## Hava ve canlılık (`client/src/render/japonyaAtmosfer.js`)
Tamamı ekran kartında (köşe gölgelendiricisi), toplam **6 çizim**, çizim sırası `5.1–5.4` (köprü üstü, bulut gölgesi ve sis altı), tüm parçalar görüş sınırında (`GORUS`) yumuşakça erir:
1. **Kiraz yaprakları:** `kiraz` (150), `liman` (60), `gemi` (30) ve görüş sınırı halkası (`SINIR`, 1100 yaprak; `#f0a9be`, `#f8d3dc`, `#d9708f`).
2. **Rüzgâr nefesi:** 40 saniyede bir 6 saniyelik yumuşak esinti (hız 1,8×'e çıkar ve yatışır; saat integralinden hesaplandığı için sıçrama yok).
3. **Yaprak suyu:** `kiraz` dere ağzından (120) ve `gemi` yanından (40) su yüzeyinde çok yavaş açılan yapraklar, kıyıdan 70 m sonra erir.
4. **Duman & buhar:** `yanardag` kraterinden 12 öbek pusula dumanı, `kaplica` havuzlarından 10 öbek ince buhar, `liman` ve `gassho` bacalarından ikişer ince duman.
5. **Turna çifti (gölge + kuş):** `gassho`, `morsalkim`, `matsu` üstünde 3 çift (6) beyaz Japon turnası (`14,6–16,4 m/sn`).

## Ölçümler (2026-12-27)
### Pişen kalite (`kalite.py pisen japonya`) — 11/11 GEÇTİ
- **Ortalama netlik:** `37.2` (hedef ≥ 36)
- **Toplam doku yükü:** `460 MB` (sınır ≤ 540 MB)
- **Ölçek (`px/m`):** tüm adalar `9.7–12.5 px/m` (sınır ≥ 9.2)

| Ada | Genişlik | px/m | Pişen netlik | Ham `kalite.py ham` notu |
|---|---|---|---|---|
| `liman` | 471 m | 9.8 | 42.2 | GEÇTİ (`netlik 39.09`, `pus 92`, `yan 15`) |
| `kiraz` | 312 m | 11.2 | 37.9 | `netlik 39.38`, `pus 105` (su tonu `kuzeyHazirla.py` ile `[42,76,98]`'e düzlendi) |
| `bogaz` | 339 m | 11.3 | 31.9 | `netlik 32.62`, `pus 103`, `yan 17` (`pisir.js` `keskin: 0.95`) |
| `gassho` | 254 m | 10.6 | 41.5 | `netlik 31.78`, `pus 98` |
| `kayikhane` | 242 m | 12.5 | 41.1 | `netlik 35.41`, `pus 107` |
| `matsu` | 244 m | 11.1 | 32.3 | `netlik 28.98`, `pus 115`, `tasma 5.1%` |
| `morsalkim` | 250 m | 10.5 | 47.3 | `netlik 38.14`, `pus 103`, `yan 16` |
| `yanardag` | 362 m | 10.2 | 31.7 | `netlik 28.06`, `pus 90` (`pisir.js` `keskin: 1.1`) |
| `kaplica` | 219 m | 9.7 | 34.4 | `netlik 29.11`, `pus 100` |
| `semsiye` | 232 m | 10.4 | 38.4 | GEÇTİ (`netlik 31.58`, `pus 89`, `yan 14`) |
| `gemi` | 146 m | 10.3 | 30.8 | `netlik 19.78`, `pus 74`, `yan 2` (geniş kumluk/su payı; `pisir.js` `keskin: 1.15`) |

> **Ham ölçüm şeffaflık notu:** `kalite.py ham` ham görsellerde üst su parıltısı (`pus > 95`) veya yumuşak kül/kum yüzeyi nedeniyle yalnız `liman` ve `semsiye` için doğrudan `GEÇTİ` verdi. `kuzeyHazirla.py` ile tüm kaynakların suyu `[41–42, 75–77, 97–98]` tonuna düzlendi, `maske_kontrol.jpg` ve `olcek_kiyas.jpg` gözle doğrulandı ve son oyuna giren dokular `kalite.py pisen japonya` testinden **11/11 GEÇTİ** (ortalama `37.2`, `460 MB`).

### Otomatik testler, derleme ve canlı deneme
- `haritaArac.py satir japonya`: 18/18 dosya **tamam** (0 eksik).
- `gecisTesti.mjs japonya bogaz`: **7/7 GEÇTİ** — liman başlangıcı `(-90, -450)` suda, küçük ve büyük gemi denizin `%99.9`'una ulaşıyor ve `bogaz` köprüsünün altından geçiyor, 12 NPC açık suda doğuyor, liman önü 200 m boş.
- `npm run check`: **44 GEÇTİ · 5 HATA** (önceki tabanla aynı, yeni hata yok).
- `npm run build` (`build:client` + `build:server`): **hatasız geçti**.
- Canlı tarayıcı denemesi (`http://localhost:5173/?harita=japonya`):
  - FPS: Japonya **120–121 FPS**, Endülüs **120 FPS** (aynı düzeyde).
  - Harita geçişi: `japonya` → `endulus` → `cam` → `baharat` → `karayip` → `map3` → `japonya` sorunsuz, yeni konsol hatası yok.
  - `bogaz` köprü altı: 23/23 nokta açık, gemi köprünün altında suyun üstünde çiziliyor.
  - Liman ekranı (`Su Hisarı Limanı`, 🌸), `[M]` Dünya Haritası, mini harita ve bölge adı doğrulandı.

## Kalanlar
- **kendi gemi filosu yok:** Şimdilik geçici olarak Santorini Beyaz Filosu'nun 12 gemisi (4 Gözcü, 4 Fırkateyn, 3 Kalyon, 1 Talos) Endülüs değerleriyle yer alır. Japonya'ya özgü filo ayrı iş olarak kullanıcı onayıyla tasarlanacaktır.
- Görev, özel eşya ve yeni mekanik eklenmedi.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `kaynak/japonya/ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
