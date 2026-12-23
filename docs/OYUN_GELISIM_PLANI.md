# Oyun Gelişim Planı — Sade Arayüz + Adım Adım İlerleme (TASLAK)

> 2026-12-12 · Kullanıcı isteği: arayüz gerçek bir oyun gibi tutarlı olsun; oyun hem derin (dikine gelişen) hem sade olsun; oyuncu ilk adımdan itibaren adım adım ilerlesin.
> Bu belge **taslaktır**. §1 sorunlarının 1, 2, 3, 5, 6, 7 numaraları ve §4 grafik (Seçenek A) 2026-12-12'de uygulandı. §3 seviye basamakları henüz koda geçmedi.

## 1. Bugünkü durumda gördüğüm sorunlar (oyunda doğrulandı)
| # | Sorun | Nerede |
|---|---|---|
| 1 | "Limana Gir" doğrudan **Demirci · İnci Top yükseltme** ekranını açıyor | `client/src/limanPanel.js` |
| 2 | Liman içindeki "Tersane" sekmesi başka bir pencereye (Market) atıyor | `limanPanel.js` → `tersane.js` |
| 3 | Aynı işler 2–3 yerden açılıyor: üst bar (Market, Depo, Yetenekler) + sağ menü (Gemiler, İtemler, Yetenek Ağacı…) + liman sekmeleri (Demirci, Tersane, Görevler, Envanter) | `client/index.html`, `main.js` |
| 4 | Market denizin ortasında da açılıyor; limana dönmenin anlamı azalıyor | üst bar MARKET |
| 5 | Hasar sayıları (-6, -11) açık panelin **üstünde** görünüyor | `hasarEkrana` z-index |
| 6 | Ganimet/terfi bildirimi panelin başlığının üstüne biniyor | `ganimetBildir` |
| 7 | Kısayol yazıları alt barla uyuşmuyor: İtemler'de Gülle "[6]", alt barda 1; Barut "[1]", alt barda 2 | `tersane.js` İtemler sekmesi |
| 8 | Neredeyse hiç seviye kilidi yok (yalnız yetenek kademeleri `KADEME_SART` ve mühür Sv.15). Yeni oyuncu ilk dakikada her şeyi görüyor | genel |

## 2. Hedef: tek giriş, tek iş (Liman Merkezi)
- **Limana Gir → Liman Merkezi** (tek ekran). Limandaki kişiler binalarının üstünde durur; üzerine gelince parlar ve adı çıkar, tıklayınca **o kişinin sayfası** açılır. Her sayfada `← Limana Dön`.
- Her kişi **tek bir işe** bakar:
| Kişi | İşi (bugün nerede) |
|---|---|
| Tersaneci Usta | Gemiler + Güverteler (Market → Gemiler, Güverteler) |
| Demirci | Top satın al + top yükselt (Market → Toplar + Liman → Demirci) |
| Tüccar | Gülle, barut, mayın (Market → İtemler) |
| Yelkenci | Elit yelkenler (Market → Elit Yelkenler) |
| Amiral Rodrigo | Görevler |
| Depocu | Envanter, borda yerleşimi (Depo [Z]) |
| Gizli Koy Loncası | Kral Katili Sikkesi, PvP (bugünkü Lonca) |
- Önizleme: `client/liman-merkez-onizleme.html` (Seçenek A: liman haritasında binalar · Seçenek B: karakter kartları). Portreler yer tutucu; son hali Google Flow (4K) ile çizilir.
- **Uygulandı (Seçenek A, 2026-12-12):** Limana girince ekran hafif kararıp Liman Merkezi açılır. İlk sürümde 4 kişi var: Amiral Rodrigo / Magnus (Görevler), Tüccar (Market), Demirci (İnci Top yükseltme · solda kişi, sağda yükseltme), Depocu (Envanter). Gülle vb. limana eklenmedi, Market'te kalır (kullanıcı kararı). Tersaneci, Yelkenci ve Lonca henüz eklenmedi. Portreler (2026-12-13, Google Flow 4K → 720×960 webp): Demirci, Tüccar (`client/public/liman-portre/`), Amiral Rodrigo (`yemin-ikon/amiral_rodrigo.webp`, görev penceresinde de). Depocu henüz amblem.
- **Karar bekliyor:** Denizdeyken Market/Tersane kapanıp yalnız limanda mı açılsın? (Önerim: evet. Denizde yalnız Depo [Z], Yetenekler [K], Harita [M] kalsın.)

