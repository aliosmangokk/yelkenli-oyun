# Pirates of Goktuga: Oyun Tanıtımı (Derin Araştırma İçin)

> Bu belge oyunu hiç görmemiş bir araştırmacıya (Gemini Deep Research) oyunu baştan sona anlatmak için yazıldı. Sayılar 2026-12-13 tarihli koddan alınmıştır.
> En altta araştırmada cevaplanmasını istediğim sorular var.

---

## 1. Kısaca oyun

- **Adı:** Pirates of Goktuga. **Evrenin adı:** Batık İmparatorluk.
- **Tür:** Tarayıcıda oynanan, çok oyunculu (MMO tarzı), yukarıdan eğik kameralı (2.5D/3D) **yelkenli gemi savaş oyunu**. Oyuncu bir korsan kaptanıdır; tek bir gemiyi yönetir.
- **Ton:** Karayip korsanları havası (lanetli hazine, hayalet gemi, korsan aileleri, rom, ödül posteri) ama özgün karakter ve isimlerle. Görsel dil koyu, gerçekçi, sinematik (mobil/çizgi film değil).
- **İlham alınan oyunlar:** Seafight, Pirate Storm, Windward, Age of Empires (arayüz sadeliği), DarkOrbit (yapı olarak).
- **Platform:** Masaüstü tarayıcı. Kurulum yok; bağlantıya tıklayıp kaptan adı yazarak girilir.
- **Durum:** Canlıda, erken aşama, küçük oyuncu kitlesi. Tek geliştirici + yapay zekâ yardımı.

## 2. Teknik yapı

- **İstemci:** Three.js (WebGL) + Vite. Adalar 4K yapay zekâ ile çizilmiş şeffaf görseller (2.5D), gemi gövdeleri 3D model (GLB), yelkenler ve halatlar kodla üretilen 3D, kumaş gibi dalgalanan yelkenler.
- **Sunucu:** Colyseus (Node.js, TypeScript). Sunucu yetkili, saniyede 20 adım simülasyon. Oyuncular yalnız yakınındaki şeyleri alır (alan bazlı yayın / AOI).
- **Ortak kurallar:** Hasar, hareket, NPC kuralları istemci ve sunucuda aynı dosyadan çalışır.
- **Barındırma:** Render (Frankfurt), ücretsiz/küçük plan.
- **Kayıt sistemi (zayıf nokta):** Gerçek hesap/şifre ve veritabanı yok. İlerlemenin çoğu oyuncunun tarayıcısında (localStorage) duruyor; sunucu bazı şeyleri (kaptan özellikleri, filolar) dosyada tutuyor, ama ücretsiz plan diski silebiliyor.
- **Harita boyutu:** Her harita 1.200 m × 1.200 m kare deniz. Haritalar arası geçiş belirli bir "geçit" noktasından.
- **Atmosfer:** Map 1'de tropik yağmur, şimşek, papağan sürüleri, Amazon hayvan sesleri; Map 2'de kar, kış sisi, tipi fırtınası, kuzey ışıkları.

## 3. Kontroller

