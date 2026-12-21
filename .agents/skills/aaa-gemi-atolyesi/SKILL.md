---
name: aaa-gemi-atolyesi
description: >-
  Yelkenli Oyun için AAA kalitesinde, tutarlı ve sıfır-hata 3D savaş gemisi üretim rehberi.
  Yeni gemi tasarımı, referans fotoğraftan 3D gemi oluşturma, prosedürel gövde/arma,
  Blender AO bake, glTF-Transform optimizasyonu veya gemi revizesi istendiğinde kullan.
---

# AAA Gemi Atölyesi — Yelkenli Oyun Üretim Standardı

> **Önce `.claude/skills/gemi-olustur/SKILL.md` oku.** Baştan sona güncel adım sırası oradadır: Blender kalıbı, çapraz gümüş parıltısı, tırtıksız ip ve ölçüm dahil. Bu dosya ayrıntı kaynağıdır; ikisi çelişirse oradaki geçerlidir. Yeni dersler oraya yazılır.

Kullanıcı **detaycıdır**; yamuk, oyuncak gibi, boşlukta süzülen veya oyunun geri kalanıyla renk/ışık tutarsızlığı olan gemileri anında yakalar. Her yeni gemide ilk turda %90+ final kaliteye ulaşmak için aşağıdaki kilit kurallara birebir uy.

---

## 1. Mimari Seçim & Referans Kalıplar
- **Mimari / simetrik savaş gemileri (fırkateyn, kalyon, amiral gemisi):**
  - Referans kodlar: `client/src/render/buyukFirkateyn*.js` (Elit Gemi V2) ve `client/src/render/kraliyetKalyonu*.js` (Kraliyet Savaş Kalyonu).
  - 3 dosya yapısı: `<ad>Govde.js` (tek matematiksel yüzey + PBR doku) · `<ad>Arma.js` (direk, seren, halat, yelken) · `<ad>.js` (kalıp önbelleği, `namlular`, `olcu`, `KumasAyir`).
  - İndirme maliyeti ~10 KB, `geoCache` + `kaliplar` ile oyun açılışında 1 kez kurulur, `.clone()` ile 0 ms paylaşılır.
- **Organik / heykelsi gövdeler (ejderha, köpekbalığı, kraken, melek):**
  - **Sadece çıplak gövde** Tripo (`Akıllı Ağ Quad`, 4K–7K quad) / Meshy'den çıkar; **yelken ve arma daima oyunun kendi motoruyla** giydirilir (Elit Yelken SV.1–SV.10 uyumu zorunlu).
  - Blender kuruluysa (`/Applications/Blender.app/Contents/MacOS/Blender`), `blender --background --python` ile **Cycles AO + Pointiness kenar aşınması bake**, iç yüz temizliği ve `Planar Dissolve` uygulanır; ardından `gltf-transform` ile WebP + Meshopt/Draco sıkıştırılır. **Asla tek parça kör `Decimate` basılmaz** (topları yamultur, korkulukları eritir).

---

## 2. Sıfır Oyuncak Hissi — Gövde & PBR Kuralları
1. **Tek Matematiksel Yüzey:** Tüm kuşaklar, top yuvaları, küpeşte, güverte, kalkan ve galeriler aynı `xs(s, y)` / `yariEn(s, y)` / `dik(s, y)` fonksiyonlarına oturur. Göz kararı koordinatla havada parça bırakma.
2. **Pürüzsüz Normaller (Fasetlenme Yasağı):** Kubbe, kurukafa, boru, tonoz gibi eğri yüzeylerde `toNonIndexed()` **öncesinde** `computeVertexNormals()` al ve sonradan `computeVertexNormals()` ile ezme (`yumusak = true`).
3. **Dışa Dönük Yüzey Kontrolü:** `ag(..., ters)` kullanırken özellikle koçbaşı, yan zırh ve ayna yüzeylerinin normallerini dışarı çevir (back-face culling ile içi boş kafes gibi görünmesin).
4. **Gerçek Derin Gömülü Top Yuvaları:** Oyuncak simit (`TorusGeometry`) yerine derin karanlık iç oyuk + iç gölge duvarları + pahlı dökme demir/çelik/bronz zırh kasası + köşe perçini kullan. Her namlu ucu `uclar` dizisine yazılıp `govde.userData.namlular` üzerinden gerçek atış noktasına bağlanır.
5. **Plastiklik Kırıcı PBR & Siyaha Gömülme Koruması:**
   - Gövde dokusu en az `2048×1024`: su hattı tuz/ıslak koyulaşma + kuşak altlarında AO gölge bantları + perçin/tahta damar kabartması + malzeme bazlı `roughnessMap`.
   - `metal` ve `parca` materyallerine **triplanar UV** + dövme metal `normalMap` / `roughnessMap` bağla.
   - `LinearSRGBColorSpace` + `NoToneMapping` ışığında `#1b–#27` gibi çok koyu hexler gölgede koyu gri değil simsiyah çamur görünür. **Koyu Gri & Parlayan Gümüş-Çelik** savaş gemilerinde (referans: `kraliyetKalyonuGovde.js` `KALYON_BITISLER.kraliyet`) taban okunur koyu grafit-gri (`#30363f` / `#4b5766`), kuşak & süslemeler ayna krom-gümüş (`#cad7e4`–`#dde8f4` / `#ffffff`) tutulur; `govde` (`roughness: 0.36, metalness: 0.56`, `metalYansimaEkle guc: 1.18, gunesParlak: 1.42`) ve `metal` (`roughness: 0.22, metalness: 0.88`, `guc: 1.48, gunesParlak: 1.72`) ile 55° kamerada net ve güçlü metalik parlama sağlanır.
