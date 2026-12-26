# 31 · Yelkenler (float, elit yelken, uzak gemi eşitlemesi)
**Bağlı paketler:** 30 (arma motoru `gemi.js`, elit sınıf gemiler), 26 (envanter/tersane), 20 (yelken → hız/dönüş)

## Yelkenin oynanış etkisi (kod)
- `yelkenHizHesapla` / `yelkenDonusHesapla` (`shared/ekipman.js`): taban Altın 10, İnci 20, özel paket (`gorselId`) 25; float verimi hız `1 − float × 0.45`, dönüş `1 − float × 0.35` (dönüş tavanı 25). Sunucu `ekipmanUygula` → `s.hizYuzde`, `s.donusYuzde` (0–25 sınırlı).
- Tek aktif yelken kullanılır (`yelkenListesi.find(Boolean)`).

## Kurallar (V1 §3'ten taşındı) — Yelken Float Sistemi & Adım Adım Kilit (`client/src/envanter.js`, `client/src/tersane.js`, `client/src/render/gemi.js`, `client/src/render/yaratiklar.js`)
- 3 kademeli float isimleri **`Yıpranmış` (`0.44`) → `Tuz Görmüş` (`0.22`) → `Tersaneden Yeni Çıkmış` (`0.04`)** olarak kilitlidir (en temiz/parlak `Tersaneden Yeni Çıkmış`; görsel ve oyun içi sıra asla ters çevrilmez). *Neden:* Eski `SV.1 Açık Deniz / SV.2 Tuz Görmemiş / SV.3 Tersane Çıkışı (Efsanevi)` metinleri tekrarlı kalabalık yaratıyordu.
- **Sıkı Adım Adım Kilit (`elitYelkenSiraAcikMi` / `elitYelkenTamMi`):** Bir sonraki Elit Yelken seviyesini (`2.–11. Seviye`) açmak için önceki **tüm** seviyelerin 3 float kademesi (`3/3`, `Tersaneden Yeni Çıkmış`) tamamlanmış olmalıdır; `yelkenKademeAl` ve `paketTak` çift kilitlidir. *Neden:* Elit Gemi alan oyuncuların ara seviyeleri atlayıp doğrudan 10. seviyeye geçmesini engellemek için.
- **11. Seviye · Lotus Hükümdarı (`lotus_hukumdari`, 2026-12-27):** Kara Lotus NPC ailesinin 21 numaralı yelkeni (`npcAileYelken.js` → `lotus4`). 6. Seviye Kara Lotus ayrı yelkendir, yerinde durur.
- Özel Koleksiyon & Kuzey özel gemileri elit yelken takabilir → 30.
- **Online Elit Yelken Ön Flok & Arka Randa Eşitlemesi:** Uzak gemilerde (`uzakKaptanYelkenGuncelle`) ön dik ve arka yelkenler (`M.yelkenDuz`) yerel gemiyle birebir aynı baskın kumaş rengi (`gorselKumasRengi`), önbellekli kumaş dokusu (`flokDokusuAl`) ve yüzey/parıltı (`roughness: .56`, `metalness: .08`) değerleriyle çizilir. *Neden:* Uzak gemilerde `yd.map = null` ve statik `temelRenk` kaldığından farklı oyuncular aynı yelkeni farklı tonda görüyordu.
- Tripo gövdesi + kod yelken hibrit standardı (yelken asla Tripo'dan çıkmaz) → 30 madde 2.

## Kod haritası
| Yer | Ne |
|---|---|
| `client/src/envanter.js` | Yelken serileri, `floatKademe`, `yelkenOlustur`, `rastgeleYelken`, elit yelken kilitleri, sancak kilit görseli (`sancakKilitHTML`) |
| `client/src/render/gemi.js` | `floatRenk`, `floatYelkenDokusu`, `floatYelkenOnizlemeURL`, `gorselKumasRengi`, `yelkenMatBoya`, `YELKEN_GORSEL_URL`, `ozelYelkenGorseliKaydet`, `yelkenDokuOnbellegiTemizle` |
| `client/src/render/yaratiklar.js` | `uzakKaptanYelkenGuncelle`, `uzakYelkenOnbellegiTemizle`, `aileYelkenleriniTazele` |
| `client/src/main.js` → `gemiYelkeniHatirla`, `baskaGemininYelkeniMi`, `sancakSansAc` | Gemiye özel yelken hatırlama, sancak şans açılışı |
| Sunucu | `schema.yelken`, `yelkenPaket`, `yelkenFloat` (uzak oyunculara yayın), `yelkenSpec` → hız |
| `shared/kuzeyIcerik.js` → `KUZEY_OZEL_YELKENLER` | Map 2 özel yelkenleri |
