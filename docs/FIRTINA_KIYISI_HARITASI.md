# Fırtına Kıyısı — fırtına yeni dinmiş

**Durum (2026-12-25):** oyuna eklendi, kod `karayip`, 6. durak, girişi açık, görevsiz. Deneme: `?harita=karayip` veya `[M]` atlası. Kullanıcı onayı bekliyor; canlıya alma kullanıcının sözüyle.

## Hava reçetesi
Hedef kare: `secenekler/karayip/hedef_kare.jpg` (Flow, Nano Banana, 16:9). İlk (koyu) sürümle karşılaştırma: `secenekler/karayip/hedef_oyun_yan_yana.jpg`. Kullanıcı koyu denizi beğenmedi ("biraz koyu geldi"); deniz bir ton açıldı: `secenekler/karayip/deniz_ve_olcek_once_sonra.jpg`.

| | Değer |
|---|---|
| Işık yönü | Soldan ve hafif alttan (oyunun gemi güneşi, `sahne.js` → `GUNES`) |
| Güneş | `0xffe6c4`, güç 1,5 |
| Gök / zemin | `0xdfeaf5` / `0x2c4a63`, güç 0,84 |
| Güneşli alan çarpanı | 1,19 · 1,145 · 1,06 |
| Bulut gölgesi çarpanı | 0,79 · 0,85 · 0,905 |
| Bulut | eşik 0,50–0,68, ölçek 0,0062, hız 4,6 · 1,8 (Baharat'tan belirgin ve hızlı) |
| Deniz (oyun) | koyu `rgb(9,78,115)`, açık `rgb(17,93,130)`; ada resminin suyu oyunda bu tona taşınır |
| Ada resimlerinin düzlendiği ton (kaynak) | `rgb(16,50,84)` |
| Oyunda ölçülen açık deniz | güneşte `rgb(42,93,125)`, bulut gölgesinde `rgb(29,65,102)` |

Kaynak: `client/src/render/camDenizi.js` → `KARAYIP_HAVA`. Işık resme değil oyuna aittir. `hava.bulut` yazılmayan haritalar (Baharat) eski bulut değerlerini kullanır.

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

**Ölçek (kullanıcı isteği: Baharat gibi):** kara genişliği ana ada 330 m, büyükler 210-270 m, fener 92 m, adacıklar 66-82 m. İlk sürümde resif 390, atol 350 m idi, büyük kaldı. Yalnız ölçek aynıdır; düzen Baharat'ın kopyası değildir.

**Gemiler:** Santorini filosunun aynı can, hasar ve ödül değerleri; liman önünde Fırtına Gözcüsü, ortada Fırkateyn, boğazın iki ağzında Kalyon. Yeni mekanik ve görev yok.

## Üretim
1. Flow'da 1:1, Flow'un kendi 4K indirmesi. Önce liman seçildi; kalan adaların stil referansı ve ölçüsü odur.
2. `denetim/denizDuzle.py <ham> <çıktı> 16 50 84`
3. `denetim/denetle.py --hedef kaynak/karayip/ada_liman.webp <aday>`
4. `denetim/karaMaske.py <ada.webp> <kara.png> <bakış.jpg> kaynak/karayip/bolgeler.json`: çarpışma maskesi. Batık mercan renkten kara sanıldığı için bu haritada maske ayrı üretilir; `bolgeler.json` elle çizilen kara / su bölgeleridir. Bakış resminde gözle kontrol edilir.
5. `pisir.html?harita=karayip`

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
- **Çizim süresi (aynı oturum, 4'er nokta):** ortanca 1,0 ms; Baharat 1,2 ms. İkisi de 120 FPS.
- **Harita değiştirme:** Fırtına Kıyısı → Baharat → Santorini 6 tur; doku sayısı 62 / 60 / 76'da sabit.
- **Doku yükü (hesap):** ada resimleri 287 MB (Baharat 299); maskelerle 332 MB (Baharat 343).
- **Çok oyunculu oda:** yerel sunucuda `karayip` odası açıldı; 8 gemi doğru can değerleriyle doğup hareket etti.
- `npm run check`: önce ve sonra 44 geçti, 5 hata (aynı hatalar).
