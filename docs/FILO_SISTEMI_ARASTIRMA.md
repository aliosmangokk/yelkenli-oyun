# Filo Sistemi: Araştırma ve Tasarım Önerisi

Tarih: 2026-12-08 · İncelenen sürüm: v3.9.13 · Durum: öneri, oyunda hiçbir şey değişmedi

> **2026-12-08 kararları (kullanıcı):**
> - Filo Kasası sistemi (kasa, zincir, Sancak Gemisi avı) beğenilmedi ve yapılmayacak.
> - Filo kurulurken **filo adı** ve **en fazla 3 harflik kısaltma** girilir. Gemide ismin solunda kısaltma kutucuğu görünür.
> - Filodan o gün aktif olan her üye için **+%1 hasar** (10 kişilik filoda en fazla +%10).
> - Kısaltma kutucuğu **Kılıçlı Kalkan** tasarımıdır (`client/src/filoArma.js`, önizleme `client/filo-onizleme.html`). PvP kurukafası isim satırının soluna, filo kalkanı sağına asılır, ikisi boy ve hiza olarak dengelidir; can barı ve güverteler yerinden oynamaz. Bu görünüm onaylandı.
> - Cevap bekleyen: rengi filoyu kuranın seçmesi (öneri).

## 1. Kısa sonuç

**Öneri:** Filonun merkezine **Filo Kasası**'nı koyalım. Kral Katili Sikkesi'nin "seri büyüdükçe kazanç da risk de büyür" hissini 10 kişiye taşır:

- Filo, oyuncu batırdıkça ortak kasası dolar.
- Kasayı filonun **Sancak Gemisi** taşır. Kasa büyüyünce gemi herkesin haritasında görünür.
- Filo her an aynı kararı verir: limana dönüp kasayı bölüşmek mi, bir gemi daha batırmak mı?
- Sancak Gemisi batarsa kasanın yarısı batıran tarafa geçer.

Bunun yanına, incelediğim oyunlarda bu haliyle görmediğim iki fikir koyuyorum: **Canlı Dizilim** (gemilerin denizdeki gerçek yerleşimi güç verir) ve **Vekil Gemi** (çevrimdışı üyenin gemisi filoya eşlik eder, sahibine pay biriktirir).

**Önce çözülmesi gerekenler:**

1. Kral Katili Sikkesi aynı arkadaşı tekrar tekrar batırarak toplanabiliyor. Filo bunu büyütür.
2. Sikke dükkânının oyunda normal bir girişi yok, yalnız Admin Test menüsünden açılıyor.
3. Kalıcı filo için sunucuda kalıcı kayıt gerekiyor. Bugün oyuncu ilerlemesi yalnız tarayıcıda duruyor.

## 2. Bugün elimizde ne var?

Oyunda sade bir grup sistemi zaten çalışıyor. Filo sıfırdan başlamıyor.

| Konu | Bugünkü durum | Filo için anlamı |
|---|---|---|
| Üye sayısı | En fazla 5 | 10'a çıkacak |
| Dost ateşi | Kapalı | Aynen kalır |
| Harita | Grup üyeleri uzakta da görünür | Aynen kalır, uzaktaki üye daha seyrek güncellenmeli |
| NPC ödülü | Üye sayısına eşit bölünür, **mesafe şartı yok** | Uzakta bekleyen üye de pay alıyor, savaşanın payı düşüyor |
| Oyuncu batırma ödülü | Yalnız son vuran alır | Birlikte savaşmanın karşılığı yok |
| Süre | Bağlantı kopunca veya harita değişince üye gruptan düşer | Filo kalıcı olmalı |
| İletişim | Oyunda sohbet veya işaret yok | En azından hızlı işaretler gerekli |
| Kayıt | Profil ve sikke tarayıcıda (`localStorage`) | Filo ve kasa sunucuda tutulmalı |

**Mevcut grubun asıl eksiği:** Ödül sabit kalıp bölündüğü için grup en iyi ihtimalle tek başına oynamak kadar kazandırıyor. Toplanma süresi ve uzaktaki üyeler hesaba katılınca daha az kazandırıyor.

