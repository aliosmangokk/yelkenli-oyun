# Çin haritası — sisli kaya kuleleri

**Durum (2026-12-26):** 16 ada oyuna eklendi. Kod `cin`, 7. durak, ad **Penglai Adaları** (Çin mitolojisinde sisler içindeki ölümsüzler adası), liman **Penglai Limanı**. Görev, boss ve ticaret yok. Japon tarafı sonra ayrı bir harita olacak.

## Hedef
Kullanıcı: "Gerçekten bunun gibi görünsün oyunumuz." Özellikle sevdikleri: kayalar, yeşillik, binalar, sis, **dağın, doğanın ve suyun rengi**.

| Dosya (`secenekler/cin/`) | Ne için |
|---|---|
| `ilk_onizleme.jpg` | Renk ölçüsü. Yalnız sol taraf geçerli |
| `hedef_kare_yakin.jpg` | Oyun kamerasından hedef; oyundan alınan kare bununla yan yana konur |
| `hedef_kare_genis.jpg` | Ada çeşitleri |
| `pilot_ada_temiz.jpg`, `pilot_ada_sisli.jpg` | Aynı adanın sissiz ve sisli hâli |
| `pilot_sis_hareketli.mp4` | Oyundaki sis yönteminin denemesi |

## Renk reçetesi (ilk fotoğraftan ölçüldü)
| | Fotoğraf | Kullanım |
|---|---|---|
| Koyu yeşim (yakın su) | `rgb(38,84,75)` – `rgb(46,93,82)` | `deniz.koyu` / `deniz.acik` başlangıcı |
| Sığlık | `rgb(83,115,106)` – `rgb(95,132,117)` | `derinlik.sig` başlangıcı |
| Sisli uzak su | `rgb(113,151,148)` | `sisSu` / `sisHava` yönü |
| Sis | en parlak `rgb(186,181,171)`, pilotta `rgb(214,219,214)` | sis rengi |
| Kaya | ışıkta `rgb(105,107,97)`, uzakta `rgb(87,96,101)` | ada resminde, oyunda boyanmaz |

Yeşil, maviden baskın kalır; Niflheim ve Fırtına Kıyısı'ndan ayıran budur. Oyundaki son değerler `CIN_HAVA` içinde. Yakın suyun doygunluğu fotoğrafta 0,40-0,45; ilk değerlerle oyun 0,31-0,36 ve gri kaldığı için deniz doyuruldu, açık deniz sisi inceltildi (`deniz: .32`). Işık soldan ve hafif alttan, yumuşak sabah güneşi.

## Sis (haritanın imzası)
Adalar düz resimdir; üstüne serilen tek örtü tepeleri de kapatır ve derinliği bozar. Yöntem:

1. Flow aynı adayı bir temiz, bir de sisli üretir (sisli olan temizin düzenlemesidir).
2. İki resmin farkı sis haritasıdır: ön kule arkadaki sisi kapatır, tepeler ve evler temiz kalır.
3. Oyun temiz resmi çizer, bu haritanın gösterdiği yerde yavaş akan sis ekler. Resmin içinde sis yoktur.
4. Adanın arkasındaki sis, ada düzleminin arkasına ayrı ve küçük bir katmanla konur.

**Pilotta doğrulanan:** iki resim arasında kayma 0 piksel; sis kulelerin arasında ve arkasında kalıyor. **Oyunda:** ada sisi `<ad>_s.webp` haritasından, açık denizdeki ince tül `DENIZ_SISI` işlevinden gelir (`camDenizi.js`).

Sınırlar: gemilerin gezdiği su ve gemiler sise girmez; limanda ince tül; yavaş hareket. Hesaplanan ek yük ada başına 512² tek kanallı doku, toplam yaklaşık 5 MB.

## Adalar
14 özgün resimden 17 ada. Konumlar x sağ, -z ekranda yukarı; güncel hâli `pisir.js` ve `shared/cinYerlesim.js`. Kuleler ekranda yukarı doğru yer kapladığı için dizilirken arkalarına boşluk bırakılır.

