# Baharat Denizi — atmosfer önce

**Durum (2026-12-25):** oyuna eklendi, kod `baharat`, 5. durak, girişi açık, görevsiz. Deneme: `?harita=baharat` veya `[M]` atlası. Canlıya alma kullanıcının sözüyle.

Kullanıcı **Altın Saat** havasını ve deneme adasının deniz tonunu seçti, kalan her şeyi (yerleşim dahil) bana bıraktı.

## Oyundaki hali
**Deniz tonu:** hedef ekranda `rgb(20,62,74)`, oyunda ölçülen ortalama `rgb(30,65,76)` (dalga parıltısı kırmızıyı biraz yükseltir). Değerler `client/src/render/camDenizi.js` → `BAHARAT_HAVA`; güneş ve gök ışığı `sahne.js` → `havaIsigiAyarla`, yalnız bu haritada.

**Yerleşim:** 11 özgün resimden 15 ada (`pisir.js` → `BAHARAT`). Ortada fener ve açık savaş suyu; çevresinde farklı oynanan yerler:

| Yer | Ne için |
|---|---|
| Baharat Limanı (güneybatı) | Başlangıç, korumalı su |
| Fener adası (orta) | Yön bulma, çevresi açık |
| Hürmüz – Taş Kemer boğazı (kuzeydoğu) | Dar geçit, güçlü kalyon |
| Kaya kuleleri (güneydoğu) | Aralarından geçilen yaklaşık 26-30 m geçit |
| Siraf (kuzey) | Batık sokakların üstünden geçilir |
| Pazar adası, mangrov, vaha, Sokotra, kum adası | Keşif durakları |

**Gemiler:** Santorini filosunun aynı can, hasar ve ödül değerleri; liman önünde gözcü, ortada fırkateyn, boğazda kalyon. Vurulmadan saldırmazlar. Yeni mekanik yok.

**Pişirme:** `pisir.html?harita=baharat`. Kaynaklar `.claude/skills/cam-denizi/kaynak/baharat/`. Doku yükü hesaben 299 MB (Niflheim ~300 MB).

## Kullanıcının yönü
- Kopya harita yok: Niflheim'in at nalı lagünü ve düzeni tekrarlanmaz.
- Abartı yok: anıt, saray, dev heykel, süslü yapı yığını, fantastik öge yok.
- Önce ambiyans ve atmosfer: ışık, hava, deniz. Sinematik, AAA, oyun içinde tutarlı.

## Üretim hattı
Her aşama bir öncekinin onayına bağlıdır.

| # | Aşama | Araç | Çıktı | Geçiş ölçütü |
|---|---|---|---|---|
| 1 | Hedef kare | Flow, Nano Banana 3, 16:9 | Oyun kamerasından gemili sahne | Kullanıcı havayı seçer |
| 2 | Hava reçetesi | Seçilen kare | Işık yönü ve rengi, deniz koyu/açık, sis, gölge değerleri | Sayılar bu belgeye yazılır |
| 3 | Adalar | Flow, 1:1, 4K; hedef kare referans | Her biri farklı biçimde ada | `denetle.py` + gözle bakış |
| 4 | Oyuna pişirme | `cam-denizi` pişiricisi | Ada, maske, çarpışma | Kara maskesi resmin üstünde kontrol |
| 5 | Canlı hava | Three.js | Deniz, sis, bulut gölgesi, fener yansıması | Hedef kareyle yan yana ekran görüntüsü |
| 6 | Gemiler ve küçük parçalar | Tripo → Blender | Bölgeye özgü tekneler | `gemi-olustur` adımları |
| 7 | Son denetim | Oyunun kendisi | Tur, FPS, bellek | `npm run check`, 120 FPS hedefi |

Atmosfer resme değil oyuna aittir: ada resimleri sissiz ve lambasız temiz üretilir; sis, ışık huzmesi, fener ve yağmur Three.js'te canlı çalışır. Yoksa her adada hava ayrı görünür.

## Tutarlılık ölçütleri
- **Işık:** bütün adalarda aynı yön: **soldan ve hafif alttan**, gölge sağa ve hafif yukarı. Gemilere vuran oyun güneşi böyle (`sahne.js` → `GUNES`). Niflheim adaları sağ üstten ışıklı olduğu için gemi gölgesiyle ters düşer; burada tekrarlanmaz.
- **Kamera:** ortografik, yataydan 55° eğim (`KAMERA_YON` ölçümü 55,1°); perspektif, ufuk ve gökyüzü yok.
- **Ölçek:** ev, ağaç ve gemi oranı hedef kareyle aynı; gemili ekran görüntüsüyle bakılır.
- **Keskinlik:** ada başına 4K kaynak; onaylanan ilk adanın en az %85'i (`denetle.py --hedef`).
- **Deniz:** resmin kenar rengi hedef deniz rengine en çok 22/255 uzak.
- **Biçim:** iki ada aynı siluete sahip olmaz; aynı resim tekrar kullanılmaz veya belirgin döndürülür.
- **Deniz geçişi:** ham resimde deniz üstte açık, altta koyu gelebilir; `denizDuzle.py` ile tek tona indirilir. Kıyıda boyalı beyaz köpük istenmez, köpük oyunda canlıdır.