### Kral Katili Sikkesi neden tutuyor?

| Öğe | Bugünkü kural | Verdiği his |
|---|---|---|
| Artan kazanç | Batmadan 1., 2., 3. batırma: +1, +2, +3 sikke | "Bir tane daha" |
| Kaybetme riski | Batınca seri sıfırlanır | Gerilim |
| Görünürlük | Lider arması, duyurular, `[Tab]` tablosu | Ün |
| Av olma | Serili kaptanı batıran, onun serisi kadar ek sikke alır | Geriden gelene fırsat |

Filo tasarımı bu dört öğeyi korumalı.

## 3. Diğer oyunlar nasıl yapmış?

| Oyun | Nasıl çalışıyor? | Bize dersi |
|---|---|---|
| **Sea of Thieves, ittifak** | Geçici. Hazineyi satan mürettebat %100, müttefikler altın değerinin %50'sini alır. Müttefikler birbirine saldırabilir. [1] | Paylaşmak satanın payını azaltmıyor. |
| **Sea of Thieves, lonca** | En fazla 30 üye, kişi başı en çok 3 lonca. Seviye ödülleri ağırlıkla görünüm. Lonca bayrağı 5. kademede +%75 ödül verir ve gemiyi haritada gösterir. [2] | Yüksek kazancın bedeli görünür olmak. Filo Kasası'nın en yakın akrabası. |
| **Pirate Storm** | Seviye 5 loncalar özel ada alır, üyeler Lonca Altını ile geliştirir. Baskınlar Baskın Puanı verir, aylık birinci "War Master" nişanı alır. [3] | Ortak bir yer ve aylık unvan güçlü hedef. Önce yeterli oyuncu gerekir. |
| **World of Sea Battle** | Filo üst sınırı Temmuz 2026'da 30 oldu. Loncalar şehir için savaşır, saldırı penceresi 1 saate indirildi. [4] Tek üyeli kalan filo 7 gün sonra dağılır. [5] | Bölge savaşı belirli saatte olmalı, kimse gece nöbeti tutmamalı. |
| **EVE Online** | 2016'da uzaktan verilen pasif filo bonusu yerine alan etkili bonus duyuruldu. Gerekçe: destek rolü aktif olsun, rakip karşılık verebilsin, etki görünsün. Aynı bonus üst üste binmez. [6] | Bonus sahada kazanılmalı, düşman görebilmeli ve bozabilmeli. |
| **Albion Online** | 25 kişiyi aşan ittifaklar, daha küçük gruba saldırırken daha az hasar verir. Bulduğum eski tabloda ceza 26 kişide %1, 60 kişide %11. [7] | Kalabalığın ezmesi ayrıca dengelenmeli. |
| **Clash Royale** | Haftalık nehir yarışında kazanan da kaybeden de gemiyi ilerletir. Sandığı yalnız katılanlar alır. 2020'de küçük ligler için yarış kısaltıldı. [8][9] | Haftalık ortak hedef iyi çalışır, küçük gruba göre ölçeklenmeli. |
| **World of Warcraft** | Lonca seviyesi ve para kazandıran avantaj 2014'te kaldırıldı. Wiki, sistemin yeni loncalar için engele dönüştüğünü yazıyor. [10][11] | Filo seviyesi savaş gücü vermemeli, yoksa yeni filo hiç yetişemez. |
| **EverQuest, Diablo 4** | EverQuest'te grup tecrübe bonusu 2–6 kişide %2–20 idi, sonra %20–80 denendi. [12] Diablo 4: yakında oyuncu varsa %5, aynı gruptaysa %10. [13] | Ödül bölünse bile toplam pay büyümeli. |

### 10 kişi doğru sayı mı?

Elimdeki veri bunu destekliyor, ama kanıtlamıyor. WoW'da 5.569 loncanın bir aylık verisini yorumlayan bir blog yazısında birlikte oynama yoğunluğu 10 kişide belirgin bir tepe yapıyor. [14] Yazı hakemli bir araştırma değil.