| Ada | Yapı | Yer (x, z) | Kara eni (m) |
|---|---|---|---|
| `liman`: **ana liman**, hilal koy; renkli sırlı çatılar, kırmızı akçaağaçlar, tersane (solda ayaklı eski ahşap vincin altında kaburgaları açık küçük tekne, sağda küçük brik, kereste) | bol | -440, -430 | 300 |
| `sehir`: renkli sırlı çatılı büyük kasaba, kırmızı akçaağaçlar (kullanıcı isteği, haritanın ortası) | en bol | -60, 180 | 290 |
| `uclu`: üç kule, dibinde köy (**pilot**) | sade | 230, -520 | 210 |
| `ikiz`: iki dev kule | yok | 600, -500 | 190 |
| `tek`: tek ince yüksek kule | yok | 330, -120 | 120 |
| `sira`: uzun kaya sırtı, bambu yamaç | yok | 690, -90 | 230 |
| `kemer`: doğal deniz kemeri | yok | -90, -690 | 200 |
| `teras`: pirinç terasları, ince şelale | sade | -660, 50 | 250 |
| `hisar`: taş gözcü kalesi | bol | 90, 620 | 220 |
| `kopru`: iki kule arasında taş köprü, nöbet kulesi | bol | 600, 380 | 220 |
| `bambu`: bambu ormanı, sazdan evler | sade | -430, 510 | 210 |
| `igne` × 3: iğne kayalar | yok | -210, -190 · 740, 700 · -760, 720 | 60-80 |
| `kaya` × 2: çamlı alçak adacık | yok | -760, -640 · 330, 330 | 60-75 |

- **`akca`** (-750, 390 · 80 m): kırmızı akçaağaçlı tek kaya. Limanın sağ önündeydi; koyun önü açılsın diye liman resminden ayrılıp terasların güneyine taşındı (kullanıcı isteği).
- **Kule Boğazı** (kuzeydoğu): `uclu`, `ikiz`, `tek`, `sira` arasından kıvrılan geçit. Haritanın hatırlanacak yeri; hayranlık hissi yapıdan değil kulelerden ve sisten gelir.
- **Açık savaş suyu:** ortadaki `sehir` adasının çevresi; komşu adalarla arasında en az 190 birim su var.
- **Ana liman kararı (2026-12-26):** kullanıcı ada şeklini beğendi, aynı kaldı; sağ ön kaya önce sağa alındı, sonra ayrı ada oldu (`akca`). Amaç: oyuncu büyük bir limana geldiğini ilk bakışta anlasın. Şehre sur ekleme denemesi kullanılmadı.
- Boylar metreyle değil, resimdeki evin ve ağacın gemiye oranıyla kesinleşir.
- Niflheim'den ayrım: siyah pagoda, kırmızı torii, koyu ahşap yok; beyaz duvar, gri ya da renkli sırlı kiremit, açık gri kaya.

## Aşamalar
| # | İş | Bitti sayılması için |
|---|---|---|
| 1 | Pilot adayı 4K al, denizini düzle, pişir | Keskinlik eşiği geçilir (`denetle.py`) |
| 2 | `CIN_HAVA` + sis katmanı, deneme sunucusunda tek adayla | Oyun karesi `hedef_kare_yakin.jpg` ile yan yana aynı havada |
| 3 | Liman adası, sonra kalan 10 ada: her biri temiz + sisli çift | Kaya, çam, ev ölçüsü pilotla aynı |
| 4 | Yerleşim, kara maskesi, çarpışma | Rastgele rotada gemi karaya 0 kez girer; boğaz gemiyle geçilir |
| 5 | Haritayı kaydet (atlas, mini harita, liman, birkaç kolay devriye gemisi) | `npm run check` önce/sonra aynı |
| 6 | Ölçüm ve son görünüş | Doku ≤ 300 MB, çizim süresi Baharat düzeyinde, harita değişiminde birikme yok |

Kullanıcı süreci devretti (2026-12-26); ara onay beklenmez, 2. aşamanın oyun karesi ve son hâl gösterilir. Main'e alma ve canlıya alma ayrıca kullanıcının sözüyle.

**Diğer haritalara etki:** sis yalnız kendi `hava` nesnesinde sis yazan haritada çalışır; Niflheim, Baharat ve Fırtına aynı çizilir. Görev, boss, ticaret ve yeni mekanik yok.

## Filo Adası (2026-12-30)
Bu denizin Filo Adası oyunda. Kaynak `ada_filo.webp`, `dolu_filo.webp`; yeri `shared/filoAdaYer.js`. Yeniden üretim: `.claude/skills/filo-adasi/SKILL.md`.
