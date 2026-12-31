#!/usr/bin/env node
// Yelkenli Oyun — Faz 1 + Faz 2 + Faz 3 + Faz 4 + Faz 5 (V4.5) Otomatik Denetim & Kalite Kapısı (npm run check)
// 1) V4.2 ve V4.3 kilit bütünlüğü & V4.4 50-gemi bayrakları
// 2) Faz 2 termal, tekil AudioContext, CSS blur & bellek/VRAM sızıntı kuralları
// 3) Faz 3 (V4.4) 50-gemi ölçekleme kuralları (512 FIFO, yelken birleştirme, Instanced halka/kalkan, polifoni, GPU bar, sunucu ızgara/batch)
// 4) Sv.1 → Sv.15 ilerleme, 4 harita, görev zincirleri ve disk varlıkları
// 5) Faz 4 (V4.4.1) kritik savaş isabet sırası, Map 1 aile koordinatları, reconnect/duvar & Kanunsuz üçlü-senkron kuralları
// 6) Faz 5 (V4.5) 80-top 0-B yeteneği, III-4 tamir hızı, harita/lonca kilitleri, market indirimi, liman güverte tamiri, kaçakçı & UI/HUD tutarlılığı

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = rel => fs.readFileSync(path.join(KOK, rel), 'utf8');
const varMi = rel => fs.existsSync(path.join(KOK, rel));

let basarili = 0;
let basarisiz = 0;
let uyari = 0;

function kontrol(kosul, ad, detay = '') {
  if (kosul) {
    basarili++;
    console.log(`  [GEÇTİ] ${ad}${detay ? ' — ' + detay : ''}`);
  } else {
    basarisiz++;
    console.error(`  [HATA]  ${ad}${detay ? ' — ' + detay : ''}`);
  }
}

function bilgiUyari(ad, detay) {
  uyari++;
  console.log(`  [SIRADA] ${ad} — ${detay}`);
}

console.log('\n=== YELKENLİ OYUN · FAZ 1–5 (V4.5) OTOMATİK DENETİM ===\n');

// ---------------------------------------------------------------------------
// BÖLÜM 1: TEK GRAFİK SÜRÜMÜ V4.5.4
// ---------------------------------------------------------------------------
console.log('1) Grafik Sürümü: V4.5.4 (tek sürüm)');
const { GRAFIK_AYAR, grafikProfilAl } = await import('../client/src/render/grafikProfil.js');

const BEKLENEN = {
  ad: 'V4.5.4 (Nihai Sürüm)',
  msaaOrnek: 4,
  pikselButce: 0,
  keskinBuyutme: true,
  buyutKeskinlik: 0.5,
  limanFps: 60,
  golgeBoyu: 768,
  golgeYariAlan: 215,
  gercekCas: false,
  casGuc: 0.145,
  turkuazDolgu: 0,
  gemiMikroNormal: true,
  glbDetayBoy: 512,
  yelkenKumas: false,
  temasGolge: true,
  denizNormalKipirti: false,
  denizNoiseDoku: true,
  yagmurHalka: false,
  adaAnisotropy: 8,
  adaMipBias: -0.45,
  suGolgeRenk: 0x000000,
  kritikV41: true,
  hasarGorunum: 'agirArti',
  ...Object.fromEntries([
    'golgeCiftKare', 'golgeZoomUyarla', 'tekMsaaTampon', 'sisNoiseDoku', 'hasarErkenCikis', 'gercekEkranKirma', 'akilliUyku',
    'yelkenBirlestir', 'instancedHalkaKalkan', 'olcekliHavuz50', 'sesPolifoni', 'domGpuOlcek'
  ].map(b => [b, true]))
};

const farkKontrol = (gercek, beklenen) => {
  const farklar = [];
  const ga = Object.keys(gercek || {}).sort();
  const ba = Object.keys(beklenen).sort();
  if (ga.join(',') !== ba.join(',')) farklar.push('anahtar kümesi değişmiş');
  for (const k of ba) if (gercek?.[k] !== beklenen[k]) farklar.push(`${k}: ${gercek?.[k]} != ${beklenen[k]}`);
  return farklar;
};

kontrol(Object.keys(GRAFIK_AYAR).join() === 'v45', 'Oyunda tek grafik sürümü var', Object.keys(GRAFIK_AYAR).join());
const v45Farklar = farkKontrol(GRAFIK_AYAR.v45, BEKLENEN);
kontrol(v45Farklar.length === 0, 'V4.5.4 görsel kalite ayarları ve 12 performans bayrağı eksiksiz', v45Farklar.join('; ') || `${Object.keys(BEKLENEN).length} anahtar birebir eşleşti`);
kontrol(grafikProfilAl() === 'v45', 'Varsayılan grafik profili v45', `aktif=${grafikProfilAl()}`);

// ---------------------------------------------------------------------------
// BÖLÜM 2: FAZ 2 TERMAL, SES, CSS & BELLEK SIZINTISI KURALLARI
// ---------------------------------------------------------------------------
console.log('\n2) Faz 2 Termal, Tekil Ses, CSS & VRAM Sızıntı Kuralları');