90.000'den fazla WoW karakterini üç yıl izleyen bir çalışma, birlikte oynayanların zaman içinde de birlikte kaldığını buluyor. [15] Bu bulgu "lonca kurarsan oyuncu oyunda kalır" demek değil. Bunu kendi verimizle ölçmeliyiz.

**10 kişinin bizdeki riski:** Harita 1.200 × 1.200 m. Aynı anda 10 gemi gezen bir filo, tek oyuncuyu kolayca bezdirir. Aşağıdaki Şeref Payı bunun için var.

## 4. Önerilen sistem

### 4.1 Filo Kasası (ana mekanik)

| Kural | Önerilen başlangıç değeri |
|---|---|
| Kasaya giren | Her oyuncu batırmada filo zinciri kadar sikke: 1, 2, 3, 4, 5, sonra hep 5 |
| Kişisel sikke | Son vuran bugünkü sikkesini almaya devam eder |
| Görünür olma | Zincir 5'e ulaşınca Sancak Gemisi herkesin haritasında yaklaşık bir daireyle görünür |
| Bozdurma | Sancak Gemisi limana girer, kasa savaşa katılanlara eşit bölünür |
| Bölüşünce | Zincir sıfırlanır, eşit bölünmeyen sikke kasada kalır |
| Kaybetme | Sancak Gemisi batarsa kasanın %50'si batırana geçer, %50'si filoda kalır. Zincir sıfırlanır |
| Savaştan kaçma | Son 30 saniyede savaşmış Sancak Gemisi oyundan çıkarsa batmış sayılır |

**Örnek:** 10 batırmalık zincir kasaya 1+2+3+4+5 ve 5×5, toplam **40 sikke** koyar. Beş kişi savaştıysa kişi başı 8 sikke eder. Bu, bugünkü fiyatla bir Zincir Gülle Sandığı.

Yeni bir para birimi eklemiyoruz. Kasa, mevcut Kral Katili Sikkesi ile dolar.

### 4.2 Şeref Payı (kalabalığa karşı denge)

Kasaya giren sikke, savaş alanındaki sayıya göre çarpılır:

`pay = en fazla 1, (rakip gemi sayısı + 1) / bizim gemi sayımız`

| Savaş | Kasaya giren |
|---|---|
| 1'e 1, 2'ye 1 | %100 |
| 3'e 1 | %67 |
| 5'e 1 | %40 |
| 10'a 1 | %20 |
| 10'a 10 | %100 |

Hasarı düşürmüyoruz, yalnız ödülü düşürüyoruz. Kalabalık yine kazanabilir ama tek gemi avlamak kârlı olmaz.

### 4.3 Öç İşareti

Bir filo üyesi batınca batıran kaptan 10 dakika o filonun gözünde işaretlenir. Öcü alan üye kasaya **+3 sikke** koyar. Aynı kişiye 30 dakikada bir kez işler. Böylece batmak "oyunu kapatma" anı olmaktan çıkıp yeni bir hedefe dönüşür.

### 4.4 Canlı Dizilim

Gemiler denizde gerçekten o şekli alınca filo küçük bir bonus kazanır. En az 3 gemi gerekir.

| Dizilim | Şekil | Bonus | Zayıf yanı |
|---|---|---|---|
| **Savaş Hattı** | Arka arkaya tek sıra | +%5 borda hasarı | Baştan ve kıçtan açık |
| **Kama** | Ok ucu | +%6 hız | Öndeki gemi ilk hedef |
| **Hilal** | Hedefi saran yay | +%5 isabet | Dağınık, tek tek avlanabilir |

- Bonus üye sayısıyla **büyümez** ve üst üste binmez. 3 gemi de 10 gemi de aynı bonusu alır.
- Denizde gemileri bağlayan ince bir ışık çizgisi görünür. Düşman da görür ve dizilimi bozabilir.
- Oyunda zaten tıklanan noktaya gitme var. "Dizilime Gir" düğmesi gemiyi boş yerine yollayabilir.

Azur Lane gibi oyunlarda dizilim menüden seçiliyor. [16] Baktığım oyunlarda, ayrı oyuncuların gerçek konumundan doğan bir dizilim bonusu bulmadım. Taramam sınırlıydı, "dünyada ilk" diyemem.