## 3. Adım adım ilerleme (örnek basamaklar)
| Basamak | Oyuncu ne görür / ne açılır |
|---|---|
| Sv.1 | Korvet, Demir Top, Demir Gülle. Limanda: Amiral, Tersaneci, Demirci, Tüccar, Depocu. Eğitim görevleri |
| Sv.3 | Altın Top, Kara Barut, Mayın |
| Sv.5 | Yelkenci (elit yelken), Savaş Kalyonu, güverte yükseltmeleri |
| Sv.8 | Yetenek ağacı 2. kademe (`KADEME_SART`), İnci Top |
| Sv.10 | Gizli Koy Loncası, PvP sıralaması, Filo kurma |
| Sv.15 | Elit Gemi, mühür yetenekleri, Map 2 seferi (harita parçalarıyla) |
- Kilitli şeyler gizlenmez; gri ve "X. seviyede açılır" yazısıyla görünür (hedef duygusu verir).
- Alt bar da basamaklı dolar: yeni bir eşya açıldığında slotu o an belirir.

## 4. Grafik (Three.js r187 yükseltmesi)
Eski sürümle (`76c02db`, r128) yan yana karşılaştırma yapıldı. Bulgular:
1. **Renkler soluk:** yeni zincirde AgX tonlama var. Boyanmış ada/deniz görselleri bundan geçince doygunluk ve kontrast düşüyor. Tonlama + bloom kapatılınca renkler eskisiyle neredeyse aynı oldu (deneme yapıldı, geri alındı).
2. **Sütlü beyaz pus:** saydam katmanlar (bulut `opacity .32`, duman, sis) artık doğrusal renk uzayında karışıyor; aynı opaklık çok daha beyaz görünüyor.
3. **Daha yumuşak görüntü:** eski 2× MSAA + keskinleştirme (CAS) yerine SMAA var.
4. Konsol uyarıları: `PCFSoftShadowMap has been removed` (PCFShadowMap'e düşüyor), `THREE.Clock deprecated`.

Seçenekler (biri seçilmeli):
- **A · Eski görünümü birebir geri getir (önerim):** r187'de r128 renk düzenini kur (renk yönetimi kapalı, doğrusal çıkış, tonlama yok, keskinleştirme geri). Shader'lara eklenen sRGB dönüşümleri geri alınır.
- **B · Yeni düzeni koru, ayarla:** tonlama/bloom kapat, bulut/duman/sis opaklıklarını tek tek düşür, keskinleştirme ekle.
- **C · Şimdiki gibi kalsın.**

- **Seçenek A uygulandı (2026-12-12)**: renkler, pus ve netlik eski sürüme döndü; piksel oranı tavanı 2. Ayrıntı: `agent-v2/99-kod-uyarilari.md`.

## 5. Uygulama sırası (önerilen)
1. Grafik seçeneği (A/B/C) → uygula → eski/yeni ekran görüntüsüyle doğrula.
2. Liman Merkezi seçeneği (A/B) → portre görselleri (Google Flow) → mevcut paneller kişilere taşınır.
3. Tekrarlanan düğmeler kaldırılır, kısayollar ve bildirim/hasar yazısı katmanları düzeltilir.
4. Seviye basamakları tek dosyada tanımlanır (`shared/` altında tek tablo) ve arayüz bunu okur.
