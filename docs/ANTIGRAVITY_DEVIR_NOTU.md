# DEVİR TESLİM — Kaptan Kart Sistemi (Pirates of Goktuga)

## ÖNCE OKU
1. `AGENTS.md` — proje kuralları (hepsi geçerli).
2. `docs/KAPTAN_KART_SISTEMI.md` — sistemin tamamı: kurallar, dosyalar, oyuna bağlama adımları.
3. Hasar, can, hız, menzil, kritik ya da zırh sayısına dokunacaksan önce `docs/agent-v2/20-hasar-hesaplama.md`.

## DURUM
- Sistem hazır ve önizlemede çalışıyor.
- **Oyuna bağlı değil:** `main.js` ve sunucu hiç değişmedi.
- Önizleme: `client` klasöründe `npx vite`, sonra `http://localhost:5175/kaptan-kart-sistemi.html`
  - Sekmeler adresin sonuna eklenerek açılır: `#gemi`, `#kaptan`, `#kazan`.
  - "Önizlemeyi sıfırla" düğmesi localStorage'ı temizler.

## 4 BÖLÜM
1. **Başlangıç Çekilişi:** 6 kart açılır, 1 seçilir.
   - Oranlar S10 / A20 / B30 / C40.
   - İlk yeniden çekiliş ücretsiz, sonrakiler 750 İnci.
2. **Gemi Profili:** kartlar gemiye takılır.
   - Yuva sayısı: Korvet 1, Kalyon 2, Elit 4.
   - Bir gemide en fazla 2 S kartı.
3. **Kaptan Geliştirme:** Flow 8K tasarımının birebir kopyası.
   - Kaptan 1–50 seviye; her seviye 1 puan verir.
   - 9 aşama; bir aşama en fazla 7 puan alır.
   - 50 puan nereye basılırsa basılsın toplam güç = %10.
4. **Kazan:** kart %30 (S %1); 40 karıştırmada bir A+ garantisi.

## DOSYALAR
- `shared/kaptanKartlari.js` → bütün kurallar ve sayılar (DOM yok, sunucu da kullanabilir)
- `client/src/kaptanKart/tema.css` → bütün görünüm
- `client/src/kaptanKart/varliklar.js` → bütün görsel yolları
- `client/src/kaptanKart/arayuz.js` → HTML yapısı ve tıklamalar
- `client/kaptan-kart-sistemi.html` → önizleme sayfası
- `client/public/kaptan-kart/` → görseller (`flow/`, `ikon/`, `gemi/`)

## TASARIM DEĞİŞTİRMEK İÇİN
- Renk, yazı ve boyut `tema.css` içinde; görsel değişecekse yolu `varliklar.js` içinde güncelle.
- Kural koduna dokunma.
- Kaptan Geliştirme ekranı tek bir sahne görselidir: `flow/kg-sahne.webp` (2576×1449, yazısız).
  - Yazılar ve ikonlar bu görselin üstüne % konumla oturur.
  - Yeni tasarım gelirse: yazısız görseli üret, sonra şu değerleri yeniden ölç:
    - `tema.css` 6. bölümdeki % konumlar
    - `arayuz.js` içindeki `KG_KOL` / `KG_SAT`
- Flow tasarım kaynağı: `~/Downloads/Kaptan_geliştirme_sistemi_tasarımı_bc3b0cd1_8K.jpg`

## YER TUTUCULAR (Flow'dan çizilecek)
- Özellik kartı ikonları (şu an eski yemin ikonları)
- Gemi görselleri (Korvet, Kalyon, Elit)
- Kazan görseli (şu an SVG)
- Gemi Profili ve Kazan ekranları da Kaptan Geliştirme gibi Flow tasarımına çevrilecek.

## OYUNA BAĞLAMA
Sırayla yapılır; her adımdan önce kullanıcıya sor. Ayrıntısı `KAPTAN_KART_SISTEMI.md` 3. bölümde.

1. **Stat birleştirme:** `s.oz`'a kart ve kaptan statını ekle:
   `statTopla(ozellikStatHesapla(...), kartVeKaptanStat(...))`
   - Sunucu: `DenizOdasi.ts` içinde `onJoin` ve `ekipmanUygula`
   - İstemci: `main.js` içinde `ozellikleriUygula` ve `gemiModeliUygula`
2. **Yeni alan `canCalma`:** tavanı 9.
3. **Tavanları koru:**
   - `hasarEngel`: güverte ile toplam en fazla 35
   - Kritik: en fazla 60
   - Dolum çarpanı: en az 0.75
4. **Sunucuda kalıcı kayıt:** `kaptanOzellik.ts` örnek alınır.
   - Doğrulama `gemiYuvaDogrula` ve `kaptanDagilimDogrula` ile yapılır.
5. **Liman paneli girişi:** `limanPanel.js`.

## AÇIK SORULAR
Bunları kullanıcıya sor, kendin karar verme.
- Kaptan seviyesi oyuncu seviyesiyle aynı mı, yoksa ayrı bir kaptan XP'si mi?
- Puan basmak İnci de istesin mi? Tasarımda kart başına İnci fiyatı vardı; şu an puan bedava.
- Bazı A ve B kartları %7'nin üstünde. Onlar da %7'ye insin mi?
- Eski yeminler kalacak mı?

## YAPMA
- İstenmeyen ekleme ya da ince ayar yapma.
- Grafiğe veya oynanışa dokunan bir değişikliği önce onaya sun.
- `git add -A` kullanma; dosyaları tek tek ekle. `.env.render` asla eklenmez.
- `origin main`'e push yalnızca kullanıcı "canlıya al" derse yapılır.
- Cevaplar kısa ve Türkçe.