6. **Disiplinli Renk Paleti:** Oyunun `LinearSRGBColorSpace` + `NoToneMapping` ışığında parlak sarı/turuncu ucuz görünür. Savaş gemilerinde ağır **Koyu Grafit-Gri & Ayna Krom-Gümüş / Sert Çelik** (veya konseptine göre **Obsidyen & Derin Kızıl**) kullan; gereksiz kahverengi ahşap/kızıl karışımından kaçın.
7. **55° Kamera Üst Güverte Zenginliği:** Oyuncular gemiyi %95 süre 55° tepeden görür. Boş tahta güverte bırakma: tekerlekli top kundakları, bronz ırgat, gülle piramitleri, çan kemeri, direk taban bilezikleri, pusula mührü ve vitraylı ışıklı pencereler ekle.
8. **Tek Parça Koçbaşı & Baş Zırhı:** Koçbaşı gövde altından kütük gibi çıkmasın; su hattından öne bıçak gibi süzülen perçinli çelik mahmuzla bütünleşsin. Baş yan kemerleri gövdeye sıfır otursun (havada tel/kulp yok).
9. **Hantallık & Orta Tombulluk Yasağı — Düz Paralel Borda & Düz Top Hattı:**
   - Ortadan fıçı gibi şişip iki yana hızlı daralan gövdeler (`YARI_EN` aşırı, orta düz bölge dar) hantal/tombul görünür ve borda normalini izleyen topları yelpaze gibi kavisli açar.
   - Orta savaş bordasını **paralel ve düz** kur (`basS ~0.59`, `kicS ~0.36`, `YARI_EN` kompakt); top namlularının borda normaline göre yan açılmasını yumuşat (`ya * 0.30`) ve top sıralarının dikey kavisini düzleştir (`salTop`) ki 2–3 katlı batarya kavislenmeden disiplinli, düz ve güçlü sıralansın.
   - Gövde yelkenlere göre hantal kalırsa **yalnız gövdeyi** geometri seviyesinde orantılı küçült (`GOVDE_OLCEK`, örn. `0.92` → `geo[k].scale(...)`), `uclar` (namlu uçları), `olcu.guverte/borda`, direk `x` ve cıvadra `(x, y)` değerlerini aynı katsayıyla hizala (`mesh.scale` yerine geometri ölçeklemek hasar/yanık ve batma parçalanmasını korur).
10. **Kıç Son Toplarının Makyajı & Orantılı Gömülmesi:**
    - Kıçın su hattından içeri daralıp yükselen kıvrımındaki en arka 1–2 top standart uzunlukla dışarı sarkık/taşkın durur.
    - En arka 1–2 topu hafif öne toplayıp (`+0.22..+0.58m`) lombar kasasını içeri göm (`gomZ`), namluyu daha derine al (`geriEk`) ve namlu boy/çapını orantılı kompakt tut (`-%8..14`) — kıç eğrisine pürüzsüz otursun.

---

## 3. Yelken, Arma & Gölgelendirme Kuralları
1. **Ana Elit Gemi Gölgelendirmesiyle Birebir Uyum:**
   - Malzeme `M.yelken.clone()` tabanlı, `vertexColors: true`, `side: THREE.DoubleSide`, `castShadow = receiveShadow = true` (direk ve üst yelken gölgeleri alta düşmeli).
   - `yelkenKumasKaydi(mat, 0.12)` + sıcak arka ışık (`emissive: 0xfff7e6`, `emissiveIntensity: 0.12`, `roughness: 0.80`, `metalness: 0`).
2. **Kalın Branda / Halı Görünümünden Kaçın:**
   - Yelken kumaşına **ağır normalMap, kalın koyu dikiş çizgileri, koyu gri leke veya 50px+ kalın koyu çerçeve** koyma!
   - Temiz, ince keten kanvas + ince dikiş + zarif `24–30px` kenar şeridi + gergin rüzgâr karnı (`derin` orta boyutta; yastık gibi şişme yok).
