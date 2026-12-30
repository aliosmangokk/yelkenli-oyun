# 70 · Filo Sistemi
**Bağlı paketler:** 20 (`filoHasarC` salvo çarpanı), 60 (isim plakası), 71 (sunucu mesajları)

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/filo.js` → `FILO_BEDEL 30000`, `FILO_MAX_UYE 30`, `FILO_BONUS_UYE 10`, `FILO_MAX_SUBAY 3`, `FILO_AD_EN_AZ 3`, `FILO_AD_EN_COK 20`, `FILO_UYE_HASAR 0.01`, `FILO_RENKLERI`, `kisaltmaTemizle`, `filoAdTemizle`, `filoRenkDogrula`, `filoHasarCarpani`, `filoBilgiHatasi` | Kurallar |
| `server/src/filo.ts` | Tüm haritaların ortak filo kaydı (`server/filolar.json`), aktif üye sayımı (`aktifUyeSay`) |
| `server/src/rooms/DenizOdasi.ts` → `filoUygula`, `filoYayinla`, mesajlar `filo_kur`, `filo_davet`, `filo_cevap`, `filo_ayril`, `filo_cikar`, `filo_renk`, `filo_liste_iste`, `filo_basvur`, `filo_basvuru_cevap` | Sunucu akışı; `schema.filoKisaltma`, `schema.filoRenk` |
| `client/src/filoPanel.js` | Geniş filo sayfası: Üyeler · Filo Kasası · Adalar · Yönetim · Tüm Filolar · Filo Kaçakçısı |
| `client/src/isleme.js` | Pirinç oyma süs (köşe, kanat, alt); Batış ekranı ve filo sayfası ortak kullanır |
| `client/src/filoArma.js` | Kılıçlı Kalkan SVG arması |
| `client/src/ag.js` → `filo*Yolla` | İstemci mesajları |
| Önizleme | `client/filo-onizleme.html` (`filoOnizleme.js`) |
| Araştırma | `docs/FILO_SISTEMI_ARASTIRMA.md` |

## Kurallar (V1 §6'dan taşındı) — Filo Sistemi, Kalkanı & İsim Plakası (2026-12-08)
- Üst menüdeki `Filo` düğmesinden **`30.000 Altın`** ile kurulur; ad + en fazla 3 harf kısaltma girilir (en fazla `30` üye; o gün aktif olan her üye için `+%1` hasar). Kurallar `shared/filo.js`, sunucu kaydı `server/src/filo.ts` (`server/filolar.json` + üyelerin tarayıcısındaki `filoKopya`), panel `client/src/filoPanel.js`. Kısaltma gemide **Kılıçlı Kalkan** armasında görünür (`client/src/filoArma.js`, önizleme `client/filo-onizleme.html`).
  - Yerleşim: PvP kurukafası isim satırının **solunda** (`53×32px`), filo kalkanı **sağında** (`61×42px`); orta çizgileri ve dışa taşmaları (`43px`) aynıdır. İkisi de `position:absolute` ile asılır, yer kaplamaz; can barı, isim satırı ve güverteler her isim uzunluğunda aynı eksende kalır.
  - *Neden:* Satır içine konan rozetler kutuyu genişletip güverteleri can barının ortasından `46px`'e kadar kaydırıyordu; ölçüleri birebir eşit olunca da dolu kutu kalkandan ağır görünüyordu.

## Filo Adası (2026-12-30)
| Yer | Ne |
|---|---|
| `shared/filoAdaYer.js` | Denize göre ada tablosu: 8 kule yeri, iç liman, çıkışlar, savunma ailesi, bina resimlerinin yeri |
| `shared/kule.js` | 4 seviye, can/hasar/menzil; `kuleEsitle` |
| `shared/filoAda.js` | Sahiplik, fetih, bedeller, bağış, dört bina (`BINALAR`), savunma gemisi (`TERSANE_SEVIYELERI`), pazar kesintisi, iç liman alanı (`filoLimanindaMi`) |
| `shared/filoEmek.js` | Emek: günlük sayaçlar, kereste üretimi, gülle payı, Filo Seviyesi, aylık ödüller |
| `client/src/filoBina.js` | Bina seviye katmanları ve resimleri |
| `server/src/filoAda.ts` | Tek ortak kayıt (`server/filoAda.json`, git dışı; deneme için `FILO_ADA_DOSYA`) |
| `DenizOdasi.ts` → `adaYayinla`, `adaEsitle`, `adaSnAdim` | Mesajlar: `filo_ada`, `filo_ada_kule`, `filo_bagis`, `filo_bagis_ok`, `filo_hazine_pay` |
| `client/src/filoAda.js`, `filoPanel.js` → `adaCiz`, `render/kule.js` | Tek oyunculu kayıt, "Adalar" sekmesi, kule görseli |

- **On dört denizde ada var:** Baharat, Unutulmuşlar (`map1`), Niflheim, Penglai, Endülüs, Avustralya, Mısır, Donmuş Kuzey (`map2`), Fırtına Kıyısı (`karayip`), Japonya, Batı Afrika, Sibirya, Kanada, Muson. Yerleri tek tabloda: `shared/filoAdaYer.js` (`FILO_ADALAR`). Her adanın sahibi, kuleleri ve binaları ayrı kayıttır; çizimi ve planı ayrı, kuralı ortaktır. Santorini PvE kaldı, oradaki eski ada boş durur. Liman değildir, korumaz. İç limana giren gemiye **"Filo Sayfası"** düğmesi çıkar.
- **Ele geçirme:** sekiz kule yıkılınca ada açılır. İç limandaki filo yüzdeyi doldurur: tek gemi saniyede %1 (`FETIH_YUZDE_SN`), her ek gemi +%25 hız (`FETIH_UYE_EK`). Birden çok filo varsa gemisi çok olan ilerler, eşitlikte durur; rakibin doldurduğu önce boşalır. Kural `adaFetihAdim`, ekrandaki çubuk `#filo-fetih` (`main.js`). El değişince kuleler Sv.1'e, tersane bir seviye aşağı iner. Kule ve savunma gemisi ganimet bırakmaz.
- Kuleyi yalnız Başkan ve Yöneticiler geliştirir (Filo Kasasından altın + inci). Kasaya her üye, tersaneye yalnız sahip filonun üyeleri bağış yapar.
- **İnşaat süresi (kullanıcı isteği):** `KULE_INSA_SN` · yeniden kurma 10 dk, Sv.2 30 dk, Sv.3 2 sa, Sv.4 6 sa. Bedel başta çekilir; kule süre boyunca eski seviyesiyle savaşır; yıkılırsa inşaat da yanar, bedel dönmez. Bitiş anı `kuleler[].bitis` (ms), `adaInsaatBitir` saniyede bir tamamlar; istemci sunucu saatine göre düzeltir (`filo_ada.simdi`).
- **Kule çizimi: B Korsan Hisarı (kullanıcı seçti, 2026-12-31).** Taş gövde, kalas güverte, Sv.3'ten sonra bakır saçak, Sv.4'te altın kaplama küpeşte. 24 m yerde boylar: 20 / 24 / 29 / 33 m (eski Sv.4 45 m idi, "uzun" bulundu). Enkaz alçak kütüktür. Kesen betik: `docs/filo-kule/korsanKule.py`; bastığı kutular `render/kule.js` → `GOVDE`'ye yazılır. Resim ortaktır, adanın kayasına `FILO_ADALAR.<harita>.tas` renk çarpanıyla uyar (kum ve kireç adalarında yoktur).
- **Yıkık kule yangını (onaylı):** `render/kuleYangin.js`. Yaklaşık 30 sn alev, sonra kor, 95. saniyeden sonra ince duman. Kule başına iki düz yüzey; parçacık ve gerçek ışık yok. Alevi ön duvar örter (`kule/yangin1-4.webp`: R oyuk, G ön duvar, B is; üreten `docs/filo-kule/yanginMaske.py`). Enkaz resmi değişirse maske ve `YER` kökleri de değişmeli. Duman deniz düzlemine yatırılır, gemileri örtmez.
- **Resimlerin kaynağı (Google Flow, kullanıcının Chrome'u):** proje adı **"Yelkenli Oyun - Filo Adası ve Kuleler"** · https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866
  - Ada (son sürüm, "Painting massive volcanic island…"): https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/ae17aeb9-3a70-46ce-adee-ce8d237d40e9
  - Kuleler, Korsan Hisarı (sağda üstteki sürüm sağlam, en alttaki enkaz): https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/5269fb22-7e4e-4a01-a404-205917862fc9
  - Eski kuleler (2026-12-31'de değişti): https://flow.google.com/project/17861593-9eeb-4e96-b6d5-d2b8c3b40866/edit/31fc5507-93a5-4efa-8372-0253f3b85ba2
  - Yereldeki 4K asılları: `client/public/atolye_haritalar/map3/kaynak/santorini_11_filo_adasi_4K.jpg`, `docs/filo-kule/kuleler/korsan-saglam-4k.jpg`, `korsan-yikik-4k.jpg` (eski kuleler: `kaynak-seviyeler-4k.jpg`, `kaynak-yikik-4k.jpg`).
- **Santorini'deki eski ada 340 m** (evler ana limanla aynı boyda, 380 m kamerada tek ekrana sığar; 560 ve 400 büyük bulundu). Boy değişirse birlikte ölçekle: `haritalar.js` genislik + yarıçap, `adaMaskeleriMap3.js` en/boy, `kule.js` kule genişlikleri + `KULE_VURUS_R`, `filoAda.js` `IC_LIMAN.r`, sonra `santoriniKiyi.py`.
- **Günlük üye vergisi (kullanıcı kararı, 2026-12-31):** Başkan ve Yöneticiler oranı (%0-7) Yönetim sekmesinde kutuya yazar, "Emin misin?" onayından sonra **12 saat kilitlenir** (`FILO_ORAN_KILIT_MS`, `filoVergiKilidi`; kararı sunucu verir). Vergi kazanç anında kesilmez: `tersane.js` `altinEkle` payı o anki oranla borca yazar (`profil.filoVergi`), gün (TSİ 00:00) değişince `filoPanel.js` `vergiAdim` cepten bir kez alıp sunucuya yollar. Çevrimdışı olan üye sonraki girişinde öder; cepte yetmezse kalanı ertesi güne kalır; filodan ayrılan o güne kadarkini öder. Kural `shared/filo.js` → `filoVergiYaz`, `filoVergiAl`.

- **Yeni ada üretimi ve hızlı denetim:** `.claude/skills/filo-adasi/SKILL.md` (istemler, sıra, `dene.mjs`).
- **Dört bina, dört seviye:** Kereste Kampı (saatlik kereste), Tersane (savunma gemisi; kereste ister), Dökümhane (her kaptana günlük gülle), Pazar (fiyat aralığı ±%2-5). Bedel ve süre `BINALAR`; Başkan ve Yöneticiler geliştirir, düzenli çalışan filo yaklaşık 10 günde tamamlar.
- **Dökümhane gülle payı (kullanıcı kararı, 2026-12-31):** her kaptana günde aynı sayıda gülle: `GULLE_TABAN` (400 / 800 / 1.400 / 2.000) × (%100 + üye başına %1 + günlük oyuncu başına %2). Günlük oyuncu, dün ve bugün giren kaptan sayısının büyüğüdür (`filoOyuncu`; sunucu `oyuncuIsle` ile sayar). Emek şartı yoktur. Pay oyuna girince kendiliğinden cephaneye eklenir, düğmesi yoktur: açılışta karşılama paneli, gün dönünce `filoPanel.js` → `gulleAdim`. Aynı gün filo değiştiren ikinci kez almaz (`profil.filoGulle`).
- **Bina geliştirme ekranı (kullanıcı seçti: B, dört bina yan yana):** Filo → Adalar. Kendi adaların başta ve "Bizim" / "N inşaat sürüyor" yazar; "Binalar" dört binayı değer, bedel ve düğmesiyle, "Kuleler" haritayı gösterir (`binalarHTML`, `binaBilgi`, `insaatAlt`). Her denizden geliştirilir, adaya gitmek gerekmez. Başkasının adasında yalnız harita vardır. 1920×1080'de düğmeler kesilmeden sığmalı.
- **Emek:** seyir, gemi batırma, kervan ve günlük görev; kişi başı günde en çok 100. Hiçbir kazanç üye sayısına bölünmez (üye atmayı özendirmesin).
- **Savunma gemileri (kullanıcı isteği):** gövdeler o denizin NPC ailesinden, hepsi aynı yelkeni taşır (`filoAdaYer.js` → `savunma`; Baharat'ta Sambuk, Gurab, Simurg, Süheyl ve lacivert Gurab yelkeni); ek model ve resim yok. Tek tek çıkarlar: ilki hemen, sonrakiler son çıkan ya da batan gemiden 120 / 80 / 45 / 20 sn sonra (`cikis`). Tersane eksilen gemiyi 20 dakikada bir tamamlar.
- **Filonun Haracı (2026-12-30, kullanıcı kararı):** denizin sahibi filo market fiyatını −%5…+%5 arasında seçer (aralık Pazar seviyesiyle ±2/3/4/5; 12 saat kilitli). Haraç = seçilen oran + Pazar aralığı; Sv.4'te −5 → %0, 0 → %5, +5 → %10, normal fiyat üzerinden. Sahipsiz ve serbest denizde fiyat normaldir, haraç yoktur. Kural `shared/filoAda.js` (`kesintiliFiyat`, `kesintiPayOrani`, `vergiKazancEkle`); market fiyatı tek yerden geçer: `tersane.js` `marketFiyat` / `marketOdendi`. Ada el değiştirince haraç yeni sahibe akar.
- **Kazanç ve Defter:** Filo Kasası'nda harita harita Son 24 Saat / Ömür Boyu haraç (yalnız Başkan ve Yöneticiler) ve sağda bütün üyelere açık **Defter** (`shared/filoDefter.js`, en yeni üstte, son 200 kayıt). Kasayı değiştiren her yeni kod `defterYaz` çağırmalı. Vergi, haraç, görev ve kereste kaptan başına günde tek satırda toplanır. İkisi de `filo_durum`a girmez, `filo_defter` paketiyle istenince gelir.
- **Ticari Harita:** `[M]` içinde sekme (`client/src/ticariHarita.js`): filo renginde sular, arma, mühürde oran, en ucuz limana rota, "Yelken Aç". Arma ve mühür yalnız sahibi olan denizde görünür; adalar ve yazı yerleri `KUTU` tablosundadır. Savaşı haritada gösterme (yanan deniz, iki arma, cephe) denendi, kullanıcı istemedi: çok filo olunca karmaşa olur.
- **Bilinen açık:** çevrimiçi oyunda Filo Kaçakçısı'nın kasadan ödenen malı sunucu kasasından düşmez, Defter'e de yazılmaz.

## Filo sayfası ve yetkiler (2026-12-30, kullanıcı istekleri)
- **1 Başkan + 3 Yönetici**, toplam 30 üye (2026-12-30; ileride 60 olabilir). Kodda `reis` / `subay`, ekranda her zaman Başkan / Yönetici / Üye.
- **Komutlar:** Yardım'ı her üye ister, **Toplan'ı yalnız Başkan** verir (`filoIsaretEngeli`; sunucu da denetler).
- **Filo sayfasının görünüşü (`client/src/filoSayfa.css`):** Üst kısım resimsizdir (ada resmi "yorucu" bulundu); zemin filonun kendi rengiyle (`--sancak`) hafif aydınlanır, solda arma ve ad, sağda Filo Seviyesi · Deniz · Kaptan sayıları durur. Armanın çelengi filo seviyesiyle değişir (`armaCelenk`, `filoArma.js`). Sayfadaki bütün düğmeler `fd` ailesindendir.
- **Filosu olmayan oyuncu:** İki sekme görür, ikisi de iki sütundur (`.fp-iki`). **Tüm Filolar:** her filo kendi renginde eşit boy satır (`.fl-satir`: başkan, seviye, vergi, tuttuğu denizler, duyuru, doluluk, Başvur), sağda "Filoya girince" ve "Kendi sancağın". **Filo Kur:** solda yazdıkça değişen büyük sancak, ad, kısaltma, renk; sağda "Başkan olunca" ve kuruluş bedeli. Filodaki oyuncunun Tüm Filolar sekmesi aynı satırları kullanır, sağ sütun yoktur.
- **Karşılama paneli (`client/src/filoKarsilama.js`):** Oyuna girince üyenin payı (gülle, kale altını) varsa bir kez açılır; gülle o anda cephaneye eklenir, "Payını Al" yalnız kale altını varsa çıkar, altında üye yokken kasaya girenler yazar. Pay yoksa açılmaz. Çevrimiçinde filo verisi gelene kadar bekler (en çok 60 sn), payı sunucu verir.
- **Üyeler ilk sayfadır:** herkes aynı boyda tek listede; sırayla Başkan, Yöneticiler, üyeler (konum, rütbe madalyonu, seviye, deniz). Çevrimiçi her üyenin satırında "Gruba Davet Et" düğmesi vardır; katkılar Filo Kasası sekmesindedir. Üyeye gurur ve aidiyet hissettirmeli. Büyük Başkan/Yönetici kartları denendi, kullanıcı istemedi.
- **Düzen:** başlık ve sekmeler sabit, içerik `.fp-govde` içinde tek yönde aşağı akar; kutu içinde kutu kaydırma yok. 1920×1080'de gövde %112 büyür. Filo Kaçakçısı en sağda.
- **Filosu olmayan kaptan** yalnız "Tüm Filolar" ve "Filo Kur"u görür; Adalar, kule, bina ve kereste bilgisi filoya girince açılır (kullanıcı kararı, 2026-12-30).
- Sunucu her üyenin haritasını, son seviyesini ve rütbesini `filo_durum` ile yollar.
- **Haftalık Sefer kaldırıldı** (kullanıcı isteği): Kasaya sefer ödülü de girmiyor. Yerine daha gelişmiş bir sefer tasarlanacak.
- ⚠ Filo Kaçakçısı alımları yalnız istemcide işlenir; "Filo Kasası İkmali" çevrimiçiyken sunucudaki kasadan düşmez. Yeni tezgâhla birlikte sunucuya taşınmalı.

## Hasar etkisi
- `filoHasarCarpani(aktifUye) = 1 + 0.01 × min(FILO_BONUS_UYE 10, aktifUye)`; üye sayısı 30 olsa da bonus tavanı +%10 (PvP +%5) kalır → `s.filoHasarC`, salvo `muhCarpan` içinde (bkz. 20). Yalnız sunucuda hesaplanır.

## Kalıcı kullanıcı kararları (hafızadan)
- Ad + 3 harf kısaltma, günlük aktif üye başına +%1 hasar; **Kılıçlı Kalkan** arması seçildi. İlk Filo Kasası fikri (kasa, zincir, Sancak Gemisi avı) reddedilmişti; bugünkü Filo Kasası ortak hazinedir ve kullanıcının isteğidir.
- Aile bayrak önizlemesi (E/F/G/H seçenekleri) beklemede — kullanıcı "dursunlar" dedi.
- **Tek oyunculuda filo kurulabilir (2026-12-14):** çevrimiçi şartı kaldırıldı. `filoPanel.js` → `cevrimdisiKur` filoyu yerelde kurar (30.000 Altın düşer), `profil.veri.filoKopya` + `filoBenNo` olarak saklar; üye no = sha256(`filoKimlik`) ilk 16 hex (sunucudaki `uyeNoUret` ile aynı). Çevrimiçi girişte sunucu `kopyadanYukle` ile bu kopyadan filoyu geri kurar. Tek oyunculuda renk değiştirme ve ayrılma da yereldir; davet ve başvuru yalnız çevrimiçi.
