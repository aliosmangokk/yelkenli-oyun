---
name: deniz-canlisi
description: Yelkenli Oyun'da denizde yüzen canlının (orka, balık, köpekbalığı, balina, canavar) baştan sona üretim sırası - tek parça gövde, kayıtlı hareket ve su izi, 50 canlıda FPS düşmeyen çizim, tek komutluk hat ve ölçüm. "Balık yap", "yeni balık", "orka", "balina", "köpekbalığı", "deniz canlısı", "balık sürüsü", "deniz canavarı", "su izi", "suya girip çıksın", "sıçrasın" denince ve canlının gövdesine, hareketine, suyuna veya yüküne dokunan her işte önce bunu oku.
---

# Deniz Canlısı

İlk canlı: orka (2026-12-31'de Kuzey'e, `map2`, kondu: üç sürü, 12 orka; yalnız orada olacak). Diğer haritalarda **aynı sistem, başka balık**. Yeni türde hiçbir şey baştan denenmez, bu sıra izlenir.

## Temel fikir: benzetim yok, kayıt var
Hareket ve su geliştirme sırasında bir kez benzetilir ve kaydedilir; oyunda yalnız oynatılır. İşlemci canlı başına karede tek şey yazar: nerede ve kaydın hangi karesinde.

| Parça | Oyunda nasıl çalışır |
|---|---|
| Gövde | Tek parça ağ, üç kademe. Omurga kayıt dokusundan okunur, kemik yok. Bütün sürü kademe başına tek çizim |
| Yüzüş izi | 16 dilimlik döngü. Dalga canlıyla gider, köpük suda durur (dilimler geriye kayarak karışır) |
| Çıkış, düşüş, dalış suyu | Kayıtlı hacim dokusu (köpük, hava, eğim). Boş karo çizilmez |
| Damla, buğu, su perdesi | Kayıtlı doğum listesi; ekran kartında uçar |

## Dosyalar
| Ne | Yer |
|---|---|
| Oynatıcı | `client/src/render/denizCanlisi.js` |
| Sürü yöneticisi: hangi haritada hangi tür, sürüler, ne zaman ne yapar | `client/src/render/canliSurusu.js` (`HARITA_CANLISI`) |
| Gezi yolları (elle yazılmaz) | `shared/canliYollari.js`, üreten `tools/deniz-canlisi/yol.mjs` |
| Paket (tür başına tek dosya) | `client/public/canli/<tür>.bin` |
| Üretim / önizlemede ölçüm / oyunda deneme | `tools/deniz-canlisi/uret.mjs`, `olc.mjs`, `oyunda.mjs` |
| Tür dosyaları | `tools/deniz-canlisi/turler/<tür>.json`, `-govde.py`, `-desen.py` |
| Ortak gövde ve desen araçları | `tools/deniz-canlisi/govde_ortak.py`, `desen_ortak.py` |
| Benzetim ve kaydedici (yalnız geliştirme) | `client/src/canliKaynak.js`, `canliPisir.js`, `client/canli-pisir.html` |
| Önizleme | `client/canli-onizleme.html?tur=<tür>&sayi=1` (Vite açıkken) |