3. **Güneşte Beyaz Patlama Koruması (Özellikle Ön Pruva!):**
   - `sahne.js` `NoToneMapping` kullandığından saf `#ffffff` + güneşe eğimli pruva yelkenleri bembeyaz patlar.
   - Ana yelken tabanı `#f2f0ea–#f9f8f4`, `color.setRGB(.96, .95, .93)`; güneşe bakan eğimli pruva yelkenlerinde `parlakC = 0.80–0.83` uygula.
4. **Ferah Yelken Yüksekliği:** Alt yelken eteği güverteden netçe yüksekte biter (`t >= 0.54`, alt etek `t ≈ 0.20+`), böylece 55° kameradan güverte donatıları ve üst toplar kapanmaz.
5. **Tam Oturuş:** Her direk güvertedeki metal bileziğe, her çarmıh boğata makaralarıyla küpeşteye (`olcu.borda(x)`), cıvadra baş yastığına tam oturur.
6. **Lider/Koleksiyon İmza Arması:** Ana alt/orta yelkenlere kumaşla harmanlanmış (`globalAlpha ~0.86` + ince yatay dokuma filtresi) asil arma işlenebilir; üst katlar ve pruva yelkenleri sade kalır. Oyuncu Elit Yelken SV.1–SV.10 takınca tüm yelken materyalleri (`yelken` + `yelkenArmali`) birlikte güncellenir.
7. **Piramit Yelken Kademesi (Kalıp / Düz Blok Silueti Yasağı):**
   - 3 direkli gemilerde baş ve kıç kasara yükseklikleri (`y0`) farklı olduğundan direk boyu tek başına kıyaslanmaz; **dünya tepe yüksekliği (`y0 + direkBoy`)** esas alınır!
   - Arka direk kıç kasara üstünde oturduğu için ön direkle aynı hizaya gelip "düz kalıp" görüntüsü yaratmamalıdır. Referans kademe (`buyukFirkateyn.js` `DOLGUN_KADEME`): **2. Orta direk net zirve (`×1.00`)** · **1. Ön direk belirgin aşağı basamak (`boy ×0.85, en ×0.94`)** · **3. Arka direk 1. ön sıradan netçe daha kısa (`boy ×0.76, en ×0.89`, önden `~3m` kısa)** + arka randa orantılı küçülür.

---

## 4. Zorunlu Önizleme & Çok Açılı Görsel Denetim Akışı
Tek bir satır ana oyun koduna dokunmadan önce:
1. Bağımsız canlı önizleme kur: `client/<gemi>-onizleme.html` + `client/src/<gemi>Onizleme.js` (`sahneKur`, `denizKur`, `KAMERA_YON` — oyunun gerçek ışığı ve deniziyle).
2. Önizlemede mutlaka şu kontroller olsun: `2×2 (A–D)` + **`Yan Yana (Mevcut ↔ Seçili)`** + `Tekli 360°` · `Oyun 55° · Yakın` · `Yan Profil` · `Üstten (Tombulluk)` · `Pruva` · `Kıç & Son Toplar` · `360° Dönüş` · `Yalnız Gövde (Detay)` · `Elit Yelken SV.1/5/10 testi`.
3. Seçenekler (`A–D`) birbirinden gözle net ayrışmalıdır. Kullanıcıya göstermeden **önce** tarayıcıda aç (`browser` subagent, `Model: "flash"`), 0 konsol/WebGL hatası doğrula, **en az 5 açıdan ekran görüntüsü alıp `read_file` ile kendi gözünle incele** — tek bir ters normal, çakışan top, havada halat, siyaha gömülen koyu gri, kesilen üst direk kadrajı veya patlayan beyaz görürsen düzeltmeden sunma!

---

## 5. Oyuna Bağlama & Final Performans Kilidi
Onay gelince:
1. `shared/ekipman.js` (`GEMI_MODELLERI`): Tüm özel gemiler Elit Gemi ile eşit dengede (`2250 Can · 12 Zırh · 35 Top · +%10 Hız · +7m Menzil`).
2. `client/src/render/gemi.js` + `yaratiklar.js`: Yerel gemi, uzak çevrimiçi kaptanlar (`KumasAyir`), 3D katalog portresi (`gemiPortre.js`) ve `namlular` tek noktadan çalışır.
3. Gerekirse `⚙ Admin Test` menüsüne tek-tık deneme kısayolu ekle (`localhost` / `?admin=1` korumalı).
4. Görsel kilitlendikten **sonra** görünmeyen üçgen temizliği (`<ad>Gizli.js`) uygula (~%40–45 üçgen düşüşü, 0 görsel kayıp) ve `npm run build` (istemci + sunucu TypeScript) ile doğrula.
5. **Git & Canlıya Alma:** `git add -A` asla kullanma; `origin main`'e yalnız kullanıcı açıkça "canlıya al / yükle" dediğinde push yap.