### 4.5 Vekil Gemi

Az oyunculu bir oyunda filonun en büyük düşmanı boş filo ekranıdır. Vekil Gemi bunu hedefler:

- Üye çıkarken gemisini filoya vekil bırakır.
- Filoda aynı anda en fazla **1 vekil** gezer. Üyenin yelkeni ve adıyla Sancak Gemisi'ne eşlik eder.
- Vekil, sahibinin gücünün yarısıyla savaşır ve oyuncuya ilk ateşi açmaz.
- Sahibi dönünce rapor görür: "Sen yokken gemin 3 savaşa girdi, payın 4 sikke."
- Günlük pay **5 sikke** ile sınırlıdır. Batan vekil sahibine hiçbir şey kaybettirmez.

Aile muhafızlarının Sancak Gemisi'ne eşlik eden yapay zekâsı zaten yazılı ve buna temel olabilir. Skull and Bones'ta boştaki gemiler kaynak toplamaya yollanıyor [17], ama arkadaşının yanında savaşmıyor.

### 4.6 Filo Seferi (haftalık ortak hedef)

Her hafta üç ayaklı bir sefer açılır ve ayaklar **farklı haritalarda** geçer. Örnek: Map 1'de Sancak Gemisi batır, Map 2'de 25 devriye temizle, gece yarısı boss'una katıl.

- Hedef, o hafta oynayan üye sayısına göre ölçeklenir. 2 kişilik filo da bitirebilir.
- Katılan herkes ödül alır, kaçırılan gün ceza getirmez.
- Eski haritalar değerini korur. Bu, "herkes son haritada toplanır" kaygına da cevap.

### 4.7 Kale Sancağı (sonraki aşama)

Filo, bir korsan ailesinin kalesini belirli saatte ele geçirir ve sancağını çeker. Kale sonraki savaşa kadar görünüm ve unvan kazandırır. Aynı anda en az 3–4 filo oynamadan açılmamalı, yoksa kaleler boş kalır.

## 5. Oyuncu ne kazanacak?

| Kazanım | İçerik | Savaş gücü verir mi? |
|---|---|---|
| **Birlikte av** | 250 m içindeki her ek üye toplam NPC ödülünü %8 artırır, en fazla %40. Uzaktaki üye pay almaz | Hayır |
| **Kasa payı** | Kral Katili Sikkesi | Dolaylı, mevcut dükkândan |
| **Dizilim** | Sahada kazanılan %5–6 bonus | Evet, küçük ve bozulabilir |
| **Filo seviyesi** | Arma, isim etiketi, yelken işlemesi, gövde şeridi, duyuru sesi | Hayır |
| **Yaşayan sancak** | Batırılan boss ve alınan kaleler filo sancağına nişan olarak işlenir | Hayır |
| **Konfor** | Hızlı işaretler, ortak harita işareti, filo arkadaşının yanında liman çıkışı | Hayır |

**Verilmemesi gerekenler:** Filo seviyesine bağlı kalıcı hasar veya can, üye başına katlanan bonus, her gün girmeyeni cezalandıran seri. Günlük ödüller üzerine bir araştırma, oyuncuların bunları motivasyon olarak da, kaçırma korkusu ve angarya olarak da gördüğünü buluyor. [18]

## 6. Mevcut üretim kalitemizle ne çıkar?

| İçerik | Elimizdeki yöntem | Zorluk |
|---|---|---|
| Filo penceresi ve 10 kişilik liste | V1 ahşap ve pirinç arayüz | Orta |
| 12–16 filo arması | Google Flow, 4K kaynak | Düşük |
| Filo sancağı yelkenleri | Mevcut yelken görsel sistemi | Düşük |
| Kasa ikonu, 3 doluluk hali | Koyu 3D PBR ikon standardı | Düşük |
| Sancak Gemisi işareti ve kasa ışığı | Mevcut can barı arması ve efektler | Orta |
| Dizilim çizgisi | Deniz üstü tek çizim | Orta |
| Boru, çan ve kasa sesleri | Gerçek foley kayıt | Düşük |
| İşaret bayrakları | 6 hazır işaret: Saldır, Toplan, Yardım, Geri Çekil, Boss, Limana | Düşük |

