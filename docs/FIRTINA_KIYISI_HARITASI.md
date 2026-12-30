# Fırtına Kıyısı — fırtına yeni dinmiş

**Durum (2026-12-25):** oyuna eklendi, kod `karayip`, 6. durak, girişi açık, görevsiz. Deneme: `?harita=karayip` veya `[M]` atlası. Kullanıcı onayladı, yerel main'de; canlıya alma kullanıcının sözüyle.

## Hava reçetesi
Hedef kare: `secenekler/karayip/hedef_kare.jpg` (Flow, Nano Banana, 16:9). İlk (koyu) sürümle karşılaştırma: `secenekler/karayip/hedef_oyun_yan_yana.jpg`. Kullanıcı koyu denizi beğenmedi ("biraz koyu geldi"); deniz bir ton açıldı: `secenekler/karayip/deniz_ve_olcek_once_sonra.jpg`. Sonra "bir tık göz alıyor" dedi; tonlar yumuşatıldı, derinlik geçişi ve imza yamaçlar eklendi: `secenekler/karayip/doga_ve_yamac_once_sonra.jpg`.

| | Değer |
|---|---|
| Işık yönü | Soldan ve hafif alttan (oyunun gemi güneşi, `sahne.js` → `GUNES`) |
| Güneş | `0xffe6c4`, güç 1,5 |
| Gök / zemin | `0xdfeaf5` / `0x2c4a63`, güç 0,84 |
| Güneşli alan çarpanı | 1,15 · 1,12 · 1,06 |
| Bulut gölgesi çarpanı | 0,82 · 0,865 · 0,905 |
| Bulut | eşik 0,46–0,74, ölçek 0,0062, hız 4,6 · 1,8 (Baharat'tan belirgin ve hızlı) |
| Deniz (oyun) | koyu `rgb(13,70,93)`, açık `rgb(21,84,106)`; ada resminin suyu oyunda bu tona taşınır |
| Ada resimlerinin düzlendiği ton (kaynak) | `rgb(16,50,84)` |
| Derinlik geçişi | kıyı `rgb(48,144,142)` → orta `rgb(20,98,113)` → açık deniz; genişlik 62 m, sarp adalarda dar (`hava.derinlik`) |

Kaynak: `client/src/render/camDenizi.js` → `KARAYIP_HAVA`. Işık resme değil oyuna aittir. `hava.bulut` yazılmayan haritalar (Baharat) eski bulut değerlerini kullanır.

**Derinlik geçişi:** `client/src/render/denizDerinligi.js` ada maskelerinden tek bir derinlik dokusu çıkarır (480×480). Deniz ve ada resmi aynı dokuyu okur, bu yüzden sınır izi yoktur. Yalnız `hava.derinlik` yazılı haritada çalışır; diğer haritaların denizi değişmez.

**İmza yamaç (kullanıcı isteği):** atol, resif ve balıkçı köyünde su altı yamacı derine doğru uzar. Yalnız bize bakan ön yüzde; yanlar ve arka uzatılmaz. Her adaya uygulanmaz.

## Yerleşim
12 özgün resimden 15 ada (`pisir.js` → `KARAYIP`). Kum adacığı dört ayrı boyda dört yerde durur, kalanlar birer kez kullanılır.

| Yer | Ne için |
|---|---|
| Korsan Limanı (kuzeydoğu), önünde fener | Başlangıç, korumalı koy; ilk kolay gemiler |
| Orta | Açık savaş suyu, yaklaşık 250 m yarıçap |
| Mağaralı kayalıklar (kuzeybatı) | Tehlikeli batı geçidinin kuzey ağzı; iç kanala gemi girmez |
| Harap kale – burun boğazı (batı) | Dar boğaz; iki ağzında da güçlü kalyon gezer |
| Batık gemi mezarlığı (boğazın güney çıkışı) | Boğazı geçemeyenlerin iskeletleri |
| Mangrov koyu, kaçakçı iskelesi (güneybatı köşe) | Mezarlığın arkasında saklı, içine girilen koy |
| Mercan kuşağı: resif labirenti + atol (güney) | İkisi arasında dar kanal; kaçış ve pusu hattı, atolde mavi delik |
| Şeker plantasyonu (kuzey), balıkçı köyü (doğu), 4 kum adacığı | Yön bulma, keşif |

**Ölçek (kullanıcı isteği: Baharat gibi):** kara genişliği ana ada 290 m, büyükler 185-250 m, şeker plantasyonu 150 m, fener 80 m, adacıklar 60-74 m. Boy, resimdeki evin ve ağacın gemiye oranına göre seçilir: plantasyon 240 m iken evi ve değirmeni gemiye göre dev kalıyordu. Yalnız ölçek aynıdır; düzen Baharat'ın kopyası değildir.

**Gemiler:** Santorini filosunun aynı can, hasar ve ödül değerleri; liman önünde Fırtına Gözcüsü, ortada Fırkateyn, boğazın iki ağzında Kalyon. Yeni mekanik ve görev yok.

## Üretim
1. Flow'da 1:1, Flow'un kendi 4K indirmesi. Önce liman seçildi; kalan adaların stil referansı ve ölçüsü odur.
2. `denetim/denizDuzle.py <ham> <çıktı> 16 50 84`
3. `denetim/denetle.py --hedef kaynak/karayip/ada_liman.webp <aday>`
4. `denetim/karaMaske.py <ada.webp> <kara.png> <bakış.jpg> kaynak/karayip/bolgeler.json`: çarpışma maskesi. Batık mercan renkten kara sanıldığı için bu haritada maske ayrı üretilir; `bolgeler.json` elle çizilen kara / su bölgeleridir. Bakış resminde gözle kontrol edilir.
5. Yalnız imza yamaçlar: `denetim/yamacUzat.py <ad> <oran>` (atol 2,1 · resif 1,5 · balikci 1,8) → `ada_<ad>_yamac.webp` ve `kara_<ad>_yamac.png`
6. `pisir.html?harita=karayip`

| Ada | Keskinlik (eşik 32,4) | | Ada | Keskinlik |
|---|---|---|---|---|
| liman | 38,1 | | mangrov | 33,6 |
| kale | 33,2 | | seker | 34,4 |
| burun | 34,7 | | magara | 33,4 |
| resif | 37,6 | | balikci | 36,5 |
| atol | 35,3 | | fener | 33,8 |
| batik | 38,8 | | kum | 33,8 |

## Ölçümler (2026-12-25)
- **Çarpışma:** son yerleşimde, iki gemi boyunda, her adaya rastgele rotalarla 675.000 adım; gemi merkezi karaya 0 kez girdi. Kale boğazı, batık–resif ve resif–atol geçitleri oyunda gemiyle geçildi. NPC bölgelerinde kara yok.
- **Çizim süresi (aynı oturum, ekran kartı beklenerek):** noktaların ortancası 3,7-4,6 ms; Baharat 3,8-4,5 ms.
- **Harita değiştirme:** Fırtına Kıyısı ↔ Baharat iki tur; doku sayısı her turda aynı değere döndü, birikme yok.
- **Doku yükü (hesap):** ada resimleri 276 MB (Baharat 299); maskelerle 332 MB (Baharat 343). Derinlik dokusu 0,3 MB, 31 ms'de hazırlanır.
- **Çok oyunculu oda:** yerel sunucuda `karayip` odası açıldı; 8 gemi doğru can değerleriyle doğup hareket etti.
- `npm run check`: önce ve sonra 44 geçti, 5 hata (aynı hatalar).

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `kaynak/karayip/ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