| Tuş / Fare | İş |
|---|---|
| Sağ tık (denizde) | Gemiyi oraya sür |
| Sol tık (gemiye) | Hedef kilitle |
| SPACE | Ateş / saldırı başlat (toplar kendi dolum sürelerinde salvo atar) |
| 1 | Kalkan (2.6 sn, hasarı %65 azaltır; ilk 0.75 sn %85 "Kusursuz Siper"; 16 sn bekleme) |
| 2 | Barut fıçısı / mayın bırak (14 sn bekleme) |
| 6 | Gülle türü seç (Demir / Kar Güllesi) |
| R | Tamir aç/kapa (her saniye canın %10'u; ateş edince veya vurulunca kapanır) |
| K | Yetenek ağacı |
| B | Tersane / Market |
| Z | Envanter / Depo |
| M | Dünya haritası (harita harita ilerleme, kilitli haritalar kapalı) |
| Tab | Canlı PvP ve Kral Katili sıralaması |

- Not: Eski bir sürümde toplar Q / W / E tuşlarıyla ayrı ayrı ateşleniyordu (sol borda / ön / sağ). Bu mod arşivde duruyor, şu an kullanılmıyor. **Q, W, E, R tuşları yeniden tasarlanabilir.**
- Zıpkın sistemi kodda var (Demir Zıpkın → Altın Leviathan, 5 seviye), alt bardan kaldırıldı.

## 4. Savaş sistemi (en önemli kısım)

### 4.1 Toplar: 3 tür
| | Demir Top | Altın Top | İnci Top |
|---|---|---|---|
| Nasıl alınır | 350 Altın | 1.400 Altın | 800 İnci (değerli para) |
| Top başı hasar | 2.20 | 2.60 | 3.00 |
| İsabet | 50 | 65 | 75 → 81 |
| Kritik şansı | %8 | %14 | %22 → %35 |
| Menzil | 70 m | 90 m | 130 m → 148 m |
| Dolum | 5.0 sn | 4.0 sn | 2.5 → 2.3 sn |
| Zırh delme | %0 | %0 | %8 → %12.5 |

- **İnci Top** en değerlisi. Limandaki **Demirci**'de seviye seviye geliştirilir (şu an 5. seviyeye kadar açık; tabloda 10'a kadar planlı). Gelişim hasarı değil isabet, kritik, menzil, dolum ve zırh delmeyi artırır.
- Toplara nadir rastgele özellik gelebilir (%4–10 şansla): Can Çalma, Zırh Delme, Keskin Nişan (+kritik), Uzun Namlu (+menzil).
- Oyuncu toplarını envanterde **Sol Borda / Orta (Ön) / Sağ Borda** yuvalarına sürükleyip yerleştirir. Bir gemide onlarca top olabilir (borda başına en fazla 40).
- Toplar türüne göre 3 gruba ayrılır (Demir grubu, Altın grubu, İnci grubu); her grup kendi dolum süresiyle ayrı salvo atar.
- **İsabet ıskalamayı değil hasar oranını belirler:** oyuncu gülleleri suya düşmez; isabet %75 ise salvonun çekirdek hasarının %75'i işler.
- **Yarım menzil bonusu:** Hedef menzilin yarısındaysa +%25 kritik şansı ve +%15 kritik hasar. Yakına girmek ödüllendirilir.
- Hasar ±%20 rastgele sapar.

### 4.2 Hasarı büyüten çarpanlar
Salvo hasarı = toplam top hasarı × isabet × şu çarpanlar:
- Gemi modeli (korvet ×1.06, kalyon ×1.14, elit ×1.22, koleksiyon ×1.24)
- Filo (o gün aktif her filo üyesi için +%1, en fazla +%10)
- Barut açıksa +%10 (barut parayla alınır, gülleyle birlikte tükenir)
- Kaptan özellikleri (+/− yüzde)
- Yetenekler (kritik istifi, aile gemilerine ek hasar vb.)

### 4.3 Hedefte hasarı azaltanlar
- Zırh (gemi + yetenek; topun zırh delmesi düşürür)
- Güverte hasar engeli + kaptan özelliği engeli (toplam en fazla %35)
- Kalkan (%65 / %85)
- Kar güllesi hedefe +%15 hasar ve 3.6 sn yavaşlatma uygular.

### 4.4 Diğer savaş araçları
- **Mayın (barut fıçısı):** 38 + hedef canının %10'u hasar.
- **Çarpışma:** iki gemi birbirine girince ikisi de hasar alır.
- **Tamir:** savaş dışında hızlı can doldurma; limanda otomatik tamir.
- **Gülle ve barut ekonomisi:** gülle 2 Altın, barut 3 Altın. Her salvo gülle harcar.

## 5. Gemi ve ekipman

### 5.1 Gemiler
| Gemi | Can | Zırh | Borda başı top yuvası | Hasar çarpanı |
|---|---|---|---|---|
| Hızlı Korvet | 265 | 3 | 6 | ×1.06 |
| Savaş Kalyonu | 410 | 6 | 10 | ×1.14 |
| Elit Gemi | 560 | 9 | 13 | ×1.22 |
| Özel koleksiyon gemileri (Altın Kartal, Buz Ejderha, Lotus, Mor Kraken, Suikastçi…) | 600 | 10 | 13 | ×1.24 |
| Map 2 özel gemileri (Buzkıran Fırkateyn vb.) | ~540–550 | 7–8 | 13 | ×1.20–1.23 |

- Gövde boyanabilir (gövde, şerit/altın süsleme renkleri). Yelken kesimi, pruva ve bayrak seçenekleri var.

### 5.2 Güverteler (8 yuva)
- Gemiye 8 ek güverte takılır. Her yuvaya 2 seçenek:
  - **Ahşap Güverte** (4.500 Altın): +1 sol / +1 sağ top yuvası, +%1 hız, +%2 can, %0.5 hasar engeli. 20 batışa dayanır.
  - **İnci Güverte** (120 İnci): +2 / +2 top yuvası, +%2 hız, +%4 can, %1.25 hasar engeli. 60 batışa dayanır.
