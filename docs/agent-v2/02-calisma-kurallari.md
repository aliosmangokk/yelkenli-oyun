# 02 · Çalışma Tarzı & Git Güvenliği (HER İŞTE GEÇERLİ)
**Bağlı paketler:** yok — bu paket her işte okunur.

## Değiştirmeden önce bağlantı kontrolü (V2 ile eklendi)
- Oyundaki kurallar genelde **üç yerde** yaşar: `shared/` (ortak), `server/src/rooms/DenizOdasi.ts` (çevrimiçi yetkili), `client/src/main.js` (çevrimdışı/yerel + anlık his). Birini değiştirip diğerlerini unutmak çevrimiçi/çevrimdışı farkı yaratır.
- Yeni bir `shared` export'u sunucuda kullanılacaksa `server/src/shared.d.ts` içine de tipi eklenir.
- Bir alanı (`s.sk`, `s.oz`, `s.bordaStat`, `gemiHasarC`…) değiştirmeden önce `grep` ile **yazıldığı ve okunduğu tüm yerleri** bul. Bağlantı haritası: `00-INDEKS.md`.

## Kurallar (V1 §6'dan taşındı)
- **İzinsiz Değişiklik Yasağı & Ön Bilgilendirme Kuralı (DEĞİŞMEZ — KRİTİK):**
  - Kullanıcıya sormadan **hiçbir ekleme, yan mekanik veya ince ayar yapma** — yalnızca kullanıcının açıkça istediği değişikliği uygula.
  - Yapılacak bir değişiklik **grafiğe, oynanış hissine veya mevcut çalışan başka bir koda** dokunacaksa, tek satır kod yazmadan önce kullanıcıya açıkça bildir ve onayını al.
- **Önizleme & Seçenek Alışkanlığı (KRİTİK):** Büyük görsel, tasarım, ada, gemi veya mekanik değişikliklerinde tek taraflı uygulama yapma; **önce önizleme hazırla ve kullanıcıya seçenekler sun**, onay/seçim sonrası uygula.
- **Bağımsız Oyun-İçi Mini Sahne Önizleme Standardı (`http://localhost:5173/<konu>-onizleme.html` — ÇOK ÖNEMLİ & ZORUNLU):**
  - Hasar yazısı, ödül/ganimet şeridi, HUD/Alt Bar kutusu, buff/efekt, eşya/simge veya oyun içi görsel/ses eklemelerinde **tüm 3D oyunu (`index.html`) açtırmadan** ve **sohbet içi statik artifact galerisi yerine**, doğrudan `client/<konu>-onizleme.html` (referans şablon: `client/odul-onizleme.html`) olarak `http://localhost:5173/<konu>-onizleme.html` adresinde çalışan **interaktif 2×2 mini deniz sahnesi önizlemesi** hazırla.
  - Her önizleme sayfasında üstte **Tek Tıkla Tüm Seçenekleri Birden Oynat / Karşılaştır** aksiyon butonları (örn. Normal Vuruş / Kritik Vuruş / Aç-Kapa) ve altta `2×2` kart ızgarasında gerçek turkuaz deniz zemini + gemi görseli (`client/public/map2/npcler/*.png` vb.) + gerçek oyun CSS/animasyonuyla çalışan tıklanabilir canlı sahneler yer alır; kullanıcı tek ekranda tüm seçenekleri canlı görüp seçtikten sonra ana oyuna uygulanır.
- **Hızlı İterasyon Akışı (KRİTİK):** Küçük arayüz/tasarım düzeltmelerini ve ada önizlemelerini önce yerelde (`http://localhost:5173`, anlık Vite HMR) seri uygula; Google Flow ada üretimlerinde yerel Upscayl kullanılmaz, doğrudan **`Nano Banana 3` · `21:9` · `4K` indir** + `scripts/ada_seffaf_isle*.py` şeffaf kesim uygulanır; kullanıcı "canlıya al / yükle" veya "bu adayı kilitle" dediğinde tek hamlede `npm run build` → seçili `git add` → `origin main` push → Render canlı yayın yap.
- **Dil:** Kısa, net, doğrudan Türkçe cevaplar; referans verilen dosyalar tıklanabilir `file://` bağlantılarıyla verilir.
- **Her Mesaj Sonunda Oyun Linki (ZORUNLU):** Kullanıcı sormadan her yanıtın en altında oyun linklerini ver: Yerel `http://localhost:5173` · Canlı `https://yelkenli-oyun.onrender.com/?davet=1`.

- **Deneme En Güncel Nihai Sürümde Yapılır (KRİTİK, kullanıcı kararı 2026-12-30):**
  - Oyun denemesini worktree kopyasında değil, **ana klasörün o anki hâlinde** yap (yerel main + kaydedilmemiş değişiklikler). Worktree'deki iş önce oraya alınır, `npm run build` yapılır, sonra denenir. Denemeden önce `git -C <ana klasör> log -1` ve `git status` ile sürüme bak.
  - **Sunucular da güncel olacak:** 5173 ve 8080 yalnız ana klasörden çalışır. Sunucu veya `shared/` kodu değişince derle ve 8080'i yeniden başlat; çalışan sunucunun başlama saati son koddan eskiyse sonuç geçersizdir. Worktree'den sunucu açık bırakma.
  - Çevrimiçi dene: ana klasörün derlemesini ayrı kapıda ve ayrı kayıt dosyalarıyla aç (`PORT`, `FILO_DOSYA`, `FILO_ADA_DOSYA`, `IHALE_DOSYA`, `GERI_BILDIRIM_DOSYA`, `OZELLIK_DOSYA`), kullanıcının 8080 sunucusuna ve kayıtlarına dokunma.
  - **Oyuncu gibi oyna:** hedefe tıkla, SPACE ile ateş et. `oyun.ates()` hedefe kilitlenmez, gülle hareketli gemiyi takip etmez ve boşa düşer; bununla "gülleler ıskalıyor" sonucu çıkarma (kervanda bu hata yapıldı).
  - Bir hatayı kullanıcıya söylemeden önce bu yolla doğrula.

## Git Güvenliği (V1 §6'dan taşındı)
- **Asla `git add -A` kullanma** — yalnızca üzerinde çalışılan dosyaları tek tek stage et.
- Proje içindeki eski/takipsiz deneme dosyalarını (`client/boya-tezgahi.html`, `client/public/modeller/`, `client/src/boyaTezgahi.js`, `client/src/render/renkliGemi.js`, `secenekler/ada_konseptleri/`, `varliklar/`) izinsiz stage etme.
- **Korunan Etiket ve Dallara Asla Dokunma:** `v-canli-lagun`, `yedek-canli-lagun`, `v-faz-oncesi`, `yedek-faz-oncesi`.
- (AGENTS.md'den) `.env.render` asla eklenmez · `origin main`'e push canlı yayın demektir; yalnızca "canlıya al / yükle" denince yapılır.
- Ek yedek dal: `yedek-pirates-of-goktuga-v1` (yerel + origin) — dokunma.
