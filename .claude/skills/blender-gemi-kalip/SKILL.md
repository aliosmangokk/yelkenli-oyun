---
name: blender-gemi-kalip
description: Ağır veya sade görünen bir gemiyi Blender'da ultra detaylı parçalarla yeniden kurup hafif kalıba (az üçgen + işlenmiş doku) çevirme yöntemi. Yeni elit gemi yapılırken, gemi üçgeni azaltılırken veya "Paladin gibi Blender ile yap" denince kullan.
---

# Blender ile ultra detaylı, hafif gemi

Fikir: ayrıntı Blender'da on binlerce üçgenle kurulur, dokuya işlenir. Oyuna giden parça çok az üçgenlidir, ışığı ayrıntılı parça gibi yakalar.

Örnek: `tools/blender-kalip/paladin.py` (parça takımı), `tools/blender-kalip/kalip.py` (ortak kitaplık), `client/src/render/gemiKalip.js` (oyundaki okuyucu + ayna gümüşü malzeme).

## Adımlar
1. **Üçgen nereye gidiyor, ölç.** Tekrarlayan ve dıştan görünen parçalar (top, pencere, kuşak, kuru kafa, kalkan, kubbe) kalıba uygundur. Düz borda ve ızgara gibi zaten ucuz parçalara dokunma.
2. **Parça takımını yaz** (`paladin.py` örnek). `Hafif` = oyuna giden sade yüzey, `kutu/kure/tel/torna/levha/zambak` = yüksek detay, `pisir(...)` = işle. Uzun kuşaklar `serit(...)` ile tekrar eden şerittir.
3. **Üret (~20-25 sn):**
   `/Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender-kalip/paladin.py -- client/src/render/paladinKalip.js client/public/gemi-kalip/paladin`
   Çıktıda `BITTI` olmalı.
4. **Önizlemede eski/yeni yan yana koy** (`client/kalyon-sade-onizleme.html`, port 5180). Oyuna, kullanıcı onaylamadan ekleme.
5. **Ölç** (önizleme konsolu): `parlakOlc(aci)` gümüş parlaması, `titremeOlc(aci)` hareket titremesi, `sureOlc(ad)` 30 geminin çizim süresi. Parlaklık eskisinin altına düşmemeli.
6. Onaydan sonra gövde koduna bağla, görünmeyen üçgen listesini `client/kalyon-gizli-olc.html` ile yeniden üret (~25 sn, sonuç `window.SONUC`) ve `kraliyetKalyonuGizli.js` içindeki `GIZLI_ULTRA`'ya yaz; üçgen sayısı değişince eski liste geçersizdir.

## Öğrenilenler
- **Parlaklık gerçek pahtan gelir.** Yalnız dokuya işlenen kenar parıltısı uzakta silinir. Üst-ön kenarda 45° gerçek pah bırak ve cilalı (`altin`) yap.
- Pahın önüne hiçbir kutu köşesi, inci veya halat taşmasın; ışın önce ona çarpar, kenar söner.
- Yansıma, dokudaki normalden hesaplanmalı (`kalipMalzeme`); geometri normaliyle işlenmiş ayrıntı parlamaz.
- **Titreme:** yansımadaki keskin ufuk çizgisi ince işlemede siyah-beyaz atlar. `uUfuk` (ufku ekrandaki inceliğe göre yumuşatır) ve `uYumusak` 1.3 (uzakta normal dokusunun ortalaması) bunu çözdü. `titremeOlc` ikinci sayısı eskisinin %5'inden fazla üstüne çıkmasın. Pürüzlülüğü artırarak yumuşatma işe yaramadı.
- Normal dokusu kayıpsız webp kalır, renk ve orm %94.
- Beyaz/boyalı alanlarda metal değeri düşük (~.12) olmalı; yüksekse kararır.
- Açık (kapalı olmayan) yüzeyde `kapali=False` ver, yoksa yüzey ters döner; dokuda zeytin rengi bölge bunun işaretidir.
- Simetrik heykelde yalnız yarısını azalt, `pisir(..., ayna=True)` ile aynala. Simetrik azaltma üçgen katlar, çatlak gibi iz bırakır.
- Top ağzı gibi yuvarlak siluetlerde en az 16 kenar.
- Bütün yüksek detaylar işlemeden önce tek gövdede birleşir (kitaplık yapıyor), yoksa işleme dakikalar sürer.

## Oyuna eklerken
- Özel ışık yaması olan malzemeye `userData.ozelYama = true` koy: hasar görünümü malzemeyi kopyalar, işaret yoksa parlaklık ilk darbede söner.
- Dokular `kalipDoku` ile iner; market kartı `kalyonDokuHazir` ile bekler.
- Sağlam, hasarlı, parçalanma, batma ve 50 gemi (`?stres=50`) hallerini dene.
- **Çapraz parıltı:** `gemiKalip.js` içindeki `uCapraz` (3) gemi çapraza dönünce gümüşü çaktırır; `uSakin` (8) ince ayrıntıda titremeyi kısar. Ek ışık veya doku yoktur.
- **Tırtıksız ip:** ip malzemesine `inceIpEkle(mat)` uygula ve ip geometrisinde uv.x'e yarıçapı yaz (`kraliyetKalyonuArma.js` → `cubuk`).
