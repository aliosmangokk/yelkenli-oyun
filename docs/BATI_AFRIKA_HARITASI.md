# Batı Afrika · Baobab Kıyısı — akşam üstü sıcak güneş

**Durum (2026-12-27):** oyuna eklendi, kod `afrika`, 12. durak (`XII. Harita`), girişi açık, görevsiz. Deneme: `?harita=afrika` veya `[M]` atlası. Commit/push yapılmadı.

## Hava reçetesi
Batı Afrika kıyısı (Mali/Senegal/Gana/Benin esinli): kızıl laterit toprak, ihtiyar baobablar, kerpiç toron kuleler ve koyu yeşilimsi petrol deniz.

| | Değer |
|---|---|
| Işık yönü | Soldan ve hafif alttan (oyunun gemi güneşi, `sahne.js` → `GUNES`) |
| Güneş | `0xffdcae`, güç 1,52 |
| Gök / zemin | `0xe8e6de` / `0x40483e`, güç 0,86 |
| Güneşli alan çarpanı | 1,11 · 1,075 · 1,01 |
| Bulut gölgesi çarpanı | 0,85 · 0,87 · 0,875 |
| Bulut | eşik 0,56–0,84, ölçek 0,0054, rüzgâr 3,0 · 1,1 |
| Deniz (oyun) | koyu `rgb(22,66,72)`, açık `rgb(34,86,90)`; sığ `rgb(112,142,104)`, sis su `rgb(62,94,92)`, sis hava `rgb(142,128,106)` |
| Ada resimlerinin düzlendiği ton (kaynak) | `rgb(38,82,84)` (`#265254`) |
| Derinlik geçişi | kıyı `rgb(110,138,102)` → orta `rgb(56,108,98)` → açık deniz; genişlik 60 m, sarp kayalarda dar (`hava.derinlik.dik`) |

Kaynak: `client/src/render/camDenizi.js` → `AFRIKA_HAVA`.

## Hava ve canlılık (`client/src/render/afrikaAtmosfer.js`)
5 çizim çağrısı (GPU tabanlı, köprü üstü `5.1–5.4`, bulut gölgesi ve sis altı, `GORUS` sınırı ile sisin ötesinde tamamen gizli):
- **Bakır akşam tozu (imza) & kapok tüyü (görüş sınırı):** 650 zerre; yakın çevre tamamen temiz kalır, ufka doğru belirginleşir.
- **Alev çiçeği & kapok tüyü:** `alev` 80 + `liman` 20 turuncu yaprak (`#E8602A`), `kapok` 60 yavaş beyaz kapok tüyü (`#F2EFE6`).
- **Ocak dumanı:** `liman` 2, `altin` 1, `boyali` 1 ince odun dumanı.
- **Pelikanlar:** 3 grup × 4 büyük kuş (`liman`, `gelgit`, `kabuk`), suya yakın, 13–16 m/sn, uzun süzülüş + deniz gölgeleri.
- **Arıkuşu sürüsü:** `baobab` (5) ve `kuleler` (5) üstünde 10 küçük hızlı turkuaz-kızıl kuş.

## Yerleşim
17 özgün kaynaktan (1 liman + 10 ada + 6 küçük kaya, 4 kaya çevrilerek ikinci kez) toplam 21 ada (`pisir.js` → `AFRIKA`).

| Yer | Ne için |
|---|---|
| Nehir Ağzı Limanı (`liman`, kuzeydoğu) | Başlangıç, üç yandan saran korumalı lagün, dev baobab, oymalı kano kızakları ve 4 liman kişisi |
| Toron Köprüsü (`kopru`, kuzey orta) | İki kerpiç toron kule arasındaki köprü; altından küçük ve büyük gemi iki yönde geçer (`kopru_ust.webp`) |
| Baobab Ormanı (`baobab`, kuzeybatı) | Kırmızı laterit üstünde dev baobablar, toplantı oyuğu, alev ağaçları; arıkuşları |
| Gelgit Ağı (`gelgit`, doğu) | Yukarıdan dev bir ağaca benzeyen mangrov delta kanalları, beyaz tuz aynaları ve kazık evler |
| Altın Pazarı (`altin`, batı) | Eş merkezli altın-aşıboyası pazar halkaları, toronlu büyük kerpiç cami ve merkez baobab |
| Kabuk Adası (`kabuk`, orta doğu) | Sedef beyazı kabuk sokaklar, su üstünde 15 kazıklı tahıl ambarı ve su altı kabuk yamacı (`sol: [170, 340]`) |
| Boyalı Avlular (`boyali`, orta batı) | Tiébélé geometrik desenli toprak avlular, konik damlı kulübeler ve baobab gölgeleri |
| Çivit Kuyuları (`civit`, güneydoğu) | Kano tarzı yüzlerce çivit boya kuyusu ve kuruyan mavi kumaş şeritleri |
| Alev Ağaçları Tepesi (`alev`, güneybatı) | Turuncu-kızıl alev ağaçlarıyla kaplı tepe, kızıl laterit falez, şelale gölü ve merdivenli gözcü kulübesi |
| Dev Kapok (`kapok`, güney orta) | Tek dev kapok ağacı ve payanda kökleri arasında davul ustalarının kulübeleri |
| Kızıl Kuleler (`kuleler`, güney) | Altın ot denizinden yükselen yüzlerce tuğla-kızıl termit kulesi, akasyalar ve kuru dere yatağı |
| 6 küçük kaya (`baobabkaya`, `laterit`, `kumdil`, `mangrovtop`, `kapokkok`, `direkler`) + 4 çevrilmiş eş | Yön bulma ve açık su çeşitliliği |

