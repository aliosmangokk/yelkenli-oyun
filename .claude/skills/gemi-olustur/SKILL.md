---
name: gemi-olustur
description: Yelkenli Oyun'da gemi üretiminin baştan sona adım sırası (tasarım, Blender kalıbı, gümüş parlaması, tırtıksız ip, ölçüm, oyuna ekleme). "Gemi oluştur", "yeni gemi", "gemi yap", "gemi tasarla", "gemi revizesi", "fotoğraftan gemi", "elit gemi", "gemiyi güzelleştir / hafiflet / sadeleştir", "Paladin gibi yap" denince ve gemi gövdesi, ip, top veya gümüş parlamasına dokunan her işte önce bunu oku.
---

# Gemi oluşturma akışı

**Hedef:** yakından ultra detaylı, uzaktan 4K netliğinde, çok gemili savaşta akıcı. Kalite kaybı kabul edilmez.

**Ana fikir:** ayrıntı Blender'da on binlerce üçgenle kurulur, sonra dokuya işlenir. Oyuna az üçgenli parça gider ama ışığı ayrıntılı parça gibi yakalar.

Örnek gemi **Paladin** (`kraliyet_kalyonu`): gövde 66.566 → 47.594 üçgen, 30 geminin çizimi 4,79 → 3,94 ms, görünüm eskisinden zengin.

Kullanıcı detaycıdır: yamuk, oyuncak gibi, havada duran veya oyunun ışığına uymayan parçayı hemen görür. İlk sunumda son kaliteye yakın ol.

Adımları sırayla yap. Her adımın "Bitti" şartı sağlanmadan sonrakine geçme: bir sonraki adım öncekinin üstüne kurulur, geri dönmek pahalıdır.

| # | Adım | Ne kazandırır | Kullanıcı onayı |
|---|---|---|---|
| 1 | Tasarım kararı | Yanlış gemiye emek harcanmaz | **Evet** |
| 2 | Üçgen planı | Hız: üçgen yalnız görünen yere gider | |
| 3 | Gövde ve ölçü | Siluet, top ve direk yerleri kesinleşir | |
| 4 | Blender parça takımı | Kalite: ultra detay, az üçgen | |
| 5 | Gümüş ve malzeme | Premium parlama | |
| 6 | Direk, yelken, ip | 4K netlik, titremeyen ipler | |
| 7 | Görünmeyeni sil | Bedava hız, görünüm aynı | |
| 8 | Ölç ve yan yana göster | Kalite kaybı olmadığının kanıtı | **Evet** |
| 9 | Oyuna bağla | Herkes aynı gemiyi görür | |
| 10 | Oyunda dene ve kaydet | Sürpriz çıkmaz | Kayıt için |

---

## 1. Tasarım kararı
**Neye yarar:** en pahalı hata, beğenilmeyen gemiyi detaylandırmaktır.

- Kullanıcının zevki: gerçek savaş gemisi gibi, derli toplu; **tek** güçlü kimlik öğesi. Karışık, savruk, oyuncak gibi duran tasarım istemez. Paralı gemi "binmek ayrıcalık" hissi vermeli.
- 55° sabit kameradan bakılır: silueti yelken, borda ve toplar taşır. Uzun gövde, yükselen pruva, iri ve net toplar.
- Renk: ağır ve disiplinli. Koyu grafit-gri + ayna krom, ya da obsidyen + derin kızıl. Parlak sarı/turuncu bu ışıkta ucuz durur; gereksiz kahverengi ahşap karıştırma.
- 2-4 seçenek sun, birbirinden gözle net ayrışsın. Resimler Google Flow ile 4K üretilir.
- Yol seç:

| Gemi | Yol |
|---|---|
| Düz hatlı, tekrar eden parçalı (Paladin tipi) | Gövde kodla, parçalar Blender kalıbıyla: bu akış |
| Heykelsi, organik (canavar başı, büyük figür) | Kodla baş **kurma** ("balon gibi" bulundu). Önce tek parça konsept resim, sonra Tripo'dan **yalnız çıplak gövde** (Akıllı Ağ Quad, 4-7 bin; `docs/agent-v2/30`; kredi için ayrıca onay al). Yelken ve arma hep oyunun motorundan. Sonra 5. adım |
| Var olan ağır gemi (ör. Shark, 77-93 bin üçgen) | 2. adımdan başla, eskisini karşılaştırma için sakla |

