# Yelkenli Oyun — Ön Kurallar

Ayrıntılı proje hafızası **Agent V2 (bölümlenmiş)** olarak `docs/agent-v2/` içinde konu paketlerine bölünmüştür. Oradaki dosya yolları proje köküne göredir.

1. Önce `docs/agent-v2/00-INDEKS.md` dosyasını oku. Kısadır; **İş → Paket** tablosu ve **Bağlantı Haritası** oradadır.
2. Yalnız işin ana paketini ve o paketin başındaki **"Bağlı paketler"** satırında yazan paketleri oku. Diğer paketleri okuma.
3. Hasar, can, hız, menzil, isabet, kritik veya zırh gibi bir sayıya dokunan her işte önce `docs/agent-v2/20-hasar-hesaplama.md` dosyasını oku.
4. `docs/agent-v2/02-calisma-kurallari.md` her işte geçerlidir.
5. Gemi oluşturma, güzelleştirme veya hafifletme işlerinde (gövde, top, ip, gümüş parlaması dahil) önce `.claude/skills/gemi-olustur/SKILL.md` dosyasını oku ve oradaki adım sırasını izle.

Eski tek parça hafıza (Agent V1) arşivdedir: `docs/agent-v1/AGENT_V1.md`. Onu yalnız kullanıcı isterse veya V2'de bir kuralın aslına bakmak gerekirse oku.

## Okuma
- Büyük dosyaları baştan sona okuma; önce ara, ilgili satırları oku.
- `dist`, `node_modules` ve `eski-surumler` klasörlerini inceleme (derleme ve yayın için kullanılabilirler).

## Her zaman geçerli
- **ÇOK ÖNEMLİ — Deneme ve sunucular her zaman en güncel nihai sürümden:** Oyunu yalnız ana klasörün (`/Users/aliosmangok/Desktop/Yelkenli Oyun`) o anki hâlinden derle, sunucuyu oradan aç, orada dene. Worktree veya eski derleme üzerinde deneme yapma, sonuç çıkarma. Adımlar: `docs/agent-v2/02-calisma-kurallari.md` → "Deneme En Güncel Nihai Sürümde Yapılır".
- İstenmeyen hiçbir ekleme, yan mekanik veya ince ayar yapma.
- Değişiklik grafiğe, oynanış hissine veya çalışan başka koda dokunacaksa, önce bildir ve onay al.
- Büyük görsel, ada, gemi veya mekanik değişikliklerinde önce önizleme ve seçenek sun.
- Bir şeyi değiştirmeden önce onu kullanan diğer yerleri de ara.
- `git add -A` kullanma; dosyaları tek tek ekle. `.env.render` asla eklenmez.
- `v-canli-lagun`, `yedek-canli-lagun`, `v-faz-oncesi`, `yedek-faz-oncesi` dal ve etiketlerine dokunma.
- `origin main`'e push canlı yayın demektir; yalnızca "canlıya al / yükle" denince yap.
- Kısa, net Türkçe cevap ver.
- **Her mesajın sonunda oyun linkini ver:** Yerel `http://localhost:5173` ve Canlı `https://yelkenli-oyun.onrender.com/?davet=1`.
