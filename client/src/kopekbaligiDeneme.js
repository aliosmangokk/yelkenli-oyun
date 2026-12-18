// C gemisini gerçek oyunda dener (yalnız scripts/kopek-deneme.vite.mjs sunucusunda yüklenir).
// Statlar ELİT GEMİ'nin kendi statlarıdır; yalnız görünüm değişir. Kayıt bu sunucunun adresine özeldir, asıl oyuncu kaydına dokunmaz.
import { M, yelkenFloatUygula, ozelYelkenGorseliKaydet, gorselKumasRengi } from './render/gemi.js';
import { korAgizTak } from './render/korAgiz.js';
import { kopekSusTak } from './render/kopekSus.js';
import { kopekYelkenTak } from './render/kopekYelken.js';
import { KOPEKBALIGI_GEMILERI } from './kopekbaligiVeri.js';

const C = KOPEKBALIGI_GEMILERI.find(g => g.id === 'c'), YELKEN = 'kopek_kafatasi', URL_ = '/yelken-onizleme/kafatasi.webp';
const sancak = { paketId: YELKEN, gorselId: YELKEN, ad: 'Kafatası & Çene', temelRenk: '#1d1a1c', float: .04 };

export function denemeyiBaslat({ ana, oyuncu, profil, dusmanlar, GEMI_MODELLERI, gemiModeliUygula }) {
  const duz = document.createElement('canvas'); duz.width = duz.height = 16; duz.complete = true; duz.naturalWidth = 16;
  const g = duz.getContext('2d'); g.fillStyle = '#26120f'; g.fillRect(0, 0, 16, 16);
  ozelYelkenGorseliKaydet(YELKEN, duz, ''); gorselKumasRengi(YELKEN);
  const img = new Image(); ozelYelkenGorseliKaydet(YELKEN, img, URL_); // resim gelene dek hazır sayılmaz; düz kumaş armanın yerine önbelleğe girmesin

  const model = GEMI_MODELLERI.find(m => m.id === 'elit_gemi');
  Object.assign(model, { ad: 'Köpekbalığı (deneme)', koleksiyon: true, boya: null, varsayilanYelken: sancak, armaDna: { ...C.yelken, glbGovde: C.glbGovde, arma: C.arma } });
  if (!profil.veri.kopekDeneme) { document.getElementById('adm-fulle')?.click(); profil.veri.kopekDeneme = 1; }
  profil.veri.gemiModeli = model.id;
  if (profil.veri.gemiYelkenleri) delete profil.veri.gemiYelkenleri[model.id];
  gemiModeliUygula(model, true);
  profil.kaydet();

  const uZafer = { value: -99 };
  let sar = null, arma = null, kor = null, sus = null, yelken = null, resim = false;
  const gercek = new Map(), asil = m => m?.userData?.hasar?.kaynak || m;
  const yelkenBoya = () => { yelkenFloatUygula(sancak); yelken?.esle(); };
  const isaretle = kok => kok.traverse(o => { for (const m of [o.material].flat()) if (m?.customProgramCacheKey && /^(kor-agiz|kopek-)/.test(m.customProgramCacheKey())) m.userData.kopek = true; });
  img.onload = () => { resim = true; ozelYelkenGorseliKaydet(YELKEN, img, URL_); yelkenBoya(); }; img.src = URL_;

  const tak = yeniSar => {
    const bizim = ana.glbUrl?.startsWith(C.glbGovde.url);
    if (!bizim) { sar = yeniSar; arma = ana.arma; kor = sus = yelken = null; return; }
    if (arma !== ana.arma) { yelken = kopekYelkenTak(ana, M.yelken, M.yelkenDuz, uZafer); yelkenBoya(); yelken.ac(true); }
    if (sar !== yeniSar || arma !== ana.arma) {
      // Yalnız yelken takımı yenilendiyse de süsler yeniden kurulur (direk fenerleri yeni takımdadır)
      if (sar === yeniSar) { for (const o of ana.govde.children.filter(c => c.userData.kopekEk)) ana.govde.remove(o); for (const [o, m] of gercek) o.material = m[0]; }
      gercek.clear();
      const ilk = new Map(); yeniSar.traverse(o => o.isMesh && ilk.set(o, o.material));
      const eski = new Set(ana.govde.children);
      kor = korAgizTak(ana, C.kor, uZafer); kor.ac(true); sus = kopekSusTak(ana, C.sus, uZafer); sus.sec('tam', true); kor.palet('buz'); sus.palet('buz');
      for (const c of ana.govde.children) if (!eski.has(c)) c.userData.kopekEk = true;
      for (const [o, m] of ilk) gercek.set(o, [m, o.material]);
    }
    sar = yeniSar; arma = ana.arma; isaretle(ana.grup);
  };
  requestAnimationFrame(function don(t) {
    requestAnimationFrame(don);
    const yeniSar = ana.govde.children.find(c => c.userData?.glbModel);
    if (yeniSar && (yeniSar !== sar || ana.arma !== arma)) tak(yeniSar);
    if (!kor) return;
    for (const [o, [, m]] of gercek) if (asil([o.material].flat()[0]) !== [m].flat()[0]) o.material = m; // boya yenilenince ışıklı gövde geri gelir
    const T = t / 1000; kor.guncelle(T, 3.4); sus.guncelle(T, 3.4); yelken?.guncelle(T, 3.4);
  });
  // Oyun, düşman NPC'yi sen batırınca bu görev sayaçlarını ilerletir; ışık tam o anda başlar
  const asilIlerlet = profil.gorevIlerlet;
  profil.gorevIlerlet = function (id, ...ek) { if (id === 'map1_batir' || id === 'kuzey_batir') sus?.zafer(performance.now() / 1000); return asilIlerlet.call(this, id, ...ek); };
  window.__kopek = { ana, oyuncu, dusmanlar, get sus() { return sus; }, get hazir() { return !!kor && resim; } };
}