- **Önemli kayıp mekaniği:** Oyuncu her battığında takılı güvertelerin dayanıklılığı 1 düşer; 0'a inen güverte yok olur. Batmanın bedeli var.
- Güverte = daha çok top = daha çok hasar. Güverte doğrudan güç ilerlemesidir.

### 5.3 Yelkenler
- Yelken hızı ve dönüşü artırır (Altın yelken +10, İnci +20, özel paket +25 taban).
- **Elit Yelken:** 10 seviye. Her seviyenin 3 aşınma kademesi var: Yıpranmış → Tuz Görmüş → Tersaneden Yeni Çıkmış. Bir sonraki seviye, öncekinin 3 kademesi tamamlanmadan açılmaz. Uzun koleksiyon kuyruğu.
- Boss'lar ve NPC'ler batınca yelken düşebilir (%35 ekipman düşme şansı).

## 6. Karakter ilerlemesi

### 6.1 Seviye ve rütbe
- XP ile seviye atlanır. Eğri yumuşaktır (seviye N için ≈ 120 + 55n + 18n^1.85 XP); üst sınır yok, ileride "prestij" düşünülüyor.
- Her 2 seviyede bir rütbe: Miço → Denizci → Topçu Başı → Reis → Kaptan → Kıdemli Kaptan → Korsan Beyi → Filo Amirali → Efsane Amiral.

### 6.2 Kaptan Yemini ve 3 özellik yuvası
- Oyuna başlarken 6 yeminden biri seçilir (kalıcı, 1. yuvaya mühürlenir):
  Barutçu (hasar/menzil), Rüzgâr Hırsızı (hız/dönüş), Demir Kalkan (can/engel), Kızıl Nişancı (kritik), Kara Kaçakçı (altın/inci/XP), Deniz Kurdu (güçlü ama bir olumsuz bedeli var).
- Toplam 3 özellik yuvası var; diğer yuvalar sonra doldurulur.

### 6.3 Yetenek ağacı [K]: Kaptanlık Kodeksi
- En fazla 26 puan. Merkezde "Demir Taç Yemini" (+can, +altın) ve "Ağır Borda Donanımı" (+top yuvası).
- 4 dal, her dalın sonunda güçlü bir **mühür** yeteneği; **aynı anda yalnız 1 mühür** açık olabilir (oyuncu seçmek zorunda):
  - **I · Kızıl Barut & Volkan** (saldırı): dolum, zırh delme, kritik istifi (Korsan Gazabı), isabet, yakın kritik → Mühür: **Volkan Kıyameti** (patlama)
  - **II · Kara Lotus & Rüzgâr** (manevra): dönüş, seyir hızı, kaçınma, pusu (sisten çıkınca menzil + kritik) → Mühür: **Dokuz Kuyruklu Fırtına**
  - **III · Demir Taç & Batık Zırh** (dayanıklılık): zırh, can çalma, kalkan ustalığı, tamir, can %30 altında direniş → Mühür: **Ölümsüz Armada**
  - **IV · Kurukafa & Leviathan** (ganimet): sandık toplama, gülle tasarrufu, zıpkın, mayın, aile gemilerine ek hasar → Mühür: **Altın Şelale Fermanı**
- Seviye 8'e kadar ücretsiz sıfırlama, sonra 250 Altın.

## 7. Ekonomi

- **Altın:** ana para (NPC batırma, görev, sandık). Demir/Altın top, Ahşap güverte, gülle, barut, filo kurma (30.000).
- **İnci:** değerli para (görev, aile gemileri, boss). İnci Top (800), İnci Güverte (120), İnci Top geliştirme (150 → 2.400).
- **Kral Katili Sikkesi:** yalnız PvP'den. Batmadan art arda oyuncu batırdıkça seri kadar sikke (+1, +2, +3…); serisi olan birini batırırsan onun serisi kadar ek sikke. Gizli Koy Loncası'nda harcanır: perçin (12), rozet (25), özel yelken (60), Suikastçi gemisi (100).
- Oyuncular arası ticaret / pazar **yok**.

## 8. Dünya ve haritalar

### Map 1: Tropik takımada (geçici ad "Unutulmuşların Adası")
- Aztek/İnka yağmur ormanı adaları: güneş piramidi, şelaleler, cenote, altından geçilebilen asma köprüler. 12 ada, başlangıç limanı "Başkent Tersanesi" (güvenli bölge, PvP yok).
- **2 korsan ailesi**, her biri kendi adasında kale tutar:
  - **Kara Lotus Hanedanı:** 4 kademe (Gözcü → Akıncı → Korvet → **Kara Lotus Hükümdarı** sancak gemisi).
  - **Kara Kanlı Kızılbaşlar:** 3 kademe, daha zor ve daha çok ödüllü (→ **Kara Kanlı Sancakbeyi**).