## Yeni tür ekleme sırası
1. Kullanıcıdan türü ve hangi haritada olacağını al. Gerçek canlının yandan ve üstten resmine bak.
2. `deneme-balik.*` (yana sallanan kuyruk) veya `orka.*` (yukarı aşağı kuyruk) üçlüsünü kopyala, yeni adla kaydet.
3. `<tür>.json`: `boy` (metre, oyun ölçeğinde: gerçek boyun ~4,75 katı), `kuyruk` (`yan` balık ve köpekbalığı, `dikey` balina ve yunus), `nefes` (hava püskürtsün mü), `kademe` (üçgen sayıları), `renk`.
4. `<tür>-govde.py`: kesit tablosu (`ST`), yüzgeç çizimleri, yüzgeç ağırlıkları. Ağ, normal, gölge ve dosya işi ortaktır, dokunma.
5. `<tür>-desen.py`: açık bölge ve ikinci ton çizimleri.
6. `node tools/deniz-canlisi/uret.mjs <tür>`: Blender arka planda üç kademeyi aynı anda üretir, Chrome görünmeden kaydeder, paketler. Bütünü ~13 sn. Yalnız gövde değiştiyse `--govde` (~10 sn), yalnız hareket değiştiyse `--kayit` (~4 sn).
7. Önizlemede bak: yüzme, nefes, sıçrayış, dalış; yakın ve oyun kamerası. Kullanıcıya göster.
8. `node tools/deniz-canlisi/olc.mjs <tür>` (~45 sn). Aşağıdaki bütçeyi aşarsa oyuna girmez.
9. Oyuna yalnız onaydan sonra eklenir. `main.js` bağlantısı hazırdır, dokunma:
   - `node tools/deniz-canlisi/yol.mjs <harita> [sürü sayısı]` (~14 sn): adalara değmeyen kapalı gezi yolları.
   - `canliSurusu.js` → `HARITA_CANLISI` içine bir satır: paket adresi, haritanın deniz renkleri, sürüler (üye: yana, geriye metre, boy).
10. Dosyaları ana klasöre al, orada `node tools/deniz-canlisi/oyunda.mjs <harita>` (~1 dk): üç saatlik gezi, kare yükü, resimler, konsol. Kıyı payı 0'a inerse yolu yeniden üret veya sürüyü daralt.

## Oyunda nasıl yaşar
- Yer ve hareket yalnız saatten hesaplanır: ağ paketi yok, sunucu yükü yok, bütün oyuncular aynı canlıyı aynı yerde görür (iki oyuncuyla denendi, fark 1 m altında).
- Yalnız görüntüdür: çarpışma, hasar, ses, kamera sarsıntısı, mini harita işareti yok. Zıpkın gelince vurma yeri aynı saat hesabından bulunur.
- Haritaya girince yüklenir, çıkınca silinir. Uzaktakini sis örter, ek iş gerekmez.
- 17 saniyede bir karar verir: nefes, yunus, sıçrayış, dalış veya yüzmeye devam. Gemi yakınsa sıçramaz, derine iner. Yanındaki üye çok yakınsa sırasını bekler.

## Yük bütçesi (2560x1440, M4 Pro)
| Durum | Orkada ölçülen (2026-12-31, beş tur; birinde bilgisayar çok meşguldü) |
|---|---|
| 1 canlı | 0,03-0,07 ms |
| 50 canlı, oyun kamerası | 0,40-0,60 ms (aynı anda deniz ve gemi 1,67-2,30 ms) |
| 50 canlı aynı anda suya düşer | 0,53-1,13 ms |
| İşlemci, 50 canlı | 0,01 ms altında |
| Serbest akış | orkasız 281-526 FPS, 50 orkayla 288-473 FPS; fark gürültünün içinde |
| Paket | 2,3 MB indirme, 14,3 MB bellek |

**Kuzey'de, gerçek oyunda** (2560x1353, 25 NPC, iki ayrı ölçüm): 12 orka 0-0,2 ms, 50 orka (43 kadarı ekranda) 0-0,5 ms ekledi; bütün kare 3,7-4,4 ms, 120 FPS sınırı 8,3 ms. Haritaya giriş takılması orkalı ve orkasız aynı.

Sınır: oyun kamerasında 50 canlı 0,8 ms'yi geçmesin. Sayılar ekran kartının o anki hızıyla oynar; hep aynı turdaki "deniz ve gemi" süresine oranla. Ölçerken başka iş çalıştırma (iCloud eşitlemesi bile sayıyı ikiye katlar), en az iki tur al. **Zayıf bilgisayarda ölçülmedi.**

