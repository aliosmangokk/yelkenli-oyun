# 70 · Filo Sistemi
**Bağlı paketler:** 20 (`filoHasarC` salvo çarpanı), 60 (isim plakası), 71 (sunucu mesajları)

## Kod haritası
| Yer | Ne |
|---|---|
| `shared/filo.js` → `FILO_BEDEL 30000`, `FILO_MAX_UYE 10`, `FILO_AD_EN_AZ 3`, `FILO_AD_EN_COK 20`, `FILO_UYE_HASAR 0.01`, `FILO_RENKLERI`, `kisaltmaTemizle`, `filoAdTemizle`, `filoRenkDogrula`, `filoHasarCarpani`, `filoBilgiHatasi` | Kurallar |
| `server/src/filo.ts` | Tüm haritaların ortak filo kaydı (`server/filolar.json`), aktif üye sayımı (`aktifUyeSay`) |
| `server/src/rooms/DenizOdasi.ts` → `filoUygula`, `filoYayinla`, mesajlar `filo_kur`, `filo_davet`, `filo_cevap`, `filo_ayril`, `filo_cikar`, `filo_renk`, `filo_liste_iste`, `filo_basvur`, `filo_basvuru_cevap` | Sunucu akışı; `schema.filoKisaltma`, `schema.filoRenk` |
| `client/src/filoPanel.js` | Panel: tüm filolar, başvuru, kurma formu, kadro, davet, renk |
| `client/src/filoArma.js` | Kılıçlı Kalkan SVG arması |
| `client/src/ag.js` → `filo*Yolla` | İstemci mesajları |
| Önizleme | `client/filo-onizleme.html` (`filoOnizleme.js`) |
| Araştırma | `docs/FILO_SISTEMI_ARASTIRMA.md` |

## Kurallar (V1 §6'dan taşındı) — Filo Sistemi, Kalkanı & İsim Plakası (2026-12-08)
- Üst menüdeki `Filo` düğmesinden **`30.000 Altın`** ile kurulur; ad + en fazla 3 harf kısaltma girilir (en fazla `10` üye; o gün aktif olan her üye için `+%1` hasar). Kurallar `shared/filo.js`, sunucu kaydı `server/src/filo.ts` (`server/filolar.json` + üyelerin tarayıcısındaki `filoKopya`), panel `client/src/filoPanel.js`. Kısaltma gemide **Kılıçlı Kalkan** armasında görünür (`client/src/filoArma.js`, önizleme `client/filo-onizleme.html`).
  - Yerleşim: PvP kurukafası isim satırının **solunda** (`53×32px`), filo kalkanı **sağında** (`61×42px`); orta çizgileri ve dışa taşmaları (`43px`) aynıdır. İkisi de `position:absolute` ile asılır, yer kaplamaz; can barı, isim satırı ve güverteler her isim uzunluğunda aynı eksende kalır.
  - *Neden:* Satır içine konan rozetler kutuyu genişletip güverteleri can barının ortasından `46px`'e kadar kaydırıyordu; ölçüleri birebir eşit olunca da dolu kutu kalkandan ağır görünüyordu.

## Hasar etkisi
- `filoHasarCarpani(aktifUye) = 1 + 0.01 × min(10, aktifUye)` → `s.filoHasarC`, salvo `muhCarpan` içinde (bkz. 20). Yalnız sunucuda hesaplanır.

## Kalıcı kullanıcı kararları (hafızadan)
- En fazla 10 kişi, ad + 3 harf kısaltma, günlük aktif üye başına +%1 hasar; **Kılıçlı Kalkan** arması seçildi; **Filo Kasası reddedildi**.
- Aile bayrak önizlemesi (E/F/G/H seçenekleri) beklemede — kullanıcı "dursunlar" dedi.
- **Tek oyunculuda filo kurulabilir (2026-12-14):** çevrimiçi şartı kaldırıldı. `filoPanel.js` → `cevrimdisiKur` filoyu yerelde kurar (30.000 Altın düşer), `profil.veri.filoKopya` + `filoBenNo` olarak saklar; üye no = sha256(`filoKimlik`) ilk 16 hex (sunucudaki `uyeNoUret` ile aynı). Çevrimiçi girişte sunucu `kopyadanYukle` ile bu kopyadan filoyu geri kurar. Tek oyunculuda renk değiştirme ve ayrılma da yereldir; davet ve başvuru yalnız çevrimiçi.