- Aile davranışı: Her aile ~5 kalıcı gemiyle devriye atar (gözcü, akıncı, muhafız, sancak). Kalesine yaklaşınca alarm yükselir, daha büyük gemiler çıkar, ganimet artar. Bir aile gemisi zorlanınca yakındaki kardeş gemiler yardıma gelir. İki aile sınırda birbiriyle de savaşır.
- NPC'ler oyuncu batırdıkça **rütbe yıldızı** kazanır (★ → ★★★), güçlenir ve daha çok ödül verir.
- Oyuncu bir aileye karşı **Aile Düşmanlığı** ve **Korsan Namı** biriktirir (unvan verir).
- **Sancak gemileri** batınca **Kuzey Haritası** parçası düşer. 2 parça toplanınca Map 2'ye giden Buz Geçidi açılır.
- **Görev verici: Amiral Rodrigo de Solis.** Ormanın yuttuğu, güneş usturlabına takıntılı yaşlı bir İspanyol amiral. Aynı zamanda yeni oyuncu eğitmeni.

### Map 2: Donmuş Kuzey Fiyordu (geçici ad)
- Hansa/kuzey Avrupa havalı karlı liman şehri + 5 karlı ada. Liman koruması yok (daha tehlikeli).
- 18 "Kuzey Filosu" gemisi denizin her yerinde devriye gezer, kar güllesi atar.
- **Tipi fırtınası:** belirli aralıklarla çıkar (~75 sn), görüş ve mini harita kısıtlanır.
- **Kar Boss:** sunucuda 25 Kuzey devriyesi batırılınca çıkar (ortak sayaç, herkes katkı verir).
- **Gece yarısı olayı:** Her gece TSİ 00:00'da kuzey ışıkları altında hayalet "Donmuş Filo" ve imparatorluk amiral boss'u çıkar. Yenilince **Buz Tacı** rozeti.
- **Görev verici: Magnus Eisenbart** ("Demirsakal"), yaşlı kuzey kaptanı.
- Haritaya özel gemiler, yelkenler ve Kar Güllesi.

### Map 3 ve sonrası (planlı)
- Map 3 "Demir Taç Suları" kodda tanımlı ama kapalı. Plan: Vikingler, sonra harita harita farklı dünya medeniyetleri (dünya turu). Her haritada yeni gülle türü, haritaya özel elit gemi/yelken/top, kendi boss'u ve kendi saati.

## 9. Görevler ve hikâye (şu anki hâli, zayıf)

- **Map 1 görev zinciri (6 görev):** 3 korsan batır → 4 Lotus gemisi batır → 3 hazine sandığı topla → 4 Kızılbaş batır → 1 sancak gemisi batır → 2 Kuzey Haritası parçası topla. Her biri mektup tarzı kısa bir metinle verilir (Altın + XP + İnci ödülü).
- **Map 2 görev zinciri (4 görev):** 5 devriye batır → tipide hayatta kal → 2 Donmuş Filo gemisi batır → Buz Tacı'nı al.
- **Eğitim:** Rodrigo adım adım öğretir (sür, kilitle, ateş et, yemin seç, ödül seç, top tak, gülle al, filoya başvur).
- **Ana hikâye taslağı:** Batık İmparatorluk batmadan önce son imparator hazineyi ve tacın bir yarısını kuzeye kaçırdı. Ama oyuncunun kim olduğu, ana kötü, büyük gizem, seçimler **henüz yok**.
- Görevler şu an "X tane batır" sayacı; keşif, seçim, sır, dallanma yok.

## 10. Sosyal sistemler

- **Filo (lonca):** En fazla 10 kişi. 30.000 Altın ile kurulur. Ad + 3 harflik kısaltma (gemide kılıçlı kalkan armasında görünür). Tek mekaniği: o gün aktif olan her üye için tüm üyelere +%1 hasar. Filo kasası, filo savaşı, toprak kontrolü **yok**.
- **Grup:** Geçici; grup içinde dost ateşi kapalı.
- **PvP:** Açık denizde her yerde (limanda ve doğuştan sonra 8 sn koruma dışında). İlk saldıran kendi korumasını kaybeder. Ödülü Kral Katili Sikkesi ve sıralama. PvP lideri etiketi.
- **Sohbet:** Tüm haritalar ortak genel sohbet + geliştiriciye geri bildirim sekmesi.

## 11. Liman