## Dersler
- **Boş piksel de para eder.** Yük üçgende değil, boyanan alandadır. İz şeridini gerçek kenarına biçmek izin yükünü belirgin düşürdü; genişlik pakette (`iz.yari`), elle yazma. Su perdesinin boş köşeleri de kesik.
- **Ortalama alınmış iz kötü durur** (düz parlak yamuk). İz döngü olmalı; köpük dilimler arasında suyla birlikte geri kaymalı, yoksa kayıyor gibi görünür.
- **Derinlik ön geçişi gerekmez:** üçgenler üretimde yukarıdan aşağı sıralanır, kamera hep üstten baktığı için yarı saydam gövde tek geçişte doğru çizilir. Kamera yönü değişirse bu bozulur.
- **Boy için yeniden kayıt gerekmez.** Kayıt 38 m'dedir; küçük canlı aynı kaydı `hız = 1 / kök(ölçek)` ile oynatır, su da doğru küçülür.
- Hareket bitince artan süreyi yola ekle, yoksa tek karelik duraksama olur.
- Kayıtlı su düz gidişe göredir: canlı su üstündeyken dönemez. `yap` önce gövdeyi hareketin biteceği yere hizalar, sonra başlatır; 8 saniyede hizalanamazsa vazgeçer. Hareketin düz çizgisi (kiriş) kıyıya yakınsa daha kısa hareket seçilir.
- Kıyı payına üyenin yana kayması da sayılır; yalnız yolun payına bakınca kenardaki orka karaya değdi.
- **Oyunda ölçerken ekranda kaç canlı olduğunu yaz.** Çevrimiçi sunucu, canlının yanına taşınan gemiyi limana geri çeker; ilk ölçüm bu yüzden boş denizi saydı. Oyun limanda ve odak dışında kendini 30-60 kareye kısar, serbest FPS sayacı yanıltır. `oyunda.mjs` ikisini de çözer.
- Karede yeni nesne üretme. Ekran dışı ve derindeki canlıyı çizme.
- Damla sayısı önemsizdir; yükü büyük buğu ve su perdeleri yapar.
- Gizli tarayıcı bölmesinde FPS ölçme: tarayıcı 40 kareye kısar. `olc.mjs` kullan.
- Ortak dosyaya dokunduysan orkayı yeniden üret ve ara dosyaların (`node_modules/.canli/orka`) özetini karşılaştır; değişmemesi gerekir.
- Resim (sprite) yöntemi yedekti, gerek kalmadı.

## Kayıtlı suyu başka efektte kullanmak
Kullanıcı su izlerini çok beğendi ve aynı yöntemi başta **gemi patlaması ve batışı** olmak üzere başka işlerde istiyor (2026-12-31). Henüz yapılmadı; önce önizleme göster, onaysız oyuna koyma.
- Uygun olanlar: patlamada kabaran su, batan geminin çekişi ve köpüğü, gülle ve mayının su sütunu, büyük dalga. Ortak yanı: her seferinde aynı biçimde oynayabilen, suya bağlı ve kısa süren olay.
- Yol: `canliPisir.js` suyu bir kez benzetip hacim dokusuna ve doğum listesine yazar; `denizCanlisi.js` içindeki olay çizimi (`OL`) ve damla listesi (`DM`) oynatır. Bunlar şimdi canlının içinde; ilk efekt yapılırken ortak bir `kayitliSu.js` dosyasına ayrılır, orka aynı çıktıyı vermeli.
- Aynılık belli olmasın diye 2-3 ayrı kayıt al, her seferinde döndür ve boyunu biraz değiştir.
- Ateş, duman ve kırılan tahta bu kayda girmez; onlar bugünkü efektlerde kalır.
- Yük aynı kurala bağlı: boyanan alan. Ölçmeden "bedava" deme; patlamada suyun yanında ateş ve duman da ekrandadır, hepsi birlikte ölçülür.