İşaret bayrakları serbest sohbetten önce gelmeli. Denizcilik temasına uyar, küfür denetimi gerektirmez ve savaşta yazmaktan hızlıdır.

**İsim çakışması:** 8. rütbenin adı şu an "Filo Amirali", tersanedeki gemi grubunun adı da "Ana Filo". Filo kurucusuna **Sancak Reisi** demek karışıklığı önler.

## 7. Başlamadan çözülmesi gerekenler

1. **Sikke toplama açığı.** Aynı rakibi 5 dakika içinde tekrar batırınca altın ve inci düşüyor, **sikke düşmüyor** ve seri artmaya devam ediyor. Batmaya razı bir arkadaş 10 batırmada 55 sikke kazandırır. Cellat Sancağı 60 sikke.
   *Çözüm:* Aynı azalma sikkeye ve seriye de uygulanır. Bu düzeltme filodan bağımsız olarak da yapılmalı. Kod: `server/src/rooms/DenizOdasi.ts`, `pvpOlumIsle`.
2. **Dükkânın girişi yok.** Gizli Koy Loncası'nın iki haritadaki konumu da boş. Kod: `client/src/kralKatiliLonca.js`, `LONCA_KONUMLAR`.
3. **Kalıcı kayıt yok.** `render.yaml` ücretsiz planı gösteriyor. Bu planda sunucu 15 dakika boş kalınca uyur, diskteki dosyalar her yeniden başlatmada silinir, ücretsiz veritabanı 30 günde sona erer. [19]
   *Çözüm:* Kalıcı bir veritabanı ve her kaptana gizli bir kimlik anahtarı. Google ile giriş sonra eklenebilir.
4. **Sikke tarayıcıda.** Bakiye oyuncu tarafından değiştirilebilir. Filo Kasası en baştan sunucuda tutulmalı. Kişisel bakiye de hesap sistemiyle sunucuya taşınmalı.
5. **Sunucu yükü.** Grup üyeleri mesafeye bakılmadan sürekli güncelleniyor. 10 üyede uzaktakiler saniyede 1–2 güncellemeye düşürülmeli. Ücretsiz planda 0,1 işlemci var [19], bu yüzden 10'a 10 savaş yayından önce ölçülmeli.

## 8. Yapım sırası

| Aşama | İçerik | Kalıcı kayıt gerekir mi? |
|---|---|---|
| **0. Temel** | Sikke açığını kapat, dükkâna liman konumu ver | Hayır |
| **1. Filo denizde** | 10 üye, yakınlık şartlı ödül, filo listesi, işaret bayrakları, harita değişince kopmama | Hayır |
| **2. Filo Kasası** | Zincir, Sancak Gemisi, Şeref Payı, Öç İşareti | Deneme için hayır, yayın için evet |
| **3. Kalıcı filo** | Kimlik, veritabanı, filo adı, arma, seviye, yaşayan sancak | Evet |
| **4. Farkımız** | Canlı Dizilim, ardından Vekil Gemi | Dizilim hayır, vekil evet |
| **5. Uzun hedef** | Haftalık Filo Seferi, sonra Kale Sancağı | Evet |

1. ve 2. aşama önce küçük bir grupla denenebilir. Kasa eğlenceli değilse hesap sistemine yatırım yapmadan öğreniriz.

### Neyi ölçelim?

- Filolu ve filosuz oyuncuların 1. ve 7. gün geri dönüşü. Filoya zaten hevesli oyuncular gireceği için fark tek başına kanıt sayılmaz.
- Oturumların kaçında en az 2 filo üyesi birlikte oynadı?
- Batırmaların kaçı 3'e 1 veya daha dengesiz?
- Kasaların yüzde kaçı limana ulaştı? Hep ulaşıyorsa risk az, hiç ulaşmıyorsa ceza fazla.
- Saat başına üretilen sikke

## 9. Senin kararın gereken noktalar

