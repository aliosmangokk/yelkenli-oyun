# Sinematik & Akıcılık Kayıt Defteri

Grafik, doku ve renk kimliğine dokunmadan yapılan akıcılık ve sinematik iyileştirmelerin **neyi, neden, hangi dosyada** değiştirdiğini ve ileride tek hamlede nasıl ayarlanıp kapatılabileceğini kaydeder.

---

## 1. İpeksi Hareket & 0-Titreşim Ağ Akıcılığı *(Canlıda — `4966e7b`)*
- **Dosyalar:** `client/src/main.js`, `client/src/render/sahne.js`, `client/src/render/gulleHavuz.js`, `client/src/render/efektler.js`
- **Neden yapıldı:**
  - Çevrimiçi 20 Hz paketler arasında `%68` hız öngörüsü 144 FPS'te mikro-titreme yaratıyordu → `%100` hız + açısal dönüş öngörüsü (`tOmega`, `0.18s` tavanlı) ve `1 - exp(-10 * dt)` takip ile kare-başı hız zıplaması ~57× azaltıldı.
  - Çevrimiçi batan gemiler `s.dead` 20 Hz basamaklı geldiği ve hız sıfırlandığı için donarak batıyordu → her kare akıcı batış (`s.dead += dt`) + sönümlenen süzülüş (`exp(-3.2 * dt)`) eklendi.
  - Gölge haritası 2 karede bir güncellendiği için yüksek FPS'te gemi altında 1 kare sekiyordu → her kare güncellemeye alındı.
  - `gulleIzi` kare başına en az 1 parçacık bastığı için 120–240 FPS'te 2×–4× aşırı yoğun iz çıkıyordu → Zero-GC mesafe biriktiricisi (`1.15m` başına 1 iz) ile tüm FPS'lerde eşitlendi.
  - `dongu(simdi)` VSync `rAF` zaman damgası + mikro-takılma emici `dtYum` süzgecine alındı.

---

## 2. Tripo Namlu Kalibrasyonu & Tek Standart Borda Flash *(Canlıda — `4966e7b`)*
- **Dosyalar:** `client/src/render/namlular.js`, `client/src/render/efektler.js`, `client/src/render/gulleHavuz.js`, `client/src/main.js`
- **Neden yapıldı:**
  - `fx.namlu` içinde `ust: true` kaldırıldığı için 30–32m'lik Tripo gövdelerde uzak borda atışlarının flash'ı gövde/yelken arkasında gizleniyordu → `ust: true` + dışa açık namlu (`dx * 0.95`) geri getirildi.
  - Eksik 4 Tripo GLB (`pirate_storm_amiral`, `duz_obsidyen_savas`, `elit_ispanyol_kalyon`, `elit_tek_kalip`) kalibre edildi, 17/17 gövde simetrikleştirildi; maksimum 8 yan topa kadar Zero-GC sıralı borda flash dalgası eklendi.
  - Barutlu uçan gülle izi kaldırıldı (izler tamamen mühimmat türüne özel). Tüm gemi atışları tek standart güçlü kor-alev namlu flashı, `×1.35` (`0.18s`) turuncu ışık, ağır top sesi ve sabit `1.75` isabet patlamasına bağlandı.

---

## 3. Uzaklık Derinlik Yumuşatması *(Yerelde hazır)*
- **Dosyalar:** `client/src/render/deniz.js`, `client/src/main.js`
- **Neden yapıldı:**
  - Eski tek katmanlı sis `%82` opaklıkta kaldığı için uzak adalar ve gemiler `animYaricap` sınırında ekran kenarından aniden belirip kayboluyordu (pop-in).
  - Mevcut `sisPerde` + `deniz` shader'ları içine `0` ek draw call ile 3 katmanlı sinematik ufuk eklendi:
    1. İnce hava perspektifi (`sisBas - 38m → sisBit`, merkez %100 net)
    2. İki farklı hızda akan organik bulut katmanı + güneş tarafı ışık saçılımı
    3. Dış ufuk erimesi (`sisBit - 14m → sisBit + 26m`, `%96` kapanış → 0 pop-in)
  - Map 1 (tropikal / yağmur) ve Map 2 (kuzey / tipi) paletleri ve zoom geçişleri üstel yumuşatmayla bağlandı.

---

## 4. Sinematik Kamera: Gimbal Takip + `%5` Hız Nefesi + `5 sn` Hareketsizlikte Geri Zoom *(Yerelde hazır — İzole Modül)*
- **Ana Dosya (Tek Kontrol Noktası):** `client/src/render/kameraSinematik.js`
- **Bağlantı:** `client/src/render/sahne.js` (`kameraSinematikKur`)
- **Neden ayrı dosyada tutuldu:**
  - İleride tek satırda kapatmak (`KAMERA_SINEMATIK_AYAR.aktif = false`), oran/süre değiştirmek veya tamamen kaldırmak için ana sahne dosyasından izole edildi.
- **Neden bu ayarlar seçildi:**
  - `hizZoomOran: 0.05` (`+%5`): Tam yol hızlanınca açık deniz ferahlığı verir; kısa yavaşlamalarda zoom ileri-geri oynamaz.
  - `durgunBeklemeSn: 5.0`: Kullanıcı **5 saniye** hareketsiz kalınca (`hiz <= 0.35`) kamera yavaşça eski yakın odağına geri zoom yapar.
  - `zoomYay: 4.4`: Nefes gibi yumuşak açılıp kapanma.
  - `takipYay: 6.2` ve `ileriBakisYum: 1.7`: İlk denenen `9.2` dönüşlerde keskin hissettirdiği için gimbal ağırlığına yumuşatıldı.
- **Bilerek devre dışı bırakılanlar:** Savaş anı zoom-in darbesi ve yönlü borda geri tepmesi (`kick`) kullanıcı tercihiyle şimdilik kapatıldı; standart `sarsit` korunuyor.

---

## 5. Batan Gemi Enkaz Kaldırma Süresi (`-0.75 sn`) *(Canlıda)*
- **Dosyalar:** `client/src/main.js`, `client/src/render/gemi.js`, `client/src/render/efektler.js`, `client/src/render/yaratiklar.js`
- **Neden yapıldı:** Patlama ve ateş efektlerine hiç dokunmadan, gemi battıktan sonra su üstünde kalan son enkaz görünürlüğünü sondan `0.75 sn` kısaltmak için:
  - Batan gemi görünürlüğü (`s.dead`): `4.0 sn → 3.25 sn` (`gemiPoz` dahil)
  - 3D kırık enkaz direği (`enkaz3D.maxT`): `4.4 sn → 3.65 sn`
  - Kraken batışı: `4.5 sn → 3.75 sn`

