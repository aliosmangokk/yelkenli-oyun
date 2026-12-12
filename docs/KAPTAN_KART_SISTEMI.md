# Kaptan Kart Sistemi — Devir Belgesi (AntiGravity / sonraki ajan için)

Durum: **TASLAK, oyuna bağlı değil.** Kurallar, arayüz ve görseller hazır; ayrı bir önizleme sayfasında çalışıyor.
Önizleme: `npx vite` (client) → `http://localhost:5174/kaptan-kart-sistemi.html` (port doluysa 5175).
Bir sekmeyi doğrudan açmak için sayfa adresinin sonuna ekle: `#gemi`, `#kaptan`, `#kazan`.

Proje kuralları geçerli: `AGENTS.md`. Hasar, can, hız gibi bir sayıya dokunmadan önce `docs/agent-v2/20-hasar-hesaplama.md` okunur.

---

## 1. Dosyalar — ne nerede

| Dosya | İçerik | Tasarım değişirken dokunulur mu? |
|---|---|---|
| `shared/kaptanKartlari.js` | **Bütün kurallar ve sayılar.** 20 kart, oranlar, gemi yuvaları, kaptan 9 aşama, güç hesabı, kazan. DOM yok; sunucu da kullanabilir. | Hayır (yalnız denge için) |
| `client/src/kaptanKart/tema.css` | **Bütün görünüm.** Renkler, yazı tipleri, çerçeveler, yerleşim, animasyonlar. 7 bölüm, başında içindekiler. | **Evet** |
| `client/src/kaptanKart/varliklar.js` | **Bütün görsel yolları.** Çerçeveler, ikonlar, gemi resimleri, portre. `temaUygula()` bunları CSS değişkeni yapar (`--kk-panel` vb.). | **Evet** |
| `client/src/kaptanKart/arayuz.js` | HTML yapısı ve tıklama olayları. 4 bölüm: `baslangicCiz`, `gemiProfiliCiz`, `kaptanGelistirmeCiz`, `kazanCiz`. | Yalnız yerleşim değişirse |
| `client/kaptan-kart-sistemi.html` | Önizleme sayfası. Durumu `localStorage` (`kaptan-kart-onizleme`) içinde tutar. | Hayır |
| `client/public/kaptan-kart/` | Görseller: `flow/` (Google Flow 4K tasarımından kesilen çerçeveler), `ikon/`, `gemi/` | Yeni görsel buraya |
| `client/ozellik-kart-onizleme.html` | Eski önizleme; artık yeni sayfaya yönlendiriyor. Silinebilir. | — |

### Tasarımı hızlı değiştirmek
1. **Yeni çerçeve veya ikon geldiyse:** dosyayı `client/public/kaptan-kart/` altına koy, `varliklar.js` içindeki yolu değiştir.
2. **Renk, yazı, boyut:** `tema.css` başındaki `.kk { --kk-... }` değişkenleri, sonra ilgili bölüm.
3. **9 dilimli çerçeveler** `border-image` ile çizilir. Yeni çerçeve görselinin köşe genişliği farklıysa yalnız kesim sayısını değiştir:
   - panel `96`
   - kart `80`
   - kutu `22`
   - düğmeler `0 82` ve `0 95`
   - şerit `0 140`
4. Bütün sınıflar `kk-` ile başlar; oyunun diğer stilleriyle çakışmaz.
5. **Kaptan Geliştirme ekranı başka yöntemle çizilir.**
   - Sahne Flow 8K tasarımının yazısız kopyasıdır: `flow/kg-sahne.webp` (2576×1449). Kamara, çerçeve, portre, halatlar ve boş kartlar bu görselin içindedir.
   - Yazılar, ikonlar (`ikon/asama-1..9.png`), inciler ve seçili kartın altın hâli (`flow/kg-kart-altin.webp`) HTML ile üstüne oturur.
   - Konumlar `tema.css` 6. bölümde % ile verilir; yazı boyları `cqw` biriminde, yani sahne büyüyünce yazı da büyür.
   - Kart yerleri `arayuz.js` içinde `KG_KOL` / `KG_SAT` (görsel pikseli) olarak tanımlıdır.
   - Yeni bir tasarım gelirse: yazısız görseli üret, sonra bu konumları ölç ve güncelle. Kesim betiği oturum notlarında; yöntemi: yazıyı maskele ve çevresinden doldur.
   - Akış tasarımdaki gibidir: karta tıkla → kart seçilir (altın), **GELİŞTİR** → seçili aşamaya 1 puan. Çift tıklama da puan basar. **SIFIRLA** puanları geri verir.