| Soru | Önerim |
|---|---|
| Kasa batınca ne kadarı gitsin? | %50. Acıtır ama filoyu dağıtmaz |
| 10 üyenin hepsi aynı anda denize çıkabilsin mi? | Evet, Şeref Payı ile dengeleyerek |
| Bir oyuncu kaç filoda olabilsin? | 1. Sadakat ve rekabet net kalır |
| İlk fark yaratan özellik hangisi? | Canlı Dizilim. Kalıcı kayıt gerektirmez ve izleyen hemen anlar |

## 10. Araştırmanın sınırları

- Sayısal öneriler (zincir, %8, %50, 250 m) başlangıç değeridir. Oyunda denenmedi.
- Sea of Thieves bilgileri oyuncu wikisinden, Pirate Storm bilgisi 2012 tarihli bir haberden geliyor.
- EVE (2016), Clash Royale (2020) ve Albion (2020 civarı) kuralları o tarihlere ait, bugün değişmiş olabilir.
- 7, 10–13 ve 16–18 numaralı kaynakların yalnız arama özetini okudum, sayfaların tamamını değil. 15 numaranın yalnız özetini okudum.
- Naval Action ve Puzzle Pirates'a da baktım, karşılaştırmaya koyacak kadar sağlam kural bulamadım.

## Kaynaklar

1. [Sea of Thieves Wiki: Alliance](https://seaofthieves.wiki.gg/wiki/Alliance)
2. [Sea of Thieves Wiki: Guilds](https://seaofthieves.wiki.gg/wiki/Guilds)
3. [MMOHuts: Pirate Storm Guild Islands](https://mmohuts.com/?p=77798)
4. [World of Sea Battle B20, Temmuz 2026](https://www.worldofseabattle.com/en/news/d782d3df-17f1-4180-b67e-2f91d5ce460a)
5. [World of Sea Battle B13, Kasım 2024](https://www.worldofseabattle.com/en/news/3d2f9a62-1a8a-463f-aaa7-6041a4797ad2)
6. [EVE Online: Command Bursts, 2016](https://www.eveonline.com/article/command-bursts)
7. [Albion Online: Disarray geliştirici mesajı](https://devtrackers.gg/albion/p/7d1598de-disarray-zerg-debuff)
8. [Clash Royale: Clan Wars 2, 2020](https://supercell.com/en/games/clashroyale/blog/release-notes/clan-wars-2-is-here/)
9. [Clash Royale: Kasım 2020 güncellemesi](https://supercell.com/en/games/clashroyale/blog/release-notes/november-update-1-3)
10. [Engadget: WoW lonca seviyesi değişiklikleri, 2014](https://www.engadget.com/2014-06-30-warlords-of-draenor-guild-leveling-and-guild-perk-changes.html)
11. [Warcraft Wiki: Guild advancement](https://warcraft.wiki.gg/wiki/Guild_advancement)
12. [Allakhazam: EverQuest grup bonusu](https://everquest.allakhazam.com/story.html?story=1654)
13. [Maxroll: Diablo 4 tecrübe](https://maxroll.gg/d4/resources/experience)
14. [Life With Alacrity: lonca boyutu ve bağlılık, 2005](https://lifewithalacrity.github.io/2005/10/dunbar_group_co.html)
15. [Poor ve Skoric: Play Together, Stay Together?, 2016](https://scholars.cityu.edu.hk/en/publications/play-together-stay-together-community-cohesion-and-stability-in-a/)
16. [Azur Lane Wiki: dizilimler](https://blhx.fandom.com/wiki/Shipinfo)
17. [Ubisoft: Skull and Bones Season 2](https://news.ubisoft.com/en-us/article/4RddZ7B3CImvgfaNSFAcJg/skull-and-bones-season-2-chorus-of-havoc-is-out-now-heres-everything-you-need-to-know)
18. [Daily Quests or Daily Pests?, 2022](https://research-portal.uu.nl/en/publications/daily-quests-or-daily-pests-the-benefits-and-pitfalls-of-engageme/)
19. [Render: ücretsiz plan sınırları](https://render.com/docs/free)