## Üretim & Kalite Ölçümleri (2026-12-27)
1. Google Flow (Nano Banana 3 · `av.aliosmangokk@gmail.com` & Ultra 4K): 1 liman (21:9, `6122×2624`), 10 ada (1:1), 1 kaya sayfası (16:9), 13 kara/köprü maskesi.
   - 9 ana ada + liman 4K (`4096×4096` / `6122×2624`) olarak `kalite.py ham --deniz 38,82,84` testini geçti.
   - Not: `kapok` (hedef 1696 px) ve `alev` (hedef 2720 px) Google Flow 4K yükselticisinin trafik sınırı (`PUBLIC_ERROR_UNUSUAL_ACTIVITY_TOO_MUCH_TRAFFIC`) nedeniyle 2K (`2048×2048`) ham dosyadan hazırlandı; pişirme sonrası tüm adalar `kalite.py pisen` eşiklerini geçti.
2. `DENIZ=38,82,84 kuzeyHazirla.py` + `kuzeySerpme.py` + `haritaArac.py kopru` + `haritaArac.py kontrol afrika`.
3. `pisir.html?harita=afrika` → `shared/afrikaYerlesim.js`, `shared/adaMaskeleriAfrika.js`, `client/public/afrika/*` (65 dosya).

| Ada | Genişlik | Piksel/m (≥9,2) | Pişen Netlik (≥30) |
|---|---|---|---|
| `liman` | 480 m | 9,6 | 45,8 |
| `kopru` | 356 m | 10,8 | 31,7 |
| `baobab` | 330 m | 10,2 | 33,2 |
| `gelgit` | 325 m | 10,3 | 47,6 |
| `altin` | 281 m | 10,6 | 41,9 |
| `kabuk` | 202 m | 12,1 | 44,5 |
| `boyali` | 242 m | 10,5 | 42,0 |
| `civit` | 221 m | 10,9 | 42,8 |
| `alev` | 259 m | 10,1 | 30,5 |
| `kapok` | 161 m | 10,4 | 39,8 |
| `kuleler` | 247 m | 10,1 | 39,1 |

- **Ortalama netlik:** 39,9 (hedef ≥ 36) · **Doku yükü:** 431 MB (sınır ≤ 540 MB).
- **Ev ölçeği:** Endülüs limanıyla yan yana (`secenekler/afrika/olcek_kiyas.jpg`) doğrulandı; yerleşim adalarında ev önü ~13–16 m.
- **Geçiş ve çarpışma (`gecisTesti.mjs afrika kopru`):** 7/7 GEÇTİ — liman başlangıcı `(480, -410)` suda, küçük ve büyük gemi denizin %100,0'üne ulaşır ve `kopru` altından geçer, 12 NPC gemisi açık suda doğar, liman önü 200 m boş.
- **Kablo kontrolü (`haritaArac.py satir afrika`):** 18/18 dosya `tamam`.
- **Canlı tarayıcı doğrulaması (`?harita=afrika` & `dist/`):**
  - Liman havuzu giriş/çıkış, `Nehir Ağzı Limanı` paneli (4 kişi: Gemim, Kara Bakır Kazanı, Demirci, Kral Katili; `🥁`), `[M]` Dünya Haritası (`XII. Harita`), mini harita ve bölge adı doğrulandı.
  - Toron Köprüsü (`kopru`) altından iki yönde gemiyle geçildi; köprü üst katmanı (`kopru_ust.webp`) geminin üzerinde, suyun altında çizildi.
  - `altin` ve `alev` adalarında deniz tonu uyumu, alev yaprakları, pelikanlar, ocak dumanı ve görüş sınırı bakır akşam tozu gözlendi; yeni konsol hatası yok.
  - **FPS kıyaslaması:** Batı Afrika 56–120 FPS (liman 56 · köprü 120 · Altın Pazarı 97 · Alev Ağaçları 93 · RAM 83–175 MB · GPU %6–8), Endülüs 57 FPS (RAM 162 MB · GPU %4).
  - Mevcut haritalar (`endulus`, `map3`, `cam`, `baharat`, `karayip`) bozulmadan açıldı.
- **`npm run check`:** 44 geçti, 5 hata (mevcut ön-hata sayısı değişmedi). **`npm run build`:** istemci + sunucu 0 hata.

## Kalanlar
- Kendi gemi filosu yok (şimdilik Santorini Beyaz Filosu'nun 12 gemisi aynı can, hasar ve ödül değerleriyle devriye gezer).
- Görev zinciri ve harita boss'u henüz yok.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `kaynak/afrika/ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
