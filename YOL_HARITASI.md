# Yelkenli Oyun — Saatlerce Oynanan Deniz MMO'su Yol Haritası (v2)

Güncellenme: 2026-12-03

## Faz 0 — Kritik Çok Oyunculu Düzeltmeler & "Yağ Gibi" Hafif Performans
- [ ] **1. Sunucu-Tabanlı Ortak NPC Dünyası (`server/index.js`):** Tüm oyuncular aynı NPC, Boss, Kraken ve sandıkları görür.
- [ ] **2. Sunucu-Yetkili Gerçek PvP Savaşı:** Hasar, kalkan, zırh delme ve batırma sunucuda doğrulanır; eski sekme yenileme uyarısı eklenir.
- [ ] **3. Uzak Oyuncu Gemilerinin Tam HD Kalitesi & `maxHp` Senkronu:** Yüksek çözünürlüklü güverte/gövde/yelken ve anında `maxHp` senkronu.
- [ ] **4. Grafik Bozulmadan Maksimum Performans (Tek Seferlik Render / Geometri Havuzu):** Her gemi modeli 1 kez üretilip bellekte paylaşılır; Float doku önbelleği (`Texture Cache`) ve ekran dışı LOD optimizasyonu ile 60–120 FPS yağ gibi akış.

## Faz 1 — Kalıcı Hesap Sistemi (Gmail + Kullanıcı Adı/Şifre)
- [ ] **5. Açılış Ekranında Gmail (Google OAuth 2.0) + Kullanıcı Adı/Şifre Girişi.**
- [ ] **6. Sunucu Veritabanı Kaydı (SQLite / PostgreSQL):** Altın, İnci, gemiler, toplar ve Float yelkenler tüm cihazlardan kalıcı olarak korunur.

## Faz 2 — Şans Faktörlü Float Yelken Ekonomisi & Heyecan Döngüsü
- [ ] **7. Kademe İçi Gerçek Ondalıklı Float Zarı & Şanslı Sıçrama (`%2–3` üst kademe sürprizi).**
- [ ] **8. Korsan Sancak Sandığı (Sinematik Şanslı Çekiliş — CS2 Kasa Hissi):** Şeffaf yüzdelikler (`%45 / %28 / %16 / %8 / %2.5 / %0.5 Efsane %0.01–%0.99`).
- [ ] **9. 5'li Float Birleştirme (Trade-Up) & "Denizin En Temiz Sancağı" Sunucu Şöhret Etiketi.**

## Faz 3 — Dengeli Sonsuz Top Geliştirme & Çoklu Haritalar
- [ ] **10. Dengeli Sonsuz Top Geliştirme Sistemi:**
  - `+1 → +10` Azalan Verimli Yükseltme (yeni oyuncuyu ezmeden sonsuz hedef + `+7` üstü özel gülle izi/efekt prestiji).
  - Kırılma yok — başarısız denemede şans biriktirme (Pity).
  - Efsun Yeniden Çekme (Can Çalma, Zırh Delme, Kritik, Hızlı Dolum, Boss Avcısı, Ek Menzil) + 5/10 Top Borda Set Sinerjisi.
- [ ] **11. Çoklu Haritalar (1-1 → 4-1), 20–30 Dk'lık Dünya Bossu / Hazine Konvoyu & Günlük Kontratlar.**
- [ ] **12. Sv.6 Ana Elit Sancak Gemisi.**

## Faz 4 — Klanlar, Sosyal Bağ & Sabit Düşük Gecikmeli Sunucu
- [ ] **13. Korsan Klanları (`[KRS]`), Klan Sohbeti, Harita Sinyali & Ada Kulesi Ele Geçirme.**
- [ ] **14. Uyku Modsuz Sabit VPS (İstanbul / Frankfurt ~200–500 TL/ay) & Otomatik Yedekleme.**
- [ ] **15. Mobil / Tablet Dokunmatik Desteği.**