**Bitti:** kullanıcı bir seçeneği onayladı; renkler, kimlik öğesi, top sayısı ve direk sayısı belli.

## 2. Üçgen planı
**Neye yarar:** üçgen bütçesini oyuncunun gördüğü yere harcar.

- Var olan gemide üçgenin nereye gittiğini parça parça say; yeni gemide aynı tabloyu tahminle kur.
- **Kalıba gider:** tekrar eden ve dıştan görünen her şey (top, pencere, kuşak, kurukafa, kalkan, kubbe).
- **Kodda kalır:** düz borda, güverte, ızgara; zaten ucuz.
- **Üçgen azaltma (decimate) yapma:** topları yamultur, korkuluğu eritir. Tripo gövdede Blender ile iç yüz temizliği ve düz yüzey birleştirme (planar dissolve) yap, sonra WebP + Meshopt ile sıkıştır.
- Hedef: elit gemide gövde 50 binin altında.

**Bitti:** "parça → kalıp / kod → tahmini üçgen" tablosu var.

## 3. Gövde ve ölçü
**Neye yarar:** siluet ve bağlantı noktaları parçalardan önce sabitlenir; sonra değişirse her parça yeniden oturtulur.

**Dosya düzeni:** `<ad>Govde.js` (yüzey + doku) · `<ad>Arma.js` (direk, ip, yelken) · `<ad>.js` (kalıp önbelleği, namlular, ölçü). Örnekler: `kraliyetKalyonu*.js`, `buyukFirkateyn*.js`. Kalıp bir kez kurulur, gemiler `.clone()` ile paylaşır.

- **Tek matematiksel yüzey:** kuşak, top, küpeşte, güverte, kalkan ve galeri aynı `nokta / xs / yariEn / dik` fonksiyonlarına oturur. Göz kararı koordinat havada parça bırakır.
- **Düz ve paralel orta borda:** ortadan şişen gövde tombul durur, topları yelpaze gibi açar. Paladin değerleri: `basS ~.59`, `kicS ~.36`; topların yan açılması `ya * .30`, top sırası düz (`salTop`).
- **Kıçtaki son 1-2 top:** borda orada içeri kıvrılır, standart top dışarı taşar. Öne topla (+.22-.58 m), içeri göm (`gomZ`, `geriEk`), boy ve çapı %8-14 küçült.
- **Pruva:** koçbaşı alttan kütük gibi çıkmaz; su hattından bıçak gibi süzülür, baş yan kemerleri gövdeye sıfır oturur.
- **Dolu güverte:** oyuncu gemiye %95 tepeden bakar. Top kundağı, ırgat, gülle piramidi, çan, direk bileziği, ışıklı pencere koy.
- **Gövde yelkene göre büyük kalırsa** yalnız gövdeyi geometri olarak küçült (`GOVDE_OLCEK`), `uclar`, `olcu`, direk x ve cıvadrayı aynı katsayıyla taşı. `mesh.scale` kullanma; hasar ve parçalanma bozulur.
- **Normaller:** kubbe, boru gibi eğri yüzeyde `computeVertexNormals()` **`toNonIndexed()` öncesinde**; sonra yeniden hesaplama, yüzey köşeli olur. İçe dönük yüz gemiyi içi boş kafes gibi gösterir.
- Gövde şunları vermeli: `olcu` (direkler buna hizalanır) ve `uclar` (gülle ve duman gerçek namlu ucundan çıkar).
- Yarısını kur, aynala. Aynı malzemeli parçaları tek ağda birleştir (az çizim çağrısı).

**Bitti:** 55°, yan, üst, pruva ve kıç görünüşünde siluet doğru; tombulluk yok, toplar düz sırada, hiçbir parça havada değil.

## 4. Blender parça takımı
**Neye yarar:** kalitenin ana kaynağı. Üretimi hızlandıran da budur: takım bir kez yapılır, sonraki gemide yeniden kullanılır.

