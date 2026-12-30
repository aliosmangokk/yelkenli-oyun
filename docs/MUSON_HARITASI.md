# Muson Adaları — bereket

**Durum (2026-12-28):** oyuna eklendi, kod `muson`, `durakNo: 15` (alt başlık: `14. Harita · Yüzen Pazar & Yaşayan Köprü`), girişi açık, görevsiz. Deneme: `?harita=muson` veya `[M]` atlası.

## Tema ve hava reçetesi
Muson yağmurunun dindiği ilk dakika: ıslak yapraklar, ince şelaleler, boynuz uçlu siyah palmiye lifi ve altın saz çatılar, ayaklı evler, alev ağacı (`#E2602A`), bungur (`#B45FA8`) ve frangipani (`#F6E9B8`).

| | Değer |
|---|---|
| Işık yönü | Soldan ve hafif alttan (oyunun gemi güneşi, `sahne.js` → `GUNES`) |
| Güneş | `0xfff1d8`, güç 1,48 |
| Gök / zemin | `0xe2ece8` / `0x2c4e48`, güç 0,90 |
| Güneşli / gölge çarpanı | `1,10 · 1,09 · 1,03` / `0,83 · 0,87 · 0,87` |
| Bulut | eşik `0,46–0,74`, ölçek `0,0058`, rüzgâr `4,4 · 1,6` |
| Deniz (oyun) | koyu `rgb(18,78,80)`, açık `rgb(28,98,98)`, sığ `rgb(70,162,146)` |
| Ada kaynak deniz tonu | `DENIZ=31,100,100` (`#1F6464`) |
| Derinlik geçişi | orta `rgb(40,122,116)`, sığ `rgb(72,158,142)`, genişlik 54 m; 22 ada ve kaya `MUSON_HAVA.derinlik.dik` içinde kayıtlı |
| Harita rengi / simge | `#8fdcc0` / 🌴 |