- Limana girince "Liman Merkezi" açılır: kişilere tıklayarak işlem yapılır. Şu an: Görev verici (Rodrigo / Magnus), Tüccar (market), Demirci (İnci Top geliştirme), Depocu (envanter). Planlı: Tersaneci, Yelkenci, Gizli Koy Loncası.
- Portreler sinematik, tek ışıklı resim tarzında.

## 12. Bildiğim eksikler

1. Hikâye ve ana gizem yok; oyuncu keşfetmiyor, seçim yapmıyor, bir sırra ortak olmuyor.
2. Oyun sonu (endgame) belirsiz. Haritalar arası denge sorunu: ödüller harita harita artarsa herkes son haritaya kaçar.
3. Filonun amacı zayıf (yalnız +%1 hasar).
4. Oyuncular arası ticaret yok.
5. Kalıcı hesap ve veritabanı yok.
6. Günlük/haftalık döngü, sezon, dünya olayı yok (gece yarısı boss'u dışında).
7. Q / W / E / R tuşlarının anlamlı bir aktif yetenek sistemi yok.

---

## 13. Araştırmada cevaplanmasını istediğim sorular

Lütfen yüzeysel değil, kaynaklı ve derin cevap ver. Oyuncu psikolojisi, ekonomi, topluluk ve tasarım açısından incele; her bölümün sonunda "Pirates of Goktuga'ya ne alınmalı, nasıl uyarlanmalı" diye somut öneri yaz.

1. **Uzun soluklu MMO'larda oyuncuyu yıllarca ekrana kilitleyen şey nedir?** (alışkanlık döngüleri, sosyal bağ, statü, kayıp korkusu, merak, değişken ödül, kimlik)
2. **Seafight (2006–2015 civarı) neden bu kadar büyük bir kitleye ulaştı?** Türkiye'deki etkisi, ödeme modeli, PvP kültürü, klanlar, ekipman ilerlemesi, neden düştü?
3. **Pirate Storm neden başarılı oldu ve neden çabuk söndü?** Güçlü yönleri neydi, hangi kararlar onu bitirdi?
4. **DarkOrbit neyi başardı?** Uzun ömrü, şirket savaşları, kapı/harita sistemi, ekonomi, para kazanma modeli.
5. **Metin2, Knight Online, Silkroad Online:** İnsanlar saatlerce neden kasıldı? Neyi merak ettiler, ne heyecanlandırdı? (artı basma/geliştirme kumarı, nadir eşya düşmesi, krallık/ulus savaşı, kale kuşatması, ticaret kervanı, ortak düşman)
6. **Windward / Windward Horizon neden beğenildi?** Gemi savaş hissi, keşif, ticaret, filo. Bizim oyuna neler entegre edilebilir?
7. **"Hep eksik kalan tamamlanma hissi" nasıl yaratılır?** Koleksiyon setleri, aşamalı kilitler, neredeyse tamamlanmış hissi, nadir parça avı; ama oyuncuyu bıktırmadan.
8. **Anlamlı seçim ve kayıp hesabı:** Oyuncu bir yolu seçince diğerini merak etsin, gerçekten kazanıp kaybetmeyi hesaplasın. Hangi oyunlar bunu iyi yaptı (sınıf/ulus seçimi, geri alınamaz kararlar, risk alan geliştirme)?
9. **Filo (lonca) sistemleri:** Bu oyunlarda filolar/klanlar/şirketler ne yaptı? Toprak/liman kontrolü, filo savaşları, ortak boss, filo seviyesi, rütbeler. 10 kişilik küçük filoya neler eklenebilir?
10. **Q / W / E / R aktif yetenekleri:** Gemi savaş oyunlarında ve MOBA'larda hangi aktif yetenekler iyi çalıştı? Bizim 4 dallı yetenek ağacımıza ve korsan temasına uygun 4 tuş önerisi.
11. **Keşif ve sır:** Oyunculara "bunu ilk ben buldum" dedirten gizli yerler, ipuçları, topluluğun birlikte çözdüğü bulmacalar, sunucu ilkleri.
12. **Haritalar arası denge:** Yeni haritalar açılınca eski haritaların değerli kalması için başka oyunlar ne yaptı?
13. **Sezonlar ve dünya olayları:** Sunucu çapında, oyuncuların eylemleriyle sonucu değişen olaylar nasıl tasarlanır?
14. **Bu oyunların düşüş sebepleri:** Kazanmak için öde (pay-to-win), enflasyon, içerik kuraklığı, hile, yeni oyuncuyu ezen PvP. Bunlardan nasıl kaçınırız?
