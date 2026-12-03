# Bilinen Hatalar & Sonraki Çok Oyunculu Geliştirme Listesi

Kaydedilme tarihi: 2026-12-03

## 1. PvP: Oyuncular Birbirine Ateş Edemiyor
- **Belirti:** Açık denizde yan yana olan iki gerçek oyuncu (`A` ve `B`) birbirine kilitlenip ateş edemiyor / hasar vermiyor.
- **Kontrol edilecekler:**
  - Canlı Render sürümünün yeni bundle'ı (`956453e`) alıp almadığı (`index.html` cache / deploy durumu).
  - Sol tık `yakinDusman` + `bordaAtesi` + `limanda()` yarıçap kontrolünün PvP hedefini engelleyip engellemediği.
  - İki gerçek sekme arasında uçtan uca PvP atış, hasar, kalkan ve batırma testi.

## 2. Ortak Dünya (Shared NPC) Eksikliği — Her Oyuncu Farklı NPC Görüyor
- **Belirti:** İki oyuncu yan yana olmasına rağmen birinin yanında NPC'ler varken diğerinin ekranında o NPC'ler hiç görünmüyor.
- **Kök Neden:** Sunucunun ücretsiz olması değil; `dusmanlar` yapay zekâsı şu an her oyuncunun kendi tarayıcısında (`client/src/main.js`) yerel olarak çalışıyor, sunucudan (`server/index.js`) yayınlanmıyor.
- **Çözüm Planı:**
  - `dusmanAdim`, NPC canları, Boss sayacı ve ganimet sandıklarını `server/index.js` içine taşıyıp tek ortak dünya (server-authoritative PvE + PvP) olarak tüm oyunculara ~15 Hz yayınlamak.

## 3. Uzak Oyuncu MaxHP / Senkron Doğrulaması
- **Belirti:** 4 direkli gemi görünümü diğer tarafta senkronlandı, ancak `A` gemisinin can barı `17/100` (gerçek `maxHp` yerine `100`) göründü.
- **Kontrol edilecekler:** `hosgeldin` ve `durum` paketlerinde `maxHp` ile `gemiModeli` senkronizasyonunun ilk bağlantıda ve gemi değişiminde anında uygulanması.

## 4. Uzak Oyuncu Gemisinin Ana Gemiye Göre Düşük Kalitede / Çözünürlükte Görünmesi
- **Belirti:** Kendi ana gemin yüksek kaliteli/net görünürken, yanındaki diğer oyuncunun gemisi daha düşük çözünürlüklü ve düz görünüyor.
- **Kontrol edilecekler (`yaratiklar.js` / `gemi.js`):**
  - Uzak gemide düz renkli `UZAK_SABIT.guverte` yerine ana gemideki yüksek çözünürlüklü ahşap güverte dokusu (`guverteDokusu`) ve gövde kaplamasını kullanmak.
  - Uzak gemi yelken dokularında ana gemidekiyle aynı çözünürlük, anizotropi/filtreleme ve canlı rüzgâr şişirme (`yelkenGuncelle`) kalitesini uygulamak.

