# Fırtına Kıyısı — fırtına yeni dinmiş

**Durum (2026-12-25):** oyuna eklendi, kod `karayip`, 6. durak, girişi açık, görevsiz. Deneme: `?harita=karayip` veya `[M]` atlası. Kullanıcı onayı bekliyor; canlıya alma kullanıcının sözüyle.

## Hava reçetesi
Hedef kare: `secenekler/karayip/hedef_kare.jpg` (Flow, Nano Banana, 16:9). Oyunla karşılaştırma: `secenekler/karayip/hedef_oyun_yan_yana.jpg`.

| | Değer |
|---|---|
| Işık yönü | Soldan ve hafif alttan (oyunun gemi güneşi, `sahne.js` → `GUNES`) |
| Güneş | `0xffe6c4`, güç 1,5 |
| Gök / zemin | `0xdfeaf5` / `0x2c4a63`, güç 0,84 |
| Güneşli alan çarpanı | 1,19 · 1,145 · 1,06 |
| Bulut gölgesi çarpanı | 0,72 · 0,79 · 0,87 |
| Bulut | eşik 0,50–0,68, ölçek 0,0062, hız 4,6 · 1,8 (Baharat'tan belirgin ve hızlı) |
| Deniz (ada resimlerinin düzlendiği ton) | `rgb(16,50,84)` |
| Oyunda ölçülen açık deniz | güneşte `rgb(27,61,95)`, bulut gölgesinde `rgb(20,48,83)` |

Kaynak: `client/src/render/camDenizi.js` → `KARAYIP_HAVA`. Işık resme değil oyuna aittir. `hava.bulut` yazılmayan haritalar (Baharat) eski bulut değerlerini kullanır.

## Yerleşim
12 özgün resimden 15 ada (`pisir.js` → `KARAYIP`). Kum adacığı dört ayrı boyda dört yerde durur, kalanlar birer kez kullanılır.

| Yer | Ne için |
|---|---|
| Korsan Limanı (kuzeydoğu) | Başlangıç, korumalı koy |
| Harap kale – burun boğazı (batı) | Dar boğaz, güçlü kalyon |
| Batık gemi mezarlığı (güneybatı) | Sığlıkta gemi iskeletleri |
| Resif labirenti (güney) | Turkuaz kanallardan geçilir |
| Atol ve mavi delik (güneydoğu) | Üç girişli lagün |
| Mangrov koyu, kaçakçı iskelesi (güneybatı köşe) | İçine girilen koy |
| Şeker plantasyonu ve yel değirmeni (kuzey) | Keşif |
| Mağaralı kireçtaşı kayalıklar (kuzeybatı) | Keşif; iç kanala gemi girmez |
| Balıkçı köyü (doğu), fener (liman önü), 4 kum adacığı | Yön bulma, keşif |
| Orta | Açık savaş suyu, yaklaşık 250 m yarıçap |

**Gemiler:** Santorini filosunun aynı can, hasar ve ödül değerleri; liman önünde Fırtına Gözcüsü, ortada Fırkateyn, boğazda ve kuzeybatıda Kalyon. Yeni mekanik ve görev yok.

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
- **Çarpışma:** iki gemi boyunda, her adaya rastgele rotalarla 675.000 adım; gemi merkezi karaya 0 kez girdi. Bütün geçitler ayrıca oyunda dolaşıldı.
- **Çizim süresi (aynı oturum, 4'er nokta):** ortanca 1,0 ms; Baharat 1,2 ms. İkisi de 120 FPS.
- **Harita değiştirme:** Fırtına Kıyısı → Baharat → Santorini 6 tur; doku sayısı 62 / 60 / 76'da sabit.
- **Doku yükü (hesap):** ada resimleri 287 MB (Baharat 299); maskelerle 332 MB (Baharat 343).
- **Çok oyunculu oda:** yerel sunucuda `karayip` odası açıldı; 8 gemi doğru can değerleriyle doğup hareket etti.
- `npm run check`: önce ve sonra 44 geçti, 5 hata (aynı hatalar).