`python3 .claude/skills/cam-denizi/denetim/denetle.py --hedef <onaylı ada> <aday...>`

`python3 .claude/skills/cam-denizi/denetim/denizDuzle.py <ham.jpg> <çıktı.webp> [R G B]`

## 7 harita için yük bütçesi
Doku belleği hesaptır (sıkıştırmasız RGBA, küçültülmüş kopyalar dahil); FPS ölçümü ayrıca yapılacak.

| Kaynak | Bellek | Kullanım |
|---|---|---|
| 2048² | 21 MB | Adacıklar |
| 4096² | 85 MB | Harita başına yalnız 1 ana ada |
| 8192² | 341 MB | **Kullanılmaz** |

- Harita başına yaklaşık 300 MB sınır: 1 × 4K ana ada, diğerleri 2,3K ve altı.
- Bellekte tek harita durur; çıkarken dokuları bırakılır. 7 harita böylece toplanmaz.
- Neden 8K değil: 340 m'lik ana ada 4K'da metre başına 12 piksel verir. 1080 satırlık ekran en yakın yakınlaşmada (100 m) 10,8 piksel/m ister, en uzakta 2,8. 8K yalnız 1200 satırdan yüksek ekranda en yakında fark eder, belleği 4 kat artırır.
- Kaynaklar 4K saklanır; adacıklar pişirirken 2K'ya iner.

## Atmosfer seçenekleri
- **A · Altın Saat** (Arap Denizi): alçak bal rengi güneş, uzun gölge, ince sıcak pus, kuru kireçtaşı.
- **B · Muson Arası** (Malabar): ağır bulut gölgeleri, tek ışık huzmesi, ıslak orman, alçak sis.
- **C · Fener Vakti** (Svahili): gün batımı sonrası mavi ışık, sakin deniz, suda fener yansımaları.

## Hikâye katmanı (hafif)
Yalnız yer adı, NPC filosu ve olay düzeyinde. Kaynaklı ve gerçekçi olanlar:
- **Siraf:** 977 depremi sonrası gerileyen, bir kısmı bugün su altında olan liman. Sığlıkta sokak izleri. "Bir gecede battı" denmez.
- **Hürmüz:** kızıl tuz adası; gerçek jeoloji, özgün siluet.
- **Sokotra:** ejderha kanı ağaçları; bölgenin imza bitkisi.
- **Mtepe ve dhow:** dikişli tekneler; bölgeye özgü NPC filosu.
- **Kazazede Denizci (Mısır, yaklaşık MÖ 2000):** sulara karışan ada; batık imparatorluk hikâyesine bağ.
- **Haftvad:** yedi oğluyla kale kuran bey (Şahname geleneği); insan boss için dayanak.

Kullanılmaz: tanrı ve peygamberlerin düşman ya da ganimet olması, ibadet yerlerinin savaş alanı yapılması, Libertalia, İrem/Ubar, çok başlı ejder, dokunaçlı kaptan, Popobawa.

## Hedef kareler (2026-12-24)
Önizleme kesitleri: `secenekler/baharat/`. 2K asılları ve tam istemler Flow projesinde: "Ara 24 - 23:37".
Kareler hava içindir; perspektifleri oyunun dik ortografik kamerasından daha yatıktır. Adalar oyun kamerasına göre ayrıca üretilir.
İlk denenen at nalı biçimli iki ada (Petra, Umman kalesi) kullanıcının yönüne uymadığı için elendi.

## Deneme adası (2026-12-24)
Altın Saat havasında, oyun kamerası ve oyun güneşine göre üretildi: `secenekler/baharat/ada_deneme_2_4k.webp` (ham 4K dosyalar depoya eklenmedi, yalnız bu bilgisayarda).
- 4096², kenar boşluğu %5,9, dört kenarda deniz (19-21, 61-64, 73-76).
- Keskinlik 28,2. Niflheim ana adası 34,2 olduğu için ona göre eşik altında; ormanlı ada kuru kayadan doğal olarak yüksek ölçer. Onaylandı, liman adası oldu (`ada_sirt`).

## Filo Adası (2026-12-30)
- Baharat, filo savaşının denizidir: 461 m'lik ada batıda, `BAHARAT_ADALAR` listesinin **sonunda** durur (pişiricide `filo`). Yanındaki kayalık ada için yer açıldı, kervan yolu adanın doğusundan geçer.
- Üretim sırası ve istemler: `.claude/skills/filo-adasi/SKILL.md`. Kaynaklar: `cam-denizi/kaynak/baharat/ada_filo.webp`, `dolu_filo.webp`, `filo_bolge.json`.
- Flow projesi: "Yelkenli Oyun - Filo Adası ve Kuleler" · https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866 (ada: `/edit/e8ad1f39-828b-4f31-b483-0aa4b858d1d9`).