1. **Önce hazır takıma bak:** `paladinKalip.js` içinde top, 3 pencere, kurukafa, kalkan, kubbe, kaburga ve şeritler (`SERIT`: çelik, sarmaşık, kiriş, başlık) var. Uyan parçayı aynen kullan, yalnız gemiye özel olanı yeni yap.
2. `tools/blender-kalip/paladin.py` dosyasını örnek alıp geminin betiğini yaz. Ortak araçlar `kalip.py` içinde:
   - `Hafif` = oyuna giden sade yüzey
   - `kutu / kure / tel / torna / levha / zambak` = yüksek ayrıntı
   - `pisir(...)` = ayrıntıyı dokuya işle · `serit(...)` = tekrar eden kuşak
3. Üret (~20-25 sn), çıktıda `BITTI` yazmalı:
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender-kalip/<gemi>.py -- client/src/render/<gemi>Kalip.js client/public/gemi-kalip/<gemi>
   ```
4. Dokular kendiliğinden webp çıkar (normal kayıpsız, renk ve orm %94). Normal dokusunu sıkıştırma; parıltıyı o taşır.

**Kurallar (her biri yaşanmış hatadan):**
- Üst-ön kenara 45° **gerçek pah** ver ve cilala. Yalnız dokuya işlenen kenar parıltısı uzakta silinir.
- Pahın önüne köşe, inci veya halat taşmasın; ışık önce ona çarpar, kenar söner.
- Top yuvası simit değil gerçek oyuktur: karanlık derin iç, gölge duvarları, pahlı çelik kasa, köşe perçini.
- Yuvarlak siluette (top ağzı) en az 16 kenar.
- Açık yüzeyde `kapali=False`; yoksa ters döner. Dokuda zeytin rengi bölge bunun işaretidir.
- Simetrik heykelde yarısını yap, `pisir(..., ayna=True)` ile aynala. Bütününü azaltmak çatlak gibi iz bırakır.
- Yüksek ayrıntı işlemeden önce tek gövdede birleşir (kitaplık yapıyor); yoksa işleme dakikalar sürer.

**Bitti:** parçalar yakından temiz, delik ve ters yüz yok, doku ve üçgen sayısı planda.

## 5. Gümüş ve malzeme
**Neye yarar:** oyuncuyu etkileyen parlama. Işık, doku ve üçgen eklemeden, tek malzemeyle gelir.

`client/src/render/gemiKalip.js` → `kalipMalzeme`. Ayarlar `material.userData.ayar` içinde, canlı değişir:

| Ayar | Değer | Ne yapar | Ne zaman değişir |
|---|---|---|---|
| `uAyna` | .52 | Gök ve deniz yansıması | Gemi genel olarak mat veya fazla parlaksa |
| `uGunes` | 1.85 | Güneş parıltısı | Güneşli yönler sönük veya yanıksa |
| `uCapraz` | 3 | Gemi çapraza dönünce namlu, kuşak ve küpeşte çakar | Etki azsa artır, göz yorarsa düşür |
| `uSakin` | 8 | Çapraz parıltıyı ince ayrıntıda kısar | Çaprazda kırpışma varsa artır |
| `uYumusak` | 1.3 | Uzakta normal dokusunu yumuşatır | İnce işleme titriyorsa artır |
| `uUfuk` | 1 | Yansımadaki ufuk çizgisini yumuşatır | Siyah-beyaz atlama varsa artır |

- Kamera ve güneş sabittir; parıltı yalnız geminin yönüne bağlıdır. **En az 8 yönde** bak.
- Yansıma dokudaki normalden hesaplanır; gövde normaliyle hesaplanırsa işlenmiş ayrıntı parlamaz.
- **Siyaha gömülme:** bu ışıkta `#1b-#27` gibi renkler çamur görünür. Koyu gri taban `#30363f` / `#4b5766`, süsleme `#cad7e4`-`#ffffff`.
- **Kalıba girmeyen gövde:** doku en az 2048×1024; su hattında ıslak/tuz koyulaşması, kuşak altında gölge bandı, perçin ve damar. Parlama için `metalYansimaEkle` (Paladin: gövde pürüz .36 / metal .56 / güç 1.18; metal parça .22 / .88 / 1.48).
- Boyalı ve beyaz alanda metal düşük (~.12); yüksekse kararır.
- Titremeyi pürüzlülüğü artırarak çözme; parlamayı öldürür, titremeyi kesmez.
- Özel ışık kodu olan her malzemeye `userData.ozelYama = true`. Hasar görünümü malzemeyi kopyalar; işaret yoksa parlaklık ilk darbede söner.

**Bitti:** 8 yönde bak; en az birkaç çaprazda belirgin çakma var, hiçbir yönde gemi ölü durmuyor.