const htmlSrc = oku('client/index.html');
const blurEslesme = htmlSrc.match(/backdrop-filter\s*:\s*blur\(/g) || [];
kontrol(blurEslesme.length === 0, 'client/index.html canlı WebGL üstü backdrop-filter: blur() sıfır', `bulunan=${blurEslesme.length}`);
kontrol(!htmlSrc.includes('id="ay-grf-') && htmlSrc.includes('V4.5.4 (Nihai Sürüm)'), 'Ayarlar panelinde yalnız V4.5.4 (Nihai Sürüm) var');

const sesSrc = oku('client/src/ses.js');
const kkSesSrc = oku('client/src/kaptanKart/ses.js');
const amzSrc = oku('client/src/render/amazonAtmosfer.js');
const tutMuzSrc = oku('client/src/tutulmaMuzik.js');
const mainSrc = oku('client/src/main.js');
const sahneSrc = oku('client/src/render/sahne.js');
const denizSrc = oku('client/src/render/deniz.js');
const hasarGSrc = oku('client/src/render/hasarGorunum.js');
const hasarYSrc = oku('client/src/render/hasarYonetici.js');
const parcaSrc = oku('client/src/render/gemiParcalanma.js');
const efektSrc = oku('client/src/render/efektler.js');
const isaretSrc = oku('client/src/render/isaretler.js');
const birlestirSrc = oku('client/src/render/birlestir.js');
const gemiSrc = oku('client/src/render/gemi.js');
const ruhEfSrc = oku('client/src/render/ruhGemiVeEfekt.js');
const gulleSrc = oku('client/src/render/gulleHavuz.js');
const adaYukSrc = oku('client/src/render/adaYukle.js');
const miniSrc = oku('client/src/miniharita.js');
const dunyaSrc = oku('client/src/render/dunya.js');
const girdiSrc = oku('client/src/girdi.js');
const portreSrc = oku('client/src/render/gemiPortre.js');

kontrol(sesSrc.includes('baglamAl()') && sesSrc.includes('visibilitychange') && sesSrc.includes('ruhDroneDurdur'), 'ses.js tekil AudioContext + sekme uyku + ruhDrone kapatma mevcut');
kontrol(kkSesSrc.includes('export function kkSesBagla') && mainSrc.includes('kkSesBagla(ses)'), 'kaptanKart/ses.js ana AudioContext ve sessiz ayarına bağlı');
kontrol(amzSrc.includes('baglamAl') && mainSrc.includes('baglamAl: () => ses.baglamAl?.()'), 'amazonAtmosfer.js ana AudioContext ile paylaşımlı');
kontrol(tutMuzSrc.includes('document.hidden'), 'tutulmaMuzik.js gizli sekme koruması aktif');
kontrol(sahneSrc.includes('ikinciTamponOptimizeEt') && sahneSrc.includes('kompozitor.writeBuffer'), 'sahne.js tek MSAA tampon (writeBuffer) optimizasyonu mevcut');
kontrol(denizSrc.includes('uSisOpt') && denizSrc.includes('uDoku'), 'deniz.js V4.3/V4.4 Early-Z sis halka + doku gürültüsü mevcut');
kontrol(hasarGSrc.includes('parlamaKatmani') && hasarGSrc.includes('dot(dq, dq) < maxR * maxR') && hasarGSrc.includes('parcaVarMi'), 'hasarGorunum.js parlama filtresi + erken çıkış + enkaz materyal temizliği mevcut');
kontrol(hasarYSrc.includes('profilYenile') && parcaSrc.includes('parlamaKatmani'), 'hasarYonetici.js canlı profil geçişi ve gemiParcalanma.js parlama filtresi mevcut');
kontrol(efektSrc.includes('function kurdeleSil') && efektSrc.includes('m.material.dispose();'), 'efektler.js kurdeleSil & kalkanBalonu.sil() mevcut');
kontrol(isaretSrc.includes('const dolguG =') && isaretSrc.includes('export function gemiHalkasiSil'), 'isaretler.js paylaşımlı dolguG & gemiHalkasiSil mevcut');
kontrol(birlestirSrc.includes('o.geometry.dispose()') && birlestirSrc.includes('birlesikGeo = true'), 'birlestir.js ham geometri temizliği & birlesikGeo etiketi mevcut');
kontrol(gemiSrc.includes('export function gemiKaynakTemizle') && gemiSrc.includes('!o.userData?.glbPaylasimli'), 'gemi.js gemiKaynakTemizle & glbPaylasimli prototip koruması mevcut');
kontrol(gemiSrc.includes('alphaTest: .42'), 'gemi.js M.yelken alphaTest (.42) yıpranmış float yelkenler için korundu');
kontrol(ruhEfSrc.includes('b.m.geometry?.dispose?.()') && ruhEfSrc.includes('sutunGeo.dispose()'), 'ruhGemiVeEfekt.js per-NPC geometri & materyal temizliği mevcut');
kontrol(gulleSrc.includes('function hepsiniTemizle'), 'gulleHavuz.js hepsiniTemizle() mevcut');
kontrol(adaYukSrc.includes('export function adaKucukAl') && miniSrc.includes('adaKucukAl'), 'adaYukle.js + miniharita.js tekil küçük resim önbelleği (0 çift 4K decode)');
kontrol(dunyaSrc.includes('adaMikroDetayKur()') && dunyaSrc.includes('is.M?.img?.close?.()'), 'dunya.js harita bazlı mikro detay yenileme & bayat ImageBitmap kapatma mevcut');
kontrol(girdiSrc.includes('_cvRect') && portreSrc.includes('portreRaf'), 'girdi.js rect önbelleği & gemiPortre.js rAF sınırı mevcut');

// ---------------------------------------------------------------------------
// BÖLÜM 3: FAZ 3 (V4.4) 50-GEMİ SAVAŞ ÖLÇEKLEME KURALLARI
// ---------------------------------------------------------------------------
console.log('\n3) Faz 3 (V4.4) 50-Gemi Savaş Motoru Ölçekleme Kuralları');

const gulleKapEs = gulleSrc.match(/const\s+GULLE_HAVUZ_BOY\s*=\s*(\d+)/);
const gulleKap = gulleKapEs ? Number(gulleKapEs[1]) : 0;
kontrol(gulleKap >= 512 && gulleSrc.includes('dogusSira') && gulleSrc.includes('bekleyenIptal'), '512 kapasiteli gerçek FIFO gülle havuzu & salvo iptal bildirimi aktif', `GULLE_HAVUZ_BOY=${gulleKap}`);

const aoEs = efektSrc.match(/const\s+AO_MAX\s*=\s*(\d+)/);
const havuzEs = efektSrc.match(/const\s+HAVUZ\s*=\s*(\d+)/);
const kopukEs = efektSrc.match(/const\s+KOPUK_HAVUZ\s*=\s*(\d+)/);
kontrol(Number(aoEs?.[1]) >= 128 && Number(havuzEs?.[1]) >= 2400 && Number(kopukEs?.[1]) >= 900, 'Efekt & temas gölgesi havuzları 50+ gemiye ölçekli', `AO=${aoEs?.[1]}, Parçacık=${havuzEs?.[1]}, Köpük=${kopukEs?.[1]}`);

const kalyonArmaSrc = oku('client/src/render/kraliyetKalyonuArma.js');
const firkArmaSrc = oku('client/src/render/buyukFirkateynArma.js');
const bossKorSrc = oku('client/src/render/bossKor.js');
kontrol(
  birlestirSrc.includes('export function yelkenleriBirlestir') &&
  birlestirSrc.includes('aYelkenMeta') &&
  kalyonArmaSrc.includes('yelkenleriBirlestir') &&
  firkArmaSrc.includes('yelkenleriBirlestir'),
  'Kalyon & Elit V2 yelken birleştirme (aYelkenMeta + vertex color koruması) mevcut'
);
kontrol(
  hasarGSrc.includes('aYelkenMeta') &&
  bossKorSrc.includes('YELKEN_VERT_BIRLESIK') &&
  ruhEfSrc.includes('YELKEN_VERT_BIRLESIK'),
  'hasarGorunum, bossKor ve ruhGemiVeEfekt birleşik yelken sarkma pivotunu (kokX) destekliyor'
);

kontrol(
  isaretSrc.includes('export function halkaBatchGuncelle') &&
  efektSrc.includes('function kalkanBatchGuncelle') &&
  mainSrc.includes('isaret.halkaBatchGuncelle?.()'),
  'Gemi halkaları ve kalkan balonları paylaşımlı InstancedMesh havuzunda'
);

kontrol(
  sesSrc.includes('function sesYuvaAl') && sesSrc.includes('get aktifSesSayisi()'),
  'ses.js oyuncu öncelikli polifoni yöneticisi & canlı ses sayacı aktif'
);

kontrol(
  htmlSrc.includes('--uc-ters') &&
  efektSrc.includes('scaleX(') &&
  mainSrc.includes('_hasarDomHavuz') &&
  mainSrc.includes('_crossDomHavuz') &&
  mainSrc.includes('agDurumPlanla'),
  'GPU scaleX can barı, DOM hasar/hitmarker havuzu ve agDurumGuncelle freni aktif'
);

const simSrc = oku('shared/sim.js');
const odaSrc = oku('server/src/rooms/DenizOdasi.ts');
const agSrc = oku('client/src/ag.js');
kontrol(simSrc.includes('function _ybHazirla') && simSrc.includes('_ayNpcBas'), 'shared/sim.js Zero-GC A* tamponları & 120m gemi ayırma ızgarası mevcut');
kontrol(
  odaSrc.includes('tmpNpcVurusSet') &&
  odaSrc.includes('bossHasarSchemaSenkron') &&
  odaSrc.includes('vurusKuyrukBosalt') &&
  odaSrc.includes("'vurus_toplu'") &&
  agSrc.includes("'vurus_toplu'"),
  'Sunucu UzamsalIzgara isabet/mayın/hedef + 2 Hz bossHasar freni + vurus_toplu batching aktif'
);

// ---------------------------------------------------------------------------
// BÖLÜM 4: SV.1 → SV.15 İLERLEME, 4 HARİTA, GÖREV & DİSK VARLIKLARI
// ---------------------------------------------------------------------------
console.log('\n4) Sv.1 → Sv.15 İlerleme, 4 Harita, Görevler & Disk Varlıkları');

const { seviyeGerek, OYUN_MAX_SEVIYE } = await import('../shared/sim.js');
const { HARITALAR } = await import('../shared/haritalar.js');
const { haritaNpcTanimlari, NPC_KAPALI_HARITALAR } = await import('../shared/npcHarita.js');
const { MAP1_GOREV_SABLON } = await import('../shared/map1Gorevler.js');
const { KUZEY_GOREV_SABLON } = await import('../shared/kuzeyIcerik.js');
const { SANTORINI_GOREV_SABLON, RUH_GOREV_SABLON } = await import('../shared/ruhVeSantoriniGorevler.js');
const { HARITA_GOREVLERI, GECIT_YARICAP } = await import('../shared/haritaGorevleri.js');
const { HARITALAR: gorevHaritalari } = await import('../shared/haritalar.js');
const { haritaNpcTanimlari: gorevNpcleri } = await import('../shared/npcHarita.js');
const { aileBul: gorevAilesi } = await import('../shared/aileler.js');

let xpOk = true;
let oncekiXp = 0;
for (let sv = 1; sv <= OYUN_MAX_SEVIYE; sv++) {
  const g = seviyeGerek(sv);
  if (!Number.isFinite(g) || g <= 0 || g <= oncekiXp) { xpOk = false; break; }
  oncekiXp = g;
}
kontrol(xpOk, `Sv.1 → Sv.${OYUN_MAX_SEVIYE} XP eğrisi monoton ve pozitif`, `Sv.1=${seviyeGerek(1)}, Sv.${OYUN_MAX_SEVIYE}=${seviyeGerek(OYUN_MAX_SEVIYE)}`);

const { elitGemiyeSahipMi } = await import('../shared/ekipman.js');
const seviyeKilidiYok = ['main', 'tersane', 'limanPanel', 'kralKatiliLonca', 'egitim'].every(d => !oku(`client/src/${d}.js`).includes('ozellikAcikMi('));
const elitKilitOk = !elitGemiyeSahipMi(['korvet', 'kalyon', 'elit_gemi']) && elitGemiyeSahipMi(['elit_gemi_v2']) &&
  oku('client/src/tersane.js').includes('if (!elitGemiyeSahipMi(p.sahipGemiler))');
kontrol(seviyeKilidiYok && elitKilitOk, 'Menülerde seviye kilidi yok; Elit Yelken satın alma Büyük Fırkateyn / özel gemi sahipliğine bağlı');

const haritaIdler = ['map3', 'map2', 'map1', 'ruh'];
const eksikAdaDosya = [];
let npcSorun = '';
for (const hid of haritaIdler) {
  const h = HARITALAR[hid];
  if (!h || !Array.isArray(h.adalar) || !h.adalar.length || !Array.isArray(h.adaGorsel) || !h.adaGorsel.length) {
    npcSorun += `${hid} harita tanımı eksik; `;
    continue;
  }
  const npcler = haritaNpcTanimlari(hid);
  if (NPC_KAPALI_HARITALAR.includes(hid)) continue; // bu haritada NPC bilerek kapalı
  if (!Array.isArray(npcler) || npcler.length === 0) npcSorun += `${hid} NPC boş; `;
  for (const ag of h.adaGorsel) {
    const yol = path.join('client/public', String(ag.url || '').replace(/^\/+/, ''));
    if (!varMi(yol)) eksikAdaDosya.push(`${hid}:${ag.url}`);
    if (ag.ustKatman) {
      const uYol = path.join('client/public', String(ag.ustKatman).replace(/^\/+/, ''));
      if (!varMi(uYol)) eksikAdaDosya.push(`${hid}:${ag.ustKatman}`);
    }
  }
}
kontrol(npcSorun === '', '4 harita (map3, map2, map1, ruh) ve NPC tabloları eksiksiz', npcSorun || '4/4 harita hazır');
kontrol(eksikAdaDosya.length === 0, 'Tüm ada .webp ve üst-katman görselleri client/public altında mevcut', eksikAdaDosya.join(', ') || '0 eksik dosya');

// Tüm GLB model yollarını kontrol et
const glbKaynaklari = ['shared/ekipman.js', 'shared/kuzeyIcerik.js', 'shared/npc/gemiTipleri.js'];
const glbUrlSet = new Set();
for (const dosya of glbKaynaklari) {
  const icerik = oku(dosya);
  for (const m of icerik.matchAll(/['"](\/modeller3d\/[^'"?]+\.glb)(?:\?[^'"]*)?['"]/g)) glbUrlSet.add(m[1]);
}
const eksikGlb = [...glbUrlSet].filter(u => !varMi(path.join('client/public', u.replace(/^\/+/, ''))));
kontrol(eksikGlb.length === 0 && glbUrlSet.size > 0, `Tüm GLB gemi modelleri client/public/modeller3d altında mevcut`, eksikGlb.join(', ') || `${glbUrlSet.size} GLB kontrol edildi`);

// 4 harita görev zinciri bütünlüğü
const tumGorevler = [...SANTORINI_GOREV_SABLON, ...KUZEY_GOREV_SABLON, ...MAP1_GOREV_SABLON, ...RUH_GOREV_SABLON, ...Object.values(HARITA_GOREVLERI).flatMap(h => h.gorevler)];
const gorevIdler = new Set(tumGorevler.map(g => g.id));
const gorevOk = gorevIdler.size === tumGorevler.length && tumGorevler.every(g => g.hedef > 0 && (g.altin > 0 || g.xp > 0 || g.inci > 0 || g.ruhKristal > 0));
kontrol(gorevOk, 'Harita görev zincirleri benzersiz ve pozitif ödüllü', `${tumGorevler.length} görev`);
// Görevde istenen gemi o haritada gerçekten doğuyor, sancak gemisi istenmiyor
const SARTLI_GOREV = ['filo_hasar', 'filo_kritik', 'filo_seri', 'filo_saglam'];
const olmayan = Object.entries(HARITA_GOREVLERI).flatMap(([hid, h]) => h.gorevler.filter(g => {
  const gemiler = gorevNpcleri(hid).filter(n => n.aileId === h.aile);
  if (!g.tip.startsWith('filo_') || SARTLI_GOREV.includes(g.tip)) return false;
  const rol = g.tip.slice(5);
  return rol === 'sancak' || !gemiler.some(n => rol === 'batir' || gorevAilesi(h.aile).kademeler[n.kademe - 1].rol === rol);
}).map(g => g.id));
kontrol(!olmayan.length, '12 yeni haritada görevin istediği gemi haritada var', olmayan.join(', '));
// Köprü altı görevleri: nokta suda ve limandan oyuncu gemisiyle ulaşılıyor (4 m ızgarada yayılma)
const { haritaKaraTestiAl: gorevKara } = await import('../shared/adaMaskeleri.js');
const kapaliGecit = Object.entries(HARITA_GOREVLERI).flatMap(([hid, h]) => h.gorevler.filter(g => {
  if (g.tip !== 'gecit') return false;
  const kara = gorevKara(hid), { x, z } = gorevHaritalari[hid].liman.baslangic, Q = 4, YARI = 896 / Q;
  const kuyruk = [[Math.round(x / Q), Math.round(z / Q)]], gorulen = new Set([kuyruk[0].join()]);
  for (const [i, j] of kuyruk) {
    if (Math.hypot(i * Q - g.nokta[0], j * Q - g.nokta[1]) < GECIT_YARICAP / 2) return false;
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      const k = `${a},${b}`;
      if (Math.abs(a) > YARI || Math.abs(b) > YARI || gorulen.has(k) || kara(a * Q, b * Q, 4.6)) continue;
      gorulen.add(k); kuyruk.push([a, b]);
    }
  }
  return true;
}).map(g => g.id));
kontrol(!kapaliGecit.length, 'Köprü altı görevlerinin geçidine limandan ulaşılıyor', kapaliGecit.join(', '));
// Ödül dengesi: görev altını, o iş için batırılan gemilerin kendi altınını aşmaz (süreli seride en çok %20 fazlası)
const dengesiz = Object.entries(HARITA_GOREVLERI).flatMap(([hid, h]) => {
  const ks = gorevAilesi(h.aile).kademeler, rol = r => ks.find(k => k.rol === r);
  const altinHp = ['akinci', 'muhafiz', 'agir'].reduce((t, r) => t + rol(r).altin / rol(r).maxHp / 3, 0);
  return h.gorevler.filter(g => {
    const kazanc = g.tip === 'gecit' ? rol('akinci').altin : g.tip === 'filo_hasar' ? g.hedef * altinHp : g.tip === 'filo_kritik' ? g.hedef * altinHp * 2
      : g.hedef * (rol(g.tip.slice(5)) || rol('akinci')).altin;
    const oran = g.altin / kazanc;
    return oran < .6 || oran > (g.tip === 'filo_seri' ? 1.2 : 1.1);
  }).map(g => g.id);
});
kontrol(!dengesiz.length, '12 yeni haritada görev ödülleri dengeli', dengesiz.join(', '));
// Harita zorluğu: sancak her yerde aynı; seçilen yedi harita kalanlardan güçlü (kullanıcı kararı, 2026-12-29)
{
  const aile = hid => gorevAilesi(hid === 'map2' ? 'kuzey_filo' : hid === 'map1' ? 'kizilbas' : HARITA_GOREVLERI[hid].aile).kademeler;
  const sancaklar = new Set([...Object.keys(HARITA_GOREVLERI), 'map1'].map(h => { const s = aile(h).find(k => k.rol === 'sancak'); return [s.sv, s.maxHp, s.zirh, s.bazHasar, s.altin, s.xp].join('/'); }));
  const guc = h => ['akinci', 'muhafiz', 'agir'].reduce((t, r) => { const k = aile(h).find(x => x.rol === r); return t + Math.sqrt(k.maxHp * k.bazHasar); }, 0);
  const zor = ['map2', 'cam', 'sibirya', 'cin', 'avustralya', 'kanada', 'japonya'];
  const enKolayZor = Math.min(...zor.map(guc)), enZorKolay = Math.max(...Object.keys(HARITA_GOREVLERI).filter(h => !zor.includes(h)).map(guc));
  kontrol(sancaklar.size === 1 && enKolayZor > enZorKolay, 'Harita zorluğu: ortak sancak ve yedi zor harita', `${[...sancaklar].join(' | ')} · zor ${Math.round(enKolayZor)} > kolay ${Math.round(enZorKolay)}`);
}

// ---------------------------------------------------------------------------
// BÖLÜM 5: FAZ 4 (V4.4.1) KRİTİK SAVAŞ, HARİTA & ÜÇLÜ-SENKRON KURALLARI
// ---------------------------------------------------------------------------
console.log('\n5) Faz 4 (V4.4.1) Savaş İsabet Sırası, Map 1 Aileler & Üçlü-Senkron');

const { KORSAN_AILELERI, dostKaleSiginakMi, aileCephaneciBonusu } = await import('../shared/aileler.js');
const { yeniGemi, vurusKutusuTest, kalkanAdim } = await import('../shared/sim.js');
const { kanunsuzTetiklenirMi } = await import('../shared/faz2Ekonomi.js');
const pkg = JSON.parse(oku('package.json'));

const map1Adalar = HARITALAR.map1?.adalar || [];
const aileEslesmeOk = KORSAN_AILELERI.length >= 2 && KORSAN_AILELERI.every(a => {
  const ada = map1Adalar[a.adaIdx];
  return ada && Math.hypot(ada[0] - a.merkezX, ada[1] - a.merkezZ) === 0;
});
const dostKaleOk = dostKaleSiginakMi(map1Adalar[2][0], map1Adalar[2][1], { lotus: 1000, kizilbas: 0 }, 'map1')?.id === 'lotus';
const cephaneOk = aileCephaneciBonusu({ lotus: 0, kizilbas: 1000 })?.zirh === 2;
kontrol(aileEslesmeOk && dostKaleOk && cephaneOk, 'Map 1 Korsan Aileleri koordinatları (Lotus/Kızılbaş), Dost Kale & Cephaneci doğrulandı', KORSAN_AILELERI.map(a => `${a.id}(${a.merkezX},${a.merkezZ})`).join(' · '));

const testGemi = yeniGemi({ x: 0, z: 0, h: 0, hp: 200, maxHp: 200, gemiOlcek: 1 });
const kutuOk = vurusKutusuTest(testGemi, 0.5, 0.5) === true && vurusKutusuTest(testGemi, 25, 0) === false;
const odaNpcIdx = odaSrc.indexOf('if (!vurusKutusuTest(n.s, B.px, B.pz)) continue;');
const odaNpcZirhIdx = odaSrc.indexOf('n.s.zirhKirmaDeger = B.zirhKirma;');
const odaPvpIdx = odaSrc.indexOf('if (!vurusKutusuTest(hOy.s, B.px, B.pz)) continue;');
const odaPvpZirhIdx = odaSrc.indexOf('hOy.s.zirhKirmaDeger = B.zirhKirma;');
const mainHitIdx = mainSrc.indexOf('if (d.s.hp <= 0 || !vurusKutusuTest(d.s, p.x, p.z)) continue;');
const mainZirhIdx = mainSrc.indexOf('d.s.zirhKirmaDeger = B.zirhKirma;');
kontrol(
  kutuOk &&
  odaNpcIdx > 0 && odaNpcIdx < odaNpcZirhIdx &&
  odaPvpIdx > 0 && odaPvpIdx < odaPvpZirhIdx &&
  mainHitIdx > 0 && mainHitIdx < mainZirhIdx &&
  odaSrc.includes('|| B.gorselIska') &&
  mainSrc.includes('if (B.gorselIska || ag.bagli)'),
  'vurusKutusuTest & isabet sırası (zirhKirma / armadaTetik / fermanHedef yalnız isabet eden hedefe uygulanır)'
);

const gulleHavuzSrc2 = oku('client/src/render/gulleHavuz.js');
kontrol(
  gulleHavuzSrc2.includes('B.kritikHasarEk =') &&
  gulleHavuzSrc2.includes('B.infazHasar =') &&
  gulleHavuzSrc2.includes('B.zirhKirma =') &&
  gulleHavuzSrc2.includes('B.armadaTetik =') &&
  gulleHavuzSrc2.includes('B.gorselIska ='),
  'gulleHavuz.js çevrimdışı mermi savaş alanları (kritikHasarEk/infaz/zirhKirma/armada/gorselIska) tam eşlendi'
);

kontrol(
  !mainSrc.includes('npcVurusYolla') &&
  !mainSrc.includes('pvpVurusYolla') &&
  mainSrc.includes('if (!u?.s || !u.aoiAktif || u.s.hp <= 0 || limanda(u.s.x, u.s.z)) continue;') &&
  mainSrc.includes('offlineOnly: t.offlineOnly !== false') &&
  mainSrc.includes('baglantiOncesiTemizle()') &&
  agSrc.includes('baglantiOncesiTemizle?.()'),
  'Görünmez duvar (!u.aoiAktif), ölü vurusYolla çağrıları (0) & reconnect hayalet varlık temizliği aktif'
);

const kanunsuzNefsiOk =
  kanunsuzTetiklenirMi({ haritaId: 'map3', saldiranGuc: 2000, kurbanGuc: 800, kurbanIlkVurdu: true }) === false &&
  kanunsuzTetiklenirMi({ haritaId: 'map3', saldiranGuc: 2000, kurbanGuc: 800, kurbanIlkVurdu: false }) === true;
const schemaSrc = oku('server/src/schema/DenizDurumu.ts');
kontrol(
  kanunsuzNefsiOk &&
  odaSrc.includes('aileCephaneciBonusu(') &&
  odaSrc.includes('dostKaleSiginakMi(') &&
  odaSrc.includes('this.pvpSaldiriKaydet(') &&
  odaSrc.includes('this.oyuncuLimanKorumadaMi(') &&
  schemaSrc.includes('kanunsuz: boolean'),
  'Sunucu aileCephaneci/dostKale senkronu, Kanunsuz nefsi müdafaa (kurbanIlkVurdu) & güvenli liman yasağı aktif'
);

// ---------------------------------------------------------------------------
// BÖLÜM 6: FAZ 5 (V4.5) YETENEK, HARİTA/LONCA KİLİTLERİ, EKONOMİ & ARAYÜZ
// ---------------------------------------------------------------------------
console.log('\n6) Faz 5 (V4.5) 80-Top 0-B, III-4 Tamir, Harita/Lonca Kilitleri, Ekonomi & Arayüz');

kontrol(pkg.version === '4.5.4' && htmlSrc.includes('V4.5.4'), 'Sürüm damgası V4.5.4 (package.json + Ayarlar başlığı)', `version=${pkg.version}`);

const { MAX_KP, TOPLAM_YETENEK_KRISTAL, SKILL_BY_ID, skillKristalBedel, skillAgaciDogrula, skillStatHesapla } = await import('../shared/skiller.js');
const { GEMI_MODELLERI, MAX_BORDA_SLOT, guverteBonusHesapla } = await import('../shared/ekipman.js');
const { haritaGirisKontrol, haritaAcilisVarsayilan, haritaHaklari, haritaHakkiKullan, haritaBittiMi, RUH_ACIK } = await import('../shared/ilerleme.js');
const { FILO_KACAKCI_MALLAR } = await import('../shared/filo.js');

const elitModel = GEMI_MODELLERI.find(m => m.id === 'elit_gemi');
const guv8 = guverteBonusHesapla([2, 2, 2, 2, 2, 2, 2, 2]);
const dogrulanmis0B = skillAgaciDogrula({ '0-B': 4, 'III-1': 3, 'III-2': 1, 'III-4': 3 });
const sk0B = skillStatHesapla(dogrulanmis0B);
const solKap80 = Math.min(MAX_BORDA_SLOT, (elitModel?.solKap || 0) + guv8.solEk + (sk0B.ekBordaSol || 0));
const sagKap80 = Math.min(MAX_BORDA_SLOT, (elitModel?.sagKap || 0) + guv8.sagEk + (sk0B.ekBordaSag || 0));
const toplamTop80 = solKap80 + sagKap80 + (elitModel?.onKap || 0);
const bedel0BToplam = [0, 1, 2, 3].reduce((t, i) => t + skillKristalBedel('0-B', i), 0);
const skillerUiSrc = oku('client/src/skiller.js');
const skillIkonSrc = oku('client/src/render/skillIkon.js');
kontrol(
  MAX_KP === 64 &&
  TOPLAM_YETENEK_KRISTAL === 38000 &&
  bedel0BToplam === 3000 &&
  dogrulanmis0B['0-B'] === 4 &&
  toplamTop80 === 80 &&
  skillerUiSrc.includes('BORDA_SKILL') &&
  skillIkonSrc.includes("'0-B'"),
  '0-B Ağır Borda Donanımı (+16 Top → 80 Top mimari, 3.000 Ruh Kristali, UI & SVG ikon)',
  `Elit ${elitModel?.toplamKap}+Guv ${guv8.topEk}+0-B ${sk0B.ekTopKapasite}=${toplamTop80} Top`
);

const gBazTamir = yeniGemi({ hp: 100, maxHp: 1000 });
gBazTamir.tamir = 1;
kalkanAdim(gBazTamir, 1.0);
const gSkillTamir = yeniGemi({ hp: 100, maxHp: 1000, sk: sk0B });
gSkillTamir.tamir = 1;
kalkanAdim(gSkillTamir, 1.0);
kontrol(
  gBazTamir.hp === 200 &&
  gSkillTamir.hp === 245 &&
  Math.abs((sk0B.tamirHizOran || 0) - 0.45) < 1e-9 &&
  !String(SKILL_BY_ID['III-4']?.ozet || '').includes('bekleme'),
  'III-4 Usta Marangozlar sürekli tamir hızı +%15/+%30/+%45 (canlı simülasyon 100 → 145 HP/sn)',
  `baz=+${gBazTamir.hp - 100}, III-4(3)=+${gSkillTamir.hp - 100}`
);

// Komşu harita açma hakkı: biten harita bir komşu açar, hiçbir sırada tıkanma olmaz, 15 harita da açılır
const bitmis = [{ alindi: true }, { alindi: true }, { alindi: true }, { alindi: true }, { alindi: true }];
const { acik: baslangicAcik } = haritaAcilisVarsayilan();
const ilkHak = haritaHaklari(haritaAcilisVarsayilan(), () => bitmis);
const ilkAcilis = haritaHakkiKullan(haritaAcilisVarsayilan(), ilkHak, 'misir');
const kuzeyHakki = n => haritaBittiMi('map2', bitmis.slice(0, 4).map((g, k) => ({ alindi: k < n })));
let acilisTikandi = 0;
for (let deneme = 0; deneme < 500; deneme++) {
  let a = haritaAcilisVarsayilan();
  for (;;) {
    const h = haritaHaklari(a, () => bitmis);
    if (!h.length) break;
    const secenek = h.flatMap(x => x.hedefler);
    a = haritaHakkiKullan(a, h, secenek[(deneme * 7 + a.acik.length * 13 + Math.floor(deneme / 3)) % secenek.length]);
  }
  if (new Set(a.acik).size !== 15) acilisTikandi++;
}
const haritaKilitOk =
  baslangicAcik.join() === 'map3' &&
  haritaHaklari(haritaAcilisVarsayilan(), () => [{ alindi: false }]).length === 0 &&
  ilkHak.length === 1 && [...ilkHak[0].hedefler].sort().join() === 'baharat,endulus,map2,misir' &&
  haritaHakkiKullan(haritaAcilisVarsayilan(), ilkHak, 'cin') === null &&
  haritaHaklari(ilkAcilis, h => h === 'map3' ? bitmis : [{ alindi: false }]).length === 0 &&
  !kuzeyHakki(2) && kuzeyHakki(3) &&
  acilisTikandi === 0 &&
  haritaGirisKontrol('misir').acik === false &&
  haritaGirisKontrol('misir', { haklar: ilkHak }).acilabilir === true &&
  haritaGirisKontrol('misir', { acilis: ilkAcilis }).acik === true &&
  haritaGirisKontrol('ruh').acik === RUH_ACIK;
const dunyaHarSrc = oku('client/src/dunyaHaritasi.js');
const loncaSrc = oku('client/src/kralKatiliLonca.js');
kontrol(
  haritaKilitOk &&
  dunyaHarSrc.includes('profil.haritaGiris(') &&
  mainSrc.includes('profil.haritaGiris('),
  'Harita açma hakkı: biten harita bir komşu açar, 500 farklı sırada 15 harita da açılıyor (ruh herkese açık)'
);

const tersaneSrc = oku('client/src/tersane.js');
const envSrc = oku('client/src/envanter.js');
const filoPanelSrc = oku('client/src/filoPanel.js');
const kacakInci = FILO_KACAKCI_MALLAR.find(m => m.id === 'kacak_inci_top');
kontrol(
  tersaneSrc.includes('const ucret = marketFiyat(pkt.fiyat);') &&
  tersaneSrc.includes('const siradakiFiyat = siradakiK ? profil.marketFiyat(siradakiK.fiyat) : 0;') &&
  tersaneSrc.includes('data-kfiyat="${siradakiK.fiyat}"') &&
  tersaneSrc.includes('const topFiyat = profil.marketFiyat(s.fiyat);') &&
  tersaneSrc.includes('const ahsapFiyat = profil.marketFiyat(ahsapK.fiyat);') &&
  tersaneSrc.includes('const itFiyat = profil.marketFiyat(it.fiyat);') &&
  envSrc.includes("typeof limandaMi === 'function' && !limandaMi()") &&
  mainSrc.includes('limandaMi: () =>') &&
  kacakInci?.fiyat === 650 &&
  filoPanelSrc.includes('env?.inciTopSayilari?.()'),
  'Market indirimi (çifte indirimsiz), açık deniz güverte tamiri engeli & Kaçakçı (650 İnci + dinamik Har) doğrulandı',
  `kacak_inci_top=${kacakInci?.fiyat} İnci`
);

const egitimSrc = oku('client/src/egitim.js');
const eskiMetinVar =
  htmlSrc.includes('Barut +%10') ||
  htmlSrc.includes('38 + %10') ||
  mainSrc.includes('+%10 Barutlu') ||
  mainSrc.includes('+%15 Buz Hasarı') ||
  mainSrc.includes('3.6 sn Yavaşlatma') ||
  tersaneSrc.includes('38 + %10') ||
  egitimSrc.includes('Barut (+%10');
kontrol(
  htmlSrc.includes('#ganimet-toast{position:fixed;top:90px;left:50%;transform:translateX(-50%) translateY(-8px);opacity:0;pointer-events:none;z-index:320;') &&
  htmlSrc.includes('body.panel-acik #ganimet-toast{top:8px;z-index:320}') &&
  mainSrc.includes("kralKatiliLonca?.acik || filoPanel?.acik || kaptanProfil?.acik || ayarlarPanel?.classList.contains('acik')") &&
  !eskiMetinVar,
  'Arayüz katmanı (z-index:320 + baskaPanelAcik) & HUD mühimmat yüzdeleri (%6/%8) temiz'
);

console.log(`\n=== SONUÇ: ${basarili} GEÇTİ · ${basarisiz} HATA · ${uyari} SIRADAKİ FAZ NOTU ===\n`);
process.exit(basarisiz > 0 ? 1 : 0);