Kaynak: `client/src/render/camDenizi.js` → `MUSON_HAVA`, `client/src/render/musonAtmosfer.js` (6 GPU-instanced çizim, `renderOrder` 5,15–5,4, `GORUS` sınırı içinde: 210 sn'de bir 35 sn şimşeksiz ılık sağanak + deniz damla halkaları, 10 yağmur sonrası buğu öbeği `≤ 0,24`, 110 ada + 800 görüş sınırı çiçek yaprağı, 5 şelale serpintisi, `yesilkaya` ve `liman` kayasında 12 hızlı kırlangıç `28–34 m/sn`).

## Yerleşim
12 özgün 4K ada/liman resmi ve 1 adet 6'lı kaya sayfasından toplam **22 ada** (`pisir.js` → `MUSON`).

| Yer | Ne için |
|---|---|
| Yüzen Pazar Limanı (`liman`, batı) | Başlangıç; dev yeşil kaya altında üç yandan sarılı sakin iç havuz, önü 200 m açık |
| Orta göbek | Açık savaş suyu |
| Yaşayan Kök Köprü (`kokkopru`, kuzey orta) | Dolambacın kapısı; küçük ve büyük gemi altından iki yönde geçer (`kokkopru_ust.webp`) |
| Pirinç Terasları – Boynuz Çatılı Köy – Yeşil Kayalar (doğu) | Dar su yolları, pusu ve kaçış |
| Gizli Lagünlü Yeşil Kayalar (`yesilkaya`) | Keşif; iki oyuk kayanın içindeki kapalı yeşim lagünler |
| Deniz Göçebeleri (`gocebe`) ve Kumsal Tersanesi (`pinisi`, güney) | Kara az, ufuk geniş; su altı mercan bahçesi |
| Porselen Batığı (`porselen`, batı orta) | Yol üstünde su altı batık ve çömlek hazine izi |
| Üç Renkli Göller (`gol`), Köklerin Tuttuğu Saray (`kokev`), Çiçek Şelalesi (`cicek`), Baharat Bahçesi (`muskat`) ve 10 küçük kaya | Yön bulma, keşif ve çevresel çeşitlilik |

## Üretim ve ölçümler (2026-12-28)
- **Resimler:** Google Flow (`av.aliosmangokk@gmail.com` · Nano Banana 3 · 4K indirme). `liman` 21:9 (`6122×2624`), 11 ada 1:1 (`4096×4096`), `kayalar` 16:9 (`5440×3060`).
- **Ham ölçüm (`kalite.py ham --deniz 31,100,100`):**
  - Doğrudan `GEÇTİ`: `teras` (netlik 30,1), `boynuz` (netlik 30,1).
  - Sınırda / koyu orman kaynaklı uyarı alanlar (kabul edildi, eşikler değiştirilmedi): `liman` (kullanıcı onayladı; netlik 30,35, parlak 77,0), `kokkopru` (netlik 31,1, parlak 69,5), `muskat` (netlik 31,6, parlak 73,2), `cicek` (netlik 29,9, parlak 74,4, deniz farkı 36), `yesilkaya` (netlik 27,4, pus 97, parlak 70,0), `gocebe` (netlik 32,1, kenar %6,8), `pinisi` (netlik 29,0), `kokev` (netlik 28,5, parlak 69,7), `gol` (netlik 24,9, yan 31, parlak 70,3), `porselen` (netlik 22,6 — küçük kum adacığı + su altı batık). `kuzeyHazirla.py` tüm deniz kenarlarını `[30–33, 98–103, 98–101]` bandına eşitledi.
- **Maskeler:** `liman` ve `teras` Flow maskesi; kalan 10 ada ve `kayalar` `kizilMaske.py` yöntemiyle (kızıl oranı + GrabCut) piksel-kesin üretilip `secenekler/muson/maske_kontrol.jpg` üzerinde gözle doğrulandı. `kopru_kokkopru.png` (%1,24 alan) köprü açıklığına göre kesilip `kopru_kontrol.jpg` ile doğrulandı.
- **Pişen harita (`kalite.py pisen muson`) — TAMAMI GEÇTİ:**

| Ada | En (m) | px/m | Netlik | | Ada | En (m) | px/m | Netlik |
|---|---|---|---|---|---|---|---|---|
| `liman` | 489 | 9,5 | 39,2 | | `yesilkaya` | 232 | 11,6 | 40,4 |
| `kokkopru` | 365 | 9,4 | 39,6 | | `cicek` | 257 | 11,0 | 45,1 |
| `teras` | 289 | 10,9 | 39,5 | | `gocebe` | 234 | 12,6 | 45,0 |
| `gol` | 314 | 9,4 | 37,4 | | `pinisi` | 243 | 11,1 | 46,4 |
| `kokev` | 225 | 11,0 | 45,1 | | `muskat` | 197 | 10,8 | 43,2 |
| `boynuz` | 250 | 11,0 | 44,9 | | **Ortalama** | — | ≥ 9,4 | **42,3** |

- **Toplam doku yükü:** `461 MB` (sınır 540 MB).
- **`haritaArac.py satir muson`:** 18/18 dosya tamam, 0 eksik.
- **`gecisTesti.mjs muson kokkopru`:** 7/7 **GEÇTİ** (liman başlangıcı `(-560, -180)` suda, küçük ve büyük gemi denizin `%100,0`'üne ulaşıyor ve `kokkopru` altından geçiyor, 12 gemi açık suda doğuyor, liman önü 200 m boş).
- **`npm run check`:** 44 geçti, 5 hata (başlangıçtaki bilinen 5 hata; yeni hata yok).
- **`npm run build`:** istemci (`vite build`) ve sunucu (`tsc -p tsconfig.server.json`) hatasız derlendi.
- **Canlı oyun doğrulaması (`http://localhost:5173/?harita=muson`):** 121–129 FPS, 126–142 MB RAM, %7–9 GPU, 52–75 draw call; Endülüs ve Santorini geçişleri hatasız, liman panelinde 4 kişi doğru iskele/tersane noktalarında, sağanak/yaprak/şelale serpintisi/kırlangıç çalışıyor.

## Kalanlar
- **kendi gemi filosu yok** (geçici olarak Santorini Beyaz Filosu'nun 12 gemisi kullanılıyor: 4 gözcü, 4 fırkateyn, 3 kalyon, 1 Talos).
- `kalite.py ham` adımında ıslak tropik ormanın doğal koyuluğu (`parlak` 69–77 < 78) ve birkaç sınır uyarısı ham resimlerde kaldı; pişirmede (`kalite.py pisen muson`) tüm 11 büyük ada 37,4–46,4 netlik ve 42,3 ortalama ile geçti.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `kaynak/muson/ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
