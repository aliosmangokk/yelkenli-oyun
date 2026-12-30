# Sibirya · Buz Kapısı Denizi

**Durum (2026-12-27):** oyuna eklendi, kod `sibirya`, `durakNo: 13` (ekranda **7. Harita**), girişi açık, görevsiz. Deneme: `?harita=sibirya` veya `[M]` atlası. Commit ve push yapılmadı.

## Hava reçetesi
Altın sonbahar karaçamları, kızıl tundra çalıları ve don öncesi durgun, koyu soğuk Arktik deniz. Güneş alçak ve sıcak (`0xffe0b4`), gölgeler soğuk ve serin.

| | Değer |
|---|---|
| Işık yönü | Soldan ve alçaktan (`sahne.js` → `GUNES`) |
| Güneş | `0xffe0b4`, güç 1,50 |
| Gök / zemin | `0xdbe5ee` / `0x283843`, güç 0,88 |
| Güneşli alan çarpanı | 1,12 · 1,08 · 1,04 |
| Bulut gölgesi çarpanı | 0,83 · 0,87 · 0,915 |
| Bulut | eşik 0,58–0,84, ölçek 0,0050, hız 2,6 · 0,9 |
| Deniz (oyun) | koyu `rgb(9,32,46)`, açık `rgb(17,46,62)`, sığ `rgb(62,138,146)` |
| Ada resimlerinin düzlendiği ton (kaynak) | `rgb(17,46,62)` (`DENIZ=17,46,62`) |
| Derinlik geçişi | kıyı `rgb(62,134,140)` → orta `rgb(28,76,90)` → açık deniz; genişlik 34 m, bütün 22 ada ve kaya `derinlik.dik` listesinde |

Kaynak: `client/src/render/camDenizi.js` → `SIBIRYA_HAVA`.

## Yerleşim
11 özgün ada + 6 küçük kaya (beşi çevrilerek ikinci kez, toplam 22 kara parçası; `pisir.js` → `SIBIRYA`).

| Yer | Ne için |
|---|---|
| **Buz Kapısı Limanı** (`liman`, güneydoğu: 430, 430) | Başlangıç (`430, 580`), üç yandan sarılı geniş ağızlı koy, kütük rıhtım, palisad ve buza dayanıklı tersane kızağı |
| **Tek Pencere** (`hus`, orta-batı: -120, 20) & çevre açık su | Açık savaş suyu (yaklaşık 240 m yarıçap) ve haritanın kalbi: karanlık suyun ucunda yavaşça soluyan sıcak pencere ışığı ve su yansıması |
| **Taş Kapı** (`kapi`, kuzeydoğu: 440, -430) | Dar boğaz ve altından iki yönde gemi geçen doğal taş kemer (kıyı üstü üst-katman `kapi_ust.webp`) |
| **Uyuyan Yanardağ** (`yanardag`, kuzey: -20, -620) | Haritanın en yüksek zirvesi, krater gölü, uzun yavaş eğilen duman sütunu ve tepesinde süzülen tek kartal |
| **Gayzer Vadisi** (`gayzer`, kuzeybatı: -430, -530) | Turuncu-sarı sıcak su terasları, aralıklı patlayan 3 beyaz buhar sütunu, pusulu kuzeybatı geçidi |
| **Mamut Kıyısı** (`mamut`, batı: -660, -190) | Eriyen permafrost uçurumundan çıkan fildişleri ve mamut kaburgaları, fildişi avcı kulübeleri |
| **Cam Buz Gölü** (`baykal`, güneybatı: -600, 250) | İçinde beyaz kabarcık dizileri ve turkuaz buz sırtı bulunan cam berraklığında donmuş dağ gölü |
| **Kürk Şehri** (`kurk`, güneybatı-güney: -300, 620) | Taşsız kara kütük kalesi, 5 kare kule, oyma renkli pencereler ve kütük rıhtım |
| **Petek Tundra** (`petek`, güney: 120, 720) | Doğal beşgen/altıgen donmuş toprak petekleri ve 14 çadırlı göçebe kampı |
| **Altın Karaçam Koyu** (`karacam`, doğu: 700, 10) | Kıyıdan başlayıp tepeye kadar kıvrılan altın karaçam ormanı ve kızıl çalılıklar |
| **Gök Taşı Çukuru** (`goktasi`, kuzeydoğu köşe: 760, -730) | Dışa doğru ışın gibi devrilmiş gümüş gövdeler ve ortada koyu zümrüt krater gölü; keşif köşesi |
| **6 küçük kaya (11 yerleşim)** | `buzplaka`, `buzyigin`, `sutunkaya`, `karacamkaya`, `disler`, `kaburga` ve çevrilmiş 5 eşleri: yön bulma ve rota kırıcı |

