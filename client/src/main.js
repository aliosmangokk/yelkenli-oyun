import './render/renkYonetimi.js';
import * as THREE from 'three';
import {
  AYAR, LIMAN, ADALAR, HARITA_YARI, limanda, limanYakinMi, limanOndenMi, dalga, yeniGemi, canHizCarpani, seviyeGerek, rutbeAdi, OYUN_MAX_SEVIYE,
  oyuncuSur, kalkanAdim, kalkanAc, tamirAc, tamirKapat, limanTamirAdim, limanKilitSn, hizAc, ficiBirak,
  salvo, bordaAtis, kademeSalvoAtis, yankiSalvoUret, gemiMaxTopMenzili, optimumMenzildeMi, bordaYonu, gulleAdim, isabet, firtinaYukle, vurusKutusuTest, dusmanYerlestir, dusmanAdim, yardimaGelenler, gemiAyirAdim,
  oyuncuOlumAdim, yayYuksekligi, hasarVer, hasarSapma, simHaritaSec, aktifHaritaAl, karada, gorusAcik, govdeItmeYonu
} from '../../shared/sim.js';
import { BAHARAT_ADALAR } from '../../shared/baharatYerlesim.js';
import { ENDULUS_ADALAR } from '../../shared/endulusYerlesim.js';
import { AVUSTRALYA_ADALAR } from '../../shared/avustralyaYerlesim.js';
import { MISIR_ADALAR } from '../../shared/misirYerlesim.js';
import { JAPONYA_ADALAR } from '../../shared/japonyaYerlesim.js';
import { AFRIKA_ADALAR } from '../../shared/afrikaYerlesim.js';
import { SIBIRYA_ADALAR } from '../../shared/sibiryaYerlesim.js';
import { KANADA_ADALAR } from '../../shared/kanadaYerlesim.js';
import { MUSON_ADALAR } from '../../shared/musonYerlesim.js';
import { KARAYIP_ADALAR } from '../../shared/karayipYerlesim.js';
import { CIN_ADALAR } from '../../shared/cinYerlesim.js';
import { KUZEY_ADALAR } from '../../shared/kuzeyYerlesim.js';
import { AMAZON_ADALAR } from '../../shared/amazonYerlesim.js';
import { MAX_TOP_MENZIL, SARAPNEL_YARICAP, TUM_V2_KADEMELER, KOR_YANMA_SN, gecerliGulle } from '../../shared/atisMekanik.js';
import { korGulleKur } from './render/korGulle.js';
import { firtinaGulleKur } from './render/firtinaGulle.js';
import { havaiGulleKur } from './render/havaiGulle.js';
import { elektrikKalibi } from './render/elektrikKalibi.js';
import { HARITALAR, haritaBul, gecerliHaritaId } from '../../shared/haritalar.js';
import { HARITA_DUZENI, haritaKomsulari, kenarCikisNoktasi, kenarGiris, kenarYakin, ICERI_YOL } from '../../shared/haritaDuzeni.js';
import { KUZEY_FILO_AILE, DONMUS_FILO_REF, tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';
import { RUH_BOSS_REF, RUH_BOSS_TETIK_SAYI, ruhKristaliHesapla } from '../../shared/npc/ruhFilo.js';
import { haritaNpcTanimlari, NPC_KAPALI_HARITALAR } from '../../shared/npcHarita.js';
import {
  MAX_TOPLAM_NPC, KORSAN_AILELERI, AILE_IHANET_BEDELI_ALTIN,
  aileBul, aileKademeBul, aileDusmanlikBilgi, korsanNamiUnvan, bolgeBilgisiBul, npcRutbeBilgi,
  aileItibarTemizle, aileItibarGuncelle, aileNpcAtesAcabilirMi, dostKaleSiginakMi, aileCephaneciBonusu
} from '../../shared/aileler.js';
import { sahneKur, KAMERA_SAG, KAMERA_YUKARI, KAMERA_YON, SIS } from './render/sahne.js';
import { gemiTepesi } from './render/gemiTepe.js';
import { grafikProfilAl, grafikAyarAl, grafikProfilDinle, COZUNURLUKLER, cozunurlukAl, cozunurlukAyarla } from './render/grafikProfil.js';
import { kritikV41Kur } from './render/kritikV41.js';
import { batisSuKur } from './render/batisSu.js';
import { hasarYoneticiKur } from './render/hasarYonetici.js';
import { hasarKur } from './render/hasarGorunum.js';
import { denizKur } from './render/deniz.js';
import { camDeniziKur, bekleyenAdaSayisi, SANTORINI_HAVA, SANTORINI_TONLAR, BAHARAT_HAVA, KARAYIP_HAVA, ENDULUS_HAVA, AVUSTRALYA_HAVA, MISIR_HAVA, JAPONYA_HAVA, AFRIKA_HAVA, SIBIRYA_HAVA, KANADA_HAVA, MUSON_HAVA, CIN_HAVA, KUZEY_HAVA, AMAZON_HAVA } from './render/camDenizi.js';
import { zumrutSabitDenizKur, ZUMRUT_SABIT_ARKAPLAN } from './render/zumrutSabitDeniz.js';
import { santoriniAtmosferKur } from './santoriniAtmosfer.js';
import { biyoDenizKur } from './render/biyoDeniz.js';
import { biyoAtmosferKur } from './render/biyoAtmosfer.js';
import { biyoAdaRuhuKur } from './render/biyoAdaRuhu.js';
import { SAF_RUH_STILLERI, ruhGemiKonturKur, npcSuKesmeVeStilBagla, ruhSavasVeCikisKur } from './render/ruhGemiVeEfekt.js';
import { gemiYap, gemiArmasiDegistir, gemiKaynakTemizle, dusmanGemisi, gemiPoz, yelkenGuncelle, KAPLAMALAR, kaplamaUygula, yelkenFloatUygula, govdeBoyaUygula, glbBoyaUygula, yelkenGorselleriHazir, YELKEN_GORSEL_URL, glbGovdeHazirDinle, NPC_TEPME } from './render/gemi.js';
import { namluUcu, namluSayisi, namluUcuIndeks } from './render/namlular.js';
import { portreKur } from './render/gemiPortre.js';
import { hudIkonlariniUygula } from './render/hudIkon.js';
import { aileYelkeniTak, feneriKizart } from './render/npcAileGemi.js';
import { krakenYap, krakenPoz, bossGemisi, aileNpcGemisi, aileNpcRutbeGuncelle, aileYelkenleriniTazele, uzakKaptanGemisi, uzakKaptanYelkenGuncelle, uzakKaptanBoyaGuncelle, uzakYelkenOnbellegiTemizle, govdeBoyaCoz, sandikYap, ficiYap, ficiKaynakTemizle, zipkinEfektKur } from './render/yaratiklar.js';
import { dunyaKur, ADA_KIYI } from './render/dunya.js';
import { kenarBulutKur } from './render/kenarBulut.js';
import { canliSurusuKur } from './render/canliSurusu.js';
import { avKur } from './av.js';
import { gecisPerdesiKur } from './gecisPerdesi.js';
import { yacumamaAni } from './yacumamaAni.js';
import { amazonAtmosferKur } from './render/amazonAtmosfer.js';
import { endulusAtmosferKur } from './render/endulusAtmosfer.js'; // martı, çiçek yaprağı, fırın dumanı
import { misirAtmosferKur } from './render/misirAtmosfer.js'; // kum tülü, altın toz, papirüs tüyü, güvercin, balıkçıl, doğan
import { japonyaAtmosferKur } from './render/japonyaAtmosfer.js'; // kiraz yaprağı, yaprak suyu, yanardağ dumanı, kaplıca buharı, turna çifti
import { afrikaAtmosferKur } from './render/afrikaAtmosfer.js'; // bakır akşam tozu, alev çiçeği, kapok tüyü, ocak dumanı, pelikan ve arıkuşu sürüsü
import { sibiryaAtmosferKur } from './render/sibiryaAtmosfer.js'; // buz tozu, sıcak pencere ışıkları, yanardağ dumanı, gayzer, deniz dumanı, karaçam iğnesi, kartal
import { kanadaAtmosferKur } from './render/kanadaAtmosfer.js'; // akçaağaç yaprağı, ilk kar, çağlayan serpintisi, sabah pusu, soba dumanı, yaban kazları ve martılar
import { musonAtmosferKur } from './render/musonAtmosfer.js'; // kısa ılık sağanak, yağmur sonrası buğu, çiçek yaprakları, şelale serpintisi ve kırlangıç sürüsü
import { bossKorKur, bossKorIsit } from './render/bossKor.js';
import { tutulmaKur } from './render/tutulma.js';
import { tutulmaMuzikKur } from './tutulmaMuzik.js';
import { buzEtkiKur } from './buzEtki.js';
import { efektlerKur, canCubugu, canCubuguKameraAyarla, kalkanBalonu } from './render/efektler.js';
import { gulleHavuzKur } from './render/gulleHavuz.js';
import { ozelTopEfektKur, OZEL_TIP, NAMLU_RENKLERI } from './render/ozelTopEfekt.js';
import { isaretlerKur, gemiHalkasi, gemiHalkasiSil, gemiHalkaRutbeAyarla, gemiHalkaDarbeOynat } from './render/isaretler.js';
import { girdiKur } from './girdi.js';
import { sesKur } from './ses.js';
import karGulleImg from './assets/hud/kar.webp';
import korGulleImg from './assets/hud/kor.webp';
import firtinaGulleImg from './assets/hud/firtina.webp';
import havaiGulleImg from './assets/hud/havai.webp';
import { barutImg, barutSeffafImg, envanterKur, ganimetEsyaUret, GUVERTE_SAYISI, guverteBonusHesapla, GEMI_MODELLERI, OZEL_YELKEN_PAKETLERI, FLOAT_KADEMELER, canliOzellestirmeUygula, elitSinifGemiMi, govdeBoyanabilirMi, v2SpaceAktifMi, TOP_SEVIYELER } from './envanter.js';
import { miniharitaKur } from './miniharita.js';
import { profilKur, tersaneKur } from './tersane.js';
import { agKur, ISTEMCI_SURUM } from './ag.js';
import { skillerKur } from './skiller.js';
import { dunyaHaritasiKur } from './dunyaHaritasi.js';
import { RUH_ACIK } from '../../shared/ilerleme.js';
import { gorevVericiKur } from './gorevVerici.js';
import { gorus, plakaSis, GORUS_MUSON, GORUS_TIPI } from './gorus.js';
import { HARITA_GOREVLERI, GECIT_YARICAP, SAGLAM_CAN_ORANI } from '../../shared/haritaGorevleri.js';
import { gorevSirasiKur } from './gorevSirasi.js';
import { kralKatiliLoncaKur } from './kralKatiliLonca.js';
import { filoGirisBilgisi, filoPanelKur } from './filoPanel.js';
import { filoAdaIstemciKur } from './filoAda.js';
import { binaKatmanlari } from './filoBina.js';
import { aylikNpcEkle, cirakSeviyeKontrol, emekIsle, loncaPrimEkle } from '../../shared/filoEmek.js';
import { DENIZ_ADI } from '../../shared/ticaret.js';
import { FILO_ADALAR, filoAdasiVar } from '../../shared/filoAdaYer.js';
import { FILO_ADA_AD, SAVUNMA_DONUS_SN, adaAcikMi, adaAskeriDostMu, adaDostMu, filoAdaAdi, filoLimanindaMi, insaBittiMetni, kesintiHesapla, kesintiOrani, kesintiPayOrani, vergiKazancEkle, savunmaGemisiTanimi, tersaneBilgi } from '../../shared/filoAda.js';
import { sohbetKur } from './sohbet.js';
import { yeminSecimModalKur, kaptanProfilKur } from './kaptanProfil.js';
import { RUTBE_GOSTERI_BEKLEME_MS } from '../../shared/rutbe.js';
import { kanDavasiAcikHedefMi, kanDavasiAcikUyeNolar } from '../../shared/kanDavasi.js';
import { statTopla, kartVeKaptanStat } from '../../shared/kaptanKartlari.js';
import { kaptanKartModallariKur, aktifKartPaketiAl, kartSistemiVarsayilan } from './kaptanKart/oyunBagla.js';
import { kkSesBagla } from './kaptanKart/ses.js';
import { egitimKur } from './egitim.js';
import { yeniEsyaRehberiKur } from './sevronOk.js';
import { ozellikStatHesapla } from '../../shared/ozellikler.js';
import { skillIkonHTML, MUHUR_ROZET } from './render/skillIkon.js';
import { skillStatHesapla } from '../../shared/skiller.js';
import { limanPanelKur } from './limanPanel.js';
import { ticaretSistemiKur } from './ticaretSistemi.js';
import { REFAKAT_TIPLERI, refakatGemiKur, refakatAdim } from '../../shared/refakat.js';
import { adaNoktasi, KULE_ALARM_SN, KULE_MAX_SEVIYE, kuleAlarmaGirer, kuleEsitle, kuleSeviyesi, kuleSirasi, kuleYeri } from '../../shared/kule.js';
import { kuleGorselKur } from './render/kule.js';
import { altinIkonHTML, inciIkonHTML, ruhKristalIkonHTML } from './paraIkon.js';
import { savasGucuHesapla, batisSikkeKaybi } from '../../shared/faz2Ekonomi.js';
import { hazirlikDinle, hazirlikHazirMi, hazirlikEfektBitti } from './hazirlik.js';
import {
  HARITA_AKINTILAR, FILO_ADALARI, FILO_KUSATMA_MAX_TARAF, FILO_KUSATMA_SURE_SN,
  MUHURLU_SISE_SANS, MAP1_BOSS_TETIK_SAYI, MAP1_BOSS_REF,
  muhurluSiseUret, siseHazineKontrol, filoAdalariTemizle
} from '../../shared/haritaCanlilik.js';
import './v2Arayuz.css';
import { denizYolu } from './ticariHarita.js';
import { batisEkraniKur } from './batisEkrani.js';
import { bogulmusOyunKur } from './bogulmusOyun.js';
import { yalnizlikAdim } from '../../shared/bogulmus.js';

// ---- kurulum ----
const hud = document.getElementById('hud');
const hudKutu = document.getElementById('hud-kutu');
const batisEkrani = batisEkraniKur({
  sure: AYAR.oyuncuDirilme,
  yenidenDogus() {
    if (ag?.bagli) ag.dirilYolla();
    else oyuncu.dirilIstek = true;
  },
});
const mhAileBant = document.getElementById('mh-aile-bant');
const mhBaslikEl = document.getElementById('mh-baslik');
const uiSeviye = document.getElementById('ui-seviye'), uiRutbe = document.getElementById('ui-rutbe'), uiXpDolgu = document.getElementById('xp-dolgu'), altXpDolgu = document.getElementById('alt-xp-dolgu');
const uiAltin = document.getElementById('ui-altin'), uiInci = document.getElementById('ui-inci'), uiRuhKristal = document.getElementById('ui-ruh-kristal');
const oyKaptanAd = document.getElementById('oy-kaptan-ad');
const uiBolgeNam = document.getElementById('ui-bolge-nam');
const limanBtn = document.getElementById('liman-btn');
const agDurumEl = document.getElementById('ag-durum');

const urlParams = new URLSearchParams(location.search);
const _hParam = urlParams.get('harita');
const testHaritaParam = (_hParam === 'map1' || _hParam === 'map2' || _hParam === 'map3' || _hParam === 'ruh' || _hParam === 'cam' || _hParam === 'baharat' || _hParam === 'karayip' || _hParam === 'endulus' || _hParam === 'avustralya' || _hParam === 'misir' || _hParam === 'japonya' || _hParam === 'afrika' || _hParam === 'sibirya' || _hParam === 'kanada' || _hParam === 'muson' || _hParam === 'cin') ? _hParam : null;
const testKuzeyAcik = urlParams.get('kuzeyAcik') === '1' || testHaritaParam === 'map2' || urlParams.has('olay');
const testOlayParam = urlParams.get('olay') || '';
let aktifHaritaId = testHaritaParam || 'map3';
simHaritaSec(aktifHaritaId);
let tipiAktif = testOlayParam === 'tipi';
let auroraAktif = testOlayParam === 'geceyarisi';
let buzTaciSahipAd = '';
let gecitBeklemeT = 0;
let kenarGirisBilgi = null; // komşu haritaya kenardan geçerken yön ve hiza; sunucu aynı noktayı hesaplar
let gecittenGir = false; // sıradaki bağlantıda sunucu gemiyi limana değil geçidin önüne koyar
let spaceSaldiriAktif = false, otoYaklasimAktif = false;

const ses = sesKur();
kkSesBagla(ses);
const sesG = (x, z) => Math.max(0, Math.min(1, 1.15 - Math.hypot(x - oyuncu.x, z - oyuncu.z) / 160));
// Top ve direkt barut sesleri azami top menziline kadar tam duyulur, ötesinde yumuşakça sönümlenir
const sesGTopBarut = (x, z) => {
  const mes = Math.hypot(x - oyuncu.x, z - oyuncu.z);
  if (mes <= MAX_TOP_MENZIL) return 1;
  return Math.max(0, Math.min(1, 1 - (mes - MAX_TOP_MENZIL) / 140));
};
const { R, S, C, cv, kameraTakip, ciz, sarsit, namluIsigiYak, tutulmaAtmosfer, ruhAtmosferAyarla, havaIsigiAyarla, gunes, hemi } = sahneKur(document.getElementById('wrap'), { genislik: () => innerWidth, yukseklik: () => innerHeight });
R.localClippingEnabled = true;
canCubuguKameraAyarla(C, document.getElementById('isim-katman'));
const buzEtki = buzEtkiKur(document.getElementById('oyuncu-can-hud'));
const varsayilanDeniz = denizKur(S);
const santoriniDeniz = zumrutSabitDenizKur(S);
const ruhDeniz = biyoDenizKur(S);
ruhDeniz.stilUygula('civit_abis');
ruhDeniz.gorunurAyarla(false);
const camDeniz = camDeniziKur(S);
let baharatDeniz = null; // Baharat Denizi: aynı deniz tekniği, kendi adaları ve Altın Saat havası; ilk girişte kurulur
let karayipDeniz = null; // Fırtına Kıyısı: aynı teknik, kendi adaları ve fırtına sonrası havası
let endulusDeniz = null, endulusAtmosfer = null; // Endülüs Kıyıları: aynı teknik, ikindi güneşinde derin Akdeniz mavisi
let avustralyaDeniz = null; // Avustralya · Kızıl Mercan Denizi: keskin güney güneşi, berrak safir ve mercan turkuazı
let misirDeniz = null, misirAtmosfer = null; // Mısır · Altın Delta: derin lapis deniz, kum tülü ve altın toz
let japonyaDeniz = null, japonyaAtmosfer = null; // Japonya · Kiraz Denizi: sakin koyu çivit-petrol deniz, kiraz yaprağı, duman ve turnalar
let afrikaDeniz = null, afrikaAtmosfer = null; // Batı Afrika · Baobab Kıyısı: koyu yeşilimsi petrol deniz, bakır akşam tozu, alev çiçeği, kapok tüyü, pelikan ve arıkuşları
let sibiryaDeniz = null, sibiryaAtmosfer = null; // Sibirya · Buz Kapısı Denizi: koyu soğuk arktik deniz, buz tozu, sıcak pencere ışıkları, yanardağ dumanı ve gayzerler
let kanadaDeniz = null, kanadaAtmosfer = null; // Kanada · Akçaağaç Kıyısı: koyu kuzey denizi, akçaağaç yaprakları, çağlayan serpintisi, sabah pusu ve yaban kazları
let musonDeniz = null, musonAtmosfer = null; // Muson Adaları: yağmur sonrası derin yeşil-turkuaz deniz, kısa ılık sağanak, çiçek yaprağı, buğu, şelale serpintisi ve kırlangıçlar
let kuzeyDeniz = null; // Donmuş Kuzey Fiyordu: aynı teknik, buzul petrolü kış denizi
let amazonDeniz = null; // Unutulmuşların Adası (map1): aynı teknik, yağmur altındaki koyu orman denizi
let cinDeniz = null; // Penglai Adaları: aynı teknik, yeşim deniz ve adaların arasında gezen sis
// Santorini'nin denizi: öteki haritalarla aynı teknik, kendi resim adaları; ilk girişte kurulur.
// Admin düğmesi / K tonları ve en sonda eski turkuaz denizi (santoriniDeniz) gezdirir
let camSantorini = null, santoriniTon = Math.max(0, ['a', 'b', 'c'].indexOf(new URLSearchParams(location.search).get('deniz') || 'b'));
const adaMaskeleri = new Map(); // sonradan kurulan deniz adaları tanısın
const ruhCfgInit = haritaBul('ruh');
const ruhAdalarYerlesim = (ruhCfgInit?.adalar || []).map(([x, z], idx) => {
  const g = ruhCfgInit.adaGorsel[idx % ruhCfgInit.adaGorsel.length];
  const id = idx === 0 ? 'ana_agac' : idx === 1 ? 'tekil_agac' : idx === 2 ? 'kafatasi_dogal' : 'kristal_koru';
  return { id, x, z, en: g.genislik, boy: g.genislik * (g.boy / g.en), genislik: g.genislik, ayna: !!g.ayna };
});
const ruhAtmosfer = biyoAtmosferKur(S, { kutsalAgacMerkez: { x: 0, z: -260 } });
const ruhAdaRuhu = biyoAdaRuhuKur(S, ruhAdalarYerlesim);
const ruhOyuncuKontur = ruhGemiKonturKur(S, SAF_RUH_STILLERI.a1_obsidyen_ametist, { oyuncuModu: true });
ruhAtmosfer.gorunurAyarla(false);
ruhAdaRuhu.gorunurAyarla(false);
let _sonDenizModu = '';
const ESKI_KIYI = { kenar: ADA_KIYI.uKenar.value.toArray(), etek: ADA_KIYI.uEtek.value.toArray() };
function camSantoriniHazirla(ton) {
  if (!camSantorini) {
    const h = haritaBul('map3'); // adaları dunya.js çizer; deniz yalnız yerlerini derinlik için bilir
    const adalar = h.adalar.map(([x, z], i) => ({ x, z, genislik: h.adaGorsel[i].genislik, doku: h.adaGorsel[i].url }));
    camSantorini = camDeniziKur(S, { santorini: true, adalar, hava: SANTORINI_HAVA });
    for (const [i, a] of adaMaskeleri) camSantorini.adaMaskesi(i, ...a);
  }
  camSantorini.tonAyarla(ton);
}
function denizHaritaModuUygula(mod) {
  const m = mod === 'map3' ? 'map3' : mod === 'ruh' ? 'ruh' : mod === 'cam' ? 'cam' : mod === 'baharat' ? 'baharat' : mod === 'karayip' ? 'karayip' : mod === 'endulus' ? 'endulus' : mod === 'avustralya' ? 'avustralya' : mod === 'misir' ? 'misir' : mod === 'japonya' ? 'japonya' : mod === 'afrika' ? 'afrika' : mod === 'sibirya' ? 'sibirya' : mod === 'kanada' ? 'kanada' : mod === 'muson' ? 'muson' : mod === 'cin' ? 'cin' : mod === 'map2' ? 'map2' : mod === 'map1' ? 'map1' : 'varsayilan';
  if (_sonDenizModu === m) {
    if (m === 'map3') S.background = SANTORINI_TONLAR[santoriniTon] ? camSantorini.arkaplan : ZUMRUT_SABIT_ARKAPLAN;
    return;
  }
  _sonDenizModu = m;
  const m3 = m === 'map3';
  const ruhMu = m === 'ruh';
  const camMu = m === 'cam';
  const baharatMu = m === 'baharat';
  const karayipMi = m === 'karayip';
  const cinMi = m === 'cin';
  const endulusMu = m === 'endulus';
  const avustralyaMi = m === 'avustralya';
  const misirMi = m === 'misir';
  const japonyaMi = m === 'japonya';
  const afrikaMi = m === 'afrika';
  const sibiryaMi = m === 'sibirya';
  const kanadaMi = m === 'kanada';
  const musonMu = m === 'muson';
  const kuzeyMi = m === 'map2';
  const amazonMu = m === 'map1';
  varsayilanDeniz.gorunurAyarla(!m3 && !ruhMu && !camMu && !baharatMu && !karayipMi && !endulusMu && !avustralyaMi && !misirMi && !japonyaMi && !afrikaMi && !sibiryaMi && !kanadaMi && !musonMu && !cinMi && !kuzeyMi && !amazonMu);
  camDeniz.gorunurAyarla(camMu);
  if (baharatMu && !baharatDeniz) baharatDeniz = camDeniziKur(S, { adalar: BAHARAT_ADALAR, hava: BAHARAT_HAVA });
  baharatDeniz?.gorunurAyarla(baharatMu);
  if (karayipMi && !karayipDeniz) karayipDeniz = camDeniziKur(S, { adalar: KARAYIP_ADALAR, hava: KARAYIP_HAVA });
  karayipDeniz?.gorunurAyarla(karayipMi);
  if (cinMi && !cinDeniz) cinDeniz = camDeniziKur(S, { adalar: CIN_ADALAR, hava: CIN_HAVA });
  cinDeniz?.gorunurAyarla(cinMi);
  if (endulusMu && !endulusDeniz) endulusDeniz = camDeniziKur(S, { adalar: ENDULUS_ADALAR, hava: ENDULUS_HAVA }), endulusAtmosfer = endulusAtmosferKur(S);
  endulusDeniz?.gorunurAyarla(endulusMu); endulusAtmosfer?.gorunurAyarla(endulusMu);
  if (avustralyaMi && !avustralyaDeniz) avustralyaDeniz = camDeniziKur(S, { adalar: AVUSTRALYA_ADALAR, hava: AVUSTRALYA_HAVA });
  avustralyaDeniz?.gorunurAyarla(avustralyaMi);
  if (misirMi && !misirDeniz) misirDeniz = camDeniziKur(S, { adalar: MISIR_ADALAR, hava: MISIR_HAVA }), misirAtmosfer = misirAtmosferKur(S);
  misirDeniz?.gorunurAyarla(misirMi); misirAtmosfer?.gorunurAyarla(misirMi);
  if (japonyaMi && !japonyaDeniz) japonyaDeniz = camDeniziKur(S, { adalar: JAPONYA_ADALAR, hava: JAPONYA_HAVA }), japonyaAtmosfer = japonyaAtmosferKur(S);
  japonyaDeniz?.gorunurAyarla(japonyaMi); japonyaAtmosfer?.gorunurAyarla(japonyaMi);
  if (afrikaMi && !afrikaDeniz) afrikaDeniz = camDeniziKur(S, { adalar: AFRIKA_ADALAR, hava: AFRIKA_HAVA }), afrikaAtmosfer = afrikaAtmosferKur(S);
  afrikaDeniz?.gorunurAyarla(afrikaMi); afrikaAtmosfer?.gorunurAyarla(afrikaMi);
  if (sibiryaMi && !sibiryaDeniz) sibiryaDeniz = camDeniziKur(S, { adalar: SIBIRYA_ADALAR, hava: SIBIRYA_HAVA }), sibiryaAtmosfer = sibiryaAtmosferKur(S);
  sibiryaDeniz?.gorunurAyarla(sibiryaMi); sibiryaAtmosfer?.gorunurAyarla(sibiryaMi);
  if (kanadaMi && !kanadaDeniz) kanadaDeniz = camDeniziKur(S, { adalar: KANADA_ADALAR, hava: KANADA_HAVA }), kanadaAtmosfer = kanadaAtmosferKur(S);
  kanadaDeniz?.gorunurAyarla(kanadaMi); kanadaAtmosfer?.gorunurAyarla(kanadaMi);
  if (musonMu && !musonDeniz) musonDeniz = camDeniziKur(S, { adalar: MUSON_ADALAR, hava: MUSON_HAVA }), musonAtmosfer = musonAtmosferKur(S);
  musonDeniz?.gorunurAyarla(musonMu); musonAtmosfer?.gorunurAyarla(musonMu);
  if (kuzeyMi && !kuzeyDeniz) kuzeyDeniz = camDeniziKur(S, { adalar: KUZEY_ADALAR, hava: KUZEY_HAVA });
  kuzeyDeniz?.gorunurAyarla(kuzeyMi);
  if (amazonMu && !amazonDeniz) amazonDeniz = camDeniziKur(S, { adalar: AMAZON_ADALAR, hava: AMAZON_HAVA });
  amazonDeniz?.gorunurAyarla(amazonMu);
  const ton = SANTORINI_TONLAR[santoriniTon], cam2 = m3 && !!ton;
  if (cam2) camSantoriniHazirla(ton);
  if (m3) { const k = ton || ESKI_KIYI; ADA_KIYI.uKenar.value.fromArray(k.kenar); ADA_KIYI.uEtek.value.fromArray(k.etek); }
  santoriniDeniz.gorunurAyarla(m3 && !cam2);
  camSantorini?.gorunurAyarla(cam2);
  ruhDeniz.gorunurAyarla(ruhMu);
  ruhAtmosfer.gorunurAyarla(ruhMu);
  ruhAdaRuhu.gorunurAyarla(ruhMu);
  havaIsigiAyarla(baharatMu ? BAHARAT_HAVA : karayipMi ? KARAYIP_HAVA : endulusMu ? ENDULUS_HAVA : avustralyaMi ? AVUSTRALYA_HAVA : misirMi ? MISIR_HAVA : japonyaMi ? JAPONYA_HAVA : afrikaMi ? AFRIKA_HAVA : sibiryaMi ? SIBIRYA_HAVA : kanadaMi ? KANADA_HAVA : musonMu ? MUSON_HAVA : cinMi ? CIN_HAVA : kuzeyMi ? KUZEY_HAVA : amazonMu ? AMAZON_HAVA : null);
  ruhAtmosferAyarla(ruhMu);
  if (!ruhMu) S.background = camMu ? camDeniz.arkaplan : baharatMu ? baharatDeniz.arkaplan : karayipMi ? karayipDeniz.arkaplan : endulusMu ? endulusDeniz.arkaplan : avustralyaMi ? avustralyaDeniz.arkaplan : misirMi ? misirDeniz.arkaplan : japonyaMi ? japonyaDeniz.arkaplan : afrikaMi ? afrikaDeniz.arkaplan : sibiryaMi ? sibiryaDeniz.arkaplan : kanadaMi ? kanadaDeniz.arkaplan : musonMu ? musonDeniz.arkaplan : cinMi ? cinDeniz.arkaplan : kuzeyMi ? kuzeyDeniz.arkaplan : amazonMu ? amazonDeniz.arkaplan : m3 ? (cam2 ? camSantorini.arkaplan : ZUMRUT_SABIT_ARKAPLAN) : SIS;
}
denizHaritaModuUygula(aktifHaritaId);
function santoriniDeniziDegistir() {
  santoriniTon = (santoriniTon + 1) % (SANTORINI_TONLAR.length + 1);
  _sonDenizModu = ''; denizHaritaModuUygula(aktifHaritaId);
}
let _adaMaskeGizli = false;
const deniz = {
  bulutGolgeli: () => aktifHaritaId === 'map3' && !!SANTORINI_TONLAR[santoriniTon], // bu denizin kendi bulut gölgesi var: beyaz bulut lekeleri kapanır
  adaMaskesi(i, kiyi, x, z, en, boy, ayna) {
    adaMaskeleri.set(i, [kiyi, x, z, en, boy, ayna]);
    if (_adaMaskeGizli) return;
    varsayilanDeniz.adaMaskesi(i, kiyi, x, z, en, boy, ayna);
    santoriniDeniz.adaMaskesi(i, kiyi, x, z, en, boy, ayna);
    camSantorini?.adaMaskesi(i, kiyi, x, z, en, boy, ayna);
    ruhDeniz.adaMaskesi(i, kiyi, null, x, z, en, boy, ayna);
  },
  adaMaskesiSil(i) {
    varsayilanDeniz.adaMaskesiSil(i);
    santoriniDeniz.adaMaskesiSil(i);
    adaMaskeleri.delete(i);
    camSantorini?.adaMaskesiSil(i);
    ruhDeniz.adaMaskesiSil(i);
  },
  adalariGizle(gizle) {
    const g = !!gizle;
    if (_adaMaskeGizli === g) return;
    _adaMaskeGizli = g;
    for (const [i, a] of adaMaskeleri) {
      if (g) {
        varsayilanDeniz.adaMaskesiSil(i);
        santoriniDeniz.adaMaskesiSil(i);
        camSantorini?.adaMaskesiSil(i);
        ruhDeniz.adaMaskesiSil(i);
      } else {
        varsayilanDeniz.adaMaskesi(i, ...a);
        santoriniDeniz.adaMaskesi(i, ...a);
        camSantorini?.adaMaskesi(i, ...a);
        ruhDeniz.adaMaskesi(i, a[0], null, a[1], a[2], a[3], a[4], a[5]);
      }
    }
  },
  guncelle(t, kamera, x, z, sisBas, sisBit, ortam) {
    const m3 = !!(ortam && ortam.map3Mi);
    const ruhMu = !!(ortam && ortam.ruhMu);
    const camMu = !!(ortam && ortam.camMu);
    const baharatMu = !!(ortam && ortam.baharatMu);
    const karayipMi = !!(ortam && ortam.karayipMi);
    const cinMi = !!(ortam && ortam.cinMi);
    const endulusMu = !!(ortam && ortam.endulusMu);
    const avustralyaMi = !!(ortam && ortam.avustralyaMi);
    const misirMi = !!(ortam && ortam.misirMi);
    const japonyaMi = !!(ortam && ortam.japonyaMi);
    const afrikaMi = !!(ortam && ortam.afrikaMi);
    const sibiryaMi = !!(ortam && ortam.sibiryaMi);
    const kanadaMi = !!(ortam && ortam.kanadaMi);
    const musonMu = !!(ortam && ortam.musonMu);
    const kuzeyMi = !!(ortam && ortam.map2Mi);
    const amazonMu = !!(ortam && ortam.amazonMu);
    denizHaritaModuUygula(camMu ? 'cam' : baharatMu ? 'baharat' : karayipMi ? 'karayip' : endulusMu ? 'endulus' : avustralyaMi ? 'avustralya' : misirMi ? 'misir' : japonyaMi ? 'japonya' : afrikaMi ? 'afrika' : sibiryaMi ? 'sibirya' : kanadaMi ? 'kanada' : musonMu ? 'muson' : cinMi ? 'cin' : kuzeyMi ? 'map2' : amazonMu ? 'map1' : ruhMu ? 'ruh' : m3 ? 'map3' : 'varsayilan');
    if (camMu) camDeniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    else if (baharatMu) baharatDeniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    else if (karayipMi) karayipDeniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    else if (cinMi) cinDeniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    else if (endulusMu) { endulusDeniz.guncelle(t, kamera, x, z, sisBas, sisBit); endulusAtmosfer.guncelle(t, x, z, sisBas, sisBit); }
    else if (avustralyaMi) avustralyaDeniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    else if (misirMi) { misirDeniz.guncelle(t, kamera, x, z, sisBas, sisBit); misirAtmosfer.guncelle(t, x, z, sisBas, sisBit); }
    else if (japonyaMi) { japonyaDeniz.guncelle(t, kamera, x, z, sisBas, sisBit); japonyaAtmosfer.guncelle(t, x, z, sisBas, sisBit); }
    else if (afrikaMi) { afrikaDeniz.guncelle(t, kamera, x, z, sisBas, sisBit); afrikaAtmosfer.guncelle(t, x, z, sisBas, sisBit); }
    else if (sibiryaMi) { sibiryaDeniz.guncelle(t, kamera, x, z, sisBas, sisBit); sibiryaAtmosfer.guncelle(t, x, z, sisBas, sisBit); }
    else if (kanadaMi) { kanadaDeniz.guncelle(t, kamera, x, z, sisBas, sisBit); kanadaAtmosfer.guncelle(t, x, z, sisBas, sisBit); }
    else if (musonMu) { musonDeniz.guncelle(t, kamera, x, z, sisBas, sisBit); musonAtmosfer.guncelle(t, x, z, sisBas, sisBit); }
    else if (kuzeyMi) kuzeyDeniz.guncelle(t, kamera, x, z, sisBas, sisBit, !!ortam.tipiAktif, ortam.dt);
    else if (amazonMu) amazonDeniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    else if (ruhMu) ruhDeniz.guncelle(t, kamera, x, z);
    else if (m3) (SANTORINI_TONLAR[santoriniTon] ? camSantorini : santoriniDeniz).guncelle(t, kamera, x, z, sisBas, sisBit);
    else varsayilanDeniz.guncelle(t, kamera, x, z, sisBas, sisBit, ortam);
  }
};
const ana = gemiYap(); S.add(ana.grup);
const dunya = dunyaKur(S, deniz, aktifHaritaId, R);
const kenarBulut = kenarBulutKur(S, () => kenarSecenekleri());
const canliSurusu = canliSurusuKur(S, R, C, { deniz: id => denizTonu(id), hazirOlunca: () => { programlariBitir(true); av.hazirla(); } }); // haritanın deniz canlıları (shared/canliHarita.js); zıpkınla avlanırlar (av.js)
const amazonAtmosfer = amazonAtmosferKur(S, {
  sesAyarAl: () => ses.ayarlar || { acik: ses.acik, ana: 0.92, ortam: 1 },
  baglamAl: () => ses.baglamAl?.()
});
const santoriniAtmosfer = santoriniAtmosferKur(S, { karaVarMi: (x, z) => karada(x, z, 2.5) });
// Güneş Tutulması: Map 1 bossu denize inince gökyüzü kararır, şimşekte boss belirir, boss müziği çalar
const tutulma = tutulmaKur({
  atmosfer: tutulmaAtmosfer, firtina: amazonAtmosfer, sarsit, muzik: tutulmaMuzikKur(ses),
  ad: 'Amaterasu', altYazi: 'Güneş Tutulması Kalyonu · Sv.8 · Dünya Bossu · 12.000 Can'
});
let tutulmaBossOnceki = false;
const bossKor = bossKorKur(S, { parlak: 1.7 });
// Amaterasu'nun ateşi: yanından geçtiği NPC gemiler tutuşur ve tutulma bitene dek yanan gemi olarak kalır (yalnız görünüm; oyuncular hariç)
const AMA_YAYILMA_R = 60, AMA_YANAN_MAX = 8, AMA_YANAN_ZAYIF = 3; // zayıf cihazda (sürekli <40 FPS) yeni tutuşan en fazla 3
let amaKareOrt = 1 / 60;
const amaYananlar = new Map(); // dusman → bossKor örneği
const fx = efektlerKur(S);
fx.biyoModuAyarla(aktifHaritaId === 'ruh');
// V4.1 Kritik Şov katmanları: yalnız V4.1 profilinde kritik son vuruşta çalışır (ateş ışığı da yalnız o profilde sahnede)
const v41 = kritikV41Kur({ S, C, fx, ses });
v41.isikHazirla(!!grafikAyarAl().kritikV41);
grafikProfilDinle((_p, cfg) => v41.isikHazirla(!!cfg.kritikV41));
// Normal batış: düz halkalar yerine su sıçraması (kritik batıştaki) + kırık köpük dalgası. Bütün batışlar buradan geçer.
const batisSu = batisSuKur(S), BATIS_SU_SEC = { deniz: true };
// Kayıtlı patlama suyu (render/kayitliSu.js): yüklenene kadar ya da yüklenemezse batisSu ve parçacıklı su oynar
let patlamaSu = null, patlamaSuT = 0;
const SU_DENIZ = { cam: { koyu: [6, 50, 62], acik: [10, 61, 74] }, ruh: { koyu: [9, 11, 34], acik: [21, 23, 62] }, baharat: BAHARAT_HAVA.deniz, karayip: KARAYIP_HAVA.deniz, endulus: ENDULUS_HAVA.deniz, avustralya: AVUSTRALYA_HAVA.deniz, misir: MISIR_HAVA.deniz, japonya: JAPONYA_HAVA.deniz, afrika: AFRIKA_HAVA.deniz, sibirya: SIBIRYA_HAVA.deniz, kanada: KANADA_HAVA.deniz, muson: MUSON_HAVA.deniz, cin: CIN_HAVA.deniz, map2: KUZEY_HAVA.deniz, map1: AMAZON_HAVA.deniz };
const denizTonu = id => SU_DENIZ[id] || SANTORINI_TONLAR[santoriniTon] || SANTORINI_TONLAR[1];
function patlamaSuAc(mesh, parcali = false) {
  const p = mesh.position; if (Math.hypot(p.x - oyuncu.x, p.z - oyuncu.z) > (gorus.tam || 340) + 80) return; // sisin ardında çizilmez
  const d = SU_DENIZ[aktifHaritaId] || SANTORINI_TONLAR[santoriniTon] || SANTORINI_TONLAR[1];
  patlamaSu.renk(d.koyu, d.acik); patlamaSu.ac(p.x, p.z, mesh.rotation.y, Math.min(1.7, Math.max(.8, mesh.userData?.boyC || 1)), { ort: !parcali });
}
const KRITIK_SU = { ac: mesh => patlamaSuAc(mesh, true), parca: (x, z, guc) => patlamaSu.parca(x, z, guc) }; // parçalanan gemide enkaz köpüğün üstünde yüzer, her parça düştüğü yerde su kaldırır
import('./render/kayitliSu.js').then(m => m.kayitliSuKur(S)).then(async su => { await su.hazirla(R, C); patlamaSu = su; batisSu.sil?.(); programlariBitir(true); }).catch(e => console.warn('patlama suyu yüklenemedi:', e));
{ const _bat = fx.gemiPatlamasi; fx.gemiPatlamasi = (mesh, t, olcek = 1) => {
  const m = olcek || 1; _bat(mesh, t, m, true);
  if (patlamaSu) { patlamaSuAc(mesh); return; }
  v41.final(mesh, m, { g: 0, gC: 0, benimVurus: false, sec: BATIS_SU_SEC }); // ses yok: batma sesi zaten çalıyor
  batisSu.ac(mesh.position.x, mesh.position.z, m, .85);
}; }
// V4.2 / V4.3: gemi hasar görünümü (canlı profil değişiminde shader erken-çıkış anahtarı güncellenir)
const hasarG = hasarYoneticiKur({ stil: 'agirArti' });
hasarG.ac(!!grafikAyarAl().hasarGorunum);
grafikProfilDinle((_p, cfg) => {
  hasarG.ac(!!cfg.hasarGorunum);
  hasarG.profilYenile?.(cfg);
});
{ const _pat = fx.patlama; fx.patlama = (p, ...a) => { hasarG.isabet(p); return _pat(p, ...a); }; } // isabet → en yakın gemide yanık izi
// Dört efsanevi topun sinematik efektleri (docs/agent-v2/52)
const ofx = ozelTopEfektKur(S, { isik: namluIsigiYak, sarsit });
fx.harIzi = (s, dt, olcek, boyC) => ofx.harIzi(s.x, s.z, s.h, s.harOran, dt, olcek, boyC);
const ozelSalvolar = new Map(); // salvo no → { ozelTip, kiyametTetik, yankiAtis, harOran, vurdu, sek }
function ozelSalvoYaz(no, v) {
  if (ozelSalvolar.size > 160) ozelSalvolar.delete(ozelSalvolar.keys().next().value);
  ozelSalvolar.set(no, { ozelTip: v.ozelTip || '', kiyametTetik: !!v.kiyametTetik, yankiAtis: !!v.yankiAtis, harOran: v.harOran || 0, vurdu: false, sek: 0 });
}
// Efsanevi top isabeti: her gülleye küçük, salvonun ilk isabetine büyük patlama. false = olağan patlama çizilsin.
function ozelIsabet(o, p, hs, benim, kule) {
  if (!o) return false;
  const x = hs?.x ?? p.x, z = hs?.z ?? p.z, y = p.y, ilk = !o.vurdu;
  const harli = o.ozelTip === 'gazap' || (!o.ozelTip && o.harOran >= .30); // karışık topta Har, iz görünmeye başlayınca patlar
  if (!o.ozelTip && !harli) return false;
  o.vurdu = true;
  ofx.kim(benim, !!kule);
  if (o.yankiAtis) { if (ilk) ofx.yanki(x, y, z); hasarG.isabet(p); return true; }
  if (ilk) {
    if (o.kiyametTetik) ofx.kiyamet(x, y, z);
    else if (harli) ofx.har(x, y, z, o.harOran);
    else if (o.ozelTip !== 'sarapnel') ofx.salvoIsabet(0, x, y, z);
  }
  if (!o.ozelTip) return false;
  ofx.isabet(o.ozelTip === 'abis' ? 0 : OZEL_TIP[o.ozelTip], p.x, p.y, p.z, o.ozelTip === 'sarapnel' ? .62 : .72);
  hasarG.isabet(p);
  return true;
}
// Şarapnel: ilk çağrı havada patlatır, her çağrı bir gemiye parça yollar. h = { s, mesh, can, kule }; yoksa tek hedef (yanda gemi yok) ve true döner.
// h varsa uçuş döner: bar parça çarpana dek bekler; çarptığı an gemi parlar, yalpalar ve ucus.degdi (yazı) çalışır.
function ozelSarapnel(o, x, y, z, h, benim, kule) {
  ofx.kim(benim, !!kule);
  if (!o || !o.sek) ofx.sarapnel(x, y, z);
  let u = true;
  if (h) {
    const s = h.s, sv = sesG(s.x, s.z);
    u = ofx.sarapnelHedef(x, y, z, {
      x: s.x, y: 1.5, z: s.z, yon: s.h, boy: 24 * (s.gemiOlcek || 1), vx: Math.cos(s.h) * (s.v || 0), vz: -Math.sin(s.h) * (s.v || 0),
      varinca: () => {
        ses.isabet(sv * .6, benim); u.degdi?.();
        if (s.hp <= 0) return;
        if (h.mesh) fx.parla(h.mesh, .26, 0xffa040, 1);
        if (!h.kule) { // vurulduğu yandan öteye yatar
          s.recoilRoll ||= 0; s.recoilPitch ||= 0;
          s.recoilRollV = (s.recoilRollV || 0) + (Math.sign(u.ux * Math.sin(s.h) + u.uz * Math.cos(s.h)) || 1) * 1.5; s.recoilPitchV = (s.recoilPitchV || 0) + .35;
        }
      }
    }, o?.sek || 0);
    ses.sarapnelUcus(sv, u.kalkis, u.ucus, benim);
  }
  if (o) o.sek++;
  return u;
}
// Kor Güllesi: ateş yağmuru, yanan gemi ve deniz (yalnız çizim)
const korFx = korGulleKur(S, {
  isik: namluIsigiYak, sarsit,
  guvenli: s => !s.limanSavasta && limanda(s.x, s.z),
  gorunur: (x, z) => aoiEkranGorunur(x, z)
});
const korIlgi = B => (B.sahip === 'p' && !B.dusmanAtisi) || (!!ag?.id && (B.aticiId === ag.id || (B.hedefTip === 'oyuncu' && B.hedefId === ag.id)));
// Kor isabeti: h = { s, mesh } (NPC, kule, uzak oyuncu ya da ben). Gemi görünürde değilse false döner, olağan patlama çizilir
const korVur = (h, p, o) => {
  if (!h?.s || !h.mesh) return false;
  korFx.isabet(h.s, h.mesh, p, o); if (o?.patla !== false) hasarG.isabet(p, h.mesh);
  return true;
};
// Fırtına Çağıran: elektrikli gülleler, gemide biriken yük, dördüncü salvodaki şimşekler (yalnız çizim; motoru Kor Güllesi'yle ortaktır)
const firtinaFx = firtinaGulleKur(korFx.E, {
  guvenli: s => !s.limanSavasta && limanda(s.x, s.z),
  gorunur: (x, z) => aoiEkranGorunur(x, z),
  hasarIzle: (q, mesh) => hasarG.isabet(q, mesh),
  meshBul: (s, B) => {
    if (s === oyuncu) return ana.grup;
    if (B?.hedefId) {
      if (B.hedefTip === 'npc') { const dm = dusmanById.get(B.hedefId)?.mesh; if (dm) return dm; }
      else if (B.hedefTip === 'oyuncu') { const um = B.hedefId === ag?.id ? ana.grup : uzakOyuncular.get(B.hedefId)?.mesh; if (um) return um; }
    }
    for (const d of dusmanlar) if (d.s === s) return d.mesh;
    for (const u of uzakOyuncular.values()) if (u.s === s) return u.mesh;
    return null;
  }
});
const firtinaVur = (h, p, o) => {
  if (!h?.s || !h.mesh) return false;
  firtinaFx.isabet(h.s, h.mesh, p, o); if (o?.patla !== false) hasarG.isabet(p, h.mesh);
  return true;
};
const FIRTINA_RENK = '#a9d4ff';
// Havai Fişek Güllesi: gövdede kızıl patlamalar, salvonun son güllesinde renkli büyük patlama (yalnız çizim; motoru Kor Güllesi'yle ortaktır)
const havaiFx = havaiGulleKur(korFx.E, {
  guvenli: s => !s.limanSavasta && limanda(s.x, s.z),
  gorunur: (x, z) => aoiEkranGorunur(x, z)
});
const havaiVur = (h, p, o) => {
  if (!h?.s || !h.mesh) return false;
  const tur = havaiFx.isabet(h.s, p, o), sv = sesG(p.x, p.z); if (!o.ozel) hasarG.isabet(p, h.mesh);
  if (tur) ses.havai(tur, sv, o.benim); else if (o.ozel) ses.isabet(sv, o.benim); // görünmeyen gülle ses de çıkarmaz
  return true;
};
const korGulleleri = m => m === 'kor' || m === 'firtina' || m === 'havai'; // kendi uçuşu ve isabeti olan gülleler
const salvoAnahtari = B => B.sid ? (B.sahip === 'srv' ? B.sid : 'y' + B.sid) : 0;
const zipkinFx = zipkinEfektKur(S);
const isaret = isaretlerKur(S);
let avRotaT = 0; const avHedefP = new THREE.Vector3(); // av sırasında geminin dümeni

const oyuncu = yeniGemi({ ...LIMAN.baslangic });
// Boğulmuş Filo: uzun süre yalnız kalan kaptanı izole Abis Denizi'ne çekip kararmayla doğrudan limanda başlatan baskın (kayıp yok)
const bogulmus = bogulmusOyunKur({
  S, C, fx, gunes, hemi, oyuncuKok: ana.grup, oyuncu, ses, sarsit, namluIsigiYak,
  harita: () => aktifHaritaId, bat: () => bogulmusLimanaDon()
});
const gecisPerdesi = gecisPerdesiKur(bogulmus.perde);
// Batış ekranında gösterilir: gemiyi kim batırdı ve kaptan bir dahaki sefere ne yapabilir
let batiran = null;
let _batisIpucuNo = 0;
const BATIS_IPUCLARI = ['Canın azalınca [R] ile tamire başla', 'Kaçarken bordanı değil pruvanı göster', 'Limana ancak 15 sn savaşmadan sığınabilirsin'];
function batiranYaz(ad, sv = 0) {
  const v = profil.veri, kalyon = GEMI_MODELLERI.find(g => g.id === 'kalyon');
  const ipucu = sv >= (v.seviye || 1) + 3 ? `Sv.${sv} sana ağır, önce daha küçük gemilerle güçlen`
    : (v.sahipGemiler || []).length < 2 && v.altin >= kalyon.fiyat ? `${kalyon.ad} alacak altının var, tersaneye uğra`
    : BATIS_IPUCLARI[_batisIpucuNo++ % BATIS_IPUCLARI.length];
  batiran = { ad: ad || '', ipucu };
}
function bogulmusLimanaDon() {
  oyuncu.baskinda = false;
  oyuncu.baskinT = 0;
  oyuncu.yalnizSn = 0;
  oyuncu.hp = oyuncu.maxHp || 100;
  oyuncu.dead = 0;
  oyuncu.v = 0;
  oyuncu.turn = 0;
  oyuncu.donusHizi = 0;
  oyuncu.sh = 0;
  oyuncu.yanmaSure = 0;
  oyuncu.yavasSure = 0;
  oyuncu.firtinaYuk = null;
  korFx.sondur(oyuncu);
  firtinaFx.sondur(oyuncu);
  havaiFx.sondur(oyuncu);
  oyuncu.tamir = 0;
  oyuncu.x = LIMAN.baslangic.x;
  oyuncu.z = LIMAN.baslangic.z;
  oyuncu.h = LIMAN.baslangic.h;
  oyuncu.suY = oyuncu.pitch = oyuncu.roll = undefined;
  oyuncu.recoilRoll = oyuncu.recoilRollV = oyuncu.recoilPitch = oyuncu.recoilPitchV = 0;
  sunucuBen.x = oyuncu.x;
  sunucuBen.z = oyuncu.z;
  sunucuBen.h = oyuncu.h;
  sunucuBen.v = 0;
  sunucuBen.yas = 0;
  oncekiOyuncuCanli = true;
  limanaGirdi = true;
  topluSifaTemizle();
  hedef = null;
  otoSaldiriHedef = null;
  isaretP = null;
  isaretDusman = null;
  spaceSaldiriKapat();
  fx.kurdeleGizle(oyuncu);
  ana.grup.visible = true;
  ana.grup.position.set(oyuncu.x, 0, oyuncu.z);
  ana.grup.rotation.set(0, oyuncu.h, 0);
  oyuncuG.can.ciz(1);
  hasarG.gemi(ana.grup, 1, 1);
  kameraTakip(oyuncu.x, oyuncu.z, yakinlik * kameraCarpani(), 10, 0, 0, 0, 0);
  ganimetBildir('⚓ Boğulmuş Filo gemini abise çekti — gözünü limanda açtın. Kayıp yok.', '#8cf2ff');
}
let T = 0, fr = 0, mhSonT = -1;
let kaplamaNo = 0, bildirim = '', bildirimSure = 0;
kaplamaUygula(KAPLAMALAR[0]);

const ganimetToast = document.getElementById('ganimet-toast');
let toastZaman = null;
// Market altındaki ganimet yazıları (en fazla 3, alt alta) ve eşya bildirimi üst üste binmesin
const odulSlot = [null, null, null];
let odulSiraNo = 0;
function ganimetToastKonumla() {
  let alt = 0;
  for (const s of odulSlot) if (s) alt = Math.max(alt, s.altY);
  if (!alt) { ganimetToast.style.top = ''; return; }
  const olcek = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-olcek')) || 1;
  ganimetToast.style.top = ((alt + 6) / olcek) + 'px';
}
let onemliBildirimSonu = 0;
function ganimetBildir(metin, renk, onemliMs = 0) {
  // Önemli bildirim (harita parçası) ekrandayken arkadan gelenler onu silmez, sırasını bekler
  const bekle = onemliBildirimSonu - performance.now();
  if (bekle > 0 && !onemliMs) { setTimeout(() => ganimetBildir(metin, renk), bekle); return; }
  if (onemliMs) onemliBildirimSonu = performance.now() + onemliMs;
  ganimetToastKonumla();
  ganimetToast.textContent = metin;
  ganimetToast.style.borderColor = renk || 'rgba(242,196,102,.8)';
  ganimetToast.classList.add('goster');
  clearTimeout(toastZaman);
  toastZaman = setTimeout(() => ganimetToast.classList.remove('goster'), onemliMs || 3800);
}

const ODUL_KESE_SVG = `<svg class="h-odul-kese" viewBox="0 0 36 36" fill="none">
  <path d="M13 10.5C10.5 13 6.8 17.4 7.2 23.8C7.5 29.2 11.8 32 18 32C24.2 32 28.5 29.2 28.8 23.8C29.2 17.4 25.5 13 23 10.5Z" fill="#7c4b24" stroke="#231206" stroke-width="2"/>
  <path d="M13.5 5.2L15.8 9.8H20.2L22.5 5.2C20.4 6.4 15.6 6.4 13.5 5.2Z" fill="#9a6030" stroke="#231206" stroke-width="1.8"/>
  <rect x="12.5" y="9.2" width="11" height="2.6" rx="1.2" fill="#e6b85c" stroke="#2a1606" stroke-width="1.2"/>
  <circle cx="18" cy="22" r="5.2" fill="#f0bd48" stroke="#3b2306" stroke-width="1.4"/>
  <circle cx="23.5" cy="25.5" r="3.8" fill="#ffd970" stroke="#3b2306" stroke-width="1.2"/>
</svg>`;
function sayiFmt(n) { return Math.round(Number(n) || 0).toLocaleString('tr-TR'); }

// ---- Kaptan Profili (Altın, İnci, Seviye/XP, Görevler, Cephane) ----
// Seviye atlama: üst bardaki seviye bölmesi parlar (görevle geldiyse görev kartı bitince, ayrı ses çalmadan)
function seviyeAtladi(gorevden) {
  if (!gorevden) ses.seviye();
  document.querySelector('#ekonomi-kutu .aoe-sv')?.animate(
    [{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.14)', filter: 'brightness(1.9)', offset: .25 }, { transform: 'scale(1)', filter: 'brightness(1)' }],
    { delay: gorevden ? 1100 : 0, duration: 900, easing: 'ease-out' });
}
const av = avKur({ S, R, C, kap: document.getElementById('wrap'), g: oyuncu, mesh: ana.grup, suru: canliSurusu, fx, ses, sarsit, su: () => patlamaSu, gorus: () => yakinlik, harita: () => aktifHaritaId, deniz: () => denizTonu(aktifHaritaId),
  de: (m, sn) => { bildirim = m; bildirimSure = sn; }, yolla: (tip, veri) => !!ag.bagli && ag.avYolla(tip, veri),
  odulVer: ({ altin, inci, ad, ilk }) => { if (altin > 0) profil.altinEkle(altin); if (inci > 0) profil.inciEkle(inci); if (altin > 0 || inci > 0) { ses.hazine({ buyuk: false }); odulEkrana(oyuncu.x, ana.grup.position.y + 22, oyuncu.z, { altin, inci, etiket: ilk ? ad : '' }); ekonomiUiGuncelle(); } } });
const profil = profilKur({
  bildir: ganimetBildir,
  sesSeviye: seviyeAtladi,
  onAdaHaraci: h => {
    if (h?.sahipFiloId && h?.haracAltin > 0) {
      ag?.filoAdaHaracYolla?.(h.sahipFiloId, h.haracAltin, h.adaId || aktifHaritaId);
    }
  },
  onLoncaPrimi: ({ tur = 'gorev', brutAltin = 0, haritaId = '' } = {}) => {
    if (brutAltin <= 0) return;
    if (ag?.bagli) {
      ag.filoLoncaPrimYolla?.(tur, brutAltin, haritaId || aktifHaritaId);
      return;
    }
    const f = profil.veri.filoKopya, ben = profil.veri.filoBenNo;
    if (!f || !ben) return;
    const gun = tsiSaatBilgi().gunAnahtar;
    if (tur === 'kervan') emekIsle(f, ben, 'kervan', 1, gun);
    if (loncaPrimEkle(f, ben, { tur, brutAltin, harita: haritaId || aktifHaritaId }, gun)) {
      f.surum = (f.surum || 1) + 1;
      filoPanel?.kopyaDegisti?.();
      profil.kaydet();
    }
  },
  onCirakSeviye: yeniSv => {
    if (ag?.bagli) return;
    const f = profil.veri.filoKopya, ben = profil.veri.filoBenNo;
    if (f && ben && cirakSeviyeKontrol(f, ben, yeniSv)) {
      f.surum = (f.surum || 1) + 1;
      filoPanel?.kopyaDegisti?.();
      profil.kaydet();
    }
  },
  onRutbeDegisti: (sv, terfi) => {
    oyuncuG?.can?.rutbeAyarla?.(sv);
    gemiHalkaRutbeAyarla(S, oyuncuG?.halka, sv);
    if (terfi) {
      oyuncuG?.can?.rutbeGosterOynat?.(sv);
      gemiHalkaDarbeOynat(S, oyuncuG?.halka);
    }
    if (typeof durumSimdiYolla === 'function') durumSimdiYolla();
  },
  onGorevTamam: g => {
    ekonomiUiGuncelle(); tersane?.ciz(); dunyaAtlas?.yenile?.();
    const kartta = gorevVerici.kutla(g);
    if (!kartta) ses.gorevTamam();
    // Harita açma hakkı, mühür ve ödül bildirimi göründükten sonra duyurulur
    const hakHarita = profil.hakKazandiran(g);
    if (hakHarita) setTimeout(() => haritaHakkiDuyur(hakHarita), 2600);
    return kartta;
  }
});
// 12 yeni haritada batan gemi: yalnız haritanın kendi filosu göreve sayılır (kervanlar sayılmaz)
function filoGemisiSay({ aileId, kademe }) {
  if (aileId !== HARITA_GOREVLERI[aktifHaritaId].aile) return;
  const rol = aileBul(aileId)?.kademeler[(Number(kademe) || 1) - 1]?.rol;
  profil.gorevIlerlet('filo_batir', 1, aktifHaritaId);
  if (rol) profil.gorevIlerlet(`filo_${rol}`, 1, aktifHaritaId);
  profil.gorevIlerlet('filo_seri', 1, aktifHaritaId);
  if (oyuncu.hp >= (oyuncu.maxHp || 100) * SAGLAM_CAN_ORANI) profil.gorevIlerlet('filo_saglam', 1, aktifHaritaId);
  dunyaAtlas?.yenile?.();
}
// Oyuncunun haritanın filosuna verdiği hasar
function filoHasariSay(d, hasar, kritik) {
  if (!(hasar > 0) || !d.aileId || d.aileId !== HARITA_GOREVLERI[aktifHaritaId]?.aile) return;
  profil.gorevIlerlet('filo_hasar', hasar, aktifHaritaId);
  if (kritik) profil.gorevIlerlet('filo_kritik', hasar, aktifHaritaId);
}
// Süreli seri ve köprü altı geçişi (saniyede birkaç kez)
function haritaGoreviAdim() {
  if (!HARITA_GOREVLERI[aktifHaritaId]) return;
  profil.gorevSuresiIsle(aktifHaritaId);
  const g = profil.aktifGorev(aktifHaritaId);
  if (g?.nokta && g.kabul && oyuncu.hp > 0 && Math.hypot(oyuncu.x - g.nokta[0], oyuncu.z - g.nokta[1]) < GECIT_YARICAP) profil.gorevIlerlet('gecit', 1, aktifHaritaId);
}
oyuncu.barutAktif = !!(profil.veri.barutAktif && (profil.veri.cephane?.barut || 0) > 0);

function etkinBarutAktifMi() {
  const stok = profil.veri.cephane?.barut || 0;
  if (stok <= 0) {
    if (profil.veri.barutAktif || oyuncu.barutAktif) {
      profil.veri.barutAktif = false;
      oyuncu.barutAktif = false;
    }
    return false;
  }
  const acik = !!profil.veri.barutAktif;
  oyuncu.barutAktif = acik;
  return acik;
}

function barutAcKapa() {
  const stok = profil.veri.cephane?.barut || 0;
  if (!profil.veri.barutAktif && stok <= 0) {
    ses.esyaSec('hata');
    ganimetBildir('🔥 Kara Barutun yok! Tersane → İkmal bölümünden Barut alabilirsin.', '#ffb668');
    ekonomiUiGuncelle();
    return false;
  }
  profil.veri.barutAktif = !profil.veri.barutAktif;
  oyuncu.barutAktif = profil.veri.barutAktif;
  profil.kaydet();
  ekonomiUiGuncelle();
  durumSimdiYolla();
  otoSaldiriSunucuSenkron();
  egitim?.olay('barut_tik');
  ses.esyaSec('sec');
  ganimetBildir(
    oyuncu.barutAktif
      ? `🔥 Kara Barut AÇIK (+%6 Barutlu Hasar · Güçlü Atış Efekti · Stok: ${stok})`
      : '● Kara Barut kapatıldı (Standart barutsuz atış)',
    oyuncu.barutAktif ? '#ffc466' : '#d8c5a0'
  );
  return oyuncu.barutAktif;
}

function barutTuketVeKontrolEt(miktar) {
  if (!(miktar > 0)) return;
  const onceki = profil.veri.cephane.barut || 0;
  const kalan = Math.max(0, onceki - miktar);
  profil.veri.cephane.barut = kalan;
  if (kalan <= 0 && (profil.veri.barutAktif || oyuncu.barutAktif)) {
    profil.veri.barutAktif = false;
    oyuncu.barutAktif = false;
    ganimetBildir('🔥 Kara Barutun tükendi — Standart barutsuz atışa geçildi.', '#ffb668');
    durumSimdiYolla();
    otoSaldiriSunucuSenkron();
  }
}

const oyuncuG = {
  halka: gemiHalkasi(S, 0x6be38a, 0x3bbf5a),
  can: canCubugu(S, { tip: 'oyuncu', ad: (profil.veri.ad || 'Kaptan').toLocaleUpperCase('tr-TR'), maxCan: 100 }),
  kalkan: kalkanBalonu(S, 0x55f0b0)
};
oyuncuG.can.rozetAyarla?.(profil.veri.seciliRozet || '');
const cellatSancagiTakiliMi = (esya = env?.takili?.yelken) =>
  esya?.gorselId === 'cellat_sancagi' || esya?.seriId === 'cellat_sancagi';

// Gövde boyası tek kaynaktan gelir: ağa giden kod (gemiBoyaKodu) çözülüp kendi gemine de aynen uygulanır,
// böylece diğer oyuncular gemini birebir aynı renkte görür. Özel tasarım gemilerin gövdesi her zaman sabittir.
function gecerliAnaGemiBoyasiAl(model, yelkenEsya = env?.takili?.yelken) {
  const ozel = govdeBoyaCoz(gemiBoyaKodu(model, yelkenEsya));
  if (ozel) return ozel;
  return model?.boya || model?.armaDna?.boya || KAPLAMALAR[0];
}

// ---- Harita-Bazlı Ayrı NPC Ekosistemi (Map 1: 3 Aile · Map 2: 10+2+2+2+2=18 agresif kuzey_flama NPC!) ----
// Kervan refakatçisi: aynı gemi listesinde yaşar; dost ise hedeflenemez ve vurulmaz
function refakatNesneKur(t) {
  const s = t.s || yeniGemi({ x: oyuncu.x, z: oyuncu.z, h: oyuncu.h, tip: 'refakat', sv: t.sv, maxHp: t.maxHp, hp: t.maxHp, gemiOlcek: t.olcek });
  const tur = t.kademe === 2 ? 'inci' : 'altin';
  const model = REFAKAT_TIPLERI[tur].gemiModeli;
  const refSahip = t.sahipId ? uzakOyuncular.get(t.sahipId) : null;
  const dost = !t.sahipId || t.sahipId === ag?.id || !!(refSahip && dostUzakKaptanMi(refSahip));
  const mesh = uzakKaptanGemisi(ana, { gemiModeli: model });
  S.add(mesh);
  const halka = gemiHalkasi(S, !dost ? 0xe2483d : tur === 'inci' ? 0x7ee4ff : 0xf2c864);
  halka.scale.setScalar(t.olcek);
  return {
    id: t.id, ad: t.ad, aileId: '', kademe: t.kademe, zafer: 0, rutbe: 0, offlineOnly: false, refakat: true, dost, sahipId: t.sahipId || '',
    odul: t, s, tx: s.x, tz: s.z, th: s.h, tv: 0, aoiAktif: true, mesh, halka,
    can: canCubugu(S, { tip: dost ? 'uzak' : 'dusman', ad: t.ad, maxCan: t.maxHp, muhafiz: tur }),
    kalkan: kalkanBalonu(S, dost ? 0x55f0b0 : 0xff4a3a)
  };
}

// Filo Adası kulesi: aynı düşman listesinde yaşar; karada durur, seçilir ve vurulur
const kuleGorsel = kuleGorselKur(S, R);
const filoAda = filoAdaIstemciKur({ profil, haritaAl: () => aktifHaritaId, degisti: () => { adaDurumUygula(); filoPanel.adaDegisti(); dunyaAtlas?.ticariDegisti(); }, insaatBitti: (l, h) => { for (const b of l) ganimetBildir(`🏰 ${filoAdaAdi(h)}: ${insaBittiMetni(b)}`, '#72ffb8'); } });
const kuleEtiketi = kademe => `Kule Sv.${kademe}`;
function kuleNesneKur(t) {
  const yer = kuleYeri(aktifHaritaId, t.id) || { x: t.dogusX || 0, z: t.dogusZ || 0, w: 34 };
  const s = yeniGemi({
    tip: 'kule', sv: t.sv, kademe: t.kademe, maxHp: t.maxHp, hp: t.maxHp, bazHasar: t.bazHasar || kuleSeviyesi(t.kademe).bazHasar, zirh: kuleSeviyesi(t.kademe).zirh,
    savunmaModu: true, dogusX: yer.x, dogusZ: yer.z, x: yer.x, z: yer.z, h: 0
  });
  s.halkaOlcek = yer.w / 21;
  kuleGorsel.hazirla(haritaBul(aktifHaritaId).doygunluk);
  const kule = kuleGorsel.ekle(yer.w, yer.x, yer.z);
  const halka = gemiHalkasi(S, 0xe2483d);
  halka.position.set(yer.x, .75, yer.z);
  const d = {
    id: t.id, ad: t.ad, aileId: '', kademe: t.kademe, zafer: 0, rutbe: 0, offlineOnly: t.offlineOnly !== false, kule, sira: kuleSirasi(t.id),
    odul: t, s, tx: s.x, tz: s.z, th: 0, tv: 0, aoiAktif: true, mesh: kule.grup, halka,
    can: canCubugu(S, { tip: 'dusman', ad: kuleEtiketi(t.kademe), maxCan: t.maxHp }),
    kalkan: kalkanBalonu(S, 0xff4a3a)
  };
  d.can.el.querySelector('.ge-kutu')?.classList.add('kule'); // dar plaka: komşu kulelerinki üst üste binmesin
  adaGemiUygula(d);
  return d;
}
// Filo Savunma Gemisi: tersane önünden çıkar, adaya saldıranla savaşır (sunucu yönetir)
function savunmaNesneKur(t) {
  const s = yeniGemi({ ...t, hp: t.maxHp, gemiOlcek: t.olcek });
  s.takipGorus = t.takipGorus;
  if (Number.isFinite(t.dogusX)) dusmanYerlestir(s, oyuncu, true);
  const sv = FILO_ADALAR[aktifHaritaId].savunma, mesh = aileYelkeniTak(aileNpcGemisi(ana, sv.aile, sv.gemi[(t.kademe || 1) - 1], t.olcek), sv.yelken);
  S.add(mesh);
  const halka = gemiHalkasi(S, 0xe2483d);
  halka.scale.setScalar(t.olcek);
  const d = {
    id: t.id, ad: t.ad, aileId: '', kademe: t.kademe, zafer: 0, rutbe: 0, offlineOnly: false, adaSavunma: true,
    odul: t, s, tx: s.x, tz: s.z, th: s.h, tv: 0, aoiAktif: true, mesh, halka,
    can: canCubugu(S, { tip: 'dusman', ad: t.ad, maxCan: t.maxHp }), kalkan: kalkanBalonu(S, 0xff4a3a)
  };
  adaGemiUygula(d);
  return d;
}
// Kuleyi ve savunma gemisini adanın kaydına uydurur: sahibin arması, dostluk, tek oyunculuda seviye ve yıkıntı
function adaGemiUygula(d) {
  const ada = filoAda.al(), sahip = ada.sahip, k = d.kule && ada.kuleler[d.sira];
  if (k && d.offlineOnly && (d.kademe !== k.seviye || d.s.hp > 0 === k.yikik)) {
    kuleEsitle(d.s, k);
    d.sonHp = d.s.hp; // seviye değişiminden gelen can farkı saldırı sayılmaz
    d.kademe = k.seviye;
    d.can.adAyarla?.(kuleEtiketi(k.seviye));
    d.can.maxCanAyarla?.(d.s.maxHp);
    d.can.ciz(d.s.hp / d.s.maxHp);
  }
  const aktifFiloId = filoPanel?.filoId || profil.veri.filoKopya?.id || '';
  d.dost = adaAskeriDostMu(ada, aktifFiloId, (a, b) => filoPanel?.muttefikMi?.(a, b)) && !d.adaDeneme;
  d.sahipRenk = sahip?.renk || '';
  const imza = `${sahip?.kisaltma || ''}|${d.sahipRenk}`;
  if (imza !== d.sahipImza) { d.sahipImza = imza; d.can.filoAyarla?.(sahip?.kisaltma || '', d.sahipRenk); }
}
function adaDurumUygula() {
  for (const d of dusmanlar) if (d.kule || d.adaSavunma) adaGemiUygula(d);
  if (isaretDusman?.dost) { isaretDusman = null; spaceSaldiriKapat(); }
  binaResimleri();
}
// Adadaki binalar kayıttaki seviyeleriyle çizilir
let binaImza = '';
function binaResimleri() {
  const adaDeniz = filoAdasiVar(aktifHaritaId) && resimliDenizAl();
  if (!adaDeniz) return;
  const b = filoAda.al().binalar, imza = aktifHaritaId + Object.values(b).map(x => x.seviye).join('');
  if (imza === binaImza) return;
  binaImza = imza;
  adaDeniz.adaKatmanlari(FILO_ADALAR[aktifHaritaId].sira, binaKatmanlari(aktifHaritaId, b));
}
// Bulunulan denizin pişmiş adalarını çizen nesne
function resimliDenizAl() {
  return { map1: amazonDeniz, map2: kuzeyDeniz, cam: camDeniz, baharat: baharatDeniz, karayip: karayipDeniz, cin: cinDeniz, endulus: endulusDeniz, avustralya: avustralyaDeniz, misir: misirDeniz, japonya: japonyaDeniz, afrika: afrikaDeniz, sibirya: sibiryaDeniz, kanada: kanadaDeniz, muson: musonDeniz }[aktifHaritaId];
}
// Bulunulan denizdeki market vergisi: denizin Filo Adası varsa ve sahibi varsa
profil.kesintiBagla({
  ada: () => filoAda.al(),
  oran: () => kesintiOrani(filoAda.al()),
  ode(para, net) {
    const d = filoAda.al(), f = profil.veri.filoKopya, payOran = kesintiPayOrani(d);
    if (!payOran) return;
    if (ag.bagli) { ag.filoKesintiPayYolla(para, net); return; }
    if (!adaDostMu(d, f?.id)) return;
    const pay = kesintiHesapla(net, para, payOran);
    if (pay) vergiKazancEkle(f, aktifHaritaId, para, pay, Date.now(), profil.veri.ad || 'Kaptan');
    filoPanel.kopyaDegisti();
    profil.kaydet();
  }
});
// Tek oyunculuda emek oyuncunun kendi filo kaydına yazılır; çevrimiçinde sunucu sayar
function yerelEmek(tur, miktar = 1) {
  const f = !ag.bagli && profil.veri.filoKopya, gun = tsiSaatBilgi().gunAnahtar;
  if (!f) return;
  emekIsle(f, profil.veri.filoBenNo, tur, miktar, gun);
  if (tur === 'npc') aylikNpcEkle(f, gun);
  filoPanel.kopyaDegisti();
}
const adaHasarSay = d => { if (d.s.hp < d.sonHp) filoAda.vuruldu(); d.sonHp = d.s.hp; };
// Tek oyunculu, saniyede bir: ada kuralları ve admin denemesinde çıkan savunma gemileri
let adaDenemeBitis = 0, adaSnT = 0, filoVergiT = 0, seyirSn = 0;
function yerelAdaAdim() {
  if (ag.bagli) return;
  if (oyuncu.hp > 0 && Math.abs(oyuncu.v) > 2 && ++seyirSn >= 30) { yerelEmek('seyir', seyirSn); seyirSn = 0; }
  const alindi = filoAda.snAdim(oyuncu.hp > 0 && filoLimanindaMi(aktifHaritaId, oyuncu.x, oyuncu.z));
  if (alindi) ganimetBildir(`⚔️ ${alindi.yeni.ad} filosu ${filoAdaAdi(aktifHaritaId)}'nı ele geçirdi!`, '#ffd56b');
  for (let i = dusmanlar.length - 1; i >= 0; i--) {
    const d = dusmanlar[i];
    if (!d.adaDeneme) continue;
    if (T > adaDenemeBitis || oyuncu.hp <= 0 || (d.s.hp <= 0 && d.s.dead > 3.4)) { sunucuNpcSil(d.id); continue; }
    if (d.s.hp > 0) d.s.saldiriSure = KULE_ALARM_SN;
  }
}
// Sekiz kule de yıkıkken ada çevresindeki herkes doluluğu görür
const fetihKutu = document.createElement('div');
fetihKutu.id = 'filo-fetih';
fetihKutu.innerHTML = '<b></b><div><i></i></div><span></span>';
document.body.appendChild(fetihKutu);
function fetihKutuGuncelle() {
  const a = filoAda.al(), m = filoAdasiVar(aktifHaritaId) && adaNoktasi(aktifHaritaId, .5, .5);
  const acik = m && oyuncu.hp > 0 && adaAcikMi(a) && Math.hypot(oyuncu.x - m.x, oyuncu.z - m.z) < 420;
  fetihKutu.classList.toggle('acik', !!acik);
  if (!acik) return;
  const f = a.fetih, benim = filoPanel?.filoId || profil.veri.filoKopya?.id, [baslik, dolu, alt] = fetihKutu.children;
  baslik.textContent = f?.filo ? `${f.filo.ad} · %${Math.floor(f.yuzde)}` : `${FILO_ADA_AD} açık`;
  dolu.firstElementChild.style.cssText = `width:${f?.yuzde || 0}%;background:${/^#[0-9a-f]{6}$/i.test(f?.filo?.renk) ? f.filo.renk : '#d4a756'}`;
  alt.textContent = f?.durum === 'sinir'
    ? '5 Filo Adası sınırındasın · yeni ada için önce bir adanı terk et'
    : f?.icerde.length
      ? `İç limanda ${f.icerde.map(x => `${x.kisaltma} ${x.adet}`).join(' · ')}${f.durum === 'esit' ? ' · eşitlik, doluluk durdu' : ''}`
      : !benim ? 'Adayı yalnız bir filo ele geçirebilir'
        : adaAskeriDostMu(a, benim, (x, y) => filoPanel?.muttefikMi?.(x, y)) ? 'İç limana gir, adayı savun' : 'İç limana gir ve doldur';
}
function kuleYikildi(d) {
  const { x, z } = d.s, g = sesG(x, z);
  fx.patlama({ x, z }, T, 2.4, 0, 0, d.kule.isabetY);
  ses.ambarPatlama(g, false);
  ses.batma(g);
  if (Math.hypot(x - oyuncu.x, z - oyuncu.z) < 220) sarsit(.8, .4);
}
function kuleKare(d, dt, gorunurTest) {
  const s = d.s, k = d.kule;
  if (ag.bagli) {
    if (s.saldiriSure > 0) s.saldiriSure = Math.max(0, s.saldiriSure - dt);
  } else {
    adaHasarSay(d);
    s.ateskesHedef = false;
    const onceki = s.hp, istek = dusmanAdim(s, oyuncu, dt, Math.random, dusmanlar);
    if (s.sonYanma > 0) {
      hasarEkrana(`🔥 -${s.sonYanma}`, s.x, 17.5, s.z, { renk: '#ff8a38' });
      if (s.hp === 0 && onceki > 0) batti(d);
    }
    if (istek && s.hp > 0) {
      for (const B of istek) { B.hedefTip = 'oyuncu'; B.hedefId = 'yerel_oyuncu'; }
      gulleEkle(istek, 0, d);
    }
  }
  const canli = s.hp > 0, ekranda = gorunurTest(s.x, s.z) || gorunurTest(k.ustX, k.ustZ);
  const oncekiAd = k.ad;
  k.hal((canli ? 'saglam' : 'yikik') + d.kademe, ekranda);
  if (canli && ekranda && oncekiAd && k.ad !== oncekiAd) ses.topYukselt(true);
  k.grup.visible = ekranda || (!!k.duman && gorunurTest(k.duman.x, k.duman.z));
  const arayuz = env.acik || tersane.acik, kilitBu = d === isaretDusman;
  d.can.s.visible = canli && ekranda && !arayuz && plakaSis(d.can, s.x, s.z, oyuncu);
  d.halka.visible = canli && ekranda && !arayuz && !kilitBu && d === ustundekiDusman;
  if (!ekranda) { k.guncelle(9, 1); d.can.guncelle(s.hp / s.maxHp, 0); d.kalkan.m.visible = false; return; }
  k.guncelle(dt, 1);
  canBariOturt(d.can, s.x, 0, s.z, k.tepe);
  d.can.guncelle(s.hp / s.maxHp, dt, { kalkanOran: 0, kilitli: kilitBu, t: T });
  if (d.halka.visible) d.halka.scale.setScalar(s.halkaOlcek * (1 + .04 * Math.sin(T * 10)));
  if (kilitBu) isaret.kilitGoster(d, 0, T, spaceSaldiriAktif || otoSaldiriHedef === d);
}

const donmusEslikciMi = id => String(id).startsWith('donmus_eslikci_');
function npcNesneKur(t, ph = 0) {
  if (t.tip === 'refakat') return refakatNesneKur(t);
  if (t.tip === 'kule') return kuleNesneKur(t);
  if (t.tip === 'savunma') return savunmaNesneKur(t);
  const aile = t.aileId ? aileBul(t.aileId) : null;
  const s = yeniGemi({
    ph,
    sv: t.sv || 1,
    tip: t.tip || 'korsan',
    maxHp: t.maxHp || 100,
    zirh: t.zirh || 0,
    bazHasar: t.bazHasar || 0,
    hp: t.tip === 'boss' ? 0 : (t.maxHp || 100),
    gemiOlcek: t.olcek || 1,
    muhimmat: t.muhimmat || (t.tip === 'boss' ? 'alev' : 'demir'),
    aileId: t.aileId || '',
    kademe: t.kademe || 1,
    serbestGez: !!t.serbestGez,
    dogalSeyir: !!t.dogalSeyir,
    akil: t.akil,
    dayanisma: !!t.dayanisma,
    yerinde: !!t.yerinde,
    agresifGorus: t.agresifGorus || 155,
    hizCarpani: Number.isFinite(t.hizCarpani) ? t.hizCarpani : 1,
    savunmaModu: !!t.savunmaModu,
    cift: t.cift || 0,
    ciftOnder: !!t.ciftOnder,
    vurKac: !!t.vurKac,
    yardim: t.yardim,
    yardimGecikme: t.yardimGecikme,
    rota: t.rota,
    saf: t.saf,
    seyirHiz: t.seyirHiz,
    esUzak: t.esUzak,
    ortakSalvo: t.ortakSalvo,
    gizliDogus: !!t.gizliDogus,
    kusakTip: t.kusakTip,
    kusakMerkezX: t.kusakMerkezX,
    kusakMerkezZ: t.kusakMerkezZ,
    kusakMinR: t.kusakMinR,
    kusakMaxR: t.kusakMaxR,
    kusakKenarMin: t.kusakKenarMin,
    kusakKenarMax: t.kusakKenarMax,
    bolgeX: t.bolgeX,
    bolgeZ: t.bolgeZ,
    bolgeR: t.bolgeR,
    bolgeOran: t.bolgeOran,
    dogusX: t.dogusX,
    dogusZ: t.dogusZ,
    dogusMinR: t.dogusMinR,
    dogusMaxR: t.dogusMaxR,
    evX: t.evX,
    evZ: t.evZ,
    minMenzil: t.minMenzil,
    maxMenzil: t.maxMenzil,
    takipMax: t.takipMax,
    yenidenSn: t.yenidenSn || 0,
    dalisSureSn: t.dalisSureSn || 0
  });
  dusmanYerlestir(s, oyuncu, true);
  if (t.tip === 'boss') { s.hp = 0; s.dead = 99; }
  const ruhFiloMu = t.aileId === 'ruh_filo' || t.id === RUH_BOSS_REF.id;
  const ruhStil = ruhFiloMu
    ? ((t.kademe || 1) === 1 && t.tip !== 'boss' ? SAF_RUH_STILLERI.b1_ucan_hollandali : SAF_RUH_STILLERI.a1_obsidyen_ametist)
    : null;
  const mesh = ruhFiloMu
    ? dusmanGemisi(ana, { protoTip: 'elit', yelken: ruhStil.yelkenRenk, gorselId: 'mor_kraken', float: 0.03, glbTema: 'kara_lotus', bayrak: ruhStil.bayrakRenk })
    : t.tip === 'kraken' ? krakenYap()
    : t.tip === 'boss' ? bossGemisi(ana, t)
    : aile ? aileNpcGemisi(ana, aile.id, t.kademe || 1, t.olcek || 1, donmusEslikciMi(t.id))
    : dusmanGemisi(ana, t);
  if ((ruhFiloMu || (!aile && t.tip !== 'kraken' && t.tip !== 'boss')) && t.olcek) mesh.scale.setScalar(t.olcek);
  if (t.tip === 'boss') mesh.visible = false;
  S.add(mesh);
  let ruhKontur = null, ruhEfekt = null, ruhBoyaYenile = null, ruhKayit = null;
  if (ruhFiloMu && ruhStil) {
    ruhKontur = ruhGemiKonturKur(S, ruhStil, { oyuncuModu: false });
    ruhKontur.gorunurlukAyarla(0);
    ruhEfekt = ruhSavasVeCikisKur(S, ruhStil, ses);
    ruhBoyaYenile = () => {
      const govde = mesh.children.find(c => c.userData?.npcGovde);
      if (govde) glbBoyaUygula(govde, ruhStil.boya);
      npcSuKesmeVeStilBagla(mesh, ruhStil);
    };
    ruhBoyaYenile();
    ruhKayit = { mesh, get evX() { return s.x; }, get evZ() { return s.z; }, get hedefH() { return s.h; }, durum: s };
    if (t.tip !== 'boss') {
      mesh.visible = false;
      const gecikmeMs = Math.round((0.35 + (ph % 5) * 0.45) * 1000);
      setTimeout(() => {
        if (s.hp > 0 && dusmanById.has(t.id)) {
          ruhEfekt.ucanHollandaliCikisBaslat(ruhKayit, ruhKontur);
          ses.ruhGemiCikis?.(sesG(s.x, s.z), (t.kademe || 1) >= 2 || s.tip === 'boss');
        }
      }, gecikmeMs);
    }
  }
  const halkaRenk = ruhFiloMu ? ruhStil.anaRenk : aile ? aile.halkaRenk : t.tip === 'boss' ? 0xffb838 : t.tip === 'buyuk' ? 0xff7b38 : t.tip === 'kraken' ? 0xc56eff : (t.sv || 1) >= 3 ? 0xf0a848 : 0xe2483d;
  const halka = gemiHalkasi(S, halkaRenk);
  if (t.tip !== 'kraken' && t.olcek) halka.scale.setScalar(t.olcek);
  const can = canCubugu(S, {
    tip: t.tip === 'boss' ? 'boss' : 'dusman',
    ad: t.ad,
    maxCan: t.maxHp || 100,
    bossId: t.id || '',
    unvan: t.id === RUH_BOSS_REF.id ? '🔮 SV.10 ABİS HÜKÜMDARI BOSS'
      : t.id === 'donmus_amiral_boss' ? '👑 SV.9 GECE YARISI BÜYÜK BOSS'
      : t.id === 'karli_fiyort_boss' ? '❄️ SV.8 FİYORT HAKİMİ'
      : t.id === MAP1_BOSS_REF.id ? '☀️ SV.8 GÜNEŞ TUTULMASI BOSS'
      : (t.tip === 'boss' ? `☠️ SV.${t.sv || 8} AMİRAL BOSS` : '')
  });
  const basZafer = t.zafer || 0, basRutbe = t.rutbe || 0;
  if (basZafer > 0 || basRutbe > 0) {
    can.npcRutbeAyarla?.(basZafer, basRutbe, t.aileId || '');
    if (aile) aileNpcRutbeGuncelle(mesh, aile.id, basRutbe);
  }
  return {
    id: t.id, ad: t.ad, aileId: t.aileId || '', kademe: t.kademe || 1, sancak: aile?.kademeler[(t.kademe || 1) - 1]?.rol === 'sancak', zafer: basZafer, rutbe: basRutbe, offlineOnly: t.offlineOnly !== false,
    odul: t, s, tx: s.x, tz: s.z, th: s.h, tv: 0, aoiAktif: true, mesh, halka,
    can,
    ruhKontur, ruhEfekt, ruhBoyaYenile, ruhKayit, ruhStil,
    kalkan: kalkanBalonu(S, ruhFiloMu ? ruhStil.anaRenk : aile ? aile.halkaRenk : t.tip === 'boss' ? 0xffb838 : 0xff4a3a)
  };
}

const dusmanlar = haritaNpcTanimlari(aktifHaritaId).map((t, i) => npcNesneKur(t, i * 1.35));
const dusmanById = new Map(dusmanlar.map(d => [d.id, d]));
let bossDusman = dusmanlar.find(d => d.s.tip === 'boss') || null;
const bossSayacEl = document.getElementById('boss-sayac');
const ruhBossBarEl = document.getElementById('ruh-boss-bar');
const rbbEtiketEl = document.getElementById('rbb-etiket');
const rbbSayiEl = document.getElementById('rbb-sayi');
const rbbDolguEl = document.getElementById('rbb-dolgu');
const ruhSinemaEl = document.getElementById('ruh-sinema');
const ruhVinyetEl = document.getElementById('ruh-abis-vinyet');
let ruhGerilimOran = 0;
let ruhSinemaTimerlar = [];
function ruhSinemaOynat() {
  if (!ruhSinemaEl) return;
  ruhSinemaTimerlar.forEach(clearTimeout);
  ruhSinemaTimerlar = [];
  ruhSinemaEl.className = 'aktif karart serit';
  ruhSinemaTimerlar.push(setTimeout(() => ruhSinemaEl.classList.add('kart', 'genis'), 120));
  ruhSinemaTimerlar.push(setTimeout(() => ruhSinemaEl.classList.remove('karart'), 950));
  ruhSinemaTimerlar.push(setTimeout(() => ruhSinemaEl.classList.remove('kart', 'serit'), 3100));
  ruhSinemaTimerlar.push(setTimeout(() => { ruhSinemaEl.className = ''; }, 4150));
}
let ruhNefesTimer = null;
function ruhAbisNefesiOynat() {
  ses.ruhAbisNefesi?.();
  sarsit(1.25, 0.72);
  if (!ruhVinyetEl) return;
  ruhVinyetEl.classList.remove('nefes');
  void ruhVinyetEl.offsetWidth;
  ruhVinyetEl.classList.add('nefes');
  clearTimeout(ruhNefesTimer);
  ruhNefesTimer = setTimeout(() => ruhVinyetEl.classList.remove('nefes'), 3100);
}
if (aktifHaritaId === 'ruh') setTimeout(ruhSinemaOynat, 320);
let bossSayac = 0;
function bossSayacUiGuncelle() {
  const canliBoss = dusmanlar.find(d => d.s.tip === 'boss' && d.s.hp > 0) || (bossDusman && bossDusman.s.hp > 0 ? bossDusman : null);
  const aktif = !!canliBoss;
  const ruhMu = aktifHaritaId === 'ruh';
  ruhGerilimOran = !ruhMu ? 0 : aktif ? 1 : (bossSayac >= 25 ? Math.min(0.92, 0.35 + ((bossSayac - 25) / 5) * 0.55) : 0);
  if (ruhVinyetEl) {
    ruhVinyetEl.style.setProperty('--ruh-g', ruhGerilimOran.toFixed(2));
    ruhVinyetEl.classList.toggle('gerilim', ruhMu && ruhGerilimOran > 0.01);
  }
  if (ruhBossBarEl) {
    ruhBossBarEl.classList.toggle('gorunur', ruhMu);
    ruhBossBarEl.classList.toggle('aktif', ruhMu && aktif);
    if (ruhMu) {
      if (aktif) {
        const hp = Math.max(0, Math.ceil(canliBoss.s.hp));
        const maxHp = Math.max(1, canliBoss.s.maxHp || RUH_BOSS_REF.maxHp || 85000);
        if (rbbEtiketEl) rbbEtiketEl.textContent = 'ABİS HÜKÜMDARI AKTİF';
        if (rbbSayiEl) rbbSayiEl.textContent = `${hp.toLocaleString('tr-TR')} HP`;
        if (rbbDolguEl) rbbDolguEl.style.width = `${Math.max(2, Math.min(100, (hp / maxHp) * 100)).toFixed(1)}%`;
      } else {
        const guncel = Math.max(0, Math.min(RUH_BOSS_TETIK_SAYI, Math.round(bossSayac)));
        if (rbbEtiketEl) rbbEtiketEl.textContent = 'Abis Hükümdarı';
        if (rbbSayiEl) rbbSayiEl.textContent = `${guncel} / ${RUH_BOSS_TETIK_SAYI}`;
        if (rbbDolguEl) rbbDolguEl.style.width = `${((guncel / Math.max(1, RUH_BOSS_TETIK_SAYI)) * 100).toFixed(1)}%`;
      }
    }
  }
  if (!bossSayacEl) return;
  bossSayacEl.style.display = (ruhMu || aktifHaritaId === 'cam' || aktifHaritaId === 'baharat' || aktifHaritaId === 'karayip' || aktifHaritaId === 'endulus' || aktifHaritaId === 'avustralya' || aktifHaritaId === 'misir' || aktifHaritaId === 'japonya' || aktifHaritaId === 'afrika' || aktifHaritaId === 'sibirya' || aktifHaritaId === 'kanada' || aktifHaritaId === 'muson' || aktifHaritaId === 'cin' || (aktifHaritaId === 'map1' && !aktif)) ? 'none' : '';
  bossSayacEl.classList.toggle('aktif', aktif);
  if (aktif) {
    const etiket = canliBoss.id === RUH_BOSS_REF.id
      ? '🔮 ABİS HÜKÜMDARI AKTİF!'
      : canliBoss.id === 'donmus_amiral_boss'
      ? '👑 DONMUŞ AMİRAL BOSS AKTİF!'
      : canliBoss.id === 'karli_fiyort_boss'
      ? '❄️ BUZUL FİYORT LORDU AKTİF!'
      : canliBoss.id === MAP1_BOSS_REF.id
      ? '☀️ AMATERASU AKTİF!'
      : '☠ SV.8 AMİRAL BOSS AKTİF!';
    bossSayacEl.textContent = `${etiket} (${Math.ceil(canliBoss.s.hp).toLocaleString('tr-TR')} HP)`;
  } else {
    bossSayacEl.textContent = aktifHaritaId === 'map2'
      ? `❄️ Fiyort Lordu: ${bossSayac} / 25`
      : aktifHaritaId === 'map3'
      ? `☀️ Amaterasu: ${bossSayac} / ${MAP1_BOSS_TETIK_SAYI}`
      : '';
  }
}
bossSayacUiGuncelle();

// ---- Harita Canlılığı 3D Görselleri (Akıntı Şeritleri + 10v10 Filo Adası Kuşatma Çemberleri) & Canlı Durum Pili ----
const haritaCanlilikGrup = new THREE.Group();
S.add(haritaCanlilikGrup);
let denizDurumPil = document.getElementById('deniz-durum-pil');
if (!denizDurumPil) {
  denizDurumPil = document.createElement('div');
  denizDurumPil.id = 'deniz-durum-pil';
  denizDurumPil.style.cssText = 'position:fixed;top:92px;left:50%;transform:translateX(-50%);z-index:24;padding:5px 14px;border-radius:999px;background:rgba(7,19,26,.92);border:1px solid rgba(212,174,104,.46);color:#f5db98;font:600 12px/1.2 -apple-system,sans-serif;letter-spacing:.35px;pointer-events:none;display:none;box-shadow:0 8px 22px rgba(0,0,0,.62);white-space:nowrap';
  document.body.appendChild(denizDurumPil);
}

function haritaCanlilikGorselleriKur() {
  while (haritaCanlilikGrup.children.length) {
    const c = haritaCanlilikGrup.children.pop();
    c.geometry?.dispose?.();
    c.material?.dispose?.();
  }
  // Filo Adası 10v10 Kuşatma Çemberleri (Google Flow kule görselleri hazır olduğunda bu noktalara bağlanacak)
  const adalar = FILO_ADALARI.filter(a => a.harita === aktifHaritaId);
  for (const fa of adalar) {
    const halkaGeo = new THREE.RingGeometry(fa.r - 1.8, fa.r, 64);
    halkaGeo.rotateX(-Math.PI / 2);
    const halkaMat = new THREE.MeshBasicMaterial({ color: 0xf4c45a, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
    const halka = new THREE.Mesh(halkaGeo, halkaMat);
    halka.position.set(fa.x, 0.42, fa.z);
    haritaCanlilikGrup.add(halka);
  }
}
haritaCanlilikGorselleriKur();

function muhurluSiseDene(zorunlu = false, kaynak = 'NPC') {
  if (!zorunlu && Math.random() >= MUHURLU_SISE_SANS) return false;
  if (!Array.isArray(profil.veri.muhurluSiseler)) profil.veri.muhurluSiseler = [];
  const yeni = muhurluSiseUret(aktifHaritaId, profil.veri.muhurluSiseler);
  if (!yeni) return false;
  profil.veri.muhurluSiseler.push({ id: yeni.id, tarih: yeni.tarih });
  profil.kaydet();
  ses.hazine({ buyuk: true, gecikme: 0.1 });
  ganimetBildir(`🍾 MÜHÜRLÜ ŞİŞE (${kaynak})! "${yeni.bilmece.ad}" — Bilmeceyi çözmek veya Kazanda eritmek için Kazan'ı aç!`, '#ffe27a');
  return true;
}

let sonHaritaCanlilikKontrol = 0, _sonDenizPilTxt = '', _sonDenizPilGor = false;
function haritaCanlilikAdim(dt) {
  if (oyuncu.hp <= 0) {
    if (denizDurumPil && _sonDenizPilGor) { denizDurumPil.style.display = 'none'; _sonDenizPilGor = false; }
    return;
  }
  // 1) Mühürlü Şişe gizli bilmece noktası kontrolü (haritada ok yok; koordinata varınca hazine patlar!)
  const simdiMs = performance.now();
  if (simdiMs - sonHaritaCanlilikKontrol > 300) {
    sonHaritaCanlilikKontrol = simdiMs;
    const bulunanSise = siseHazineKontrol(oyuncu.x, oyuncu.z, aktifHaritaId, profil.veri.muhurluSiseler);
    if (bulunanSise) {
      profil.veri.muhurluSiseler = (profil.veri.muhurluSiseler || []).filter(x => x.id !== bulunanSise.id);
      profil.altinEkle(bulunanSise.odul.altin);
      profil.inciEkle(bulunanSise.odul.inci);
      profil.veri.cephane.kar = (profil.veri.cephane.kar || 0) + bulunanSise.odul.karGulle;
      profil.xpEkle(bulunanSise.odul.xp);
      profil.kaydet();
      ekonomiUiGuncelle();
      tersane?.ciz?.();
      ses.seviye();
      ganimetBildir(`🍾 BİLMECE ÇÖZÜLDÜ (${bulunanSise.ad})! +${bulunanSise.odul.altin.toLocaleString('tr-TR')} Altın · +${bulunanSise.odul.inci} İnci · +${bulunanSise.odul.karGulle} Kar Güllesi!`, '#88ffb8');
    }
  }

  // 2) 10v10 Filo Adası Kuşatma Çemberi kontrolü (Zero-GC: filter dizisi üretmez)
  let aktifKusatmaMetin = '';
  for (let fi = 0; fi < FILO_ADALARI.length; fi++) {
    const fa = FILO_ADALARI[fi];
    if (fa.harita !== aktifHaritaId) continue;
    if (Math.hypot(oyuncu.x - fa.x, oyuncu.z - fa.z) <= fa.r) {
      const adalar = filoAdalariTemizle(profil.veri.filoAdalari);
      const kayit = adalar[fa.id];
      const fKopya = profil.veri.filoKopya;
      const yerelFiloId = fKopya?.id || `yerel_${profil.veri.ad || 'kaptan'}`;
      const yerelFiloAd = fKopya?.ad || `${profil.veri.ad || 'Kaptan'} Filosu`;
      const yerelKisaltma = fKopya?.kisaltma || (profil.veri.ad || 'KPT').slice(0, 3).toUpperCase();
      const yerelRenk = fKopya?.renk || '#e2b035';
      if (kayit.sahipFiloId === yerelFiloId) {
        aktifKusatmaMetin = `🏰 ${fa.ad} · Senin Filonun Hakimiyetinde (%5 Pazar Haracı Aktif)`;
      } else {
        const artis = (100 / FILO_KUSATMA_SURE_SN) * dt;
        kayit.ilerleme = Math.min(100, (kayit.ilerleme || 0) + artis);
        if (kayit.ilerleme >= 100) {
          kayit.sahipFiloId = yerelFiloId;
          kayit.sahipFiloAd = yerelFiloAd;
          kayit.sahipKisaltma = yerelKisaltma;
          kayit.sahipRenk = yerelRenk;
          kayit.ilerleme = 100;
          kayit.sonFetihMs = Date.now();
          kayit.sonHaracAlimMs = Date.now() - 3600000; // İlk saat haracı hemen alınabilir!
          profil.veri.filoAdalari = adalar;
          profil.kaydet();
          ses.saatKulesiCani(3);
          ganimetBildir(`🏰 ${fa.ad} FETHEDİLDİ! [${yerelKisaltma}] İhale %5 Pazar Haracını Filo Panelinden toplayabilirsin!`, '#ffe278');
        } else {
          profil.veri.filoAdalari = adalar;
          aktifKusatmaMetin = `⚔️ ${fa.ad} Kuşatması (%${Math.round(kayit.ilerleme)}) · Saldıran 1/${FILO_KUSATMA_MAX_TARAF} vs Savunan 0/${FILO_KUSATMA_MAX_TARAF}`;
        }
      }
      break;
    }
  }

  // 3) Canlı HUD pili (yalnızca değiştiğinde DOM'a dokunur → 0 gereksiz reflow)
  if (denizDurumPil) {
    if (aktifKusatmaMetin) {
      if (_sonDenizPilTxt !== aktifKusatmaMetin) { denizDurumPil.textContent = aktifKusatmaMetin; _sonDenizPilTxt = aktifKusatmaMetin; }
      if (!_sonDenizPilGor) { denizDurumPil.style.display = 'block'; _sonDenizPilGor = true; }
    } else if (_sonDenizPilGor) {
      denizDurumPil.style.display = 'none';
      _sonDenizPilGor = false;
    }
  }
}

// ---- Suda Yüzen Ganimet Sandıkları & Barut Fıçıları ----
const sandiklar = []; // { x, z, mesh, altin, inci, xp, esya, nadir, omur, cekiliyor }
const ficilar = [];   // { x, z, mesh, omur, hazir, sahip }

function sandikDusur(x, z, dusman) {
  const od = dusman.odul;
  const dusenInci = (od.inci || 0) + (od.inciSans && Math.random() < od.inciSans ? 1 : 0);
  const esya = ganimetEsyaUret(dusman.s.tip);
  const nadir = dusman.s.tip === 'boss' || dusman.s.tip === 'kraken' || dusenInci > 0 || (esya && esya.para === 'inci');
  const mesh = sandikYap(nadir);
  mesh.position.set(x, dalga(x, z, T) + .2, z);
  S.add(mesh);
  sandiklar.push({ x, z, mesh, altin: od.altin, inci: dusenInci, xp: od.xp, esya, nadir, omur: 65, cekiliyor: false });
}

function sandikTopla(idx) {
  const s = sandiklar[idx];
  if (!s) return;
  S.remove(s.mesh);
  sandiklar.splice(idx, 1);
  profil.altinEkle(s.altin);
  if (s.inci > 0) profil.inciEkle(s.inci);
  const gulleEk = s.gulle || 12;
  profil.veri.cephane.demir = (profil.veri.cephane.demir || 0) + gulleEk;
  profil.xpEkle(s.xp);
  profil.gorevIlerlet('sandik', 1);
  muhurluSiseDene(false, 'Deniz Enkazı');
  dunyaAtlas?.yenile?.();
  ses.hazine({ buyuk: s.inci > 0, gecikme: 0 });
  odulEkrana(s.x, dalga(s.x, s.z, T) + 12, s.z, { altin: s.altin, inci: s.inci, xp: s.xp, gulle: gulleEk });
  ekonomiUiGuncelle();
  tersane.ciz();
}

const gemiPortre = portreKur(R, ana.grup, document.getElementById('gemi-portre-cv'));
// Alt bar artık Tersane stili saf altın çizgi SVG ikonları kullanır (eski renkli 3D/WebP kaplamaları basılmaz!)
let aktifArmaOpt = null;
let aktifArmaAnahtar = 'klasik';
function portreAyar() {
  const a = aktifArmaOpt || {};
  if (a.direkTip === '4' || (a.govdeUzunluk || 1) >= 1.15) return { gorus: 68, bakY: 8.2 };
  if ((a.kat || 1) >= 2 || (a.yelkenOlcek || 1) > 1.18) return { gorus: 54, bakY: 6.2 };
  if (a.direkTip === '1') return { gorus: 40, bakY: 4.1 };
  if (a.direkTip === '2') return { gorus: 43, bakY: 4.5 };
  return { gorus: 47, bakY: 5.0 };
}

// ---- Envanter & Ekipman ----
let boyaAgTm = 0;
const gecerliOyuncuMuh = gecerliGulle;
// Seçim, stok ve bitiş yazıları tek yerden
const GULLE_YAZI = {
  demir: { ad: '● Standart Demir Gülle', renk: '#ffe088' },
  kar: { ad: '❄️ Kar Güllesi', biten: '❄️ Kar Güllen', etki: '+%50 Boyut · +%8 Buz Hasarı · Yavaşlatma', renk: '#8eeaff' },
  kor: { ad: '🔥 Kor Güllesi', biten: '🔥 Kor Güllen', etki: '+%8 Hasar · 5 sn Yangın · Yanan gemi tamir olamaz', renk: '#ffa866' },
  firtina: { ad: '⚡ Fırtına Çağıran', biten: '⚡ Fırtına Çağıran', etki: '+%8 Hasar · İlk 3 salvonun %10’u birikir, 4. salvoda patlar', renk: '#a9d4ff' },
  havai: { ad: '💥 Havai Fişek Güllesi', biten: '💥 Havai Fişek Güllen', etki: '+%8 Hasar', renk: '#ff8a7c' }
};
const gulleSecimBildir = (tur, fiil, stok = null) => {
  const y = GULLE_YAZI[tur], ek = [y.etki, stok === null ? '' : `Stok: ${stok}`].filter(Boolean).join(' · ');
  ganimetBildir(`${y.ad} ${fiil}${ek ? ` (${ek})` : ''}`, y.renk);
};
const gulleYokBildir = tur => ganimetBildir(`${GULLE_YAZI[tur].biten} yok! Buzul Kraliyet Tersanesi → İkmal bölümünden alabilirsin.`, GULLE_YAZI[tur].renk);
const gulleBittiBildir = tur => ganimetBildir(`${GULLE_YAZI[tur].biten} tükendi — Standart Demir Gülle'ye geçildi.`, tur === 'kar' ? '#bfefff' : GULLE_YAZI[tur].renk);
// Açılışta ilk gemi kurulana kadar envanterin eski yelken kaydı hiçbir gemiye yazılmaz (envanterKur bunu erken çağırır).
let gemiKuruldu = false;
const env = envanterKur({
  profil,
  limandaMi: () => (Number(profil?.veri?.kanunsuzBitisMs) || 0) <= Date.now() && limanda(oyuncu.x, oyuncu.z),
  ekonomiGuncelle: () => { ekonomiUiGuncelle(); tersane?.ciz(); },
  kartDegisti: () => { ozellikleriUygula(); durumSimdiYolla(); },
  marketGuverteAc: () => { tersane?.acKapa?.(true, 'guverte'); },
  marketYelkenAc: () => { tersane?.acKapa?.(true, 'yelken'); },
  kazanAc: () => { kaptanKart?.kazanAc?.(); },
  aktifMuhimmatAl: () => oyuncu.muhimmat,
  barutAktifAl: () => etkinBarutAktifMi(),
  barutDegistir: () => barutAcKapa(),
  muhimmatSec: tur => {
    const hedefTur = gecerliOyuncuMuh(tur);
    if (hedefTur !== 'demir' && (profil.veri.cephane[hedefTur] || 0) <= 0) { gulleYokBildir(hedefTur); return; }
    oyuncu.muhimmat = hedefTur;
    ekonomiUiGuncelle();
    otoSaldiriSunucuSenkron();
    ses.esyaSec('sec');
    gulleSecimBildir(hedefTur, 'kuşanıldı');
  },
  yelkenTakildi(esya, ilk) {
    yelkenFloatUygula(esya);
    gemiYelkeniHatirla(esya);
    const aktM = GEMI_MODELLERI.find(x => x.id === (profil.veri.gemiModeli || 'korvet')) || GEMI_MODELLERI[0];
    const hedefBoya = gecerliAnaGemiBoyasiAl(aktM, esya);
    if (hedefBoya) govdeBoyaUygula(hedefBoya);
    if (!ilk) {
      ses.yelkenTak();
      bildirim = 'Yelken takıldı: ' + esya.ad + ' (%' + Math.round(esya.float * 100) + ')';
      bildirimSure = 2.2;
      gemiPortre.guncelle(portreAyar());
      durumSimdiYolla();
    }
  },
  govdeTakildi(boya, ilk) {
    govdeBoyaUygula(boya);
    // Gövde boyası değişiminde ağa 180ms sonra tek paket gider (tüm çevrimiçi kaptanlar aynı rengi anında görür)
    clearTimeout(boyaAgTm);
    boyaAgTm = setTimeout(durumSimdiYolla, 180);
    if (!ilk) {
      ses.yelkenTak();
      bildirim = 'Gövde boyandı: ' + boya.ad;
      bildirimSure = 2.2;
      gemiPortre.guncelle(portreAyar());
      durumSimdiYolla();
    }
  },
  portreGuncelle: () => { portreKirli = false; gemiPortre.guncelle(portreAyar()); },
  bordalarDegisti(stat, ilk) {
    oyuncu.bordaStat = { sol: stat.sol, sag: stat.sag, on: stat.on, gruplar: stat.gruplar };
    oyuncu.hizYuzde = stat.hizYuzde;
    oyuncu.donusYuzde = stat.donusYuzde || 0;
    if (!ilk) {
      ses.yelkenTak();
      const maxM = gemiMaxTopMenzili(oyuncu);
      bildirim = v2SpaceAktifMi() && stat.gruplar
        ? `Toplar güncellendi · ${stat.gruplar.toplamAdet} Top · Maks. Menzil ${maxM}m`
        : `Borda güncellendi · Sol ${stat.sol.adet}/${stat.sol.kapasite} · Sağ ${stat.sag.adet}/${stat.sag.kapasite} · Ön ${stat.on.adet}/${stat.on.kapasite} · Hız +%${stat.hizYuzde}`;
      bildirimSure = 2.4;
      durumSimdiYolla();
      egitim?.olay('borda_degisti');
    }
  },
  zipkinTakildi(zipEsya, ilk) {
    oyuncu.zipkinGuc = zipEsya.zipkinGuc;
    oyuncu.zipkinMenzil = zipEsya.menzil || AYAR.zipkinMenzil;
    oyuncu.zipkinDolumC = zipEsya.dolumC || 1;
    oyuncu.zipkinKritik = zipEsya.kritik || 5;
    oyuncu.zipkinZirhDelme = zipEsya.zirhDelme || 0;
    if (!ilk) {
      ses.yelkenTak();
      bildirim = `Zıpkın takıldı: ${zipEsya.ad} (Güç ${zipEsya.zipkinGuc}, Menzil ${oyuncu.zipkinMenzil}m)`;
      bildirimSure = 2.2;
    }
  },
  sesDusen: () => ses.satinAl(),
  sesTak: () => ses.esyaSec('demir'),
  ganimetBildir,
  canvasEl: cv
});

// ---- Faz 3+4 (v3.0.0): 20 Hz Colyseus Sunucu-Yetkili Ortak Dünya & Anlık PvP! ----
const uzakOyuncular = new Map(); // id -> { id, ad, pvp: true, s, tx, tz, th, tv, gemiModeli, yelken, yelkenPaket, yelkenFloat, mesh, halka, can, kalkan }
const sunucuBen = { x: LIMAN.baslangic.x, z: LIMAN.baslangic.z, h: LIMAN.baslangic.h, v: 0, yas: 0, hazir: false };
const sonVuruslar = []; // { x, z, t } — isabet eden görsel mermilerde çift su sıçramasını önler
let tersane = null;
let skiller = null;

function sunucuSandikEkle(sd) {
  if (!sd || sandiklar.some(x => x.sunucuId === sd.id)) return;
  const mesh = sandikYap(!!sd.nadir);
  mesh.position.set(sd.x, dalga(sd.x, sd.z, T) + .2, sd.z);
  S.add(mesh);
  sandiklar.push({ sunucuId: sd.id, x: sd.x, z: sd.z, mesh, altin: sd.altin, inci: sd.inci, xp: sd.xp, nadir: !!sd.nadir, omur: 65, cekiliyor: false });
}

function sunucuFiciEkle(f) {
  if (!f || ficilar.some(x => x.sunucuId === f.id)) return;
  const mesh = ficiYap();
  mesh.position.set(f.x, dalga(f.x, f.z, T) + .2, f.z);
  S.add(mesh);
  ficilar.push({ sunucuId: f.id, x: f.x, z: f.z, omur: AYAR.ficiOmur, hazir: f.hazir ?? 1, sahip: f.sahipId, mesh });
}

function temizGemiAdi(hamAd, aileId = '', kademe = 1) {
  const kAd = aileId ? (aileKademeBul(aileId, kademe)?.ad || '') : '';
  const baz = String(hamAd || '').trim();
  const secilen = (!baz || baz === 'KORSAN GEMİSİ' || /^SV\.?\s*\d+$/i.test(baz)) ? (kAd || baz || 'Korsan Gemisi') : baz;
  return secilen.replace(/^SV\.?\s*\d+\s*[·\-:]?\s*/i, '').trim() || 'Korsan Gemisi';
}

function sunucuNpcEkle(sn) {
  if (!sn || !sn.id) return;
  const tamAd = temizGemiAdi(sn.ad, sn.aileId, sn.kademe || 1);
  const d = dusmanById.get(sn.id);
  if (d) {
    d.offlineOnly = false;
    const yeniAile = sn.aileId !== undefined ? (sn.aileId || '') : (d.aileId || '');
    const yeniKademe = sn.kademe !== undefined ? (sn.kademe || 1) : (d.kademe || 1);
    const yeniOlcek = sn.olcek || d.s.gemiOlcek || 1;
    const yeniZafer = sn.zafer !== undefined ? (sn.zafer || 0) : (d.zafer || 0);
    const yeniRutbe = sn.rutbe !== undefined ? (sn.rutbe || 0) : (d.rutbe || 0);
    const aileDegisti = yeniAile !== d.aileId;
    const kademeDegisti = yeniKademe !== d.kademe;

    d.aileId = yeniAile;
    d.kademe = yeniKademe;
    d.zafer = yeniZafer;
    d.rutbe = yeniRutbe;
    if (sn.tip) d.s.tip = sn.tip;
    if (sn.sv) d.s.sv = sn.sv;
    if (d.kule && kademeDegisti) { d.s.kademe = yeniKademe; d.can.adAyarla?.(kuleEtiketi(yeniKademe)); }

    // Aile içi sınıf terfisi (veya yeniden doğuşta başlangıç sınıfına dönüş): 3D gemi anında yeni kademenin gövde/yelkenine geçer!
    if (yeniAile && (kademeDegisti || aileDegisti) && d.s.tip !== 'boss' && d.s.tip !== 'kraken') {
      const eskiGor = d.mesh.visible;
      const eskiPos = d.mesh.position.clone();
      const eskiRot = d.mesh.rotation.clone();
      S.remove(d.mesh);
      gemiKaynakTemizle(d.mesh);
      d.mesh = aileNpcGemisi(ana, yeniAile, yeniKademe, yeniOlcek, donmusEslikciMi(sn.id));
      d.mesh.position.copy(eskiPos);
      d.mesh.rotation.copy(eskiRot);
      d.mesh.visible = eskiGor;
      S.add(d.mesh);
      dokulariHazirla(d.mesh);
      d.s.kademe = yeniKademe;
    }

    if (Math.abs(yeniOlcek - (d.s.gemiOlcek || 1)) > 0.002) {
      d.s.gemiOlcek = yeniOlcek;
      if (d.s.tip !== 'kraken') {
        d.mesh.scale.setScalar(yeniOlcek);
        d.halka.scale.setScalar(yeniOlcek);
      }
    }

    if (tamAd && tamAd !== d.ad) {
      d.ad = tamAd;
      d.can.adAyarla?.(tamAd);
    }
    if (sn.maxHp && sn.maxHp !== d.s.maxHp) { d.s.maxHp = sn.maxHp; d.can.maxCanAyarla?.(sn.maxHp); }
    d.can.npcRutbeAyarla?.(yeniZafer, yeniRutbe, yeniAile);
    if (yeniAile) aileNpcRutbeGuncelle(d.mesh, yeniAile, yeniRutbe);

    const kart = dusmanKartlar.get(d);
    const hkAd = kart?.el?.querySelector?.('.hk-ad');
    if (hkAd) {
      const yildiz = yeniZafer > 0 ? npcRutbeBilgi(yeniZafer, yeniAile).yildiz : '';
      hkAd.textContent = yildiz ? `${yildiz} ${d.ad}` : d.ad;
    }
    return;
  }
  const bekleyen = npcKuyruk.get(sn.id);
  if (bekleyen) bekleyen.sn = sn; else npcKuyruk.set(sn.id, { sn, konum: null });
}

// Yeni odaya girince sunucu ~20 NPC'yi tek pakette yollar: kare başına 1 gemi kurulur ve dokuları GPU'ya alınır (toplu kurulum donma yapıyordu)
const npcKuyruk = new Map(); // id → { sn, konum: son AOI satırı }
const DOKU_ALANLARI = ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap'];
function dokulariHazirla(mesh) {
  mesh.traverse(o => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      for (const ad of DOKU_ALANLARI) if (m?.[ad]?.image) R.initTexture(m[ad]);
    }
  });
}
// Kuzey filosunun yelken/gövde dokularını geçiş anından önce hazırlar (ilk yelken yüklemesi tek başına ~28 ms)
const gemiIsitTemizle = m => { dokulariHazirla(m); gemiKaynakTemizle(m); };
const kuzeyGemileriIsit = () => [1, 2, 3].forEach(k => gemiIsitTemizle(aileNpcGemisi(ana, 'kuzey_filo', k)));
const HARITA_AILELERI = { cam: ['sis_kurtlari'], baharat: ['altin_kervan'], karayip: ['kara_fener'], cin: ['yesim_nobet'], abis: ['batik_tac'], endulus: ['herkul_sutunlari'], misir: ['apofis_filosu'], afrika: ['anansi_kardesligi'], sibirya: ['mamut_disi'], kanada: ['lanetli_kurkculer'], muson: ['muson_kaplanlari'], japonya: ['dokuz_kuyruk'], avustralya: ['guneyin_disleri'], map1: ['lotus', 'kizilbas'] };
// Gemi kalıpları yükleme ve geçiş perdesinde kurulur, denizde takılma olmaz
const haritaAileleriIsit = h => HARITA_AILELERI[h]?.forEach(id => aileBul(id).kademeler.forEach(k => gemiIsitTemizle(aileNpcGemisi(ana, id, k.kademe))));
const santoriniGemileriIsit = () => [1, 2, 3, 4].forEach(k => gemiIsitTemizle(aileNpcGemisi(ana, 'santorini_filo', k)));
// Ailelerin saldırı işaretleri (çevrimiçi ve çevrimdışı aynı): davul, boru, kızaran fener
function aileIsareti(d) {
  const s = d.s, fitil = s.fitil || 0, onceki = d.isaretFitil || 0;
  if (fitil > 1 && onceki <= 1) ses.npcDavul(sesG(s.x, s.z));
  if (fitil > 0 && onceki <= 0) {
    if (d.aileId === 'sis_kurtlari' && T - (d.isaretAtesT ?? -99) > 20) ses.npcBoru(sesG(s.x, s.z));
    d.isaretAtesT = T;
  }
  d.isaretFitil = fitil;
  if (d.aileId !== 'kara_fener') return;
  if (s.hp > 0 && s.hp < (d.isaretCan ?? s.hp)) d.korBitis = T + 25;
  d.isaretCan = s.hp;
  const kor = s.hp > 0 && T < (d.korBitis || 0);
  if (kor === !!d.korFener) return;
  d.korFener = kor;
  feneriKizart(d.mesh, kor);
  if (kor && d.kademe === 1) ses.npcBoru(sesG(s.x, s.z));
}
function npcKuyrukIsle() {
  if (!npcKuyruk.size) return;
  const [id, { sn, konum }] = npcKuyruk.entries().next().value;
  npcKuyruk.delete(id);
  sunucuNpcKur(sn);
  if (konum) sunucuNpcUygula(konum, true);
}

function sunucuNpcKur(sn) {
  const tamAd = temizGemiAdi(sn.ad, sn.aileId, sn.kademe || 1);
  const d = npcNesneKur({
    id: sn.id,
    ad: tamAd,
    tip: sn.tip || 'korsan',
    maxHp: sn.maxHp || 100,
    aileId: sn.aileId || '',
    kademe: sn.kademe || 1,
    sv: sn.sv || 1,
    olcek: sn.olcek || 1,
    zafer: sn.zafer || 0,
    rutbe: sn.rutbe || 0,
    sahipId: sn.sahipId || '',
    offlineOnly: false
  }, dusmanlar.length * 1.13);
  d.aoiAktif = false;
  d.mesh.visible = false;
  d.halka.visible = false;
  d.can.s.visible = false;
  d.kalkan.m.visible = false;
  dusmanlar.push(d);
  dusmanById.set(d.id, d);
  if (d.s.tip === 'boss') bossDusman = d;
  dokulariHazirla(d.mesh);
}

function sunucuNpcSil(id) {
  npcKuyruk.delete(id);
  const d = dusmanById.get(id);
  if (!d) return;
  if (isaretDusman === d) isaretDusman = null;
  if (bossDusman === d) bossDusman = null;
  fx.kurdeleSil?.(d.s);
  korFx.sondur(d.s);
  firtinaFx.sondur(d.s);
  havaiFx.sondur(d.s);
  gulleHavuz.kaynakTemizle(d);
  d.can.sil?.();
  d.kalkan?.sil?.();
  const kart = dusmanKartlar.get(d);
  if (kart) {
    if (kart.el.parentNode) kart.el.remove();
    dusmanKartlar.delete(d);
  }
  d.kule?.sil();
  S.remove(d.mesh);
  gemiKaynakTemizle(d.mesh);
  gemiHalkasiSil(S, d.halka);
  S.remove(d.can.s);
  d.ruhKontur?.temizle?.();
  d.ruhEfekt?.temizle?.();
  dusmanById.delete(id);
  const idx = dusmanlar.indexOf(d);
  if (idx >= 0) dusmanlar.splice(idx, 1);
}

function sunucuNpcUygula(sn, aninda = false) {
  const d = dusmanById.get(sn.id);
  if (!d) {
    const bekleyen = npcKuyruk.get(sn.id);
    if (bekleyen) bekleyen.konum = sn;
    return;
  }
  const simdiMs = performance.now();
  const oncekiHp = d.s.hp;
  const ilkGiris = !d.aoiAktif;
  d.aoiAktif = true;
  if (!ilkGiris && d.paketT && d.sonSunucuH !== undefined) {
    const pDt = (simdiMs - d.paketT) / 1000;
    if (pDt > 0.015 && pDt < 0.35) {
      const dh = Math.atan2(Math.sin(sn.h - d.sonSunucuH), Math.cos(sn.h - d.sonSunucuH));
      const hamOmega = Math.max(-1.8, Math.min(1.8, dh / pDt));
      d.tOmega = (d.tOmega || 0) * 0.35 + hamOmega * 0.65;
    } else {
      d.tOmega = 0;
    }
  } else {
    d.tOmega = 0;
  }
  d.paketT = simdiMs;
  d.paketYas = 0;
  d.sonSunucuH = sn.h;
  d.tx = sn.x; d.tz = sn.z; d.th = sn.h; d.tv = sn.v || 0;
  d.s.hp = sn.hp; d.s.sh = sn.sh || 0; d.s.fitil = sn.fitil || 0;
  const snDead = sn.dead || 0;
  if (sn.hp > 0 || snDead === 0 || ilkGiris || aninda || Math.abs(snDead - (d.s.dead || 0)) > .25) {
    d.s.dead = snDead;
  }
  const uzak = Math.hypot(sn.x - d.s.x, sn.z - d.s.z);
  if (aninda || ilkGiris || uzak > 38 || (oncekiHp <= 0 && sn.hp > 0)) {
    d.s.x = sn.x; d.s.z = sn.z; d.s.h = sn.h; d.s.v = sn.v || 0;
  }
  if (oncekiHp <= 0 && sn.hp > 0) { korFx.sondur(d.s); firtinaFx.sondur(d.s); havaiFx.sondur(d.s); d.can.ciz(1); }
  if (d.ruhEfekt && oncekiHp > 0 && sn.hp <= 0) {
    d.ruhEfekt.ruhBatisBaslat(d.ruhKayit, d.ruhKontur);
  }
}

function topOzet(t) {
  if (!t) return null;
  return {
    sv: t.sv || 1,
    ozelTip: t.ozelTip || '',
    gelisimSv: t.gelisimSv || 1,
    para: t.para || 'altin',
    ad: t.ad || '',
    canCalma: 0,
    zirhDelme: t.zirhDelme || 0,
    ozellik: null
  };
}

// Gövde boyasını ağ için kısa koda çevirir: "bitis|#govde|#guverte|#serit".
// Özel tasarım gemilerde her zaman boş (gövde modelin kendi boyası). Kral Katili sancağı diğer gemilerde zırh boyası verir.
function gemiBoyaKodu(model, yelkenEsya = env?.takili?.yelken) {
  if (!model || model.koleksiyon || model.kuzeyOzel) return '';
  if (cellatSancagiTakiliMi(yelkenEsya)) return 'zirhli|#16181d|#434852|#7d1218';
  if (!govdeBoyanabilirMi(model)) return '';
  const b = profil.veri.elitGovdeBoya;
  if (!b) return '';
  const hex = v => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : null);
  const g = hex(b.govde), d = hex(b.guverte), s = hex(b.serit || b.susleme);
  if (!g || !d || !s) return '';
  return `${['eskitme', 'lake', 'zirhli'].includes(b.bitis) ? b.bitis : 'zirhli'}|${g}|${d}|${s}`;
}
function elitBoyaKodu() {
  return gemiBoyaKodu(GEMI_MODELLERI.find(x => x.id === (profil.veri.gemiModeli || 'korvet')));
}

let ticaretSistemi = null;
function ekipmanPaketi() {
  const tk = env?.takili || {};
  const aktifYel = tk.yelken;
  const kargo = ticaretSistemi?.kargoDurumAl?.() || { dolu: 0, hizCarpan: 1 };
  return {
    harita: aktifHaritaId,
    kargoHizC: kargo.hizCarpan,
    kargoDolu: kargo.dolu,
    kargoIlgi: kargo.ilgi,
    ...ticaretSistemi?.korumaPaketi(),
    ticariItibar: Math.max(0, Math.floor(Number(profil.veri.ticaret?.itibar) || 0)),
    ticaretSefer: Math.max(0, Math.floor(Number(profil.veri.ticaret?.tamamlanan) || 0)),
    rutbeSv: profil.rutbeBilgiAl?.()?.sv || 1,
    muhafizAcik: profil.veri.ticaret?.muhafizAcik !== false,
    muhafizPay: profil.veri.ticaret?.muhafizPay ?? 5,
    kurtarilanKervan: Math.max(0, Math.floor(Number(profil.veri.ticaret?.kurtarilanKervan) || 0)),
    acikOcUyeNolar: kanDavasiAcikUyeNolar(profil.veri.kanDavasi),
    buzTaci: !!profil.veri.buzTaci,
    ad: profil.veri.ad,
    seviye: profil.veri.seviye,
    batirilan: profil.veri.batirilan,
    pvpBatirilan: profil.veri.pvpBatirilan || 0,
    kralKatiliPuan: profil.veri.kralKatiliPuan || 0,
    seciliRozet: profil.veri.seciliRozet || '',
    korsanNami: profil.veri.korsanNami || 0,
    aileKesilen: profil.veri.aileKesilen || { lotus: 0, uzak_dogu: 0, kizilbas: 0 },
    aileItibar: aileItibarTemizle(profil.veri.aileItibar),
    kanunsuzBitisMs: Math.max(0, Number(profil.veri.kanunsuzBitisMs) || 0),
    skiller: profil.veri.skiller || { '0': 1 },
    guverteler: profil.veri.guverteler || Array(GUVERTE_SAYISI).fill(0),
    ozellikSlotlari: profil.veri.ozellikSlotlari || [null, null, null],
    kartSistemi: aktifKartPaketiAl(profil),
    gemiModeli: profil.veri.gemiModeli || 'korvet',
    barutAktif: etkinBarutAktifMi(),
    yelken: aktifYel?.temelRenk || '#dfd4bc',
    yelkenPaket: aktifYel?.gorselId || '',
    yelkenFloat: aktifYel?.float ?? .22,
    govde: tk.govde?.govde || '#6a3c1d',
    govdeBoya: elitBoyaKodu(),
    yelkenSpec: aktifYel ? {
      gorselId: aktifYel.gorselId || '',
      para: aktifYel.para || 'altin',
      sv: aktifYel.sv || 1,
      float: aktifYel.float ?? .22
    } : null,
    bordalar: {
      sol: (tk.solToplar || []).filter(Boolean).map(topOzet),
      sag: (tk.sagToplar || []).filter(Boolean).map(topOzet),
      on: (tk.onToplar || []).filter(Boolean).map(topOzet)
    }
  };
}

let ag = null;
let benimGrupId = '';
const grupPanelEl = document.getElementById('grup-panel');
const grupDavetKutuEl = document.getElementById('grup-davet-kutu');
let bekleyenDavet = null; // { gonderenId, gonderenAd }

function dostUzakKaptanMi(u) {
  if (!u) return false;
  if (benimGrupId && u.grupId && u.grupId === benimGrupId) return true;
  if (u.filoId && filoPanel?.dostFiloMu?.(u.filoId)) return true;
  return false;
}

function filoIliskileriYenile() {
  for (const u of uzakOyuncular.values()) {
    const iliski = u.filoId ? (filoPanel?.iliskiDurumu?.(u.filoId) || 'tarafsiz') : 'tarafsiz';
    u.filoIliski = iliski;
    u.can?.filoIliskiAyarla?.(iliski);
    if (isaretDusman === u && dostUzakKaptanMi(u)) {
      isaretDusman = null;
      spaceSaldiriKapat();
    }
  }
}

function grupDurumYenile() {
  oyuncuG.can.grupAyarla?.(!!benimGrupId);
  for (const u of uzakOyuncular.values()) {
    const ayni = !!(benimGrupId && u.grupId && u.grupId === benimGrupId);
    u.ayniGrup = ayni;
    u.can.grupAyarla?.(ayni);
  }
  filoIliskileriYenile();
  grupPanelCiz();
}

function grupDavetKutuCiz() {
  if (!grupDavetKutuEl) return;
  if (!bekleyenDavet) { grupDavetKutuEl.innerHTML = ''; return; }
  const d = bekleyenDavet;
  grupDavetKutuEl.innerHTML = `<div class="grup-kart davet">
    <div class="grup-baslik"><span>🤝 Grup Daveti Geldi</span></div>
    <div class="grup-alt-not"><b>${d.gonderenAd}</b> seni grubuna davet ediyor${d.deniz ? ` (${d.deniz})` : ''}. ${d.deniz ? 'Kabul edersen aynı denize gelince grup kurulur; ' : 'Kabul edersen '}NPC ödülleri eşit bölünür!</div>
    <div class="grup-btn-satir">
      <button class="grup-btn" id="btn-grup-kabul">✓ Kabul Et</button>
      <button class="grup-btn red" id="btn-grup-red">✕ Reddet</button>
    </div>
  </div>`;
  grupDavetKutuEl.querySelector('#btn-grup-kabul')?.addEventListener('click', () => {
    ag?.grupCevapYolla(d.gonderenId, true);
    bekleyenDavet = null; grupDavetKutuCiz();
  });
  grupDavetKutuEl.querySelector('#btn-grup-red')?.addEventListener('click', () => {
    ag?.grupCevapYolla(d.gonderenId, false);
    bekleyenDavet = null; grupDavetKutuCiz();
  });
}

function gorunurKaptanlariAl() {
  if (!ag?.bagli) return [];
  const profilHarita = new Map(ag.profiller.map(p => [p.id, p]));
  const sonuc = [];
  for (const u of uzakOyuncular.values()) {
    if (!u.aoiAktif || !u.mesh.visible) continue;
    const pr = profilHarita.get(u.id);
    sonuc.push({
      id: u.id,
      ad: u.ad || pr?.ad || 'Kaptan',
      seviye: Number(pr?.seviye || 1),
      filoKisaltma: u.filoKisaltma || pr?.filoKisaltma || '',
      mesafe: Math.hypot(u.s.x - oyuncu.x, u.s.z - oyuncu.z)
    });
  }
  sonuc.sort((a, b) => a.mesafe - b.mesafe);
  return sonuc;
}

let sonGrupPanelImza = '';
function grupPanelCiz() {
  if (!grupPanelEl) return;
  if (!ag?.bagli || uzakOyuncular.size === 0) {
    if (sonGrupPanelImza !== '') { sonGrupPanelImza = ''; grupPanelEl.innerHTML = ''; }
    return;
  }
  const filoDavetAcik = !!filoPanel?.davetAcikMi;
  const grupUyeleri = [];
  const disKaptanlar = [];
  for (const u of uzakOyuncular.values()) {
    if (u.ayniGrup) grupUyeleri.push(u);
    else if (u.aoiAktif && u.mesh.visible) disKaptanlar.push(u);
  }
  // 100 oyunculu odalarda sol paneli tıkamamak için görünür alandaki en yakın 6 kaptanı göster
  if (disKaptanlar.length > 1) {
    disKaptanlar.sort((a, b) =>
      ((a.s.x - oyuncu.x) ** 2 + (a.s.z - oyuncu.z) ** 2) - ((b.s.x - oyuncu.x) ** 2 + (b.s.z - oyuncu.z) ** 2)
    );
  }
  const gosterDis = disKaptanlar.slice(0, 6);
  const filoBtnImza = u => (filoDavetAcik && !u.filoKisaltma ? (filoPanel.davetGonderildiMi(u.id) ? 'g' : 'a') : '0');
  const imza = `${benimGrupId}|${filoDavetAcik ? 1 : 0}|${grupUyeleri.map(u => `${u.id}:${Math.ceil(u.s.hp)}:${filoBtnImza(u)}`).join(',')}|${Math.ceil(oyuncu.hp)}|${gosterDis.map(u => `${u.id}:${u.ad}:${filoBtnImza(u)}`).join(',')}|${disKaptanlar.length}`;
  if (imza === sonGrupPanelImza) return;
  sonGrupPanelImza = imza;

  const escAd = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const filoBtnHtml = u => {
    if (!filoDavetAcik || u.filoKisaltma) return '';
    const yollandi = filoPanel.davetGonderildiMi(u.id);
    return `<button class="grup-btn filo" data-filo-davet="${escAd(u.id)}"${yollandi ? ' disabled' : ''}>${yollandi ? 'Gönderildi' : '🛡 Filo'}</button>`;
  };

  let html = '';
  if (benimGrupId && grupUyeleri.length > 0) {
    const toplam = grupUyeleri.length + 1;
    const uyeSatirlar = grupUyeleri.map(u => {
      const fBtn = u.aoiAktif && u.mesh.visible ? filoBtnHtml(u) : '';
      return `
      <div class="grup-satir">
        <span class="grup-satir-ad"><span class="grup-nokta"></span>${escAd(u.ad)}</span>
        ${fBtn}
      </div>`;
    }).join('');
    html += `<div class="grup-kart">
      <div class="grup-baslik">
        <span>🤝 Grup (${toplam} Kaptan)</span>
        <button class="grup-btn red kucuk" id="btn-grup-ayril">Ayrıl</button>
      </div>
      <div class="grup-alt-not">NPC ödülleri <b>${toplam} üyeye eşit</b> bölünür · Dost ateşi kapalı</div>
      <div class="grup-satir">
        <span class="grup-satir-ad"><span class="grup-nokta"></span>${escAd(profil.veri.ad)} (Sen)</span>
      </div>
      ${uyeSatirlar}
    </div>`;
  }

  if (gosterDis.length > 0) {
    const satirlar = gosterDis.map(u => {
      const fBtn = filoBtnHtml(u);
      return `
      <div class="grup-satir">
        <span class="grup-satir-ad"><span class="grup-nokta acik"></span>${escAd(u.ad)}</span>
        <span class="grup-btn-ikili">
          ${fBtn}
          <button class="grup-btn" data-grup-davet="${escAd(u.id)}">🤝 Grup</button>
        </span>
      </div>`;
    }).join('');
    const fazlaNot = disKaptanlar.length > 6 ? `<div class="grup-alt-not" style="margin:4px 0 0">+${disKaptanlar.length - 6} görünür kaptan daha</div>` : '';
    html += `<div class="grup-kart">
      <div class="grup-baslik"><span>⚓ Görünür Kaptanlar</span></div>
      ${satirlar}${fazlaNot}
    </div>`;
  }

  grupPanelEl.innerHTML = html;
  grupPanelEl.querySelector('#btn-grup-ayril')?.addEventListener('click', () => ag?.grupAyrilYolla());
  grupPanelEl.querySelectorAll('[data-grup-davet]').forEach(btn => {
    btn.addEventListener('click', () => ag?.grupDavetYolla(btn.dataset.grupDavet));
  });
  grupPanelEl.querySelectorAll('[data-filo-davet]').forEach(btn => {
    btn.addEventListener('click', () => filoPanel.davetEt(btn.dataset.filoDavet));
  });
}

let pvpLiderId = '';
let benimPvpSeri = 0;
let yerelTestPvpSeri = 0;

function pvpLiderEtiketleriYenile() {
  const kendiGosterilen = yerelTestPvpSeri > 0
    ? yerelTestPvpSeri
    : (ag?.bagli && pvpLiderId && pvpLiderId === ag.id && benimPvpSeri >= 1 ? benimPvpSeri : 0);
  oyuncuG.can.pvpSeriAyarla?.(kendiGosterilen);
  const kendiRutbeSv = profil.rutbeBilgiAl?.()?.sv || 1;
  oyuncuG.can.rutbeAyarla?.(kendiRutbeSv);
  gemiHalkaRutbeAyarla(S, oyuncuG.halka, kendiRutbeSv);
  const aktifRef = ticaretSistemi?.aktifRefakatAl?.();
  oyuncuG.can.muhafizKalkanAyarla?.(!!aktifRef);
  const benimProfil = (ag?.profiller || []).find(p => p.id === ag?.id);
  const benimAnahtar = benimProfil?.uyeNo || (ag?.id ? `id:${ag.id}` : '');
  for (const [, u] of uzakOyuncular) {
    const seri = (pvpLiderId && u.id === pvpLiderId && (u.pvpSeri || 0) >= 1) ? u.pvpSeri : 0;
    u.can.pvpSeriAyarla?.(seri);
    u.can.araniyorAyarla?.(u.kanunsuz);
    u.can.rutbeAyarla?.(u.rutbeSv || 1);
    gemiHalkaRutbeAyarla(S, u.halka, u.rutbeSv || 1);
    u.can.ocHedefiAyarla?.(kanDavasiAcikHedefMi(profil.veri.kanDavasi, { uyeNo: u.uyeNo, ad: u.ad }));
    u.can.muhafizKalkanAyarla?.(!!u.refakatTuccarNo);
    const uAnahtar = u.uyeNo || `id:${u.id}`;
    u.refakatBag = !!(
      (benimAnahtar && u.refakatTuccarNo && u.refakatTuccarNo === benimAnahtar) ||
      (aktifRef?.tuccarNo && (aktifRef.tuccarNo === uAnahtar || aktifRef.tuccarNo === u.id))
    );
  }
}

let egitim = null;
const filoPanel = filoPanelKur({
  profil,
  ada: filoAda,
  env,
  agAl: () => ag,
  gorunurKaptanlarAl: gorunurKaptanlariAl,
  digerPanelleriKapat: () => { env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); dunyaAtlas?.kapat?.(); kralKatiliLonca.kapat(); kaptanProfil?.kapat?.(); ayarlarAcKapa(false); },
  ekonomiGuncelle: () => { ekonomiUiGuncelle(); tersane?.ciz?.(); },
  aktifHaritaAl: () => aktifHaritaId,
  oyuncuKonumAl: () => ({ x: oyuncu.x, z: oyuncu.z }),
  onKusatmaRota: (x, z, ad) => {
    hedef = new THREE.Vector3(x, 0, z);
    if (ag?.bagli) ag.rotaYolla(x, z, false);
    ganimetBildir(`⚔️ Kuşatma rotası çizildi: ${ad}`, '#ffd56b');
  },
  onDurumDegisti: () => {
    filoIliskileriYenile(); grupPanelCiz(); kaptanProfil?.yenile?.(); adaDurumUygula();
    // Tek oyunculuda sunucu plakayı yollamaz: kendi filo kısaltması kayıtlı kopyadan gösterilir
    if (!ag?.bagli) { const k = profil.veri.filoKopya; oyuncuG?.can?.filoAyarla?.(k?.kisaltma || '', k?.renk || ''); }
  },
  onBasvuruYapildi: () => egitim?.olay('filo_basvuru'),
  gemiDegisti: (m, ilk) => { gemiModeliUygula(m, ilk); ekonomiUiGuncelle(); durumSimdiYolla(); },
  gemiPortreleriAl: () => (typeof gemiKatalogPortreleri !== 'undefined' ? gemiKatalogPortreleri : null),
  onKacakciAc: () => { if (katalogKirli) gemiKatalogTazele(); },
  bildir: ganimetBildir,
  ses
});
if (profil.veri.filoKopya) oyuncuG.can?.filoAyarla?.(profil.veri.filoKopya.kisaltma || '', profil.veri.filoKopya.renk || '');

const kaptanProfil = kaptanProfilKur({
  profil,
  digerPanelleriKapat: () => { env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); dunyaAtlas?.kapat?.(); kralKatiliLonca.kapat(); filoPanel.kapat(); ayarlarAcKapa(false); },
  filoBilgiAl: () => profil.veri.filoKopya || null,
  ses
});

const yeminModal = yeminSecimModalKur({
  profil,
  onMuhurlendi: () => {
    ozellikleriUygula();
    kaptanKart?.yenile?.();
    durumSimdiYolla();
    egitim?.olay('yemin_secildi');
  },
  ses
});

const kaptanKart = kaptanKartModallariKur({
  profil,
  digerPanelleriKapat: () => { env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); dunyaAtlas?.kapat?.(); kralKatiliLonca.kapat(); filoPanel.kapat(); kaptanProfil?.kapat?.(); ayarlarAcKapa(false); },
  onDegisti: () => { ozellikleriUygula(); durumSimdiYolla(); },
  onEkonomi: () => { ekonomiUiGuncelle(); tersane?.ciz?.(); },
  onTopVer: top => env.esyaEkle(top, true),
  onMuhurlendi: () => { egitim?.olay('yemin_secildi'); },
  gemiResimAl: gid => (typeof gemiKatalogPortreleri !== 'undefined' && gemiKatalogPortreleri?.[gid || profil.veri.gemiModeli]) || '',
  onYeminSec: () => { kaptanKart.kapat(); yeminModal.ac(false); },
  onYetenekAc: () => {
    tersane.acKapa(false); env.acKapa(false); dunyaAtlas?.kapat?.(); kralKatiliLonca?.kapat?.(); filoPanel?.kapat?.(); ayarlarAcKapa(false);
    skiller.acKapa(true);
    ses.esyaSec('panel');
  },
  ses,
  bildir: ganimetBildir
});

const sohbet = sohbetKur({ agAl: () => ag, cv });

function durumSimdiYolla() { ag?.ekipmanYolla(ekipmanPaketi()); }

const agOlaylar = {
  baslangicSecenek: () => {
    const gecit = gecittenGir ? { gecittenGir: true, kenar: kenarGirisBilgi, hpOran: oyuncu.hp / Math.max(1, oyuncu.maxHp) } : null;
    gecittenGir = false;
    kenarGirisBilgi = null;
    return { ...ekipmanPaketi(), ...filoGirisBilgisi(profil), ...gecit };
  },
  surumGeldi(v) {
    if (v && v !== ISTEMCI_SURUM) {
      ganimetBildir('⚠ Yeni oyun sürümü yayında! Lütfen sayfayı yenile (F5 / Cmd+R)', '#ffe066');
    }
  },
  bossSayacGeldi(v) {
    bossSayac = v;
    bossSayacUiGuncelle();
  },
  benGuncellendi(o) {
    if (o.sadeceProfil) {
      const maxHp = Math.max(50, o.maxHp || oyuncu.maxHp || 100);
      if (maxHp !== oyuncu.maxHp) {
        oyuncu.maxHp = maxHp;
        oyuncuG.can.maxCanAyarla?.(maxHp);
      }
      if ((o.grupId || '') !== benimGrupId) {
        benimGrupId = o.grupId || '';
        grupDurumYenile();
      }
      if ((o.pvpSeri || 0) !== benimPvpSeri) {
        benimPvpSeri = o.pvpSeri || 0;
        pvpLiderEtiketleriYenile();
      }
      oyuncuG.can.filoAyarla(o.filoKisaltma, o.filoRenk);
      return;
    }
    const oncekiHp = oyuncu.hp;
    const ilkSenk = !sunucuBen.hazir;
    sunucuBen.x = o.x; sunucuBen.z = o.z; sunucuBen.h = o.h; sunucuBen.v = o.v || 0; sunucuBen.yas = 0; sunucuBen.hazir = true;

    const uzak = Math.hypot(o.x - oyuncu.x, o.z - oyuncu.z);
    if (uzak > 26 || (oncekiHp <= 0 && o.hp > 0)) {
      if (oncekiHp <= 0 && o.hp > 0) { korFx.sondur(oyuncu); firtinaFx.sondur(oyuncu); havaiFx.sondur(oyuncu); }
      oyuncu.x = o.x; oyuncu.z = o.z; oyuncu.h = o.h; oyuncu.v = o.v || 0;
      hedef = null;
    } else if (ilkSenk && hedef) {
      ag.rotaYolla(hedef.x, hedef.z, true); // oda bağlanırken verilen rota kaybolmasın; küçük konum farkı yumuşak kapanır
    }

    const maxHp = Math.max(50, o.maxHp || oyuncu.maxHp || 100);
    if (maxHp !== oyuncu.maxHp) {
      oyuncu.maxHp = maxHp;
      oyuncuG.can.maxCanAyarla?.(maxHp);
    }
    oyuncu.hp = Math.max(0, Math.min(maxHp, o.hp));
    if (!ilkSenk && oncekiHp > 0 && (o.tamir > 0 || oyuncu.tamir > 0) && oyuncu.hp - oncekiHp >= 1) {
      hasarEkrana(`+${Math.round(oyuncu.hp - oncekiHp)}`, oyuncu.x, ana.grup.position.y + 17, oyuncu.z, { tip: 'sifa' });
    }
    oyuncu.sh = o.sh || 0;
    oyuncu.shCd = o.shCd || 0;
    oyuncu.solCd = isaretDusman?.kervanMi ? Math.max(oyuncu.solCd || 0, o.solCd || 0) : (o.solCd || 0);
    oyuncu.ortaCd = isaretDusman?.kervanMi ? Math.max(oyuncu.ortaCd || 0, o.ortaCd || 0) : (o.ortaCd || 0);
    oyuncu.sagCd = isaretDusman?.kervanMi ? Math.max(oyuncu.sagCd || 0, o.sagCd || 0) : (o.sagCd || 0);
    oyuncu.kiyametCd = o.kiyametCd || 0;
    oyuncu.abisCd = o.abisCd || 0;
    oyuncu.gazapCd = o.gazapCd || 0;
    oyuncu.sarapnelCd = o.sarapnelCd || 0;
    if (typeof o.harOran === 'number') {
      if ((o.harVurus || 0) > (oyuncu.harVurus || 0)) oyuncu.harSonAtisSure = 0;
      oyuncu.harOran = o.harOran;
      oyuncu.harVurus = o.harVurus || 0;
      oyuncu.harEsik = o.harEsik || 400;
    }
    oyuncu.tamir = o.tamir || 0;
    oyuncu.tamirCd = o.tamirCd || 0;
    oyuncu.hizSure = o.hizSure || 0;
    oyuncu.hizCd = o.hizCd || 0;
    oyuncu.ficiCd = o.ficiCd || 0;
    const yeniDead = o.dead || 0;
    if (oyuncu.hp > 0 || yeniDead === 0 || Math.abs(yeniDead - (oyuncu.dead || 0)) > .25) oyuncu.dead = yeniDead;
    oyuncu.limanTamir = !!o.limanTamir;
    oyuncu.gazapIstif = o.gazapIstif || 0;
    oyuncu.gazapSure = o.gazapSure || 0;
    oyuncu.firtinaSure = o.firtinaSure || 0;
    oyuncu.sonSancakSure = o.sonSancakSure || 0;
    oyuncu.fermanIstif = o.fermanIstif || 0;
    oyuncu.armadaHazir = !!o.armadaHazir;
    if (typeof o.zipkinCd === 'number') oyuncu.zipkinCd = o.zipkinCd;
    // Hızı etkileyen sayaçlar sunucudan gelir → yerel tahmin ile sunucu hızı ayrışmaz (geri çekilme titremesi olmaz)
    if (typeof o.yavasSure === 'number') {
      oyuncu.yavasSure = o.yavasSure;
      oyuncu.sonHasarSure = o.sonHasarSure;
      oyuncu.sonAtisSure = o.sonAtisSure;
    }
    oyuncuG.can.ciz(oyuncu.hp / maxHp);
    if ((o.grupId || '') !== benimGrupId) {
      benimGrupId = o.grupId || '';
      grupDurumYenile();
    }
  },
  npcEklendi(sn) {
    sunucuNpcEkle(sn);
  },
  npcSilindi(id) {
    sunucuNpcSil(id);
  },
  npcGuncellendi(sn, aninda) {
    sunucuNpcUygula(sn, aninda);
  },
  npcDogduGeldi(m) {
    if (!m) return;
    const d = dusmanById.get(m.id);
    if (d) {
      d.s.x = m.x; d.s.z = m.z; d.tx = m.x; d.tz = m.z;
      d.s.dogusT = 1.0;
      d.can.ciz(1);
      if (d.ruhEfekt) {
        d.ruhEfekt.ucanHollandaliCikisBaslat(d.ruhKayit, d.ruhKontur);
        ses.ruhGemiCikis?.(sesG(m.x || d.s.x, m.z || d.s.z), (m.kademe || d.kademe || 1) >= 2 || d.s.tip === 'boss');
        return;
      }
    }
    const u = Math.hypot((m.x || 0) - oyuncu.x, (m.z || 0) - oyuncu.z);
    if (u < 290) {
      fx.gemiDogus(m.x, m.z, m.renk || 0x3ef5a8, m.olcek || 1, T);
      ses.npcDogus(sesG(m.x, m.z), (m.kademe || 1) >= 3);
    }
  },
  npcDaldiGeldi(m) {
    if (!m) return;
    const d = dusmanById.get(m.id);
    if (d?.ruhEfekt) {
      d.ruhEfekt.suyaDalKaybolBaslat(d.ruhKayit, d.ruhKontur);
      ses.ruhGemiDalis?.(sesG(d.s.x, d.s.z));
    }
  },
  npcTerfiGeldi(m) {
    if (!m) return;
    const d = dusmanById.get(m.id);
    if (d && m.sinifAtladi) d.s.dogusT = 0.85;
    const u = Math.hypot((m.x || 0) - oyuncu.x, (m.z || 0) - oyuncu.z);
    if (u < 340) {
      const parlakRenk = m.sinifAtladi ? 0xffd25a : (m.rutbe >= 2 ? 0xff9b38 : (m.renk || 0xffe07a));
      fx.gemiDogus(m.x, m.z, parlakRenk, (m.olcek || 1) * (m.sinifAtladi ? 1.15 : 0.88), T);
      if (m.sinifAtladi || m.rutbeAtladi) {
        ses.npcDogus(sesG(m.x, m.z), m.sinifAtladi || (m.rutbe || 0) >= 2);
      }
      const yazi = m.sinifAtladi
        ? `⬆ TERFİ! ${m.yildiz || '★'} ${m.ad}`
        : (m.etiket || `★ ${m.zafer || 1} Zafer`);
      hasarEkrana(yazi, m.x, dalga(m.x, m.z, T) + 15, m.z, { renk: '#ffe27a' });
    }
  },
  namGuncelleGeldi(m) {
    if (!m) return;
    profil.veri.korsanNami = m.korsanNami || 0;
    if (m.aileId) {
      profil.veri.aileKesilen = profil.veri.aileKesilen || { lotus: 0, uzak_dogu: 0, kizilbas: 0 };
      // Sunucu, dost kalesi olmayan ailelerin sayacını her girişte sıfırdan başlatır; sıralamadaki toplam geriye düşmesin
      profil.veri.aileKesilen[m.aileId] = Math.max(m.kesilen || 0, (profil.veri.aileKesilen[m.aileId] || 0) + 1);
    }
    if (m.aileItibar && typeof m.aileItibar === 'object') {
      const oncekiDost = aileCephaneciBonusu(profil.veri.aileItibar)?.aileId || '';
      profil.veri.aileItibar = aileItibarTemizle(m.aileItibar);
      const yeniDost = aileCephaneciBonusu(profil.veri.aileItibar)?.aileId || '';
      if (oncekiDost !== yeniDost) {
        ozellikleriUygula();
        kralKatiliLonca?.yenile?.();
      }
    }
    profil.kaydet();
    if (m.yildizAtladi) {
      ses.seviye();
      ganimetBildir(`☠ ${m.aileAd}: ${m.dusmanlikYildiz} ${m.dusmanlikAd} oldun! (+%${(m.dusmanlikSeviye || 0) * 10} Altın ganimet bonusu · Nam: ${m.korsanNami})`, '#ff9468');
    }
  },
  namDuyuruGeldi(m) {
    if (m?.mesaj) ganimetBildir(m.mesaj, m.renk || '#ffd56b');
  },
  npcAoiCikti(id) {
    const bekleyen = npcKuyruk.get(id);
    if (bekleyen) bekleyen.konum = null;
    const d = dusmanById.get(id);
    if (!d) return;
    d.aoiAktif = false;
    d.mesh.visible = false;
    d.halka.visible = false;
    d.can.s.visible = false;
    d.can.guncelle(d.s.hp / (d.s.maxHp || 100), 0);
    d.kalkan.m.visible = false;
    fx.kurdeleGizle(d.s);
    korFx.sondur(d.s);
    firtinaFx.sondur(d.s);
    havaiFx.sondur(d.s);
    if (isaretDusman === d) isaretDusman = null;
  },
  sandikEklendi(sd) {
    sunucuSandikEkle(sd);
  },
  sandikSilindi(id) {
    const idx = sandiklar.findIndex(x => x.sunucuId === id);
    if (idx >= 0) { S.remove(sandiklar[idx].mesh); sandiklar.splice(idx, 1); }
  },
  ficiEklendi(f) {
    sunucuFiciEkle(f);
  },
  ficiGuncellendi(f) {
    const mevcut = ficilar.find(x => x.sunucuId === f.id);
    if (mevcut) mevcut.hazir = f.hazir;
  },
  ficiSilindi(id) {
    const idx = ficilar.findIndex(x => x.sunucuId === id);
    if (idx >= 0) { S.remove(ficilar[idx].mesh); ficiKaynakTemizle(ficilar[idx].mesh); ficilar.splice(idx, 1); }
  },
  ficiPatlaGeldi(m) {
    const p = p3.set(m.x, dalga(m.x, m.z, T) + .4, m.z);
    fx.patlama(p, T, 2.3);
    ses.batma(sesG(m.x, m.z) * .75);
  },
  atesGeldi(m) {
    const benimAtisim = m.aticiTip === 'oyuncu' && m.aticiId === ag.id;
    let kaynak = null;
    let y0 = 2.2;

    if (benimAtisim) {
      egitim?.olay('saldiri');
      kaynak = { s: oyuncu, mesh: ana.grup };
      y0 = ana.grup.position.y + 2.2;
      const tuketim = typeof m.gulleTuketim === 'number' ? m.gulleTuketim : (m.gulleler?.length || 1);
      const barutTuk = typeof m.barutTuketim === 'number' ? m.barutTuketim : (m.barutlu ? tuketim : 0);
      if (tuketim > 0 || barutTuk > 0) {
        if (tuketim > 0) {
          const mTur = gecerliOyuncuMuh(m.muhimmat);
          profil.veri.cephane[mTur] = Math.max(0, (profil.veri.cephane[mTur] || 0) - tuketim);
          if (mTur !== 'demir' && (profil.veri.cephane[mTur] || 0) <= 0) {
            oyuncu.muhimmat = 'demir';
            gulleBittiBildir(mTur);
            otoSaldiriSunucuSenkron();
          }
          if ((profil.veri.cephane[gecerliOyuncuMuh(oyuncu.muhimmat)] || 0) <= 0 && spaceSaldiriAktif) {
            spaceSaldiriKapat('Güllen bitti! Mağazadan ikmal yap veya güvenli limana dön.');
          }
        }
        if (barutTuk > 0) barutTuketVeKontrolEt(barutTuk);
        profil.kaydet(); ekonomiUiGuncelle();
      }
      if (m.kademeSv === 1) yetVur('q');
      else if (m.kademeSv === 2) yetVur('w');
      else if (m.kademeSv >= 3) yetVur('e');
      else yetVur(m.yan < 0 ? 'q' : m.yan > 0 ? 'e' : 'w');
      salvoTepmeUygula(oyuncu, m.yan, { oyuncuMu: true, yankiMi: !!m.yankiAtis });
      if (m.sid) {
        if (salvolar.size > 160) salvolar.delete(salvolar.keys().next().value);
        salvolar.set(m.sid, { n: (m.gulleler || []).length, inen: 0, vurus: new Map(), toplam: new Map(), kritikSes: 0 });
      }
    } else if (m.aticiTip === 'oyuncu') {
      const u = uzakOyuncular.get(m.aticiId);
      if (!u || u.s.hp <= 0) return;
      kaynak = u;
      y0 = u.mesh.position.y + 2.2;
      if (typeof m.harOran === 'number') { u.s.harOran = m.harOran; u.s.harSonAtisSure = 0; }
      salvoTepmeUygula(u.s, m.yan, { oyuncuMu: false, yankiMi: !!m.yankiAtis });
    } else if (m.aticiTip === 'npc') {
      const d = dusmanById.get(m.aticiId);
      if (!d || d.s.hp <= 0) return;
      kaynak = d;
      y0 = d.mesh.position.y + 1.55 * (d.s.gemiOlcek || 1);
      if (m.hedefId === ag.id) d.s.saldiriSure = 12;
      d.hedefTip = m.hedefTip || ''; d.hedefId = m.hedefId || '';
    }

    if (m.sid && (m.ozelTip || m.harOran)) ozelSalvoYaz(m.sid, m);
    const liste = (m.gulleler || []).map(g => ({
      ox: g.ox, oz: g.oz, px: g.px, pz: g.pz,
      sapX: g.sapX || 0, sapZ: g.sapZ || 0,
      aticiId: m.aticiId || '',
      hedefTip: m.hedefTip || '',
      hedefId: m.hedefId || '',
      h: g.h, t: g.t, ft: g.ft, dx: g.dx, dz: g.dz,
      off: g.off || 0, sg: g.sg || 1,
      muhimmat: m.muhimmat || 'demir',
      agir: !!g.agir,
      barutlu: !!m.barutlu,
      ozelTip: m.ozelTip || '',
      kiyametTetik: !!m.kiyametTetik,
      yankiAtis: !!m.yankiAtis,
      sahip: 'srv',
      dusmanAtisi: m.aticiTip === 'npc',
      sid: m.sid || 0,
      cikti: false
    }));
    if (liste.length) gulleEkle(liste, y0, kaynak);
  },
  vurusGeldi(m) {
    let px = m.x ?? 0, pz = m.z ?? 0;
    // Hedef gemi 20 Hz gecikmesinde ilerlediyse patlamayı hedefin anlık gövde üstüne sıkı hizala (boşlukta patlama yok!)
    let hedefS = null;
    if (m.hedefTip === 'npc') hedefS = dusmanById.get(m.hedefId)?.s || null;
    else if (m.hedefTip === 'oyuncu') hedefS = (m.hedefId === ag.id) ? oyuncu : (uzakOyuncular.get(m.hedefId)?.s || null);
    let hvx = 0, hvz = 0;
    if (hedefS && hedefS.hp > 0) {
      const olcek = hedefS.gemiOlcek || 1;
      const dx = px - hedefS.x, dz = pz - hedefS.z;
      const dist = Math.hypot(dx, dz);
      const maxSap = 2.6 * olcek;
      if (dist > maxSap) {
        const c = Math.cos(hedefS.h), sn = -Math.sin(hedefS.h);
        const k = maxSap / dist;
        px = hedefS.x + dx * k + c * (.4 * olcek);
        pz = hedefS.z + dz * k + sn * (.4 * olcek);
      }
      hvx = Math.cos(hedefS.h) * (hedefS.v || 0);
      hvz = -Math.sin(hedefS.h) * (hedefS.v || 0);
    }
    const py = m.hedefTip === 'npc' && dusmanById.get(m.hedefId)?.kule?.isabetY || dalga(px, pz, T) + 1.8;
    sonVuruslar.push({ x: px, z: pz, t: T });
    if (sonVuruslar.length > 32) sonVuruslar.shift();

    const benVurdum = m.saldiranId && m.saldiranId === ag.id;
    const benYedim = m.hedefTip === 'oyuncu' && m.hedefId === ag.id;
    // V4.4: 50 gemilik savaşta ekran dışındaki çatışmaların 3B patlama/ışık yükünü atla; kendi vuruşunun sayaç/yazı/fırtına yükü korunur!
    const ekrandaVurus = benYedim || !grafikAyarAl().domGpuOlcek || aoiEkranGorunur(px, pz);
    const gorunurVurus = benVurdum || ekrandaVurus;

    const p = p3.set(px, py, pz);
    const sv = sesG(px, pz);
    let ucus = null; // Şarapnel parçası bu gemiye doğru havada
    if (ekrandaVurus) {
      if (m.kalkan) {
        fx.kalkanKivilcim(p, T);
        ses.kalkan();
      } else if (!m.yanma) {
        const oz = m.sid ? ozelSalvolar.get(m.sid) : null, sarapnelMi = m.ozelEfekt === 'sarapnel' || m.ozelEfekt === 'sarapnel_tek';
        const kuleMi = !!dusmanById.get(m.hedefId)?.kule, ozel = !sarapnelMi && ozelIsabet(oz, p, hedefS, benVurdum || benYedim, kuleMi);
        const hedefVarlik = m.hedefTip === 'npc' ? dusmanById.get(m.hedefId) : benYedim ? { s: oyuncu, mesh: ana.grup } : uzakOyuncular.get(m.hedefId);
        const sekti = sarapnelMi && ozelSarapnel(oz, m.kaynakX ?? px, py, m.kaynakZ ?? pz, m.ozelEfekt === 'sarapnel' ? hedefVarlik : null, benVurdum || benYedim, kuleMi);
        if (sekti?.ucus) ucus = sekti;
        const kor = m.muhimmat === 'kor' && !sarapnelMi && korVur(hedefVarlik, p,
          { no: m.sid, atan: m.saldiranId === ag.id ? oyuncu : (m.saldiranTip === 'npc' ? dusmanById : uzakOyuncular).get(m.saldiranId)?.s, benim: !!(benVurdum || benYedim), patla: !ozel });
        const firtina = m.firtina !== undefined && firtinaVur(hedefVarlik, p,
          { no: m.sid, kac: m.firtina, atan: m.saldiranId, benim: !!(benVurdum || benYedim), patla: !ozel });
        const havai = m.muhimmat === 'havai' && !sarapnelMi && !oz?.yankiAtis && havaiVur(hedefVarlik, p,
          { no: m.sid, benim: !!(benVurdum || benYedim), ozel, kiyamet: !!oz?.kiyametTetik, batti: m.yeniHp <= 0 });
        if (!ozel && !sekti && !kor && !firtina && !havai) fx.patlama(p, T, m.ozelEfekt === 'kiyamet' ? 2.25 : 1.75, hvx, hvz, kuleYuk(p));
        if (sekti) hasarG.isabet(p, hedefVarlik?.mesh || null);
        if (m.ozelEfekt === 'kiyamet') {
          if (!ozel) { fx.kiyametPatlama(p); namluIsigiYak(px, py + 2.4, pz, 4.2, .28); }
          if (benVurdum) hasarEkrana('🔥 KIYAMET!', px, py + 15, pz, { renk: '#ff9648' });
        } else if (m.ozelEfekt === 'yanki') {
          if (!ozel) fx.yankiPatlama(p);
        } else if (m.ozelEfekt === 'sarapnel' && Number.isFinite(m.kaynakX) && Number.isFinite(m.kaynakZ)) {
          if (!sekti) fx.sarapnelSicrama(m.kaynakX, py + 1.2, m.kaynakZ, px, py + 1.2, pz);
          if (!ucus) ses.sarapnelTik(sv);
        } else if (m.ozelEfekt === 'sarapnel_tek') {
          if (!sekti) fx.sarapnelSicrama(px, py + 3.2, pz, px, py + 0.8, pz);
          ses.sarapnelTik(sv);
        } else if (!ozel && !kor && !firtina && !havai) {
          namluIsigiYak(px, py + 1.8, pz, m.kritik ? 3.2 : 2.3, .18);
        }
        if (!ucus && !havai) ses.isabet(sv, !!(benVurdum || benYedim)); // Havai Fişek kendi sesini çalar
      }
    } else if (benVurdum && !m.kalkan && !m.yanma) {
      if (m.firtina !== undefined) {
        // Ekran kenarındaki hedef yeniden kadraja girerse Fırtına yük halkası doğru kademede hazır olsun (ekran dışı patlama çizilmez)
        const hedefVarlik = m.hedefTip === 'npc' ? dusmanById.get(m.hedefId) : uzakOyuncular.get(m.hedefId);
        if (hedefVarlik?.s && hedefVarlik.mesh) firtinaFx.isabet(hedefVarlik.s, hedefVarlik.mesh, p, { no: m.sid, kac: m.firtina, atan: m.saldiranId, benim: true, patla: false });
      }
      if (m.muhimmat === 'havai' && m.sid) havaiFx.say(m.sid); // ekran dışına düşen ilk gülleler son güllenin patlama sırasını kaydırmasın
    }

    const hRenk = m.mayin ? '#ff7840' : m.yanma ? '#ff8a38' : m.muhimmat === 'alev' ? '#ff9c4a' : '#f7ebd0';
    if (m.hasar > 0 && hedefS) firtinaFx.tazele(hedefS); // her hasar yükün bağını tazeler
    const salvoHasar = m.hasar - (m.firtinaEk || 0); // biriken yükün patlaması kendi yazısıyla çıkar

    if (m.hedefTip === 'npc') {
      const d = dusmanById.get(m.hedefId);
      if (!d) return;
      if (m.yanma && d.s.hp <= 0 && m.yeniHp <= 0) return;
      if (benVurdum) filoHasariSay(d, m.hasar, m.kritik);
      d.s.hp = m.yeniHp;
      if (ucus && m.yeniHp > 0) {
        const oran = m.yeniHp / (m.maxHp || d.s.maxHp);
        d.can.beklet(oran, ucus.kalkis + ucus.ucus); d.can.ciz(oran);
        ucus.degdi = () => {
          topluHasarEkle(`${m.saldiranId || 'd'}|sek|${m.hedefId}|${m.sid || 0}`, d.s.x, d.mesh.position.y + (d.s.tip === 'boss' ? 24 : d.s.tip === 'buyuk' ? 20 : 17.5), d.s.z, m.hasar, benVurdum ? { tip: 'sicrama' } : { renk: '#d8e8ff' });
          if (benVurdum) { vurusCross(d.s.x, py + 2.5, d.s.z, 'normal'); ses.vurusTik(false); }
        };
        return;
      }
      d.can.ciz(m.yeniHp / (m.maxHp || d.s.maxHp));
      if (!gorunurVurus) return;
      if (m.kalkan) d.kalkan.vur();
      else fx.parla(d.mesh);

      const yaziY = d.mesh.position.y + (d.s.tip === 'boss' ? 24 : d.s.tip === 'buyuk' ? 20 : 17.5);
      if (benVurdum) {
        if (m.kalkan) {
          vurusCross(px, py + 2.5, pz, 'kalkan');
          if (m.hasar > 0) topluHasarEkle(`ben|npcK|${m.hedefId}|${m.sid || 0}`, d.s.x, yaziY, d.s.z, m.hasar, { renk: '#ff9c6e', onEk: 'DELİCİ ', barutlu: !!m.barutlu, hemen: m.yeniHp <= 0 });
          if (m.sifa > 0) topluSifaEkle(`ben|sifa|${m.sid || 0}|${m.kademeSv || 0}`, m.sifa, m.yeniHp <= 0);
        } else {
          const S0 = m.sid ? salvolar.get(m.sid) : null;
          if (m.kritik) {
            d.sonKritikT = T;
            if (m.yeniHp <= 0) {
              d.sonVurusKritik = true;
              kritikFlasTetikle(false);
            } else {
              npcDirektKritikOynat(d, p, S0);
            }
          }
          if (m.mayin || m.zipkin || m.yanma || m.carpisma) {
            if (m.hasar > 0) {
              const etiket = m.carpisma ? `💥 -${m.hasar}` : m.mayin ? `MAYIN -${m.hasar}` : m.zipkin ? `ZIPKIN -${m.hasar}` : `🔥 -${m.hasar}`;
              hasarEkrana(etiket, d.s.x, m.kritik ? yaziY + 3 : yaziY, d.s.z, m.kritik ? { tip: 'kritik' } : { renk: m.carpisma ? '#ffb25c' : m.zipkin ? '#9eefff' : hRenk });
            }
          } else if (m.hasar > 0) {
            topluHasarEkle(`ben|npc|${m.hedefId}|${m.sid || 0}`, d.s.x, yaziY, d.s.z, salvoHasar, { kritik: !!m.kritik, barutlu: !!m.barutlu, renk: hRenk, hemen: m.yeniHp <= 0 });
            if (m.firtinaEk > 0) hasarEkrana(`⚡ -${m.firtinaEk}`, d.s.x, yaziY + 5, d.s.z, { renk: FIRTINA_RENK });
          }
          vurusCross(px, py + 2.5, pz, m.kritik || m.mayin ? 'kritik' : 'normal');
          ses.vurusTik(!!m.kritik);
          if (m.sifa > 0) topluSifaEkle(`ben|sifa|${m.sid || 0}|${m.kademeSv || 0}`, m.sifa, m.yeniHp <= 0);
        }
      } else if (m.hasar > 0) {
        if (m.yanma) hasarEkrana(`🔥 -${m.hasar}`, d.s.x, yaziY, d.s.z, { renk: '#ff8a38' });
        else topluHasarEkle(`${m.saldiranId || 'd'}|npc|${m.hedefId}|${m.sid || 0}`, d.s.x, yaziY, d.s.z, m.hasar, { kritik: !!m.kritik, barutlu: !!m.barutlu, renk: '#d8e8ff', hemen: m.yeniHp <= 0 });
      }
      return;
    }

    if (benYedim) {
      if (m.saldiranTip === 'npc' && m.saldiranId) {
        const saldiranNpc = dusmanById.get(m.saldiranId);
        if (saldiranNpc && saldiranNpc.s.hp <= 0 && !m.yanma) return;
      }
      if (m.saldiranId && m.saldiranTip !== 'npc') {
        const saldiran = uzakOyuncular.get(m.saldiranId);
        if (saldiran && saldiran.s.hp <= 0 && !m.yanma) return;
        if (saldiran) saldiran.s.saldiriSure = 12;
      }
      const maxHp = m.maxHp || oyuncu.maxHp || 100;
      oyuncu.hp = Math.max(0, Math.min(maxHp, m.yeniHp));
      if (ucus && oyuncu.hp > 0) oyuncuG.can.beklet(oyuncu.hp / maxHp, ucus.kalkis + ucus.ucus);
      oyuncuG.can.ciz(oyuncu.hp / maxHp);
      if (m.kalkan) {
        oyuncuG.kalkan.vur();
        if (m.hasar > 0) topluHasarEkle(`${m.saldiranId || 'x'}|benK|${m.sid || 0}`, oyuncu.x, ana.grup.position.y + 18, oyuncu.z, m.hasar, { tip: 'alinan', onEk: 'DELİCİ ', hemen: oyuncu.hp <= 0 });
      } else if (m.hasar > 0) {
        if (oyuncu.hp > 0) {
          if (m.muhimmat === 'kar' && m.saldiranTip !== 'npc') { oyuncu.yavasSure = Math.max(oyuncu.yavasSure || 0, 3.6); oyuncu.buzYavas = true; }
          if (m.muhimmat === 'kor' && m.ozelEfekt !== 'sarapnel' && m.ozelEfekt !== 'sarapnel_tek') oyuncu.yanmaSure = KOR_YANMA_SN;
          if (m.muhimmat === 'alev') { oyuncu.yanmaSure = Math.max(oyuncu.yanmaSure || 0, 4.2); oyuncu.yanmaKaynakId = m.saldiranId || ''; }
        } else {
          oyuncu.yanmaSure = 0; oyuncu.yanmaTik = 0; oyuncu.yavasSure = 0; oyuncu.yanmaKaynakId = '';
        }
        if (ucus && oyuncu.hp > 0) {
          ucus.degdi = () => { topluHasarEkle(`${m.saldiranId || 'x'}|ben|${m.sid || 0}`, oyuncu.x, ana.grup.position.y + 18, oyuncu.z, m.hasar, { tip: 'alinan' }); sarsit(.25, .20); };
          return;
        }
        if (m.carpisma) hasarEkrana(`💥 -${m.hasar}`, oyuncu.x, ana.grup.position.y + 18, oyuncu.z, { tip: 'alinan' });
        else if (m.yanma) hasarEkrana(`🔥 -${m.hasar}`, oyuncu.x, ana.grup.position.y + 18, oyuncu.z, { tip: 'alinan' });
        else topluHasarEkle(`${m.saldiranId || 'x'}|ben|${m.sid || 0}`, oyuncu.x, ana.grup.position.y + 18, oyuncu.z, salvoHasar, { tip: 'alinan', kritik: !!m.kritik, barutlu: !!m.barutlu, hemen: oyuncu.hp <= 0 });
        if (m.firtinaEk > 0) hasarEkrana(`⚡ -${m.firtinaEk}`, oyuncu.x, ana.grup.position.y + 23, oyuncu.z, { tip: 'alinan' });
        fx.parla(ana.grup);
        sarsit(m.carpisma ? .52 : m.kritik ? .55 : .25, .20);
      }
      return;
    }

    const u = uzakOyuncular.get(m.hedefId);
    if (!u) return;
    u.s.hp = m.yeniHp;
    if (ucus && m.yeniHp > 0) {
      const oran = m.yeniHp / (m.maxHp || u.s.maxHp || 100);
      u.can.beklet(oran, ucus.kalkis + ucus.ucus); u.can.ciz(oran);
      ucus.degdi = () => {
        topluHasarEkle(`${m.saldiranId || 'd'}|sek|${m.hedefId}|${m.sid || 0}`, u.s.x, u.mesh.position.y + 18 * (u.s.gemiOlcek || 1), u.s.z, m.hasar, benVurdum ? { tip: 'sicrama' } : { renk: '#ffd0c0' });
        if (benVurdum) { vurusCross(u.s.x, py + 2.5, u.s.z, 'normal'); ses.vurusTik(false); }
      };
      return;
    }
    u.can.ciz(m.yeniHp / (m.maxHp || u.s.maxHp || 100));
    if (!gorunurVurus) return;
    if (m.kalkan) u.kalkan.vur();
    else fx.parla(u.mesh);
    const yaziY = u.mesh.position.y + 18 * (u.s.gemiOlcek || 1);
    if (benVurdum) {
      if (m.kalkan) {
        vurusCross(px, py + 2.5, pz, 'kalkan');
        if (m.hasar > 0) topluHasarEkle(`ben|oyK|${m.hedefId}|${m.sid || 0}`, u.s.x, yaziY, u.s.z, m.hasar, { renk: '#ff9c6e', onEk: 'DELİCİ ', barutlu: !!m.barutlu, hemen: m.yeniHp <= 0 });
        if (m.sifa > 0) topluSifaEkle(`ben|sifa|${m.sid || 0}|${m.kademeSv || 0}`, m.sifa, m.yeniHp <= 0);
      } else {
        if (m.kritik) {
          fx.kritik(p, T); sarsit(.78, .26);
          const krF = document.getElementById('kritik-flas');
          if (krF) { krF.classList.remove('vur'); requestAnimationFrame(() => krF.classList.add('vur')); }
          ses.kritik();
        }
        if (m.carpisma) {
          if (m.hasar > 0) hasarEkrana(`💥 -${m.hasar}`, u.s.x, yaziY, u.s.z, { renk: '#ffb25c' });
        } else if (m.mayin) {
          if (m.hasar > 0) hasarEkrana(`MAYIN -${m.hasar}`, u.s.x, yaziY, u.s.z, { renk: hRenk });
        } else if (m.hasar > 0) {
          topluHasarEkle(`ben|oy|${m.hedefId}|${m.sid || 0}`, u.s.x, yaziY, u.s.z, salvoHasar, { kritik: !!m.kritik, barutlu: !!m.barutlu, renk: hRenk, hemen: m.yeniHp <= 0 });
          if (m.firtinaEk > 0) hasarEkrana(`⚡ -${m.firtinaEk}`, u.s.x, yaziY + 5, u.s.z, { renk: FIRTINA_RENK });
        }
        vurusCross(px, py + 2.5, pz, m.kritik || m.mayin ? 'kritik' : 'normal');
        ses.vurusTik(!!m.kritik);
        if (m.sifa > 0) topluSifaEkle(`ben|sifa|${m.sid || 0}|${m.kademeSv || 0}`, m.sifa, m.yeniHp <= 0);
      }
    } else if (m.hasar > 0) {
      if (m.yanma) hasarEkrana(`🔥 -${m.hasar}`, u.s.x, yaziY, u.s.z, { renk: '#ff8a38' });
      else topluHasarEkle(`${m.saldiranId || 'd'}|oy|${m.hedefId}|${m.sid || 0}`, u.s.x, yaziY, u.s.z, m.hasar, { kritik: !!m.kritik, barutlu: !!m.barutlu, renk: '#ffd0c0', hemen: m.yeniHp <= 0 });
    }
  },
  batmaGeldi(m) {
    if (oyuncu.yanmaKaynakId && oyuncu.yanmaKaynakId === m.hedefId) {
      oyuncu.yanmaSure = 0; oyuncu.yanmaTik = 0; oyuncu.yanmaKaynakId = '';
    }
    if (m.hedefId) gulleHavuz.aticiTemizle(m.hedefId);
    if (m.hedefTip === 'npc') {
      const d = dusmanById.get(m.hedefId);
      if (d) {
        d.s.hp = 0; d.s.dead = 0; d.s.yanmaSure = 0; d.s.yanmaTik = 0; d.s.sonYanma = 0; d.s.fitil = 0;
        gulleHavuz.kaynakTemizle(d);
        if (isaretDusman === d) { isaretDusman = null; spaceSaldiriKapat(); }
        if (d.kule) {
          d.s.saldiriSure = 0;
          kuleYikildi(d);
          if (m.sonVuranId === ag.id) vurusCross(d.s.x, d.kule.isabetY, d.s.z, 'kill');
          return;
        }
        const patOlcek = d.s.tip === 'boss' ? 1.45 : d.s.tip === 'buyuk' ? 1.22 : 1;
        const kritikSon = !!m.kritik || !!d.sonVurusKritik || (T - (d.sonKritikT || -9) < 0.65);
        d.sonVurusKritik = false;
        if (d.s.tip === 'kraken') fx.patlama(d.mesh.position, T, 2.6);
        else if (kritikSon) npcKritikBatmaOynat(d, patOlcek, m.sonVuranId === ag.id, m.sonVuranId === ag.id ? oyuncu : uzakOyuncular.get(m.sonVuranId)?.s);
        else if (d.ruhEfekt) d.ruhEfekt.ruhBatisBaslat(d.ruhKayit, d.ruhKontur);
  else fx.gemiPatlamasi(d.mesh, T, patOlcek);
        if (m.sonVuranId === ag.id) {
          profil.veri.batirilan++; profil.kaydet(); ekonomiUiGuncelle();
          vurusCross(d.s.x, d.mesh.position.y + 6, d.s.z, 'kill');
          if (!kritikSon) sarsit(d.s.tip === 'boss' ? 1.35 : d.s.tip === 'buyuk' ? 1.05 : .85, d.s.tip === 'boss' ? .5 : .34);
        }
        if (!kritikSon) ses.batma(sesG(d.s.x, d.s.z));
      }
      if (typeof m.bossSayac === 'number') { bossSayac = m.bossSayac; bossSayacUiGuncelle(); }
      return;
    }

    if (m.hedefTip === 'oyuncu' && m.hedefId === ag.id) {
      oyuncu.hp = 0; oyuncu.dead = 0; oyuncu.sh = 0; oyuncu.yanmaSure = 0; oyuncu.yanmaTik = 0; oyuncu.yavasSure = 0; oyuncu.yanmaKaynakId = '';
      topluSifaTemizle();
      hedef = null; isaretP = null; isaretDusman = null; spaceSaldiriKapat();
      fx.gemiPatlamasi(ana.grup, T, oyuncu.gemiOlcek || 1);
      sarsit(1.2, .45); ses.batma(1);
      oyuncuBattiGuverteIsle();
      batiranYaz(m.katilAd, m.katilSv); // batış ekranında yazar
      return;
    }

    const u = uzakOyuncular.get(m.hedefId);
    if (u) {
      u.s.hp = 0; u.s.dead = 0;
      gulleHavuz.kaynakTemizle(u);
      if (isaretDusman === u) { isaretDusman = null; spaceSaldiriKapat(); }
      fx.gemiPatlamasi(u.mesh, T, u.s.gemiOlcek || 1);
      if (m.katilId === ag.id) vurusCross(u.s.x, u.mesh.position.y + 6, u.s.z, 'kill');
      ses.batma(sesG(u.s.x, u.s.z));
    }
  },
  atisRedGeldi(r) {
    if (!r || !r.hata) return;
    if (r.otoKapat) spaceSaldiriKapat();
    if (r.hata === 'grupDost') {
      bildirim = '🤝 Grup arkadaşına ateş edemezsin!';
      bildirimSure = 1.6;
    } else if (r.hata === 'limanPvp') {
      bildirim = '⚓ Liman içi güvenli bölge — PvP açık denizde açılır!';
      bildirimSure = 1.8;
      ganimetBildir('⚓ Liman içi güvenli bölge — PvP için açık denize çık!', '#ffe082');
    } else if (r.hata === 'topYok') {
      bildirim = v2SpaceAktifMi()
        ? 'Gemide hiç top takılı değil! Gemim → Toplar sekmesinden top sürükleyip tak.'
        : `${r.borda} bordada hiç top takılı değil! Gemim → Toplar'dan top sürükleyip tak.`;
      bildirimSure = 2.2;
    } else if (r.hata === 'menzilDisi') {
      bildirim = `${r.borda || 'Top'} menzil dışında! (Hedef ${r.mesafe}m · Menzil ${r.menzil}m — yaklaşırken otomatik ateş başlar)`;
      bildirimSure = 1.6;
    } else if (r.hata === 'yanlisBorda') {
      bildirim = 'Hedef o bordada değil → diğer borda, W veya Space kullan';
      bildirimSure = 1.6;
    } else if (r.hata === 'pruvaDisi') {
      bildirim = 'Ön toplar (W) yalnızca ileri ±75° pruva konisine ateş eder!';
      bildirimSure = 1.6;
    } else if (r.hata === 'dolmadi') {
      bildirim = 'Toplar doluyor: ' + Number(r.kalan || 0).toFixed(1) + ' sn';
      bildirimSure = 1.0;
    }
  },
  yetenekOkGeldi(m) {
    if (m.tur === 'kalkan') { yetVur('r'); }
    else if (m.tur === 'hiz') { ses.ruzgar(); bildirim = 'Rüzgâr Patlaması! (+%38 Hız)'; bildirimSure = 1.8; }
    else if (m.tur === 'tamir') {
      if (m.aktif === false) { ses.esyaSec('kapat'); bildirim = 'Tamir durduruldu'; bildirimSure = 1.2; }
      else { ses.tamir(); bildirim = 'Sürekli tamir başladı [R]'; bildirimSure = 1.5; }
    }
    else if (m.tur === 'fici') {
      profil.veri.cephane.fici = Math.max(0, (profil.veri.cephane.fici || 0) - 1);
      profil.kaydet(); ekonomiUiGuncelle();
      ses.sicrama(.9);
      bildirim = 'Barut Fıçısı suya bırakıldı!'; bildirimSure = 1.4;
    }
  },
  bossGeldi(m) {
    if (typeof m.bossSayac === 'number') bossSayac = m.bossSayac;
    if (bossDusman) { bossDusman.can.ciz(1); bossDusman.mesh.visible = true; }
    bossSayacUiGuncelle();
    if (aktifHaritaId === 'ruh') {
      ruhAbisNefesiOynat();
      ses.ruhGemiCikis?.(1.1, true);
    } else {
      ses.saatKulesiCani(5); // Boss çıktığında 5 derin çan vuruşu!
    }
    ganimetBildir(m.mesaj || '☠ SV.5 AMİRAL KALYONU (BOSS) DENİZE İNDİ!', aktifHaritaId === 'ruh' ? '#d89eff' : '#ff9642');
  },
  bossOdulGeldi(m) {
    if (m.buzTaci) {
      profil.buzTaciKazan();
      dunyaAtlas?.yenile?.();
      ganimetBildir(`👑 BUZ TACI KAZANILDI! ${m.buzHukumdari ? 'En yüksek hasarla Donmuş Kuzey\'in Hükümdarı oldun!' : 'Kalıcı Buz Tacı başarımı profiline işlendi!'}`, '#8ef5d4');
    }
    let toplamInci = Math.max(0, Math.round(Number(m.inci) || 0));
    const altin = Math.max(0, Math.round(Number(m.altin) || 0));
    const xp = Math.max(0, Math.round(Number(m.xp) || 0));
    const karGulle = Math.max(0, Math.round(Number(m.karGulle) || 0));
    const ruhKristal = Math.max(0, Math.round(Number(m.ruhKristal) || 0));
    if (altin > 0) profil.altinEkle?.(altin);
    if (xp > 0) profil.xpEkle?.(xp);
    if (ruhKristal > 0) {
      profil.ruhKristalEkle?.(ruhKristal);
      dunyaAtlas?.yenile?.();
    }
    if (aktifHaritaId === 'ruh') {
      profil.gorevIlerlet('ruh_boss_katil', 1, 'ruh');
      dunyaAtlas?.yenile?.();
    }
    if (karGulle > 0) {
      profil.veri.cephane.kar = (profil.veri.cephane.kar || 0) + karGulle;
      profil.kaydet();
    }
    if (m.tasarimId) {
      const ac = profil.gemiHediyeAc?.(m.tasarimId);
      if (ac?.yeni) {
        ses.seviye();
        ganimetBildir(`🏆 TASARIM KAZANILDI (%66): "${m.tasarimAd || ac.model?.ad}" gemisi tersanene eklendi! (Tersane → Kuzey Tersanesi)`, '#8ef5ff');
      } else if (ac?.zaten) {
        toplamInci += 120;
      }
    }
    if (toplamInci > 0) profil.inciEkle(toplamInci);
    ses.hazine({ buyuk: true, gecikme: 0.16 });
    const payEtiket = m.hasarYuzde ? `#${m.sira || 1} (%${m.hasarYuzde})` : '';
    odulEkrana(oyuncu.x, ana.grup.position.y + 22, oyuncu.z, { altin, inci: toplamInci, xp, karGulle, ruhKristal, etiket: payEtiket });
    profil.seyirOlay?.('npc', { harita: aktifHaritaId, sancakMi: true, hedefAd: m.bossAd || 'Deniz Boss\'u' });
    ekonomiUiGuncelle();
    tersane?.ciz();
  },
  avGeldi(tip, m) { // balık avı: ödül, red ve başka kaptanların avı
    if (tip === 'av_odul') av.odulGeldi(m); else if (tip === 'av_red') av.red(m); else for (const d of Array.isArray(m) ? m : [m]) canliSurusu.durum(d);
  },
  npcOdulGeldi(m) {
    if (!m) return;
    const altin = Math.max(0, Math.round(Number(m.altin) || 0));
    const inci = Math.max(0, Math.round(Number(m.inci) || 0));
    const gulleEk = Math.max(0, Math.round(Number(m.gulle) || 0));
    const xp = Math.max(0, Math.round(Number(m.xp) || 0));
    const ruhKristal = Math.max(0, Math.round(Number(m.ruhKristal) || 0));
    if (altin > 0) profil.altinEkle(altin);
    if (inci > 0) profil.inciEkle(inci);
    if (ruhKristal > 0) profil.ruhKristalEkle?.(ruhKristal);
    if (gulleEk > 0) {
      profil.veri.cephane.demir = (profil.veri.cephane.demir || 0) + gulleEk;
      profil.kaydet();
    }
    if (xp > 0) profil.xpEkle(xp);
    profil.seyirOlay?.('npc', {
      harita: aktifHaritaId,
      sancakMi: /Hükümdar|Jaguar Reis/i.test(String(m.ad || '')),
      hedefAd: m.ad
    });
    egitim?.olay('npc_batir');
    if (aktifHaritaId === 'ruh') {
      const a1Mi = (Number(m.kademe) || 0) === 2 || /Obsidyen|Muhafız/i.test(String(m.ad || '')) || String(m.npcId || '').startsWith('ruh_a1');
      profil.gorevIlerlet(a1Mi ? 'ruh_a1_batir' : 'ruh_b1_batir', 1, 'ruh');
      profil.gorevIlerlet('ruh_herhangi_batir', 1, 'ruh');
      dunyaAtlas?.yenile?.();
    } else if (aktifHaritaId === 'map3') {
      profil.gorevIlerlet('santorini_batir', 1, 'map3');
      if ((Number(m.kademe) || 0) >= 2) profil.gorevIlerlet('santorini_agir', 1, 'map3');
      if ((Number(m.kademe) || 0) >= 3) profil.gorevIlerlet('santorini_kalyon', 1, 'map3');
      dunyaAtlas?.yenile?.();
    } else if (aktifHaritaId === 'map2') {
      profil.gorevIlerlet('kuzey_batir', 1, 'map2');
      if ((Number(m.kademe) || 0) >= 2) profil.gorevIlerlet('kuzey_muhafiz', 1, 'map2');
      dunyaAtlas?.yenile?.();
    } else if (HARITA_GOREVLERI[aktifHaritaId]) {
      filoGemisiSay(m);
    } else {
      profil.gorevIlerlet('map1_batir', 1, 'map1');
      if (m.aileId === 'lotus') profil.gorevIlerlet('lotus_batir', 1, 'map1');
      if (m.aileId === 'kizilbas') profil.gorevIlerlet('kizilbas_batir', 1, 'map1');
      const sancakMi = /Hükümdar|Jaguar Reis/i.test(String(m.ad || ''));
      if (sancakMi) profil.gorevIlerlet('sancak_batir', 1, 'map1');
      profil.gorevIlerlet(m.npcTip === 'buyuk' ? 'korsan' : (m.npcTip || 'korsan'), 1);
      dunyaAtlas?.yenile?.();
    }
    const d = m.npcId ? dusmanById.get(m.npcId) : null;
    const ox = Number.isFinite(m.x) ? m.x : (d?.s?.x ?? oyuncu.x);
    const oz = Number.isFinite(m.z) ? m.z : (d?.s?.z ?? oyuncu.z);
    const oy = (d?.mesh?.position?.y ?? dalga(ox, oz, T)) + 16;
    ses.hazine({ buyuk: inci > 0 || !!m.jackpot, gecikme: 0.14 });
    const payEtiket = m.paySayisi > 1 ? `Grup 1/${m.paySayisi}` : '';
    odulEkrana(ox, oy, oz, { altin, inci, xp, gulle: gulleEk, ruhKristal, etiket: payEtiket });
    ekonomiUiGuncelle();
    tersane?.ciz();
  },
  kuzeyDurumGeldi(d) {
    if (!d) return;
    tipiAktif = !!d.tipiAktif;
    auroraAktif = !!d.auroraAktif;
    buzTaciSahipAd = d.buzTaciSahip || '';
    dunyaAtlas?.kuzeyDurumAyarla({ tipiAktif, auroraAktif, buzTaciSahip: buzTaciSahipAd });
  },
  kuzeyOlayGeldi(m) {
    if (!m) return;
    if (m.tip === 'tipi_basla') {
      tipiAktif = true;
      ses.tipiRuzgar();
      dunyaAtlas?.kuzeyDurumAyarla({ tipiAktif: true });
      if (m.mesaj) ganimetBildir(m.mesaj, '#9ee8ff');
    } else if (m.tip === 'tipi_bit') {
      tipiAktif = false;
      dunyaAtlas?.kuzeyDurumAyarla({ tipiAktif: false });
      if (m.mesaj) ganimetBildir(m.mesaj, '#bfefff');
    } else if (m.tip === 'tipi_hayatta') {
      profil.gorevIlerlet('tipi_hayatta', 1);
      dunyaAtlas?.yenile?.();
    } else if (m.tip === 'geceyarisi') {
      auroraAktif = true;
      tipiAktif = true;
      ses.saatKulesiCani(5); // Gece 12 Büyük Boss çıktığında 5 derin çan vuruşu!
      dunyaAtlas?.kuzeyDurumAyarla({ auroraAktif: true, tipiAktif: true });
      if (m.mesaj) ganimetBildir(m.mesaj, '#8ef5d4');
    } else if (m.tip === 'tasarim_kazan') {
      if (m.mesaj) ganimetBildir(m.mesaj, '#8ef5ff');
    } else if (m.tip === 'boss_can_calma') {
      if (m.mesaj) ganimetBildir(m.mesaj, '#ff7888');
    } else if (m.tip === 'geceyarisi_bit') {
      auroraAktif = false;
      dunyaAtlas?.kuzeyDurumAyarla({ auroraAktif: false });
      if (m.mesaj) ganimetBildir(m.mesaj, '#9ec4d8');
    } else if (m.tip === 'buz_taci_zafer') {
      if (m.kazanan) buzTaciSahipAd = m.kazanan;
      dunyaAtlas?.kuzeyDurumAyarla({ buzTaciSahip: buzTaciSahipAd });
      if (m.mesaj) ganimetBildir(m.mesaj, '#ffe588');
    }
  },
  sandikOdulGeldi(m) {
    const altin = Math.max(0, Math.round(Number(m.altin) || 0));
    const inci = Math.max(0, Math.round(Number(m.inci) || 0));
    const gulleEk = Math.max(0, Math.round(Number(m.gulle) || 0));
    const xp = Math.max(0, Math.round(Number(m.xp) || 0));
    const ruhKristal = Math.max(0, Math.round(Number(m.ruhKristal) || 0));
    if (altin > 0) profil.altinEkle(altin);
    if (inci > 0) profil.inciEkle(inci);
    if (ruhKristal > 0) profil.ruhKristalEkle?.(ruhKristal);
    if (gulleEk > 0) {
      profil.veri.cephane.demir = (profil.veri.cephane.demir || 0) + gulleEk;
      profil.kaydet();
    }
    if (xp > 0) profil.xpEkle(xp);
    profil.gorevIlerlet('sandik', 1);
    dunyaAtlas?.yenile?.();
    ses.hazine({ buyuk: inci > 0, gecikme: 0 });
    const grupEtiket = m.grupUyeSayisi ? `Grup 1/${m.grupUyeSayisi}` : '';
    odulEkrana(oyuncu.x, ana.grup.position.y + 16, oyuncu.z, { altin, inci, xp, gulle: gulleEk, etiket: grupEtiket });
    ekonomiUiGuncelle(); tersane?.ciz();
  },
  grupDavetGeldi(m) {
    bekleyenDavet = { gonderenId: m.gonderenId, gonderenAd: m.gonderenAd || 'Kaptan', deniz: DENIZ_ADI[m.harita] || '' };
    ses.isaret();
    grupDavetKutuCiz();
  },
  grupBilgiGeldi(m) {
    if (m?.mesaj) ganimetBildir(m.mesaj, '#72ffb8');
    grupDurumYenile();
  },
  filoDurumGeldi: m => filoPanel.durumGeldi(m),
  filoBilgiGeldi: m => filoPanel.bilgiGeldi(m),
  filoDavetGeldi: m => filoPanel.davetGeldi(m),
  filoListeGeldi: m => filoPanel.listeGeldi(m),
  filoBasvurOkGeldi: m => filoPanel.basvurOkGeldi(m),
  filoIsaretGeldi: m => filoPanel.isaretGeldi(m),
  filoDefterGeldi: m => filoPanel.defterGeldi(m),
  filoBagisOkGeldi: m => filoPanel.bagisOkGeldi(m),
  filoGulleGeldi: m => filoPanel.gulleGeldi(m),
  filoSevkiyatOkGeldi: m => filoPanel.sevkiyatGeldi(m),
  filoKacakciOkGeldi: m => filoPanel.kacakciOkGeldi(m),
  filoAdaGeldi: m => { filoAda.geldi(m); if (m.duyuru) ganimetBildir(`⚔️ ${m.duyuru}`, '#ffd56b'); },
  ihaleDurumGeldi: m => tersane?.ihaleDurumGeldi?.(m),
  ihaleTeklifSonucGeldi: m => tersane?.ihaleTeklifSonucGeldi?.(m),
  ihaleGecildinGeldi: m => tersane?.ihaleGecildinGeldi?.(m),
  ihaleOdulGeldi: m => tersane?.ihaleOdulGeldi?.(m),
  pazarDurumGeldi: m => ticaretSistemi?.pazarDurumGeldi(m),
  pazarSonucGeldi: m => ticaretSistemi?.pazarSonucGeldi(m),
  sohbetGeldi: m => sohbet.mesajGeldi(m),
  sohbetGecmisGeldi: m => sohbet.gecmisGeldi(m),
  sohbetCevrimiciGeldi: m => sohbet.cevrimiciGuncelle(m?.sayi),
  sohbetUyariGeldi: m => sohbet.uyariGoster(m?.mesaj),
  geriBildirimOkGeldi: m => sohbet.geriBildirimOkGeldi(m),
  geriBildirimHataGeldi: m => sohbet.uyariGoster(m?.mesaj),
  ozellikDurumGeldi(m) {
    if (Array.isArray(m?.slotlar) && profil.ozellikSlotSenkronla(m.slotlar)) {
      ozellikleriUygula();
    }
    kaptanProfil?.yenile?.();
  },
  npcSeslenGeldi(m) {
    const konusan = dusmanById.get(m?.npcId);
    if (konusan && !konusan.refakat) konusan.sozT = sonKorsanSoz = T;
    if (m?.npcId && m?.metin) npcBalonGoster(m.npcId, m.metin, m.renk || '#d4a756', m.sure || 3.4);
  },
  canliGuncelleGeldi(m) {
    canliOzellestirmeIsle(m, true);
  },
  oyuncuProfilGuncellendi(o) {
    const model = GEMI_MODELLERI.find(x => x.id === o.gemiModeli) || GEMI_MODELLERI[0];
    const maxHp = Math.max(50, o.maxHp || model.maxHp || 100);
    let u = uzakOyuncular.get(o.id);
    if (!u) {
      // Ön-hazırlamalı 3D prototip (AOI dışında gizli & uyku modunda; 380m'ye girince 0ms hazır!)
      const mesh = uzakKaptanGemisi(ana, o);
      mesh.visible = false;
      S.add(mesh);
      const halka = gemiHalkasi(S, 0x5eeeff, 0x269cb8);
      halka.scale.setScalar(model.olcek || 1);
      halka.visible = false;
      const muhurTag = o.muhur && MUHUR_ROZET[o.muhur] ? `${MUHUR_ROZET[o.muhur].simge} ` : '';
      const can = canCubugu(S, { tip: 'uzak', ad: muhurTag + (o.ad || 'Kaptan').toLocaleUpperCase('tr-TR'), maxCan: maxHp });
      can.rozetAyarla?.(o.seciliRozet || '');
      can.s.visible = false;
      const kalkan = kalkanBalonu(S, 0x55f0b0);
      const s = {
        tip: 'oyuncu_pvp', x: LIMAN.baslangic.x, z: LIMAN.baslangic.z, h: LIMAN.baslangic.h, v: 0, open: .5,
        hp: maxHp, maxHp, sh: 0,
        recoilRoll: 0, recoilRollV: 0, recoilPitch: 0, recoilPitchV: 0,
        gemiOlcek: model.olcek || 1, saldiriSure: 0, dead: 0
      };
      u = {
        id: o.id, uyeNo: o.uyeNo || '', rutbeSv: o.rutbeSv || o.seviye || 1, refakatTuccarNo: o.refakatTuccarNo || '', refakatBag: false,
        ad: o.ad || 'Kaptan', muhur: o.muhur || '', seciliRozet: o.seciliRozet || '', pvpSeri: o.pvpSeri || 0, pvp: true, grupId: o.grupId || '', ayniGrup: false,
        kanunsuz: !!o.kanunsuz, limanSavasta: !!o.limanSavasta,
        kargoDolu: Number(o.kargoDolu) || 0,
        filoId: o.filoId || '', filoKisaltma: o.filoKisaltma || '', filoRenk: o.filoRenk || '', filoIliski: 'tarafsiz',
        aoiAktif: false, s,
        tx: s.x, tz: s.z, th: s.h, tv: 0,
        paketT: 0, paketYas: 0, tOmega: 0, sonSunucuH: s.h,
        gemiModeli: model.id, yelken: o.yelken || '#dfd4bc',
        yelkenPaket: o.yelkenPaket || '', yelkenFloat: o.yelkenFloat ?? .22,
        govdeBoya: o.govdeBoya || '',
        mesh, halka, can, kalkan
      };
      uzakOyuncular.set(o.id, u);
      if (u.kargoDolu > 0) {
        ticaretSistemi?.uzakKargoGuncelle?.(u.mesh, u.kargoDolu);
        u.can?.kargoAyarla?.(u.kargoDolu);
      }
      pvpLiderEtiketleriYenile();
      grupDurumYenile();
      ticaretSistemi?.yenile?.();
      ganimetBildir(`⚓ ${u.ad} (${model.ad}) denize katıldı!`, '#78f0ff');
    } else {
      if (o.uyeNo && o.uyeNo !== u.uyeNo) u.uyeNo = o.uyeNo;
      if ((o.rutbeSv || 1) !== (u.rutbeSv || 1)) {
        u.rutbeSv = o.rutbeSv || 1;
        u.can.rutbeAyarla?.(u.rutbeSv);
        gemiHalkaRutbeAyarla(S, u.halka, u.rutbeSv);
      }
      if ((o.refakatTuccarNo || '') !== (u.refakatTuccarNo || '')) {
        u.refakatTuccarNo = o.refakatTuccarNo || '';
        pvpLiderEtiketleriYenile();
      }
      ticaretSistemi?.yenile?.();
      if ((o.grupId || '') !== (u.grupId || '')) {
        u.grupId = o.grupId || '';
        grupDurumYenile();
      }
      u.limanSavasta = !!o.limanSavasta;
      if (!!o.kanunsuz !== !!u.kanunsuz) {
        u.kanunsuz = !!o.kanunsuz;
        u.can.araniyorAyarla?.(u.kanunsuz);
        kralKatiliLonca?.yenile?.();
      }
      const yeniKargo = Number(o.kargoDolu) || 0;
      if (yeniKargo !== (u.kargoDolu || 0)) {
        u.kargoDolu = yeniKargo;
        ticaretSistemi?.uzakKargoGuncelle?.(u.mesh, u.kargoDolu);
        u.can?.kargoAyarla?.(u.kargoDolu);
      }
      if ((o.pvpSeri || 0) !== (u.pvpSeri || 0)) {
        u.pvpSeri = o.pvpSeri || 0;
        pvpLiderEtiketleriYenile();
      }
      if ((o.seciliRozet || '') !== (u.seciliRozet || '')) {
        u.seciliRozet = o.seciliRozet || '';
        u.can.rozetAyarla?.(u.seciliRozet);
      }
      if (maxHp !== u.s.maxHp) {
        u.s.maxHp = maxHp;
        u.can.maxCanAyarla?.(maxHp);
      }
      if ((o.ad && o.ad !== u.ad) || ((o.muhur || '') !== (u.muhur || ''))) {
        if (o.ad) u.ad = o.ad;
        u.muhur = o.muhur || '';
        const mTag = u.muhur && MUHUR_ROZET[u.muhur] ? `${MUHUR_ROZET[u.muhur].simge} ` : '';
        u.can.adAyarla(mTag + (u.ad || 'Kaptan').toLocaleUpperCase('tr-TR'));
        grupPanelCiz();
      }
      if (o.gemiModeli && o.gemiModeli !== u.gemiModeli) {
        const oncekiGor = u.mesh.visible;
        S.remove(u.mesh);
        gemiKaynakTemizle(u.mesh);
        u.mesh = uzakKaptanGemisi(ana, o);
        u.mesh.visible = oncekiGor;
        S.add(u.mesh);
        u.gemiModeli = model.id;
        u.s.gemiOlcek = model.olcek || 1;
        u.halka.scale.setScalar(u.s.gemiOlcek);
        u.yelkenPaket = o.yelkenPaket || '';
        u.yelkenFloat = o.yelkenFloat ?? .22;
        u.yelken = o.yelken || '#dfd4bc';
        u.govdeBoya = o.govdeBoya || '';
      } else if (
        (o.yelkenPaket ?? '') !== u.yelkenPaket ||
        Math.abs((o.yelkenFloat ?? .22) - u.yelkenFloat) > .005 ||
        (o.yelken && o.yelken !== u.yelken)
      ) {
        u.yelkenPaket = o.yelkenPaket || '';
        u.yelkenFloat = o.yelkenFloat ?? .22;
        u.yelken = o.yelken || '#dfd4bc';
        uzakKaptanYelkenGuncelle(u.mesh, o);
      }
      if ((o.govdeBoya || '') !== (u.govdeBoya || '')) {
        u.govdeBoya = o.govdeBoya || '';
        uzakKaptanBoyaGuncelle(u.mesh, u);
      }
    }
    u.can.guverteAyarla(Array.from(o.guverteler || '', Number));
    const filoDegisti = (o.filoId || '') !== (u.filoId || '') || (o.filoKisaltma || '') !== (u.filoKisaltma || '') || (o.filoRenk || '') !== (u.filoRenk || '');
    u.filoId = o.filoId || '';
    u.filoKisaltma = o.filoKisaltma || '';
    u.filoRenk = o.filoRenk || '';
    u.can.filoAyarla(u.filoKisaltma, u.filoRenk);
    u.filoIliski = u.filoId ? (filoPanel?.iliskiDurumu?.(u.filoId) || 'tarafsiz') : 'tarafsiz';
    u.can.filoIliskiAyarla?.(u.filoIliski);
    if (filoDegisti) grupPanelCiz();
    agDurumPlanla();
  },
  oyuncuGuncellendi(o) {
    let u = uzakOyuncular.get(o.id);
    if (!u) {
      // Profil paketi henüz gelmeden AOI paketi ulaştıysa anında kur
      const model = GEMI_MODELLERI.find(x => x.id === o.gemiModeli) || GEMI_MODELLERI[0];
      const maxHp = Math.max(50, o.maxHp || model.maxHp || 100);
      const mesh = uzakKaptanGemisi(ana, o);
      S.add(mesh);
      const halka = gemiHalkasi(S, 0x5eeeff, 0x269cb8);
      halka.scale.setScalar(model.olcek || 1);
      const muhurTag = o.muhur && MUHUR_ROZET[o.muhur] ? `${MUHUR_ROZET[o.muhur].simge} ` : '';
      const can = canCubugu(S, { tip: 'uzak', ad: muhurTag + (o.ad || 'Kaptan').toLocaleUpperCase('tr-TR'), maxCan: maxHp });
      can.rozetAyarla?.(o.seciliRozet || '');
      can.filoAyarla(o.filoKisaltma, o.filoRenk);
      const kalkan = kalkanBalonu(S, 0x55f0b0);
      const s = {
        tip: 'oyuncu_pvp', x: o.x, z: o.z, h: o.h, v: o.v || 0, open: .5,
        hp: o.hp ?? maxHp, maxHp, sh: o.sh || 0,
        recoilRoll: 0, recoilRollV: 0, recoilPitch: 0, recoilPitchV: 0,
        gemiOlcek: model.olcek || 1, saldiriSure: 0, dead: o.dead || 0
      };
      u = {
        id: o.id, uyeNo: o.uyeNo || '', rutbeSv: o.rutbeSv || o.seviye || 1, refakatTuccarNo: o.refakatTuccarNo || '', refakatBag: false,
        ad: o.ad || 'Kaptan', muhur: o.muhur || '', seciliRozet: o.seciliRozet || '', pvpSeri: o.pvpSeri || 0, pvp: true, grupId: o.grupId || '', ayniGrup: false,
        kanunsuz: !!o.kanunsuz, limanSavasta: !!o.limanSavasta,
        kargoDolu: Number(o.kargoDolu) || 0,
        filoId: o.filoId || '', filoKisaltma: o.filoKisaltma || '', filoRenk: o.filoRenk || '', filoIliski: 'tarafsiz',
        aoiAktif: true, s,
        tx: o.x, tz: o.z, th: o.h, tv: o.v || 0,
        paketT: performance.now(), paketYas: 0, tOmega: 0, sonSunucuH: o.h,
        gemiModeli: model.id, yelken: o.yelken || '#dfd4bc',
        yelkenPaket: o.yelkenPaket || '', yelkenFloat: o.yelkenFloat ?? .22,
        govdeBoya: o.govdeBoya || '',
        mesh, halka, can, kalkan
      };
      uzakOyuncular.set(o.id, u);
      if (u.kargoDolu > 0) {
        ticaretSistemi?.uzakKargoGuncelle?.(u.mesh, u.kargoDolu);
        u.can?.kargoAyarla?.(u.kargoDolu);
      }
      pvpLiderEtiketleriYenile();
      grupDurumYenile();
    } else {
      const simdiMs = performance.now();
      const oncekiHp = u.s.hp;
      const yeniGiris = !u.aoiAktif || !!o.ilkGiris;
      u.aoiAktif = true;
      if (!yeniGiris && u.paketT && u.sonSunucuH !== undefined) {
        const pDt = (simdiMs - u.paketT) / 1000;
        if (pDt > 0.015 && pDt < 0.35) {
          const dh = Math.atan2(Math.sin(o.h - u.sonSunucuH), Math.cos(o.h - u.sonSunucuH));
          const hamOmega = Math.max(-1.8, Math.min(1.8, dh / pDt));
          u.tOmega = (u.tOmega || 0) * 0.35 + hamOmega * 0.65;
        } else {
          u.tOmega = 0;
        }
      } else {
        u.tOmega = 0;
      }
      u.paketT = simdiMs;
      u.paketYas = 0;
      u.sonSunucuH = o.h;
      u.tx = o.x; u.tz = o.z; u.th = o.h; u.tv = o.v || 0;
      if (yeniGiris || Math.hypot(o.x - u.s.x, o.z - u.s.z) > 45 || (oncekiHp <= 0 && o.hp > 0)) {
        if (oncekiHp <= 0 && o.hp > 0) { korFx.sondur(u.s); firtinaFx.sondur(u.s); havaiFx.sondur(u.s); }
        u.s.x = o.x; u.s.z = o.z; u.s.h = o.h; u.s.v = o.v || 0;
      }
      u.s.hp = o.hp ?? u.s.hp;
      u.s.sh = o.sh || 0;
      const oDead = o.dead || 0;
      if (u.s.hp > 0 || oDead === 0 || yeniGiris || Math.abs(oDead - (u.s.dead || 0)) > .25) {
        u.s.dead = oDead;
      }
    }
    agDurumPlanla();
  },
  oyuncuAoiCikti(id) {
    const u = uzakOyuncular.get(id);
    if (!u) return;
    u.aoiAktif = false;
    u.mesh.visible = false;
    u.halka.visible = false;
    u.can.s.visible = false;
    u.can.guncelle(u.s.hp / (u.s.maxHp || 100), 0);
    u.kalkan.m.visible = false;
    fx.kurdeleGizle(u.s);
    korFx.sondur(u.s);
    firtinaFx.sondur(u.s);
    havaiFx.sondur(u.s);
    if (isaretDusman === u) isaretDusman = null;
    grupPanelCiz();
    agDurumPlanla();
  },
  oyuncuAyrildi(id) {
    const u = uzakOyuncular.get(id);
    if (u) {
      if (isaretDusman === u) { isaretDusman = null; spaceSaldiriKapat(); }
      fx.kurdeleSil?.(u.s);
      korFx.sondur(u.s);
      firtinaFx.sondur(u.s);
      havaiFx.sondur(u.s);
      gulleHavuz.kaynakTemizle(u);
      u.can.sil?.();
      u.kalkan?.sil?.();
      const k = dusmanKartlar.get(u);
      if (k) { k.el.remove(); dusmanKartlar.delete(u); }
      S.remove(u.mesh); gemiKaynakTemizle(u.mesh);
      gemiHalkasiSil(S, u.halka);
      S.remove(u.can.s);
      uzakOyuncular.delete(id);
      grupDurumYenile();
    }
    agDurumGuncelle();
  },
  pvpZafer(m) {
    const altin = typeof m.altinOdul === 'number' ? m.altinOdul : 550;
    const xp = typeof m.xpOdul === 'number' ? m.xpOdul : 180;
    const oran = typeof m.odulOran === 'number' ? m.odulOran : 1;
    const inci = typeof m.inciOdul === 'number' ? m.inciOdul : (oran >= 0.5 ? (oran >= 1 ? 10 : 5) : 0);
    if (altin > 0) profil.altinEkle(altin);
    if (inci > 0) profil.inciEkle(inci);
    if (xp > 0) profil.xpEkle(xp);
    profil.veri.batirilan++;
    const kazanilanSikke = Math.max(0, Math.round(Number(m.kazanilanSikke) || 0));
    profil.pvpZaferKaydet({
      aticiSeri: m.aticiSeri || 0,
      kirilanSeri: m.kirilanSeri || 0,
      kazanilanSikke
    });
    const ocSonuc = profil.kanDavasiZafer?.({
      uyeNo: m.kurbanUyeNo || '',
      ad: m.kurbanAd || '',
      seviye: m.kurbanSv || 1,
      rutbeSv: m.kurbanRutbe || m.kurbanSv || 1,
      filoKisaltma: m.kurbanFilo || '',
      haritaId: m.haritaId || aktifHaritaId
    });
    profil.seyirOlay?.('pvp', {
      harita: m.haritaId || aktifHaritaId,
      hedefAd: m.kurbanAd || 'Rakip Kaptan',
      seri: m.aticiSeri || 1
    });
    if (m.ocAlindi || ocSonuc?.ocAlindi) {
      ses.ocAlindi?.();
      pvpLiderEtiketleriYenile();
      durumSimdiYolla();
      ganimetBildir(`🩸 ÖÇ ALINDI! ${m.kurbanAd || 'Rakip'} kaptanından kan borcunu tahsil ettin!`, '#ff7e6b', 5600);
    }
    ekonomiUiGuncelle();
    tersane?.ciz();
    kralKatiliLonca?.yenile?.();
    ses.hazine({ buyuk: true, gecikme: 0.14 });
    const kurbanU = m.kurbanId ? uzakOyuncular.get(m.kurbanId) : null;
    const kx = kurbanU?.s?.x ?? oyuncu.x;
    const kz = kurbanU?.s?.z ?? oyuncu.z;
    const ky = (kurbanU?.mesh?.position?.y ?? ana.grup.position.y) + 18;
    const etiketParca = [];
    if (m.aticiSeri >= 2) etiketParca.push(`☠ ×${m.aticiSeri} Seri`);
    if (m.kirilanSeri >= 3) etiketParca.push(`💀 ×${m.kirilanSeri} Kırıldı`);
    if (oran < 1) etiketParca.push(oran === 0 ? '5 dk Koruma' : `%${Math.round(oran * 100)} Ödül`);
    odulEkrana(kx, ky, kz, { altin, inci, xp, sikke: kazanilanSikke, etiket: etiketParca.join(' · ') });
    if (m.kanunsuzOldu && m.kanunsuzBitisMs) {
      profil.veri.kanunsuzBitisMs = m.kanunsuzBitisMs;
      profil.kaydet();
      ganimetBildir('☠ KANUNSUZ DAMGASI (10 dk)! %35+ zayıf kaptana saldırdın: 0 Sikke, güvenli liman girişi kilitlendi!', '#ff5e52');
    } else if (altin === 0 && inci === 0 && kazanilanSikke === 0) {
      ganimetBildir(`⚔ ${m.kurbanAd || 'Rakip Kaptan'} batırıldı (Aynı hedef · 5 dk koruma)`, '#ffe082');
    }
  },
  kanDeniziGeldi(m) {
    const biten = profil.kanDeniziEkle(m);
    if (biten.length) ag.filoGunlukGorevYolla();
    if (!biten.length) return;
    ekonomiUiGuncelle(); tersane?.ciz();
    ses.gorevTamam();
    odulEkrana(oyuncu.x, 18, oyuncu.z, {
      altin: biten.reduce((t, k) => t + k.altin, 0), inci: biten.reduce((t, k) => t + k.inci, 0),
      etiket: 'Günlük Görev Ödülü'
    });
  },
  bogulmusBasla() { bogulmus.basla(); },
  bogulmusBitti() { bogulmus.batti(); },
  pvpKayip(m) {
    if (m?.katilAd) {
      profil.kanDavasiBatirildim?.({
        uyeNo: m.katilUyeNo || '',
        ad: m.katilAd,
        seviye: m.katilSv || 1,
        rutbeSv: m.katilRutbe || m.katilSv || 1,
        filoKisaltma: m.katilFilo || '',
        haritaId: m.haritaId || aktifHaritaId,
        sebep: m.sebep || 'acik_deniz'
      });
      pvpLiderEtiketleriYenile();
      kralKatiliLonca?.yenile?.();
      durumSimdiYolla();
    }
    if (m?.kanunsuzTemizlendi && profil.veri.kanunsuzBitisMs) {
      profil.veri.kanunsuzBitisMs = 0;
      profil.kaydet();
      kralKatiliLonca?.yenile?.();
    }
    const kayip = Math.max(0, Math.min(5, Math.round(Number(m?.sikkeKaybi) || 0)));
    if (kayip > 0 && (profil.veri.kralKatiliSikke || 0) > 0) {
      const dusulen = Math.min(profil.veri.kralKatiliSikke, kayip);
      profil.veri.kralKatiliSikke = Math.max(0, profil.veri.kralKatiliSikke - dusulen);
      profil.kaydet();
      ekonomiUiGuncelle();
      kralKatiliLonca?.yenile?.();
      ganimetBildir(`💀 Batış Kaybı: -${dusulen} Kral Katili Sikkesi kaybedildi! (Savaş Gücü: ${m?.savasGucu || 0})`, '#ff7866');
    }
  },
  pvpDuyuru(m) {
    kralKatiliLonca?.yenile?.();
    if (m.katilId !== ag.id && m.kurbanId !== ag.id) {
      if (m.ocAlindi) {
        ganimetBildir(`🩸 ÖÇ ALINDI! ${m.katilAd}, ${m.kurbanAd} kaptanından kan borcunu tahsil etti!`, '#ff8875');
      } else if (m.kirilanSeri >= 3) {
        const skNot = m.suikastSikke > 0 ? ` (+${m.suikastSikke} Kral Katili Sikkesi)` : '';
        ganimetBildir(`💀 KRAL KATİLİ! ${m.katilAd}, ${m.kurbanAd} kaptanının ×${m.kirilanSeri} serisini bitirdi!${skNot}`, '#ff9468');
      } else if (m.liderId === m.katilId && m.aticiSeri >= 3) {
        ganimetBildir(`☠ DENİZ CELLADI: ${m.katilAd}, ${m.kurbanAd} gemisini batırdı! (Batmadan ×${m.aticiSeri})`, '#ffd56b');
      } else {
        ganimetBildir(`⚔ PvP: ${m.katilAd}, ${m.kurbanAd} gemisini batırdı!`, '#ffd56b');
      }
    }
  },
  pvpLiderGeldi(liderId) {
    pvpLiderId = liderId || '';
    pvpLiderEtiketleriYenile();
  },
  rutbeGosterGeldi(m) {
    const u = m?.id ? uzakOyuncular.get(m.id) : null;
    if (!u) return;
    u.can.rutbeGosterOynat?.(m.rutbeSv || u.rutbeSv || 1);
    gemiHalkaDarbeOynat(S, u.halka);
    ses.rutbeGoster?.(m.rutbeSv || u.rutbeSv || 1, true);
  },
  kervanMuhafizDavetGeldi(m) { ticaretSistemi?.muhafizDavetGeldi?.(m); },
  kervanMuhafizCevapGeldi(m) { ticaretSistemi?.muhafizCevapGeldi?.(m); },
  kervanMuhafizBasladiGeldi(m) { ticaretSistemi?.muhafizSozlesmeBasladi?.(m); pvpLiderEtiketleriYenile(); },
  kervanMuhafizDurumGeldi(m) { ticaretSistemi?.muhafizDurumGuncelle?.(m); },
  kervanMuhafizOdulGeldi(m) { ticaretSistemi?.muhafizOdulGeldi?.(m); pvpLiderEtiketleriYenile(); },
  kervanMuhafizKayipGeldi(m) { ticaretSistemi?.muhafizKayipGeldi?.(m); pvpLiderEtiketleriYenile(); kralKatiliLonca?.yenile?.(); },
  kervanMuhafizIadeGeldi(m) { ticaretSistemi?.muhafizIadeGeldi?.(m); pvpLiderEtiketleriYenile(); },
  baglantiOncesiTemizle() {
    yerelKuzeySifirla();
    // V4.4.1: Yeni odaya bağlanmadan hemen önce tüm eski NPC/sandık/fıçı/uzak oyuncu/gülle varlıklarını 0 sızıntıyla temizle
    gulleHavuz.hepsiniTemizle?.();
    ofx.temizle(); korFx.temizle(); firtinaFx.temizle(); havaiFx.temizle(); ozelSalvolar.clear();
    salvolar.clear();
    isaretDusman = null;
    otoSaldiriHedef = null;
    spaceSaldiriKapat();
    for (let i = dusmanlar.length - 1; i >= 0; i--) {
      if (dusmanlar[i].kervanMi) continue;
      sunucuNpcSil(dusmanlar[i].id);
    }
    npcKuyruk.clear();
    bossDusman = null;
    for (const id of [...uzakOyuncular.keys()]) {
      const u = uzakOyuncular.get(id);
      if (u) {
        fx.kurdeleSil?.(u.s);
        gulleHavuz.kaynakTemizle(u);
        const k = dusmanKartlar.get(u);
        if (k) { k.el.remove(); dusmanKartlar.delete(u); }
        u.can.sil?.(); u.kalkan?.sil?.();
        S.remove(u.mesh); gemiKaynakTemizle(u.mesh);
        gemiHalkasiSil(S, u.halka);
        S.remove(u.can.s);
      }
      uzakOyuncular.delete(id);
    }
    for (let i = sandiklar.length - 1; i >= 0; i--) S.remove(sandiklar[i].mesh);
    sandiklar.length = 0;
    for (let i = ficilar.length - 1; i >= 0; i--) { S.remove(ficilar[i].mesh); ficiKaynakTemizle(ficilar[i].mesh); }
    ficilar.length = 0;
  },
  refakatBattiGeldi() { ticaretSistemi?.refakatBatti(); },
  durumDegisti(bagli) {
    if (!bagli) filoAda.cevrimdisi();
    filoPanel.baglantiDegisti(bagli);
    sohbet.baglantiDegisti(bagli);
    if (bagli) {
      durumSimdiYolla();
    } else {
      sunucuBen.hazir = false;
      bogulmus.iptal();
      benimGrupId = '';
      pvpLiderId = '';
      benimPvpSeri = 0;
      pvpLiderEtiketleriYenile();
      bekleyenDavet = null;
      grupDavetKutuCiz();
      agOlaylar.baglantiOncesiTemizle();
      // Bağlantı koptuğunda tek oyunculu harita NPC'lerini temiz şekilde geri kur
      haritaNpcTanimlari(aktifHaritaId).forEach((t, i) => {
        const n = npcNesneKur(t, i * 1.35);
        dusmanlar.push(n);
        dusmanById.set(n.id, n);
      });
      bossDusman = dusmanlar.find(d => d.s.tip === 'boss') || null;
      aileYelkenleriniTazele();
      grupDurumYenile();
    }
    agDurumGuncelle();
  }
};
ag = agKur(agOlaylar);

let _agDurumTimer = 0;
function agDurumPlanla() {
  if (_agDurumTimer) return;
  _agDurumTimer = setTimeout(() => { _agDurumTimer = 0; agDurumGuncelle(); }, 250);
}
function aoiEkranGorunur(x, z) {
  const cx = C.position.y > 10 ? (C.position.x - KAMERA_YON.x * 600) : oyuncu.x;
  const cz = C.position.y > 10 ? (C.position.z - KAMERA_YON.z * 600) : oyuncu.z;
  const dx = x - cx, dz = z - cz;
  const sx = dx * KAMERA_SAG.x + dz * KAMERA_SAG.z;
  if (sx < -(C.right + 42) || sx > (C.right + 42)) return false;
  const sy = dx * KAMERA_YUKARI.x + dz * KAMERA_YUKARI.z;
  return sy >= -(C.top + 42) && sy <= (C.top + 42);
}
function agDurumGuncelle() {
  if (!agDurumEl) return;
  agDurumEl.classList.toggle('online', ag.bagli);
  if (!ag.bagli) { agDurumEl.textContent = 'Tek Oyunculu'; return; }
  const toplam = uzakOyuncular.size + 1;
  const yakin = ag.aoiOyuncuSayisi + 1;
  // Dar sağ sütunda kısa yazı; ayrıntı üzerine gelince görünür.
  agDurumEl.textContent = toplam > yakin ? `● Online · ${yakin}/${toplam}` : `● Online · ${toplam} Kaptan`;
  agDurumEl.title = toplam > yakin
    ? `Online · 20Hz · AOI (${yakin}/${toplam} Kaptan)`
    : `Online · 20Hz · AOI (${toplam} Kaptan)`;
}

// ---- Gemi Modelleri için Sıfır-Takılmalı Tembel 3D Stüdyo İkon/Vitrin Portreleri ----
// Açılışta 9× glReadPixels yapmaz → 0ms açılış lagı! Sadece Tersane [B] açıldığında kare başına 1 gemi çekilir.
const gemiKatalogPortreleri = gemiPortre.katalog;
let katalogKirli = true;
let portreKirli = true;
function portreTazeleIstek() {
  if (env?.acik) {
    portreKirli = false;
    gemiPortre.guncelle(portreAyar());
  } else {
    portreKirli = true;
  }
}
function gemiKatalogTazele() {
  katalogKirli = false;
  return gemiPortre.katalogUretKademeli(
    (boya, yelken) => {
      govdeBoyaUygula(boya || gecerliAnaGemiBoyasiAl(GEMI_MODELLERI.find(x => x.id === profil.veri.gemiModeli) || GEMI_MODELLERI[0]));
      if (yelken) yelkenFloatUygula(yelken);
      else if (env.takili.yelken) yelkenFloatUygula(env.takili.yelken);
    },
    dna => {
      if (dna === '__geri__') gemiArmasiDegistir(ana, aktifArmaOpt || { yelkenStil: 'klasik' });
      else gemiArmasiDegistir(ana, dna || { yelkenStil: 'klasik' });
    },
    GEMI_MODELLERI,
    () => { if (tersane?.acik) tersane.ciz(); if (limanPanel?.acik) limanPanel.ciz(); if (filoPanel?.acik) filoPanel.yenile?.(); ticaretSistemi?.portreleriTazele(); },
    () => { if (tersane?.acik) tersane.ciz(); if (limanPanel?.acik) limanPanel.ciz(); if (filoPanel?.acik) filoPanel.yenile?.(); ticaretSistemi?.portreleriTazele(); }
  );
}
function katalogKirliIsaretle() {
  katalogKirli = true;
  if (tersane?.acik || limanPanel?.acik) gemiKatalogTazele();
}
function gemiCanliCiz(tuval, model, kamera) {
  gemiPortre.canliModelCiz(
    tuval,
    model,
    (boya, yelken) => {
      govdeBoyaUygula(boya || gecerliAnaGemiBoyasiAl(GEMI_MODELLERI.find(x => x.id === profil.veri.gemiModeli) || GEMI_MODELLERI[0]));
      if (yelken) yelkenFloatUygula(yelken);
      else if (env.takili.yelken) yelkenFloatUygula(env.takili.yelken);
    },
    dna => {
      if (dna === '__geri__') gemiArmasiDegistir(ana, aktifArmaOpt || { yelkenStil: 'klasik' });
      else gemiArmasiDegistir(ana, dna || { yelkenStil: 'klasik' });
    },
    kamera
  );
}
glbGovdeHazirDinle(() => {
  portreTazeleIstek();
  katalogKirliIsaretle();
  for (let i = 0; i < dusmanlar.length; i++) dusmanlar[i].ruhBoyaYenile?.();
  elektrikKalibi.hazirla(ana.grup);
});

// Her gemi kendi yelkenini hatırlar: gemi değişince ya da oyun açılınca yelken o gemiden gelir, önceki gemiden taşınmaz.
function gemiYelkeniHatirla(esya, modelId = profil.veri.gemiModeli) {
  if (!gemiKuruldu || !esya || !modelId) return;
  const kayit = { ...esya };
  const eski = profil.veri.gemiYelkenleri?.[modelId];
  if (eski && eski.gorselId === kayit.gorselId && eski.float === kayit.float && eski.id === kayit.id) return;
  profil.veri.gemiYelkenleri = { ...(profil.veri.gemiYelkenleri || {}), [modelId]: kayit };
  profil.kaydet();
}
function ozelTasarimGemiMi(model) {
  return !!(model && (model.koleksiyon || model.kuzeyOzel));
}

// Başka bir özel tasarım geminin kendi sancağı mı? (Açılışta o gemiden kalan yelken bu gemiye taşınmaz.)
function baskaGemininYelkeniMi(model, esya) {
  const gid = esya?.gorselId;
  if (!gid || gid === model?.varsayilanYelken?.gorselId) return false;
  return GEMI_MODELLERI.some(m => m.id !== model?.id && (m.koleksiyon || m.kuzeyOzel) &&
    m.varsayilanYelken?.gorselId === gid && gid !== 'ana_elit_1');
}

// ---- Yacumama'ya her geçişte oynayan binme anı (görünüm ve ses; değerlere dokunmaz) ----
let binmeAni = null, binmeHp = 0;
function gemiyeBinildi(model) {
  binmeAni?.kapat();
  if (model?.id !== 'celik_ruzgar' || oyuncu.hp <= 0) return;
  tersane.acKapa(false);
  limanPanel.denizeCik();
  const b = ses.ayarlar.acik ? ses.muzikBaglam?.() : null;
  binmeHp = oyuncu.hp;
  binmeAni = yacumamaAni({
    kap: document.body, gemi: ana.grup, govde: ana.govde, ses: b ? { ctx: b.ctx, cikis: b.hedef } : null,
    bitti: () => { binmeAni = null; hasarIsit([ana.grup]); }
  });
}

// ---- Gemi Modeli Uygulayıcı (Şalopa → Korvet → Kalyon → Büyük Fırkateyn → Doğu Fırkateyn DNA!) ----
function gemiModeliUygula(model, ilk = false, opt = {}) {
  if (!model) return;
  setTimeout(() => hasarIsit([ana.grup]), 3000); // yeni geminin hasar shader'ları önceden (GLB yüklenince)
  const sk = oyuncu.sk || skillStatHesapla(profil.veri.skiller);
  const guv = guverteBonusHesapla(profil.veri.guverteler);
  const oz = tumOzellikStatAl();
  oyuncu.sk = sk;
  oyuncu.oz = oz;
  const eskiMax = oyuncu.maxHp || 165;
  const yeniMax = Math.round((model.maxHp + (sk.maxHpEk || 0)) * (1 + ((sk.maxHpYuzde || 0) + guv.hpYuzde + (oz.hpYuzde || 0)) / 100));
  oyuncu.maxHp = yeniMax;
  oyuncu.zirh = model.zirh || 0;
  if (ilk) oyuncu.hp = yeniMax;
  else oyuncu.hp = Math.min(yeniMax, Math.max(oyuncu.hp, oyuncu.hp + (yeniMax - eskiMax)));
  oyuncu.gemiHizEk = model.hizEk || 0;
  oyuncu.gemiDonusEk = model.donusEk || 0;
  oyuncu.gemiHasarC = model.hasarC || 1;
  oyuncu.gemiMenzilEk = model.menzilEk || 0;
  oyuncu.gemiOlcek = model.olcek || 1;
  oyuncu.guverteHizEk = guv.hizYuzde || 0;
  oyuncu.guverteHasarEngel = guv.hasarEngel || 0;
  aktifArmaOpt = model.armaDna ? { ...model.armaDna, govdeUzunluk: model.govdeUzunluk || model.armaDna.govdeUzunluk || 1 } : null;
  const yeniAnahtar = aktifArmaOpt ? JSON.stringify(aktifArmaOpt) : 'klasik';
  if (yeniAnahtar !== aktifArmaAnahtar || opt.zorlaYenile) {
    aktifArmaAnahtar = yeniAnahtar;
    gemiArmasiDegistir(ana, aktifArmaOpt || { yelkenStil: 'klasik' });
  }
  const aktifBoya = gecerliAnaGemiBoyasiAl(model);
  if (aktifBoya) govdeBoyaUygula(aktifBoya);
  ana.grup.scale.setScalar(oyuncu.gemiOlcek);
  oyuncuG.halka.scale.setScalar(oyuncu.gemiOlcek);
  const mevcutYelken = env.takili.yelken;
  const hatirlanan = profil.veri.gemiYelkenleri?.[model.id];
  const hatirlananGecerli = !!(hatirlanan && (hatirlanan.gorselId || hatirlanan.id === 'sade_keten') && !baskaGemininYelkeniMi(model, hatirlanan));
  // Hatırlanan yelken yoksa: özel tasarım gemi her zaman kendi sancağıyla açılır; diğer gemiler açılışta mevcut yelkeni korur.
  const mevcutKorunur = ilk && !ozelTasarimGemiMi(model) && !!mevcutYelken?.gorselId && !baskaGemininYelkeniMi(model, mevcutYelken);
  if (!opt.yelkenKoru && hatirlananGecerli) {
    env.gorunumYelkenAyarla(hatirlanan);
    yelkenFloatUygula(hatirlanan);
  } else if (!opt.yelkenKoru && model.varsayilanYelken && !mevcutKorunur) {
    const vy = model.varsayilanYelken;
    const pkt = OZEL_YELKEN_PAKETLERI.find(p => p.id === vy.paketId);
    const yeniYelken = {
      ...(mevcutYelken || {}),
      tip: 'yelken',
      seriId: vy.paketId,
      paketId: vy.paketId,
      gorselId: vy.gorselId,
      ad: pkt?.ad || vy.ad || 'Beyaz Pamuk',
      temelRenk: pkt?.temelRenk || vy.temelRenk || '#dde4ea',
      amblem: pkt?.amblem || vy.amblem || '#1f4f82',
      amblem2: pkt?.amblem2 || vy.amblem2 || '#ffffff',
      desen: pkt?.desen || vy.desen || 'pusula',
      float: vy.float
    };
    env.gorunumYelkenAyarla(yeniYelken); // kalıcı: sonraki açılışta ve ağda da bu yelken
    yelkenFloatUygula(yeniYelken);
    if (pkt && elitSinifGemiMi(model) && !profil.veri.sahipYelkenKademeler.includes(`${vy.paketId}:2`)) {
      profil.veri.sahipYelkenKademeler.push(`${vy.paketId}:2`);
      profil.kaydet();
    }
  } else if (mevcutYelken) {
    yelkenFloatUygula(mevcutYelken);
  }
  gemiKuruldu = true;
  gemiYelkeniHatirla(env.takili.yelken, model.id);
  oyuncuG.can.maxCanAyarla?.(oyuncu.maxHp);
  oyuncuG.can.ciz(oyuncu.hp / oyuncu.maxHp);
  oyuncuG.can.guverteAyarla(guv.duzeltilmis);
  oyuncu.gemiToplamKap = model.toplamKap || 16;
  env.gemiKapasiteAyarla(model, ilk);
  portreTazeleIstek();
  env.vitrinYenile();
  ticaretSistemi?.senkronla?.();
  if (!opt.sessizAg) durumSimdiYolla();
}

let sonCanliSurum = 0;
function canliOzellestirmeIsle(veri, bildir = false) {
  if (!veri || typeof veri !== 'object') return;
  if (veri.surum && veri.surum <= sonCanliSurum) return;
  if (veri.surum) sonCanliSurum = veri.surum;

  const tazeleYelkenler = () => {
    uzakYelkenOnbellegiTemizle();
    aileYelkenleriniTazele();
    const takiliY = env.takili.yelken;
    if (takiliY) {
      const guncelPkt = OZEL_YELKEN_PAKETLERI.find(p => p.id === takiliY.paketId || p.gorselId === takiliY.gorselId);
      if (guncelPkt) {
        takiliY.temelRenk = guncelPkt.temelRenk;
        takiliY.renkKod = guncelPkt.renkKod;
      }
      yelkenFloatUygula(takiliY);
    }
    uzakOyuncular.forEach(u => uzakKaptanYelkenGuncelle(u.mesh, u));
    portreTazeleIstek();
    katalogKirliIsaretle();
    env.vitrinYenile();
    tersane?.ciz();
  };

  const { anaDegisti, yelkenDegisti } = canliOzellestirmeUygula(veri, tazeleYelkenler);

  if (anaDegisti) {
    const elitModel = GEMI_MODELLERI.find(m => m.id === 'elit_gemi' || m.anaElit);
    if (elitModel && profil.veri.gemiModeli === elitModel.id) {
      gemiModeliUygula(elitModel, false, { yelkenKoru: true, zorlaYenile: true, sessizAg: true });
    }
    // Çevrimiçi diğer kaptanlardan ELİT GEMİ kullananların 3D gemisini de anında yenile!
    if (elitModel) {
      for (const u of uzakOyuncular.values()) {
        if (u.gemiModeli !== elitModel.id) continue;
        const oncekiGor = u.mesh.visible;
        S.remove(u.mesh);
        gemiKaynakTemizle(u.mesh);
        u.mesh = uzakKaptanGemisi(ana, {
          gemiModeli: u.gemiModeli,
          yelken: u.yelken,
          yelkenPaket: u.yelkenPaket,
          yelkenFloat: u.yelkenFloat,
          govdeBoya: u.govdeBoya
        });
        u.mesh.visible = oncekiGor;
        S.add(u.mesh);
        u.s.gemiOlcek = elitModel.olcek || 1;
        u.halka.scale.setScalar(u.s.gemiOlcek);
      }
    }
    katalogKirliIsaretle();
    tersane?.ciz();
  }

  if (yelkenDegisti) {
    env.vitrinYenile();
    tersane?.ciz();
  }

  if (bildir && (anaDegisti || yelkenDegisti) && veri.sonMesaj) {
    ganimetBildir(veri.sonMesaj, '#ffe278');
  }
}

// Aynı tarayıcıda açık olan Atölye sekmesinden anında yerel senkron + açılışta sunucudan güncel özelleştirmeyi çek
try {
  const bc = new BroadcastChannel('yelkenli_canli_ozellestirme');
  bc.onmessage = ev => { if (ev?.data) canliOzellestirmeIsle(ev.data, true); };
} catch {}
fetch('/api/canli-ozellestirme', { cache: 'no-store' })
  .then(r => r.ok ? r.json() : null)
  .then(d => { if (d && d.ok && (d.anaElit || d.elitYelkenler)) canliOzellestirmeIsle(d, false); })
  .catch(() => {});

// ---- [K] 25 Yeteneklik Kaptanlık & Sancak Kodeksi ----
skiller = skillerKur({
  profil,
  limandaMi: () => limanYakinMi(oyuncu.x, oyuncu.z),
  bildir: ganimetBildir,
  sesTik: () => ses.tik(),
  onKaptanAc: () => {
    kaptanKart.kaptanAc();
    ses.esyaSec('panel');
  },
  onSeyirAc: () => {
    kaptanKart.seyirAc();
    ses.esyaSec('panel');
  },
  skillerDegisti: (_sk, stat) => {
    oyuncu.sk = stat;
    const m = GEMI_MODELLERI.find(x => x.id === profil.veri.gemiModeli) || GEMI_MODELLERI[0];
    const eskiMax = oyuncu.maxHp || 165;
    const guv = guverteBonusHesapla(profil.veri.guverteler);
    const oz = tumOzellikStatAl();
    oyuncu.oz = oz;
    const yeniMax = Math.round((m.maxHp + (stat.maxHpEk || 0)) * (1 + ((stat.maxHpYuzde || 0) + guv.hpYuzde + (oz.hpYuzde || 0)) / 100));
    if (yeniMax !== eskiMax) {
      oyuncu.maxHp = yeniMax;
      if (oyuncu.hp > 0) oyuncu.hp = Math.min(yeniMax, oyuncu.hp + Math.max(0, yeniMax - eskiMax));
      oyuncuG.can.maxCanAyarla?.(yeniMax);
      oyuncuG.can.ciz(oyuncu.hp / yeniMax);
    }
    env.gemiKapasiteAyarla(m, false);
    ekonomiUiGuncelle();
    durumSimdiYolla();
  }
});
function tumOzellikStatAl() {
  const cephane = aileCephaneciBonusu(profil.veri.aileItibar);
  return statTopla(ozellikStatHesapla(profil.veri.ozellikSlotlari), kartVeKaptanStat(aktifKartPaketiAl(profil)), cephane);
}
oyuncu.sk = skiller.statAl();
oyuncu.oz = tumOzellikStatAl();
function ozellikleriUygula() {
  oyuncu.oz = tumOzellikStatAl();
  const aktM = GEMI_MODELLERI.find(x => x.id === profil.veri.gemiModeli) || GEMI_MODELLERI[0];
  gemiModeliUygula(aktM, false);
  oyuncuG.can.maxCanAyarla?.(oyuncu.maxHp);
  oyuncuG.can.ciz(oyuncu.hp / oyuncu.maxHp);
  kaptanProfil.yenile();
}

let sonGuverteBatmaTs = 0;
let oncekiOyuncuCanli = true;
function oyuncuBattiGuverteIsle() {
  const simdi = performance.now();
  if (simdi - sonGuverteBatmaTs < 2500) return;
  sonGuverteBatmaTs = simdi;
  ticaretSistemi?.oyuncuBatti?.();
  // Batışta savaş gücüne göre 1–5 Kral Katili Sikkesi kaybı (çevrimdışı / NPC batışı; çevrimiçi PvP'de sunucu pvp_kayip yollar)
  if (!ag?.bagli && (profil?.veri?.kralKatiliSikke || 0) > 0) {
    const guc = savasGucuHesapla({
      maxHp: oyuncu.maxHp,
      topAdet: oyuncu.bordaStat?.gruplar?.toplamAdet || 12,
      inciTopAdet: oyuncu.bordaStat?.gruplar?.inci?.adet || 0,
      seviye: profil.veri.seviye || 1
    });
    const kayip = Math.min(profil.veri.kralKatiliSikke, batisSikkeKaybi(guc));
    if (kayip > 0) {
      profil.veri.kralKatiliSikke = Math.max(0, profil.veri.kralKatiliSikke - kayip);
      profil.kaydet();
      kralKatiliLonca?.yenile?.();
      ganimetBildir(`💀 Batış Kaybı: -${kayip} Kral Katili Sikkesi kaybedildi!`, '#ff7866');
    }
  }
  const sonuc = profil?.guverteBatmaAzalt?.();
  if (!sonuc || !sonuc.azalanSayi) return;
  if (sonuc.kirilanlar.length) {
    const adlar = sonuc.kirilanlar.map(k => `${k.idx + 1}. ${k.ad}`).join(', ');
    const aktM = GEMI_MODELLERI.find(x => x.id === profil.veri.gemiModeli) || GEMI_MODELLERI[0];
    gemiModeliUygula(aktM, false, { yelkenKoru: true });
    ekonomiUiGuncelle();
    durumSimdiYolla();
    ganimetBildir(`💥 Dayanıklılığı biten güverte battı: ${adlar}! Fazla toplar çantaya alındı.`, '#ff8a66');
  }
  if (tersane?.acik) tersane.ciz();
  if (env?.acik) env.ciz();
}

// ---- Liman Tersanesi, Trade-Up, Görevler, Pazar, Gemi Modelleri & Liderlik ----
tersane = tersaneKur({
  profil, env, ag, bildir: ganimetBildir, sesSat: () => ses.satinAl(),
  gemiDegisti: (m, ilk) => { gemiModeliUygula(m, ilk); ekonomiUiGuncelle(); gemiyeBinildi(m); },
  guverteDegisti: () => {
    const m = GEMI_MODELLERI.find(x => x.id === profil.veri.gemiModeli) || GEMI_MODELLERI[0];
    gemiModeliUygula(m, false);
    ekonomiUiGuncelle();
    durumSimdiYolla();
  },
  zipkinDegisti: z => {
    if (!z) return;
    oyuncu.zipkinGuc = z.zipkinGuc;
    oyuncu.zipkinMenzil = z.menzil || AYAR.zipkinMenzil;
    oyuncu.zipkinDolumC = z.dolumC || 1;
    oyuncu.zipkinKritik = z.kritik || 5;
    oyuncu.zipkinZirhDelme = z.zirhDelme || 0;
  },
  govdeDegisti: b => { if (b) govdeBoyaUygula(b); portreTazeleIstek(); env.vitrinYenile(); durumSimdiYolla(); },
  vitrinAc: paketId => { tersane.acKapa(false); env.floatVitrinAc(paketId); },
  ekonomiGuncelle: () => ekonomiUiGuncelle(),
  gemiPortreleri: gemiKatalogPortreleri,
  gemiCanliCiz,
  onAcildi: () => { if (katalogKirli) gemiKatalogTazele(); },
  onItemAlindi: id => { if (id === 'demir' || id === 'kar' || id === 'kor' || id === 'firtina' || id === 'havai') egitim?.olay('gulle_alindi'); },
  limandaMi: () => limanYakinMi(oyuncu.x, oyuncu.z)
});
const _rehberP = new THREE.Vector3();
yeniEsyaRehberiKur({ profil, env, savas: {
  harita: () => aktifHaritaId,
  canli: () => oyuncu.hp > 0,
  konum: () => oyuncu,
  kilitli: () => !!isaretDusman,
  saldiriyor: () => spaceSaldiriAktif,
  // En yakın zayıf düşmanın ekrandaki yeri (rehber oku için); ekran dışındaysa disarida: true
  dusmanEkran: () => {
    let n = null, enAz = Infinity;
    for (const x of dusmanlar) {
      if (x.s.hp <= 0 || x.s.tip === 'boss' || x.kervanMi || x.kule) continue;
      _rehberP.set(x.s.x, 14, x.s.z).project(C);
      const disarida = _rehberP.z > 1 || Math.abs(_rehberP.x) > .92 || _rehberP.y > .72 || _rehberP.y < -.78;
      // Önce ekrandaki, sonra zayıf ve yakın olan
      const puan = Math.hypot(x.s.x - oyuncu.x, x.s.z - oyuncu.z) + (x.kademe - 1) * 250 + (disarida ? 5000 : 0);
      if (puan < enAz) { enAz = puan; n = { x: (_rehberP.x + 1) / 2 * innerWidth, y: (1 - _rehberP.y) / 2 * innerHeight, disarida }; }
    }
    return n;
  }
} });
egitim = egitimKur({
  profil, env, tersane, filoPanel, yeminModal,
  digerPanelleriKapat: () => { env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); dunyaAtlas?.kapat?.(); kralKatiliLonca.kapat(); filoPanel.kapat(); kaptanProfil.kapat(); ayarlarAcKapa(false); },
  ekonomiGuncelle: () => ekonomiUiGuncelle(),
  bildir: ganimetBildir,
  ses
});
gemiModeliUygula(GEMI_MODELLERI.find(x => x.id === profil.veri.gemiModeli) || GEMI_MODELLERI[0], true);
// Özel sanat eseri yelken görselleri yüklendiğinde 3D gemi ve aktif panelleri 0-takılmayla tazele
yelkenGorselleriHazir(() => {
  uzakYelkenOnbellegiTemizle();
  aileYelkenleriniTazele();
  yelkenFloatUygula(env.takili.yelken);
  uzakOyuncular.forEach(u => uzakKaptanYelkenGuncelle(u.mesh, u));
  portreTazeleIstek();
  katalogKirliIsaretle();
  env.vitrinYenile();
  if (tersane?.acik) tersane.ciz();
  if (aktifHaritaId === 'map2' || profil.haritaGiris('map2', testKuzeyAcik).acik) kuzeyGemileriIsit();
  haritaAileleriIsit(aktifHaritaId);
  santoriniGemileriIsit();
});

// Derlenen shader'ın son adımı ilk kullanıldığı karede yapılır ve o kareyi bekletir (ilk hedef çizgisi, ilk hasar görüntüsü): önden bitirilir.
// sira: oyun sürerken kare başına bir tane; değilse (yükleme ekranı) hepsi birden
function programlariBitir(sira) {
  const liste = [...R.info.programs];
  const adim = () => {
    const p = liste.pop(); if (!p) return false;
    try { if (p.program && p.isReady()) p.getUniforms(); } catch (e) { /* ısıtma kritik değil */ }
    return true;
  };
  if (!sira) { while (adim()); return; }
  const kare = () => { if (adim()) requestAnimationFrame(kare); };
  kare();
}

// Efekt ısıtma: ilk isabet/batışta shader derleme takılması olmasın diye, açılışta görüş dışındaki bir kukla gemide
// hasar katmanı + patlama + batış (+ V4.1 parçalanma) bir kez sessizce oynatılır ve shader'lar önceden derlenir.
function efektIsit() {
  let kukla;
  try { kukla = aileNpcGemisi(ana, 'lotus', 1); } catch (e) { kukla = null; }
  if (!kukla) { hazirlikEfektBitti(); return; }
  const p = kukla.position.set(oyuncu.x + 2600, 0, oyuncu.z + 2600);
  S.add(kukla);
  const derle = () => { try { R.compile(S, C); dokulariHazirla(S); } catch (e) { /* ısıtma kritik değil */ } };
  // Yanan gemi katmanı (Amaterasu ve Kor Güllesi; gövde/yelken/kıvılcım shader'ları): ilk yanan gemide derleme takılması olmasın
  try { bossKorIsit(S); } catch (e) { /* ısıtma kritik değil */ }
  const korHazir = Promise.resolve(korFx.E.hazirla(R, C)).catch(() => { /* ısıtma kritik değil */ });
  try { elektrikKalibi.hemen(ana.grup); } catch (e) { /* ısıtma kritik değil */ } // Fırtına: kendi gemimin elektrik kalıbı; diğer türlerinki ilk gülle havadayken çıkar
  try {
    hasarG.gemi(kukla, .15, 1 / 60, .6);
    fx.patlama({ x: p.x, y: 1, z: p.z }, T, 1.75);
    ofx.kim(false); ofx.isabet(0, p.x, 1, p.z); ofx.gulle(0, p.x, 1, p.z, p.x + 40, 1, p.z, 4, .8);
    fx.gemiPatlamasi(kukla, T, 1);
    fx.kritikBatma(kukla, T, 1, { dogalSu: !!grafikAyarAl().kritikV41 });
    if (grafikAyarAl().kritikV41) v41.final(kukla, 1, { g: 0, gC: 0, benimVurus: false, parcaHazir: (pg, pv) => hasarG.parcaBagla(kukla, pg, pv) });
  } catch (e) { /* ısıtma kritik değil */ }
  derle();
  // Gecikmeli doğan parçacık/enkazlar için birkaç kez daha; sonra kukla kaldırılır
  [400, 1000].forEach(ms => setTimeout(derle, ms));
  setTimeout(() => { derle(); korHazir.then(() => { programlariBitir(false); hazirlikEfektBitti(); }); }, 2000);
  setTimeout(() => { try { hasarG.gemi(kukla, 1, 1 / 60); } catch (e) { /* */ } S.remove(kukla); gemiKaynakTemizle(kukla); derle(); programlariBitir(true); }, 3500);
}
setTimeout(efektIsit, 1200);

// Gemi + hasar görünümü ısıtma: her farklı gemi türü (materyal takımı) için normal ve hasar shader'ları açılışta derlenir ve oyun boyunca
// canlı tutulur. Böylece ilk isabette, tam cana dönüp yeniden vurulunca da derleme takılması olmaz.
// Gemiler görünmez bir kopyada derlenir; gerçek gemilere ve görünüme dokunulmaz. GLB gövdeler geç yüklendiği için tekrar bakılır.
const hasarIsitImza = new Set();
const hasarIsitTut = []; // materyalleri atılmasın diye saklanan kopyalar (shader programı canlı kalır)
function hasarIsit(gemiler) {
  if (!hasarG.acikMi()) return;
  const erken = !!grafikAyarAl().hasarErkenCikis;
  const grup = new THREE.Group();
  for (const g of gemiler) {
    if (!g) continue;
    const mats = new Set();
    g.traverse(o => { if (o.isMesh && !o.userData?.parlamaKatmani) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m && mats.add((m.userData?.hasar?.kaynak || m).uuid)); });
    if (!mats.size) continue;
    const imza = (erken ? 'e1:' : 'e0:') + [...mats].sort().join(',');
    if (hasarIsitImza.has(imza)) continue;
    hasarIsitImza.add(imza);
    try {
      const k = g.clone(true);
      k.traverse(o => { if (o.isMesh && o.material?.userData?.hasar) o.material = o.material.userData.hasar.kaynak; });
      k.visible = true;
      const duz = k.clone(true); duz.visible = true; // gemi normal hâliyle de (ör. hiç görünmemiş boss) önceden derlensin
      const h = hasarKur(k, 1, erken); h.stil('agirArti'); h.ayarla(.5, .6);
      grup.add(k, duz); hasarIsitTut.push(h);
    } catch (e) { /* ısıtma kritik değil */ }
  }
  if (!grup.children.length) return;
  // Arka planda derle (sahneye eklenmez, oyunu dondurmaz); derleme bitince geçici klon ağaçlarını serbest bırak
  try {
    Promise.resolve(R.compileAsync(grup, C, S)).catch(() => {}).finally(() => { grup.clear(); programlariBitir(true); });
  } catch (e) { grup.clear(); }
}
const hasarIsitTumu = () => hasarIsit([ana.grup, ...dusmanlar.filter(d => !d.kule).map(d => d.mesh)]);
[1500, 6000, 15000].forEach(ms => setTimeout(hasarIsitTumu, ms));

const altBarutImgEl = document.getElementById('alt-barut-img');
if (altBarutImgEl) altBarutImgEl.src = barutImg;

function ekonomiUiGuncelle() {
  const v = profil.veri;
  const guncelAd = (v.ad || 'Kaptan').toLocaleUpperCase('tr-TR');
  if (uiSeviye) uiSeviye.textContent = `Sv.${v.seviye}`;
  const rtbBilgi = profil.rutbeBilgiAl?.();
  if (uiRutbe) uiRutbe.textContent = rtbBilgi ? `${rtbBilgi.romen} · ${rtbBilgi.ad}` : rutbeAdi(v.seviye);
  oyuncuG?.can?.rutbeAyarla?.(rtbBilgi?.sv || 1);
  gemiHalkaRutbeAyarla(S, oyuncuG?.halka, rtbBilgi?.sv || 1);
  const admRutbeBtn = document.getElementById('adm-rutbe-atla');
  if (admRutbeBtn) admRutbeBtn.textContent = `🎖 +1 Rütbe (R${rtbBilgi?.sv || 1}/15)`;
  const admRutbeSec = document.getElementById('adm-rutbe-sec');
  if (admRutbeSec) admRutbeSec.value = String(v.adminRutbeSv >= 1 && v.adminRutbeSv <= 15 ? v.adminRutbeSv : 0);
  const xpYuzde = v.seviye >= OYUN_MAX_SEVIYE ? '100%' : Math.min(100, (v.xp / seviyeGerek(v.seviye)) * 100).toFixed(1) + '%';
  if (uiXpDolgu) uiXpDolgu.style.width = xpYuzde;
  if (altXpDolgu) altXpDolgu.style.width = xpYuzde;
  if (uiAltin) uiAltin.textContent = Number(v.altin || 0).toLocaleString('tr-TR');
  if (uiInci) uiInci.textContent = Number(v.inci || 0).toLocaleString('tr-TR');
  if (uiRuhKristal) uiRuhKristal.textContent = Number(v.ruhKristal || 0).toLocaleString('tr-TR');
  if (oyKaptanAd) oyKaptanAd.textContent = guncelAd;
  oyuncuG.can.adAyarla?.(guncelAd);
  const sd = document.getElementById('stok-demir'), sf = document.getElementById('stok-fici'), sb = document.getElementById('stok-barut'), db = document.getElementById('durum-barut');
  const aktifMuh = gecerliOyuncuMuh(oyuncu.muhimmat);
  if (sd) sd.textContent = String(v.cephane[aktifMuh] || 0);
  if (sf) sf.textContent = String(v.cephane.fici || 0);
  const barutStok = v.cephane.barut || 0;
  const barutAcik = etkinBarutAktifMi();
  if (sb) sb.textContent = String(barutStok);
  if (db) db.textContent = barutAcik ? 'AÇIK' : 'KAPALI';
  const altBarutEl = document.getElementById('alt-barut');
  if (altBarutEl) altBarutEl.classList.toggle('barut-acik', barutAcik);
  const rozetBarutEl = document.getElementById('oy-rozet-barut');
  if (rozetBarutEl) rozetBarutEl.classList.toggle('acik', barutAcik);
  const altDemirEl = document.getElementById('alt-demir');
  if (altDemirEl) {
    altDemirEl.classList.toggle('kar-aktif', aktifMuh === 'kar');
    altDemirEl.classList.toggle('kor-aktif', aktifMuh === 'kor');
    altDemirEl.classList.toggle('firtina-aktif', aktifMuh === 'firtina');
    altDemirEl.classList.toggle('havai-aktif', aktifMuh === 'havai');
    const lbl = altDemirEl.querySelector('.alt-etiket');
    if (lbl) lbl.textContent = aktifMuh === 'kar' ? '❄️ Kar' : aktifMuh === 'kor' ? '🔥 Kor' : aktifMuh === 'firtina' ? '⚡ Fırtına' : aktifMuh === 'havai' ? '💥 Havai' : 'Gülle';
    const mevcutIkon = altDemirEl.querySelector('svg, img.alt-resim');
    if (mevcutIkon && typeof GULLE_IKON === 'object' && altDemirEl.dataset.muhIkon !== aktifMuh) {
      altDemirEl.dataset.muhIkon = aktifMuh;
      mevcutIkon.outerHTML = GULLE_IKON[aktifMuh];
    }
  }
  if (typeof gulleSeciciCiz === 'function' && gulleSeciciEl?.classList.contains('acik')) gulleSeciciCiz();
  if (env?.acik) env.ciz?.();
  skiller?.rozetGuncelle?.();
}

// ---- Alt Bar 6. Slottaki Gülle Kutucuğu → Yukarı Yönlü 64×64px Saf Altın/Buz/Zincir Çizgi Kutuları ----
const gulleSeciciEl = document.getElementById('gulle-secici-yukari');
const GULLE_IKON = {
  demir: `<svg viewBox="0 0 44 44" fill="none">
    <circle cx="22" cy="23" r="11.5" stroke="#f2cf7e" stroke-width="2.3"/>
    <path d="M16.5 17.5 C18.5 15.5 21.5 15 24 15.5" stroke="#ffe49c" stroke-width="2" stroke-linecap="round"/>
    <circle cx="22" cy="23" r="4.5" stroke="#e4ba64" stroke-width="1.5" stroke-dasharray="3 3"/>
  </svg>`,
  kar: `<img class="alt-resim" src="${karGulleImg}" alt="Kar Güllesi" draggable="false">`,
  kor: `<img class="alt-resim" src="${korGulleImg}" alt="Kor Güllesi" draggable="false">`,
  firtina: `<img class="alt-resim" src="${firtinaGulleImg}" alt="Fırtına Çağıran" draggable="false">`,
  havai: `<img class="alt-resim" src="${havaiGulleImg}" alt="Havai Fişek Güllesi" draggable="false">`
};
function gulleSeciciCiz() {
  if (!gulleSeciciEl) return;
  const c = profil.veri.cephane || {};
  const aktif = gecerliOyuncuMuh(oyuncu.muhimmat);
  const turler = [
    { id: 'demir',  etiket: 'Demir',     stok: c.demir || 0,  cls: '',       ipucu: 'Standart Demir Gülle' },
    { id: 'kar',    etiket: '❄️ Kar',    stok: c.kar || 0,    cls: 'kar',    ipucu: 'Kar Güllesi · +%50 Boyut · +%8 Buz Hasarı · 3.5 sn Yavaşlatma' },
    { id: 'kor',    etiket: '🔥 Kor',    stok: c.kor || 0,    cls: 'kor',    ipucu: 'Kor Güllesi · +%8 Hasar · 5 sn Yangın · Yanan gemi tamir olamaz · Kalkan yangını önler' },
    { id: 'firtina', etiket: '⚡ Fırtına', stok: c.firtina || 0, cls: 'firtina', ipucu: 'Fırtına Çağıran · +%8 Hasar · İlk 3 salvonun %10’u birikir, 4. salvoda ek hasar olarak patlar · 8 sn hasar almayan gemide yük silinir' },
    { id: 'havai',  etiket: '💥 Havai',  stok: c.havai || 0,  cls: 'havai',  ipucu: 'Havai Fişek Güllesi · +%8 Hasar' }
  ];
  gulleSeciciEl.innerHTML = turler.map(t => `
    <button type="button" class="gulle-sec-btn ${t.cls}${aktif === t.id ? ' aktif' : ''}" data-muh-sec="${t.id}" title="${t.ipucu}" ${t.stok <= 0 && t.id !== 'demir' ? 'disabled' : ''}>
      <span class="alt-stok">${t.stok}</span>
      ${GULLE_IKON[t.id]}
      <span class="alt-etiket">${t.etiket}</span>
    </button>`).join('');
  gulleSeciciEl.querySelectorAll('[data-muh-sec]').forEach(b => {
    b.addEventListener('click', ev => {
      ev.stopPropagation();
      const tur = gecerliOyuncuMuh(b.dataset.muhSec);
      if (tur !== 'demir' && (profil.veri.cephane[tur] || 0) <= 0) return;
      oyuncu.muhimmat = tur;
      gulleSeciciEl.classList.remove('acik');
      ekonomiUiGuncelle();
      otoSaldiriSunucuSenkron();
      ses.esyaSec('sec');
      gulleSecimBildir(tur, 'seçildi');
    });
  });
}
ekonomiUiGuncelle();
document.getElementById('alt-demir')?.addEventListener('click', ev => {
  ev.stopPropagation();
  gulleSeciciCiz();
  gulleSeciciEl?.classList.toggle('acik');
});
addEventListener('click', ev => {
  if (!ev.target.closest('#alt-demir-sarma')) gulleSeciciEl?.classList.remove('acik');
});

// ---- Sinematik Kaptan Giriş Ekranı (Önce Kaptan Adı → Sonra 8 Adımlı Amiral Rodrigo Eğitimi!) ----
// Eğitim şimdilik kapalı (kullanıcı kararı, 2026-12-13). Açmak için true yap; yemin seçimi yine açılır.
const EGITIM_ACIK = false;
const girisEkran = document.getElementById('giris-ekran');
const kaptanAdInput = document.getElementById('kaptan-ad-input');
const denizeAcilBtn = document.getElementById('denize-acil-btn');
if (kaptanAdInput) kaptanAdInput.value = profil.veri.ad !== 'Kaptan' ? profil.veri.ad : '';
// Açılış hazırlığı (B): gemi modelleri, ada görselleri, sesler ve efektler hazır olunca "Denize Açıl" açılır
{
  const kutu = document.getElementById('giris-hazirlik');
  const dolgu = kutu?.querySelector('.hz-dolgu'), yuzdeEl = kutu?.querySelector('.hz-yuzde'), adEl = kutu?.querySelector('.hz-ad');
  const adimEl = new Map([...(kutu?.querySelectorAll('[data-hz]') || [])].map(e => [e.dataset.hz, e]));
  const btnYaziEl = denizeAcilBtn?.querySelector('.btn-yazi') || denizeAcilBtn;
  const btnYazi = btnYaziEl?.textContent?.trim() || 'Denize Açıl';
  const ADIM_METIN = {
    model: 'Gemi filosu suya indiriliyor…',
    ada: 'Ada haritaları çiziliyor…',
    ses: 'Rüzgâr ve top sesleri ayarlanıyor…',
    efekt: 'Deniz ve ışık efektleri hazırlanıyor…'
  };
  hazirlikDinle(d => {
    if (dolgu) dolgu.style.width = d.yuzde + '%';
    if (yuzdeEl) yuzdeEl.textContent = '%' + (d.yuzde | 0);
    if (adEl) adEl.textContent = d.hazir ? 'Liman hazır — demir alabilirsin' : (ADIM_METIN[d.adim?.tur] || 'Liman hazırlanıyor…');
    adimEl.forEach((e, tur) => {
      const bitti = d.hazir || d.bitenler.includes(tur);
      e.classList.toggle('bitti', bitti);
      e.classList.toggle('simdi', !bitti && d.adim?.tur === tur);
    });
    kutu?.classList.toggle('tamam', d.hazir);
    if (denizeAcilBtn) {
      denizeAcilBtn.disabled = !d.hazir;
      denizeAcilBtn.classList.toggle('hz-bekle', !d.hazir);
      denizeAcilBtn.classList.toggle('hz-hazir', d.hazir);
      if (btnYaziEl) btnYaziEl.textContent = d.hazir ? btnYazi : 'Hazırlanıyor';
    }
  });
}
function oyunaGir() {
  if (!hazirlikHazirMi()) return;
  const ad = kaptanAdInput?.value?.trim();
  if (ad) profil.adAyarla(ad);
  oyuncuG.can.adAyarla?.(profil.veri.ad || 'Kaptan');
  ozellikleriUygula();
  ekonomiUiGuncelle();
  durumSimdiYolla();
  girisEkran?.classList.add('gizli');
  setTimeout(() => { if (girisEkran?.classList.contains('gizli')) girisEkran.style.display = 'none'; }, 380);
  cv.focus({ preventScroll: true });
  filoPanel.karsila();
  if (EGITIM_ACIK && !profil.veri.egitim?.tamam) {
    egitim?.baslat();
  }
  // Başlangıç Çekilişi şimdilik kapalı (kullanıcı kararı 2026-12-13).
  if (aktifHaritaId === 'map2' && !profil.veri.kuzeyGirisGoruldu) {
    setTimeout(() => dunyaAtlas?.hikayeAc(false), 450);
  }
}
denizeAcilBtn?.addEventListener('click', oyunaGir);
kaptanAdInput?.addEventListener('keydown', e => { if (e.key === 'Enter') oyunaGir(); });

// ---- Antik Mini-Harita (Tıklayarak Rota Çizer) ----
const miniharita = miniharitaKur({
  canvas: document.getElementById('miniharita'),
  tiklandi: p => {
    if (oyuncu.hp > 0) {
      hedef = new THREE.Vector3(p.x, 0, p.z);
      if (ag.bagli) ag.rotaYolla(p.x, p.z, true);
      ses.isaret();
    }
  }
});
document.getElementById('market-ust-btn')?.addEventListener('click', () => {
  env.acKapa(false); skiller.acKapa(false);
  dunyaAtlas?.kapat?.(); kralKatiliLonca?.kapat?.();
  if (typeof ayarlarAcKapa === 'function') ayarlarAcKapa(false);
  tersane.acKapa();
  ses.esyaSec(tersane.acik ? 'panel' : 'kapat');
});
// Market'in yanındaki düğmeler: Gemim, Kaptan (Kaptan Ustalığı + Yetenek Ağacı tek çatıda)
document.getElementById('um-depo')?.addEventListener('click', () => {
  tersane.acKapa(false); skiller.acKapa(false); kaptanKart.kapat();
  dunyaAtlas?.kapat?.(); kralKatiliLonca?.kapat?.(); ayarlarAcKapa(false);
  env.acKapa();
  ses.esyaSec(env.acik ? 'panel' : 'kapat');
});
// Sol üstteki kaptan portresi ve üst menüdeki Kaptan düğmesi aynı birleşik Kaptan + Yetenek penceresini açar.
['um-kaptan', 'kp-hud-btn'].forEach(id => document.getElementById(id)?.addEventListener('click', e => {
  e.stopPropagation();
  if (kaptanKart.acikMi() || skiller.acik) {
    kaptanKart.kapat();
    skiller.acKapa(false);
    ses.esyaSec('kapat');
    return;
  }
  kaptanKart.kaptanAc();
  ses.esyaSec('panel');
}));
document.getElementById('um-filo')?.addEventListener('click', () => {
  filoPanel.acKapa();
  ses.esyaSec(filoPanel.acik ? 'panel' : 'kapat');
});

document.getElementById('btn-yelken-magaza')?.addEventListener('click', () => tersane.acKapa(true, 'yelken'));

// ---- Liman Ekranı & 🔨 Demirci (Seçenek 1: Soldan Sağa 1 → 5) ----
// Limana yalnız ön taraftaki güvenli havuzdan girilir (adanın arkasından / yanlarından giriş yok). Ekran kendiliğinden açılmaz: havuzdaki gemiye "Limana Gir" düğmesi çıkar.
// Liman ekranı açıkken gemi hep korunan bölgede kalır: NPC'ler ve oyuncular zarar veremez.
function limanGirisAlaniMi(x, z) {
  return limanYakinMi(x, z);
}
let panelSinifAcik = false;
let filoLimaninda = false; // gemi Filo Adası'nın iç limanında: düğme Filo sayfasını açar
let limanaGirdi = true; // Gemi limana önden girdi (doğuşta zaten içeride); liman alanından çıkınca sıfırlanır
const limanPanel = limanPanelKur({
  profil,
  env,
  tersaneAc: () => { env.acKapa(false); skiller.acKapa(false); tersane.acKapa(true, 'gemiler'); },
  marketAc: sekme => { env.acKapa(false); skiller.acKapa(false); kaptanKart.kapat(); tersane.acKapa(true, sekme || 'gemiler'); },
  kazanAc: () => { kaptanKart.kazanAc(); },
  kralKatiliAc: () => { env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); kralKatiliLonca.loncaAcKapa(true); },
  ticaretAc: () => { if (katalogKirli) gemiKatalogTazele(); env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); ticaretSistemi?.acKapa?.(true, { limandan: true }); },
  sesSat: () => ses.satinAl(),
  gorevAc: (o) => { tersane.acKapa(false); env.acKapa(false); gorevVerici?.ac?.(o); },
  envanterAc: () => { tersane.acKapa(false); skiller.acKapa(false); env.acKapa(true); },
  sesYukselt: agirMi => ses.topYukselt(agirMi),
  sesPanel: tur => ses.esyaSec(tur),
  bildir: ganimetBildir,
  ekonomiGuncelle: () => { ekonomiUiGuncelle(); durumSimdiYolla(); }
});
ticaretSistemi = ticaretSistemiKur({
  S,
  C,
  ana,
  profil,
  oyuncuAl: () => oyuncu,
  oyuncuGemiAl: () => ana.grup,
  oyuncuCanAl: () => oyuncuG.can,
  aktifHaritaAl: () => aktifHaritaId,
  dusmanlarAl: () => dusmanlar,
  agBagliMi: () => !!ag?.bagli,
  agAl: () => ag,
  uzakOyuncularAl: () => uzakOyuncular,
  canCubugu,
  canBariOturt,
  gulleEkle,
  halkaYap: () => gemiHalkasi(S, 0xf0c464),
  halkaSil: h => gemiHalkasiSil(S, h),
  kalkanYap: () => kalkanBalonu(S, 0xf0c464),
  fx,
  hasarEkrana,
  hedefAyarla: (x, z) => {
    hedef = new THREE.Vector3(x, 0, z);
    if (ag?.bagli) ag.rotaYolla(x, z, false);
  },
  ekonomiGuncelle: () => { ekonomiUiGuncelle(); tersane?.ciz?.(); },
  durumYolla: durumSimdiYolla,
  bildir: ganimetBildir,
  ses,
  denizeCik: () => limanPanel.denizeCik(),
  gemiPortreleri: gemiKatalogPortreleri,
  gemiSaydam: gemiPortre.saydam,
  testKuzeyAcik
});
const kanunsuzAktifMi = () => (Number(profil?.veri?.kanunsuzBitisMs) || 0) > Date.now();
const benLimanKorumadaMi = () => !kanunsuzAktifMi() && !oyuncu.limanSavasta && limanda(oyuncu.x, oyuncu.z);
const uzakLimanKorumadaMi = u => !u?.kanunsuz && !u?.limanSavasta && limanda(u.s.x, u.s.z);
const kanunsuzLimanEngelMi = () => {
  const bitis = Number(profil?.veri?.kanunsuzBitisMs) || 0;
  if (bitis <= Date.now()) return false;
  const kalanDk = Math.max(1, Math.ceil((bitis - Date.now()) / 60000));
  ganimetBildir(`☠ KANUNSUZ DAMGASI! Güvenli liman girişi ${kalanDk} dk daha kilitli!`, '#ff5e52');
  return true;
};
limanBtn?.addEventListener('click', () => {
  if (filoLimaninda) { if (oyuncu.hp > 0) { filoPanel.acKapa('ada'); ses.esyaSec('panel'); } return; }
  if (oyuncu.hp <= 0 || !limanaGirdi || kanunsuzLimanEngelMi()) return;
  if (oyuncu.limanSavasta) return ganimetBildir(`⚔ Savaştasın! Limana giriş için ${Math.ceil(limanKilitSn(oyuncu))} sn bekle.`, '#ff9a52');
  hedef = null;
  oyuncu.v = 0;
  if (ag?.bagli) ag.rotaDurYolla?.();
  if (spaceSaldiriAktif) spaceSaldiriKapat();
  tersane.acKapa(false); env.acKapa(false); skiller.acKapa(false);
  limanPanel.acKapa(true);
});

function haritaHudGuncelle(hid) {
  const map2 = hid === 'map2';
  const map3 = hid === 'map3';
  const ruh = hid === 'ruh';
  const cam = hid === 'cam';
  const baharat = hid === 'baharat';
  const karayip = hid === 'karayip';
  const cin = hid === 'cin';
  const endulus = hid === 'endulus';
  const avustralya = hid === 'avustralya';
  const misir = hid === 'misir';
  const japonya = hid === 'japonya';
  const afrika = hid === 'afrika';
  const sibirya = hid === 'sibirya';
  const kanada = hid === 'kanada';
  const muson = hid === 'muson';
  if (mhAileBant) mhAileBant.style.display = (map2 || map3 || ruh || cam || baharat || karayip || cin || endulus || avustralya || misir || japonya || afrika || sibirya || kanada || muson || NPC_KAPALI_HARITALAR.includes(aktifHaritaId)) ? 'none' : 'flex';
  if (mhBaslikEl) mhBaslikEl.textContent = cam ? 'Niflheim Fiyordu' : baharat ? 'Baharat Denizi' : karayip ? 'Karayip' : endulus ? 'Endülüs Kıyıları' : avustralya ? 'Avustralya · Kızıl Mercan' : misir ? 'Mısır · Altın Delta' : japonya ? 'Japonya · Kiraz Denizi' : afrika ? 'Batı Afrika · Baobab Kıyısı' : sibirya ? 'Sibirya · Buz Kapısı Denizi' : kanada ? 'Kanada · Akçaağaç Kıyısı' : muson ? 'Muson Adaları' : cin ? 'Doğu Çin' : ruh ? 'Ruh Ağacı Koyu' : map2 ? 'Donmuş Kuzey' : map3 ? 'Adalar Denizi · Santorini' : 'Amazon';
}
haritaHudGuncelle(aktifHaritaId);

// ---- [M] Büyük Dünya Haritası, İlk Giriş Hikâye Penceresi & Harita Geçiş Motoru ----
let dunyaAtlas = null;
// Atlastan yalnız düzenin dışındaki Ruh Ağacı Koyu'na gidilir ve oradan Santorini'ye dönülür (15 harita kenarlardan gezilir): savaşta, batıkken ya da ambarda yük varken kaçış yolu değildir.
function atlastanGecis(hedefHaritaId) {
  if (hedefHaritaId === 'ruh' && !RUH_ACIK) return;
  if (gecerliHaritaId(hedefHaritaId) === aktifHaritaId) return;
  if (oyuncu.hp <= 0) return ganimetBildir('Gemin battı! Önce yeniden yelken aç.', '#ff9b7a');
  const kilit = limanKilitSn(oyuncu);
  if (kilit > 0) return ganimetBildir(`⚔ Savaştasın! Haritadan yolculuk için ${Math.ceil(kilit)} sn çatışmadan uzak dur.`, '#ff9a52');
  const yuk = ticaretSistemi?.aktifHedefHaritaAl?.(); // yükle yalnız yükün hedefine geçilir (Ruh Koyu seferi)
  if (yuk && yuk !== hedefHaritaId) return ganimetBildir('📦 Ambarında yük var! Harita kenarından yelkenle git.', '#e8b85c');
  haritaGecis(hedefHaritaId);
}
// Kenardan geçiş: gemi sınırdaki sise girince "Harita Değiştir" butonu çıkar, buton oklu haritayı açar
const kenarBtn = document.getElementById('kenar-btn');
const kenarGirisAl = id => profil.haritaGiris(id, testKuzeyAcik);
const kenarSecenekleri = () => haritaKomsulari(aktifHaritaId).filter(k => kenarGirisAl(k.id).acik);
let kenarBtnAcik = false;
function kenarBtnAdim(uygun) {
  const k = uygun && oyuncu.hp > 0 && !panelSinifAcik && !bogulmus.aktif && !gecisPerdesi.aktif ? kenarYakin(aktifHaritaId, oyuncu.x, oyuncu.z) : null;
  const acik = !!k?.id; // o kenarın ötesinde harita yoksa buton çıkmaz
  if (acik === kenarBtnAcik) return;
  kenarBtnAcik = acik;
  kenarBtn?.classList.toggle('acik', acik);
  if (acik && kenarGirisAl(k.id).acik) dunya.digerHaritayiOnYukle(k.id);
}
kenarBtn?.addEventListener('click', () => {
  const yakin = kenarYakin(aktifHaritaId, oyuncu.x, oyuncu.z);
  if (!yakin?.id || oyuncu.hp <= 0) return;
  const giris = kenarGirisAl(yakin.id), secenek = haritaKomsulari(aktifHaritaId).filter(k => k.id === yakin.id); // her kenar yalnız kendi yönündeki haritaya açılır
  if (!giris.acik && !giris.acilabilir) return ganimetBildir(`🔒 ${giris.sebep}`, '#ff9b7a'); // hakkı varsa harita açılır, oradan açıp geçer
  hedef = null;
  if (ag?.bagli) ag.rotaDurYolla?.();
  dunyaAtlas.kenarAc(secenek, kenardanGit);
  ses.esyaSec('panel');
});
// Ekran yumuşakça kararır, harita değişir, aydınlanırken gemi geldiği yönün kenarındaki sisten çıkıp içeri süzülür
function kenardanGit(id) {
  const k = kenarSecenekleri().find(s => s.id === id);
  if (!k || oyuncu.hp <= 0) return;
  hedef = null;
  oyuncu.yol = null; oyuncu.yolH = null; oyuncu.rota = null; oyuncu.kacis = null;
  if (ag?.bagli) ag.rotaDurYolla?.();
  dunya.digerHaritayiOnYukle(id);
  const cevrimici = !!ag?.bagli;
  gecisPerdesi.basla(() => {
    if (oyuncu.hp > 0) haritaGecis(id, { dx: k.dx, dz: k.dz, ox: oyuncu.x / HARITA_YARI, oz: oyuncu.z / HARITA_YARI });
    denizHaritaModuUygula(aktifHaritaId); // yeni haritanın adaları hemen istensin, hazır mı sorusu onları beklesin
  }, () => {
    return dunya.adalarHazirMi() && !bekleyenAdaSayisi() && !(cevrimici && !ag.bagli);
  }, () => {
    if (aktifHaritaId === id && oyuncu.hp > 0 && !hedef) kenarIceriRota(k);
  });
}
// Sisten çıkan gemi kendiliğinden içeri süzülür; oyuncunun ilk tıklaması rotayı devralır
function kenarIceriRota({ dx, dz }) {
  for (const yol of [ICERI_YOL, 130, 90]) {
    const x = oyuncu.x + dx * yol, z = oyuncu.z + dz * yol;
    if (!karada(x, z, 14) && gorusAcik(oyuncu.x, oyuncu.z, x, z, 10)) {
      hedef = new THREE.Vector3(x, 0, z);
      if (ag?.bagli) ag.rotaYolla(x, z, true);
      else oyuncu.v = AYAR.azamiHiz * .6; // sisten yelken açık çıkar
      return;
    }
  }
}
function haritaGecis(hedefHaritaId, kenar = null) {
  const yeniId = gecerliHaritaId(hedefHaritaId);
  if (yeniId === aktifHaritaId) return;
  const giris = profil.haritaGiris(yeniId, testKuzeyAcik);
  if (!giris.acik) {
    ganimetBildir(`🔒 ${giris.sebep}`, '#ff9b7a');
    return;
  }
  const bagliydi = !!ag?.bagli;
  // Yükle ya da savaşın içinden geçen gemi limana ışınlanmaz: yeni denizde geçidin önünde belirir, canı da aynı kalır
  kenarGirisBilgi = kenar;
  gecittenGir = !!kenar || !!haritaBul(yeniId).gecitGiris && (limanKilitSn(oyuncu) > 0 || !!ticaretSistemi?.aktifHedefHaritaAl?.());
  aktifHaritaId = yeniId;
  haritaHudGuncelle(aktifHaritaId);
  simHaritaSec(aktifHaritaId);
  profil.haritaAyarla(aktifHaritaId);
  const hCfg = haritaBul(aktifHaritaId);
  dunya.haritaDegistir(aktifHaritaId);
  haritaAileleriIsit(aktifHaritaId);
  fx.biyoModuAyarla(aktifHaritaId === 'ruh'); patlamaSu?.sil();
  if (aktifHaritaId === 'ruh') ruhSinemaOynat();
  miniharita.haritaYenile(aktifHaritaId);
  tipiAktif = (aktifHaritaId === 'map2' && testOlayParam === 'tipi');
  auroraAktif = (aktifHaritaId === 'map2' && testOlayParam === 'geceyarisi');
  yerelKuzeySifirla();
  bossSayac = 0;
  bossSayacUiGuncelle();
  dunyaAtlas?.kuzeyDurumAyarla({ tipiAktif, auroraAktif, buzTaciSahip: buzTaciSahipAd });

  // Gemiyi yeni haritanın limanına, kenardan geldiyse karşı kenarına yerleştir & eski haritanın geçici hedeflerini/varlıklarını anında sıfırla
  const dogus = kenar ? kenarGiris(aktifHaritaId, kenar, karada) : gecittenGir ? hCfg.gecitGiris : LIMAN.baslangic;
  oyuncu.x = dogus.x;
  oyuncu.z = dogus.z;
  oyuncu.h = dogus.h;
  oyuncu.v = 0;
  oyuncu.turn = 0;
  oyuncu.yol = null;
  oyuncu.yolH = null;
  oyuncu.rota = null;
  oyuncu.cikis = null;
  oyuncu.kacis = null;
  oyuncu.durT = 0;
  oyuncu.takildi = 0;
  oyuncu.capaX = dogus.x;
  oyuncu.capaZ = dogus.z;
  yerelRefakatNo = 0;
  limanaGirdi = !gecittenGir;
  limanPanel?.acKapa?.(false);
  hedef = null;
  otoSaldiriHedef = null;
  isaretDusman = null;
  gecitBeklemeT = 4;
  sunucuBen.x = oyuncu.x;
  sunucuBen.z = oyuncu.z;
  sunucuBen.h = oyuncu.h;
  sunucuBen.v = oyuncu.v;
  sunucuBen.hazir = false;
  fx.kurdeleGizle(oyuncu);
  ana.grup.position.set(oyuncu.x, 0, oyuncu.z);
  kameraTakip(oyuncu.x, oyuncu.z, yakinlik * kameraCarpani(), 10, 0, 0, 0, 0);

  // Eski haritanın tüm NPC, uzak oyuncu, sandık, fıçı, havadaki gülle, salvo ve sinema zamanlayıcılarını sıfır sızıntıyla temizle
  ruhSinemaTimerlar.forEach(clearTimeout);
  ruhSinemaTimerlar = [];
  if (ruhSinemaEl && aktifHaritaId !== 'ruh') ruhSinemaEl.className = '';
  gulleHavuz.hepsiniTemizle?.();
  ofx.temizle(); korFx.temizle(); firtinaFx.temizle(); havaiFx.temizle(); ozelSalvolar.clear();
  salvolar.clear();
  for (const [, k] of dusmanKartlar) { if (k?.el?.parentNode) k.el.remove(); }
  dusmanKartlar.clear();
  for (let i = dusmanlar.length - 1; i >= 0; i--) {
    const d = dusmanlar[i];
    if (d.kervanMi) continue;
    d.kule?.sil();
    S.remove(d.mesh); gemiKaynakTemizle(d.mesh);
    gemiHalkasiSil(S, d.halka);
    S.remove(d.can.s);
    d.can?.sil?.(); d.kalkan?.sil?.();
    d.ruhKontur?.temizle?.(); d.ruhEfekt?.temizle?.();
    fx.kurdeleSil?.(d.s);
    dusmanById.delete(d.id);
    dusmanlar.splice(i, 1);
  }
  npcKuyruk.clear();
  kuleGorsel.bosalt();
  for (const [, u] of uzakOyuncular) {
    S.remove(u.mesh); gemiKaynakTemizle(u.mesh);
    gemiHalkasiSil(S, u.halka);
    S.remove(u.can.s);
    u.can?.sil?.(); u.kalkan?.sil?.();
    fx.kurdeleSil?.(u.s);
  }
  uzakOyuncular.clear();
  pvpLiderId = '';
  benimPvpSeri = 0;
  pvpLiderEtiketleriYenile();
  for (let i = sandiklar.length - 1; i >= 0; i--) S.remove(sandiklar[i].mesh);
  sandiklar.length = 0;
  for (let i = ficilar.length - 1; i >= 0; i--) { S.remove(ficilar[i].mesh); ficiKaynakTemizle(ficilar[i].mesh); }
  ficilar.length = 0;

  if (!bagliydi) {
    haritaNpcTanimlari(aktifHaritaId).forEach((t, i) => {
      const n = npcNesneKur(t, i * 1.35);
      dusmanlar.push(n);
      dusmanById.set(n.id, n);
    });
    bossDusman = dusmanlar.find(d => d.s.tip === 'boss') || null;
    aileYelkenleriniTazele();
  }
  haritaCanlilikGorselleriKur();
  ticaretSistemi?.haritaDegisti?.(aktifHaritaId);

  // Colyseus harita odasına 0ms eski-paket kesintisiyle anında geç
  ag?.haritaDegistir?.();
  if (aktifHaritaId === 'map2') {
    ses.saatKulesiCani(3);
    ganimetBildir('❄️ 8. HARİTA: Donmuş Kuzey Fiyordu\'na ulaştın · Buzul Kraliyet Tersanesi', '#8ef0ff');
    if (!profil.veri.kuzeyGirisGoruldu) setTimeout(() => dunyaAtlas?.hikayeAc(false), 650);
  } else if (aktifHaritaId === 'map3') {
    ganimetBildir('🏛️ 3. HARİTA: Adalar Denizi\'ne döndün · Santorini Limanı', '#9cf2ff');
  } else if (aktifHaritaId === 'cam') {
    ganimetBildir('🏔️ 9. HARİTA: Niflheim Fiyordu\'na ulaştın · Niflheim Limanı', '#7fe0cf');
  } else if (aktifHaritaId === 'baharat') {
    ganimetBildir('🌅 4. HARİTA: Baharat Denizi\'ne ulaştın · Baharat Limanı', '#f0c27a');
  } else if (aktifHaritaId === 'karayip') {
    ganimetBildir('⛈️ 1. HARİTA: Karayip\'e ulaştın · Korsan Limanı', '#7fc4e8');
  } else if (aktifHaritaId === 'cin') {
    ganimetBildir('🌫️ 5. HARİTA: Doğu Çin\'e ulaştın · Doğu Çin Limanı', '#a9d8c4');
  } else if (aktifHaritaId === 'endulus') {
    ganimetBildir('🌇 2. HARİTA: Endülüs Kıyıları\'na ulaştın · Endülüs Limanı', '#f2b36b');
  } else if (aktifHaritaId === 'avustralya') {
    ganimetBildir('🪸 15. HARİTA: Avustralya · Kızıl Mercan Denizi\'ne ulaştın · Kızıl Yarık Limanı', '#5ce0f0');
  } else if (aktifHaritaId === 'misir') {
    ganimetBildir('🏺 13. HARİTA: Mısır · Altın Delta\'ya ulaştın · Sütunlu Kanal Limanı', '#e9c98a');
  } else if (aktifHaritaId === 'japonya') {
    ganimetBildir('🌸 6. HARİTA: Japonya · Kiraz Denizi\'ne ulaştın · Su Hisarı Limanı', '#f0b7c6');
  } else if (aktifHaritaId === 'afrika') {
    ganimetBildir('🥁 12. HARİTA: Batı Afrika · Baobab Kıyısı\'na ulaştın · Nehir Ağzı Limanı', '#e6a35c');
  } else if (aktifHaritaId === 'sibirya') {
    ganimetBildir('🦣 7. HARİTA: Sibirya · Buz Kapısı Denizi\'ne ulaştın · Buz Kapısı Limanı', '#a9d6dc');
  } else if (aktifHaritaId === 'kanada') {
    ganimetBildir('🍁 10. HARİTA: Kanada · Akçaağaç Kıyısı\'na ulaştın · Çağlayan Limanı', '#e07b45');
  } else if (aktifHaritaId === 'muson') {
    ganimetBildir('🌴 14. HARİTA: Muson Adaları\'na ulaştın · Yüzen Pazar Limanı', '#8fdcc0');
  } else if (aktifHaritaId === 'ruh') {
    ganimetBildir('🔮 RUH BOYUTU: Ruh Ağacı Koyu\'na adım attın · Saf Ruh avından Ruh Kristali topla!', '#d49cff');
  } else {
    ganimetBildir('🌧️ 11. HARİTA: Amazon\'a ulaştın · Yağmur Ormanı Suları', '#ffd878');
  }
  tersane?.ciz?.();
  if (typeof adaOlcekYenile === 'function') adaOlcekYenile();
}

// Ticari Harita'daki "Yelken Aç": gemi, seçilen denize giden yolun ilk kenarına yelken açar; geçiş yine kenardaki düğmeyledir
function denizeRota(id) {
  if (oyuncu.hp <= 0) return ganimetBildir('Gemin battı! Önce yeniden yelken aç.', '#ff9b7a');
  const yol = denizYolu(aktifHaritaId, id, h => kenarGirisAl(h).acik), ilk = yol && haritaKomsulari(aktifHaritaId).find(k => k.id === yol[1]);
  if (!ilk) return;
  const p = kenarCikisNoktasi(aktifHaritaId, ilk.dx, ilk.dz, oyuncu.x, oyuncu.z, karada);
  hedef = new THREE.Vector3(p.x, 0, p.z);
  if (ag?.bagli) ag.rotaYolla(p.x, p.z, true);
  ganimetBildir(`🧭 Rota: ${yol.slice(1).map(h => DENIZ_ADI[h]).join(' → ')}`, '#ffd56b');
}
dunyaAtlas = dunyaHaritasiKur({
  profil,
  aktifHaritaAl: () => aktifHaritaId,
  testKuzeyAcik,
  onHaritaSec: atlastanGecis,
  onHaritaAcildi: haritaAcildi,
  ticariAdaAl: () => filoAda,
  onDenizeRota: denizeRota,
  onKuzeyGorevAl: id => { profil.gorevOdulAl(id); ekonomiUiGuncelle(); tersane?.ciz(); skiller?.ciz?.(); },
  onTestOlay: tip => {
    if (ag?.bagli) { ag.kuzeyTestOlayYolla(tip); return; }
    if (aktifHaritaId !== 'map2') return;
    if (tip === 'tipi') { if (yerelKuzey.tipiKalan > 0) yerelKuzey.tipiKalan = .01; else yerelTipiBaslat(75); }
    if (tip === 'geceyarisi') { if (yerelKuzey.geceKalan > 0) yerelKuzey.geceKalan = .01; else yerelGeceYarisiBaslat(); }
  }
});
// ---- Görev Vericiler: Aurelia, Magnus, Rodrigo (iskelede "!" işareti → mühürlü emir penceresi) ----
const gorevVerici = gorevVericiKur({
  profil,
  kamera: C,
  aktifHaritaAl: () => aktifHaritaId,
  oyuncuAl: () => oyuncu,
  panelAcikMi: () => env.acik || tersane.acik || skiller.acik || dunyaAtlas?.acik || kralKatiliLonca?.acik || ticaretSistemi?.acik || filoPanel.acik || kaptanProfil.acik,
  bildir: ganimetBildir,
  ses,
  onOdul: () => { ekonomiUiGuncelle(); tersane?.ciz(); },
  onMuhur: g => odulEkrana(oyuncu.x, 18, oyuncu.z, { altin: g.altin, inci: g.inci, xp: g.xp, ruhKristal: g.ruhKristal || 0, etiket: 'Görev Ödülü' })
});
const gorevSirasi = gorevSirasiKur({
  profil, ses,
  aktifHaritaAl: () => aktifHaritaId,
  testKuzeyAcik,
  bagliMi: () => !!ag?.bagli,
  onAc: () => ayarlarAcKapa(false)
});
const kralKatiliLonca = kralKatiliLoncaKur({
  profil,
  env,
  agAl: () => ag,
  aktifHaritaAl: () => aktifHaritaId,
  pvpLiderIdAl: () => pvpLiderId,
  benimPvpSeriAl: () => (yerelTestPvpSeri > 0 ? yerelTestPvpSeri : benimPvpSeri),
  oyuncuAl: () => oyuncu,
  kamera: C,
  digerPanelleriKapat: () => { env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); dunyaAtlas?.kapat?.(); filoPanel.kapat(); kaptanProfil.kapat(); },
  rozetDegisti: yeniRozet => {
    oyuncuG.can.rozetAyarla?.(yeniRozet || '');
    durumSimdiYolla();
  },
  gemiDegisti: (m, ilk) => { gemiModeliUygula(m, ilk); ekonomiUiGuncelle(); durumSimdiYolla(); },
  gemiPortreleri: gemiKatalogPortreleri,
  filoListesiAl: () => filoPanel.filolarAl(),
  uzakOyuncularAl: () => uzakOyuncular,
  onArananRota: (x, z, ad) => {
    hedef = new THREE.Vector3(x, 0, z);
    if (ag?.bagli) ag.rotaYolla(x, z, false);
    ganimetBildir(`☠ Aranan kaptana rota çizildi: ${ad}`, '#ff8a7a');
  },
  ekonomiGuncelle: () => { ekonomiUiGuncelle(); tersane?.ciz?.(); durumSimdiYolla(); },
  bildir: ganimetBildir,
  ses
});
document.getElementById('um-aranan')?.addEventListener('click', () => {
  kralKatiliLonca.arananlarAc();
  ses.esyaSec('panel');
});
['um-siralama'].forEach(id => document.getElementById(id)?.addEventListener('click', () => {
  kralKatiliLonca.tabloAcKapa();
  ses.esyaSec(kralKatiliLonca.tabloAcik ? 'panel' : 'kapat');
}));
document.getElementById('btn-atlas')?.addEventListener('click', () => {
  env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false);
  dunyaAtlas.acKapa();
  ses.esyaSec(dunyaAtlas.acik ? 'panel' : 'kapat');
});
document.getElementById('adm-kuzey')?.addEventListener('click', () => {
  profil.haritaAcZorla('map2');
  haritaGecis(aktifHaritaId === 'map2' ? 'map3' : 'map2');
});
if (aktifHaritaId === 'map2' || aktifHaritaId === 'map3') {
  if (aktifHaritaId === 'map2') {
    dunyaAtlas.kuzeyDurumAyarla({ tipiAktif, auroraAktif, buzTaciSahip: buzTaciSahipAd });
    if (testOlayParam === 'tipi') setTimeout(() => { if (ag?.bagli) ag.kuzeyTestOlayYolla('tipi'); }, 1500);
    if (testOlayParam === 'geceyarisi') setTimeout(() => { if (ag?.bagli) ag.kuzeyTestOlayYolla('geceyarisi'); }, 1500);
  }
}

// ---- Sağ Taraf Admin Test Kontrolleri (Tek buton → açılır/kapanır menü) ----
const adminPanel = document.getElementById('admin-panel');
// Admin Test yalnız yerelde (localhost) veya bir kez ?admin=1 ile açılmış tarayıcıda görünür; ?admin=0 kapatır.
{
  const q = new URLSearchParams(location.search).get('admin');
  if (q === '1') localStorage.setItem('yelkenliAdmin', '1');
  else if (q === '0') localStorage.removeItem('yelkenliAdmin');
  const yerel = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (yerel || localStorage.getItem('yelkenliAdmin') === '1') document.getElementById('admin-kutu')?.classList.add('gorunur');
}
document.getElementById('admin-toggle')?.addEventListener('click', () => adminPanel?.classList.toggle('acik'));
const admDeniz = document.getElementById('adm-deniz');
function adminDenizDegistir() {
  if (!document.getElementById('admin-kutu')?.classList.contains('gorunur')) return; // yalnız admin
  if (aktifHaritaId !== 'map3') { ganimetBildir('⚙ Admin: Deniz değişimi yalnız Santorini haritasında.', '#ffe07a'); return; }
  santoriniDeniziDegistir();
  const ad = SANTORINI_TONLAR[santoriniTon]?.ad || 'Eski turkuaz';
  if (admDeniz) admDeniz.textContent = `🌊 Deniz: ${ad} (K)`;
  ganimetBildir(`🌊 Admin: Deniz → ${ad}`, '#8ce8ff');
}
admDeniz?.addEventListener('click', () => { adminDenizDegistir(); admDeniz.blur(); });
document.getElementById('adm-fulle')?.addEventListener('click', () => {
  const v = profil.veri;
  v.altin = Math.max(v.altin || 0, 500000);
  v.inci = Math.max(v.inci || 0, 50000);
  v.ruhKristal = Math.max(v.ruhKristal || 0, 5000);
  v.seviye = OYUN_MAX_SEVIYE;
  v.sahipGemiler = Array.from(new Set([...(v.sahipGemiler || []), ...GEMI_MODELLERI.map(g => g.id)]));
  const kademeSet = new Set(v.sahipYelkenKademeler || []);
  for (const pkt of OZEL_YELKEN_PAKETLERI) {
    FLOAT_KADEMELER.forEach((_, idx) => kademeSet.add(`${pkt.id}:${idx}`));
  }
  v.sahipYelkenKademeler = Array.from(kademeSet);
  v.guverteler = Array(GUVERTE_SAYISI).fill(2);
  v.guverteCanlar = Array(GUVERTE_SAYISI).fill(60);
  v.sahipZipkinSv = 5;
  v.cephane.demir = Math.max(v.cephane.demir || 0, 2000);
  v.cephane.kar = Math.max(v.cephane.kar || 0, 2000);
  v.cephane.kor = Math.max(v.cephane.kor || 0, 2000);
  v.cephane.firtina = Math.max(v.cephane.firtina || 0, 2000);
  v.cephane.havai = Math.max(v.cephane.havai || 0, 2000);
  v.cephane.fici = Math.max(v.cephane.fici || 0, 50);
  v.cephane.barut = Math.max(v.cephane.barut || 0, 2000);
  v.kralKatiliSikke = Math.max(v.kralKatiliSikke || 0, 250);
  profil.haritaAcZorla(...HARITA_DUZENI.flat());
  // 4 Dal tam (60/60 Kademe · 35.000 Ruh Kristali karşılığı) + aktif Zirve Mühür: Volkan Kıyameti
  v.aileKesilen = { lotus: 0, uzak_dogu: 0, kizilbas: 0, ...(v.aileKesilen || {}) };
  for (const id of ['lotus', 'uzak_dogu', 'kizilbas']) v.aileKesilen[id] = Math.max(18, v.aileKesilen[id] || 0);
  v.skiller = {
    '0': 1, '0-B': 4,
    'I-1': 3, 'I-2': 3, 'I-3': 3, 'I-4': 3, 'I-5': 2, 'I-6': 1,
    'II-1': 3, 'II-2': 3, 'II-3': 3, 'II-4': 3, 'II-5': 2, 'II-6': 1,
    'III-1': 3, 'III-2': 3, 'III-3': 3, 'III-4': 3, 'III-5': 2, 'III-6': 1,
    'IV-1': 3, 'IV-2': 3, 'IV-3': 3, 'IV-4': 3, 'IV-5': 2, 'IV-6': 1,
    aktifMuhur: 'I-6'
  };
  v.ruhKristal = Math.max(v.ruhKristal || 0, 5000);
  const aktM = GEMI_MODELLERI.find(x => x.id === 'sis_hayaleti_amiral') || GEMI_MODELLERI[0];
  v.gemiModeli = aktM.id;
  if (!(v.adminRutbeSv >= 1 && v.adminRutbeSv <= 15)) v.adminRutbeSv = 15;
  profil.kaydet();
  oyuncu.sk = skiller.statAl(); // yeni yetenek dağılımı can/hız statlarına hemen yansısın
  gemiModeliUygula(aktM, false);
  oyuncu.hp = oyuncu.maxHp;
  // Tüm bordalar ve çanta: Sv.5 İnci Top
  env.toplariFulle(3, 5, true);
  ekonomiUiGuncelle(); pvpLiderEtiketleriYenile(); tersane.ciz(); skiller.ciz(); env.ciz?.(); kaptanProfil?.yenile?.(); durumSimdiYolla();
  gemiHalkaDarbeOynat(S, oyuncuG?.halka);
  ses.seviye();
  const fulRtb = profil.rutbeBilgiAl?.();
  ganimetBildir(`⚡ Admin: Sis Hayaleti Amiral, R${fulRtb?.sv || 15} (${fulRtb?.ad || 'Denizlerin Hükümdarı'}), 60/60 Yetenek, Sv.5 İnci Toplar & Tüm Eşyalar FULLENDİ!`, '#ffe88a');
});
document.getElementById('adm-kraliyet-kalyonu')?.addEventListener('click', () => {
  const m = GEMI_MODELLERI.find(x => x.id === 'kraliyet_kalyonu');
  if (!m) return;
  profil.gemiHediyeAc?.(m.id);
  profil.gemiSec?.(m.id);
  gemiModeliUygula(m, false);
  oyuncu.hp = oyuncu.maxHp;
  env.toplariFulle(3, 5, true);
  ekonomiUiGuncelle(); tersane.ciz(); env.ciz?.(); durumSimdiYolla();
  adminPanel?.classList.remove('acik');
  ses.seviye();
  ganimetBildir('👑 Admin Test: Paladin denize indirildi (Sv.5 İnci Toplar takılı)!', '#ffd97a');
});
document.getElementById('adm-filo-kacakci')?.addEventListener('click', () => {
  adminPanel?.classList.remove('acik');
  filoPanel.adminKacakciAc?.();
  ekonomiUiGuncelle(); tersane.ciz(); durumSimdiYolla();
  ses.esyaSec('panel');
});
document.getElementById('adm-gorev')?.addEventListener('click', () => {
  const g = profil.aktifGorev(aktifHaritaId);
  if (!g) { ganimetBildir('⚙ Admin: Bu haritada bekleyen görev yok.', '#ffe07a'); return; }
  adminPanel?.classList.remove('acik');
  if (!g.kabul) profil.gorevKabul(g.id, aktifHaritaId);
  if (!g.tamam) profil.gorevIlerlet(g.tip, g.hedef, aktifHaritaId);
});
document.getElementById('adm-altin')?.addEventListener('click', () => {
  profil.altinEkle(10000); ekonomiUiGuncelle(); tersane.ciz(); ses.ganimet();
  ganimetBildir('⚙ Admin: +10.000 Altın eklendi!', '#ffe07a');
});
document.getElementById('adm-inci')?.addEventListener('click', () => {
  profil.inciEkle(1000); ekonomiUiGuncelle(); tersane.ciz(); ses.ganimet();
  ganimetBildir('⚙ Admin: +1.000 İnci eklendi!', '#8ce8ff');
});
document.getElementById('adm-ruh-kristal')?.addEventListener('click', () => {
  profil.ruhKristalEkle?.(250); ekonomiUiGuncelle(); tersane.ciz(); skiller?.ciz?.(); dunyaAtlas?.yenile?.(); ses.ganimet();
  ganimetBildir('⚙ Admin: +250 Ruh Kristali eklendi!', '#d8a4ff');
});
document.getElementById('adm-sv20')?.addEventListener('click', () => {
  profil.veri.seviye = OYUN_MAX_SEVIYE;
  profil.veri.cephane.demir = (profil.veri.cephane.demir || 0) + 500;
  profil.kaydet();
  ekonomiUiGuncelle(); tersane.ciz(); skiller.ciz(); durumSimdiYolla(); ses.seviye();
  ganimetBildir('⚙ Admin: Sv.15 ve +500 Gülle eklendi! Yetenekler ekranından dağıt.', '#ffe278');
});
function adminRutbeUygula(hedefSv = null) {
  const rtb = profil.adminRutbeAtla?.(hedefSv);
  if (!rtb) return;
  ekonomiUiGuncelle();
  pvpLiderEtiketleriYenile();
  tersane.ciz();
  kaptanProfil?.yenile?.();
  gemiHalkaRutbeAyarla(S, oyuncuG?.halka, rtb.sv);
  gemiHalkaDarbeOynat(S, oyuncuG?.halka);
  ses.rutbeGoster?.(rtb.sv, false);
  durumSimdiYolla();
  if (rtb.sv >= 10) {
    ganimetBildir(`🎖 Admin Rütbe: ${rtb.romen} · ${rtb.ad} (R${rtb.sv}/15) — İşlemeli Abis gemi altlığı aktif!`, '#ff8892');
  } else {
    ganimetBildir(`🎖 Admin Rütbe: ${rtb.romen} · ${rtb.ad} (R${rtb.sv}/15) · İşlemeli altlık Rütbe 10'da açılır.`, '#ffe07a');
  }
}
document.getElementById('adm-rutbe-atla')?.addEventListener('click', () => adminRutbeUygula(null));
document.getElementById('adm-rutbe-15')?.addEventListener('click', () => {
  const mevcut = profil.rutbeBilgiAl?.()?.sv || 1;
  adminRutbeUygula(mevcut >= 15 ? 10 : 15);
});
document.getElementById('adm-rutbe-sec')?.addEventListener('change', e => {
  const val = Math.floor(Number(e.target?.value) || 0);
  if (val <= 0) {
    profil.veri.adminRutbeSv = 0;
    profil.kaydet();
    ekonomiUiGuncelle();
    pvpLiderEtiketleriYenile();
    tersane.ciz();
    kaptanProfil?.yenile?.();
    durumSimdiYolla();
    const rtb = profil.rutbeBilgiAl?.();
    ganimetBildir(`🎖 Admin Rütbe: Doğal hesaplamaya dönüldü (${rtb?.romen || 'I'} · ${rtb?.ad || 'Miço'})`, '#ffe07a');
    return;
  }
  adminRutbeUygula(val);
});
document.getElementById('adm-top-altin')?.addEventListener('click', () => {
  env.toplariFulle(1); const k = env.aktifKap;
  ganimetBildir(`⚙ Admin: ${k.sol + k.sag + k.on} Altın Top fullendi (${k.gemiAd})!`, '#f0c878');
});
document.getElementById('adm-top-inci')?.addEventListener('click', () => {
  env.toplariFulle(2); const k = env.aktifKap;
  ganimetBildir(`⚙ Admin: ${k.sol + k.sag + k.on} İnci Top fullendi (${k.gemiAd})!`, '#7dd8ff');
});
document.getElementById('adm-boss')?.addEventListener('click', () => {
  if (ag.bagli) { ag.bossCagirYolla(); return; }
  if (!bossDusman) return;
  bossSayac = 0;
  dusmanYerlestir(bossDusman.s, oyuncu, false);
  bossDusman.can.ciz(1);
  bossDusman.mesh.visible = true;
  bossSayacUiGuncelle(); ses.seviye();
  ganimetBildir('⚙ Admin: Dev Amiral Kalyonu (Boss) çağrıldı!', '#ff9642');
});
// Admin: Amaterasu'yu doğrudan aktif et (Map 3 · Santorini bossu; tutulma sinematiği ve boss müziğiyle gelir)
document.getElementById('adm-bogulmus')?.addEventListener('click', () => {
  adminPanel?.classList.remove('acik');
  if (bogulmus.aktif) return;
  if (limanda(oyuncu.x, oyuncu.z)) { ganimetBildir('⚙ Admin: Baskın için önce limandan açığa çık.', '#ffe07a'); return; }
  if (ag.bagli) ag.bogulmusTestYolla();
  else bogulmus.basla();
});
// Admin: seçili kuleyi dener (çevrimiçinde sunucu uygular; yayında kapalıdır)
function adminKule(yik) {
  const d = isaretDusman;
  if (!d?.kule || d.s.hp <= 0) { ganimetBildir('⚙ Admin: Önce Filo Adası\'nda bir kule seç.', '#ffe07a'); return; }
  if (ag.bagli) { ag.kuleTestYolla(d.id, yik); return; }
  if (yik) { batti(d); return; }
  if (d.kademe >= KULE_MAX_SEVIYE) { ganimetBildir('⚙ Admin: Kule zaten son seviyede.', '#ffe07a'); return; }
  filoAda.seviyeAyarla(d.sira, d.kademe + 1);
}
// Admin: kendi adanın savunma gemilerini sana saldırtır (yalnız tek oyunculu)
document.getElementById('adm-ada-savunma')?.addEventListener('click', () => {
  if (ag.bagli || !filoAdasiVar(aktifHaritaId)) { ganimetBildir('⚙ Admin: Tek oyunculuda ve Filo Adası olan denizde denenir.', '#ffe07a'); return; }
  adaDenemeBitis = T + SAVUNMA_DONUS_SN;
  for (let i = 0; i < tersaneBilgi(filoAda.al()).ayni; i++) {
    const d = npcNesneKur(savunmaGemisiTanimi(aktifHaritaId, filoAda.al(), i, `ada_savunma_${Date.now()}_${i}`));
    d.adaDeneme = true; d.dost = false; d.s.saldiriSure = KULE_ALARM_SN;
    dusmanlar.push(d); dusmanById.set(d.id, d); dokulariHazirla(d.mesh);
  }
  ganimetBildir('⚙ Filo Savunma Gemisi tersaneden çıktı!', '#ffe07a');
});
document.getElementById('adm-kule-gelistir')?.addEventListener('click', () => adminKule(false));
document.getElementById('adm-kule-yik')?.addEventListener('click', () => adminKule(true));
document.getElementById('adm-amaterasu')?.addEventListener('click', () => {
  if (aktifHaritaId !== 'map3') { ganimetBildir('☀️ Amaterasu yalnız Santorini\'de çağrılabilir.', '#ffb070'); return; }
  if (ag.bagli) { ag.bossCagirYolla(); return; }
  if (!bossDusman || bossDusman.id !== MAP1_BOSS_REF.id) return;
  if (bossDusman.s.hp > 0) { ganimetBildir('☀️ Amaterasu zaten denizde!', '#ffb070'); return; }
  bossSayac = 0;
  dusmanYerlestir(bossDusman.s, oyuncu, false);
  bossDusman.can.ciz(1);
  bossDusman.mesh.visible = true;
  bossSayacUiGuncelle();
  ganimetBildir('☀️ Admin: Amaterasu Santorini sularına çağrıldı — gökyüzü kararıyor!', '#ff9642');
});
document.getElementById('adm-pvp-seri')?.addEventListener('click', () => {
  const adimlar = [0, 3, 7, 12];
  const idx = (adimlar.indexOf(yerelTestPvpSeri) + 1) % adimlar.length;
  yerelTestPvpSeri = adimlar[idx];
  pvpLiderEtiketleriYenile();
  ses.isaret();
  if (yerelTestPvpSeri > 0) {
    ganimetBildir(`☠ Admin Görsel Test: PvP Lider Arması ×${yerelTestPvpSeri} aktif! (Tekrar basınca kademe değişir / kapanır)`, '#ffd56b');
  } else {
    ganimetBildir('⚙ Admin Görsel Test: PvP Lider Arması kapatıldı (canlı sunucu verisi aktif).', '#9ee8ff');
  }
});
document.getElementById('adm-lonca')?.addEventListener('click', () => {
  kralKatiliLonca.loncaAcKapa(true);
  ses.esyaSec('panel');
});
document.getElementById('adm-sikke')?.addEventListener('click', () => {
  profil.sikkeEkle(50);
  kralKatiliLonca.yenile();
  durumSimdiYolla();
  ses.ganimet();
  ganimetBildir(`🗡️ Admin: +50 Kral Katili Sikkesi eklendi! (Toplam: ${profil.veri.kralKatiliSikke})`, '#ffd56b');
});
document.getElementById('adm-float-vitrin')?.addEventListener('click', () => {
  tersane.acKapa(false);
  env.floatVitrinAc('tumu');
});

// ---- Admin Ada Ölçekleyici (Teker teker ada seç, metre bazlı büyüt/küçült, kaydet → yapıştırılabilir kod üret!) ----
const aoPanel = document.getElementById('ada-olcek-panel');
const aoListe = document.getElementById('ao-liste');
const aoBaslik = document.getElementById('ao-baslik');
const aoGenIn = document.getElementById('ao-gen');
const aoXIn = document.getElementById('ao-x');
const aoZIn = document.getElementById('ao-z');
const aoBoyutTxt = document.getElementById('ao-boyut-txt');
const aoKonumTxt = document.getElementById('ao-konum-txt');
const aoKodEl = document.getElementById('ao-kod');
const aoIlkDurum = new Map();
let aoSeciliIdx = 0;

function aoIlkKaydet(hid) {
  if (aoIlkDurum.has(hid)) return;
  aoIlkDurum.set(hid, dunya.adaListesiAl().map(a => ({ genislik: a.genislik, x: a.x, z: a.z })));
}
function aoKisaAd(kodAd, idx) {
  return `${idx}·${kodAd.replace(/^(liman\d_|ada\d_)/, '').replace(/_/g, ' ')}`;
}
function adaOlcekYenile() {
  if (!aoPanel) return;
  aoIlkKaydet(aktifHaritaId);
  const liste = dunya.adaListesiAl();
  if (aoSeciliIdx >= liste.length) aoSeciliIdx = 0;
  if (aoBaslik) aoBaslik.textContent = `🏝️ Ada Ölçekleyici (${aktifHaritaId.toUpperCase()})`;
  if (aoListe) {
    aoListe.innerHTML = liste.map(a => `
      <button type="button" class="ao-ada-btn${a.idx === aoSeciliIdx ? ' secili' : ''}" data-ao-idx="${a.idx}" title="${a.kodAd} (${a.genislik}m × ${a.boyMetre}m)">
        ${aoKisaAd(a.kodAd, a.idx)} <b>${a.genislik}m</b>
      </button>`).join('');
    aoListe.querySelectorAll('[data-ao-idx]').forEach(b => b.addEventListener('click', () => {
      aoSeciliIdx = Number(b.dataset.aoIdx);
      adaOlcekYenile();
    }));
  }
  const sec = liste[aoSeciliIdx];
  if (sec) {
    if (aoGenIn) aoGenIn.value = String(sec.genislik);
    if (aoXIn) aoXIn.value = String(sec.x);
    if (aoZIn) aoZIn.value = String(sec.z);
    if (aoBoyutTxt) aoBoyutTxt.textContent = `${sec.genislik}m × ${sec.boyMetre}m`;
    if (aoKonumTxt) aoKonumTxt.textContent = `x: ${sec.x}, z: ${sec.z}`;
  }
}
function aoUygula(yeniGen, yeniX, yeniZ) {
  dunya.adaOlcekAyarla(aoSeciliIdx, yeniGen, yeniX, yeniZ);
  miniharita.statikTazele?.();
  adaOlcekYenile();
}
aoGenIn?.addEventListener('input', () => aoUygula(Number(aoGenIn.value), Number(aoXIn.value), Number(aoZIn.value)));
aoXIn?.addEventListener('input', () => aoUygula(Number(aoGenIn.value), Number(aoXIn.value), Number(aoZIn.value)));
aoZIn?.addEventListener('input', () => aoUygula(Number(aoGenIn.value), Number(aoXIn.value), Number(aoZIn.value)));
aoPanel?.querySelectorAll('[data-ao-d]').forEach(b => b.addEventListener('click', () => {
  const d = Number(b.dataset.aoD);
  aoUygula(Number(aoGenIn.value) + d, Number(aoXIn.value), Number(aoZIn.value));
}));
document.getElementById('ao-isinlan')?.addEventListener('click', () => {
  const sec = dunya.adaListesiAl()[aoSeciliIdx];
  if (!sec) return;
  const mes = Math.round(sec.genislik * 0.42 + 45);
  const tx = Math.max(-(HARITA_YARI - 40), Math.min(HARITA_YARI - 40, sec.x));
  const tz = Math.max(-(HARITA_YARI - 40), Math.min(HARITA_YARI - 40, sec.z + (sec.z > 200 ? -mes : mes)));
  oyuncu.x = tx; oyuncu.z = tz; oyuncu.v = 0; hedef = null;
  if (ag.bagli) ag.rotaDurYolla();
  ganimetBildir(`📍 ${aoKisaAd(sec.kodAd, sec.idx)} kıyısına geçildi (${sec.genislik}m)`, '#8eeaff');
});
document.getElementById('ao-sifirla')?.addEventListener('click', () => {
  const ilk = aoIlkDurum.get(aktifHaritaId)?.[aoSeciliIdx];
  if (!ilk) return;
  aoUygula(ilk.genislik, ilk.x, ilk.z);
  ganimetBildir('↺ Seçili ada ilk boyutuna sıfırlandı.', '#ffd878');
});
document.getElementById('ao-kaydet')?.addEventListener('click', () => {
  const liste = dunya.adaListesiAl();
  const kodObj = {
    harita: aktifHaritaId,
    adalar: liste.map(a => ({ idx: a.idx, ad: a.kodAd, genislik: a.genislik, boyMetre: a.boyMetre, x: a.x, z: a.z }))
  };
  const kod = JSON.stringify(kodObj, null, 2);
  if (aoKodEl) {
    aoKodEl.value = kod;
    aoKodEl.classList.add('acik');
    aoKodEl.focus();
    aoKodEl.select();
  }
  navigator.clipboard?.writeText(kod).catch(() => {});
  ses.esyaSec('sec');
  ganimetBildir('📋 Güncel ada boyut kodu kopyalandı! Sohbete yapıştırıp gönderebilirsin.', '#72ffb8');
});
document.getElementById('ao-kapat')?.addEventListener('click', () => aoPanel?.classList.remove('acik'));
document.getElementById('adm-ada-olcek')?.addEventListener('click', () => {
  adaOlcekYenile();
  aoPanel?.classList.toggle('acik');
  ses.esyaSec('panel');
});
document.getElementById('adm-sifirla')?.addEventListener('click', () => {
  profil.veri.altin = 250; profil.veri.inci = 0; profil.veri.seviye = 1; profil.veri.xp = 0;
  profil.veri.gemiModeli = 'korvet'; profil.veri.sahipGemiler = ['korvet'];
  profil.veri.sahipYelkenPaketleri = []; profil.veri.sahipYelkenKademeler = [];
  profil.veri.guverteler = Array(GUVERTE_SAYISI).fill(0);
  profil.veri.guverteCanlar = Array(GUVERTE_SAYISI).fill(0);
  profil.veri.kartSistemi = kartSistemiVarsayilan();
  profil.veri.skiller = { '0': 1 };
  profil.veri.cephane = { demir: 120, fici: 2, barut: 60 };
  profil.veri.barutAktif = false;
  profil.veri.batirilan = 0;
  profil.veri.korsanNami = 0;
  profil.veri.ozellikSlotlari = [null, null, null];
  profil.veri.egitim = { adim: 'seyir', oldurme: 0, tamam: false };
  oyuncu.barutAktif = false;
  profil.gorevleriSifirla();
  profil.veri.yelkenRehberi = ''; profil.veri.topRehberi = null;
  profil.rehberAyarla({ yuzdu: false });
  haritaGecis('map3');
  profil.kaydet();
  oyuncu.sk = skiller.statAl();
  ozellikleriUygula();
  gemiModeliUygula(GEMI_MODELLERI[0], true);
  env.sifirlaAdmin(); ekonomiUiGuncelle(); tersane.ciz(); skiller.ciz(); kaptanProfil.yenile();
  girisEkran?.classList.remove('gizli');
  ganimetBildir('⚙ Admin: Sıfırdan başlangıç: görevler, haritalar ve eğitim sıfırlandı.', '#e8cfa0');
});

// ---- gülleler: Zero-GC 120-gülle havuzu + InstancedMesh Batching (en fazla 3 draw call!) ----
// ---- B4: Antik Pirinç NPC Tehdit / Teyakkuz Konuşma Balonu Havuzu (Zero-GC, 10 yeniden kullanılan DOM) ----
const _balonProj = new THREE.Vector3();
const _balonKatman = document.getElementById('isim-katman');
const _balonHavuz = Array.from({ length: 10 }, () => {
  const el = document.createElement('div');
  el.className = 'npc-balon';
  el.innerHTML = '<div class="npc-balon-ic"></div>';
  _balonKatman?.appendChild(el);
  return { el, ic: el.firstElementChild, npcId: '', sure: 0, renk: '#d4a756', tr: '', boy: 0 };
});
function npcBalonGoster(npcId, metin, renk = '#d4a756', sure = 3.4) {
  if (!npcId || !metin || !_balonKatman || bogulmus.aktif) return;
  let slot = _balonHavuz.find(b => b.npcId === npcId && b.sure > 0)
    || _balonHavuz.find(b => b.sure <= 0)
    || _balonHavuz.reduce((a, b) => (a.sure < b.sure ? a : b));
  slot.npcId = npcId;
  slot.boy = 0;
  slot.sure = sure;
  slot.renk = renk;
  slot.ic.textContent = metin;
  slot.ic.style.setProperty('--b-renk', renk);
  slot.el.classList.add('acik');
}
// Korsan sözleri: yakındaki korsan geçeni uyarır, kızınca tehdit eder; yük taşıyana göz diker. Aynı anda tek korsan konuşur.
const YUK_SOZLERI = ['Ambarı dolu bunun, sarın!', 'Yükünü bırak, canın kalsın!', 'O mallar artık bizim!'];
let sonKorsanSoz = 0;
function korsanSozuAdim() {
  if (T - sonKorsanSoz < 5 || oyuncu.hp <= 0 || bogulmus.aktif || limanda(oyuncu.x, oyuncu.z)) return;
  let en = null, enM = 150;
  for (const d of dusmanlar) {
    if (d.refakat || d.kervanMi || d.kule || d.s.hp <= 0 || d.aoiAktif === false || T - (d.sozT ?? -99) < 22) continue;
    const m = Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z) - (d.s.saldiriSure > 0 ? 60 : 0); // savaşan önce konuşur
    if (m < enM) { enM = m; en = d; }
  }
  const aile = en?.aileId && aileBul(en.aileId);
  if (!aile?.sozler) return;
  const kizgin = en.s.saldiriSure > 0;
  const l = !kizgin ? aile.sozler[0] : ticaretSistemi?.kargoDurumAl?.().dolu > 0 && Math.random() < .5 ? YUK_SOZLERI : aile.sozler[en.kademe >= 3 ? 2 : 1];
  en.sozT = sonKorsanSoz = T;
  npcBalonGoster(en.id, l[Math.floor(Math.random() * l.length)], aile.renkHex);
}
function npcBalonlarGuncelle(dt) {
  const gizle = env.acik || tersane.acik || skiller.acik || bogulmus.aktif;
  const vpW = innerWidth || 1, vpH = innerHeight || 1;
  for (let i = 0; i < _balonHavuz.length; i++) {
    const b = _balonHavuz[i];
    if (b.sure <= 0) continue;
    b.sure -= dt;
    const d = dusmanById.get(b.npcId);
    if (b.sure <= 0 || !d || d.s.hp <= 0 || gizle) {
      if (b.sure <= 0 || !d || d.s.hp <= 0 || bogulmus.aktif) { b.sure = 0; b.npcId = ''; }
      b.el.classList.remove('acik');
      continue;
    }
    // Balon, plakanın çapasından plaka boyu kadar yukarıda durur (boy bir kez ölçülür) → her zoom'da 0 çakışma!
    _balonProj.copy(d.can.s.position).project(C);
    if (_balonProj.z >= 1 || Math.abs(_balonProj.x) > 1.12 || Math.abs(_balonProj.y) > 1.12) {
      b.el.classList.remove('acik');
      continue;
    }
    if (!b.boy) b.boy = d.can.el?.firstElementChild?.getBoundingClientRect().height || 0;
    const sx = (_balonProj.x + 1) * 0.5 * vpW;
    const sy = Math.max(48, (1 - _balonProj.y) * 0.5 * vpH - (b.boy + 10));
    const tr = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`;
    if (tr !== b.tr) { b.tr = tr; b.el.style.transform = tr; }
    b.el.classList.add('acik');
  }
}

// Can barını kameranın tam dikey ekseni (KAMERA_YUKARI) boyunca oturtur → 0px yatay kayma!
function canBariOturt(canObj, x, y0, z, yuk) {
  canObj.s.position.set(
    x + KAMERA_YUKARI.x * yuk,
    y0 + 2.5 + KAMERA_YUKARI.y * yuk,
    z + KAMERA_YUKARI.z * yuk
  );
}
// V2 Can Barı: plaka her geminin o anki en yüksek noktasının (yelken, direk) hemen üstünde durur, gövdeye binmez
function canBariGemiye(canObj, mesh) {
  const p = mesh.position;
  canBariOturt(canObj, p.x, p.y, p.z, gemiTepesi(mesh) + 2.5);
}

const gulleHavuz = gulleHavuzKur(S, ofx, { at: (B, s) => B.muhimmat === 'firtina' ? firtinaFx.at(B, s, salvoAnahtari(B), korIlgi(B)) : (B.muhimmat === 'havai' ? havaiFx : korFx).at(B, s, korIlgi(B)), sil: korFx.sil });
// Kuleyi ıskalayan gülle karaya düşer: su fışkırmaz, toz kalkar
function suSicrat(p) {
  if (p.y <= 6) { fx.sicrama(p); return; }
  for (let i = 0; i < 5; i++) fx.puf(p.x + (Math.random() - .5) * 5, p.y + Math.random() * 2, p.z, (Math.random() - .5) * 5, 2 + Math.random() * 2, 0, 0xcdbfa4, 1.6, .7);
}
const yayNoktasi = (o, p, h, k, out) => out.set(o.x + (p.x - o.x) * k, o.y + (p.y - o.y) * k + 4 * h * k * (1 - k), o.z + (p.z - o.z) * k);

// Maksimum 8 yan topa kadar Zero-GC borda flash havuzu (0 nesne üretimi, 0 ağ paketi!)
const MAX_BORDA_FLASH = 8;
const EK_FLASH_BOY = 64;
const ekFlashHavuz = Array.from({ length: EK_FLASH_BOY }, () => ({
  aktif: false, kaynak: null, sg: 1, idx: 0, topSayi: 1, barutlu: false, t: 0, renk: undefined, agir: false
}));
let ekFlashIdx = 0;

const namluRengi = B => NAMLU_RENKLERI[B?.yankiAtis ? 'yanki' : B?.ozelTip || (B?.muhimmat === 'kor' || B?.muhimmat === 'havai' ? 'kiyamet' : B?.muhimmat === 'firtina' ? 'yanki' : '')]; // undefined = olağan renk
function ekFlashEkle(kaynak, sg, idx, topSayi, barutlu, gecikme, ilk) {
  const f = ekFlashHavuz[ekFlashIdx++ % EK_FLASH_BOY];
  f.aktif = true;
  f.kaynak = kaynak;
  f.sg = sg;
  f.idx = idx;
  f.topSayi = topSayi;
  f.barutlu = barutlu;
  f.t = -gecikme;
  f.renk = namluRengi(ilk); f.agir = !!ilk?.kiyametTetik;
}

// Karışık top türleri (İnci + Kıyamet + Ruh Yankısı + Kızıl Har + Şarapnel) aynı anda ateşlendiğinde
// geri tepme ve kamera sarsıntısı üst üste binmesin: salvo penceresi başına TEK temiz tepme uygula!
function salvoTepmeUygula(s, yan, { oyuncuMu = false, yankiMi = false, cevir = false } = {}) {
  if (!s) return;
  const pencere = yankiMi ? 0.25 : 0.35;
  if (T - (s._sonTepmeT ?? -9) < pencere) return;
  s._sonTepmeT = T;
  const k = yankiMi ? 0.35 : 1.0;
  const itme = (oyuncuMu ? 1.94 : 1.76) * k;
  const y = cevir ? -yan : yan;
  if (y < 0) s.recoilRollV = (s.recoilRollV || 0) + itme;
  else if (y > 0) s.recoilRollV = (s.recoilRollV || 0) - itme;
  else s.recoilPitchV = (s.recoilPitchV || 0) + (oyuncuMu ? 1.40 : 1.26) * k;
  if (oyuncuMu) sarsit((y === 0 ? .29 : .135) * k, y === 0 ? .15 : .09);
}

function gulleEkle(liste, y0, kaynak = null) {
  let doluMask = 0, topSayi = 0, sg = 0, barutlu = false;
  const ilk = liste[0];
  if (ilk?.muhimmat === 'kor' && !ilk.yankiAtis) korFx.diz(liste, salvoAnahtari(ilk), korIlgi(ilk));
  if (ilk?.muhimmat === 'firtina' && !ilk.yankiAtis) firtinaFx.diz(liste, korIlgi(ilk));
  if (ilk?.muhimmat === 'havai' && !ilk.yankiAtis) havaiFx.diz(liste, salvoAnahtari(ilk), korIlgi(ilk));
  // Aynı salvoda birden fazla top grubu aynı anda ateşlenirse tek ana ses & tek tam borda flash dalgası!
  const ayniSalvoEk = !!(kaynak?.s && !ilk?.yankiAtis && (T - (kaynak.s._sonSalvoEfektT ?? -9) < 0.22));
  if (kaynak?.s && !ayniSalvoEk) kaynak.s._sonSalvoEfektT = T;
  // NPC ve refakat gemisi: gülle sayısı kaç olursa olsun tek geri tepme
  if (!ayniSalvoEk && kaynak?.s && (ilk?.dusmanAtisi || ilk?.sahip === 'e') && kaynak.s.tip !== 'kraken') {
    kaynak.s.recoilRollV = (kaynak.s.recoilRollV || 0) - (ilk.sg || 1) * NPC_TEPME;
  }
  const bordaTamFlash = !!(
    !ayniSalvoEk && ilk && kaynak?.s && kaynak.mesh && !kaynak.kule &&
    !ilk.agir && ilk.sg && kaynak.s.tip !== 'kraken' &&
    ((!ilk.dusmanAtisi && ilk.sahip !== 'e') || liste.length > 1)
  );
  if (bordaTamFlash) {
    sg = ilk.sg;
    barutlu = !!ilk.barutlu;
    const mevcutNamlu = namluSayisi(kaynak.mesh, sg);
    topSayi = Math.min(MAX_BORDA_FLASH, Math.max(liste.length, mevcutNamlu || 5));
  }
  let ilkSesIdx = 0;
  let minGecikme = Infinity;
  for (let i = 0; i < liste.length; i++) {
    const g = Number(liste[i]?.gecikme) || 0;
    if (g < minGecikme) { minGecikme = g; ilkSesIdx = i; }
  }
  for (let i = 0; i < liste.length; i++) {
    const B = liste[i];
    B.tekSes = !ayniSalvoEk && i === ilkSesIdx;
    if (bordaTamFlash && topSayi > 0) {
      const nIdx = liste.length === 1
        ? Math.floor((topSayi - 1) * 0.5)
        : Math.min(topSayi - 1, Math.round((i / Math.max(1, liste.length - 1)) * (topSayi - 1)));
      B.namluIdx = nIdx;
      B.namluTop = topSayi;
      doluMask |= (1 << nIdx);
    }
    B.gunes = kaynak?.id === MAP1_BOSS_REF.id || (!!kaynak && amaYananlar.has(kaynak)); // Amaterasu ve onun tutuşturduğu gemiler: ateş güllesi (görsel) // Amaterasu: ateş gibi parlayan, %20 büyük gülle (görsel)
    const hedefKule = B.hedefTip === 'npc' ? dusmanById.get(B.hedefId)?.kule : null;
    gulleHavuz.ekle(B, y0, hedefKule ? hedefKule.isabetY : dalga(B.px, B.pz, T) + .2, kaynak);
  }
  // Gülle çıkmayan kalan borda toplarını (maks 8 topa kadar) kademeli flash dalgasıyla patlat!
  if (bordaTamFlash && topSayi > 1) {
    for (let p = 0; p < topSayi; p++) {
      if ((doluMask & (1 << p)) !== 0) continue;
      ekFlashEkle(kaynak, sg, p, topSayi, barutlu, p * 0.028 + Math.random() * 0.016, ilk);
    }
  }
}

// ---- Sol Üst Yetenekler (V2: SPACE Oto-Saldırı + Demir/Altın/İnci Reload · V1: Q/W/E) + Alt 7 Kutulu Bar ----
const yetUI = ['space', 'q', 'w', 'e', 'r'].reduce((acc, k) => {
  const el = document.getElementById('sk-' + k);
  acc[k] = el ? {
    el,
    yay: el.querySelector('.yet-yay'),
    sure: el.querySelector('.yet-sure'),
    adet: document.getElementById(`sk-${k}-adet`),
    tus: document.getElementById(`sk-${k}-tus`),
    ad: document.getElementById(`sk-${k}-ad`),
    oncekiDoluyor: false
  } : null;
  return acc;
}, {});

function yetHudModuHazirla() {
  const v2 = v2SpaceAktifMi();
  if (yetUI.space?.el) yetUI.space.el.style.display = v2 ? '' : 'none';
  if (v2) {
    const t0 = TOP_SEVIYELER[0], t1 = TOP_SEVIYELER[1], t2 = TOP_SEVIYELER[2];
    if (yetUI.q?.el) {
      yetUI.q.el.classList.add('v2-top');
      if (yetUI.q.tus) yetUI.q.tus.textContent = `${t0.dolum}s`;
      if (yetUI.q.ad) yetUI.q.ad.textContent = 'Demir Top';
      yetUI.q.el.title = `Demir Top · ${t0.dolum}s Dolum · ${t0.menzil}m Menzil · %${t0.isabet} İsabet`;
    }
    if (yetUI.w?.el) {
      yetUI.w.el.classList.add('v2-top');
      if (yetUI.w.tus) yetUI.w.tus.textContent = `${t1.dolum}s`;
      if (yetUI.w.ad) yetUI.w.ad.textContent = 'Altın Top';
      yetUI.w.el.title = `Altın Top · ${t1.dolum}s Dolum · ${t1.menzil}m Menzil · %${t1.isabet} İsabet`;
    }
    if (yetUI.e?.el) {
      yetUI.e.el.classList.add('v2-top');
      if (yetUI.e.tus) yetUI.e.tus.textContent = `${t2.dolum}s`;
      if (yetUI.e.ad) yetUI.e.ad.textContent = 'İnci Top';
      yetUI.e.el.title = `İnci Top · ${t2.dolum}s Dolum · ${t2.menzil}m Menzil · %${t2.isabet} İsabet`;
    }
  } else {
    ['q', 'w', 'e'].forEach(k => yetUI[k]?.el?.classList.remove('v2-top', 'bos-top'));
    if (yetUI.q?.tus) yetUI.q.tus.textContent = 'Q';
    if (yetUI.q?.ad) yetUI.q.ad.textContent = 'Sol Borda';
    if (yetUI.w?.tus) yetUI.w.tus.textContent = 'W';
    if (yetUI.w?.ad) yetUI.w.ad.textContent = 'Ağır Salvo';
    if (yetUI.e?.tus) yetUI.e.tus.textContent = 'E';
    if (yetUI.e?.ad) yetUI.e.ad.textContent = 'Sağ Borda';
  }
}
yetHudModuHazirla();
yetUI.space?.el?.addEventListener('click', () => spaceSaldiriDegistir(null));
function yetVur(k) {
  const u = yetUI[k]; if (!u || !u.el) return;
  u.el.classList.remove('vurdu'); void u.el.offsetWidth; u.el.classList.add('vurdu');
}
const altKutu = {
  barut: document.getElementById('alt-barut'),
  kalkan: document.getElementById('alt-kalkan'),
  demir: document.getElementById('alt-demir'),
  alev: document.getElementById('alt-alev'),
  zipkin: document.getElementById('alt-zipkin'),
  hiz: document.getElementById('alt-hiz'),
  fici: document.getElementById('alt-fici'),
  tamir: document.getElementById('alt-tamir')
};
altKutu.barut?.addEventListener('click', () => barutAcKapa());
altKutu.kalkan?.addEventListener('click', () => {
  if (ag.bagli) { if (oyuncu.hp > 0 && oyuncu.shCd <= 0) ag.yetenekYolla('kalkan'); return; }
  if (kalkanAc(oyuncu)) ses.esyaSec('sec');
});
function muhimmatSec(tur) {
  if (tur !== 'demir' && (profil.veri.cephane[tur] || 0) <= 0) {
    ses.esyaSec('hata');
    bildirim = 'Alevli gülle bitti — Mağazadan alabilirsin!';
    bildirimSure = 2.0;
    return;
  }
  oyuncu.muhimmat = tur;
  ses.esyaSec(tur);
  ['demir', 'alev'].forEach(k => altKutu[k]?.classList.toggle('secili', k === tur));
  bildirim = 'Mühimmat: ' + (tur === 'demir' ? 'Demir Gülle' : 'Alevli Gülle (Yakma +30%)');
  bildirimSure = 1.5;
}
// Slot 1 (#alt-demir) yukarı açılan Gülle Seçici menüsünü yönetir (demir / kar)
altKutu.alev?.addEventListener('click', () => muhimmatSec('alev'));
document.getElementById('alt-env')?.addEventListener('click', () => { tersane.acKapa(false); skiller.acKapa(false); env.acKapa(); ses.esyaSec(env.acik ? 'panel' : 'kapat'); });
document.getElementById('alt-skill')?.addEventListener('click', () => { tersane.acKapa(false); env.acKapa(false); skiller.acKapa(); ses.esyaSec(skiller.acik ? 'panel' : 'kapat'); });
document.getElementById('alt-magaza')?.addEventListener('click', () => { env.acKapa(false); skiller.acKapa(false); tersane.acKapa(); ses.esyaSec(tersane.acik ? 'panel' : 'kapat'); });

// Kendi sesi olmayan her düğme ve seçilebilir kart, üst menüdeki "puk" sesini çalar.
// Tıklama yakalanır, düğmenin kendi işi bittikten sonra hiç ses çıkmadıysa puk duyulur; kendi sesi varsa yalnız ince tık eşlik eder.
addEventListener('click', ev => {
  const el = ev.target?.closest?.('button, [role="button"], .fv-kart, .tas-pul, .tas-desen-btn, .tc-kart, .yb-yuva, .hedef-kart, .ters-sekme, .alt-kutu, [data-item-sec]');
  if (!el || el.matches('#alt-fici, #alt-tamir')) return; // bu ikisinin sesi çok oyunculuda sunucu onayıyla gelir
  const once = ses.calinan;
  const sade = el.matches('.alt-kutu, [data-gemial], [data-gemisec], [data-topal], [data-al], [data-sat]'); // satın alma ve savaş sesleri yalın kalır
  setTimeout(() => { if (ses.calinan === once) ses.puk(); else if (!sade) ses.tik(); });
}, { capture: true, passive: true });

function tamirBaslat() {
  egitim?.olay('tamir_tik');
  if (oyuncu.hp <= 0) return;
  if (oyuncu.tamir > 0) {
    if (ag.bagli) { ag.yetenekYolla('tamir'); return; }
    tamirKapat(oyuncu);
    ses.esyaSec('kapat');
    bildirim = 'Tamir durduruldu'; bildirimSure = 1.2;
    return;
  }
  if (oyuncu.hp >= (oyuncu.maxHp || 100)) { bildirim = 'Gemi canı zaten dolu'; bildirimSure = 1.3; return; }
  if (oyuncu.yanmaSure > 0) { bildirim = `Gemi yanıyor, tamir yapılamaz: ${Math.ceil(oyuncu.yanmaSure)} sn`; bildirimSure = 1.5; return; }
  if (ag.bagli) {
    ag.yetenekYolla('tamir');
    return;
  }
  if (tamirAc(oyuncu)) { ses.tamir(); bildirim = 'Sürekli tamir başladı [R]'; bildirimSure = 1.5; }
}
altKutu.tamir?.addEventListener('click', tamirBaslat);

function hizBaslat() {
  if (oyuncu.hp <= 0) return;
  if (ag.bagli) {
    if (oyuncu.hizCd > 0) { bildirim = 'Rüzgâr doluyor: ' + Math.ceil(oyuncu.hizCd) + ' sn'; bildirimSure = 1.2; return; }
    ag.yetenekYolla('hiz');
    return;
  }
  if (hizAc(oyuncu)) { ses.ruzgar(); bildirim = 'Rüzgâr Patlaması! (+%38 Hız)'; bildirimSure = 1.8; }
  else if (oyuncu.hizCd > 0) { bildirim = 'Rüzgâr doluyor: ' + Math.ceil(oyuncu.hizCd) + ' sn'; bildirimSure = 1.2; }
}
altKutu.hiz?.addEventListener('click', hizBaslat);

function ficiAt() {
  if (oyuncu.hp <= 0) return;
  if ((profil.veri.cephane.fici || 0) <= 0) { bildirim = 'Barut Fıçısı bitti — Mağazadan al!'; bildirimSure = 1.8; return; }
  if (ag.bagli) {
    if (oyuncu.ficiCd > 0) { bildirim = 'Barut Fıçısı doluyor: ' + Math.ceil(oyuncu.ficiCd) + ' sn'; bildirimSure = 1.2; return; }
    ag.yetenekYolla('fici');
    return;
  }
  const f = ficiBirak(oyuncu);
  if (!f) { bildirim = 'Barut Fıçısı doluyor: ' + Math.ceil(oyuncu.ficiCd) + ' sn'; bildirimSure = 1.2; return; }
  profil.veri.cephane.fici--; profil.kaydet(); ekonomiUiGuncelle();
  const mesh = ficiYap();
  mesh.position.set(f.x, dalga(f.x, f.z, T) + .2, f.z);
  S.add(mesh);
  ficilar.push({ ...f, mesh });
  ses.sicrama(.9);
  bildirim = 'Barut Fıçısı suya bırakıldı!'; bildirimSure = 1.4;
}
altKutu.fici?.addEventListener('click', ficiAt);

function zipkinAt(fareP) {
  if (oyuncu.hp <= 0) return;
  if (oyuncu.zipkinCd > 0) { bildirim = 'Zıpkın doluyor: ' + oyuncu.zipkinCd.toFixed(1) + ' sn'; bildirimSure = 1.1; return; }
  const zMenzil = oyuncu.zipkinMenzil || AYAR.zipkinMenzil;
  const zDolum = AYAR.zipkinBekleme * (oyuncu.zipkinDolumC || 1);
  // 1) Yakınlarda yüzen sandık kontrolü
  let enSandik = -1, enSd = zMenzil;
  sandiklar.forEach((s, idx) => {
    const d = Math.hypot(s.x - oyuncu.x, s.z - oyuncu.z);
    if (d < enSd) { enSd = d; enSandik = idx; }
  });
  let hedefD = isaretDusman && !isaretDusman.kule && isaretDusman.s.hp > 0 && Math.hypot(isaretDusman.s.x - oyuncu.x, isaretDusman.s.z - oyuncu.z) <= zMenzil ? isaretDusman : null;
  if (!hedefD) {
    let enDd = zMenzil;
    for (const d of dusmanlar) {
      if (d.s.hp <= 0 || d.dost || d.kervanMi || d.kule) continue;
      const dist = Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z);
      if (dist < enDd) { enDd = dist; hedefD = d; }
    }
  }
  if (hedefD) {
    oyuncu.zipkinCd = zDolum;
    tamirKapat(oyuncu);
    ses.zipkin();
    zipkinFx.firlat(oyuncu.x, ana.grup.position.y + 3.2, oyuncu.z, hedefD.s.x, hedefD.mesh.position.y + 2.5, hedefD.s.z);
    if (ag.bagli) {
      ag.zipkinYolla({
        hedefId: hedefD.id,
        hedefTip: hedefD.pvp ? 'oyuncu' : 'npc',
        guc: oyuncu.zipkinGuc || 20,
        kritik: oyuncu.zipkinKritik || 5,
        zirhDelme: oyuncu.zipkinZirhDelme || 0
      });
      return;
    }
    const guc = oyuncu.zipkinGuc || 20;
    const krakenMi = hedefD.s.tip === 'kraken';
    const kritikMi = Math.random() * 100 < (oyuncu.zipkinKritik || 5);
    const delmeC = 1 + (oyuncu.zipkinZirhDelme || 0) / 100;
    const kritikEk = kritikMi ? (AYAR.kritikBonusMin + Math.random() * (AYAR.kritikBonusMax - AYAR.kritikBonusMin)) : 0;
    const bazZipkin = (krakenMi ? guc * 3 : guc * 1.15) * (1 + kritikEk) * delmeC;
    const hasar = hasarSapma(bazZipkin);
    const oncekiHp = hedefD.s.hp, zatenBatti = oncekiHp <= 0, bitti = hasarVer(hedefD.s, hasar);
    filoHasariSay(hedefD, Math.round(oncekiHp - hedefD.s.hp), kritikMi);
    hedefD.can.ciz(hedefD.s.hp / hedefD.s.maxHp);
    fx.parla(hedefD.mesh, .18);
    if (kritikMi) hasarEkrana(`-${hasar}`, hedefD.s.x, hedefD.mesh.position.y + 18, hedefD.s.z, { tip: 'kritik', ek: `+%${Math.round(kritikEk * 100)} ZIPKIN` });
    else hasarEkrana(krakenMi ? `ZIPKIN -${hasar}` : `-${hasar}`, hedefD.s.x, hedefD.mesh.position.y + 16, hedefD.s.z, { renk: krakenMi ? '#72e8ff' : '#d8f4ff' });
    vurusCross(hedefD.s.x, hedefD.mesh.position.y + 4, hedefD.s.z, krakenMi || kritikMi ? 'kritik' : 'normal');
    ses.vurusTik(krakenMi || kritikMi);
    if (bitti && !zatenBatti) batti(hedefD);
    return;
  }
  if (enSandik >= 0) {
    const s = sandiklar[enSandik];
    oyuncu.zipkinCd = zDolum * .7;
    ses.zipkin();
    zipkinFx.firlat(oyuncu.x, ana.grup.position.y + 3.2, oyuncu.z, s.x, s.mesh.position.y + 1, s.z);
    s.cekiliyor = true;
    bildirim = 'Sandık zıpkınla çekiliyor!'; bildirimSure = 1.2;
    return;
  }
  bildirim = 'Zıpkın menzilinde hedef veya sandık yok'; bildirimSure = 1.3;
}
altKutu.zipkin?.addEventListener('click', () => zipkinAt());

// Önbellekli & Zero-GC Yetenek/Alt-Slot CD güncelleyici (değişmedikçe 0 DOM yazımı!)
const altSlotCache = new WeakMap();
function altSlotCdGuncelle(el, cd, max, aktif = 0) {
  if (!el) return;
  let c = altSlotCache.get(el);
  if (!c) {
    c = { yay: el.querySelector('.yet-yay'), sure: el.querySelector('.yet-sure'), a: false, d: false, p: '0deg', txt: '' };
    altSlotCache.set(el, c);
  }
  if (!c.yay || !c.sure) return;
  const a = aktif > 0, d = cd > 0 && !a;
  if (a !== c.a) { c.a = a; el.classList.toggle('aktif', a); }
  if (d !== c.d) { c.d = d; el.classList.toggle('doluyor', d); }
  const p = d ? Math.min(360, (cd / max) * 360).toFixed(1) + 'deg' : '0deg';
  const txt = a ? aktif.toFixed(1) : d ? String(cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)) : '';
  if (p !== c.p) { c.p = p; c.yay.style.setProperty('--p', p); }
  if (txt !== c.txt) { c.txt = txt; c.sure.textContent = txt; }
}

function yetSlotGuncelle(u, cd, max, aktif) {
  const doluyor = cd > 0 && aktif <= 0, suAnAktif = aktif > 0;
  if (suAnAktif !== !!u.sonAktif) { u.sonAktif = suAnAktif; u.el.classList.toggle('aktif', suAnAktif); }
  if (doluyor !== !!u.sonDoluyor) { u.sonDoluyor = doluyor; u.el.classList.toggle('doluyor', doluyor); }
  const p = doluyor ? Math.min(360, (cd / max) * 360).toFixed(1) + 'deg' : '0deg';
  const txt = suAnAktif ? aktif.toFixed(1) : doluyor ? String(cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)) : '';
  if (p !== u.sonP) { u.sonP = p; u.yay.style.setProperty('--p', p); }
  if (txt !== u.sonTxt) { u.sonTxt = txt; u.sure.textContent = txt; }
  if (!doluyor && u.oncekiDoluyor) {
    u.el.classList.remove('hazir-parla');
    requestAnimationFrame(() => u.el.classList.add('hazir-parla'));
  }
  u.oncekiDoluyor = doluyor;
}

function yetKademeAdetGuncelle(u, adet) {
  if (!u || !u.el) return;
  const bos = adet <= 0;
  if (bos !== !!u.sonBos) { u.sonBos = bos; u.el.classList.toggle('bos-top', bos); }
  const txt = `×${adet}`;
  if (u.adet && txt !== u.sonAdet) { u.sonAdet = txt; u.adet.textContent = txt; }
}

let altTamirSonAktif = false;
const harCanEl = document.getElementById('oyuncu-can-hud');
const harHudEl = document.getElementById('har-bar-hud');
const harDolguEl = document.getElementById('har-bar-dolgu');
const harYaziEl = document.getElementById('har-bar-yazi');
const harHudSon = { gorunur: false, dolu: false, aktifDolum: false, w: '', yazi: '' };
function yetGuncelle() {
  const bs = oyuncu.bordaStat;
  if (v2SpaceAktifMi()) {
    const gr = bs?.gruplar;
    const dolMod = Math.max(0.75, 1 - (oyuncu.sk?.dolumAzalt || 0));
    if (yetUI.space) {
      const a = !!spaceSaldiriAktif;
      if (a !== !!yetUI.space.sonAktif) {
        yetUI.space.sonAktif = a;
        yetUI.space.el.classList.toggle('aktif', a);
        if (yetUI.space.ad) yetUI.space.ad.textContent = a ? 'Ateş Açık' : 'Saldırı';
        if (yetUI.space.sure) yetUI.space.sure.textContent = '';
      }
    }
    if (yetUI.q) {
      yetKademeAdetGuncelle(yetUI.q, gr?.demir?.adet || 0);
      yetSlotGuncelle(yetUI.q, oyuncu.solCd, (gr?.demir?.dolum || 5.0) * dolMod, 0);
    }
    if (yetUI.w) {
      yetKademeAdetGuncelle(yetUI.w, gr?.altin?.adet || 0);
      yetSlotGuncelle(yetUI.w, oyuncu.ortaCd, (gr?.altin?.dolum || 4.0) * dolMod, 0);
    }
    if (yetUI.e) {
      const anaAdet = gr?.ana?.adet ?? ((gr?.inci?.adet || 0) + (gr?.ozelAdet || 0));
      yetKademeAdetGuncelle(yetUI.e, anaAdet);
      yetSlotGuncelle(yetUI.e, oyuncu.sagCd || 0, (gr?.ana?.dolum || 3.0) * dolMod, 0);
    }
    // Kızıl Har Topu — Can paneline gömülü Tryndamere tarzı bütünleşik Har Barı
    if (harHudEl) {
      const gazapVar = (gr?.gazap?.adet || 0) > 0;
      if (gazapVar !== harHudSon.gorunur) {
        harHudSon.gorunur = gazapVar;
        harHudEl.classList.toggle('gorunur', gazapVar);
        harCanEl?.classList.toggle('har-aktif', gazapVar);
        document.body.classList.toggle('har-hud-aktif', gazapVar);
        if (!gazapVar) {
          harHudSon.dolu = false;
          harCanEl?.classList.remove('har-dolu');
        }
      }
      if (gazapVar) {
        const esik = Math.max(100, Math.round(gr.gazap.pasifEsik || oyuncu.harEsik || 400));
        const vurus = Math.min(esik, Math.round(oyuncu.harVurus || 0));
        const oran = Math.max(0, Math.min(1, vurus / esik));
        const yuzde = Math.round(oran * 100);
        const maxBonus = gr.gazap.pasifDeger || 5;
        const aktifBonus = (maxBonus * oran).toFixed(1).replace(/\.0$/, '');
        const doluMu = oran >= 0.995;
        const aktifDolum = yuzde > 0;
        if (doluMu !== harHudSon.dolu) {
          harHudSon.dolu = doluMu;
          harHudEl.classList.toggle('dolu', doluMu);
          harCanEl?.classList.toggle('har-dolu', doluMu);
        }
        if (aktifDolum !== harHudSon.aktifDolum) {
          harHudSon.aktifDolum = aktifDolum;
          harHudEl.classList.toggle('aktif-dolum', aktifDolum);
        }
        const genislik = `${(oran * 100).toFixed(1)}%`;
        if (genislik !== harHudSon.w) {
          harHudSon.w = genislik;
          if (harDolguEl) harDolguEl.style.width = genislik;
        }
        const yeniYazi = doluMu
          ? `★ +%${Number(maxBonus).toFixed(1).replace(/\.0$/, '')}`
          : yuzde > 0
            ? `%${yuzde} · +%${aktifBonus}`
            : '%0';
        if (yeniYazi !== harHudSon.yazi) {
          harHudSon.yazi = yeniYazi;
          if (harYaziEl) harYaziEl.textContent = yeniYazi;
        }
      }
    }
  } else {
    if (yetUI.q) yetSlotGuncelle(yetUI.q, oyuncu.solCd, bs?.sol?.dolum || AYAR.solBekleme, 0);
    if (yetUI.w) yetSlotGuncelle(yetUI.w, oyuncu.ortaCd, bs?.on?.dolum || AYAR.ortaBekleme, 0);
    if (yetUI.e) yetSlotGuncelle(yetUI.e, oyuncu.sagCd, bs?.sag?.dolum || AYAR.sagBekleme, 0);
  }
  if (yetUI.r) yetSlotGuncelle(yetUI.r, oyuncu.shCd, AYAR.kalkanBekleme, oyuncu.sh);
  altSlotCdGuncelle(altKutu.fici, oyuncu.ficiCd, AYAR.ficiBekleme, 0);
  const tamirAcik = oyuncu.tamir > 0;
  if (altKutu.tamir && tamirAcik !== altTamirSonAktif) {
    altTamirSonAktif = tamirAcik;
    altKutu.tamir.classList.toggle('aktif', tamirAcik);
  }
}

// ---- AAA Oyuncu Ana Can Baremi (Alt Orta) & Sade Sol Hedef/Saldıran İsim Kartları (100+ Oyuncu Zero-GC) ----
const oyCanHud = document.getElementById('oyuncu-can-hud');
const oyHpEl = document.getElementById('oy-hp'), oyDolgu = document.getElementById('oy-dolgu'), oyIz = document.getElementById('oy-iz');
const oyAltDolgu = document.getElementById('oy-alt-dolgu');
const oyRozetHiz = document.getElementById('oy-rozet-hiz');
const oyRozetKalkan = document.getElementById('oy-rozet-kalkan'), oyRozetTamir = document.getElementById('oy-rozet-tamir');
const hedefListesiEl = document.getElementById('hedef-listesi');
let oyHayalet = 100, oyBekle = 0, oySonHp = 100;
const oyHudSon = { hpYazi: '', pct: '', iz: '', orta: false, dusuk: false, kritik: false, hizAcik: false, hizYazi: '', kalkanAcik: false, tamirAcik: false, kalkanYazi: '', tamirYazi: '', altW: '', altTamir: false };

const dusmanKartlar = new Map();
const _hedefSirali = [];
const _hedefAktifSet = new Set();
const MAX_SOL_KART = 6;
function hedefKartiAl(d) {
  let k = dusmanKartlar.get(d);
  if (k) return k;
  const el = document.createElement('div');
  el.className = 'hedef-kart';
  const kartYildiz = (!d.pvp && d.zafer > 0) ? `${npcRutbeBilgi(d.zafer, d.aileId).yildiz} ` : '';
  el.innerHTML = `
    <div class="aaa-bar-ust" style="margin-bottom:0">
      <span><span class="hedef-etiket"></span><span class="hk-ad">${kartYildiz}${d.ad}</span></span>
    </div>${d.pvp ? `<div style="margin-top:4px;display:flex;gap:4px;justify-content:flex-end"><button class="grup-btn filo kucuk hk-filo-davet" style="display:none">🛡 Filo Davet</button><button class="grup-btn kucuk hk-davet">🤝 Grup Daveti</button></div>` : ''}`;
  el.querySelector('.hk-davet')?.addEventListener('click', ev => {
    ev.stopPropagation();
    if (d.pvp && !d.ayniGrup) ag?.grupDavetYolla(d.id);
  });
  el.querySelector('.hk-filo-davet')?.addEventListener('click', ev => {
    ev.stopPropagation();
    if (d.pvp && !d.filoKisaltma) filoPanel.davetEt(d.id);
  });
  el.addEventListener('click', () => {
    if (d.s.hp > 0 && Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z) <= AYAR.kilitMenzil) {
      isaretDusman = d; isaretP = null; ses.isaret();
      if (spaceSaldiriAktif) otoSaldiriSunucuSenkron();
    }
  });
  k = {
    el, etiket: el.querySelector('.hedef-etiket'), filoBtn: el.querySelector('.hk-filo-davet'),
    sonKilit: null, sonSaldiran: null, sonEtiket: '', sonFiloDurum: ''
  };
  dusmanKartlar.set(d, k);
  return k;
}

function aaaCanHudGuncelle(dt) {
  const maxHp = oyuncu.maxHp || 100;
  const hp = Math.max(0, Math.min(maxHp, oyuncu.hp));
  const pct = (hp / maxHp) * 100;
  if (pct < oySonHp - .1) oyBekle = .10;
  oySonHp = pct;
  if (oyHayalet < pct) oyHayalet = pct;
  if (oyBekle > 0) oyBekle = Math.max(0, oyBekle - dt);
  else if (oyHayalet > pct) oyHayalet = Math.max(pct, oyHayalet - dt * (105 + (oyHayalet - pct) * 2.8));

  const hpYazi = `${Math.ceil(hp)} / ${maxHp}`;
  if (hpYazi !== oyHudSon.hpYazi) { oyHudSon.hpYazi = hpYazi; oyHpEl.textContent = hpYazi; }
  const pctStr = pct.toFixed(2) + '%';
  if (pctStr !== oyHudSon.pct) { oyHudSon.pct = pctStr; oyDolgu.style.width = pctStr; }
  const izStr = oyHayalet.toFixed(2) + '%';
  if (izStr !== oyHudSon.iz) { oyHudSon.iz = izStr; oyIz.style.width = izStr; }
  const orta = pct <= 50 && pct > 26, dusuk = pct <= 26, kritik = hp > 0 && pct <= 26;
  if (orta !== oyHudSon.orta) { oyHudSon.orta = orta; oyDolgu.classList.toggle('orta', orta); }
  if (dusuk !== oyHudSon.dusuk) { oyHudSon.dusuk = dusuk; oyDolgu.classList.toggle('dusuk', dusuk); }
  if (kritik !== oyHudSon.kritik) { oyHudSon.kritik = kritik; oyCanHud.classList.toggle('kritik', kritik); }

  const hizKayip = Math.round((1 - canHizCarpani(hp, maxHp)) * 100);
  const hizAcik = hp > 0 && hizKayip > 0;
  if (hizAcik !== oyHudSon.hizAcik) { oyHudSon.hizAcik = hizAcik; oyRozetHiz.classList.toggle('acik', hizAcik); }
  if (hizAcik) {
    const hy = `Hız -%${hizKayip}`;
    if (hy !== oyHudSon.hizYazi) { oyHudSon.hizYazi = hy; oyRozetHiz.textContent = hy; }
  }

  const kalkanAktif = oyuncu.sh > 0, tamirAktif = oyuncu.tamir > 0, limanTamir = !!oyuncu.limanTamir;
  const tamirGor = tamirAktif || limanTamir;
  if (kalkanAktif !== oyHudSon.kalkanAcik) { oyHudSon.kalkanAcik = kalkanAktif; oyRozetKalkan.classList.toggle('acik', kalkanAktif); }
  if (tamirGor !== oyHudSon.tamirAcik) { oyHudSon.tamirAcik = tamirGor; oyRozetTamir.classList.toggle('acik', tamirGor); }
  let altW = '0%', altTamir = false;
  if (kalkanAktif) {
    const ky = `Kalkan ${oyuncu.sh.toFixed(1)}s`;
    if (ky !== oyHudSon.kalkanYazi) { oyHudSon.kalkanYazi = ky; oyRozetKalkan.textContent = ky; }
    altW = Math.min(100, (oyuncu.sh / AYAR.kalkanSure) * 100).toFixed(1) + '%';
  } else if (tamirAktif) {
    const ty = 'Tamir Aktif';
    if (ty !== oyHudSon.tamirYazi) { oyHudSon.tamirYazi = ty; oyRozetTamir.textContent = ty; }
    altTamir = true;
    altW = pct.toFixed(1) + '%';
  } else if (limanTamir) {
    if ('Liman Tamiri' !== oyHudSon.tamirYazi) { oyHudSon.tamirYazi = 'Liman Tamiri'; oyRozetTamir.textContent = 'Liman Tamiri'; }
    altTamir = true;
    altW = pct.toFixed(1) + '%';
  }
  if (altTamir !== oyHudSon.altTamir) { oyHudSon.altTamir = altTamir; oyAltDolgu.classList.toggle('tamir', altTamir); }
  if (altW !== oyHudSon.altW) { oyHudSon.altW = altW; oyAltDolgu.style.width = altW; }

  // Sol panel: yalnızca kilitli hedef + en fazla 5 saldıranın adı & mesafesi (can barı 3D gemi üstünde!)
  _hedefSirali.length = 0;
  _hedefAktifSet.clear();
  if (!bogulmus.aktif) {
    if (isaretDusman && isaretDusman.s.hp > 0) {
      _hedefSirali.push(isaretDusman);
      _hedefAktifSet.add(isaretDusman);
    }
    for (let i = 0; i < dusmanlar.length && _hedefSirali.length < MAX_SOL_KART; i++) {
      const d = dusmanlar[i];
      if (d.s.hp > 0 && d.s.saldiriSure > 0 && !d.dost && !_hedefAktifSet.has(d)) {
        _hedefSirali.push(d); _hedefAktifSet.add(d);
      }
    }
    for (const u of uzakOyuncular.values()) {
      if (_hedefSirali.length >= MAX_SOL_KART) break;
      if (u.s.hp > 0 && u.s.saldiriSure > 0 && !_hedefAktifSet.has(u)) {
        _hedefSirali.push(u); _hedefAktifSet.add(u);
      }
    }
  }
  for (const [d, k] of dusmanKartlar) {
    if (!_hedefAktifSet.has(d) && k.el.parentNode) k.el.remove();
  }
  for (let idx = 0; idx < _hedefSirali.length; idx++) {
    const d = _hedefSirali[idx];
    const k = hedefKartiAl(d);
    const kilit = d === isaretDusman, saldiran = d.s.saldiriSure > 0;
    if (kilit !== k.sonKilit || saldiran !== k.sonSaldiran) {
      k.sonKilit = kilit; k.sonSaldiran = saldiran;
      k.el.classList.toggle('kilitli', kilit);
      k.el.classList.toggle('saldiran', !kilit && saldiran);
      k.etiket.className = 'hedef-etiket ' + (kilit ? 'kilit' : 'saldiri');
      const et = kilit ? (d.pvp ? 'PVP · KİLİTLİ' : d.s.tip === 'boss' ? 'BOSS' : d.s.tip === 'kraken' ? 'KRAKEN' : saldiran ? 'KİLİTLİ · ATEŞ' : 'KİLİTLİ') : (d.pvp ? 'PVP SALDIRI' : 'ATEŞ EDİYOR');
      if (et !== k.sonEtiket) { k.sonEtiket = et; k.etiket.textContent = et; }
    }
    if (k.filoBtn) {
      const fAcik = !!(d.pvp && filoPanel.davetAcikMi && !d.filoKisaltma && d.mesh?.visible);
      const fYol = fAcik && filoPanel.davetGonderildiMi(d.id);
      const fDurum = fAcik ? (fYol ? 'g' : 'a') : '0';
      if (fDurum !== k.sonFiloDurum) {
        k.sonFiloDurum = fDurum;
        k.filoBtn.style.display = fAcik ? '' : 'none';
        k.filoBtn.disabled = fYol;
        k.filoBtn.textContent = fYol ? 'Gönderildi' : '🛡 Filo Davet';
      }
    }
    if (hedefListesiEl.children[idx] !== k.el) hedefListesiEl.insertBefore(k.el, hedefListesiEl.children[idx] || null);
  }
}

// ---- girdi ----
const UZAK = 380, YAKIN = 200;
const wrapEl = document.getElementById('wrap');
let hedef = null, yakinlik = UZAK;
// Tüm haritalarda gerçek metre ölçeği (200 m yakın – 380 m uzak)
const kameraCarpani = () => 1;
let isaretP = null, isaretDusman = null;
let ustundekiDusman = null, otoSaldiriHedef = null, otoSaldiriRotaZaman = 0, otoSaldiriAtisZaman = 0;
const nisanP = new THREE.Vector3(), otoHedefP = new THREE.Vector3(), fareHedefP = new THREE.Vector3();

const yerelBekleyenYankilar = [];
const yerelOzelSalvo = (sid, r) => ozelSalvoYaz('y' + sid, { ...r, harOran: r.harAktif ? r.harOran : 0 });
const yerelSarapnelIslenen = new Set();
const yerelKiyametIslenen = new Set();

function yerelYankiAdim(dt) {
  for (let i = yerelBekleyenYankilar.length - 1; i >= 0; i--) {
    const y = yerelBekleyenYankilar[i];
    y.kalanSn -= dt;
    if (y.kalanSn > 0) continue;
    yerelBekleyenYankilar.splice(i, 1);
    if (oyuncu.hp <= 0) continue;
    const h = y.hedef;
    if (h && h.s && h.s.hp <= 0) continue;
    const tx = h?.s ? h.s.x : y.tx;
    const tz = h?.s ? h.s.z : y.tz;
    const sid = ++salvoNo;
    const r = yankiSalvoUret(oyuncu, y.yankiBilgi, tx, tz, Math.random, sid);
    if (!r || !r.gulleler?.length) continue;
    ozelSalvoYaz('y' + sid, r);
    salvolar.set(sid, { n: r.gulleler.length, inen: 0, vurus: new Map(), toplam: new Map(), kritikSes: 0, hasar: r.gulleler[0]?.hasar || AYAR.hasar });
    for (const B of r.gulleler) {
      B.hedefTip = h?.pvp ? 'oyuncu' : 'npc';
      B.hedefId = h?.id || '';
      if (h?.kervanMi) B.yerelKervan = true;
    }
    gulleEkle(r.gulleler, ana.grup.position.y + 2.2, { s: oyuncu, mesh: ana.grup });
  }
}

function yerelSarapnelSicramaUygula(B, anaD, p) {
  if (yerelSarapnelIslenen.size > 300) {
    const ilk = yerelSarapnelIslenen.values().next().value;
    if (ilk !== undefined) yerelSarapnelIslenen.delete(ilk);
  }
  if (yerelKiyametIslenen.size > 300) {
    const ilk = yerelKiyametIslenen.values().next().value;
    if (ilk !== undefined) yerelKiyametIslenen.delete(ilk);
  }
  const maxHedef = Math.max(1, Math.min(3, Math.round(B.sarapnelHedef || 1)));
  const bazSalvo = Math.max(4, Number(B.sarapnelSalvoHasar) || (B.hasar || 10));
  const cx = anaD?.s?.x ?? p.x;
  const cz = anaD?.s?.z ?? p.z;
  const adaylar = [];
  for (let i = 0; i < dusmanlar.length; i++) {
    const d = dusmanlar[i];
    if (!d || d === anaD || d.s.hp <= 0 || d.dost) continue;
    if (ag.bagli && !d.kervanMi) continue; // çevrimiçinde öbür gemilerin canı sunucudadır
    const dist = Math.hypot(d.s.x - cx, d.s.z - cz);
    if (dist <= SARAPNEL_YARICAP) adaylar.push({ d, dist });
  }
  adaylar.sort((a, b) => a.dist - b.dist);
  const secilen = adaylar.slice(0, maxHedef);
  const oz = ozelSalvolar.get('y' + B.sid);
  if (secilen.length > 0) {
    const dmg = Math.max(1, Math.round(bazSalvo * (B.sarapnelOran || 0.18)));
    for (const { d } of secilen) {
      const onceki = d.s.hp;
      const rr = isabet(d.s, d.s.x, d.s.z, dmg, B.muhimmat, B.zirhDelme || 0, false, 'oyuncu');
      if (!rr) continue;
      const gercek = Math.max(1, Math.round(onceki - d.s.hp));
      if (d.kervanMi) d.onKervanHasar?.();
      else yerelNpcSaldiriUyar(d);
      const ucus = ozelSarapnel(oz, cx, p.y, cz, d, true, !!d.kule), yaz = () => hasarEkrana(`-${gercek}`, d.s.x, (d.mesh?.position.y || 0) + 18, d.s.z, { tip: 'sicrama' });
      if (d.s.hp > 0) { d.can.beklet(d.s.hp / d.s.maxHp, ucus.kalkis + ucus.ucus); ucus.degdi = yaz; } else yaz();
      d.can.ciz(d.s.hp / d.s.maxHp);
      if (d.s.hp === 0 && onceki > 0) batti(d, false);
    }
    return;
  }
  if (anaD && anaD.s.hp > 0) {
    const tekDmg = Math.max(1, Math.round(bazSalvo * (B.sarapnelTekOran || 0.05)));
    const onceki = anaD.s.hp;
    const rr = isabet(anaD.s, cx, cz, tekDmg, B.muhimmat, B.zirhDelme || 0, false, 'oyuncu');
    if (rr) {
      const gercek = Math.max(1, Math.round(onceki - anaD.s.hp));
      ses.sarapnelTik(sesG(cx, cz));
      ozelSarapnel(oz, cx, p.y, cz, null, true, !!anaD.kule);
      anaD.can.ciz(anaD.s.hp / anaD.s.maxHp);
      hasarEkrana(`💥 -${gercek}`, cx, (anaD.mesh?.position.y || 0) + 21, cz, { renk: '#f4cf72' });
      if (anaD.s.hp === 0 && onceki > 0) batti(anaD, false);
    }
  }
}

function enYakinSaldiriHedefiBul() {
  let en = null, enD = AYAR.kilitMenzil;
  for (let i = 0; i < dusmanlar.length; i++) {
    const d = dusmanlar[i];
    // Kervan ve kule yalnız fareyle seçilince hedef olur; SPACE kendiliğinden onlara kilitlenmez
    if (d.s.hp <= 0 || d.aoiAktif === false || d.dost || d.kervanMi || d.kule) continue;
    const dist = Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z);
    if (dist <= enD) { enD = dist; en = d; }
  }
  if (!benLimanKorumadaMi()) {
    for (const u of uzakOyuncular.values()) {
      if (u.s.hp <= 0 || u.aoiAktif === false || uzakLimanKorumadaMi(u)) continue;
      if (dostUzakKaptanMi(u)) continue;
      const dist = Math.hypot(u.s.x - oyuncu.x, u.s.z - oyuncu.z);
      if (dist <= enD) { enD = dist; en = u; }
    }
  }
  return en;
}

function spaceSaldiriKapat(uyari = '') {
  const onceki = spaceSaldiriAktif;
  spaceSaldiriAktif = false;
  otoYaklasimAktif = false;
  otoSaldiriHedef = null;
  if (hedef === otoHedefP) {
    hedef = null;
    if (ag?.bagli) ag.rotaDurYolla();
  }
  if (onceki && ag?.bagli) ag.otoSaldiriYolla({ aktif: false });
  if (uyari) { bildirim = uyari; bildirimSure = 1.5; }
}

function otoSaldiriSunucuSenkron() {
  if (!ag?.bagli) return;
  if (!spaceSaldiriAktif || !isaretDusman || isaretDusman.s.hp <= 0 || isaretDusman.kervanMi) {
    ag.otoSaldiriYolla({ aktif: false });
    return;
  }
  let muh = gecerliOyuncuMuh(oyuncu.muhimmat);
  if (muh !== 'demir' && (profil.veri.cephane[muh] || 0) <= 0) {
    muh = 'demir';
    oyuncu.muhimmat = 'demir';
  }
  ag.otoSaldiriYolla({
    aktif: true,
    hedefTip: isaretDusman.pvp ? 'oyuncu' : 'npc',
    hedefId: isaretDusman.id,
    muhimmat: muh,
    barutAktif: etkinBarutAktifMi()
  });
}

// Yerel (çevrimdışı) V2 Space Kademe Döngüsü: Demir (4s) · Altın (3s) · İnci (2s) bağımsız ateşler!
function yerelV2OtoAtisAdim(ilkBasis = false) {
  if (!spaceSaldiriAktif || !isaretDusman || isaretDusman.s.hp <= 0 || oyuncu.hp <= 0) return false;
  if (isaretDusman.pvp && (benLimanKorumadaMi() || uzakLimanKorumadaMi(isaretDusman))) {
    spaceSaldiriKapat('⚓ Liman içi güvenli bölge — PvP açık denizde açılır!');
    return false;
  }
  let muh = gecerliOyuncuMuh(oyuncu.muhimmat);
  if (muh !== 'demir' && (profil.veri.cephane[muh] || 0) <= 0) {
    oyuncu.muhimmat = 'demir';
    gulleBittiBildir(muh);
    muh = 'demir';
    ekonomiUiGuncelle();
  }
  if ((profil.veri.cephane[muh] || 0) <= 0) {
    spaceSaldiriKapat('Güllen bitti! Mağazadan ikmal yap veya güvenli limana dön.');
    return false;
  }
  const hs = isaretDusman.s;
  let ateslendi = false;
  let topVar = false;
  let uzakHata = null;
  for (const sv of TUM_V2_KADEMELER) {
    etkinBarutAktifMi();
    const sid = salvoNo + 1;
    const r = kademeSalvoAtis(oyuncu, sv, hs.x, hs.z, Math.random, sid, muh, true, hs);
    if (!r.hata) {
      ateslendi = true;
      topVar = true;
      const tuketim = typeof r.gulleTuketim === 'number' ? r.gulleTuketim : (r.gulleler?.length || 1);
      const barutTuk = typeof r.barutTuketim === 'number' ? r.barutTuketim : (r.barutlu ? tuketim : 0);
      if (tuketim > 0 || barutTuk > 0) {
        if (tuketim > 0) profil.veri.cephane[muh] = Math.max(0, (profil.veri.cephane[muh] || 0) - tuketim);
        if (barutTuk > 0) barutTuketVeKontrolEt(barutTuk);
        profil.kaydet(); ekonomiUiGuncelle();
      }
      yetVur(sv === 1 ? 'q' : sv === 2 ? 'w' : 'e');
      const gYan = r.yan ?? bordaYonu(oyuncu, hs.x, hs.z);
      salvoTepmeUygula(oyuncu, gYan, { oyuncuMu: true, yankiMi: false, cevir: true });
      salvoNo = sid;
      yerelOzelSalvo(sid, r);
      salvolar.set(sid, { n: r.gulleler.length, inen: 0, vurus: new Map(), toplam: new Map(), kritikSes: 0, hasar: r.gulleler[0]?.hasar || AYAR.hasar });
      const hedefTip = isaretDusman.pvp ? 'oyuncu' : 'npc';
      for (const B of r.gulleler) {
        B.hedefTip = hedefTip;
        B.hedefId = isaretDusman.id;
        if (isaretDusman.kervanMi) B.yerelKervan = true;
      }
      gulleEkle(r.gulleler, ana.grup.position.y + 2.2, { s: oyuncu, mesh: ana.grup });
      // 🌊 Ruh Yankısı Topu (çevrimdışı): +0.45 sn sonra bedava 2. hayalet yankı salvosu
      if (r.yankiBilgi) {
        yerelBekleyenYankilar.push({
          hedef: isaretDusman,
          tx: r.tx, tz: r.tz,
          kalanSn: r.yankiBilgi.gecikmeSn || 0.45,
          yankiBilgi: r.yankiBilgi
        });
      }
    } else {
      if (r.hata !== 'topYok') topVar = true;
      if (r.hata === 'menzilDisi' && !uzakHata) uzakHata = r;
    }
  }
  if (ilkBasis && !ateslendi) {
    if (!topVar) {
      spaceSaldiriKapat('Gemide hiç top takılı değil! Gemim → Toplar sekmesinden top sürükleyip tak.');
    } else if (uzakHata) {
      bildirim = `⚔ Saldırı açık · Hedef ${uzakHata.mesafe}m (Menzil ${uzakHata.menzil}m — yaklaşırken otomatik ateş başlar)`;
      bildirimSure = 1.8;
    }
  }
  return ateslendi;
}

function spaceSaldiriBaslatHedefle(secilen, yaklas = false) {
  if (!secilen || secilen.s.hp <= 0 || oyuncu.hp <= 0) return false;
  if (secilen.pvp && (benLimanKorumadaMi() || uzakLimanKorumadaMi(secilen))) {
    bildirim = '⚓ Liman içi güvenli bölge — PvP açık denizde açılır!';
    bildirimSure = 1.8;
    ganimetBildir('⚓ Liman içi güvenli bölge — PvP için açık denize çık!', '#ffe082');
    return false;
  }
  let muh = gecerliOyuncuMuh(oyuncu.muhimmat);
  if (muh !== 'demir' && (profil.veri.cephane[muh] || 0) <= 0) { muh = 'demir'; oyuncu.muhimmat = 'demir'; }
  if ((profil.veri.cephane[muh] || 0) <= 0) {
    bildirim = 'Güllen bitti! Mağazadan ikmal yap veya güvenli limana dön (Ücretsiz Acil İkmal).';
    bildirimSure = 2.2;
    return false;
  }
  isaretDusman = secilen;
  isaretP = null;
  spaceSaldiriAktif = true;
  otoYaklasimAktif = !!yaklas;
  isaret.kilitTikla(T);
  yetVur('space');
  vurusCross(secilen.s.x, (secilen.mesh?.position.y || 0) + 4.5, secilen.s.z, 'kritik');
  ses.isaret();
  bildirim = `⚔ Saldırı Açık: ${secilen.ad} (Durdurmak için [C])`;
  bildirimSure = 1.5;
  if (ag.bagli && !secilen.kervanMi) otoSaldiriSunucuSenkron();
  else yerelV2OtoAtisAdim(true);
  return true;
}

function spaceSaldiriDegistir(fareP) {
  if (oyuncu.hp <= 0) return;
  if (!v2SpaceAktifMi()) {
    const kilit = isaretDusman && isaretDusman.s.hp > 0 ? isaretDusman.s : null;
    const p = kilit || isaretP || fareP || girdi.durum.fare;
    if (!p) return;
    if (ag.bagli) { bordaAtesi(99, p.x, p.z, fareP); return; }
    const yan = bordaYonu(oyuncu, p.x, p.z);
    if (!bordaAtesi(yan, p.x, p.z, fareP)) bordaAtesi(0, p.x, p.z, fareP);
    return;
  }
  const fareHedef = fareP ? fareAltindakiDusman(fareP) : null;
  if (fareHedef && fareHedef !== isaretDusman && Math.hypot(fareHedef.s.x - oyuncu.x, fareHedef.s.z - oyuncu.z) <= AYAR.kilitMenzil) {
    spaceSaldiriBaslatHedefle(fareHedef, false);
    return;
  }
  // Space yalnız saldırı başlatır / sürdürür; tekrar basınca durdurmaz (durdurma X tuşundadır!)
  if (spaceSaldiriAktif && isaretDusman && isaretDusman.s.hp > 0 && Math.hypot(isaretDusman.s.x - oyuncu.x, isaretDusman.s.z - oyuncu.z) <= AYAR.kilitMenzil) {
    yetVur('space');
    if (ag.bagli && !isaretDusman.kervanMi) otoSaldiriSunucuSenkron();
    else yerelV2OtoAtisAdim(false);
    return;
  }
  const aday = (isaretDusman && isaretDusman.s.hp > 0 && isaretDusman.aoiAktif !== false)
    ? isaretDusman
    : (fareHedef || enYakinSaldiriHedefiBul());
  if (!aday) {
    bildirim = 'Görüş alanında seçilecek düşman yok';
    bildirimSure = 1.6;
    return;
  }
  spaceSaldiriBaslatHedefle(aday, false);
}

function fareAltindakiDusman(p) {
  if (!p) return null;
  let enYakin = null, enD = Infinity;
  for (let i = 0; i < dusmanlar.length; i++) {
    const d = dusmanlar[i];
    if (d.s.hp <= 0 || d.aoiAktif === false || d.dost) continue;
    if (d.kule) { // boyalı kulenin her yeri tıklanır; önündeki gemi önceliklidir
      if (enD > 12 && d.kule.icinde(p.x, p.z)) { enD = 12; enYakin = d; }
      continue;
    }
    const olcek = d.s.gemiOlcek || 1;
    const r = Math.max(14.5, 11.5 * olcek);
    const dx = d.s.x - p.x;
    const dz1 = d.s.z - p.z;
    const dz2 = (d.s.z - 2.6 * olcek) - p.z;
    const dz3 = (d.s.z - 5.4 * olcek) - p.z;
    const dist = Math.min(Math.hypot(dx, dz1), Math.hypot(dx, dz2), Math.hypot(dx, dz3));
    if (dist < r && dist < enD) { enD = dist; enYakin = d; }
  }
  if (!benLimanKorumadaMi()) {
    for (const u of uzakOyuncular.values()) {
      if (u.s.hp <= 0 || u.aoiAktif === false || uzakLimanKorumadaMi(u)) continue;
      if (dostUzakKaptanMi(u)) continue;
      const olcek = u.s.gemiOlcek || 1;
      const r = Math.max(14.5, 11.5 * olcek);
      const dx = u.s.x - p.x;
      const dz1 = u.s.z - p.z;
      const dz2 = (u.s.z - 2.6 * olcek) - p.z;
      const dz3 = (u.s.z - 5.4 * olcek) - p.z;
      const dist = Math.min(Math.hypot(dx, dz1), Math.hypot(dx, dz2), Math.hypot(dx, dz3));
      if (dist < r && dist < enD) { enD = dist; enYakin = u; }
    }
  }
  return enYakin;
}

function otomatikAtesHazirMi(hedefS) {
  if (!hedefS || oyuncu.hp <= 0 || (profil.veri.cephane.demir || 0) <= 0) return 0;
  const dx = hedefS.x - oyuncu.x, dz = hedefS.z - oyuncu.z, d = Math.hypot(dx, dz) || 1;
  const yan = bordaYonu(oyuncu, hedefS.x, hedefS.z);
  const bsYan = oyuncu.bordaStat ? (yan < 0 ? oyuncu.bordaStat.sol : oyuncu.bordaStat.sag) : null;
  const pusuEk = (oyuncu.sk?.pusuMenzil > 0 && (oyuncu.sonAtisSure ?? 99) >= 8) ? oyuncu.sk.pusuMenzil : 0;
  const yanMenzil = (bsYan ? bsYan.menzil : AYAR.menzilMax) + (oyuncu.gemiMenzilEk || 0) + pusuEk;
  const yanCd = yan < 0 ? oyuncu.solCd : oyuncu.sagCd;
  if ((!bsYan || bsYan.adet > 0) && yanCd <= 0 && d <= yanMenzil) return yan;
  const bsOn = oyuncu.bordaStat ? oyuncu.bordaStat.on : null;
  const onMenzil = (bsOn ? bsOn.menzil : AYAR.menzilMax) + (oyuncu.gemiMenzilEk || 0) + pusuEk;
  const hedefAci = Math.atan2(-dz, dx);
  const pruvaFark = Math.abs(Math.atan2(Math.sin(hedefAci - oyuncu.h), Math.cos(hedefAci - oyuncu.h)));
  if ((!bsOn || bsOn.adet > 0) && oyuncu.ortaCd <= 0 && d <= onMenzil && pruvaFark <= 1.30) return 2;
  return 0;
}

function yakinDusman(p) {
  let enYakin = null, enD = AYAR.kilitYaricap + 8;
  for (const d of dusmanlar) {
    if (d.s.hp <= 0 || d.aoiAktif === false || d.dost) continue;
    const dist = Math.hypot(d.s.x - p.x, d.s.z - p.z);
    if (dist < enD) { enD = dist; enYakin = d; }
  }
  for (const u of uzakOyuncular.values()) {
    if (u.s.hp <= 0 || u.aoiAktif === false) continue;
    if (dostUzakKaptanMi(u)) continue;
    const dist = Math.hypot(u.s.x - p.x, u.s.z - p.z);
    if (dist < enD) { enD = dist; enYakin = u; }
  }
  return enYakin;
}
function hedefKilitle(p, sessiz = false) {
  if (oyuncu.hp <= 0) return false;
  const d = fareAltindakiDusman(p) || yakinDusman(p);
  if (d) {
    isaretDusman = d; isaretP = null;
    isaret.kilitTikla(T);
    if (!sessiz) {
      const mes = Math.round(Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z));
      const maxM = gemiMaxTopMenzili(oyuncu);
      bildirim = spaceSaldiriAktif
        ? `⚔ Hedef değiştirildi: ${d.ad}${mes > maxM ? ` (${mes}m · Menzil ${maxM}m)` : ''}`
        : `${d.ad} seçildi (${mes}m)${mes > maxM ? ` · Menzil ${maxM}m` : ''} · Saldırı için [SPACE]`;
      bildirimSure = 1.6; ses.isaret();
    }
    if (spaceSaldiriAktif) otoSaldiriSunucuSenkron();
    return true;
  }
  if (!sessiz) {
    isaretDusman = null; isaretP = p; ses.isaret();
    if (spaceSaldiriAktif) spaceSaldiriKapat();
  }
  return false;
}

const girdi = girdiKur(cv, C, {
  hedef: p => {
    if (oyuncu.hp <= 0 || bogulmus.kilitli) return 'iptal';
    const vurulan = bogulmus.aktif ? null : fareAltindakiDusman(p);
    if (vurulan) {
      av.birak(); // gemiye saldıran kaptan halatı bırakır
      if (v2SpaceAktifMi()) {
        spaceSaldiriBaslatHedefle(vurulan, true);
        return 'saldiri';
      }
      if (Math.hypot(vurulan.s.x - oyuncu.x, vurulan.s.z - oyuncu.z) <= AYAR.kilitMenzil) {
        isaretDusman = vurulan;
        isaretP = null;
      }
      otoSaldiriHedef = vurulan;
      otoSaldiriRotaZaman = 0;
      if (hedef) { hedef = null; if (ag.bagli) ag.rotaDurYolla(); }
      vurusCross(vurulan.s.x, (vurulan.mesh?.position.y || 0) + 4.5, vurulan.s.z, 'kritik');
      ses.isaret();
      const hazirKod = otomatikAtesHazirMi(vurulan.s);
      if (hazirKod !== 0) {
        bordaAtesi(ag.bagli ? 99 : (hazirKod === 2 ? 0 : hazirKod), vurulan.s.x, vurulan.s.z, p);
        otoSaldiriAtisZaman = T;
      }
      return 'saldiri';
    }
    if (!bogulmus.aktif && av.sagTik(p.x, p.z)) { // balığa sağ tık: gemi yanaşır, zıpkını kendi atar
      otoSaldiriHedef = null; otoYaklasimAktif = false; avRotaT = 0; ses.isaret();
      return 'saldiri';
    }
    av.suyaTik();
    // V2 Space modunda suya sağ tıklamak gemiyi serbestçe yüzdürür ama Space Oto-Saldırıyı KESMEZ!
    otoSaldiriHedef = null;
    otoYaklasimAktif = false;
    p.x = Math.max(-HARITA_YARI, Math.min(HARITA_YARI, p.x));
    p.z = Math.max(-HARITA_YARI, Math.min(HARITA_YARI, p.z));
    hedef = p;
    isaret.hedefTikla(T);
    if (ag.bagli) ag.rotaYolla(p.x, p.z, true);
    egitim?.olay('seyir');
    return 'hareket';
  },
  kilitle: p => hedefKilitle(p, false),
  yakinlik: () => { yakinlik = yakinlik > 290 ? YAKIN : UZAK; if (ayarlarPanel?.classList.contains('acik')) ayarlarUiGuncelle(); },
  zoom: dy => { yakinlik = Math.max(YAKIN, Math.min(UZAK, yakinlik + (dy > 0 ? 18 : -18))); if (ayarlarPanel?.classList.contains('acik')) ayarlarUiGuncelle(); },
  barut: () => barutAcKapa(),
  kalkan: () => {
    if (ag.bagli) { if (oyuncu.hp > 0 && oyuncu.shCd <= 0) ag.yetenekYolla('kalkan'); return; }
    if (kalkanAc(oyuncu)) yetVur('r');
  },
  envanter: () => { tersane.acKapa(false); skiller.acKapa(false); dunyaAtlas.kapat(); kralKatiliLonca.kapat(); filoPanel.kapat(); kaptanProfil.kapat(); env.acKapa(); },
  tersane: () => { env.acKapa(false); skiller.acKapa(false); dunyaAtlas.kapat(); kralKatiliLonca.kapat(); filoPanel.kapat(); kaptanProfil.kapat(); tersane.acKapa(); },
  skiller: () => { env.acKapa(false); tersane.acKapa(false); dunyaAtlas.kapat(); kralKatiliLonca.kapat(); filoPanel.kapat(); kaptanProfil.kapat(); skiller.acKapa(); },
  dunyaHaritasi: () => { if (!girisEkran?.classList.contains('gizli')) return; env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); kralKatiliLonca.kapat(); filoPanel.kapat(); kaptanProfil.kapat(); dunyaAtlas.acKapa(); ses.esyaSec(dunyaAtlas.acik ? 'panel' : 'kapat'); },
  denizDegistir: () => { if (girisEkran?.classList.contains('gizli')) adminDenizDegistir(); },
  pvpTablo: () => { if (!girisEkran?.classList.contains('gizli')) return; kralKatiliLonca.tabloAcKapa(); ses.esyaSec(kralKatiliLonca.tabloAcik ? 'panel' : 'kapat'); },
  rutbeGoster: () => {
    if (!girisEkran?.classList.contains('gizli') || oyuncu.hp <= 0) return;
    const simdi = Date.now();
    if (simdi - (oyuncu._sonRutbeGosterMs || 0) < RUTBE_GOSTERI_BEKLEME_MS) return;
    oyuncu._sonRutbeGosterMs = simdi;
    const rSv = profil.rutbeBilgiAl?.()?.sv || 1;
    oyuncuG?.can?.rutbeGosterOynat?.(rSv);
    gemiHalkaDarbeOynat(S, oyuncuG?.halka);
    ses.rutbeGoster?.(rSv, false);
    if (ag?.bagli) ag.rutbeGosterYolla?.(rSv);
  },
  envanterKapat: () => { env.acKapa(false); tersane.acKapa(false); skiller.acKapa(false); dunyaAtlas.kapat(); kralKatiliLonca.kapat(); ticaretSistemi?.kapat?.(); filoPanel.kapat(); kaptanProfil.kapat(); },
  sohbetOdak: () => {
    if (!girisEkran?.classList.contains('gizli')) return;
    if (env.acik || tersane.acik || skiller.acik || dunyaAtlas?.acik || kralKatiliLonca?.acik || ticaretSistemi?.acik || filoPanel.acik || kaptanProfil.acik) return;
    sohbet.odaklan();
  },
  saldiriDurdur: () => {
    if (spaceSaldiriAktif) {
      yetVur('space');
      spaceSaldiriKapat('⚓ Saldırı durduruldu [C]');
    }
  },
  gulleDegistir: () => {
    const c = profil.veri.cephane || {};
    const adaylar = ['demir'];
    if ((c.kar || 0) > 0) adaylar.push('kar');
    if ((c.kor || 0) > 0) adaylar.push('kor');
    if ((c.firtina || 0) > 0) adaylar.push('firtina');
    if ((c.havai || 0) > 0) adaylar.push('havai');
    if (adaylar.length > 1) {
      const mev = gecerliOyuncuMuh(oyuncu.muhimmat);
      const yeni = adaylar[(adaylar.indexOf(mev) + 1) % adaylar.length];
      oyuncu.muhimmat = yeni;
      ekonomiUiGuncelle();
      otoSaldiriSunucuSenkron();
      ses.esyaSec('sec');
      ganimetBildir(`${GULLE_YAZI[yeni].ad} kuşanıldı (Stok: ${c[yeni] || 0})`, GULLE_YAZI[yeni].renk);
    } else {
      gulleSeciciCiz();
      gulleSeciciEl?.classList.toggle('acik');
    }
  },
  muhimmat: tur => {
    const yeni = gecerliOyuncuMuh(tur), stok = profil.veri.cephane[yeni] || 0;
    if (yeni !== 'demir' && stok <= 0) { gulleYokBildir(yeni); return; }
    oyuncu.muhimmat = yeni;
    ekonomiUiGuncelle();
    otoSaldiriSunucuSenkron();
    gulleSecimBildir(yeni, 'kuşanıldı', stok);
  },
  zipkin: p => zipkinAt(p),
  hiz: () => hizBaslat(),
  fici: () => ficiAt(),
  tamir: () => tamirBaslat(),
  ses: () => { ses.ac(!ses.acik); bildirim = 'Ses: ' + (ses.acik ? 'açık' : 'kapalı'); bildirimSure = 2; },
  kaplama: () => {},
  qweIpucu: () => {
    if (!spaceSaldiriAktif) {
      bildirim = '⚔ Saldırı için [SPACE], saldırıyı durdurmak için [C] tuşuna bas!';
      bildirimSure = 1.6;
    }
  },
  ates: (yan, fareP) => bordaAtesi(yan, fareP?.x, fareP?.z, fareP),
  otomatikAtes: fareP => spaceSaldiriDegistir(fareP)
});

function bordaAtesi(yan, hx, hz, fareP) {
  if (fareP && (!isaretDusman || isaretDusman.s.hp <= 0)) hedefKilitle(fareP, true);
  const kilitObj = isaretDusman && isaretDusman.s.hp > 0 ? isaretDusman : null;
  const kilit = kilitObj ? kilitObj.s : null;
  const p = kilit || isaretP || fareP || girdi.durum.fare;
  if (!p && (hx === undefined || hz === undefined)) return false;
  const tx = kilit ? kilit.x : (hx ?? p.x), tz = kilit ? kilit.z : (hz ?? p.z);
  let muh = gecerliOyuncuMuh(oyuncu.muhimmat);
  if (muh !== 'demir' && (profil.veri.cephane[muh] || 0) <= 0) {
    gulleBittiBildir(muh);
    muh = 'demir';
    oyuncu.muhimmat = 'demir';
  }
  if ((profil.veri.cephane[muh] || 0) <= 0) {
    bildirim = 'Güllen bitti! Mağazadan ikmal yap veya güvenli limana dön (Ücretsiz Acil İkmal).';
    bildirimSure = 2.2;
    return false;
  }
  if (kilitObj?.pvp && (benLimanKorumadaMi() || uzakLimanKorumadaMi(kilitObj))) {
    bildirim = '⚓ Liman içi güvenli bölge — PvP açık denizde açılır!';
    bildirimSure = 1.8;
    ganimetBildir('⚓ Liman içi güvenli bölge — PvP için açık denize çık!', '#ffe082');
    return false;
  }
  if (ag.bagli) {
    if (oyuncu.hp <= 0) return false;
    ag.atesYolla({
      yan,
      tx: +tx.toFixed(2),
      tz: +tz.toFixed(2),
      hedefId: kilitObj ? kilitObj.id : '',
      hedefTip: kilitObj ? (kilitObj.pvp ? 'oyuncu' : 'npc') : '',
      muhimmat: muh,
      barutAktif: etkinBarutAktifMi(),
      kilitli: !!kilitObj
    });
    return true;
  }
  etkinBarutAktifMi();
  const sid = salvoNo + 1, r = bordaAtis(oyuncu, yan, tx, tz, Math.random, sid, muh, !!kilit);
  if (r.hata) {
    if (r.hata === 'topYok') { bildirim = `${r.borda} bordada hiç top takılı değil! Gemim → Toplar'dan top sürükleyip tak.`; bildirimSure = 2.2; }
    else if (r.hata === 'menzilDisi') { bildirim = `${r.borda} borda menzil dışında! (Hedef ${r.mesafe}m · Top Menzili ${r.menzil}m)`; bildirimSure = 1.6; }
    else if (r.hata === 'yanlisBorda') { bildirim = 'Hedef ' + (yan < 0 ? 'sol' : 'sağ') + ' bordada değil → ' + (yan < 0 ? 'E (sağ), W veya Space' : 'Q (sol), W veya Space'); bildirimSure = 1.6; }
    else if (r.hata === 'pruvaDisi') { bildirim = 'Ön toplar (W) yalnızca ileri ±75° pruva konisine ateş eder!'; bildirimSure = 1.6; }
    else if (r.hata === 'dolmadi') { bildirim = (yan < 0 ? 'Sol' : yan > 0 ? 'Sağ' : 'Ön') + ' toplar doluyor: ' + r.kalan.toFixed(1) + ' sn'; bildirimSure = 1; }
    return false;
  }
  egitim?.olay('saldiri');
  const tuketim = typeof r.gulleTuketim === 'number' ? r.gulleTuketim : (r.gulleler?.length || 1);
  const barutTuk = typeof r.barutTuketim === 'number' ? r.barutTuketim : (r.barutlu ? tuketim : 0);
  if (tuketim > 0 || barutTuk > 0) {
    if (tuketim > 0) profil.veri.cephane[muh] = Math.max(0, (profil.veri.cephane[muh] || 0) - tuketim);
    if (barutTuk > 0) barutTuketVeKontrolEt(barutTuk);
    profil.kaydet(); ekonomiUiGuncelle();
  }
  yetVur(yan < 0 ? 'q' : yan > 0 ? 'e' : 'w');
  // 1-C Gemi geri tepme (recoil): Q/E aksi yöne tok yan yatış, W burun geri tepmesi!
  if (yan < 0) oyuncu.recoilRollV = (oyuncu.recoilRollV || 0) + 1.94;
  else if (yan > 0) oyuncu.recoilRollV = (oyuncu.recoilRollV || 0) - 1.94;
  else oyuncu.recoilPitchV = (oyuncu.recoilPitchV || 0) + 1.40;
  sarsit(yan === 0 ? .29 : .135, yan === 0 ? .15 : .09);
  salvoNo = sid;
  yerelOzelSalvo(sid, r);
  if (salvolar.size > 160) salvolar.delete(salvolar.keys().next().value);
  salvolar.set(sid, { n: r.gulleler.length, inen: 0, vurus: new Map(), toplam: new Map(), kritikSes: 0, hasar: r.gulleler[0]?.hasar || AYAR.hasar });
  if (kilit && isaretDusman) {
    const hedefTip = isaretDusman.pvp ? 'oyuncu' : 'npc';
    for (const B of r.gulleler) {
      B.hedefTip = hedefTip;
      B.hedefId = isaretDusman.id;
    }
  }
  gulleEkle(r.gulleler, ana.grup.position.y + 2.2, { s: oyuncu, mesh: ana.grup });
  return true;
}

let salvoNo = 0; const salvolar = new Map();
// Tüm oyuncular ve NPC'ler için kalıcı Toplu Salvo Hasar Gösterimi (tek tek gülle spami kaldırıldı!)
const hasarMod = 'toplam';
const topluHasarKuyruk = new Map();
// Tek sayı, sıfır bekleme: ilk gülle değdiği an yazı çıkar, aynı salvonun kalan gülleleri AYNI yazının toplamını yükseltir.
const HASAR_BIRLESME_MS = 700; // yazı solmaya başlamadan önceki süre; sonrası yeni yazıdır
function salvoYazi(k, metin, x, y, z, opt) {
  if (k.el?.isConnected && k.elTip === opt.tip && k.elBarut === opt.barutlu) {
    k.el.hasarSayi.textContent = metin;
    return;
  }
  const eski = k.el?.isConnected ? k.el : null; // sonradan kritik/barutlu olan salvo aynı yerde yeni biçime geçer
  k.el = hasarEkrana(metin, x, y, z, { ...opt, yerine: eski });
  k.elTip = opt.tip; k.elBarut = opt.barutlu;
}
function topluHasarEkle(key, x, y, z, dmg, opt = {}) {
  if (!(dmg > 0)) return;
  let k = topluHasarKuyruk.get(key);
  if (!k) {
    k = { dmg: 0, kritik: false, barutlu: false, el: null, elTip: '', elBarut: false };
    topluHasarKuyruk.set(key, k);
    setTimeout(() => { if (topluHasarKuyruk.get(key) === k) topluHasarKuyruk.delete(key); }, HASAR_BIRLESME_MS);
  }
  k.dmg += dmg;
  if (opt.kritik) k.kritik = true;
  if (opt.barutlu) k.barutlu = true;
  const onEk = opt.onEk || (opt.tip === 'alinan' && k.kritik ? 'KRİTİK ' : '');
  const tip = opt.tip || (k.kritik ? 'kritik' : 'normal');
  salvoYazi(k, `${onEk}-${k.dmg}`, x, k.kritik ? y + 3 : y, z, { tip, renk: opt.renk || null, barutlu: k.barutlu });
  if (opt.hemen) topluHasarKuyruk.delete(key);
}

// Top kademesi salvosu bazlı Can Çalma gösterimi: gülle başına parça parça değil, her top kademesinin (İnci/Altın/Demir) karşı gemiye vurduğu toplam hasar üzerinden ayrı hesaplanır ve tek sayı basılır.
const topluSifaKuyruk = new Map();
function topluSifaTemizle() {
  for (const k of topluSifaKuyruk.values()) clearTimeout(k.tm);
  topluSifaKuyruk.clear();
}
function topluSifaBas(key) {
  const k = topluSifaKuyruk.get(key);
  if (!k) return;
  clearTimeout(k.tm);
  topluSifaKuyruk.delete(key);
  if (oyuncu.hp <= 0 || k.sifa < 0.35) return;
  hasarEkrana(`+${Math.max(1, Math.round(k.sifa))}`, oyuncu.x, ana.grup.position.y + 16, oyuncu.z, { tip: 'sifa' });
}
function topluSifaEkle(key, sifa, hemen = false) {
  if (!(sifa > 0)) return;
  let k = topluSifaKuyruk.get(key);
  if (!k) {
    k = { sifa: 0, tm: 0 };
    topluSifaKuyruk.set(key, k);
  }
  k.sifa += sifa;
  if (hemen) { topluSifaBas(key); return; }
  clearTimeout(k.tm);
  k.tm = setTimeout(() => topluSifaBas(key), 250);
}
function yerelCanCalmaUygula(B, S0, vurulanHasar, hedefBatti = false) {
  const oyMax = oyuncu.maxHp || 100;
  if (!(B.canCalma > 0) || oyuncu.hp <= 0 || oyuncu.hp >= oyMax || !(vurulanHasar > 0)) return;
  const oncekiHp = oyuncu.hp;
  oyuncu.hp = Math.min(oyMax, oncekiHp + vurulanHasar * (Math.min(20, B.canCalma) / 100));
  const ekSifa = oyuncu.hp - oncekiHp;
  oyuncuG.can.ciz(oyuncu.hp / oyMax);
  if (ekSifa > 0) {
    if (hasarMod === 'toplam' && S0) {
      S0.sifa = (S0.sifa || 0) + ekSifa;
      if (hedefBatti) salvoSifaBas(S0);
    } else {
      topluSifaEkle(`yerel|sifa|${B.sid || 0}|${B.kademeSv || 0}`, ekSifa, hedefBatti);
    }
  }
}

// ---- ⚙ Ayarlar Paneli (Ses Seviyeleri, Sessiz, Kamera, FPS) ----
const ayarlarPanel = document.getElementById('ayarlar-panel');
const btnAyarlar = document.getElementById('btn-ayarlar');
const ayKapat = document.getElementById('ay-kapat');
const ayAna = document.getElementById('ay-ana'), ayAnaVal = document.getElementById('ay-ana-val');
const ayEfekt = document.getElementById('ay-efekt'), ayEfektVal = document.getElementById('ay-efekt-val');
const ayOrtam = document.getElementById('ay-ortam'), ayOrtamVal = document.getElementById('ay-ortam-val');
const aySesAcik = document.getElementById('ay-ses-acik'), aySesKapali = document.getElementById('ay-ses-kapali');
const ayKamUzak = document.getElementById('ay-kam-uzak'), ayKamYakin = document.getElementById('ay-kam-yakin');
const ayFpsSerin = document.getElementById('ay-fps-serin'), ayFpsTam = document.getElementById('ay-fps-tam');
// Varsayılan Tam Hız (120+ FPS); istenirse Ayarlardan Serin (60 FPS) moduna alınabilir!
let fpsMod = localStorage.getItem('yelkenli_fps_mod') === 'serin' ? 'serin' : 'tam';

function ayarlarUiGuncelle() {
  const s = ses.ayarlar || { acik: ses.acik, ana: 0.92, efekt: 1, ortam: 1 };
  const aY = Math.round(s.ana * 100), eY = Math.round(s.efekt * 100), oY = Math.round(s.ortam * 100);
  if (ayAna) ayAna.value = String(aY); if (ayAnaVal) ayAnaVal.textContent = `%${aY}`;
  if (ayEfekt) ayEfekt.value = String(eY); if (ayEfektVal) ayEfektVal.textContent = `%${eY}`;
  if (ayOrtam) ayOrtam.value = String(oY); if (ayOrtamVal) ayOrtamVal.textContent = `%${oY}`;
  aySesAcik?.classList.toggle('aktif', !!s.acik);
  aySesKapali?.classList.toggle('aktif', !s.acik);
  ayKamUzak?.classList.toggle('aktif', yakinlik > 290);
  ayKamYakin?.classList.toggle('aktif', yakinlik <= 290);
  ayFpsSerin?.classList.toggle('aktif', fpsMod === 'serin');
  ayFpsTam?.classList.toggle('aktif', fpsMod === 'tam');
  const coz = cozunurlukAl();
  for (const k of Object.keys(COZUNURLUKLER)) document.getElementById('ay-coz-' + k)?.classList.toggle('aktif', coz === k);
}
function ayarlarAcKapa(zorla) {
  if (!ayarlarPanel) return;
  const ac = typeof zorla === 'boolean' ? zorla : !ayarlarPanel.classList.contains('acik');
  ayarlarPanel.classList.toggle('acik', ac);
  if (ac) ayarlarUiGuncelle();
}
btnAyarlar?.addEventListener('click', () => ayarlarAcKapa());
ayKapat?.addEventListener('click', () => ayarlarAcKapa(false));
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (kaptanKart.acikMi()) { kaptanKart.kapat(); return; }
    if (limanPanel?.acik && !gorevVerici?.acik && !gorevSirasi.acik) limanPanel.geri(); // önce üstteki görev penceresi kapanır
    if (ayarlarPanel?.classList.contains('acik')) ayarlarAcKapa(false);
  }
});
ayAna?.addEventListener('input', () => { ses.seviyeAyarla({ ana: Number(ayAna.value) / 100 }); ayarlarUiGuncelle(); });
ayEfekt?.addEventListener('input', () => { ses.seviyeAyarla({ efekt: Number(ayEfekt.value) / 100 }); ayarlarUiGuncelle(); });
ayOrtam?.addEventListener('input', () => { ses.seviyeAyarla({ ortam: Number(ayOrtam.value) / 100 }); ayarlarUiGuncelle(); });
aySesAcik?.addEventListener('click', () => { ses.ac(true); ayarlarUiGuncelle(); });
aySesKapali?.addEventListener('click', () => { ses.ac(false); ayarlarUiGuncelle(); });
ayKamUzak?.addEventListener('click', () => { yakinlik = UZAK; ayarlarUiGuncelle(); });
ayKamYakin?.addEventListener('click', () => { yakinlik = YAKIN; ayarlarUiGuncelle(); });
ayFpsSerin?.addEventListener('click', () => { fpsMod = 'serin'; localStorage.setItem('yelkenli_fps_mod', 'serin'); ayarlarUiGuncelle(); ganimetBildir('🔋 Serin Mod (60 FPS) aktif — düşük GPU ısısı!', '#72ffb8'); });
ayFpsTam?.addEventListener('click', () => { fpsMod = 'tam'; localStorage.setItem('yelkenli_fps_mod', 'tam'); ayarlarUiGuncelle(); ganimetBildir('⚡ Tam Hız Modu (120+ FPS) aktif!', '#ffe278'); });
for (const k of Object.keys(COZUNURLUKLER)) document.getElementById('ay-coz-' + k)?.addEventListener('click', () => {
  cozunurlukAyarla(k); ayarlarUiGuncelle(); ganimetBildir('🖥️ Çözünürlük: ' + COZUNURLUKLER[k].ad, '#bfe6ff');
});
ayarlarUiGuncelle();
const hmVec = new THREE.Vector3();
const hasarKatman = document.getElementById('hasar-katman');
let hasarSira = 0, sonHasarZaman = 0;

const BARUT_HASAR_IMG = `<img class="h-barut-ikon" src="${barutSeffafImg}" alt="">`;
// V4.4: Yüzen hasar yazısı & hitmarker DOM/SVG şablon önbelleği + geri dönüşüm havuzu (50 gemili savaşta 0 SVG parse!)
const _tplYap = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t; };
const _KAFA_SVG_TPL = _tplYap(`<svg class="h-kritik-kafa" viewBox="0 0 36 36" fill="none">
  <path d="M18 4 C10.5 4 6 9.2 6 15.8 C6 20 8 23 11 24.8 L11.6 30.2 C11.8 31.4 12.8 32 14 32 H22 C23.2 32 24.2 31.4 24.4 30.2 L25 24.8 C28 23 30 20 30 15.8 C30 9.2 25.5 4 18 4 Z" fill="#f2dfc0" stroke="#2a0c04" stroke-width="2"/>
  <ellipse cx="13.2" cy="16.2" rx="3.1" ry="3.6" fill="#210600"/>
  <ellipse cx="22.8" cy="16.2" rx="3.1" ry="3.6" fill="#210600"/>
  <path d="M18 20 L16.2 23.6 H19.8 Z" fill="#210600"/>
  <path d="M14.2 27.5 V31.5 M18 27.5 V31.5 M21.8 27.5 V31.5" stroke="#210600" stroke-width="2" stroke-linecap="round"/>
</svg>`);
const _BARUT_IMG_TPL = _tplYap(BARUT_HASAR_IMG);
const _CROSS_TPL = {
  kill: _tplYap(`<svg width="46" height="46" viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="10.5" stroke="#180300" stroke-width="3.4" stroke-dasharray="10 6.5"/>
    <circle cx="24" cy="24" r="10.5" stroke="#d93220" stroke-width="1.6" stroke-dasharray="10 6.5"/>
    <g stroke="#180300" stroke-width="5.2" stroke-linecap="square"><line x1="6" y1="6" x2="17" y2="17"/><line x1="42" y1="6" x2="31" y2="17"/><line x1="6" y1="42" x2="17" y2="31"/><line x1="42" y1="42" x2="31" y2="31"/></g>
    <g stroke="#e82a1c" stroke-width="2.7" stroke-linecap="square"><line x1="6" y1="6" x2="17" y2="17"/><line x1="42" y1="6" x2="31" y2="17"/><line x1="6" y1="42" x2="17" y2="31"/><line x1="42" y1="42" x2="31" y2="31"/></g>
    <g stroke="#f7d586" stroke-width="1.15" stroke-linecap="square"><line x1="10" y1="10" x2="16" y2="16"/><line x1="38" y1="10" x2="32" y2="16"/><line x1="10" y1="38" x2="16" y2="32"/><line x1="38" y1="38" x2="32" y2="32"/></g>
    <polygon points="24,18.5 29.5,24 24,29.5 18.5,24" fill="#180300"/>
    <polygon points="24,20.2 27.8,24 24,27.8 20.2,24" fill="#ff4a2e" stroke="#ffe296" stroke-width=".9"/>
  </svg>`),
  kritik: _tplYap(`<svg width="36" height="36" viewBox="0 0 40 40" fill="none">
    <g stroke="#1e0400" stroke-width="5.2" stroke-linecap="square"><line x1="6" y1="6" x2="15" y2="15"/><line x1="34" y1="6" x2="25" y2="15"/><line x1="6" y1="34" x2="15" y2="25"/><line x1="34" y1="34" x2="25" y2="25"/></g>
    <g stroke="#ff3820" stroke-width="2.8" stroke-linecap="square"><line x1="6" y1="6" x2="15" y2="15"/><line x1="34" y1="6" x2="25" y2="15"/><line x1="6" y1="34" x2="15" y2="25"/><line x1="34" y1="34" x2="25" y2="25"/></g>
    <g stroke="#ffdd78" stroke-width="1.2" stroke-linecap="square"><line x1="8" y1="8" x2="14" y2="14"/><line x1="32" y1="8" x2="26" y2="14"/><line x1="8" y1="32" x2="14" y2="26"/><line x1="32" y1="32" x2="26" y2="26"/></g>
  </svg>`),
  kalkan: _tplYap(`<svg width="26" height="26" viewBox="0 0 36 36" fill="none">
    <g stroke="#140c06" stroke-width="4.8" stroke-linecap="square"><line x1="6" y1="6" x2="13.5" y2="13.5"/><line x1="30" y1="6" x2="22.5" y2="13.5"/><line x1="6" y1="30" x2="13.5" y2="22.5"/><line x1="30" y1="30" x2="22.5" y2="22.5"/></g>
    <g stroke="#7fe8ff" stroke-width="2.3" stroke-linecap="square"><line x1="6" y1="6" x2="13.5" y2="13.5"/><line x1="30" y1="6" x2="22.5" y2="13.5"/><line x1="6" y1="30" x2="13.5" y2="22.5"/><line x1="30" y1="30" x2="22.5" y2="22.5"/></g>
  </svg>`),
  normal: _tplYap(`<svg width="28" height="28" viewBox="0 0 36 36" fill="none">
    <g stroke="#140c06" stroke-width="4.8" stroke-linecap="square"><line x1="6" y1="6" x2="13.5" y2="13.5"/><line x1="30" y1="6" x2="22.5" y2="13.5"/><line x1="6" y1="30" x2="13.5" y2="22.5"/><line x1="30" y1="30" x2="22.5" y2="22.5"/></g>
    <g stroke="#fff7e6" stroke-width="2.3" stroke-linecap="square"><line x1="6" y1="6" x2="13.5" y2="13.5"/><line x1="30" y1="6" x2="22.5" y2="13.5"/><line x1="6" y1="30" x2="13.5" y2="22.5"/><line x1="30" y1="30" x2="22.5" y2="22.5"/></g>
  </svg>`)
};
const _hasarDomHavuz = [];
const _crossDomHavuz = [];
function _hasarDomBirak(el) {
  if (!el) return;
  if (el._silTimer) { clearTimeout(el._silTimer); el._silTimer = 0; }
  el.remove();
  el.style.color = '';
  el.hasarSayi = null;
  if (_hasarDomHavuz.length < 48) _hasarDomHavuz.push(el);
}

// Sinematik 18. yy Denizci Hasar & Kritik Gösterimi (dikey, ağırbaşlı, temiz okunaklı — yan yatma/savrulma yok!)
function hasarEkrana(metin, x, y, z, { tip = 'normal', renk = null, barutlu = false, yerine = null } = {}) {
  if (!hasarKatman) return null;
  hmVec.set(x, y, z).project(C);
  if (hmVec.z > 1) return null;
  const sx = (hmVec.x + 1) / 2 * innerWidth;
  const sy = (1 - hmVec.y) / 2 * innerHeight;
  if (sx < -60 || sx > innerWidth + 60 || sy < -60 || sy > innerHeight + 60) return null;

  const simdi = performance.now();
  if (simdi - sonHasarZaman > 420) hasarSira = 0;
  sonHasarZaman = simdi;
  const sira = yerine ? 0 : hasarSira++;
  // Aynı salvodan gelen gülleler hafif doğal kademeyle ayrılır (üst üste binmez ama saçma da dağılmaz!)
  const dx = tip === 'kritik' || tip === 'odul' || tip === 'sicrama' ? 0 : ((sira % 2 === 0 ? 1 : -1) * Math.min(2, Math.ceil(sira / 2)) * 22);
  const dy = tip === 'kritik' ? -14 : tip === 'sicrama' ? 0 : -(sira % 4) * 18;

  const el = _hasarDomHavuz.length ? _hasarDomHavuz.pop() : document.createElement('div');
  el.className = 'h-yazi' + (tip !== 'normal' ? ' ' + tip : '') + (barutlu ? ' barutlu' : '');
  el.style.left = yerine ? yerine.style.left : (sx + dx) + 'px';
  el.style.top = yerine ? yerine.style.top : (sy + dy) + 'px';
  el.style.color = '';
  if (yerine) _hasarDomBirak(yerine);

  if (tip === 'kritik') {
    el.textContent = '';
    const halka = document.createElement('span'); halka.className = 'h-kritik-halka';
    el.appendChild(halka);
    if (barutlu) el.appendChild(_BARUT_IMG_TPL.content.cloneNode(true));
    el.appendChild(_KAFA_SVG_TPL.content.cloneNode(true));
    const sayi = document.createElement('span'); sayi.className = 'h-kritik-sayi'; sayi.textContent = metin;
    el.appendChild(sayi);
    el.hasarSayi = sayi;
    hasarKatman.appendChild(el);
    el._silTimer = setTimeout(() => _hasarDomBirak(el), 2000);
  } else if (barutlu) {
    el.textContent = '';
    el.appendChild(_BARUT_IMG_TPL.content.cloneNode(true));
    const sp = document.createElement('span');
    sp.textContent = metin;
    el.appendChild(sp);
    el.hasarSayi = sp;
    if (renk && renk !== '#f7ebd0') el.style.color = renk;
    hasarKatman.appendChild(el);
    el._silTimer = setTimeout(() => _hasarDomBirak(el), 1440);
  } else {
    el.textContent = metin;
    el.hasarSayi = el;
    if (renk) el.style.color = renk;
    hasarKatman.appendChild(el);
    el._silTimer = setTimeout(() => _hasarDomBirak(el), 1440);
  }
  return el;
}

// Batırılan geminin 3D konumunda 3.45 sn yükselen Seçenek 3 (Barut Dumanı Halesi & Deri Altın Kesesi) ganimet görünümü!
function odulEkrana(x, y, z, { altin = 0, inci = 0, xp = 0, gulle = 0, karGulle = 0, sikke = 0, ruhKristal = 0, etiket = '' } = {}) {
  if (!hasarKatman) return;
  if (altin <= 0 && inci <= 0 && xp <= 0 && gulle <= 0 && karGulle <= 0 && sikke <= 0 && ruhKristal <= 0) return;
  // Ganimet yazısı Satın Alma / Market düğmesinin altına sabit: batan geminin patlamasını ve kritik yazılarını örtmez.
  // Yükselme animasyonu aynı kalır; bittiği yer düğmenin hemen altı olacak şekilde başlangıç noktası hesaplanır (aşağıda).
  const marketR = document.getElementById('market-ust-btn')?.getBoundingClientRect();
  let sx, sy;
  if (marketR && marketR.width > 0) {
    sx = marketR.left + marketR.width / 2;
    sy = marketR.bottom;
  } else {
    hmVec.set(x, y, z).project(C);
    const ekranda = hmVec.z < 1 && Math.abs(hmVec.x) < 0.92 && Math.abs(hmVec.y) < 0.88;
    if (!ekranda) {
      hmVec.set(oyuncu.x, ana.grup.position.y + 18, oyuncu.z).project(C);
      if (hmVec.z > 1) return;
    }
    sx = Math.max(105, Math.min(innerWidth - 105, (hmVec.x + 1) / 2 * innerWidth));
    sy = Math.max(82, Math.min(innerHeight - 92, (1 - hmVec.y) / 2 * innerHeight));
  }

  const anaParca = [];
  if (altin > 0) anaParca.push(`<span class="h-odul-altin">${altinIkonHTML(18)}<span>+${sayiFmt(altin)} Altın</span></span>`);
  if (inci > 0) anaParca.push(`<span class="h-odul-inci">${inciIkonHTML(18)}<span>+${sayiFmt(inci)} İnci</span></span>`);
  if (sikke > 0) anaParca.push(`<span class="h-odul-sikke">🗡️ +${sayiFmt(sikke)} Sikke</span>`);
  if (ruhKristal > 0) anaParca.push(`<span class="para-deger ruh" style="color:#dfb6ff;text-shadow:0 0 10px rgba(155,75,255,.75)">${ruhKristalIkonHTML(18)}<span>+${sayiFmt(ruhKristal)} Ruh Kristali</span></span>`);

  const yanParca = [];
  if (karGulle > 0) yanParca.push(`❄️ +${sayiFmt(karGulle)} Kar Güllesi`);
  if (gulle > 0) yanParca.push(`+${sayiFmt(gulle)} Gülle`);
  if (xp > 0) yanParca.push(`+${sayiFmt(xp)} XP`);
  if (etiket) yanParca.push(etiket);

  const el = document.createElement('div');
  el.className = 'h-yazi odul';
  el.style.left = sx + 'px';
  el.style.top = sy + 'px';
  el.innerHTML = `<div class="h-odul-s3">
    ${ODUL_KESE_SVG}
    <div class="h-odul-metin">
      ${anaParca.length ? `<div class="h-odul-ana">${anaParca.join('')}</div>` : ''}
      ${yanParca.length ? `<div class="h-odul-yan">${yanParca.join(' · ')}</div>` : ''}
    </div>
  </div>`;
  hasarKatman.appendChild(el);
  if (!(marketR && marketR.width > 0)) { setTimeout(() => el.remove(), 3480); return; }
  // En fazla 3 yazı alt alta: boş en üst sıraya girer; üçü de doluysa en eskisi kalkar
  let sira = odulSlot.findIndex(x => !x);
  if (sira < 0) {
    sira = 0;
    for (let i = 1; i < odulSlot.length; i++) if (odulSlot[i].no < odulSlot[sira].no) sira = i;
    odulSlot[sira].el.remove();
  }
  const h = el.offsetHeight;
  const ustY = sy + 6 + sira * (h + 4);
  // Animasyon yazıyı kendi boyunun %156'sı kadar yukarı taşır: sonunda kendi sırasında dursun
  el.style.top = (ustY + h * 1.56) + 'px';
  // altY: yazı yükselirken de bildirim ona değmesin diye yükselme payı (boyunun ~%90'ı) eklenir
  const kayit = { el, no: ++odulSiraNo, altY: ustY + h * 1.9 };
  odulSlot[sira] = kayit;
  ganimetToastKonumla();
  setTimeout(() => {
    el.remove();
    if (odulSlot[sira] === kayit) { odulSlot[sira] = null; ganimetToastKonumla(); }
  }, 3480);
}
// Call of Duty Keskin Hitmarker Cross: Önbellekli SVG klon + DOM havuzu (0 runtime SVG parse!)
function vurusCross(x, y, z, tip = 'normal') {
  hmVec.set(x, y, z).project(C);
  const ekranda = Math.abs(hmVec.x) < .96 && Math.abs(hmVec.y) < .96 && hmVec.z < 1;
  const sx = ekranda ? (hmVec.x + 1) / 2 * innerWidth : innerWidth / 2;
  const sy = ekranda ? (1 - hmVec.y) / 2 * innerHeight : innerHeight / 2;
  const el = _crossDomHavuz.length ? _crossDomHavuz.pop() : document.createElement('div');
  el.className = 'vurus-cross' + (tip !== 'normal' ? ' ' + tip : '');
  el.style.left = sx + 'px'; el.style.top = sy + 'px';
  const tpl = _CROSS_TPL[tip] || _CROSS_TPL.normal;
  if (el._crossTip !== tip) {
    el.textContent = '';
    el.appendChild(tpl.content.cloneNode(true));
    el._crossTip = tip;
  }
  document.body.appendChild(el);
  setTimeout(() => {
    el.remove();
    if (_crossDomHavuz.length < 24) _crossDomHavuz.push(el);
  }, tip === 'kill' ? 640 : tip === 'kritik' ? 440 : 300);
}

function yerelNpcSaldiriUyar(hedefD) {
  if (!hedefD || !hedefD.s) return;
  const s = hedefD.s;
  hedefD.oyuncuVurduT = T;
  if (hedefD.kule) {
    for (const k of dusmanlar) if (k.kule && kuleAlarmaGirer(k.s, oyuncu.x, oyuncu.z)) k.s.saldiriSure = KULE_ALARM_SN;
    return;
  }
  // Ateş edilen NPC ateşkesi kırıp derhal oyuncuya döner ve karşılık verir!
  s.saldiriSure = Math.max(s.saldiriSure || 0, 22);
  s.rakipKilit = true;
  s.ateskesHedef = false;
  s.wt = 0;
  if ((s.cd || 0) > 0.35) s.cd = 0.35;
  if (s.savunmaModu && !s.dayanisma) return; // Santorini: savunma modundaki NPC yakındakileri çekmez, yalnız vurulan gemi savaşır
  // Aynı aileden en yakın iki boş gemi yardıma gelir (shared/sim.js yardimaGelenler). Santorini'de eski kural: 290 m içindekiler
  const gelenler = s.dayanisma ? yardimaGelenler(s, dusmanlar) : null;
  const aileId = hedefD.aileId;
  if (!aileId) return;
  const YARDIM_MENZIL = 290;
  for (const d2 of gelenler || dusmanlar) {
    if (d2 === hedefD || !d2.s || d2.s.hp <= 0 || d2.aileId !== aileId) continue;
    const mesDosta = Math.hypot(d2.s.x - s.x, d2.s.z - s.z);
    const mesOy = Math.hypot(d2.s.x - oyuncu.x, d2.s.z - oyuncu.z);
    if (gelenler || mesDosta <= YARDIM_MENZIL || mesOy <= YARDIM_MENZIL) {
      const yeniKiskirt = (d2.s.saldiriSure || 0) <= 0;
      d2.s.saldiriSure = Math.max(d2.s.saldiriSure || 0, 20);
      d2.s.rakipKilit = true;
      d2.s.ateskesHedef = false;
      if (yeniKiskirt) {
        d2.s.wt = 0;
        if ((d2.s.cd || 0) > 0.45) d2.s.cd = 0.45;
      }
    }
  }
}

function kritikFlasTetikle(uzun = false) {
  const krF = document.getElementById('kritik-flas');
  if (!krF) return;
  krF.classList.remove('vur', 'uzun');
  void krF.offsetWidth;
  krF.classList.add(uzun ? 'uzun' : 'vur');
}

// Kuleye inen gülle resmin ortasında patlar, suyun yüzünde değil
const kuleYuk = p => p.y > 6 ? p.y : undefined;
function npcDirektKritikOynat(d, p, S0) {
  if (d.kule) {
    fx.patlama(p, T, 2.1, 0, 0, kuleYuk(p));
    fx.parla(d.mesh, .2);
    if (S0 && S0.kritikSes++ < 2) ses.barutTak(1.1, 1.1, sesGTopBarut(d.s.x, d.s.z));
    kritikFlasTetikle(false);
    return;
  }
  const g = sesGTopBarut(d.s.x, d.s.z);
  const gC = g; // barut cızırtısı da azami menzile kadar tam duyulur
  const ilkZincir = !S0 || !S0.kritikZincir;
  if (S0) S0.kritikZincir = true;
  if (ilkZincir) {
    fx.kritik(p, T, d.mesh, {
      onTak(idx, b, perde) {
        ses.barutTak(b * .92, perde, g);
        sarsit(.36 + idx * .14, .14);
      },
      onCizirti(sure, sid) {
        ses.barutCizirti(sure, Math.min(1, gC * .96), sid * 1.18);
      }
    });
    ses.barutTak(1.25, 1.05, g);
    sarsit(.82, .26);
    kritikFlasTetikle(false);
  } else {
    fx.patlama(p, T, 1.45);
    fx.parla(d.mesh, .10);
    if (S0.kritikSes++ < 2) ses.barutTak(.9, 1.18, g);
  }
}

function npcKritikBatmaOynat(d, patOlcek, benimVurus, vurucu = null) {
  const g = sesGTopBarut(d.s.x, d.s.z);
  // Barut cızırtısı da azami menzile kadar tam duyulur
  const gC = g;
  const bossMu = d.s.tip === 'boss';
  const buyukMu = d.s.tip === 'buyuk';
  const v41Acik = !!grafikAyarAl().kritikV41;
  fx.kritikBatma(d.mesh, T, patOlcek, {
    dogalSu: v41Acik,
    onTak(idx, b, perde) {
      ses.barutTak(b * .88, perde, g);
      if (v41Acik) v41.tak(d.mesh, idx);
      if (benimVurus) {
        sarsit((.34 + idx * .14) * (bossMu ? 1.25 : 1), .15);
        if (idx === 0 || idx === 3) kritikFlasTetikle(false);
      }
    },
    onCizirti(sure, sid) {
      ses.barutCizirti(sure, Math.min(1, gC * .98), sid * 1.22);
    },
    onFinal() {
      ses.ambarPatlama(g, bossMu || buyukMu);
      ses.batma(g * .68);
      if (v41Acik && d.s.hp <= 0) d.parcalandi = !!v41.final(d.mesh, patOlcek, { g, gC, benimVurus, vurucu, su: patlamaSu && KRITIK_SU, parcaHazir: (pg, pv) => hasarG.parcaBagla(d.mesh, pg, pv) });
      if (benimVurus) {
        kritikFlasTetikle(true);
        sarsit(bossMu ? 1.72 : buyukMu ? 1.4 : 1.2, bossMu ? .62 : .46);
      }
    },
    onArtci(b, perde) {
      ses.barutTak(b * .72, perde, g * .82);
      if (v41Acik) v41.artci(d.mesh);
      if (benimVurus) sarsit(.35, .14);
    }
  });
}

// Haritanın görevleri bitti: bir komşu harita açma hakkı kazanıldı
function haritaHakkiDuyur(hid) {
  if (!profil.haritaHaklari().some(h => h.kaynak === hid)) return;
  dunyaAtlas?.yenile?.();
  // Atlas düğmesi kısa süre parlar: hak oradan kullanılır
  document.getElementById('btn-atlas')?.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.9) drop-shadow(0 0 8px #ffd874)' }, { filter: 'brightness(1)' }], { duration: 900, iterations: 6, easing: 'ease-in-out' });
  ses.saatKulesiCani(4);
  ganimetBildir(`🗺️ ${haritaBul(hid).ad}: bir komşu harita açma hakkı kazandın! [M] haritasını aç, rotanı seç.`, '#ffe07a', 6500);
}
// Oyuncu hakkıyla bir haritayı açtı ([M] haritasındaki düğme)
function haritaAcildi(hid) {
  kenarBulut.yenile();
  if (hid === 'map2') kuzeyGemileriIsit();
  ses.seviye();
  ganimetBildir(`🗺️ ${haritaBul(hid).ad} açıldı!`, '#8ef5ff');
}

// ---- Çevrimdışı Kuzey olayları: tipi döngüsü ve gece yarısı Donmuş Filo (çevrimiçiyken sunucu yürütür) ----
const DONMUS_SOLO_ORAN = 0.3; // MORS sunucuda kalabalık içindir; tek kaptana canı ve ganimeti bu oranda iner
const yerelKuzey = { tipiKalan: 0, tipiSayac: 160, geceKalan: 0, bitenGun: '' };
function yerelKuzeySifirla() { yerelKuzey.tipiKalan = yerelKuzey.geceKalan = 0; yerelKuzey.tipiSayac = 160; }
function yerelTipiBaslat(sn) {
  yerelKuzey.tipiKalan = sn;
  yerelKuzey.tipiSayac = 360;
  agOlaylar.kuzeyOlayGeldi({ tip: 'tipi_basla', mesaj: '🌨️ TİPİ BASTIRDI! Görüş halkası daraldı, pusula sis altında — dikkatli seyret kaptan!' });
}
const donmusFiloMu = d => d.id === DONMUS_FILO_REF.boss.id || String(d.id).startsWith('donmus_eslikci_');
function yerelDonmusFiloSil() { for (const d of dusmanlar.filter(donmusFiloMu)) sunucuNpcSil(d.id); }
function yerelGeceYarisiBaslat() {
  yerelKuzey.geceKalan = 20 * 60;
  yerelTipiBaslat(150);
  agOlaylar.kuzeyOlayGeldi({ tip: 'geceyarisi', mesaj: '🔔 SAAT KULESİ GECE YARISINI VURDU! Kuzey Işıkları parladı — Donmuş Filo buzu kırıp çıkıyor!' });
  yerelDonmusFiloSil();
  const { boss: b, eslikci: e } = DONMUS_FILO_REF;
  const { x: fx0, z: fz0 } = haritaBul('map2').donmusFilo;
  const ortak = { aileId: 'kuzey_filo', kademe: 2, serbestGez: true, bolgeX: fx0, bolgeZ: fz0, dogusX: fx0, dogusZ: fz0 };
  const ekle = t => {
    const d = npcNesneKur(t, dusmanlar.length * 1.13);
    d.s.otomatikDiril = false;
    dusmanYerlestir(d.s, oyuncu, false);
    d.can.ciz(1);
    d.mesh.visible = true;
    dusmanlar.push(d);
    dusmanById.set(d.id, d);
    dokulariHazirla(d.mesh);
    return d;
  };
  bossDusman = ekle({
    ...b, ...ortak, agresifGorus: 240, bolgeR: 340, dogusMinR: 35, dogusMaxR: 160,
    maxHp: Math.round(b.maxHp * DONMUS_SOLO_ORAN), altin: Math.round(b.altin * DONMUS_SOLO_ORAN), xp: Math.round(b.xp * DONMUS_SOLO_ORAN)
  });
  ekle({ ...e, ...ortak, id: 'donmus_eslikci_yerel', inciKademe: 'korvet', agresifGorus: 200, bolgeR: 300, dogusMinR: 55, dogusMaxR: 175 });
  bossSayacUiGuncelle();
}
function yerelKuzeyAdim(dt) {
  if (aktifHaritaId !== 'map2') return;
  if (yerelKuzey.tipiKalan > 0) {
    yerelKuzey.tipiKalan -= dt;
    if (yerelKuzey.tipiKalan <= 0) {
      agOlaylar.kuzeyOlayGeldi({ tip: 'tipi_bit', mesaj: '❄️ Tipi dindi; fiyort suları yeniden berraklaşıyor.' });
      if (oyuncu.hp > 0 && !limanda(oyuncu.x, oyuncu.z)) agOlaylar.kuzeyOlayGeldi({ tip: 'tipi_hayatta' });
    }
  } else {
    yerelKuzey.tipiSayac -= dt;
    if (yerelKuzey.tipiSayac <= 0) yerelTipiBaslat(75);
  }
  if (yerelKuzey.geceKalan > 0) {
    yerelKuzey.geceKalan -= dt;
    if (yerelKuzey.geceKalan <= 0) {
      yerelKuzey.bitenGun = tsiSaatBilgi().gunAnahtar;
      yerelDonmusFiloSil();
      bossSayacUiGuncelle();
      agOlaylar.kuzeyOlayGeldi({ tip: 'geceyarisi_bit', mesaj: '🌌 Kuzey Işıkları söndü; Donmuş Filo yeniden buzların derinliğine çekildi.' });
    }
  } else {
    const tsi = tsiSaatBilgi();
    if (tsi.geceYarisiPenceresi && yerelKuzey.bitenGun !== tsi.gunAnahtar) yerelGeceYarisiBaslat();
  }
}

// ---- Çevrimdışı kervan refakatçileri (çevrimiçiyken sunucu yürütür) ----
let yerelRefakatNo = 0, yerelRefakatSeq = 0;
function yerelRefakatEslestir() {
  const p = ag?.bagli || oyuncu.hp <= 0 ? null : ticaretSistemi?.korumaPaketi();
  const no = p?.seferNo || 0;
  let canli = 0;
  for (let i = dusmanlar.length - 1; i >= 0; i--) {
    const d = dusmanlar[i];
    if (!d.refakat) continue;
    if (d.s.hp > 0 ? no !== yerelRefakatNo : d.s.dead > 3.4) sunucuNpcSil(d.id);
    else if (d.s.hp > 0) canli++;
  }
  yerelRefakatNo = no;
  if (!no || canli >= p.korumaAdet) return;
  const t = REFAKAT_TIPLERI[p.koruma];
  for (let sira = 0; sira < p.korumaAdet; sira++) {
    if (dusmanlar.some(d => d.refakat && d.s.hp > 0 && d.sira === sira)) continue;
    const d = refakatNesneKur({ ...t, id: `refakat_${++yerelRefakatSeq}`, kademe: p.koruma === 'inci' ? 2 : 1, s: refakatGemiKur(p.koruma, sira, oyuncu) });
    d.sira = sira;
    dusmanlar.push(d);
    dusmanById.set(d.id, d);
    dokulariHazirla(d.mesh);
  }
}
// Fitili yanan (top doğrultan) en yakın korsan
const yerelTehditAl = () => dusmanlar.find(d => !d.refakat && !d.refakatRakip && d.s.hp > 0 && d.s.fitil > 0 && d.s.fitil <= AYAR.fitilSure && Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z) < 150)?.id || '';
const yerelRefakatHedefAl = id => { const h = dusmanById.get(id); return h && !h.refakat && h.s.hp > 0 ? h.s : null; };
function yerelRefakatAdim(d, dt) {
  const sonuc = refakatAdim(d.s, oyuncu, d.sira, yerelRefakatHedefAl, dt, Math.random, yerelTehditAl);
  if (d.s.soz) { npcBalonGoster(d.id, d.s.soz, REFAKAT_TIPLERI[d.s.refTip].renk); d.s.soz = ''; }
  if (!sonuc) return;
  for (const B of sonuc.atis) { B.hedefTip = 'npc'; B.hedefId = sonuc.hedefId; }
  gulleEkle(sonuc.atis, d.mesh.position.y + 2.2, d);
}
// NPC, oyuncu ona 7 sn ateş etmediyse kendisini vuran refakatçiye döner (sunucudaki kuralın aynısı)
function yerelNpcHedefi(d) {
  const r = d.refakatRakip;
  if (!r) return null;
  if (r.s.hp <= 0 || Math.hypot(r.s.x - d.s.x, r.s.z - d.s.z) > 200) { d.refakatRakip = null; return null; }
  return d.s.savunmaModu || T - (d.oyuncuVurduT ?? -99) < 7 ? null : r;
}
function yerelRefakatGullesi(B, p) {
  for (const d of dusmanlar) {
    if (d.refakat || d.kervanMi || d.s.hp <= 0 || !vurusKutusuTest(d.s, p.x, p.z)) continue; // tüccar gemisi ticaretDunya'nın
    const onceki = d.s.hp;
    const r = isabet(d.s, p.x, p.z, hasarSapma(B.hasar || AYAR.hasar), B.muhimmat, 0, true, B.kaynak.id);
    if (!r) continue;
    d.refakatRakip = B.kaynak;
    d.s.saldiriSure = Math.max(d.s.saldiriSure || 0, 12);
    d.can.ciz(d.s.hp / d.s.maxHp);
    if (r === 2) d.kalkan.vur(); else fx.parla(d.mesh);
    if (d.s.hp <= 0 && onceki > 0) {
      if (d.oyuncuVurduT !== undefined) batti(d); // oyuncunun payı varsa ödül normal verilir
      else sessizBatir(d);
    }
    return r;
  }
  return 0;
}
function yerelRefakatVur(d, B, p) {
  const r = isabet(d.s, p.x, p.z, hasarSapma(B.hasar || AYAR.hasar), B.muhimmat, 0, true, B.kaynak.id);
  if (!r) return 0;
  d.can.ciz(d.s.hp / d.s.maxHp);
  if (r === 2) d.kalkan.vur(); else fx.parla(d.mesh);
  if (d.s.hp <= 0) { sessizBatir(d); ticaretSistemi.refakatBatti(); }
  return r;
}
function sessizBatir(d) {
  Object.assign(d.s, { hp: 0, dead: 0, sh: 0, fitil: 0, yanmaSure: 0, yanmaTik: 0, sonYanma: 0, yavasSure: 0 });
  gulleHavuz.kaynakTemizle(d);
  if (isaretDusman === d) isaretDusman = null;
  if (d.kule) { kuleYikildi(d); return; }
  if (d.ruhEfekt) d.ruhEfekt.ruhBatisBaslat(d.ruhKayit, d.ruhKontur);
  else fx.gemiPatlamasi(d.mesh, T, 1);
  ses.batma(sesG(d.s.x, d.s.z));
}

function batti(d, kritikSon = false) {
  const kritikBitirici = !!kritikSon || !!d.sonVurusKritik || (T - (d.sonKritikT || -9) < 0.65);
  d.sonVurusKritik = false;
  d.s.hp = 0; d.s.sh = 0; d.s.fitil = 0; d.s.yanmaSure = 0; d.s.yanmaTik = 0; d.s.sonYanma = 0; d.s.yavasSure = 0;
  gulleHavuz.kaynakTemizle(d);
  if (d.kule) { // ödül, görev veya itibar yok; yıkık hâliyle bekler
    d.s.dead = 0;
    kuleYikildi(d);
    adaHasarSay(d);
    const f = filoAda.kuleDustu(d.sira);
    if (f.acildi) ganimetBildir(`⚔️ ${filoAdaAdi(aktifHaritaId)}'nın bütün kuleleri yıkıldı! İç limanı dolduran filo adayı alır.`, '#ffd56b');
    vurusCross(d.s.x, d.kule.isabetY, d.s.z, 'kill');
    if (isaretDusman === d) { isaretDusman = null; spaceSaldiriKapat(); }
    return;
  }
  if (d.adaSavunma) { // Filo Savunma Gemisi: ganimet bırakmaz
    d.s.dead = 0;
    fx.gemiPatlamasi(d.mesh, T, 1.1);
    ses.batma(sesG(d.s.x, d.s.z));
    if (isaretDusman === d) { isaretDusman = null; spaceSaldiriKapat(); }
    return;
  }
  // Ticari kervan NPC'si: diğer NPC'lerle birebir aynı batırma efekti; geriye SADECE kutu taşıyorsa kutu bırakır
  if (d.kervanMi) {
    const patOlcek = (d.s.gemiOlcek || 1) >= 1.12 ? 1.22 : 1;
    if (kritikBitirici) npcKritikBatmaOynat(d, patOlcek, true, oyuncu);
    else fx.gemiPatlamasi(d.mesh, T, patOlcek);
    vurusCross(d.s.x, d.mesh.position.y + 6, d.s.z, 'kill');
    if (!kritikBitirici) {
      sarsit(patOlcek > 1 ? 1.05 : .85, .34);
      ses.batma(sesG(d.s.x, d.s.z));
    }
    if (isaretDusman === d) { isaretDusman = null; spaceSaldiriKapat(); }
    d.onKervanBatti?.();
    return;
  }
  profil.veri.batirilan++;
  yerelEmek('npc');
  profil.seyirOlay?.('npc', {
    harita: aktifHaritaId,
    sancakMi: d.s?.tip === 'boss' || !!d.sancak || /Hükümdar|Jaguar Reis/i.test(String(d.ad || '')),
    hedefAd: d.ad
  });
  if (d.aileId) {
    profil.veri.aileKesilen = profil.veri.aileKesilen || { lotus: 0, uzak_dogu: 0, kizilbas: 0 };
    profil.veri.aileKesilen[d.aileId] = (profil.veri.aileKesilen[d.aileId] || 0) + 1;
    profil.veri.korsanNami = (profil.veri.korsanNami || 0) + (d.kademe || 1) * 2;
    const itRes = aileItibarGuncelle(profil.veri.aileItibar, d.aileId, d.kademe || 1);
    profil.veri.aileItibar = itRes.itibar;
    if (itRes.ihanet) {
      const ceza = Math.min(profil.veri.altin || 0, AILE_IHANET_BEDELI_ALTIN);
      if (ceza > 0) profil.altinEkle(-ceza);
      ganimetBildir(`⚠ İHANET BEDELİ! Dost ailene saldırdın (-400 İtibar${ceza > 0 ? ` · -${ceza.toLocaleString('tr-TR')} Altın` : ''})!`, '#ff6454');
      ozellikleriUygula();
    } else if (itRes.yeniDost) {
      const dAile = aileBul(itRes.yeniDost);
      ganimetBildir(`🏯 +1.000 SEMPATİ! ${dAile?.ad || itRes.yeniDost} Kalesi sığınma/tamir & Aile Cephanecisi açıldı!`, '#72ffb8');
      ozellikleriUygula();
    } else if (itRes.dusmanAcildi) {
      const kAile = aileBul(d.aileId);
      ganimetBildir(`⚔ ${kAile?.ad || d.aileId} ile itibarın -50 oldu — artık sularında ateş açacaklar!`, '#ff9468');
    }
  }
  profil.gorevIlerlet(d.s.tip === 'buyuk' ? 'korsan' : d.s.tip, 1);
  egitim?.olay('npc_batir');
  profil.kaydet();
  const patOlcek = d.s.tip === 'boss' ? 1.45 : d.s.tip === 'buyuk' ? 1.22 : 1;
  if (d.s.tip === 'kraken') fx.patlama(d.mesh.position, T, 2.6);
  else if (kritikBitirici) npcKritikBatmaOynat(d, patOlcek, true, oyuncu);
  else if (d.ruhEfekt) d.ruhEfekt.ruhBatisBaslat(d.ruhKayit, d.ruhKontur);
  else fx.gemiPatlamasi(d.mesh, T, patOlcek);
  vurusCross(d.s.x, d.mesh.position.y + 6, d.s.z, 'kill');
  if (!kritikBitirici) {
    sarsit(d.s.tip === 'boss' ? 1.35 : d.s.tip === 'buyuk' ? 1.05 : .85, d.s.tip === 'boss' ? .5 : .34);
    ses.batma(sesG(d.s.x, d.s.z));
  }

  // Sv.8 İmparatorluk Amiral Boss batırıldığında anında hazine ödülü!
  if (d.s.tip === 'boss') {
    const bossInci = d.id === RUH_BOSS_REF.id ? 450 : 300;
    const bossAltin = d.odul?.altin || 2500;
    const bossXp = d.odul?.xp || 800;
    const bossKristal = d.id === RUH_BOSS_REF.id ? ruhKristaliHesapla(RUH_BOSS_REF.ruhKristalMin, RUH_BOSS_REF.ruhKristalMax) : 0;
    profil.altinEkle(bossAltin);
    profil.inciEkle(bossInci);
    profil.xpEkle(bossXp);
    if (bossKristal > 0) { profil.ruhKristalEkle?.(bossKristal); dunyaAtlas?.yenile?.(); }
    if (d.id === RUH_BOSS_REF.id) { profil.gorevIlerlet('ruh_boss_katil', 1, 'ruh'); dunyaAtlas?.yenile?.(); }
    if (d.id === DONMUS_FILO_REF.boss.id) {
      profil.buzTaciKazan();
      agOlaylar.kuzeyOlayGeldi({ tip: 'buz_taci_zafer', kazanan: profil.veri.ad || 'Kaptan', mesaj: '👑 BUZ TACI ELE GEÇİRİLDİ! MORS\'u devirdin, Donmuş Kuzey\'in yeni hükümdarı sensin!' });
      yerelKuzey.geceKalan = Math.min(yerelKuzey.geceKalan, 12); // sunucudaki gibi: zaferden 12 sn sonra ışıklar söner
    }
    ses.hazine({ buyuk: true, gecikme: 0.16 });
    odulEkrana(d.s.x, d.mesh.position.y + 20, d.s.z, { altin: bossAltin, inci: bossInci, xp: bossXp, ruhKristal: bossKristal });
    ekonomiUiGuncelle(); tersane.ciz();
    bossSayacUiGuncelle();
    return;
  }

  // Çevrimdışı / yerel modda da NPC batınca sandık beklemeden ödül anında kazanılır!
  const od = d.odul || {};
  const altinKazanc = Math.max(20, Math.round((od.altin || 120) * (0.85 + Math.random() * 0.30)));
  const kademeTur = String(od.inciKademe || '');
  const ekInci = kademeTur === 'amiral'
    ? 20 + Math.floor(Math.random() * 11)
    : kademeTur === 'korvet'
      ? 6 + Math.floor(Math.random() * 5)
      : (kademeTur === 'akinci' && Math.random() < 0.35 ? 2 + Math.floor(Math.random() * 3) : 0);
  const inciKazanc = od.inciSans && (od.inci || 0) > 0
    ? (Math.random() < od.inciSans ? od.inci : 0) + ekInci
    : (od.inci || 0) + ekInci + (od.inciSans && Math.random() < od.inciSans ? 1 : 0);
  const ruhKristalKazanc = d.aileId === 'ruh_filo' ? ruhKristaliHesapla(od.ruhKristalMin || 2, od.ruhKristalMax || 3) : 0;
  const gulleEk = od.gulleIkmal || 12;
  const xpKazanc = od.xp || 45;

  profil.altinEkle(altinKazanc);
  if (inciKazanc > 0) profil.inciEkle(inciKazanc);
  if (ruhKristalKazanc > 0) { profil.ruhKristalEkle?.(ruhKristalKazanc); dunyaAtlas?.yenile?.(); }
  profil.veri.cephane.demir = (profil.veri.cephane.demir || 0) + gulleEk;
  profil.xpEkle(xpKazanc);
  if (aktifHaritaId === 'ruh') {
    const a1Mi = d.kademe === 2 || String(d.id || '').startsWith('ruh_a1');
    profil.gorevIlerlet(a1Mi ? 'ruh_a1_batir' : 'ruh_b1_batir', 1, 'ruh');
    profil.gorevIlerlet('ruh_herhangi_batir', 1, 'ruh');
    dunyaAtlas?.yenile?.();
  } else if (aktifHaritaId === 'map3') {
    profil.gorevIlerlet('santorini_batir', 1, 'map3');
    if ((d.kademe || 0) >= 2) profil.gorevIlerlet('santorini_agir', 1, 'map3');
    if ((d.kademe || 0) >= 3) profil.gorevIlerlet('santorini_kalyon', 1, 'map3');
    dunyaAtlas?.yenile?.();
  } else if (aktifHaritaId === 'map2') {
    profil.gorevIlerlet('kuzey_batir', 1, 'map2');
    if ((d.kademe || 0) >= 2) profil.gorevIlerlet('kuzey_muhafiz', 1, 'map2');
    dunyaAtlas?.yenile?.();
  } else if (HARITA_GOREVLERI[aktifHaritaId]) {
    filoGemisiSay(d);
  } else {
    profil.gorevIlerlet('map1_batir', 1, 'map1');
    if (d.aileId === 'lotus') profil.gorevIlerlet('lotus_batir', 1, 'map1');
    if (d.aileId === 'kizilbas') profil.gorevIlerlet('kizilbas_batir', 1, 'map1');
    const sancakMi = /Hükümdar|Jaguar Reis/i.test(String(d.ad || ''));
    if (sancakMi) profil.gorevIlerlet('sancak_batir', 1, 'map1');
    dunyaAtlas?.yenile?.();
  }
  ses.hazine({ buyuk: inciKazanc > 0, gecikme: 0.14 });
  odulEkrana(d.s.x, d.mesh.position.y + 16, d.s.z, { altin: altinKazanc, inci: inciKazanc, xp: xpKazanc, gulle: gulleEk, ruhKristal: ruhKristalKazanc });
  ekonomiUiGuncelle();
  tersane?.ciz();
  muhurluSiseDene(d.id === MAP1_BOSS_REF.id, d.ad || 'NPC');

  // Dünya Boss Tetik Sayacı: Ruh Ağacı Koyu 30/30 (Abis Hükümdarı) · Diğer haritalar 25/25
  if (bossDusman && bossDusman.s.hp <= 0 && d !== bossDusman) {
    const tetik = aktifHaritaId === 'ruh' ? RUH_BOSS_TETIK_SAYI : MAP1_BOSS_TETIK_SAYI;
    bossSayac++;
    if (bossSayac >= tetik) {
      bossSayac = 0;
      dusmanYerlestir(bossDusman.s, oyuncu, false);
      bossDusman.can.ciz(1);
      bossDusman.mesh.visible = true;
      if (aktifHaritaId === 'ruh') {
        ruhAbisNefesiOynat();
        ses.ruhGemiCikis?.(1.1, true);
        if (bossDusman.ruhEfekt) bossDusman.ruhEfekt.ucanHollandaliCikisBaslat(bossDusman.ruhKayit, bossDusman.ruhKontur);
      } else {
        ses.saatKulesiCani(5);
      }
      ganimetBildir(
        aktifHaritaId === 'ruh'
          ? `🔮 ${tetik}/${tetik} SAF RUH — ${bossDusman.ad.toUpperCase()} ABİS UÇURUMUNDAN UYANDI!`
          : `☀️ ${tetik}/${tetik} — ${bossDusman.ad.toUpperCase()} DENİZE İNDİ!`,
        aktifHaritaId === 'ruh' ? '#d89eff' : '#ff9642'
      );
      bossSayacUiGuncelle();
      return;
    }
  }
  bossSayacUiGuncelle();
}

function salvoHasarBas(S0, d) {
  const k = S0?.toplam?.get(d);
  if (!k || k.dmg <= 0) return;
  salvoYazi(k, `-${k.dmg}`, d.s.x, k.kritik ? k.yaziY + 3 : k.yaziY, d.s.z, { tip: k.kritik ? 'kritik' : 'normal', renk: k.kritik ? null : k.renk, barutlu: !!k.barutlu });
}

function salvoSifaBas(S0) {
  if (!S0 || S0.sifaGosterildi || !(S0.sifa >= 0.35) || oyuncu.hp <= 0) return;
  S0.sifaGosterildi = true;
  hasarEkrana(`+${Math.max(1, Math.round(S0.sifa))}`, oyuncu.x, ana.grup.position.y + 16, oyuncu.z, { tip: 'sifa' });
}

function salvoBitti(S0) {
  if (hasarMod === 'toplam' && S0) salvoSifaBas(S0);
  return S0;
}

// ---- ekran dışındaki düşmanlara yön okları (MAX_TOPLAM_NPC = 20 sabit Zero-GC GPU-transform DOM havuzu!) ----
const oklar = Array.from({ length: MAX_TOPLAM_NPC }, () => {
  const el = document.createElement('div');
  el.className = 'yon-ok';
  el.style.left = '0'; el.style.top = '0'; el.style.display = 'none';
  const sp = document.createElement('span');
  el.appendChild(sp);
  document.body.appendChild(el);
  return { el, sp, gorunur: false, tehlike: false, sonUz: -1 };
});
const ndc3 = new THREE.Vector3();
let okVpW = innerWidth, okVpH = innerHeight;
addEventListener('resize', () => { okVpW = innerWidth; okVpH = innerHeight; });

// ---- Arayüz Ölçeği: 1440×810 ve üstünde 1, daha küçük ekranda orantılı küçülür (alt sınır 0.8). ----
// İleride Ayarlar'a elle ölçek eklenecekse yalnız bu fonksiyonun çarpanı değişir.
const UI_REF_W = 1440, UI_REF_H = 810, UI_MIN = 0.8, UI_MAX = 1;
function arayuzOlcekGuncelle() {
  const o = Math.min(UI_MAX, Math.max(UI_MIN, Math.min(innerWidth / UI_REF_W, innerHeight / UI_REF_H)));
  document.documentElement.style.setProperty('--ui-olcek', o.toFixed(3));
}
arayuzOlcekGuncelle();
addEventListener('resize', arayuzOlcekGuncelle);
// Sol üstteki şerit (uzun altın/inci sayısı, rütbe adı) üst menüye binerse menü yalnız o kadar sağa kayar; yoksa Market tam ortada.
const solSerit = document.getElementById('ekonomi-kutu'), ustMenu = document.getElementById('ust-menu');
let umKay = 0;
function ustMenuKaydir() {
  if (!ustMenu.offsetWidth) return;
  const o = parseFloat(document.documentElement.style.getPropertyValue('--ui-olcek')) || 1;
  const kaymasizSol = ustMenu.getBoundingClientRect().left - umKay * o;
  umKay = Math.max(0, Math.ceil((solSerit.getBoundingClientRect().right + 6 - kaymasizSol) / o));
  ustMenu.style.setProperty('--um-kay', umKay + 'px');
}
const umGozcu = new ResizeObserver(ustMenuKaydir);
umGozcu.observe(solSerit);
umGozcu.observe(ustMenu);
addEventListener('resize', ustMenuKaydir);
function yonOklari() {
  const W = okVpW, H = okVpH;
  let k = 0; // görünen oklar havuzun başında durur; haritada havuzdan çok gemi olabilir
  for (let i = 0; i < dusmanlar.length && k < oklar.length && !bogulmus.aktif; i++) {
    const d = dusmanlar[i];
    if (d.kule || (ag.bagli && !d.aoiAktif) || d.s.hp <= 0) continue;
    const s = d.s, dx = s.x - oyuncu.x, dz = s.z - oyuncu.z, uzKare = dx * dx + dz * dz;
    if (uzKare > 40000) continue;
    ndc3.set(s.x, 2, s.z).project(C);
    const ekranda = Math.abs(ndc3.x) < .95 && Math.abs(ndc3.y) < .9 && ndc3.z < 1;
    if (ekranda) continue;
    const o = oklar[k++], uz = Math.sqrt(uzKare);
    let x = ndc3.x, y = ndc3.y; if (ndc3.z > 1) { x = -x; y = -y; }
    const kn = Math.max(Math.abs(x) / .9, Math.abs(y) / .82, 1e-6); x /= kn; y /= kn;
    const aci = Math.atan2(-y, x);
    if (!o.gorunur) { o.el.style.display = 'block'; o.gorunur = true; }
    o.el.style.transform = `translate3d(${((x + 1) * .5 * W).toFixed(1)}px,${((1 - y) * .5 * H).toFixed(1)}px,0) translate(-50%,-50%) rotate(${aci.toFixed(3)}rad)`;
    const rUz = Math.round(uz);
    if (rUz !== o.sonUz) { o.sonUz = rUz; o.sp.textContent = String(rUz); }
    o.sp.style.transform = `rotate(${(-aci).toFixed(3)}rad)`;
    const tehlike = uz < AYAR.menzilMax || s.tip === 'boss' || (d.kademe || 1) >= 3;
    if (tehlike !== o.tehlike) { o.tehlike = tehlike; o.el.classList.toggle('tehlike', tehlike); }
  }
  for (; k < oklar.length && oklar[k].gorunur; k++) { oklar[k].el.style.display = 'none'; oklar[k].gorunur = false; }
}

// ---- oyun döngüsü ----
const saat = new THREE.Clock(), o3 = new THREE.Vector3(), p3 = new THREE.Vector3();
const _yerelNpcStates = [], _yerelCarpList = [], _yerelOyTek = [null];
let _pFizikMs = 0, _pFxMs = 0, _pDunyaMs = 0, _pHudMs = 0, _pCizMs = 0;
let sisBasYum = 0, sisBitYum = 0;
function adim(dt, limanSakin = false) {
  const _pt0 = performance.now();
  T += dt; fr++;
  girdi.guncelle(); const fare = girdi.durum.fare;
  if (!ag?.bagli && !bogulmus.aktif && yalnizlikAdim(oyuncu, dt, false)) bogulmus.basla();
  if (bogulmus.aktif) {
    otoSaldiriHedef = null; isaretDusman = null;
    if (spaceSaldiriAktif) spaceSaldiriKapat();
  }
  if (bogulmus.kilitli && oyuncu.hp > 0) { // prangalar kapandı: gemi yerinde (rotaDur yalnızca 1 kez gider!)
    if (hedef) { hedef = null; if (ag?.bagli) ag.rotaDurYolla(); }
    otoSaldiriHedef = null; oyuncu.v = 0;
    if (spaceSaldiriAktif) spaceSaldiriKapat();
  }

  // LoL tarzı düşman üstü hitmarker imleci (Zero-GC)
  const yeniUst = oyuncu.hp > 0 && !bogulmus.aktif && !env.acik && !tersane.acik && !skiller.acik ? fareAltindakiDusman(fare) : null;
  if (yeniUst !== ustundekiDusman) {
    ustundekiDusman = yeniUst;
    wrapEl?.classList.toggle('saldiri-imlec', !!ustundekiDusman);
  }

  // V2 Space Oto-Saldırı & Sağ-Tık Yaklaşım Döngüsü (serbest seyirde kesilmez!)
  if (oyuncu.hp <= 0) {
    if (spaceSaldiriAktif) spaceSaldiriKapat();
    otoSaldiriHedef = null;
  }
  if (v2SpaceAktifMi() && spaceSaldiriAktif) {
    const hs = isaretDusman?.s;
    const gecersiz = !hs || hs.hp <= 0 || isaretDusman.aoiAktif === false
      || (isaretDusman.pvp && (benLimanKorumadaMi() || uzakLimanKorumadaMi(isaretDusman) || dostUzakKaptanMi(isaretDusman)));
    if (gecersiz) {
      spaceSaldiriKapat();
    } else {
      const dx = hs.x - oyuncu.x, dz = hs.z - oyuncu.z, d = Math.hypot(dx, dz) || 1;
      if (d > AYAR.kilitMenzil) {
        spaceSaldiriKapat('Hedef kilit menzilinden çıktı · saldırı durdu');
      } else {
        if (!ag.bagli || isaretDusman?.kervanMi) yerelV2OtoAtisAdim(false);
        if (otoYaklasimAktif && !girdi.durum.sagBasili) {
          const maxM = gemiMaxTopMenzili(oyuncu);
          if (d > maxM * 0.90) {
            const yaklasR = Math.max(32, maxM * 0.78);
            const yan = bordaYonu(oyuncu, hs.x, hs.z);
            const aci = Math.atan2(dz, dx) + yan * 0.38;
            otoHedefP.set(hs.x - Math.cos(aci) * yaklasR, 0, hs.z - Math.sin(aci) * yaklasR);
            hedef = otoHedefP;
            if (ag.bagli && T - otoSaldiriRotaZaman > 0.24) {
              ag.rotaYolla(otoHedefP.x, otoHedefP.z, false);
              otoSaldiriRotaZaman = T;
            }
          } else if (hedef === otoHedefP) {
            otoYaklasimAktif = false;
            hedef = null;
            if (ag.bagli) ag.rotaDurYolla();
          }
        }
      }
    }
  } else if (!v2SpaceAktifMi()) {
    // V1 Arşivli LoL tarzı sağ-tık otomatik saldırı & borda yaklaşım döngüsü
    if (girdi.durum.sagBasili || oyuncu.hp <= 0) otoSaldiriHedef = null;
    if (otoSaldiriHedef) {
      const hs = otoSaldiriHedef.s;
      const gecersiz = !hs || hs.hp <= 0 || otoSaldiriHedef.aoiAktif === false
        || (otoSaldiriHedef.pvp && (benLimanKorumadaMi() || uzakLimanKorumadaMi(otoSaldiriHedef) || dostUzakKaptanMi(otoSaldiriHedef)));
      if (gecersiz) {
        if (hedef === otoHedefP) { hedef = null; if (ag.bagli) ag.rotaDurYolla(); }
        otoSaldiriHedef = null;
      } else {
        const dx = hs.x - oyuncu.x, dz = hs.z - oyuncu.z, d = Math.hypot(dx, dz) || 1;
        if (d <= AYAR.kilitMenzil) { isaretDusman = otoSaldiriHedef; isaretP = null; }
        const yan = bordaYonu(oyuncu, hs.x, hs.z);
        const bsYan = oyuncu.bordaStat ? (yan < 0 ? oyuncu.bordaStat.sol : oyuncu.bordaStat.sag) : null;
        const yedekMenzil = oyuncu.bordaStat?.sol?.adet > 0 ? oyuncu.bordaStat.sol.menzil
          : oyuncu.bordaStat?.sag?.adet > 0 ? oyuncu.bordaStat.sag.menzil
          : oyuncu.bordaStat?.on?.adet > 0 ? oyuncu.bordaStat.on.menzil : AYAR.menzilMax;
        const bMenzil = (bsYan && bsYan.adet > 0 ? bsYan.menzil : yedekMenzil) + (oyuncu.gemiMenzilEk || 0);
        if (T - otoSaldiriAtisZaman > 0.18) {
          const hazirKod = otomatikAtesHazirMi(hs);
          if (hazirKod !== 0) {
            bordaAtesi(ag.bagli ? 99 : (hazirKod === 2 ? 0 : hazirKod), hs.x, hs.z, null);
            otoSaldiriAtisZaman = T;
          }
        }
        if (d > bMenzil * 0.92) {
          const yaklasR = Math.max(36, bMenzil * 0.78);
          const aci = Math.atan2(dz, dx) + yan * 0.42;
          otoHedefP.set(hs.x - Math.cos(aci) * yaklasR, 0, hs.z - Math.sin(aci) * yaklasR);
          hedef = otoHedefP;
          if (ag.bagli && T - otoSaldiriRotaZaman > 0.22) {
            ag.rotaYolla(otoHedefP.x, otoHedefP.z, false);
            otoSaldiriRotaZaman = T;
          }
        } else if (bsYan && bsYan.adet === 0 && (yan < 0 ? oyuncu.bordaStat?.sag?.adet : oyuncu.bordaStat?.sol?.adet) > 0) {
          const cevirAci = oyuncu.h + yan * 1.15;
          otoHedefP.set(oyuncu.x + Math.cos(cevirAci) * 34, 0, oyuncu.z - Math.sin(cevirAci) * 34);
          hedef = otoHedefP;
          if (ag.bagli && T - otoSaldiriRotaZaman > 0.28) {
            ag.rotaYolla(otoHedefP.x, otoHedefP.z, false);
            otoSaldiriRotaZaman = T;
          }
        } else if (hedef === otoHedefP) {
          hedef = null;
          if (ag.bagli) ag.rotaDurYolla();
        }
      }
    }
  }


  { // balık avı: gemi avın peşinden kendi gider
    const a = av.dumen(girdi.durum.sagBasili, !!hedef && hedef !== avHedefP);
    if (a) { hedef = avHedefP.set(a.x, 0, a.z); if (ag.bagli && T - avRotaT > .12) { avRotaT = T; ag.rotaYolla(a.x, a.z, false, oyuncu.avHizC); } }
    else if (hedef === avHedefP) { hedef = null; if (ag.bagli) ag.rotaDurYolla(); }
  }

  // oyuncu (Online modda 0-ms yerel tahmin + 20 Hz yumuşak sunucu doğrulaması!)
  if (ag.bagli) {
    if (girdi.durum.sagBasili && oyuncu.hp > 0 && !bogulmus.kilitli && !gecisPerdesi.aktif) {
      hedef = fareHedefP.copy(fare);
      ag.rotaYolla(fare.x, fare.z, false);
    }
    if (hedef && !girdi.durum.sagBasili && Math.hypot(hedef.x - oyuncu.x, hedef.z - oyuncu.z) < 7) {
      hedef = null;
      ag.rotaDurYolla();
    }
    oyuncuSur(oyuncu, hedef, dt);
    haritaCanlilikAdim(dt);
    // İttirme kapalı: gemiler birbirini itmez (sunucudaki gemiAyirAdim ile birebir uyumlu)
    if (sunucuBen.hazir) {
      // 20 Hz paketler arasında sunucu konumunu kendi hızıyla ilerlet → düzeltme basamak basamak değil, akıcı
      if (sunucuBen.yas < .2) {
        sunucuBen.yas += dt;
        sunucuBen.x += Math.cos(sunucuBen.h) * sunucuBen.v * dt;
        sunucuBen.z -= Math.sin(sunucuBen.h) * sunucuBen.v * dt;
      }
      const hataD = Math.hypot(sunucuBen.x - oyuncu.x, sunucuBen.z - oyuncu.z);
      if (hataD > 26) {
        oyuncu.x = sunucuBen.x; oyuncu.z = sunucuBen.z; oyuncu.h = sunucuBen.h; oyuncu.v = sunucuBen.v;
      } else if (hataD > .35) {
        const uzlasK = 1 - Math.exp(-6.5 * dt);
        const konumK = uzlasK * (1 - .35 / hataD); // eşikte sıfırdan başlar, aç-kapa titremesi yapmaz
        oyuncu.x += (sunucuBen.x - oyuncu.x) * konumK;
        oyuncu.z += (sunucuBen.z - oyuncu.z) * konumK;
        const dh = Math.atan2(Math.sin(sunucuBen.h - oyuncu.h), Math.cos(sunucuBen.h - oyuncu.h));
        oyuncu.h += dh * uzlasK;
        oyuncu.v += (sunucuBen.v - oyuncu.v) * uzlasK;
      }
    }
    // 50 ms paketler arası HUD sayaçlarını 144 FPS akıcılıkta yumuşak indir (HP & kararlar sunucudan gelir)
    if (oyuncu.sh > 0) oyuncu.sh = Math.max(0, oyuncu.sh - dt);
    if (oyuncu.shCd > 0) oyuncu.shCd = Math.max(0, oyuncu.shCd - dt);
    if (oyuncu.solCd > 0) oyuncu.solCd = Math.max(0, oyuncu.solCd - dt);
    if (oyuncu.ortaCd > 0) oyuncu.ortaCd = Math.max(0, oyuncu.ortaCd - dt);
    if (oyuncu.sagCd > 0) oyuncu.sagCd = Math.max(0, oyuncu.sagCd - dt);
    if (oyuncu.kiyametCd > 0) oyuncu.kiyametCd = Math.max(0, oyuncu.kiyametCd - dt);
    if (oyuncu.abisCd > 0) oyuncu.abisCd = Math.max(0, oyuncu.abisCd - dt);
    if (oyuncu.gazapCd > 0) oyuncu.gazapCd = Math.max(0, oyuncu.gazapCd - dt);
    if (oyuncu.sarapnelCd > 0) oyuncu.sarapnelCd = Math.max(0, oyuncu.sarapnelCd - dt);
    if (oyuncu.tamir > 0) oyuncu.tamir = Math.max(0, oyuncu.tamir - dt);
    if (oyuncu.tamirCd > 0) oyuncu.tamirCd = Math.max(0, oyuncu.tamirCd - dt);
    if (oyuncu.hizSure > 0) oyuncu.hizSure = Math.max(0, oyuncu.hizSure - dt);
    if (oyuncu.hizCd > 0) oyuncu.hizCd = Math.max(0, oyuncu.hizCd - dt);
    if (oyuncu.ficiCd > 0) oyuncu.ficiCd = Math.max(0, oyuncu.ficiCd - dt);
    if (oyuncu.zipkinCd > 0) oyuncu.zipkinCd = Math.max(0, oyuncu.zipkinCd - dt);
    if (oyuncu.yavasSure > 0) oyuncu.yavasSure = Math.max(0, oyuncu.yavasSure - dt);
    if (oyuncu.yanmaSure > 0) oyuncu.yanmaSure = !oyuncu.limanSavasta && limanda(oyuncu.x, oyuncu.z) ? 0 : Math.max(0, oyuncu.yanmaSure - dt);
    oyuncu.sonHasarSure = Math.min(99, (oyuncu.sonHasarSure ?? 99) + dt);
    oyuncu.sonAtisSure = Math.min(99, (oyuncu.sonAtisSure ?? 99) + dt);
    if (oyuncu.hp <= 0) oyuncu.dead += dt;
  } else {
    if (oyuncu.hp <= 0 && oncekiOyuncuCanli) {
      oncekiOyuncuCanli = false;
      oyuncuBattiGuverteIsle();
    } else if (oyuncu.hp > 0) {
      oncekiOyuncuCanli = true;
    }
    if (oyuncuOlumAdim(oyuncu, dt)) {
      Object.assign(oyuncu, LIMAN.baslangic); hedef = null; limanaGirdi = true; oyuncuG.can.ciz(1);
      korFx.sondur(oyuncu); firtinaFx.sondur(oyuncu); havaiFx.sondur(oyuncu);
      dusmanlar.forEach(d => { if (d.s.tip !== 'boss' && !d.refakat && !d.kule) { korFx.sondur(d.s); firtinaFx.sondur(d.s); havaiFx.sondur(d.s); dusmanYerlestir(d.s, oyuncu, false); d.can.ciz(1); } });
    }
    if (girdi.durum.sagBasili && oyuncu.hp > 0 && !bogulmus.kilitli && !gecisPerdesi.aktif) hedef = fareHedefP.copy(fare);
    if (hedef && !girdi.durum.sagBasili && Math.hypot(hedef.x - oyuncu.x, hedef.z - oyuncu.z) < 7) hedef = null;
    oyuncuSur(oyuncu, hedef, dt); kalkanAdim(oyuncu, dt); if (yerelBekleyenYankilar.length > 0) yerelYankiAdim(dt); if (!oyuncu.baskinda && !kanunsuzAktifMi()) limanTamirAdim(oyuncu, dt); else oyuncu.limanTamir = false; haritaCanlilikAdim(dt); yerelKuzeyAdim(dt);
    // Çevrimdışı modda da NPC–NPC ve Oyuncu–NPC katı gövde ayrımı (Zero-GC yeniden kullanılan diziler)
    if (oyuncu.hp > 0 && !oyuncu.baskinda) {
      _yerelNpcStates.length = dusmanlar.length;
      for (let ni = 0; ni < dusmanlar.length; ni++) _yerelNpcStates[ni] = dusmanlar[ni].s;
      _yerelCarpList.length = 0;
      _yerelOyTek[0] = oyuncu;
      gemiAyirAdim(_yerelNpcStates, _yerelOyTek, dt, _yerelCarpList);
      const carpList = _yerelCarpList;
      const simdiC = performance.now();
      for (let ci = 0; ci < carpList.length; ci++) {
        const c = carpList[ci];
        if (c.aTip !== 'npc') continue;
        const d = dusmanlar[c.aIdx];
        if (!d || d.dost || d.s.hp <= 0 || oyuncu.hp <= 0) continue;
        if (simdiC - (d._carpismaMs || 0) < 2200) continue;
        d._carpismaMs = simdiC;
        const oncekiN = d.s.hp, oncekiO = oyuncu.hp;
        // Çarpışma hasarı %80 azaltıldı (%1.6–%2.4 · tavan %5 maxHp)
        const dmgOtoN = Math.max(1, Math.min(Math.round((d.s.maxHp || 120) * 0.05), Math.round(oncekiO * (0.016 + Math.random() * 0.008))));
        const dmgNtoO = Math.max(1, Math.min(Math.round((oyuncu.maxHp || 165) * 0.05), Math.round(oncekiN * (0.016 + Math.random() * 0.008))));
        const battiN = hasarVer(d.s, dmgOtoN);
        filoHasariSay(d, Math.round(oncekiN - d.s.hp));
        const battiO = hasarVer(oyuncu, dmgNtoO);
        oyuncu.sonHasarSure = 0;
        // Savunmadaki gemiye ancak oyuncu yürürken bindirirse saldırı sayılır; takip sürerken ya da duran oyuncuya
        // geminin kendisi sürtünürse sayılmaz (yoksa takip hiç bitmez)
        if (!(d.s.savunmaModu && (d.s.saldiriSure > 0 || Math.abs(oyuncu.v || 0) < 2))) yerelNpcSaldiriUyar(d);
        hasarEkrana(`💥 -${dmgOtoN}`, d.s.x, d.mesh.position.y + 18, d.s.z, { renk: '#ffb25c' });
        hasarEkrana(`💥 -${dmgNtoO}`, oyuncu.x, ana.grup.position.y + 18, oyuncu.z, { tip: 'alinan' });
        ses.isabet(1); sarsit(0.52, 0.22);
        if (battiN && oncekiN > 0) batti(d);
        if (battiO && oncekiO > 0) { batiranYaz(d.ad, d.s.sv); fx.gemiPatlamasi(ana.grup, T, 1.15); ses.batma(1); }
      }
    }
  }
  if ((oyuncu.tamir > 0 || oyuncu.limanTamir) && oyuncu.hp > 0) {
    oyuncuG.can.ciz(oyuncu.hp / (oyuncu.maxHp || 100));
    if (fr % 3 === 0) fx.puf(oyuncu.x + (Math.random() - .5) * 9, ana.grup.position.y + 2 + Math.random() * 2, oyuncu.z + (Math.random() - .5) * 4, (Math.random() - .5) * 1.5, 3 + Math.random() * 2, (Math.random() - .5) * 1.5, oyuncu.limanTamir ? 0x9cffd0 : 0x78ffb8, .45, .75, 0, -.3, true);
  }
  if (oyuncu.hizSure > 0 && fr % 2 === 0) {
    fx.puf(oyuncu.x - Math.cos(oyuncu.h) * 6, ana.grup.position.y + 4, oyuncu.z + Math.sin(oyuncu.h) * 6, (Math.random() - .5) * 2, 1, (Math.random() - .5) * 2, 0x9beeff, .55, .45, 0, 1.4, true);
  }
  const h0 = gemiPoz(ana.grup, oyuncu, T, true, dt); yelkenGuncelle(ana, oyuncu, T, fr);
  if (oyuncu.buzYavas && oyuncu.yavasSure > 0 && fr % 3 === 0) {
    fx.puf(oyuncu.x + (Math.random() - .5) * 13, h0 + 1.5 + Math.random() * 3, oyuncu.z + (Math.random() - .5) * 9, (Math.random() - .5) * 1.2, .8, (Math.random() - .5) * 1.2, 0xd6f4ff, .5, .7, 0, 1.3, true);
  }
  fx.gemiSuIzi(oyuncu, h0, T, fr, true, dt, ana.grup.userData?.boyC || 1);
  const hizOran = oyuncu.hp > 0 ? Math.min(1, Math.abs(oyuncu.v || 0) / AYAR.azamiHiz) : 0;
  if (fr % 6 === 0) ses.ortamGuncelle(hizOran);
  if (oyuncu.hp > 0 && oyuncu.v > 2.2) ses.gemiGicirti(hizOran, Math.abs(oyuncu.donusHizi || 0));
  oyuncuG.halka.visible = oyuncu.hp > 0 && !bogulmus.aktif;
  oyuncuG.can.s.visible = oyuncu.hp > 0 && !bogulmus.aktif && !env.acik && !tersane.acik && !limanPanel.acik;
  oyuncuG.halka.position.set(oyuncu.x, h0 + .75, oyuncu.z);
  canBariGemiye(oyuncuG.can, ana.grup);
  oyuncuG.can.araniyorAyarla?.(kanunsuzAktifMi());
  oyuncuG.can.guncelle(oyuncu.hp / (oyuncu.maxHp || 100), dt, { kalkanOran: oyuncu.sh / AYAR.kalkanSure, tamirAktif: oyuncu.tamir > 0 || oyuncu.limanTamir, t: T });
  if (oyuncu.hp > 0 || oyuncu.dead < 3.25) { fx.yangin(ana.grup, (oyuncu.hp / (oyuncu.maxHp || 100)) * 100, dt); hasarG.gemi(ana.grup, oyuncu.hp / (oyuncu.maxHp || 100), dt, .4); } oyuncuG.kalkan.guncelle(oyuncu, h0, T, dt);
  isaret.hedefGoster(bogulmus.aktif ? null : hedef, T, (oyuncu.hp > 0 && !bogulmus.aktif) ? oyuncu : null);

  const simdiLimanda = oyuncu.hp > 0 && limanGirisAlaniMi(oyuncu.x, oyuncu.z);
  const baskaPanelAcik = !!(env.acik || tersane.acik || skiller.acik || limanPanel.acik || dunyaAtlas?.acik || gorevVerici?.acik || kaptanKart.acikMi() || kralKatiliLonca?.acik || ticaretSistemi?.acik || filoPanel?.acik || kaptanProfil?.acik || ayarlarPanel?.classList.contains('acik'));
  // Limandaki kişiden açılan pencere (Market / Görev / Envanter) kapanınca liman ekranına dön
  limanPanel.donusKontrol(baskaPanelAcik, simdiLimanda);
  ses.savasSustur?.(limanPanel.acik); // limandayken dışarıdaki savaşın sesi kesilir
  // Tam ekran bir pencere açıkken dünya hasar yazıları gizlenir, bildirim pencerenin üstüne binmez
  const tamPanelAcik = baskaPanelAcik;
  if (tamPanelAcik !== panelSinifAcik) { panelSinifAcik = tamPanelAcik; document.body.classList.toggle('panel-acik', tamPanelAcik); if (tamPanelAcik) gorevSirasi.kapat(); }
  // Liman havuzundaki gemiye "Limana Gir" düğmesi görünür (panel kapalıyken); ekranı yalnız bu düğme açar
  if (!simdiLimanda) limanaGirdi = false;
  else if (!limanaGirdi) limanaGirdi = limanOndenMi(oyuncu.x, oyuncu.z);
  const filoLiman = oyuncu.hp > 0 && filoLimanindaMi(aktifHaritaId, oyuncu.x, oyuncu.z);
  if (filoLiman !== filoLimaninda) { filoLimaninda = filoLiman; if (limanBtn) limanBtn.textContent = filoLiman ? 'Filo Sayfası' : 'Limana Gir'; }
  limanBtn?.classList.toggle('acik', (filoLiman || (simdiLimanda && limanaGirdi)) && !baskaPanelAcik);

  // atış işareti / hedef kilidi
  if (isaretDusman) {
    if (isaretDusman.s.hp <= 0) { isaretDusman = null; if (spaceSaldiriAktif) spaceSaldiriKapat(); }
    else if (Math.hypot(isaretDusman.s.x - oyuncu.x, isaretDusman.s.z - oyuncu.z) > AYAR.kilitMenzil) {
      isaretDusman = null;
      if (spaceSaldiriAktif) spaceSaldiriKapat('Hedef menzilden çıktı · kilit bozuldu');
      else { bildirim = 'Hedef menzilden çıktı · kilit bozuldu'; bildirimSure = 1.4; }
    }
  } else if (isaretP && Math.hypot(isaretP.x - oyuncu.x, isaretP.z - oyuncu.z) > AYAR.kilitMenzil) {
    isaretP = null;
  }
  const aktifIsaret = bogulmus.aktif ? null : (isaretDusman ? isaretDusman.s : isaretP);
  if (aktifIsaret && oyuncu.hp > 0) {
    const yan = bordaYonu(oyuncu, aktifIsaret.x, aktifIsaret.z);
    const bMenzil = v2SpaceAktifMi()
      ? gemiMaxTopMenzili(oyuncu)
      : ((oyuncu.bordaStat ? (yan < 0 ? oyuncu.bordaStat.sol.menzil : oyuncu.bordaStat.sag.menzil) : AYAR.menzilMax) + (oyuncu.gemiMenzilEk || 0));
    const dx = aktifIsaret.x - oyuncu.x, dz = aktifIsaret.z - oyuncu.z, d = Math.hypot(dx, dz) || 1, k = Math.min(d, bMenzil);
    nisanP.set(oyuncu.x + dx / d * k, 0, oyuncu.z + dz / d * k); nisanP.y = dalga(nisanP.x, nisanP.z, T) + .2;
    const gr = oyuncu.bordaStat?.gruplar;
    const hazir = v2SpaceAktifMi()
      ? (((((gr?.ana?.adet ?? ((gr?.inci?.adet || 0) + (gr?.ozelAdet || 0))) > 0 && oyuncu.sagCd <= 0) || (gr?.altin?.adet > 0 && oyuncu.ortaCd <= 0) || (gr?.demir?.adet > 0 && oyuncu.solCd <= 0)) || spaceSaldiriAktif))
      : ((yan < 0 ? oyuncu.solCd : oyuncu.sagCd) <= 0);
    const optKusak = optimumMenzildeMi(d, bMenzil);
    const yakinKritikBolge = hazir && optKusak;
    const gemiEk = (oyuncu.gemiMenzilEk || 0) + ((oyuncu.sk?.pusuMenzil > 0 && (oyuncu.sonAtisSure ?? 99) >= 8) ? oyuncu.sk.pusuMenzil : 0);
    const ustHalkaRenk = (v2SpaceAktifMi() && gr?.ozelAdet > 0) ? 0xffc864 : (v2SpaceAktifMi() && gr?.inci?.adet > 0) ? 0x7dd8ff : 0xffe4a8;
    const ustMenzilVar = (gr?.inci?.adet || 0) + (gr?.ozelAdet || 0) > 0;
    let ekM1 = 0, ekR1 = 0xf0c878, ekM2 = 0, ekR2 = 0xcbd5e1;
    if (v2SpaceAktifMi() && gr) {
      if (ustMenzilVar && gr.altin?.adet > 0) {
        ekM1 = gr.altin.menzil + gemiEk; ekR1 = 0xf0c878;
        if (gr.demir?.adet > 0) { ekM2 = gr.demir.menzil + gemiEk; ekR2 = 0xcbd5e1; }
      } else if ((ustMenzilVar || gr.altin?.adet > 0) && gr.demir?.adet > 0) {
        ekM1 = gr.demir.menzil + gemiEk; ekR1 = 0xcbd5e1;
      }
    }
    o3.set(oyuncu.x + Math.sin(oyuncu.h) * yan * 2.4, ana.grup.position.y + 3, oyuncu.z + Math.cos(oyuncu.h) * yan * 2.4);
    isaret.nisanGoster(true, o3, nisanP, yayYuksekligi(k), oyuncu, h0, T, yayNoktasi, d > bMenzil ? 0xff5a4a : yakinKritikBolge ? 0xff9636 : hazir ? 0xffd27a : 0x9aa4ad, bMenzil, ustHalkaRenk, ekM1, ekR1, ekM2, ekR2, optKusak, !!spaceSaldiriAktif);
  } else isaret.nisanGoster(false);

  // ---- Sis Sınırı: ekran, yakınlık ve havadan bağımsız sabit görüş (gorus.js) ----
  const map2Mi = aktifHaritaId === 'map2';
  const map3Mi = aktifHaritaId === 'map3';
  const ruhMu = aktifHaritaId === 'ruh';
  const tipiDaralt = (map2Mi && tipiAktif);
  const camMu = aktifHaritaId === 'cam';
  const baharatMu = aktifHaritaId === 'baharat';
  const karayipMi = aktifHaritaId === 'karayip';
  const cinMi = aktifHaritaId === 'cin';
  const endulusMu = aktifHaritaId === 'endulus';
  const avustralyaMi = aktifHaritaId === 'avustralya';
  const misirMi = aktifHaritaId === 'misir';
  const japonyaMi = aktifHaritaId === 'japonya';
  const afrikaMi = aktifHaritaId === 'afrika';
  const sibiryaMi = aktifHaritaId === 'sibirya';
  const kanadaMi = aktifHaritaId === 'kanada';
  const musonMu = aktifHaritaId === 'muson';
  const sinir = tipiDaralt ? GORUS_TIPI : musonMu ? GORUS_MUSON : null;
  const hedefSisBas = sinir ? sinir.net : AYAR.gorusNet;
  const hedefSisBit = sinir ? sinir.tam : AYAR.gorusTam;
  const sisYumK = 1 - Math.exp(-4.5 * dt);
  if (!sisBasYum) { sisBasYum = hedefSisBas; sisBitYum = hedefSisBit; }
  else {
    sisBasYum += (hedefSisBas - sisBasYum) * sisYumK;
    sisBitYum += (hedefSisBit - sisBitYum) * sisYumK;
  }
  const sisBas = sisBasYum * kameraCarpani(); // uzak kamerada sis de aynı ekran yerinde kalır
  const sisBit = sisBitYum * kameraCarpani();
  gorus.net = sisBas; gorus.tam = sisBit;
  const animYaricap = sisBit + 28; // Sis sınırının hemen dışı: ön-hazırlamalı pürüzsüz giriş!
  const animYaricapKare = animYaricap * animYaricap;
  const aoiGorunurTest = (x, z) => ((x - oyuncu.x) * (x - oyuncu.x) + (z - oyuncu.z) * (z - oyuncu.z)) <= animYaricapKare;
  // V4.3: Ortografik ekran frustumu kırpma (+36m güvenlik payı — sıfır pop-in, ekran dışı gemi/dalga/bayrak uyur)
  const gercekKirma = !!grafikAyarAl().gercekEkranKirma;
  const _camHazir = C.position.y > 10;
  const _camX = _camHazir ? (C.position.x - KAMERA_YON.x * 600) : oyuncu.x;
  const _camZ = _camHazir ? (C.position.z - KAMERA_YON.z * 600) : oyuncu.z;
  const _ekrYariX = C.right + 36, _ekrYariY = C.top + 36;
  const abisOran = bogulmus.abisOran;
  const abisIzole = abisOran > 0.65;
  deniz.adalariGizle(abisOran > 0.55);
  const gorunurTest = gercekKirma
    ? (x, z) => {
        const dx = x - _camX, dz = z - _camZ;
        const sx = dx * KAMERA_SAG.x + dz * KAMERA_SAG.z;
        if (sx < -_ekrYariX || sx > _ekrYariX) return false;
        const sy = dx * KAMERA_YUKARI.x + dz * KAMERA_YUKARI.z;
        return sy >= -_ekrYariY && sy <= _ekrYariY;
      }
    : aoiGorunurTest;
  const dunyaGorunurTest = abisIzole ? () => false : gorunurTest;

  // gülleler (Zero-GC 120-gülle havuzu + 3 InstancedMesh draw call + kilitli hareketli hedef takibi + ekran dışı culling!)
  const hedefKonumBul = (tip, id) => {
    if (tip === 'oyuncu') {
      if (!id || id === ag.id || id === 'yerel_oyuncu') return oyuncu;
      const u = uzakOyuncular.get(id);
      return (u && u.aoiAktif) ? u.s : null;
    }
    if (tip === 'npc') {
      // Kervan gemileri dusmanById'de yoktur; gülle onları da uçuşta takip etmezse eski yerlerine düşer
      const d = dusmanById.get(id) || dusmanlar.find(k => k.kervanMi && k.id === id);
      return (d && (!ag.bagli || d.aoiAktif)) ? d.s : null;
    }
    return null;
  };
  // 3D GLB gövde üzerindeki gerçek top lumbuzu kalibrasyonu (ilk kare çizilmeden önce çalışır → 0 kayma!)
  const glbVeriAl = km => {
    if (!km) return null;
    if (km.children) {
      for (let i = 0; i < km.children.length; i++) {
        const ch = km.children[i];
        if (ch?.userData?.glbKaynakUrl) return ch.userData;
      }
    }
    return km.userData || null;
  };
  const gulleNamluKalibre = B => {
    if (!B.kaynak || !B.kaynak.s || B.kaynak.s.hp <= 0) return;
    const ks = B.kaynak.s, km = B.kaynak.mesh;
    if (B.kaynak.kule) { // gülle kulenin tepesindeki toptan çıkar
      B.kaynak.kule.namlu(p3, B.dx, B.dz);
      B.ox = B.cx = p3.x; B.oy = B.cy = p3.y; B.oz = B.cz = p3.z;
      B._ndx = B.dx; B._ndz = B.dz; B._olcek = 1.2; B._gvx = B._gvz = 0;
      return;
    }
    const hx = Math.cos(ks.h), hz = -Math.sin(ks.h), sx = Math.sin(ks.h), sz = Math.cos(ks.h);
    const sg = B.sg || 1, off = Math.max(-3.1, Math.min(3.1, B.off || 0));
    const olcek = ks.gemiOlcek || km?.scale?.x || 1;
    const gd = glbVeriAl(km);
    const boyC = gd?.boyC || km?.userData?.boyC || 1.0;
    const enC = gd?.enC || km?.userData?.enC || 1.0;
    const topY = gd?.topY ?? 1.05;
    const pruvaX = gd?.pruvaX ?? (6.4 * boyC);
    const tabanY = km ? km.position.y : 0;
    const pruvadan = B.agir && ks.tip !== 'boss';
    // NPC tek gülle atar: fitili yanan toplardan birinden. Oyuncu salvosu bordadaki toplara sırayla dağılır.
    const npcMi = B.sahip === 'e' || B.dusmanAtisi;
    const oran = npcMi ? (B.kaynak.atesTopu ??= Math.random()) : off / 6 + .5;
    const namluBulundu = ks.tip !== 'kraken' && (
      (!pruvadan && B.namluIdx >= 0 && B.namluTop > 0)
        ? namluUcuIndeks(km, ks, sg, B.namluIdx, B.namluTop, p3)
        : namluUcu(km, ks, pruvadan ? 0 : sg, oran, off * 0.45, p3)
    );
    if (namluBulundu) {
      B.ox = p3.x; B.oy = p3.y; B.oz = p3.z;
      B._ndx = pruvadan ? hx : sx * sg; B._ndz = pruvadan ? hz : sz * sg;
    } else if (pruvadan) {
      B.ox = ks.x + hx * (pruvaX * 0.92 * olcek) + sx * (off * 0.45 * olcek);
      B.oz = ks.z + hz * (pruvaX * 0.92 * olcek) + sz * (off * 0.45 * olcek);
      B.oy = tabanY + (topY + 0.35) * olcek;
      B._ndx = hx; B._ndz = hz;
    } else if (ks.tip === 'kraken') {
      B.ox = ks.x + B.dx * 3.5; B.oz = ks.z + B.dz * 3.5;
      B.oy = tabanY + 2.2;
      B._ndx = B.dx; B._ndz = B.dz;
    } else {
      const boyOff = off * 0.72 * boyC * olcek;
      const tX = Math.max(-0.58, Math.min(0.52, (off * 0.72) / 7.6));
      const wProf = tX > 0.15 ? Math.cos((tX - 0.15) / 0.85 * Math.PI / 2) * 0.94 + 0.06 : 1;
      const kenarMesafe = (2.36 * enC * wProf) * olcek;
      const rollEgim = (ks.roll || 0) * sg * -0.85;
      B.ox = ks.x + hx * boyOff + sx * sg * kenarMesafe;
      B.oz = ks.z + hz * boyOff + sz * sg * kenarMesafe;
      B.oy = tabanY + Math.max(0.45, topY + rollEgim) * olcek;
      B._ndx = sx * sg; B._ndz = sz * sg;
    }
    B._olcek = olcek;
    B._gvx = hx * (ks.v || 0);
    B._gvz = hz * (ks.v || 0);
    B.cx = B.ox; B.cy = B.oy; B.cz = B.oz;
  };
  const { cikan, inen, iptal } = gulleHavuz.adim(dt, dunyaGorunurTest, (B, ax, ay, az, nx, ny, nz) => {
    fx.gulleIzi(ax, ay, az, nx, ny, nz, B.sahip === 'e' || !!B.dusmanAtisi, !!B.agir, B.muhimmat === 'kar', !!B.barutlu, B.izAdim || 0);
  }, hedefKonumBul, gulleNamluKalibre);
  if (iptal?.length) {
    for (let ii = 0; ii < iptal.length; ii++) {
      const S0 = salvolar.get(iptal[ii]);
      if (S0 && ++S0.inen >= S0.n) salvolar.delete(iptal[ii]);
    }
  }
  for (let ci = 0; ci < cikan.length; ci++) {
    const B = cikan[ci];
    const ndx = B._ndx ?? B.dx, ndz = B._ndz ?? B.dz;
    const gvx = B._gvx || 0, gvz = B._gvz || 0, olcek = B._olcek || 1;
    if (dunyaGorunurTest(B.ox, B.oz)) {
      fx.namlu(o3.set(B.ox, B.oy, B.oz), ndx, ndz, B.agir || B.kiyametTetik || B.korMu, gvx, gvz, olcek, true, false, namluRengi(B));
      namluIsigiYak(B.ox + ndx * 1.3, B.oy + 1.0, B.oz + ndz * 1.3, (B.agir ? 3.2 : 2.2) * 1.35 * 1.15, .23);
      if (B.tekSes) {
        const k = B.kaynak;
        const simdiSes = performance.now();
        if (!k || simdiSes - (k._sonTopSesMs || 0) >= 240) {
          if (k) k._sonTopSesMs = simdiSes;
          const v = sesGTopBarut(B.ox, B.oz);
          if (v > .02) ses.top(v, true, B.sahip === 'p' && !B.dusmanAtisi);
        }
      }
    }
  }
  // Kalan borda toplarının (maks 8) senkron flash dalgası (0 GC)
  for (let fi = 0; fi < EK_FLASH_BOY; fi++) {
    const f = ekFlashHavuz[fi];
    if (!f.aktif) continue;
    f.t += dt;
    if (f.t < 0) continue;
    f.aktif = false;
    const k = f.kaynak;
    f.kaynak = null;
    if (!k?.s || k.s.hp <= 0 || !k.mesh || !gorunurTest(k.s.x, k.s.z)) continue;
    const ks = k.s;
    if (!namluUcuIndeks(k.mesh, ks, f.sg, f.idx, f.topSayi, p3)) continue;
    const hx = Math.cos(ks.h), hz = -Math.sin(ks.h), sx = Math.sin(ks.h), sz = Math.cos(ks.h);
    const olcek = ks.gemiOlcek || k.mesh.scale?.x || 1;
    fx.namlu(o3.copy(p3), sx * f.sg, sz * f.sg, f.agir, hx * (ks.v || 0), hz * (ks.v || 0), olcek, true, true, f.renk);
    namluIsigiYak(p3.x + sx * f.sg * 1.3, p3.y + 1.0, p3.z + sz * f.sg * 1.3, 2.0 * 1.35 * 1.15, .23);
  }
  inen.forEach(B => {
    const p = p3.set(B.px, B.py, B.pz); let r = 0, ozelVurdu = false, havaiSesi = false;
    if (B.sahip === 'srv') {
      // Colyseus 20 Hz yetkili mermi: isabet & hasar sunucudan 'vurus' olarak gelir; iska suya düşünce sıçrar!
      const yakinVurus = sonVuruslar.some(v => T - v.t < .26 && Math.hypot(v.x - p.x, v.z - p.z) < 9.5);
      if (!yakinVurus) {
        suSicrat(p);
        ses.sicrama(sesG(p.x, p.z) * .72);
      }
      if (B.sid) {
        const S0 = salvolar.get(B.sid);
        if (S0 && ++S0.inen >= S0.n) { salvolar.delete(B.sid); salvoBitti(S0); }
      }
      return;
    }
    if (B.sahip === 'v') {
      fx.sicrama(p);
      ses.sicrama(sesG(p.x, p.z) * .6);
      return;
    }
    if (B.sahip === 'p') {
      // V4.4.1: Çevrimiçinde yetkili mermiler 'srv' olarak gelir; yerel kervan hedefleri hariç görsel ıska suya sıçrar
      if (B.gorselIska || (ag.bagli && !B.yerelKervan)) {
        suSicrat(p);
        ses.sicrama(sesG(p.x, p.z) * .8);
        if (B.sid) {
          const S0 = salvolar.get(B.sid);
          if (S0 && ++S0.inen >= S0.n) { salvolar.delete(B.sid); salvoBitti(S0); }
        }
        return;
      }
      for (const d of dusmanlar) {
        if (B.yerelKervan && !d.kervanMi) continue;
        if (d.s.hp <= 0 || d.dost || !vurusKutusuTest(d.s, p.x, p.z)) continue;
        const tekKritik = B.kritikSans > 0 && Math.random() * 100 < B.kritikSans;
        const kritikEkOran = tekKritik ? (AYAR.kritikBonusMin + Math.random() * (AYAR.kritikBonusMax - AYAR.kritikBonusMin) + (B.kritikHasarEk || 0)) : 0;
        const yakinKritikC = (tekKritik && B.yakinMenzil) ? (B.kritikHasarC || 1.12) : 1;
        const sapmaliBaz = B.sapmaHazir ? (B.hasar || AYAR.hasar) : hasarSapma(B.hasar || AYAR.hasar);
        const vurusDmg = Math.max(1, Math.round(sapmaliBaz * (1 + kritikEkOran) * yakinKritikC));

        const onceki = d.s.hp;
        const aileSkEk = (d.aileId || d.s.tip === 'boss') ? (oyuncu.sk?.aileHasar || 0) : 0;
        const npcEk = (oyuncu.oz?.aileHasar || 0) / 100;
        let npcVurusDmg = (aileSkEk + npcEk > 0) ? Math.max(1, Math.round(vurusDmg * (1 + aileSkEk + npcEk))) : vurusDmg;
        if (oyuncu.fermanHedef && oyuncu.fermanHedef === d.id && (oyuncu.fermanIsaretSure || 0) > 0) {
          npcVurusDmg = Math.round(npcVurusDmg * 1.18);
          oyuncu.fermanHedef = '';
          oyuncu.fermanIsaretSure = 0;
        }
        if (B.infazHasar > 0 && d.s.hp <= (d.s.maxHp || 130) * 0.30) {
          npcVurusDmg = Math.round(npcVurusDmg * (1 + B.infazHasar));
        }
        if (B.zirhKirma > 0) {
          d.s.zirhKirmaDeger = B.zirhKirma;
          d.s.zirhKirmaBitisMs = Date.now() + 4000;
        }
        if (B.armadaTetik) {
          const armDmg = Math.min(95, Math.max(8, Math.round((oyuncu.maxHp || 750) * 0.035)));
          npcVurusDmg += armDmg;
          if (oyuncu.hp > 0) {
            oyuncu.hp = Math.min(oyuncu.maxHp, oyuncu.hp + armDmg);
            oyuncuG.can.ciz(oyuncu.hp / (oyuncu.maxHp || 100));
          }
        }
        r = isabet(d.s, p.x, p.z, npcVurusDmg, B.muhimmat, B.zirhDelme || 0, true, 'oyuncu');
        const firtina = r === 1 && B.muhimmat === 'firtina' ? firtinaYukle(d.s, 'oyuncu', B.sid || 0, onceki - d.s.hp) : null;
        if (r) {
          firtinaFx.tazele(d.s);
          if (d.kervanMi) d.onKervanHasar?.();
          else yerelNpcSaldiriUyar(d);
          const yaziY = d.mesh.position.y + (d.s.tip === 'boss' ? 24 : d.s.tip === 'buyuk' ? 20 : 17.5);
          const S0 = salvolar.get(B.sid);
          if (r === 2) {
            d.kalkan.vur(); vurusCross(p.x, p.y + 4, p.z, 'kalkan');
            if (d.s.hp < onceki) {
              const delici = Math.max(1, Math.round(onceki - d.s.hp));
              filoHasariSay(d, delici, tekKritik);
              d.can.ciz(d.s.hp / d.s.maxHp);
              if (hasarMod === 'toplam' && S0) {
                let k = S0.toplam.get(d);
                if (!k) { k = { dmg: 0, kritik: false, barutlu: false, renk: '#ff9c6e', yaziY }; S0.toplam.set(d, k); }
                k.dmg += delici; if (B.barutlu) k.barutlu = true; k.yaziY = yaziY;
                salvoHasarBas(S0, d);
              } else {
                hasarEkrana(`DELİCİ -${delici}`, d.s.x, yaziY, d.s.z, { renk: '#ff9c6e', barutlu: !!B.barutlu });
              }
              yerelCanCalmaUygula(B, S0, delici, d.s.hp === 0);
              if (d.s.hp === 0) batti(d);
            }
          } else {
            const gercek = Math.max(1, Math.round(onceki - d.s.hp));
            filoHasariSay(d, gercek, tekKritik);
            const hRenk = B.muhimmat === 'alev' ? '#ff9c4a' : '#f7ebd0';
            d.can.ciz(d.s.hp / d.s.maxHp); fx.parla(d.mesh);
            if (tekKritik) {
              d.sonKritikT = T;
              if (d.s.hp > 0) {
                npcDirektKritikOynat(d, p, S0);
              } else {
                kritikFlasTetikle(false);
              }
            }
            if (hasarMod === 'toplam' && S0) {
              let k = S0.toplam.get(d);
              if (!k) { k = { dmg: 0, kritik: false, barutlu: false, renk: hRenk, yaziY }; S0.toplam.set(d, k); }
              k.dmg += gercek - (firtina?.ek || 0);
              if (tekKritik) k.kritik = true;
              if (B.barutlu) k.barutlu = true;
              k.yaziY = yaziY;
              salvoHasarBas(S0, d);
            } else {
              const g = gercek - (firtina?.ek || 0);
              if (tekKritik) hasarEkrana(`-${g}`, d.s.x, yaziY + 3, d.s.z, { tip: 'kritik', barutlu: !!B.barutlu });
              else hasarEkrana(`-${g}`, d.s.x, yaziY, d.s.z, { renk: hRenk, barutlu: !!B.barutlu });
            }
            if (firtina?.ek > 0) hasarEkrana(`⚡ -${firtina.ek}`, d.s.x, yaziY + 5, d.s.z, { renk: FIRTINA_RENK }); // biriken yük kendi yazısıyla çıkar
            vurusCross(p.x, p.y + 4, p.z, tekKritik ? 'kritik' : 'normal'); ses.vurusTik(tekKritik);
            yerelCanCalmaUygula(B, S0, gercek, d.s.hp === 0 && onceki > 0);
            if (B.kiyametTetik && !yerelKiyametIslenen.has(B.sid)) {
              yerelKiyametIslenen.add(B.sid);
              hasarEkrana('🔥 KIYAMET!', d.s.x, yaziY + 4, d.s.z, { renk: '#ff9648' });
            }
            ozelVurdu = ozelIsabet(ozelSalvolar.get('y' + B.sid), p, d.s, true, !!d.kule);
            if (B.muhimmat === 'kor' && korVur(d, p, { no: B.sid ? 'y' + B.sid : 0, atan: oyuncu, benim: true, patla: !ozelVurdu })) ozelVurdu = true;
            if (firtina && firtinaVur(d, p, { no: B.sid ? 'y' + B.sid : 0, kac: firtina.kac, atan: 'oyuncu', benim: true, patla: !ozelVurdu })) ozelVurdu = true;
            if (B.muhimmat === 'havai' && !B.yankiAtis && havaiVur(d, p, { no: B.sid ? 'y' + B.sid : 0, benim: true, ozel: ozelVurdu, kiyamet: !!B.kiyametTetik, batti: d.s.hp <= 0 })) ozelVurdu = havaiSesi = true;
            if (d.s.hp === 0 && onceki > 0) batti(d, tekKritik);
            if (B.sarapnelSalvoHasar > 0 && B.sarapnelOran > 0 && B.sid && !yerelSarapnelIslenen.has(B.sid)) {
              yerelSarapnelIslenen.add(B.sid);
              yerelSarapnelSicramaUygula(B, d, p);
            }
            if (S0) S0.vurus.set(d, (S0.vurus.get(d) || 0) + 1);
          }
          break;
        }
      }
      const S0 = salvolar.get(B.sid); if (S0 && ++S0.inen >= S0.n) { salvolar.delete(B.sid); salvoBitti(S0); }
    } else {
      // Batan düşmanın havadaki mermisi asla hasar vermez!
      if (B.kaynak && B.kaynak.s && B.kaynak.s.hp <= 0) { fx.sicrama(p); return; }
      // Liman güvenli bölgesine sığınmış gemiye havadaki mermi de hasar vermez (sunucudaki kuralla aynı)
      const rakip = !B.kaynak?.refakat && B.kaynak?.refakatRakip;
      if (B.kaynak?.refakat) r = yerelRefakatGullesi(B, p);
      else if (rakip?.s.hp > 0 && vurusKutusuTest(rakip.s, p.x, p.z)) r = yerelRefakatVur(rakip, B, p);
      else if (limanda(oyuncu.x, oyuncu.z)) { fx.sicrama(p); return; }
      else {
      // Düşman atışlarında da ±%15 hasar sapması + oyuncunun aldığı hasar kırmızı net görünür!
      const oncekiOy = oyuncu.hp;
      const dusmanDmg = hasarSapma(B.hasar || AYAR.hasar);
      r = isabet(oyuncu, p.x, p.z, dusmanDmg, B.muhimmat, 0, false, B.kaynak?.id || B.sid);
      if (r === 2) oyuncuG.kalkan.vur();
      else if (r === 1) {
        const alinan = Math.max(1, Math.round(oncekiOy - oyuncu.hp));
        topluHasarEkle(`${B.kaynak?.id || 'npc'}|benOff|${B.sid || 0}`, oyuncu.x, ana.grup.position.y + 17, oyuncu.z, alinan, { tip: 'alinan', hemen: oyuncu.hp <= 0 });
        oyuncuG.can.ciz(oyuncu.hp / (oyuncu.maxHp || 100)); fx.parla(ana.grup);
        if (oyuncu.hp === 0) { batiranYaz(B.kaynak?.ad, B.kaynak?.s?.sv); topluSifaTemizle(); hedef = null; isaretP = null; isaretDusman = null; fx.gemiPatlamasi(ana.grup, T, oyuncu.gemiOlcek || 1); sarsit(1.2, .45); ses.batma(1); }
      }
      }
    }
    if (r === 1 && !ozelVurdu) { fx.patlama(p, T, 1.75, 0, 0, kuleYuk(p)); namluIsigiYak(p.x, p.y + 1.8, p.z, 2.3, .18); }
    else if (r === 2) fx.kalkanKivilcim(p, T);
    else if (!r) suSicrat(p);
    const sv = sesG(p.x, p.z), oncelik = B.sahip === 'p'; r === 1 ? havaiSesi || ses.isabet(sv, oncelik) : r === 2 ? ses.kalkan() : ses.sicrama(sv * .8, oncelik);
  });

  // Barut Fıçıları (Deniz Mayınları — ekran dışındakilerin 3D animasyonu durdurulur!)
  for (let i = ficilar.length - 1; i >= 0; i--) {
    const f = ficilar[i];
    const gor = dunyaGorunurTest(f.x, f.z);
    f.mesh.visible = gor;
    if (gor) {
      f.mesh.position.y = dalga(f.x, f.z, T) + .2;
      f.mesh.rotation.y += dt * .8;
      if (f.mesh.userData.halka) f.mesh.userData.halka.material.opacity = f.hazir > 0 ? .12 : .24 + .14 * Math.sin(T * 7);
    }
    if (ag.bagli && f.sunucuId) continue;
    f.omur -= dt; f.hazir = Math.max(0, f.hazir - dt);
    let patladi = false;
    if (f.hazir <= 0) {
      for (const d of dusmanlar) {
        if (d.s.hp > 0 && !d.dost && Math.hypot(d.s.x - f.x, d.s.z - f.z) < AYAR.ficiYaricap + (d.s.tip === 'boss' ? 4 : 0)) {
          patladi = true;
          const onceki = d.s.hp;
          const mayinDmg = hasarSapma(AYAR.ficiHasar);
          const bitti = hasarVer(d.s, mayinDmg);
          filoHasariSay(d, Math.round(onceki - d.s.hp));
          yerelNpcSaldiriUyar(d);
          d.can.ciz(d.s.hp / d.s.maxHp); fx.parla(d.mesh, .22);
          hasarEkrana(`MAYIN -${mayinDmg}`, d.s.x, d.mesh.position.y + 18, d.s.z, { renk: '#ff7840' });
          vurusCross(d.s.x, d.mesh.position.y + 5, d.s.z, 'kritik');
          if (bitti && onceki > 0) batti(d);
        }
      }
    }
    if (patladi || f.omur <= 0) {
      if (patladi) { fx.patlama({ x: f.x, y: 1, z: f.z }, T, 2.3); ses.isabet(sesG(f.x, f.z)); sarsit(.7, .25); }
      S.remove(f.mesh); ficiKaynakTemizle(f.mesh); ficilar.splice(i, 1);
    }
  }

  // Suda Yüzen Ganimet Sandıkları (ekran dışındakiler gizli & 0 animasyon)
  for (let i = sandiklar.length - 1; i >= 0; i--) {
    const s = sandiklar[i];
    s.omur -= dt;
    if (s.cekiliyor) {
      const dx = oyuncu.x - s.x, dz = oyuncu.z - s.z, dist = Math.hypot(dx, dz) || 1;
      s.x += (dx / dist) * 46 * dt; s.z += (dz / dist) * 46 * dt;
    }
    const gor = dunyaGorunurTest(s.x, s.z);
    s.mesh.visible = gor;
    if (gor) {
      s.mesh.position.set(s.x, dalga(s.x, s.z, T) + .25 + Math.sin(T * 3 + i) * .25, s.z);
      s.mesh.rotation.y += dt * 1.1;
      if (s.mesh.userData.halka) s.mesh.userData.halka.scale.setScalar(1 + .15 * Math.sin(T * 5 + i));
    }
    if (!s.sunucuId && oyuncu.hp > 0 && Math.hypot(s.x - oyuncu.x, s.z - oyuncu.z) < 12) {
      sandikTopla(i); continue;
    }
    if (!s.sunucuId && s.omur <= 0) { S.remove(s.mesh); sandiklar.splice(i, 1); }
  }

  // düşmanlar (Online AOI + Ekran İçi Tam Animasyon / Dışı Sıfır Animasyon + Sıfır Gecikmeli Ön-Hazırlama!)
  const sunucuK = 1 - Math.exp(-10.0 * dt);
  const turnK = 1 - Math.exp(-6.0 * dt);
  const batisFrenK = Math.exp(-3.2 * dt);
  const batisDonusK = Math.exp(-4.0 * dt);
  kuleGorsel.kareBasi();
  for (const d of dusmanlar) {
    const s = d.s;
    if (d.kule) { kuleKare(d, dt, dunyaGorunurTest); continue; }
    if (d.kervanMi) {
      if (s.hp <= 0) {
        s.dead = (s.dead || 0) + dt;
        if (s.v > 0.15) {
          s.v *= batisFrenK;
          s.x += Math.cos(s.h) * s.v * dt;
          s.z -= Math.sin(s.h) * s.v * dt;
        } else {
          s.v = 0;
        }
        s.turn = (s.turn || 0) * batisDonusK;
      }
    } else if (ag.bagli) {
      if (!d.aoiAktif) {
        if (d.mesh.visible) {
          d.mesh.visible = d.halka.visible = d.can.s.visible = d.kalkan.m.visible = false;
          d.can.guncelle(s.hp / s.maxHp, 0);
          fx.kurdeleGizle(s);
        }
        continue;
      }
      if (s.saldiriSure > 0) s.saldiriSure = Math.max(0, s.saldiriSure - dt);
      if (s.hp > 0) {
        if ((d.paketYas || 0) < 0.18) {
          d.paketYas = (d.paketYas || 0) + dt;
          if (d.tOmega) d.th += d.tOmega * dt * 0.55;
          d.tx += Math.cos(d.th) * (d.tv || 0) * dt;
          d.tz -= Math.sin(d.th) * (d.tv || 0) * dt;
        }
        s.x += (d.tx - s.x) * sunucuK;
        s.z += (d.tz - s.z) * sunucuK;
        const dh = Math.atan2(Math.sin(d.th - s.h), Math.cos(d.th - s.h));
        const dStep = dh * sunucuK;
        s.h += dStep;
        s.turn = (s.turn || 0) + (dStep / Math.max(.004, dt) - (s.turn || 0)) * turnK;
        s.v += ((d.tv || 0) - s.v) * sunucuK;
      } else {
        // Batış sırasında 20 Hz donma yerine her kare akıcı batış & sönümlenen süzülüş
        s.dead = (s.dead || 0) + dt;
        if (s.v > 0.15) {
          s.v *= batisFrenK;
          s.x += Math.cos(s.h) * s.v * dt;
          s.z -= Math.sin(s.h) * s.v * dt;
        } else {
          s.v = 0;
        }
        s.turn = (s.turn || 0) * batisDonusK;
      }
    } else if (d.refakat) {
      yerelRefakatAdim(d, dt);
    } else {
      const rRakip = yerelNpcHedefi(d);
      s.goz = oyuncu;
      s.rakipKilit = (s.saldiriSure || 0) > 0;
      // Savunma modundaki gemi yalnız vurulunca ateş açar
      s.ateskesHedef = s.savunmaModu ? (s.saldiriSure || 0) <= 0 : !aileNpcAtesAcabilirMi(d.aileId || '', profil.veri.aileItibar, s.saldiriSure || 0);
      const onceki = s.hp, istek = dusmanAdim(s, rRakip ? rRakip.s : oyuncu, dt, Math.random, dusmanlar);
      if (s.sonYanma > 0) {
        hasarEkrana(`🔥 -${s.sonYanma}`, s.x, d.mesh.position.y + 16, s.z, { renk: '#ff8a38' });
        if (s.hp === 0 && onceki > 0) batti(d);
      }
      if (s.hp > 0 && istek) {
        for (const B of istek) {
          B.hedefTip = rRakip ? 'npc' : 'oyuncu';
          B.hedefId = rRakip ? rRakip.id : 'yerel_oyuncu';
        }
        gulleEkle(istek, d.mesh.position.y + 2.2, d);
      }
      if (s.dirildi) {
        s.dirildi = false;
        d.oyuncuVurduT = undefined;
        d.refakatRakip = null;
        d.can.ciz(1);
        if (d.ruhEfekt) {
          d.ruhEfekt.ucanHollandaliCikisBaslat(d.ruhKayit, d.ruhKontur);
          ses.ruhGemiCikis?.(sesG(s.x, s.z), (d.kademe || 1) >= 2 || d.s.tip === 'boss');
        }
      }
      if (s.fitilBasladi) { s.fitilBasladi = false; ses.fitil(sesG(s.x, s.z)); }
    }

    aileIsareti(d);
    const canliVeyaBatik = d.ruhEfekt
      ? (s.hp > 0 || s.dead < 7.8 || d.ruhEfekt.sekans.mod !== 'yuzey')
      : (s.hp > 0 || s.dead < 3.25);
    const ekranda = canliVeyaBatik && dunyaGorunurTest(s.x, s.z) && aoiGorunurTest(s.x, s.z);
    if (!ekranda) {
      // Ön-hazırlama kuşağı: konum canlı tutulur ama 3D animasyon, köpük izi, yangın ve etiket tamamen kapalı!
      d.mesh.visible = d.halka.visible = d.can.s.visible = d.kalkan.m.visible = false;
      if (d.ruhKontur) d.ruhKontur.grup.visible = false;
      d.can.guncelle(s.hp / s.maxHp, 0);
      fx.kurdeleGizle(s);
      continue;
    }

    d.mesh.visible = true;
    if (s.fitil > 0 && s.fitil <= AYAR.fitilSure && s.hp > 0 && s.tip !== 'kraken' && !d.ruhEfekt) {
      const hx = Math.cos(s.h), hz = -Math.sin(s.h), sx = Math.sin(s.h), sz = Math.cos(s.h), hedef = (d.hedefId && hedefKonumBul(d.hedefTip, d.hedefId)) || oyuncu, sg = Math.sign((hedef.x - s.x) * sx + (hedef.z - s.z) * sz) || 1, k = 1 - s.fitil / AYAR.fitilSure;
      // Fitiller borda boyunca 5 gerçek namluda yanar; gülle ve alev bu beşten birinden çıkar
      if (!d.fitilYaniyor) { d.fitilYaniyor = true; d.atesTopu = Math.floor(Math.random() * 5) / 4; }
      for (let j = 0; j < 5; j++) {
        if (namluUcu(d.mesh, s, sg, j / 4, 0, p3)) fx.fitil(p3.x, p3.y, p3.z, k, hx * s.v, hz * s.v);
      }
    } else d.fitilYaniyor = false;
    if (d.parcalandi && s.hp > 0) d.parcalandi = false; // yeniden doğdu
    if (s.tip !== 'kraken' && canliVeyaBatik && !d.parcalandi && !d.ruhEfekt) { fx.yangin(d.mesh, (s.hp / s.maxHp) * 100, dt); hasarG.gemi(d.mesh, s.hp / s.maxHp, dt); }
    let eh = 0;
    if (d.ruhEfekt) {
      const sk = d.ruhEfekt.sekans;
      const gorunmeli = sk.mod !== 'kayip' && !(sk.mod === 'cikis' && sk.t < 1.90);
      if (gorunmeli) eh = gemiPoz(d.mesh, s, T, false, dt);
      else d.mesh.visible = false;
      d.ruhEfekt.guncelle(dt, T, d.ruhKayit, d.ruhKontur);
      d.ruhKontur.guncelle(dt, T, d.mesh, d.mesh.visible);
      if (sk.kameraSarsinti > 0.05 && Math.hypot(s.x - oyuncu.x, s.z - oyuncu.z) < 250) {
        sarsit(sk.kameraSarsinti * 0.65, 0.24);
        sk.kameraSarsinti = 0;
      }
    } else {
      eh = s.tip === 'kraken' ? krakenPoz(d.mesh, s, T) : gemiPoz(d.mesh, s, T, false, dt);
      if (d.parcalandi) d.mesh.visible = false; // V4.1: gemi parçalarına ayrıldı, gövde parçalar olarak batıyor
      else if (s.tip !== 'kraken') fx.gemiSuIzi(s, eh, T, fr, false, dt, d.mesh.userData?.boyC || 1);
    }
    const ruhGizli = !!(d.ruhEfekt && (!d.mesh.visible || d.ruhEfekt.sekans.gorunurluk < 0.35));
    const kilitBu = d === isaretDusman;
    d.halka.visible = s.hp > 0 && !ruhGizli && !kilitBu && !env.acik && !tersane.acik;
    d.can.s.visible = s.hp > 0 && !ruhGizli && !env.acik && !tersane.acik && plakaSis(d.can, s.x, s.z, oyuncu);
    d.halka.position.set(s.x, eh + .75, s.z);
    if (s.tip === 'kraken') canBariOturt(d.can, s.x, eh, s.z, 13.5); else canBariGemiye(d.can, d.mesh);
    d.can.guncelle(s.hp / s.maxHp, dt, { kalkanOran: s.sh / AYAR.kalkanSure, kilitli: kilitBu, t: T });
    const bazHalka = s.tip === 'kraken' ? 1 : (s.gemiOlcek || 1);
    d.halka.scale.setScalar(bazHalka * (d === ustundekiDusman ? 1.16 + 0.05 * Math.sin(T * 10) : 1));
    if (kilitBu) isaret.kilitGoster(d, eh, T, spaceSaldiriAktif || otoSaldiriHedef === d);
    d.kalkan.guncelle(s, eh, T, dt);
  }
  kuleGorsel.kareSonu();

  // Çevrimiçi gerçek kaptanlar (380m AOI ön-hazırlama → sis sınırından 0ms gecikmesiz çıkış; ekran dışı 0 animasyon!)
  const oyK = 1 - Math.exp(-10.0 * dt);
  let gorunurKaptanDegisti = false;
  for (const u of uzakOyuncular.values()) {
    if (!u.aoiAktif) continue;
    const s = u.s;
    if (s.saldiriSure > 0) s.saldiriSure = Math.max(0, s.saldiriSure - dt);
    if (s.hp > 0) {
      if ((u.paketYas || 0) < 0.18) {
        u.paketYas = (u.paketYas || 0) + dt;
        if (u.tOmega) u.th += u.tOmega * dt * 0.55;
        u.tx += Math.cos(u.th) * (u.tv || 0) * dt;
        u.tz -= Math.sin(u.th) * (u.tv || 0) * dt;
      }
      s.x += (u.tx - s.x) * oyK;
      s.z += (u.tz - s.z) * oyK;
      const dh = Math.atan2(Math.sin(u.th - s.h), Math.cos(u.th - s.h));
      const dStep = dh * oyK;
      s.h += dStep;
      s.turn = (s.turn || 0) + (dStep / Math.max(.004, dt) - (s.turn || 0)) * turnK;
      s.v += ((u.tv || 0) - s.v) * oyK;
    } else {
      s.dead = (s.dead || 0) + dt;
      if (s.v > 0.15) {
        s.v *= batisFrenK;
        s.x += Math.cos(s.h) * s.v * dt;
        s.z -= Math.sin(s.h) * s.v * dt;
      } else {
        s.v = 0;
      }
      s.turn = (s.turn || 0) * batisDonusK;
    }
    const canli = s.hp > 0;
    const gorunur = (canli || s.dead < 3.25) && dunyaGorunurTest(s.x, s.z) && aoiGorunurTest(s.x, s.z);
    if (!gorunur) {
      // Ön-hazırlama bölgesi: yalnız 4 skaler konum güncel; yelken, dalga, iz, can barı kapalı (0 GPU/CPU!)
      if (u.mesh.visible) {
        u.mesh.visible = u.halka.visible = u.can.s.visible = u.kalkan.m.visible = false;
        u.can.guncelle(s.hp / (s.maxHp || 100), 0);
        fx.kurdeleGizle(s);
        gorunurKaptanDegisti = true;
      }
      continue;
    }
    if (canli) s.open += ((s.v > 1.2 ? 1 : .45) - (s.open ?? .5)) * Math.min(1, dt * 2.4);
    const uh = gemiPoz(u.mesh, s, T, false, dt);
    if (u.mesh.userData.gemiObj) yelkenGuncelle(u.mesh.userData.gemiObj, s, T, fr);
    hasarG.gemi(u.mesh, s.hp / (s.maxHp || 100), dt, .4);
    fx.gemiSuIzi(s, uh, T, fr, false, dt, u.mesh.userData?.boyC || 1);
    if (!u.mesh.visible) gorunurKaptanDegisti = true;
    u.mesh.visible = true;
    const kilitOy = u === isaretDusman;
    u.halka.visible = canli && !kilitOy && !env.acik && !tersane.acik;
    u.can.s.visible = canli && !env.acik && !tersane.acik && plakaSis(u.can, s.x, s.z, oyuncu);
    u.halka.position.set(s.x, uh + .75, s.z);
    u.halka.scale.setScalar((s.gemiOlcek || 1) * (u === ustundekiDusman ? 1.16 + 0.05 * Math.sin(T * 10) : 1));
    canBariGemiye(u.can, u.mesh);
    u.can.guncelle(s.hp / (s.maxHp || 100), dt, { kalkanOran: s.sh / AYAR.kalkanSure, kilitli: kilitOy, t: T });
    if (kilitOy) isaret.kilitGoster(u, uh, T, spaceSaldiriAktif || otoSaldiriHedef === u);
    u.kalkan.guncelle(s, uh, T, dt);
  }
  if (gorunurKaptanDegisti) grupPanelCiz();
  if (!isaretDusman || isaretDusman.s.hp <= 0) isaret.kilitGoster(null, 0, T);
  npcBalonlarGuncelle(dt);
  gorevVerici.guncelle();
  if (fr % 15 === 0) { haritaGoreviAdim(); gorevSirasi.guncelle(); }
  kralKatiliLonca.adim();
  ticaretSistemi?.adim?.(T, dt);
  if (fr % 20 === 0) { yerelRefakatEslestir(); korsanSozuAdim(); }
  if (T - adaSnT >= 1) { adaSnT = T; yerelAdaAdim(); fetihKutuGuncelle(); binaResimleri(); }
  if (T - filoVergiT >= 10) { filoVergiT = T; filoPanel.gunlukAdim(); }

  // dünya, efektler, kamera, mini-harita + Buz Geçidi fiziksel geçiş kontrolü
  // Haritalar arası yol kenarlardır (yükle de); geçit halkası yalnız Ruh Ağacı Koyu'nda açılır
  const gecitAcik = aktifHaritaId === 'ruh';
  kenarBtnAdim(gecitBeklemeT <= 0);
  if (gecitBeklemeT > 0) gecitBeklemeT = Math.max(0, gecitBeklemeT - dt);
  else if (oyuncu.hp > 0) {
    const bg = haritaBul(aktifHaritaId).buzGecidi;
    const hedefH = bg?.hedefHarita;
    const bgGiris = bg && hedefH
      ? profil.haritaGiris(hedefH, testKuzeyAcik)
      : null;
    if (bg && gecitAcik && bgGiris?.acik && Math.hypot(oyuncu.x - bg.x, oyuncu.z - bg.z) < (bg.r || 32)) {
      haritaGecis(hedefH);
    }
  }
  const _ptFx0 = performance.now();
  _pFizikMs = _ptFx0 - _pt0;
  const v41K = v41.guncelle(dt, T); // V4.1 sinematik an: yalnız efektler kısa ağır çekime geçer (simülasyon değil)
  fx.guncelle(dt * v41K, T, gorunurTest); ofx.guncelle(dt * v41K, dt); firtinaFx.guncelle(dt); havaiFx.guncelle(); korFx.guncelle(dt, T); batisSu.guncelle(dt * v41K, T); patlamaSu?.guncelle(patlamaSuT += dt * v41K); isaret.halkaBatchGuncelle?.(T); hasarG.guncelle(T); zipkinFx.guncelle(dt);
  const _ptDun0 = performance.now();
  _pFxMs = _ptDun0 - _ptFx0;
  // Çevrimiçinde uzaktaki bossun canı gelmez (0 görünür); listede durması canlı demektir.
  gecisPerdesi.guncelle(dt);
  if (!_tamEkranUyku) kenarBulut.guncelle(T, aktifHaritaId, oyuncu.x, oyuncu.z, sisBas, sisBit, !ruhMu && abisOran < .35);
  dunya.guncelle(T, dt, oyuncu.x, oyuncu.z, C, sisBit, { tipiAktif: tipiDaralt, auroraAktif, gecitAcik, abisGorunurluk: 1 - abisOran, bossVar: map2Mi && dusmanlar.some(d => d.s.tip === 'boss' && (d.s.hp > 0 || (ag?.bagli && !d.aoiAktif))) });
  amazonAtmosfer.guncelle(dt, T, oyuncu.x, oyuncu.z, aktifHaritaId === 'map1' || (aktifHaritaId === 'map3' && tutulma.aktif), yakinlik / 337.5, aktifHaritaId === 'map1');
  if (!_tamEkranUyku) santoriniAtmosfer.guncelle(dt, T, oyuncu.x, oyuncu.z, map3Mi);
  ses.ruhAmbiyansGuncelle?.(ruhMu, dt, ruhGerilimOran);
  if (ruhMu) {
    ruhAtmosfer.guncelle(T, oyuncu.x, oyuncu.z);
    ruhAdaRuhu.guncelle(T, oyuncu.x, oyuncu.z);
    ruhOyuncuKontur.guncelle(dt, T, ana.grup, oyuncu.hp > 0);
    ruhDeniz.gemiYansimaYaz(0, oyuncu.x, oyuncu.z, oyuncu.gemiOlcek || 1, oyuncu.hp > 0);
    let rSlot = 1;
    for (let i = 0; i < dusmanlar.length && rSlot < 6; i++) {
      const dn = dusmanlar[i];
      if (!dn.mesh.visible) continue;
      ruhDeniz.gemiYansimaYaz(rSlot++, dn.s.x, dn.s.z, dn.s.gemiOlcek || 1.3, true);
    }
    while (rSlot < 6) ruhDeniz.gemiYansimaYaz(rSlot++, 0, 0, 1, false);
  } else if (ruhOyuncuKontur.grup.visible) {
    ruhOyuncuKontur.grup.visible = false;
  }
  {
    const tb = aktifHaritaId === 'map3' && bossDusman && bossDusman.id === 'gunes_tutulmasi_boss' ? bossDusman : null;
    const tutBossVar = !!tb && tb.s.hp > 0;
    if (tutBossVar && !tutulmaBossOnceki) tutulma.basla();
    else if (!tutBossVar && tutulmaBossOnceki) tutulma.bitir(!!tb && tb.s.hp <= 0);
    tutulmaBossOnceki = tutBossVar;
    tutulma.guncelle(dt, T);
    if (tutulma.bossGizli && tb) tb.mesh.visible = tb.halka.visible = tb.can.s.visible = tb.kalkan.m.visible = false;
    bossKor.guncelle(dt, T, tb ? tb.mesh : null, tutBossVar);
    amaKareOrt += (Math.min(dt, .1) - amaKareOrt) * .03;
    const amaYananMax = amaKareOrt > 1 / 40 ? AMA_YANAN_ZAYIF : AMA_YANAN_MAX;
    if (tutBossVar && tb.mesh.visible && amaYananlar.size < amaYananMax) {
      for (const d of dusmanlar) {
        if (d === tb || d.kule || amaYananlar.has(d) || !(d.s.hp > 0) || !d.mesh?.visible) continue;
        if (Math.hypot(d.s.x - tb.s.x, d.s.z - tb.s.z) > AMA_YAYILMA_R) continue;
        amaYananlar.set(d, bossKorKur(S, { kivilcim: 60 }));
        if (amaYananlar.size >= amaYananMax) break;
      }
    }
    for (const [d, kor] of amaYananlar) {
      const yaniyor = tutBossVar && d.s.hp > 0 && dusmanlar.includes(d);
      kor.guncelle(dt, T, d.mesh, yaniyor);
      if (!yaniyor && kor.guc < .01) { kor.birak(true); amaYananlar.delete(d); }
    }
  }
  if (!_tamEkranUyku) deniz.guncelle(T, C, oyuncu.x, oyuncu.z, sisBas, sisBit, { map2Mi, map3Mi, ruhMu, camMu, baharatMu, karayipMi, cinMi, endulusMu, avustralyaMi, misirMi, japonyaMi, afrikaMi, sibiryaMi, kanadaMi, musonMu, amazonMu: aktifHaritaId === 'map1', tipiAktif: tipiDaralt, dt });
  av.adim(dt); if (!_tamEkranUyku) { canliSurusu.guncelle(aktifHaritaId, dt, T, R.domElement.height, oyuncu, dusmanlar, uzakOyuncular); av.ciz(dt, T, fare); }
  const kamVx = (!env.acik && !tersane.acik && !bogulmus.aktif && oyuncu.hp > 0) ? Math.cos(oyuncu.h) * (oyuncu.v || 0) : 0;
  const kamVz = (!env.acik && !tersane.acik && !bogulmus.aktif && oyuncu.hp > 0) ? -Math.sin(oyuncu.h) * (oyuncu.v || 0) : 0;
  if (binmeAni && oyuncu.hp < binmeHp - 1) binmeAni.gec(); // saldırı altında an kısa kesilir
  const binmeYakin = binmeAni ? 1 - .5 * binmeAni.guncelle(dt) : 1;
  kameraTakip(oyuncu.x, oyuncu.z, bogulmus.kameraGorus(yakinlik * kameraCarpani() * binmeYakin), dt, 0, 0, kamVx, kamVz, bogulmus.kameraAzimut);
  bogulmus.kare(dt, T, !!ag?.bagli);
  const _ptHud0 = performance.now();
  _pDunyaMs = _ptHud0 - _ptDun0;
  buzEtki(oyuncu);
  yetGuncelle();
  aaaCanHudGuncelle(dt);
  if (!_tamEkranUyku && fr % 2 === 0) yonOklari();
  // Mini harita: yalnız istemcide, zaten gelen AOI verisinden çizilir (sunucuya 0 paket). FPS'ten bağımsız 10 Hz; sekme gizliyken çizmez.
  if (T - mhSonT >= 0.1 && !document.hidden && !_tamEkranUyku) { mhSonT = T; miniharita.ciz({ oyuncu, hedef, dusmanlar, sandiklar, ficilar, uzakOyuncular, t: T, gorusYaricap: sisBas, tipiAktif: tipiDaralt, gecitAcik, benimFiloKisaltma: filoPanel.filoKisaltma, filoIsaretler: filoPanel.aktifIsaretlerAl() }); }
  if (bildirimSure > 0) bildirimSure -= dt;
  fpsOrt += ((1 / Math.max(.004, dt)) - fpsOrt) * .08;
  if (fr % 8 === 0) {
    bossSayacUiGuncelle();
    // Sol Üst SPACE Barına Bağlı Aktif Etkiler Şeridi (Top Pasifleri, Savaş Etkileri & Yetenek Buffları)
    const buffSeritEl = _buffSeritEl || (_buffSeritEl = document.getElementById('buff-serit'));
    if (buffSeritEl) {
      const sk = oyuncu.sk || {};
      const gr = oyuncu.bordaStat?.gruplar;
      const ogeler = _buffOgeler;
      ogeler.length = 0;
      const etkiIkon = (tur, renk) => {
        if (tur === 'har') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2.8C15.8 7 18.5 10.6 18.5 14.3A6.5 6.5 0 1 1 5.5 14.3C5.5 10.6 8.2 7 12 2.8Z" fill="${renk}33" stroke="${renk}" stroke-width="1.8"/><path d="M12 9.5C13.8 11.6 14.8 13.2 14.8 14.8A2.8 2.8 0 1 1 9.2 14.8C9.2 13.2 10.2 11.6 12 9.5Z" fill="${renk}"/></svg>`;
        if (tur === 'kiyamet') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5.5" fill="${renk}33" stroke="${renk}" stroke-width="1.8"/><path d="M12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5M5.3 5.3L7.5 7.5M16.5 16.5L18.7 18.7M18.7 5.3L16.5 7.5M7.5 16.5L5.3 18.7" stroke="${renk}" stroke-width="1.7" stroke-linecap="round"/></svg>`;
        if (tur === 'abis') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M3 10.5Q7.5 6.5 12 10.5T21 10.5" stroke="${renk}" stroke-width="1.9" stroke-linecap="round"/><path d="M3 15.5Q7.5 11.5 12 15.5T21 15.5" stroke="${renk}" stroke-width="1.6" stroke-linecap="round" opacity=".78"/></svg>`;
        if (tur === 'barut') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3L14.5 9.2L21 9.8L16 14L17.6 20.4L12 17L6.4 20.4L8 14L3 9.8L9.5 9.2Z" fill="${renk}30" stroke="${renk}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
        if (tur === 'kalkan') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3L19 6V12.2C19 16.6 15.8 19.6 12 21C8.2 19.6 5 16.6 5 12.2V6L12 3Z" fill="${renk}2e" stroke="${renk}" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
        if (tur === 'tamir') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M10 4H14V10H20V14H14V20H10V14H4V10H10V4Z" fill="${renk}30" stroke="${renk}" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
        if (tur === 'hiz') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 9H15.5A2.5 2.5 0 1 0 13 6.5M3 13.5H18.5A2.5 2.5 0 1 1 16 16M5 18H12" stroke="${renk}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
        if (tur === 'buz') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4" stroke="${renk}" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="2.6" fill="${renk}"/></svg>`;
        if (tur === 'yangin') return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12.5 2.5C13 6.5 18 9 18 14.5A6 6 0 0 1 6 14.5C6 11.5 7.5 10 8.5 8C9.5 9.5 10 10 10.5 11C12 8.5 12.8 6 12.5 2.5Z" fill="${renk}2e" stroke="${renk}" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 13.5C13.4 15 14 15.9 14 17.2A2 2 0 0 1 10 17.2C10 15.9 11 15 12 13.5Z" fill="${renk}"/></svg>`;
        return skillIkonHTML(tur, renk, 20);
      };

      // 1) Kızıl Har Aktif Etkisi (30 sn saldırı olmazsa boşalmaya başlar)
      if ((gr?.gazap?.adet || 0) > 0 && (oyuncu.harVurus || 0) > 0) {
        const esik = Math.max(100, Math.round(gr.gazap.pasifEsik || oyuncu.harEsik || 400));
        const oran = Math.max(0, Math.min(1, (oyuncu.harVurus || 0) / esik));
        const maxBonus = gr.gazap.pasifDeger || 5;
        const aktifBonus = (maxBonus * oran).toFixed(1).replace(/\.0$/, '');
        const doluMu = oran >= 0.995;
        const gecen = Math.min(oyuncu.harSonAtisSure ?? 99, oyuncu.sonAtisSure ?? 99);
        const kalan = Math.max(0, Math.ceil(30 - gecen));
        const sureTxt = gecen >= 30 ? 'AZALIR' : gecen >= 1.5 ? `${kalan}s` : (doluMu ? 'DOLU' : `%${Math.round(oran * 100)}`);
        ogeler.push({
          id: 'har', ozel: true, renk: doluMu ? '#ffe284' : '#f0525e', hazir: doluMu,
          istif: `+%${aktifBonus}`, sure: sureTxt,
          ipucu: `Kızıl Har: +%${aktifBonus} Salvo Hasarı (30 sn saldırı olmazsa azalır)`
        });
      }
      // 2) Kıyamet Topu Salvo Yükü (3/4 = Sonraki salvo Kıyamet Patlaması!)
      if ((gr?.kiyamet?.adet || 0) > 0 && (oyuncu.kiyametSayac || 0) > 0 && (oyuncu.kiyametSayac || 0) < 4) {
        const hazir = oyuncu.kiyametSayac === 3;
        ogeler.push({
          id: 'kiyamet', ozel: true, renk: hazir ? '#ffe078' : '#ff9248', hazir,
          istif: `${oyuncu.kiyametSayac}/4`, sure: hazir ? 'HAZIR' : 'YÜK',
          ipucu: hazir ? 'Kıyamet Patlaması Hazır: Bir sonraki salvoda dev kor darbesi!' : `Kıyamet Yükü (${oyuncu.kiyametSayac}/4 salvo)`
        });
      }
      // 3) Ruh Yankısı Salvo Yükü (2/3 = Sonraki salvo Ruh Yankısı!)
      if ((gr?.abis?.adet || 0) > 0 && (oyuncu.abisSayac || 0) > 0 && (oyuncu.abisSayac || 0) < 3) {
        const hazir = oyuncu.abisSayac === 2;
        ogeler.push({
          id: 'abis', ozel: true, renk: hazir ? '#9ef2ff' : '#67d8f0', hazir,
          istif: `${oyuncu.abisSayac}/3`, sure: hazir ? 'HAZIR' : 'YANKI',
          ipucu: hazir ? 'Ruh Yankısı Hazır: Bir sonraki salvoda ikinci hayalet darbe!' : `Ruh Yankısı Yükü (${oyuncu.abisSayac}/3 salvo)`
        });
      }
      // 4) Kara Barut, Kalkan, Tamir, Hız ve Buz Yavaşlatması
      if (profil.veri.barutAktif && (profil.veri.cephane.barut || 0) > 0) {
        ogeler.push({ id: 'barut', ozel: true, renk: '#ffb866', istif: '+%6', sure: 'BARUT', ipucu: 'Kara Barut Aktif: +%6 Salvo Hasarı' });
      }
      if ((oyuncu.sh || 0) > 0) {
        ogeler.push({ id: 'kalkan', ozel: true, renk: '#6be6ff', istif: 'KORU', sure: `${oyuncu.sh.toFixed(1)}s`, ipucu: 'Kalkan Aktif' });
      }
      if ((oyuncu.tamir || 0) > 0) {
        ogeler.push({ id: 'tamir', ozel: true, renk: '#6effb8', istif: '+CAN', sure: `${oyuncu.tamir.toFixed(1)}s`, ipucu: 'Gemi Tamiri Aktif' });
      }
      if ((oyuncu.hizSure || 0) > 0) {
        ogeler.push({ id: 'hiz', ozel: true, renk: '#f5d27a', istif: '+HIZ', sure: `${oyuncu.hizSure.toFixed(1)}s`, ipucu: 'Rüzgâr Hızlanması Aktif' });
      }
      if ((oyuncu.yavasSure || 0) > 0) {
        ogeler.push({ id: 'buz', ozel: true, renk: '#8ceeff', istif: '-%32', sure: `${oyuncu.yavasSure.toFixed(1)}s`, ipucu: 'Buz Yavaşlatması: Seyir hızı geçici olarak düştü' });
      }
      if ((oyuncu.yanmaSure || 0) > 0) {
        ogeler.push({ id: 'yangin', ozel: true, renk: '#ff8a3c', istif: 'YANGIN', sure: `${oyuncu.yanmaSure.toFixed(1)}s`, ipucu: 'Kor Güllesi: ateş sönene kadar gemi tamir edilemez' });
      }
      // 5) Kaptanlık Kodeksi Yetenek Buffları
      if ((oyuncu.gazapIstif || 0) > 0 && (oyuncu.gazapSure || 0) > 0) {
        const kYuz = ((oyuncu.gazapIstif || 0) * (sk.gazapKritikBasi || 0)).toFixed(1);
        ogeler.push({ id: 'I-3', renk: '#ff6b4a', istif: `${oyuncu.gazapIstif}×`, sure: `${Math.ceil(oyuncu.gazapSure)}s`, ipucu: `Korsan Gazabı: +%${kYuz} Kritik` });
      }
      if ((oyuncu.sonBordaSure || 0) > 0 && (sk.ikizBordaHasar || 0) > 0) {
        ogeler.push({ id: 'I-4', renk: '#ff9658', istif: '2×', sure: `${Math.ceil(oyuncu.sonBordaSure)}s`, ipucu: 'İkiz Borda Dansı Hazır' });
      }
      if ((oyuncu.firtinaSure || 0) > 0) {
        ogeler.push({ id: 'II-6', renk: '#f5b841', istif: '★', sure: `${oyuncu.firtinaSure.toFixed(1)}s`, ipucu: 'Dokuz Kuyruklu Fırtına (+%24 Hız)' });
      }
      if ((oyuncu.sonSancakSure || 0) > 0) {
        ogeler.push({ id: 'III-5', renk: '#5ee6a0', istif: 'KORU', sure: `${oyuncu.sonSancakSure.toFixed(1)}s`, ipucu: 'Son Sancak Direnişi Aktif' });
      }
      if (oyuncu.armadaHazir && sk.muhur === 'III-6') {
        ogeler.push({ id: 'III-6', renk: '#5ee6a0', hazir: true, istif: '★', sure: 'HAZIR', ipucu: 'Ölümsüz Armada Darbesi Hazır' });
      }
      if ((oyuncu.hp || 0) > 0 && (oyuncu.hp || 0) <= (oyuncu.maxHp || 750) * 0.40 && (sk.canCalmaDusukCan || 0) > 0) {
        ogeler.push({ id: 'III-2', renk: '#ff6470', istif: `%${sk.canCalmaDusukCan}`, sure: '<%40', ipucu: `Kanlı Güverte Aktif (%${sk.canCalmaDusukCan} Can Çalma)` });
      }
      if (oyuncu.yalnizKurtAktif && (oyuncu.yalnizKurtBitisMs || 0) > Date.now() && (sk.yalnizKurtAzalt || 0) > 0) {
        const engelYuzde = Math.round(sk.yalnizKurtAzalt * 100);
        ogeler.push({ id: 'III-3', renk: '#5ee6a0', istif: `+%${engelYuzde}`, sure: '2+ RAKİP', ipucu: `Yalnız Kurt Siperi (+%${engelYuzde} Hasar Engelleme)` });
      }
      if ((oyuncu.fermanIstif || 0) > 0 && sk.muhur === 'IV-6') {
        ogeler.push({ id: 'IV-6', renk: '#68d8ff', istif: `${oyuncu.fermanIstif}/5`, sure: 'ZİRVE', ipucu: 'Altın Şelale Kara Fermanı' });
      }
      const yapiImza = ogeler.length ? ogeler.map(o => `${o.id}:${o.renk}:${o.hazir ? 1 : 0}`).join('|') : '';
      if ((buffSeritEl.dataset.yapi || '') !== yapiImza) {
        buffSeritEl.dataset.yapi = yapiImza;
        buffSeritEl.innerHTML = ogeler.length ? `
          <span class="buff-baslik">Aktif Etkiler</span>
          <div class="buff-satir">
            ${ogeler.map(o => `
              <div class="buff-kutu${o.hazir ? ' hazir' : ''}" style="--b-renk:${o.renk}" title="${o.ipucu}">
                ${o.ozel ? etkiIkon(o.id, o.renk) : skillIkonHTML(o.id, o.renk, 20)}
                <span class="buff-sure">${o.sure}</span>
                <span class="buff-istif">${o.istif}</span>
              </div>
            `).join('')}
          </div>
        ` : '';
        buffSeritEl._kutular = ogeler.length ? [...buffSeritEl.querySelectorAll('.buff-kutu')].map(el => ({
          el, sureEl: el.querySelector('.buff-sure'), istifEl: el.querySelector('.buff-istif'),
          sure: '', istif: '', ipucu: ''
        })) : null;
      }
      const kutular = buffSeritEl._kutular;
      if (kutular && kutular.length === ogeler.length) {
        for (let bi = 0; bi < ogeler.length; bi++) {
          const o = ogeler[bi], k = kutular[bi];
          if (k.sure !== o.sure && k.sureEl) { k.sure = o.sure; k.sureEl.textContent = o.sure; }
          if (k.istif !== o.istif && k.istifEl) { k.istif = o.istif; k.istifEl.textContent = o.istif; }
          if (k.ipucu !== o.ipucu) { k.ipucu = o.ipucu; k.el.title = o.ipucu; }
        }
      }
    }
    // +1.000 Sempati Dost Kale Sığınağı Hızlı Tamiri (çevrimiçi modda sunucu yetkilidir; çevrimdışı yerel tamir +55 HP/sn)
    const dostKale = !ag?.bagli ? dostKaleSiginakMi(oyuncu.x, oyuncu.z, profil.veri.aileItibar, aktifHaritaId) : null;
    if (dostKale && oyuncu.hp > 0 && oyuncu.hp < oyuncu.maxHp && (oyuncu.sonHasarSure ?? 99) >= 5 && (oyuncu.sonAtisSure ?? 99) >= 5) {
      oyuncu.hp = Math.min(oyuncu.maxHp, oyuncu.hp + 55 * dt);
      oyuncuG.can.ciz(oyuncu.hp / oyuncu.maxHp);
    }
    // Liman ücretsiz acil gülle ikmali (oyuncu gülle ve altını sıfırlarsa asla kilitlenmez; Kanunsuz hariç!)
    if (benLimanKorumadaMi() && (profil.veri.cephane.demir || 0) < 20 && (profil.veri.altin || 0) < 40) {
      profil.veri.cephane.demir = 50;
      profil.kaydet();
      ekonomiUiGuncelle();
    }
    if (benimGrupId && fr % 24 === 0) grupPanelCiz();
    const bolge = bolgeBilgisiBul(oyuncu.x, oyuncu.z, limanda);
    if (uiBolgeNam) {
      const nam = profil.veri.korsanNami || 0;
      let bTxt = '', bRenk = 'rgba(158,130,86,.58)';
      if (bolge.tip === 'liman') {
        bTxt = `⚓ ${bolge.ad} · ☠ Nam ${nam} (${korsanNamiUnvan(nam)})`;
        bRenk = 'rgba(114,255,184,.55)';
      } else if (bolge.tip === 'aile' && bolge.aile) {
        const kes = (profil.veri.aileKesilen?.[bolge.aile.id]) || 0;
        const dus = aileDusmanlikBilgi(kes);
        bTxt = `🏯 ${bolge.aile.ad} · ${dus.yildiz ? dus.yildiz + ' ' : ''}${dus.ad} · ☠ Nam ${nam}`;
        bRenk = bolge.aile.renkHex;
      } else {
        bTxt = `⚔ Açık Deniz · ☠ Nam ${nam} (${korsanNamiUnvan(nam)})`;
      }
      if (uiBolgeNam.dataset.txt !== bTxt) { uiBolgeNam.dataset.txt = bTxt; uiBolgeNam.textContent = bTxt; }
      if (uiBolgeNam.dataset.renk !== bRenk) { uiBolgeNam.dataset.renk = bRenk; uiBolgeNam.style.borderColor = bRenk; }
    }
    batisEkrani.guncelle(oyuncu.hp <= 0, HARITALAR[aktifHaritaId]?.ad || '', profil.veri.batirilan || 0, batiran);
    if (hud && hudKutu) {
      const uyariTxt = bildirimSure > 0 ? bildirim : '';
      hudKutu.style.display = uyariTxt ? '' : 'none';
      if (uyariTxt && hud.textContent !== uyariTxt) hud.textContent = uyariTxt;
    }
  }
  const _gpuT0 = performance.now();
  _pHudMs = _gpuT0 - _ptHud0;
  if (!_tamEkranUyku) { kenarBulut.resimCiz(R, C); korFx.E.tampon(R, C); ciz(limanSakin); }
  const _gpuT1 = performance.now();
  _pCizMs = _gpuT1 - _gpuT0;
  _perfCizMs += _pCizMs;
}

// Sağ üst performans sayacı (FPS · RAM · CPU · GPU — Zero-GC, 2 Hz DOM güncellemesi)
let _buffSeritEl = document.getElementById('buff-serit');
const _buffOgeler = [];
const _pfKutu = document.getElementById('perf-sayac');
let _pfHover = false;
_pfKutu?.addEventListener('mouseenter', () => { _pfHover = true; });
_pfKutu?.addEventListener('mouseleave', () => { _pfHover = false; });
const _pfFps = document.getElementById('pf-fps');
const _pfRam = document.getElementById('pf-ram');
const _pfCpu = document.getElementById('pf-cpu');
const _pfGpu = document.getElementById('pf-gpu');
const _glCtx = R.getContext ? R.getContext() : null;
const _gpuExt = (_glCtx && typeof WebGL2RenderingContext !== 'undefined' && _glCtx instanceof WebGL2RenderingContext)
  ? _glCtx.getExtension('EXT_disjoint_timer_query_webgl2') : null;
let _gpuSorgu = null, _gpuAktif = false, _gpuDonanimMs = -1;
let _perfKare = 0, _perfCpuMs = 0, _perfCizMs = 0, _perfSonMs = performance.now();

function _pfRenk(el, seviye) {
  if (!el) return;
  const cls = seviye === 2 ? 'pf-deger yuksek' : seviye === 1 ? 'pf-deger orta' : 'pf-deger';
  if (el.className !== cls) el.className = cls;
}

function _perfGuncelle(simdi) {
  const gecen = simdi - _perfSonMs;
  if (gecen < 500 || _perfKare <= 0) return;
  const n = _perfKare;
  const fps = Math.round((n * 1000) / gecen);
  const kareButce = gecen / n;
  const ortCpuMs = _perfCpuMs / n;
  const ortCizMs = _perfCizMs / n;
  const cpuYuzde = Math.min(100, Math.round((ortCpuMs / Math.max(1, kareButce)) * 100));
  const gpuMs = _gpuDonanimMs >= 0 ? _gpuDonanimMs : ortCizMs;
  const gpuYuzde = Math.min(100, Math.round((gpuMs / Math.max(1, kareButce)) * 100));

  if (_pfFps) {
    _pfFps.textContent = String(fps);
    _pfRenk(_pfFps, fps < 35 ? 2 : fps < 58 ? 1 : 0);
  }
  let ramTxt = '—', ramSev = 0, ramDetay = 'Tarayıcı desteklemiyor';
  const mem = performance && performance.memory;
  if (mem && mem.usedJSHeapSize > 0) {
    const mb = Math.round(mem.usedJSHeapSize / 1048576);
    const limMb = mem.jsHeapSizeLimit ? Math.round(mem.jsHeapSizeLimit / 1048576) : 0;
    const oran = limMb > 0 ? mb / limMb : 0;
    ramTxt = `${mb}M`;
    ramSev = oran > .75 || mb > 900 ? 2 : oran > .45 || mb > 500 ? 1 : 0;
    ramDetay = limMb > 0 ? `${mb} / ${limMb} MB JS Heap` : `${mb} MB JS Heap`;
  }
  if (_pfRam) { _pfRam.textContent = ramTxt; _pfRenk(_pfRam, ramSev); }
  if (_pfCpu) {
    _pfCpu.textContent = `${cpuYuzde}%`;
    _pfRenk(_pfCpu, cpuYuzde >= 80 ? 2 : cpuYuzde >= 45 ? 1 : 0);
  }
  if (_pfGpu) {
    _pfGpu.textContent = `${gpuYuzde}%`;
    _pfRenk(_pfGpu, gpuYuzde >= 80 ? 2 : gpuYuzde >= 45 ? 1 : 0);
  }
  if (_pfKutu) {
    const dc = R.info?.render?.calls ?? 0;
    const tri = R.info?.render?.triangles ?? 0;
    const donmaSatir = _sonDonmaOzet ? `\nSon Donma: ${_sonDonmaOzet}` : '';
    _pfKutu.title = `Grafik: ${grafikProfilAl().toUpperCase()} · FPS: ${fps} (${kareButce.toFixed(1)} ms/kare)\nRAM: ${ramDetay}\nCPU (JS): ${cpuYuzde}% (${ortCpuMs.toFixed(2)} ms)\nGPU (${_gpuDonanimMs >= 0 ? 'WebGL2 Timer' : 'Render'}): ${gpuYuzde}% (${gpuMs.toFixed(2)} ms · ${dc} DC · ${(tri / 1000).toFixed(1)}k tri)${donmaSatir}`;
  }
  _perfKare = 0; _perfCpuMs = 0; _perfCizMs = 0; _perfSonMs = simdi;
}

const _donmaKayit = [];
let _sonDonmaOzet = '';
let durakli = false, fpsOrt = 60, donguRaf = 0, sonKareMs = 0, dtYum = 0;
let _kapakKare = 0, _tamEkranUyku = false;
const _stresModu = typeof location !== 'undefined' && /[?&](stres|denetim)(=|&|$)/.test(location.search);
// Pencere odakta değilken (başka uygulama/tarayıcı önde) oyun 30 FPS çizer: arka planda açık kalan kopyalar GPU'yu ısıtmaz.
// Oynarken (pencere odakta) hiçbir şey değişmez.
let pencereOdak = document.hasFocus();
addEventListener('focus', () => { pencereOdak = true; });
addEventListener('blur', () => { pencereOdak = false; });
function dongu(simdi) {
  donguRaf = 0;
  if (document.hidden) return; // Sekme arka plandayken GPU/CPU tüketimini sıfırla
  donguRaf = requestAnimationFrame(dongu);
  const gAyar = grafikAyarAl();
  const akilliUyku = !!gAyar.akilliUyku;
  const girisAcik = !!(girisEkran && !girisEkran.classList.contains('gizli'));
  // Giriş ekranı veya tam ekran/büyük modal açıkken 30 FPS'e düş; oyun içi Serin Modda 60 FPS!
  const temelModal = girisAcik || env.acik || tersane?.acik || skiller?.acik;
  const tumModal = temelModal || !!(
    limanPanel?.acik || kaptanKart?.acikMi?.() || dunyaAtlas?.acik ||
    filoPanel?.acik || kralKatiliLonca?.acik || ticaretSistemi?.acik || gorevVerici?.acik ||
    kaptanProfil?.acik || ayarlarPanel?.classList.contains('acik')
  );
  const modalAcik = akilliUyku ? tumModal : temelModal;
  // V4.3: %100 opak tam ekran kapak (Giriş veya Liman Merkezi) açılıp geçişi bitince 3D sahneyi uyut
  const opakKapak = akilliUyku && (girisAcik || (!!limanPanel?.acik && !env.acik));
  if (opakKapak) _kapakKare++; else _kapakKare = 0;
  _tamEkranUyku = opakKapak && _kapakKare > 18;
  // Liman bölgesinde (yalnız gerçek güvenli liman içi; savaş haritalarında merkezde 60'a düşmez) veya liman menüsünde 60 FPS
  const limanFps = gAyar.limanFps;
  const limanSakin = !!limanFps && (limanPanel?.acik || (akilliUyku ? limanda(oyuncu.x, oyuncu.z) : limanYakinMi(oyuncu.x, oyuncu.z)));
  const minAralik = (modalAcik || !pencereOdak) ? (1000 / 30) : (fpsMod === 'serin' ? (1000 / 60) : (limanSakin ? (1000 / limanFps) : 0));
  const esikPay = akilliUyku ? 0.75 : 3.0;
  if (minAralik > 0 && sonKareMs && (simdi - sonKareMs) < minAralik - esikPay) return;
  const tBas = performance.now();
  const kareZaman = simdi || tBas;
  const hamDt = sonKareMs > 0 ? Math.max(0.001, (kareZaman - sonKareMs) / 1000) : (1 / 60);
  sonKareMs = kareZaman;
  // VSync rAF zaman damgası + mikro takılma emici dt süzgeci (kamera/dalga tek karede sıçramaz)
  if (!dtYum || hamDt > 0.08) dtYum = Math.min(hamDt, 0.05);
  else dtYum += (Math.min(hamDt, 0.05) - dtYum) * 0.35;
  const dt = Math.min(0.05, Math.max(0.001, dtYum));

  // WebGL2 donanım GPU zamanlayıcısı: V4.3'te yalnız #perf-sayac üzerindeyken veya stres modunda (sıfır gereksiz IPC flush!)
  const gpuOlc = !akilliUyku || _stresModu || _pfHover;
  if (_gpuExt && _glCtx) {
    if (!gpuOlc) {
      if (_gpuSorgu) { _glCtx.deleteQuery(_gpuSorgu); _gpuSorgu = null; }
      _gpuDonanimMs = -1;
    } else {
      if (_gpuSorgu && (_perfKare & 15) === 0) {
        const hazir = _glCtx.getQueryParameter(_gpuSorgu, _glCtx.QUERY_RESULT_AVAILABLE);
        const bozuk = _glCtx.getParameter(_gpuExt.GPU_DISJOINT_EXT);
        if (hazir && !bozuk) {
          _gpuDonanimMs = _glCtx.getQueryParameter(_gpuSorgu, _glCtx.QUERY_RESULT) / 1e6;
        }
        if (hazir || bozuk) { _glCtx.deleteQuery(_gpuSorgu); _gpuSorgu = null; }
      }
      if (_tamEkranUyku && !_gpuSorgu) _gpuDonanimMs = -1;
      if (!_gpuSorgu && (_perfKare & 15) === 1 && !_tamEkranUyku) {
        _gpuSorgu = _glCtx.createQuery();
        _glCtx.beginQuery(_gpuExt.TIME_ELAPSED_EXT, _gpuSorgu);
        _gpuAktif = true;
      }
    }
  }

  const _npcT0 = performance.now();
  npcKuyrukIsle();
  const _npcMs = performance.now() - _npcT0;
  // Ateşin hız koruması gerçek kare süresine bakar; oyun kendi isteğiyle yavaşken (menü, liman, odak dışı) ölçmez
  korFx.E.hiz(minAralik > 0 || durakli ? 0 : hamDt * 1000);
  if (!durakli) adim(dt, limanSakin);

  if (_gpuAktif && _gpuExt && _glCtx) {
    _glCtx.endQuery(_gpuExt.TIME_ELAPSED_EXT);
    _gpuAktif = false;
  }
  const tBit = performance.now();
  const _jsMs = tBit - tBas;
  const _hamMs = hamDt * 1000;
  // Anlık donma teşhis kaydı (yalnız oyun içi, modal kapalı ve 22ms üstü sıçramalarda)
  if (!modalAcik && pencereOdak && fpsMod === 'tam' && T > 2 && (_hamMs > 22 || _jsMs > 12)) {
    const kayit = {
      t: Number(T.toFixed(1)), grf: grafikProfilAl(),
      araMs: Number(_hamMs.toFixed(1)), jsMs: Number(_jsMs.toFixed(1)),
      npc: Number(_npcMs.toFixed(1)), fizik: Number(_pFizikMs.toFixed(1)),
      fx: Number(_pFxMs.toFixed(1)), dunya: Number(_pDunyaMs.toFixed(1)),
      hud: Number(_pHudMs.toFixed(1)), ciz: Number(_pCizMs.toFixed(1))
    };
    _donmaKayit.push(kayit);
    if (_donmaKayit.length > 30) _donmaKayit.shift();
    _sonDonmaOzet = `${kayit.araMs}ms (JS ${kayit.jsMs} · fizik ${kayit.fizik} · fx ${kayit.fx} · dunya ${kayit.dunya} · hud ${kayit.hud} · ciz ${kayit.ciz} · npc ${kayit.npc})`;
    console.warn(`[DONMA ${kayit.grf.toUpperCase()}]`, _sonDonmaOzet);
  }
  _perfKare++;
  _perfCpuMs += _jsMs;
  _perfGuncelle(tBit);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !donguRaf) { sonKareMs = 0; dtYum = 0; donguRaf = requestAnimationFrame(dongu); }
});
donguRaf = requestAnimationFrame(dongu);
// Ambarında kendi malı olan kaptan sayfayı yenileyince malın bulunduğu denizden devam eder; yoksa yenilemek malı yol gitmeden Santorini'ye taşırdı
const malYolda = profil.veri.ticaret?.aktifSefer;
if (malYolda?.deniz && !testHaritaParam) haritaGecis(malYolda.deniz, malYolda.kenar || null);
// Açılış yükü bittikten sonra diğer haritanın adalarını hazırda tut → geçişte indirme beklenmez
setTimeout(() => { if (aktifHaritaId === 'map2' || profil.haritaGiris('map2', testKuzeyAcik).acik) dunya.digerHaritayiOnYukle(); }, 8000);

import('../../shared/sim.js').then(m => { window.oyun.karada = m.karada; });
window.oyun = {
  donmalar: () => _donmaKayit.slice(),
  set yakinlik(v) { yakinlik = v; },
  set hedef(p) { hedef = p ? new THREE.Vector3(p.x, 0, p.z) : null; },
  ates(x, z, yan) { return bordaAtesi(yan ?? bordaYonu(oyuncu, x, z), x, z); },
  set isaret(p) { isaretP = p ? new THREE.Vector3(p.x, 0, p.z) : null; },
  env, tersane, skiller, profil, ag, fx, ofx, sarsit, sandiklar, ficilar, havuz: gulleHavuz, canliSurusu, av,
  set durakli(v) { durakli = v; },
  oyuncu, dusmanlar, kamera: C, renderer: R, girdi,
  haritaGecis, aktifHaritaAl: () => aktifHaritaId,
  adim: () => adim(1 / 60),
  ileri(sn, dt = 1 / 30) { for (let t = 0; t < sn; t += dt) adim(dt); },
  get T() { return T; },
  get batirilan() { return profil.veri.batirilan; },
  get istatistik() {
    return {
      gulleAktif: gulleHavuz.aktifSayi,
      gulleKapasite: gulleHavuz.kapasite,
      gulleDrawCalls: gulleHavuz.drawCalls,
      ...fx.istatistik,
      renderCalls: R.info.render.calls,
      triangles: R.info.render.triangles
    };
  }
};

// Faz 1 Canlı 50-Gemi Stres & V4.2 ↔ V4.3 ↔ V4.4 A/B/C Denetim Paneli (yalnız ?stres veya ?denetim ile tembel yüklenir; normal oyunda 0 KB / 0 ms)
if (_stresModu) {
  import('./stresDenetim.js').then(m => m.stresDenetimKur({
    R, S, C, oyuncu, uzakOyuncular, dusmanlar, gulleHavuz, fx, ses,
    agOlaylar, haritaGecis, aktifHaritaAl: () => aktifHaritaId,
    grafikProfilAl, GEMI_MODELLERI
  })).catch(err => console.error('[StresDenetim]', err));
}