## 6. Direk, yelken ve ip
**Neye yarar:** ekranda en çok yer kaplayan yelkendir, tırtığı en çok gösteren iptir.

- Örnek: `client/src/render/kraliyetKalyonuArma.js`.

**Yelken**
- **Piramit kademe:** orta direk zirve (×1.00), ön direk alçak (boy ×.85, en ×.94), arka direk en kısa (×.76, ×.89). Boyu değil **dünya tepe yüksekliğini** (`y0 + direkBoy`) karşılaştır; arka direk yüksek kasarada durduğu için aynı hizaya gelip kalıp gibi görünür.
- **Ferah etek:** alt yelken güverteden netçe yüksekte biter (`t >= .54`), toplar ve güverte görünür.
- **Kumaş:** `M.yelken.clone()` + `yelkenKumasKaydi(mat, .12)`, çift yüz, gölge verir ve alır. Ağır normal dokusu, kalın dikiş ve 50 piksel üstü koyu çerçeve halı gibi gösterir; ince dikiş + 24-30 piksel şerit yeter. Yastık gibi şişirme.
- **Beyaz patlama:** saf `#ffffff` kullanma; taban `#f2f0ea`-`#f9f8f4`, güneşe bakan pruva yelkeninde `parlakC` .80-.83.
- **Tam oturuş:** direk bileziğe, çarmıh makarayla küpeşteye (`olcu.borda(x)`), cıvadra baş yastığına değer.
- **Arma ve elit yelken:** arma yalnız ana yelkenlerde, kumaşa karışık (~.86). Elit Yelken takılınca `yelken` ve `yelkenArmali` birlikte değişir.

**İp**
- **İp neden tırtıklı:** uzak kamerada ip 0,3-0,55 pikseldir, ekran onu kesik kesik yakalar. Çözünürlük artırmak pahalıdır, gerekmez.
- **Çözüm:** `inceIp.js` → `inceIpEkle(mat.halat)`. İp en az ~1,2 piksel çizilir, kalınlaştığı oranda saydamlaşır; uzaktan yine ince ama kesintisiz görünür.
- **Üç şart:** ipin normali eksenden dışa bakar · `uv.x` ipin yarıçapıdır (`cubuk` fonksiyonuna bak) · ip malzemesini direk veya seren kullanmaz (saydam olurlar).
- Ekran yüksekliğini `onBeforeRender` ile verme; gemi kopyalanınca kaybolur. Hazır kod bunu çözüyor.

**Bitti:** uzak kamerada (270) halat merdiveni kesintisiz; yakında (120) ip kalınlaşmış görünmüyor; yelkenler piramit, beyaz patlamıyor; Elit Yelken Sv.1, 5 ve 10 doğru giyiyor.

## 7. Görünmeyeni sil
**Neye yarar:** hiçbir açıdan görünmeyen üçgenler atılır; görünüm değişmez, hız artar.

- Gövde kesinleşince yap. `client/kalyon-gizli-olc.html` içinde gövdeyi seç, aç (~25 sn), `window.SONUC` listesini geminin gizli dosyasına yaz (örnek `kraliyetKalyonuGizli.js`, uygulayan `gizliSil`).
- Gövdede tek üçgen değişse liste **geçersizdir** ve sessizce uygulanmaz: yeniden üret.

**Bitti:** üçgen sayısı düştü, silmeden önce ve sonra görüntü aynı.

## 8. Ölç ve yan yana göster
**Neye yarar:** "güzel oldu" yerine kanıt. Kullanıcı kararını buna bakarak verir.

`client/gemi-karsilastir.html` (solda eski, sağda yeni). Gemi `client/src/gemiKarsilastir.js` başındaki `GEMI` satırından seçilir. Tarayıcı konsolunda:

| Komut | Ölçer | Geçme şartı |
|---|---|---|
| `parlakOlc('oyun')` | Gümüş parlaması | Eskisinin altına düşmez |
| `yonOlc(3)` | Tam turda her yönün parlaklığı | Ölü yön yok |
| `titremeOlc('oyun')` | Gemi kayarken titreme | Hedef %5'ten az artış; çapraz parıltı Paladin'de %3-23 getirdi, aşarsa kullanıcıya söyle |
| `ipOlc()` | İp titremesi, süresi ve resmi | Titreme azalır |
| `sureOlc('asil')`, `sureOlc('U')` | 30 geminin çizim süresi | Eskisinden yavaş değil |