## Hava ve canlılık (`client/src/render/sibiryaAtmosfer.js`)
Tamamı GPU köşe gölgelendiricisi ile 6 çizimde (`renderOrder 5.1–5.4`, yeni ışık/gölge yok, `GORUS` sınırı dışında görünmez):
- **Buz tozu (imza):** Görüş sınırı halkasında ve havada asılı 700 küçük kristal; kar gibi düşmez, güneşe dönünce keskin parlayıp söner.
- **Sıcak pencere ışıkları:** `hus` kulübesinde sıcak pencere ışığı (`0xffc27a`, 8 m, yavaş solur) ve karanlık suda ince titreyen yansıması; `liman` (7) ve `kurk` (6) pencerelerinde daha küçük sıcak ışıklar.
- **Yanardağ dumanı & gayzerler & deniz dumanı:** `yanardag` tepesinden 14 öbekli yavaş eğilen duman; `gayzer` içinde 3 ağızda her 48–62 sn'de bir 6 sn beyaz buhar sütunu; `liman` kanalı, `kapi` ve `baykal` çevresinde 10 alçak deniz dumanı bandı (saydamlık ≤ 0,20).
- **Karaçam iğneleri & kartal:** `karacam`, `liman`, `hus` çevresinde 110 altın karaçam iğnesi; `yanardag` üstünde 13,5 m/sn hızla neredeyse hiç kanat çırpmadan süzülen tek kartal + gölgesi.

## Üretim ve ölçümler (2026-12-27)
- **Ham görseller:** Google Flow Nano Banana 3 ile üretildi; `liman` (6122×2624, 4K), `baykal`, `kapi`, `karacam`, `petek`, `gayzer`, `kurk`, `yanardag` ve `kayalar` (6 kaya) 4K olarak indirildi. Son 3 adada (`mamut`, `hus`, `goktasi`) Flow'un `4K Upscaled` uç noktası IP genelinde hız sınırına (`PUBLIC_ERROR_UNUSUAL_ACTIVITY_TOO_MUCH_TRAFFIC`) takıldığı için bu 3 ada Nano Banana 3 özgün 2K (`2048×2048`) olarak indirildi; pişirme sonunda tümü ≥ 9,2 px/m ve ≥ 34 netlik ile `kalite.py pisen` eşiğini geçti.
- **Ölçek ayarı:** `olcek_kiyas.jpg` incelemesinde `mamut` kulübeleri ilk pişirmede diğer adalara göre iri göründüğü için `mamut` genişliği 295 m'den 195 m'ye (`px: 2176`, `keskin: 1.4`) çekildi; bütün adalarda ev ve ağaç ölçeği eşitlendi.
- **Pişirme kalitesi (`kalite.py pisen sibirya`):** 11/11 ada GEÇTİ · **Ortalama netlik 42,2** (hedef ≥ 36) · **Doku yükü 431 MB** (sınır ≤ 540 MB).
  - `liman` 459 m (10,1 px/m, netlik 36,4) · `karacam` 337 m (9,5 px/m, 31,2) · `kapi` 360 m (9,5 px/m, 36,8) · `yanardag` 383 m (9,8 px/m, 32,9) · `gayzer` 254 m (10,0 px/m, 50,6) · `mamut` 234 m (9,2 px/m, 34,2) · `baykal` 268 m (10,9 px/m, 47,9) · `kurk` 277 m (10,5 px/m, 45,8) · `petek` 280 m (10,0 px/m, 44,9) · `goktasi` 216 m (9,4 px/m, 52,4) · `hus` 148 m (9,9 px/m, 51,5).
- **Geçiş ve doğma testleri (`gecisTesti.mjs sibirya kapi`):** 7/7 GEÇTİ — liman başlangıcı `(430, 580)` açık suda; küçük gemi denizin %99,9'una, büyük gemi %100,0'ına ulaşıyor; hem küçük hem büyük gemi `kapi` doğal taş kemerinin altından geçiyor; 12 NPC açık suda doğuyor; liman önü 200 m boş.
- **Satır kontrolü (`haritaArac.py satir sibirya`):** 18/18 dosya tamam (0 eksik satır).
- **Canlı performans (görünür pencere, 30 kare ortalaması):** Sibirya **121 FPS** (49 çizim) · Endülüs **112 FPS** (63 çizim). Liman paneli, `[M]` Dünya Haritası, mini harita, bölge adı ve diğer haritalara (`endulus`, `cam`, `baharat`, `karayip`, `map3`) geçişler sıfır yeni JS hatasıyla doğrulandı.
- **`npm run check`:** 44 GEÇTİ · 5 HATA (taban ile aynı, yeni hata yok). `npm run build` (client + server) hatasız.

## Kalanlar
- **kendi gemi filosu yok** (şimdilik Santorini Beyaz Filosu'ndan 12 gemi aynı can, hasar ve ödül değerleriyle geçici olarak kullanılıyor; Sibirya'ya özgü filo ayrı iştir).
- `mamut`, `hus` ve `goktasi` ham görselleri Flow'un 4K büyütme hız sınırı nedeniyle özgün 2K olarak indirildi (oyun içi piksel/metre ve netlik eşiklerini geçti, ancak 4K ham arşiv istenirse hız sınırı açıldığında bu 3 dosya 4K olarak tekrar indirilebilir).

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `kaynak/sibirya/ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