### Yer tutucu görseller (Flow'dan çizilecek)
- `KART_IKON` → eski yemin ikonları; her kademe ya da kart için ayrı ikon gerekir.
- `GEMI_GORSEL` → `20_ozgun_gemi_tek_onizleme.png` tasarım sayfasından kesildi (#05, #02, #20); gerçek gemi görselleri gelince değişir.
- Kazan → SVG; Flow'dan kazan resmi çizilecek.

---

## 2. Kurallar (shared/kaptanKartlari.js)

### Özellik kartları (gemi taşları)
- 20 kart: **S 4 · A 6 · B 5 · C 5**. Hiçbir S kartı %7'yi geçmez (`S_KART_TAVAN`).
- S kartları:
  - Kanlı Hasat: can çalma %7
  - Barut Lordu: top hasarı +%7
  - Fırtına Kanadı: seyir hızı +%7
  - Demir Gövde: hasar önleme +%7
- Başlangıç: 6 kart açılır, 1 seçilir. Oran kart başına **S 10 · A 20 · B 30 · C 40**.
  - Kopya çıkmaz; bir kademe boşalırsa alt kademeye iner.
  - İlk yeniden çekiliş ücretsiz, sonrakiler **750 İnci**.
- Kartlar **gemiye** takılır (kaptana değil):
  - Korvet 1 · Kalyon 2 · Elit 4 · Koleksiyon 4 yuva.
  - Aynı kart bir gemide 1 kez; bir gemide en fazla **2 S**.
- Doğrulama: `gemiYuvaDogrula(sinif, yuvalar)` → `{tamam, hata}`. Sunucu bunu kullanmalı.

### Kaptan geliştirme
- Kaptan **1 → 50 seviye**. Her seviye 1 puan verir; Sv.50 = 50 puan.
- 9 aşamanın hepsi baştan açık. Bir aşama en fazla **7** puan alır.
  - 9 × 7 = 63 > 50, yani oyuncu hepsini dolduramaz, seçim yapar.
- **50 puan nereye basılırsa basılsın toplam güç = %10** (`KAPTAN_TAM_GUC`).
  - Puan başı değer `0.2 / GUC_AGIRLIK[alan]` ile hesaplanır, böylece her puan aynı güce denk gelir.

| Aşama | Alan | Puan başı | 7 puanda |
|---|---|---|---|
| Miço | Gövde canı | +%0.2 | +%1.4 |
| Denizci | Tamir | +%0.8 | +%5.6 |
| Topçu Başı | Top hasarı | +%0.2 | +%1.4 |
| Reis | Seyir hızı | +%0.4 | +%2.8 |
| Kaptan | Kritik şansı | +%0.5 | +%3.5 |
| Kıdemli Kaptan | Gövde canı | +%0.2 | +%1.4 |
| Korsan Beyi | Top hasarı | +%0.2 | +%1.4 |
| Filo Amirali | Hasar önleme | +%0.2 | +%1.4 |
| Efsane Amiral | Menzil | +0.8 m | +5.6 m |

- Doğrulama: `kaptanDagilimDogrula(seviye, dagilim)`.
- Stat: `kaptanStat(dagilim)`.
- Boş puan: `kaptanBosPuan(seviye, dagilim)`.

### Güç ölçüsü
`GUC_AGIRLIK`: 1 birim statın kaç "güç %" ettiği.
- Hasar, can, hasar önleme, dolum: 1
- Can çalma: 0.8
- Hız: 0.5
- Kritik şansı: 0.4
- Tamir, menzil (m): 0.25
- Dönüş: 0.2
- Kritik hasar: 0.15
- Ekonomi: 0

Kaptan değerlerini değiştirmek için ağırlığı ya da `KAPTAN_TAM_GUC`'u değiştir; tablo kendiliğinden yeniden hesaplanır.

### Kazan (ad geçici: Kara Bakır Kazanı)
- Ödül oranları: S %1 · A %4 · B %10 · C %15 · Mühür Tozu ×10 %30 · 1.500 Altın %40.
- 40 karıştırmada A veya S gelmezse 40. karıştırma A+ olur (%20 S).
- Bedel: 1 Kazan Anahtarı ya da 120 İnci.
- `kazanKaristir(sayac)` → `{t, kart, sayac}`.

### Kartların kazanılacağı yollar (henüz kodda yok)

| Kaynak | Ne verir |
|---|---|
| Yeni gemi sınıfı (Kalyon, Elit) | 1 çekiliş |
| Aile sancak gemisi | 1 kart parçası; 5 parça = 1 çekiliş |
| Boss | 1 çekiliş (S 15 · A 25 · B 30 · C 30) |
| Görev zinciri sonu | En az A (S 20 · A 80) |
| Haftalık Korsan Kanunu, Kral Katili sikkesi | 1 çekiliş |
| Koleksiyon Defteri bölümü | S garantili |
| Yeniden Döküm (Demirci) | Mühür Tozu + İnci |
| Birleştirme | 3 aynı kademe → üst kademe (A→S %35) |

Diğer kurallar:
- **Kader sayacı:** 25 çekilişte S gelmezse 26. çekiliş S olur.
- Kopya kart gelirse Mühür Tozu'na döner.

---

## 3. Oyuna bağlama adımları (sırayla; her adım kullanıcı onayıyla)

1. **Stat birleştirme:** `s.oz` hesaplanan iki yerde de, kart ve kaptan statını yemin statının üstüne ekle: `statTopla(ozellikStatHesapla(yuvalar), kartVeKaptanStat({gemiSinif, gemiYuvalari, kaptanDagilimi}))`. Bu iki yer:
   - Sunucu: `server/src/rooms/DenizOdasi.ts` → `onJoin`, `ekipmanUygula`
   - İstemci: `client/src/main.js` → `ozellikleriUygula`, `gemiModeliUygula`
2. **Yeni alan `canCalma`:** `s.oz.canCalma` şu an hiçbir yerde okunmuyor. Vuruşta can çalma = `min(9, grup.canCalma + oz.canCalma)`; tavan 9 korunur (20 numaralı paket, 6. bölüm).
3. **Sınırlar korunur:**
   - `hasarEngel` güverte ile toplam en çok 35
   - kritik toplam 60
   - dolum çarpanı en az 0.75
   - `ozHasarC ≥ 0.5`
4. **Kalıcı kayıt:** `server/src/kaptanOzellik.ts` örnek alınarak her korsan için `{ kartlar: [id], gemiYuvalari: {gemiId: [id×4]}, kaptanSeviye, kaptanDagilimi: [9] }`.
   - Sunucu her değişiklikte `gemiYuvaDogrula` ve `kaptanDagilimDogrula` ile doğrular.
   - İstemciye durum mesajı gönderir.
5. **Arayüz:** liman panelinde (`client/src/limanPanel.js`) bir giriş:
   - `temaUygula()` çağır, `tema.css`'i içe aktar.
   - `gemiProfiliCiz` ve `kaptanGelistirmeCiz` fonksiyonlarını `durumDegisti` → sunucu mesajı ile kullan.
6. **İlk giriş:** mevcut yemin seçicinin (`kaptanProfil.js`) yerine ya da yanına `baslangicCiz` gelir. Hangisi olacağı kullanıcıya sorulacak.

## 4. Açık sorular (kullanıcıya sorulacak)
- **Kaptan seviyesi:** oyuncu seviyesiyle aynı mı, ayrı bir kaptan XP'si mi? Oyuncu seviyesinde rütbeler ~18'de bitiyor; Sv.50 için ayrı yol gerekebilir.
- **Puan basma bedeli:** yalnız puan mı, yoksa puan + İnci mi?
- **A ve B kartları:** bazı değerleri sayıca %7'nin üstünde (kritik hasar +%14, altın +%12, tamir +%10). Bunlar da %7'ye inecek mi?
- **Eski yeminler:** yeni kartlarla birlikte kalacak mı, kaldırılacak mı?