- Yeni tasarımda seçenekli önizleme kur (`client/<gemi>-onizleme.html`): A-D ızgarası, yan yana, 360° dönüş, yan / üst / pruva / kıç, yalnız gövde, elit yelken denemesi.
- Kullanıcıya göstermeden önce **en az 5 açıdan ekran görüntüsü al ve kendin incele:** ters yüz, çakışan top, havada ip, siyaha gömülme, beyaz patlama, kesik direk varsa önce düzelt.
- `oyun`, `yakin`, `pruva`, `top`, `kic` açılarının hepsinde ölç.
- Hızı sırayı değiştirerek birkaç kez ölç; tek sıra ısınma yüzünden yanıltır.
- Panel arka plandayken FPS 1-10 görünür, gerçek değildir. Çizim süresine bak.
- Sonucu kazanç **ve** kayıpla birlikte söyle.

**Bitti:** kullanıcı yan yana gördü ve onayladı. Onaysız oyuna ekleme.

## 9. Oyuna bağla
**Neye yarar:** gemi herkeste, her ekranda aynı görünür. Bir yer atlanırsa "başka gemiyle açıldı" hatası çıkar.

| Yer | Ne eklenir |
|---|---|
| `shared/ekipman.js` → `GEMI_MODELLERI` | Ad, fiyat, can, zırh, top, `armaDna` anahtarı. Özel gemiler Büyük Fırkateyn ile eşit dengede; güncel sayıyı oradan al (2026-12-21: 2.250 can / 12 zırh / 35 top). Önce `docs/agent-v2/20` |
| `client/src/render/<gemi>.js` | Gövde + arma kalıbı, `userData.namlular`, ölçüler (örnek `kraliyetKalyonu.js`) |
| `client/src/render/gemi.js` | `gemiYap` ve `gemiArmasiDegistir`: gövde ve arma seçimi, paylaşılan kalıbı silmeme |
| `client/src/render/yaratiklar.js` | Uzak kaptanın kendi yelken kopyası |
| `client/src/render/gemiPortre.js` | Dokular inmeden market kartı çekilmesin (`kalyonDokuHazir` örneği); açı sabittir (`GEMI_ACI`) |
| `client/src/main.js` + `index.html` | İstenirse Admin Test'e tek tıkla deneme düğmesi (Paladin örneği) |
| Satış yeri | Market veya `shared/filo.js` (kaçakçı); karttaki sayılar gerçek değerle aynı olsun |

- Karşılaştırma gerekiyorsa geçici adres anahtarı koy (`?gemi=eski` gibi); onaydan sonra kaldır.
- Yelken ve boya için `env.gorunumYelkenAyarla`, `yelkenMatBoya`, `gemiBoyaKodu` yollarını kullan.

**Bitti:** gemi alınıyor, sayfa yenilenince aynı yelken ve gövdeyle açılıyor.

## 10. Oyunda dene ve kaydet
**Neye yarar:** önizlemede çıkmayan hatalar savaşta çıkar.

- [ ] Sağlam, yarı hasarlı (gümüş sönmüyor), parçalanma, batma
- [ ] Uzak ve yakın kamera, 8 yönde dönüş
- [ ] Gülle ve duman namlu ucundan çıkıyor
- [ ] Market kartı ve profil resmi doğru
- [ ] İki oyuncu (localhost + 127.0.0.1) birbirini aynı görüyor
- [ ] `?stres=50` ile 50 gemi, konsolda hata yok
- [ ] `npm run check` ve derleme: yeni hata yok
- [ ] Yalnız bu geminin dosyaları kaydedildi; canlıya gönderme ayrı onay ister

**Kaynaklar:** eski atölye skill'i `.agents/skills/aaa-gemi-atolyesi/SKILL.md` (dersleri bu akışa işlendi) · Tripo kuralları `docs/agent-v2/30` · Tripo araç kullanımı `tripo-studio-mcp` skill'i · yelken `docs/agent-v2/31`.

**Son iş:** bu gemide öğrenilen yeni dersi ilgili adımın içine yaz. Yeni parçaları 4. adımdaki hazır takım listesine ekle. Böylece her gemi bir öncekinden hızlı çıkar.
