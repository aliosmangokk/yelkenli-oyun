// Kervan Loncası & Canlı Liman Ticaret Sistemi — İstemci Modülü (Fırtına Güvertesi · 120 FPS · 0-GC)
// · Kervan paneli üç adım: Yük (harita + rastgele 5 teklif) → Koruma (ambar + muhafız) → Kontrat (taşıma sözleşmesi)
// · 4 Ana Gemi (4/7/11/16 Slot) + Özel Gemiler (16 Slot), %0 → -%50 hız düşüşü
// · Tek tip koyu sıcak ahşap küp (12 üçgen, 1 draw call, gölgesiz), güvertede ve batışta MAKS 3 küp
// · Teminat Yatırma (%30 / %40 / %50): teslimatta tam iade + kâr, batışta yanar
// · "Kendi malın" (sf.pazarMi): kaptan kendi altınıyla mal alır, istediği limanda satar; fiyat ve görünüm pazarPanel.js'te
import * as THREE from 'three';
import { dalga, limanYakinMi, karada } from '../../shared/sim.js';
import { HARITALAR } from '../../shared/haritalar.js';
import { HARITA_DUZENI, haritaKomsulari, kenarCikisNoktasi } from '../../shared/haritaDuzeni.js';
import {
  TICARET_ISKELELERI, TICARET_TEKLIFLERI, rastgeleTekliflerSec, DENIZ_ADI,
  MUHAFIZ_PAY_MIN, MUHAFIZ_PAY_MAX, MUHAFIZ_MAX_TOPLAM, oyuncuMuhafizHesapla, muhafizPayTemizle,
  gemiAmbarSlotu, kargoHizBilgi, seferInciOdulu, slotSermaye, yukDegeri, teminatHesapla, yagmaSlotDegeri, arzTalepDurum,
  batisPaketleriHesapla, korumaFiyatHesapla, korumaItibarHesapla, seferItibarKaybi, ticariItibarBilgi, ticaretVeriTemizle
} from '../../shared/ticaret.js';
import { rutbeMadalyonSvg } from '../../shared/rutbe.js';
import { ambarYavasligi, korsanIlgisi, ticaretXp } from '../../shared/pazar.js';
import { ILGI_RISK, pazarPanelKur, pazarliMi } from './pazarPanel.js';
const escMuhafiz = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
import { ticaretDunyaKur } from './ticaretDunya.js';
import { ALTIN_SVG, INCI_SVG } from './paraIkon.js';
import { kervanEfekt } from './kervanEfekt.js';
import './kervanPanel.css';
import { yaziSiste } from './gorus.js';

// Altın, inci ve itibar her adımda aynı kare ikonla, aynı kutuda durur
const YILDIZ_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.8 6 6.4.8-4.7 4.4 1.3 6.4L12 16.9l-5.8 3.2 1.3-6.4-4.7-4.4 6.4-.8z" fill="#ffe49a" stroke="#c0453a" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const ikon = (tur, boyut = 24) => `<span class="kv-pi kv-${tur}" style="--pi:${boyut}px" role="img" aria-label="${tur === 'itibar' ? 'İtibar' : tur === 'inci' ? 'İnci' : 'Altın'}">${tur === 'itibar' ? YILDIZ_SVG : tur === 'inci' ? INCI_SVG : ALTIN_SVG}</span>`;
const kutu = (sinif, etiket, ikonHTML, deger) => `<span class="kv-kutu ${sinif}">${ikonHTML}<span><small>${etiket}</small><b>${deger}</b></span></span>`;

const TERAZI_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="#f5db98" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v16M6 20h12M4 8h16"/><path d="M4 8l-2 5h4L4 8zm16 0l-2 5h4l-2-5z" fill="rgba(245,219,152,.22)"/></svg>`;

// ==================== SIFIR-YÜK KOYU SICAK AHŞAP KÜP (12 ÜÇGEN · 1 DRAW CALL · MAKS 3) ====================
let _kupGeo = null, _kupMat = null, _halkaGeo = null, _halkaMat = null;
function kupKaynaklariAl() {
  if (_kupGeo) return { geo: _kupGeo, mat: _kupMat, hGeo: _halkaGeo, hMat: _halkaMat };
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#825725'; g.fillRect(0, 0, 128, 128);
  const ton = ['#8d612b', '#7a5020', '#875c28', '#734a1c', '#8a5e2a'];
  for (let i = 0; i < 5; i++) {
    g.fillStyle = ton[i]; g.fillRect(10, 10 + i * 21.6, 108, 20);
    g.fillStyle = 'rgba(34,18,6,.55)'; g.fillRect(10, 10 + i * 21.6 + 20, 108, 1.8);
  }
  g.save(); g.beginPath(); g.rect(12, 12, 104, 104); g.clip();
  g.strokeStyle = '#a37336'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(12, 116); g.lineTo(116, 12); g.stroke();
  g.strokeStyle = 'rgba(36,20,7,.65)'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(6, 110); g.lineTo(110, 6); g.moveTo(18, 122); g.lineTo(122, 18); g.stroke();
  g.restore();
  g.strokeStyle = '#633f18'; g.lineWidth = 12; g.strokeRect(6, 6, 116, 116);
  g.strokeStyle = '#2d1a08'; g.lineWidth = 2.6; g.strokeRect(12, 12, 104, 104); g.strokeRect(1.5, 1.5, 125, 125);
  g.fillStyle = '#241406';
  for (const x of [7, 121]) for (const y of [7, 121]) { g.beginPath(); g.arc(x, y, 2.8, 0, Math.PI * 2); g.fill(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;

  _kupGeo = new THREE.BoxGeometry(1.85, 1.65, 1.85);
  _kupGeo.translate(0, 0.825, 0);
  _kupMat = new THREE.MeshLambertMaterial({ map: tex, color: 0x9a8f86 }) /* güneşte turuncuya kaçmasın: koyu sıcak ahşap */;
  _halkaGeo = new THREE.RingGeometry(1.55, 2.05, 18);
  _halkaGeo.rotateX(-Math.PI / 2);
  _halkaMat = new THREE.MeshBasicMaterial({ color: 0xe8c67c, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
  return { geo: _kupGeo, mat: _kupMat, hGeo: _halkaGeo, hMat: _halkaMat };
}

function stilEkle() {
  if (document.getElementById('ticaret-firtina-css')) return;
  const s = document.createElement('style');
  s.id = 'ticaret-firtina-css';
  s.textContent = `
/* Sağ Tarafta Mini Harita Altında Aktif Kargo Kartı (Fırtına Güvertesi) */
#ticaret-hud{position:relative;display:none;flex-direction:column;gap:7px;width:214px;padding:9px 10px;border-radius:7px;margin-top:2px;
  background:var(--v2-panel,linear-gradient(155deg,#0b1c26,#050d13));border:1px solid var(--v2-brass-mid,rgba(212,174,104,.64));
  box-shadow:var(--v2-shadow-hud,0 10px 26px rgba(0,0,0,.62));color:#ece3d2;font:500 11.5px/1.3 -apple-system,sans-serif;pointer-events:auto}
#ticaret-hud.acik{display:flex}
#ticaret-hud.bagimsiz{position:fixed;right:14px;top:330px;z-index:13}
.tch-ust-sat{display:flex;align-items:center;gap:8px;min-width:0}
.tch-ik{width:38px;height:38px;border-radius:6px;overflow:hidden;border:1px solid var(--v2-brass,rgba(212,174,104,.55));background:#061018;flex-shrink:0}
.tch-ik img{width:100%;height:100%;object-fit:cover;display:block}
.tch-bilgi{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
.tch-ad{font:700 12px/1.15 var(--v1-serif,Georgia,serif);color:#f5db98;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tch-alt-sat{display:flex;align-items:center;justify-content:space-between;gap:6px;font:700 10.5px/1 sans-serif}
.tch-slot{color:#d8cbb0;font-variant-numeric:tabular-nums}
.tch-hiz{color:#e86f5e;font-variant-numeric:tabular-nums}
.tch-hedef{font-size:11px;color:#b8c8d0;display:flex;align-items:center;justify-content:space-between;gap:6px;
  padding:4px 7px;border-radius:4px;background:rgba(5,13,19,.72);border:1px solid rgba(212,174,104,.18)}
.tch-hedef b{color:#f5ebd4;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tch-hedef span{color:#72dba8;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}
.tch-koruma{font:600 10.5px/1.15 sans-serif;color:#7ee4ff}
.tch-aks{display:flex;gap:6px}
.tch-btn{cursor:pointer;flex:1;padding:6px 8px;border-radius:5px;border:1px solid var(--v2-brass,rgba(212,174,104,.5));
  background:linear-gradient(180deg,#132b3a,#08151d);color:#f5db98;font:700 11px/1 sans-serif}
.tch-btn:hover{border-color:#ffe4a0;background:linear-gradient(180deg,#1a3b4f,#0b1c26)}
.tch-btn.teslim{background:linear-gradient(180deg,#1f6e49,#103d28);border-color:#72dba8;color:#eafff4}
.tch-btn.at{flex:0 0 auto;padding:6px 9px;border-color:rgba(232,111,94,.52);background:linear-gradient(180deg,#3d1717,#1c0a0a);color:#f5a79b}
.tch-btn.at:hover{border-color:#ff8f7e;background:linear-gradient(180deg,#5c1e1d,#2b0d0d);color:#fff}
.tch-btn.at.onay{border-color:#ff9b52;background:linear-gradient(180deg,#9c2c28,#5e1614);color:#fff5db}
/* Gemi isim plakasında adın hemen solundaki kare kargo işareti */
.ge-kargo-ik{display:none;align-items:center;justify-content:center;width:16px;height:16px;margin:0;border-radius:1px;
  background:#2d1a0a;border:1px solid #e8c67c;box-shadow:0 1px 4px rgba(0,0,0,.85);flex-shrink:0}
.ge-kargo-ik.aktif{display:inline-flex}
/* Dünya-içi Ticaret İskelesi & Yüzen Kutu Etiketleri */
.tc-iskele-is{position:absolute;left:0;top:0;transform:translate3d(-9999px,-9999px,0);pointer-events:auto;cursor:pointer;z-index:2}
.tc-iskele-ic{transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:4px}
.tc-iskele-mad{width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#193748,#07141c 76%);
  border:1.5px solid #e8c67c;box-shadow:0 0 0 2px rgba(5,13,19,.8),0 0 14px rgba(232,198,124,.38);display:flex;align-items:center;justify-content:center}
.tc-iskele-mad svg{width:19px;height:19px}
.tc-iskele-et{padding:3px 7px;border-radius:4px;background:rgba(7,19,26,.92);border:1px solid rgba(212,174,104,.5);text-align:center;white-space:nowrap}
.tc-iskele-et b{display:block;font:700 11px/1.1 var(--v1-serif,Georgia,serif);color:#f5db98}
.tc-iskele-et small{display:block;font:600 9.5px/1.1 sans-serif;color:#9ab0ba;margin-top:1px}
.tc-iskele-is.hedef .tc-iskele-mad{border-color:#72dba8;box-shadow:0 0 0 2px rgba(5,13,19,.85),0 0 18px rgba(114,219,168,.75)}
body.panel-acik #ticaret-hud,body.panel-acik #refakat-hud,body.panel-acik .tc-iskele-is{display:none!important}
#refakat-hud{position:relative;display:none;flex-direction:column;gap:6px;width:214px;padding:9px 10px;border-radius:7px;margin-top:4px;
  background:linear-gradient(155deg,#13241e,#061015);border:1px solid rgba(114,219,168,.58);
  box-shadow:0 10px 26px rgba(0,0,0,.62);color:#ece3d2;font:500 11.5px/1.3 -apple-system,sans-serif;pointer-events:auto}
#refakat-hud.acik{display:flex}
#muhafiz-davet-kutu{position:fixed;top:88px;right:18px;z-index:260;width:308px;padding:13px 14px;border-radius:8px;display:none;flex-direction:column;gap:9px;
  background:linear-gradient(180deg,rgba(28,20,12,.97),rgba(10,16,22,.98));border:1.5px solid #d8ab54;box-shadow:0 14px 36px rgba(0,0,0,.78);color:#f3e6cb;font:500 12px/1.35 -apple-system,sans-serif}
#muhafiz-davet-kutu.acik{display:flex}
.mdk-bas{display:flex;align-items:center;gap:8px}
.mdk-bas span{width:26px;height:26px;flex-shrink:0}
.mdk-bas span svg{width:100%;height:100%;display:block}
.mdk-bas b{font:700 14px/1.15 var(--v1-serif,Georgia,serif);color:#ffe39e}
.mdk-satirlar{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px;border-radius:6px;background:rgba(5,12,18,.82);border:1px solid rgba(196,154,84,.3)}
.mdk-satirlar div small{display:block;font-size:10.5px;color:#99aebd}
.mdk-satirlar div b{font:700 12.5px/1.2 -apple-system,sans-serif;font-variant-numeric:tabular-nums}
.mdk-aks{display:flex;gap:7px}
.mdk-aks button{cursor:pointer;flex:1;padding:7px 10px;border-radius:5px;font:700 12px/1 -apple-system,sans-serif;border:1px solid #c99a48;background:linear-gradient(180deg,#4a3114,#221508);color:#ffe7ac}
.mdk-aks button.kabul{border-color:#72dba8;background:linear-gradient(180deg,#1d6a46,#0e3824);color:#eafff3}
`;
  document.head.appendChild(s);
}

// ticaret15.webp üzerindeki liman noktaları (yüzde), HARITA_DUZENI sırasıyla
const HARITA_YERI = [
  [[16, 28], [32.5, 22], [50, 26], [67.5, 21], [84, 27]],
  [[17.5, 54], [33, 49], [49, 52], [67, 49.5], [83.5, 53]],
  [[16.5, 79], [32, 75], [50, 79.5], [67.5, 72], [83, 80]]
];
const HARITA_NOKTA = Object.fromEntries(HARITA_DUZENI.flatMap((sira, r) => sira.map((id, c) => [id, HARITA_YERI[r][c]])));
function rotaYolu(a, b) {
  const [x1, y1] = HARITA_NOKTA[a], [x2, y2] = HARITA_NOKTA[b];
  return `M${x1} ${y1 * .5625} Q${(x1 + x2) / 2 + (y2 - y1) * .18} ${((y1 + y2) / 2 - (x2 - x1) * .18) * .5625} ${x2} ${y2 * .5625}`;
}

const SANDIK_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="2" fill="#c08a42" stroke="#4a2c0c" stroke-width="2"/><path d="M6 6l20 20M26 6L6 26" stroke="#7a4e1c" stroke-width="3"/><rect x="3" y="3" width="26" height="26" rx="2" fill="none" stroke="#e8c67c" stroke-width="1"/></svg>';
const KILIT_SVG = '<svg class="kv-kilit-ikon" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M10 14v-3a6 6 0 0 1 12 0v3"/><rect x="6" y="14" width="20" height="13" rx="3"/><path d="M16 19v3.5"/></svg>';
const CAPA_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="6.5" r="3.2"/><path d="M16 9.7V28M10.5 13.5h11M5 19c1 6 5.5 9 11 9s10-3 11-9M3.5 21.5L5 18.5l3.2 1.6M28.5 21.5L27 18.5l-3.2 1.6"/></svg>';
const kalkan = n => `<span class="kv-kalkan" aria-label="Koruma ${n} / 3">${[0, 1, 2].map(i => `<i class="${i < n ? 'kv-dolu' : ''}"></i>`).join('')}</span>`;
const RENK = { dusuk: ['#72dba8', '114,219,168'], orta: ['#e8b85c', '232,184,92'], yuksek: ['#e86f5e', '232,111,94'] };
const TEHLIKE = {
  dusuk: { kafa: 1, soz: 'Sular sakin. Yine de gözünü ufuktan ayırma.' },
  orta: { kafa: 2, soz: 'Ufukta kara yelkenler görüldü. Toplar dolu olsun.' },
  yuksek: { kafa: 3, soz: 'Bu rotaya gidenin çoğu dönmedi. Ya servet, ya deniz dibi.' }
};
const KURUKAFA_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor"><g stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M9 30 39 44M39 30 9 44"/></g><path fill-rule="evenodd" d="M24 3C14 3 8 10 8 18c0 5 2 8 6 10v5c0 1.500 1 2.500 2.500 2.500h15c1.500 0 2.500-1 2.500-2.500v-5c4-2 6-5 6-10C40 10 34 3 24 3zM17 16a4.500 4.500 0 100 9 4.500 4.500 0 000-9zm14 0a4.500 4.500 0 100 9 4.500 4.500 0 000-9zm-7 9-2.500 5h5z"/></svg>';
const ARMA_SVG = '<svg class="tc-arma" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l5 3 6-.5 2 5.5 5 3.5-1.5 6 1.5 6-5 3.5-2 5.5-6-.5-5 3-5-3-6 .5-2-5.5-5-3.5 1.5-6L2 13.5 7 10l2-5.5 6 .5z" fill="#8e2a24" stroke="#f0cc7a" stroke-width="1.2"/><path d="M20 10l3 6.5 7 .8-5.2 4.7 1.5 7-6.3-3.6-6.3 3.6 1.5-7L10 17.3l7-.8z" fill="#ffe49a"/></svg>';

export function ticaretSistemiKur({
  S,
  C,
  ana,
  profil,
  oyuncuAl,
  oyuncuGemiAl,
  oyuncuCanAl,
  aktifHaritaAl,
  dusmanlarAl,
  agBagliMi,
  agAl = () => null,
  uzakOyuncularAl = () => null,
  canCubugu,
  canBariOturt,
  gulleEkle,
  halkaYap,
  halkaSil,
  kalkanYap,
  fx,
  hasarEkrana,
  hedefAyarla,
  ekonomiGuncelle,
  durumYolla,
  bildir,
  ses,
  denizeCik,
  gemiPortreleri = {},
  gemiSaydam = {},
  testKuzeyAcik = false
}) {
  stilEkle();
  profil.veri.ticaret = ticaretVeriTemizle(profil.veri.ticaret);

  const katman = document.getElementById('isim-katman') || document.body;
  // Muhafız kartları gemi satın alma ekranının resimlerini kullanır (çekilene kadar temiz kesim)
  const muhafizResmi = id => gemiPortreleri[id] || `/kaptan-kart/gemi/${id === 'kalyon' || id === 'korvet' ? id : 'elit'}-temiz.webp`;
  const saydamResmi = id => gemiSaydam[id] || `/kaptan-kart/gemi/${id === 'kalyon' || id === 'korvet' ? id : 'elit'}-temiz.webp`;
  let acik = false;
  let seciliTeklifIdx = 0;
  let seciliYuk = 4;
  let seciliKoruma = 'yok'; // 'yok' | 'altin' | 'inci' | 'oyuncu'
  const seciliAdet = { altin: 1, inci: 1 };
  const seciliOyuncuMuhafizlar = new Map();
  let aktifRefakatGorevi = null;
  let gelenMuhafizDavet = null;
  let kareSay = 0;
  let sonStokT = performance.now();

  // Harita başına rastgele 5 teklif panosu (5 dk otomatik, manuel yenileme 45 sn bekleme — sınırsız yenileme sömürüsü yok)
  const panoHaritaTeklifleri = {};
  const panoSonYenileMs = {}, panoAcikSayi = {};
  let sonManuelYenileMs = 0;
  function aktifTekliflerAl(hid, zorlaYenile = false) {
    const simdi = Date.now();
    const acikSayi = profil.veri.haritaAcilis.acik.length; // yeni harita açılınca pano hemen tazelenir
    const suresiDoldu = (simdi - (panoSonYenileMs[hid] || 0)) > 300000 || panoAcikSayi[hid] !== acikSayi;
    if (zorlaYenile || suresiDoldu || !panoHaritaTeklifleri[hid] || panoHaritaTeklifleri[hid].length !== 5) {
      panoHaritaTeklifleri[hid] = rastgeleTekliflerSec(hid, h => hedefGiris({ hedefHarita: h }).acik);
      panoSonYenileMs[hid] = simdi;
      panoAcikSayi[hid] = acikSayi;
      seciliTeklifIdx = 0;
    }
    return panoHaritaTeklifleri[hid];
  }

  // Kartlar ticari itibar rütbesiyle açılır; itibar düşerse yeniden kilitlenir
  const kilitliMi = t => (veriAl().itibar || 0) < t.gerekItibar;
  const kilitBildir = t => bildir?.(`🔒 ${ticariItibarBilgi(t.gerekItibar).ad} rütbesi gerekli: ${t.gerekItibar.toLocaleString('tr-TR')} ticari itibar (sende ${(veriAl().itibar || 0).toLocaleString('tr-TR')}).`, '#e8b85c');

  // Denizdeki MAKS 3 büyük koyu ahşap küp (batış ganimeti)
  const yuzenKutular = [];
  // Dünya-içi iskele madalyonları
  const iskeleDomlar = [];
  // Aktif kargo güverte grubu (MAKS 3 küp)
  let guverteKargoGrup = null;
  let sonGemiRef = null;
  let sonGuverteKupAdet = -1;

  // Modal & Aktif Kargo HUD
  const arka = document.createElement('div');
  arka.id = 'ticaret-arka';
  arka.innerHTML = `<div class="tc-pencere" role="dialog" aria-modal="true" aria-label="Kervan Loncası"></div>`;
  document.body.appendChild(arka);
  const pencere = arka.firstElementChild;
  arka.addEventListener('click', e => { if (e.target === arka && !imzali) acKapa(false); });
  pencere.innerHTML = `
    <header>
      <div class="kv-kim"><img src="/liman-portre/tuccar.webp" alt="Kervanbaşı" draggable="false"><div><h1 class="kv-baslik"></h1><p class="kv-ust-soz"></p></div></div>
      <nav class="kv-adimlar"></nav>
      <div class="kv-sag-ust"><div class="pz-kese"></div><div class="tc-itibar-ust-kutu"></div><button type="button" class="tc-kapat" id="tc-kapat" aria-label="Kapat">✕</button></div>
    </header>
    <main>
      <section class="kv-a1"><div class="kv-harita"><img src="/atlas/ticaret15.webp" alt="Deniz haritası" draggable="false" decoding="async"><div class="kv-harita-katman"></div></div><aside class="kv-istih"></aside><div class="kv-kartlar"></div></section>
      <section class="kv-a2">
        <aside class="kv-ambar"></aside>
        <div class="kv-masa"><img src="/atlas/ticaret15.webp" alt="" draggable="false"><p>Yüklü gemi korsanların gözünden kaçmaz.</p><div class="kv-guc"></div></div>
        <div class="kv-muhafizlar"></div>
      </section>
      <section class="kv-a3"></section>
    </main>
    <footer></footer>
    <canvas class="kv-hava" width="1440" height="810"></canvas>
    <div class="kv-kenar"></div>`;
  const el = sinif => pencere.querySelector('.' + sinif);
  let adimNo = 1, sonAdim = 0, imzali = false, imzaZamani = 0;
  let gorunen = null; // ekrandaki teklif, pano ve yeterlilik; olaylar bunu okur
  let sonHaritaImza = '', sonMuhafizImza = '';
  function muhafizAdayImzaAl() {
    const ag = agAl?.();
    if (!ag?.bagli || !Array.isArray(ag.profiller)) return '';
    const benimId = ag.id || '';
    return ag.profiller
      .filter(p => p.id !== benimId)
      .map(p => `${p.id}|${p.ad}|${p.seviye || 1}|${p.rutbeSv || 1}|${p.filoKisaltma || ''}|${p.grupId || ''}|${p.muhafizAcik !== false ? 1 : 0}|${p.muhafizPay ?? 5}|${p.kurtarilanKervan || 0}`)
      .sort()
      .join(';');
  }
  const efekt = kervanEfekt({
    pencere,
    ses,
    // Para yetmiyorsa imza başlamaz, seferBaslat uyarıyı verir
    imzaBaslayabilir: () => {
      if (imzali || !gorunen) return false;
      if (gorunen.imzaEngeli()) { seferBaslat(gorunen.teklif); return false; }
      return true;
    },
    imzalandi: () => {
      imzali = true;
      const teklif = gorunen.teklif;
      ciz();
      efekt.muhurVur();
      // Mühür darbesi (220 ms) + altın halka/ZANK yankısı tam görünsün, sonra sefer başlar
      imzaZamani = setTimeout(() => { seferBaslat(teklif); if (acik) { imzali = false; ciz(); } }, 1350);
    }
  });

  // ---- Canlı Pazar: panelin "Kendi malın" yolu ----
  let yukTuru = 'kontrat', pazarSaat = 0, basili = false;
  const kendiSeferim = () => { const sf = veriAl().aktifSefer; return sf?.pazarMi ? sf : null; };
  const kendiMi = () => pazarliMi(aktifHaritaAl()) && (veriAl().aktifSefer ? !!kendiSeferim() : yukTuru === 'mal');
  const pazar = pazarPanelKur({
    pencere, profil, agAl,
    buradaAl: aktifHaritaAl,
    limandaMi: () => { const oy = oyuncuAl?.(); return !!oy && limanYakinMi(oy.x, oy.z); },
    maxSlotAl: () => maxSlotAl(),
    seferAl: kendiSeferim,
    girisAl: h => hedefGiris({ hedefHarita: h }),
    degisti: pazarTazele,
    parca: { ikon, kutu, SANDIK_SVG, CAPA_SVG, KURUKAFA_SVG, RENK, HARITA_NOKTA, rotaYolu }
  });
  // Fiyatlar canlı: saniyede bir yalnız değişen alanlar yazılır. Basılıyken yazılmaz, düğme parmağın altından kaymasın
  function pazarTazele() {
    if (!acik || !kendiMi() || basili) return;
    if (!gorunen?.pazarda) return ciz();
    if (adimNo === 1) pazar.cizYuk();
    pazar.cizAlt(adimNo, gorunen.koruma);
  }
  pencere.addEventListener('pointerdown', () => { basili = true; });
  for (const olay of ['pointerup', 'pointercancel']) window.addEventListener(olay, () => setTimeout(() => { basili = false; }));

  const hud = document.createElement('div');
  hud.id = 'ticaret-hud';
  const refakatHud = document.createElement('div');
  refakatHud.id = 'refakat-hud';
  const mhKutu = document.getElementById('miniharita-kutu');
  if (mhKutu) {
    mhKutu.appendChild(hud);
    mhKutu.appendChild(refakatHud);
  } else {
    hud.classList.add('bagimsiz');
    document.body.appendChild(hud);
    document.body.appendChild(refakatHud);
  }

  const davetKutu = document.createElement('div');
  davetKutu.id = 'muhafiz-davet-kutu';
  document.body.appendChild(davetKutu);

  function kabulOyuncuMuhafizlarAl() {
    const ag = agAl?.();
    const profMap = new Map((ag?.profiller || []).map(p => [p.id, p]));
    const liste = [];
    for (const [oid, m] of seciliOyuncuMuhafizlar) {
      if (ag?.bagli && !profMap.has(oid)) {
        seciliOyuncuMuhafizlar.delete(oid);
        continue;
      }
      if (m.durum === 'kabul') liste.push(m);
    }
    return liste.slice(0, MUHAFIZ_MAX_TOPLAM);
  }

  function refakatHudGuncelle() {
    if (!aktifRefakatGorevi) {
      refakatHud.classList.remove('acik');
      return;
    }
    const g = aktifRefakatGorevi;
    refakatHud.classList.add('acik');
    refakatHud.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
        <b style="color:#8ef2be;font:700 12px/1.15 var(--v1-serif,Georgia,serif)">🛡 Muhafız: ${escMuhafiz(g.tuccarAd)}</b>
        <span style="font:700 10.5px/1 sans-serif;color:#ffe082">%${g.payYuzde} Pay</span>
      </div>
      <div class="tch-hedef">
        <b>→ ${escMuhafiz(g.hedefAd)}</b>
        <span>${escMuhafiz(g.mesafeMetin || 'Yakında')}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#b8c9d4;font-variant-numeric:tabular-nums">
        <span>Kefalet: <b style="color:#ffb4a4">${(g.kefaletAltin || 0).toLocaleString('tr-TR')}</b></span>
        <span>Kazanç: <b style="color:#72dba8">+${(g.toplamKazancAltin || 0).toLocaleString('tr-TR')}</b></span>
      </div>
    `;
  }

  function davetKutuCiz() {
    if (!gelenMuhafizDavet) {
      davetKutu.classList.remove('acik');
      return;
    }
    const d = gelenMuhafizDavet;
    davetKutu.classList.add('acik');
    davetKutu.innerHTML = `
      <div class="mdk-bas">
        <span>${rutbeMadalyonSvg(d.tuccarRutbe || 1)}</span>
        <div>
          <b>⚓ Kervan Muhafız Çağrısı</b>
          <div style="font-size:11.5px;color:#bfd0dc">${escMuhafiz(d.tuccarAd)} · <b>${escMuhafiz(d.kaynakAd)} → ${escMuhafiz(d.hedefAd)}</b></div>
        </div>
      </div>
      <div class="mdk-satirlar">
        <div><small>Senin Tarifen</small><b style="color:#ffe28a">%${d.payYuzde} Kâr Payı</b></div>
        <div><small>Kefalet Teminatın</small><b style="color:#ff9484">-${(d.kefaletAltin || 0).toLocaleString('tr-TR')} Altın</b></div>
        <div><small>Sağ Varış Kazancın</small><b style="color:#72dba8">+${(d.toplamKazancAltin || 0).toLocaleString('tr-TR')} Altın</b></div>
        <div><small>Çatışma Bonusu</small><b style="color:#7ee4ff">+%12 Ek Prim</b></div>
      </div>
      <div style="font-size:11px;color:#a8bac6">Kervan sağ varırsa kefaletin döner ve kâr payın ödenir; savaşta batarsa kefaletin yanar.</div>
      <div class="mdk-aks">
        <button type="button" data-mdk="red">Reddet</button>
        <button type="button" class="kabul" data-mdk="kabul">⚓ Kefaletle Kabul Et</button>
      </div>
    `;
    davetKutu.querySelector('[data-mdk="red"]')?.addEventListener('click', () => {
      agAl?.()?.kervanMuhafizCevapYolla?.(d.tuccarId, false);
      gelenMuhafizDavet = null;
      davetKutuCiz();
      ses?.esyaSec?.('kapat');
    });
    davetKutu.querySelector('[data-mdk="kabul"]')?.addEventListener('click', () => {
      if (veriAl().aktifSefer || aktifRefakatGorevi) {
        bildir?.('Aktif bir seferin veya muhafızlığın varken kabul edemezsin!', '#e86f5e');
        return;
      }
      if ((profil.veri.altin || 0) < (d.kefaletAltin || 0)) {
        bildir?.(`Yetersiz Altın! Kefalet için ${(d.kefaletAltin || 0).toLocaleString('tr-TR')} Altın gerekli.`, '#e86f5e');
        return;
      }
      agAl?.()?.kervanMuhafizCevapYolla?.(d.tuccarId, true);
      gelenMuhafizDavet = null;
      davetKutuCiz();
      ses?.esyaSec?.('tak');
      bildir?.(`🛡 ${d.tuccarAd} kaptanının refakat çağrısını onayladın — kontrat imzası bekleniyor.`, '#72dba8');
    });
  }

  // ==================== 3 ŞEFFAF DENİZ YÖN OKU (0-GC · ~18 ÜÇGEN · GÖLGESİZ) ====================
  const okShape = new THREE.Shape();
  okShape.moveTo(0, 3.1);
  okShape.lineTo(2.7, -1.2);
  okShape.lineTo(1.5, -1.8);
  okShape.lineTo(0, 0.75);
  okShape.lineTo(-1.5, -1.8);
  okShape.lineTo(-2.7, -1.2);
  okShape.closePath();
  const okGeo = new THREE.ShapeGeometry(okShape);
  okGeo.rotateX(Math.PI / 2); // +Y ucu → +Z ileri yönüne döner
  const yonOklari = [];
  const okGrup = new THREE.Group();
  okGrup.visible = false;
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf2cf7e,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const m = new THREE.Mesh(okGeo, mat);
    m.castShadow = false;
    m.receiveShadow = false;
    m.renderOrder = 3;
    okGrup.add(m);
    yonOklari.push({ mesh: m, mat });
  }
  S.add(okGrup);

  const veriAl = () => {
    if (!profil.veri.ticaret) profil.veri.ticaret = ticaretVeriTemizle(null);
    return profil.veri.ticaret;
  };
  const maxSlotAl = () => gemiAmbarSlotu(profil.veri.gemiModeli || 'korvet');

  function stokAl(teklifId) {
    const v = veriAl();
    if (v.stoklar[teklifId] === undefined) {
      // Başlangıçta canlı pazar hissi için 30..70 arası rastgele doğal stok
      v.stoklar[teklifId] = 30 + Math.floor(Math.random() * 41);
    }
    return v.stoklar[teklifId];
  }

  // Yalnız limandan kabul edilen görevin yükü gemiyi yavaşlatır; denizden toplanan sandıklar yavaşlatmaz
  const yavaslatanSlot = (sf, maxS) => !sf || sf.ganimetMi ? 0 : Math.min(maxS, sf.gorevDolu ?? sf.dolu);

  // Kendi malında yavaşlık malın cinsine göredir, kontratta kutu sayısına
  function kargoHizi(sf, maxS) {
    if (!sf?.pazarMi) return kargoHizBilgi(yavaslatanSlot(sf, maxS), maxS);
    const y = ambarYavasligi({ [sf.cins]: sf.gorevDolu }, maxS);
    return { hizCarpan: 1 - y / 100, yavaslamaYuzde: y };
  }
  // Yükün uzaktan çektiği korsan sayısı: kendi malında cinsine ve kutu sayısına göre, kontratta ve yağmada hep 3
  const kargoIlgisi = sf => sf?.pazarMi && sf.dolu <= sf.gorevDolu ? korsanIlgisi({ [sf.cins]: sf.gorevDolu }) : 3;

  function hizVeGemiSenkronla() {
    const oy = oyuncuAl?.();
    const sefer = veriAl().aktifSefer;
    const maxS = maxSlotAl();
    const dolu = sefer ? Math.min(maxS, sefer.dolu) : 0;
    const hb = kargoHizi(sefer, maxS);
    if (oy) {
      oy.kargoIlgi = kargoIlgisi(sefer);
      oy.kargoHizC = hb.hizCarpan;
      oy.kargoDolu = dolu;
      oy.kargoMax = maxS;
    }
    oyuncuCanAl?.()?.kargoAyarla?.(dolu);
    guverteKupuGuncelle(dolu, maxS);
    hudCiz(true);
    dunyaMotor?.senkronla?.();
  }

  function guverteKupuGuncelle(dolu, maxS) {
    const gemi = oyuncuGemiAl?.();
    if (!gemi) return;
    // Güvertede MAKS 3 küp (tek mesh 12 üçgen, gölgesiz)
    const kupAdet = Math.max(0, Math.min(3, dolu));
    if (gemi === sonGemiRef && kupAdet === sonGuverteKupAdet && (kupAdet === 0 || guverteKargoGrup?.parent === gemi)) return;
    if (guverteKargoGrup && guverteKargoGrup.parent) guverteKargoGrup.parent.remove(guverteKargoGrup);
    guverteKargoGrup = null;
    sonGemiRef = gemi;
    sonGuverteKupAdet = kupAdet;
    if (kupAdet <= 0) return;

    const { geo, mat } = kupKaynaklariAl();
    const g = new THREE.Group();
    g.name = 'ticaret_guverte_kup';
    const model = profil.veri.gemiModeli || 'korvet';
    const noktalar = model === 'korvet' ? [[-1.0, 2.2, 0], [2.4, 2.2, 0], [0.7, 2.2, 1.15]]
      : model === 'kalyon' ? [[0.8, 2.7, 0], [-3.8, 2.7, 0], [2.8, 2.7, 0]]
      : [[2.4, 3.0, 0], [-4.2, 3.0, 0], [0.7, 3.0, 1.25]];
    const sc = model === 'korvet' ? 0.76 : 0.92;
    for (let i = 0; i < Math.min(3, kupAdet, noktalar.length); i++) {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = false; m.receiveShadow = false;
      m.scale.setScalar(sc);
      m.position.set(noktalar[i][0], noktalar[i][1], noktalar[i][2]);
      m.rotation.y = i === 1 ? 0.08 : -0.05;
      g.add(m);
    }
    gemi.add(g);
    guverteKargoGrup = g;
  }

  function hedefKoordinatBul(sefer) {
    if (!sefer) return null;
    const hid = aktifHaritaAl();
    // Denizden toplanan kargo her limanda bozdurulur; kontrat yükü başka denizdeyse sıradaki geçiş gösterilir
    if (!sefer.ganimetMi && sefer.hedefHarita !== hid) return siradakiGecis(hid, sefer.hedefHarita);
    if (sefer.ganimetMi || sefer.hedefTur === 'liman') {
      const lim = HARITALAR[hid]?.liman?.guvenli;
      return lim ? { x: lim.x, z: lim.z, r: (lim.r || 74) + 18, ad: HARITALAR[hid].limanAd, gecitMi: false } : null;
    }
    const isk = (TICARET_ISKELELERI[hid] || []).find(x => x.id === sefer.hedefId);
    return isk ? { x: isk.x, z: isk.z, r: isk.r, ad: isk.ad, gecitMi: false } : null;
  }

  // Hedefe giden en kısa açık yoldaki ilk adım: o kenar (Ruh Koyu'nda geçit halkası)
  function siradakiGecis(hid, hedefH) {
    if (hid === 'ruh') {
      const bg = HARITALAR.ruh.buzGecidi;
      return { x: bg.x, z: bg.z, r: bg.r || 42, ad: bg.ad || 'Harita Geçidi', gecitMi: true };
    }
    const son = hedefH === 'ruh' ? 'map3' : hedefH;
    if (hid === son) return null; // Santorini'den Ruh Koyu'na [M] haritasından geçilir
    const kuyruk = haritaKomsulari(hid).map(k => ({ id: k.id, ilk: k })), gorulen = new Set([hid]);
    while (kuyruk.length) {
      const { id, ilk } = kuyruk.shift();
      if (gorulen.has(id) || !hedefGiris({ hedefHarita: id }).acik) continue;
      gorulen.add(id);
      if (id === son) {
        const oy = oyuncuAl?.();
        const cikis = kenarCikisNoktasi(hid, ilk.dx, ilk.dz, oy?.x, oy?.z, karada);
        const yon = ilk.dx > 0 ? 'Doğu' : ilk.dx < 0 ? 'Batı' : ilk.dz > 0 ? 'Güney' : 'Kuzey';
        return { x: cikis.x, z: cikis.z, r: 60, ad: `${DENIZ_ADI[ilk.id]} (${yon} kenarı)`, yon, gecitMi: true };
      }
      for (const k of haritaKomsulari(id)) kuyruk.push({ id: k.id, ilk });
    }
    return null;
  }

  function teslimYakinMi(sefer) {
    if (!sefer) return false;
    const oy = oyuncuAl?.();
    if (!oy) return false;
    const hid = aktifHaritaAl();
    if (sefer.ganimetMi) {
      if (limanYakinMi(oy.x, oy.z) && (Number(profil.veri.kanunsuzBitisMs) || 0) <= Date.now()) return true;
      return (TICARET_ISKELELERI[hid] || []).some(i => Math.hypot(oy.x - i.x, oy.z - i.z) <= i.r + 12);
    }
    if (sefer.hedefHarita !== hid) return false;
    if (sefer.hedefTur === 'liman') return limanYakinMi(oy.x, oy.z);
    const isk = (TICARET_ISKELELERI[hid] || []).find(i => i.id === sefer.hedefId);
    return !!isk && Math.hypot(oy.x - isk.x, oy.z - isk.z) <= isk.r + 14;
  }

  let kontratKutlamaEl = null, kontratKutlamaCikT = 0, kontratKutlamaSilT = 0;
  function kontratTamamKutla({
    ustEtiket = 'Kervan Loncası · Teslimat',
    baslik = 'Kontratı Tamamladın',
    rotaMetin = '',
    netKar = 0,
    karEtiket = 'Kâr',
    teminatIade = 0,
    teminatEtiket = 'Teminat İadesi',
    inciOdul = 0,
    itibarKazanc = 0,
    tecrube = 0
  }) {
    clearTimeout(kontratKutlamaCikT);
    clearTimeout(kontratKutlamaSilT);
    kontratKutlamaEl?.remove();
    const fmt = n => Math.round(Number(n) || 0).toLocaleString('tr-TR');
    const cipler = [];
    if (netKar > 0) cipler.push(`<span class="kt-chip kt-kar" style="--cd:${(.24 + cipler.length * .07).toFixed(2)}s">${ikon('altin', 20)}+${fmt(netKar)} <small>${karEtiket}</small></span>`);
    if (teminatIade > 0) cipler.push(`<span class="kt-chip" style="--cd:${(.24 + cipler.length * .07).toFixed(2)}s">${ikon('altin', 20)}+${fmt(teminatIade)} <small>${teminatEtiket}</small></span>`);
    if (inciOdul > 0) cipler.push(`<span class="kt-chip kt-inci" style="--cd:${(.24 + cipler.length * .07).toFixed(2)}s">${ikon('inci', 20)}+${fmt(inciOdul)} <small>İnci</small></span>`);
    if (itibarKazanc > 0) cipler.push(`<span class="kt-chip kt-itibar" style="--cd:${(.24 + cipler.length * .07).toFixed(2)}s">${ikon('itibar', 20)}+${fmt(itibarKazanc)} <small>İtibar</small></span>`);
    if (tecrube > 0) cipler.push(`<span class="kt-chip" style="--cd:${(.24 + cipler.length * .07).toFixed(2)}s">+${fmt(tecrube)} <small>Tecrübe</small></span>`);
    const kivNoktalar = [
      [-96, -24, '.08s'], [98, -22, '.1s'], [-66, -48, '.14s'], [68, -46, '.12s'],
      [-126, 8, '.16s'], [128, 10, '.15s'], [-42, 34, '.18s'], [44, 34, '.17s']
    ];
    const kivHTML = kivNoktalar.map(([kx, ky, kd]) => `<i style="--kx:${kx}px;--ky:${ky}px;--kd:${kd}"></i>`).join('');
    const kutu = document.createElement('div');
    kutu.id = 'kontrat-tamam-kutlama';
    kutu.setAttribute('role', 'status');
    kutu.setAttribute('aria-live', 'polite');
    kutu.innerHTML = `
      <div class="kt-hale" aria-hidden="true"></div>
      <div class="kt-arma-kap" aria-hidden="true">
        <i class="kt-arma-halka"></i>
        <i class="kt-arma-halka kt-h2"></i>
        <div class="kt-kivilcim">${kivHTML}</div>
        <div class="kt-arma">${TERAZI_SVG}</div>
      </div>
      <div class="kt-serit">
        <i class="kt-cizgi ust" aria-hidden="true"></i>
        <i class="kt-cizgi alt" aria-hidden="true"></i>
        <i class="kt-parilti-gecis" aria-hidden="true"></i>
        <div class="kt-ust-etiket">${escMuhafiz(ustEtiket)}</div>
        <div class="kt-baslik">${escMuhafiz(baslik)}</div>
        ${rotaMetin ? `<div class="kt-rota">${escMuhafiz(rotaMetin)}</div>` : ''}
        ${cipler.length ? `<div class="kt-oduller">${cipler.join('')}</div>` : ''}
      </div>
    `;
    document.body.appendChild(kutu);
    kontratKutlamaEl = kutu;
    if (ses?.kontratTamam) ses.kontratTamam();
    else ses?.satinAl?.();
    const oy = oyuncuAl?.();
    if (oy) dunyaMotor?.teslimEfekti?.(oy.x, oy.z);
    kontratKutlamaCikT = setTimeout(() => kutu.classList.add('kt-cik'), 3350);
    kontratKutlamaSilT = setTimeout(() => {
      if (kontratKutlamaEl === kutu) kontratKutlamaEl = null;
      kutu.remove();
    }, 4100);
  }

  function seferiTeslimEt() {
    const v = veriAl();
    const sf = v.aktifSefer;
    if (!sf) return;
    if (!teslimYakinMi(sf)) {
      bildir?.(`Teslim için ${sf.hedefAd} iskelesine yanaşmalısın!`, '#e8b85c');
      return;
    }
    if (sf.pazarMi) return acKapa(true); // kendi malında satış kararı panelde verilir
    const itb = ticariItibarBilgi(v.itibar);
    let odeme = 0, netKar = 0, itibarKazanc = 0, teminatIade = 0;
    if (sf.ganimetMi) {
      // Anti-sömürü: yağma kargo sermaye değeri zaten yanan teminatın %68 tavanına göre hesaplanmıştır
      odeme = Math.round(sf.sermaye);
      netKar = odeme;
    } else {
      teminatIade = Math.max(0, Math.round(sf.teminat ?? teminatHesapla(sf.sermaye, sf.risk).tutar));
      const brutKar = Math.round(sf.sermaye * sf.bazKar * sf.atc * (1 + itb.bonus / 100));
      const kesilenPayOran = Array.isArray(sf.oyuncuMuhafizlar)
        ? Math.min(20, sf.oyuncuMuhafizlar.reduce((t, m) => t + muhafizPayTemizle(m.istenenPay), 0))
        : 0;
      const kesilenMuhafizPay = Math.round(brutKar * (kesilenPayOran / 100));
      netKar = Math.max(0, brutKar - kesilenMuhafizPay);
      odeme = teminatIade + netKar;
      itibarKazanc = sf.itibarOdul || 6;
      v.itibar += itibarKazanc;
      if (sf.inciOdul) profil.veri.inci = Math.round((profil.veri.inci || 0) + sf.inciOdul);
      v.tamamlanan = (v.tamamlanan || 0) + 1;
      v.stoklar[sf.id] = Math.min(90, stokAl(sf.id) + 18);
      profil.seyirOlay?.('kervan', { harita: aktifHaritaAl(), mal: sf.mal });
      if (Array.isArray(sf.oyuncuMuhafizlar) && sf.oyuncuMuhafizlar.length) {
        agAl?.()?.kervanTeslimYolla?.({
          seferNo: sf.seferNo,
          teminat: teminatIade,
          brutKar,
          inciOdul: sf.inciOdul || 0,
          itibarOdul: itibarKazanc,
          mal: sf.mal,
          hedefHarita: aktifHaritaAl()
        });
      } else if (agAl?.()?.bagli) {
        agAl().filoLoncaPrimYolla?.('kervan', brutKar, aktifHaritaAl());
      } else {
        profil.kervanLoncaPrimiIsle?.(brutKar, aktifHaritaAl());
      }
    }
    profil.veri.altin = Math.round((profil.veri.altin || 0) + odeme);
    v.aktifSefer = null;
    profil.kaydet();
    hizVeGemiSenkronla();
    ekonomiGuncelle?.();
    durumYolla?.();
    if (sf.ganimetMi) {
      ses?.satinAl?.();
      bildir?.(`Kaçak Kargo Satıldı: +${odeme.toLocaleString('tr-TR')} Altın!`, '#72dba8');
    } else {
      kontratTamamKutla({
        ustEtiket: 'Kervan Loncası · Sefer Tamamlandı',
        baslik: 'Kontratı Tamamladın',
        rotaMetin: `${sf.dolu} Sandık ${sf.mal} · ${sf.hedefAd}`,
        netKar,
        karEtiket: 'Altın Kâr',
        teminatIade,
        teminatEtiket: 'Teminat İadesi',
        inciOdul: sf.inciOdul || 0,
        itibarKazanc
      });
    }
    if (acik) ciz();
  }

  // Hedef deniz henüz açılmadıysa kontrat imzalanmaz (teminat boşa bağlanmasın)
  const hedefGiris = teklif => profil.haritaGiris(teklif.hedefHarita, testKuzeyAcik);

  const muhafizKaydi = liste => liste.map(m => ({
    id: m.id,
    uyeNo: m.uyeNo || '',
    ad: m.ad,
    seviye: m.seviye,
    istenenPay: muhafizPayTemizle(m.istenenPay)
  }));
  // Sefer yazıldıktan sonra: kaydet, limandan çık, rotayı çiz
  function yolaCikar() {
    seciliOyuncuMuhafizlar.clear();
    profil.kaydet();
    ses?.satinAl?.();
    hizVeGemiSenkronla();
    ekonomiGuncelle?.();
    durumYolla?.();
    denizeCik?.();
    acKapa(false);
    const k = hedefKoordinatBul(veriAl().aktifSefer);
    if (k && hedefAyarla) hedefAyarla(k.x, k.z);
    return k;
  }

  // ==================== KENDİ MALIN: AL, YÖN DEĞİŞTİR, SAT ====================
  async function maliAl() {
    const v = veriAl(), x = pazar.secim(), hid = aktifHaritaAl();
    if (!x || v.aktifSefer || pazar.mesgul) return;
    const { koruma: k, teklif } = gorunen, tip = seciliKoruma;
    const kabul = tip === 'oyuncu' ? kabulOyuncuMuhafizlarAl() : [];
    if (tip === 'oyuncu' && !kabul.length) return;
    if ((profil.veri.altin || 0) < x.bedel + k.altin || (profil.veri.inci || 0) < k.inci) return;
    const cevap = pazar.al(x);
    ciz();
    const r = await cevap;
    if (!r.ok || v.aktifSefer) {
      if (r.hata) bildir?.(r.hata, '#e8b85c');
      if (acik) ciz();
      return;
    }
    profil.veri.altin = Math.max(0, Math.round((profil.veri.altin || 0) - r.bedel - k.altin));
    if (k.inci) profil.veri.inci = Math.max(0, profil.veri.inci - k.inci);
    const seferNo = Date.now() % 1e9;
    v.aktifSefer = {
      ...teklif,
      kaynakHarita: hid,
      dolu: x.n, gorevDolu: x.n, maxSlot: maxSlotAl(),
      sermaye: r.bedel, teminat: 0, bazKar: 0, atc: 1, itibarOdul: 0, inciOdul: 0,
      koruma: tip,
      korumaAdet: tip === 'oyuncu' ? kabul.length : tip === 'yok' ? 0 : seciliAdet[tip],
      oyuncuMuhafizlar: muhafizKaydi(kabul),
      seferNo,
      ganimetMi: false,
      pazarMi: true, deniz: hid, cins: x.c, bedel: r.bedel, alisMs: r.ms, muhafizUcreti: k.altin
    };
    if (kabul.length) {
      agAl?.()?.kervanSozlesmeBaslatYolla?.({
        seferNo, mal: x.mal, kaynakHarita: hid, hedefHarita: x.h, hedefAd: teklif.hedefAd,
        teminat: gorunen.tem, brutKar: gorunen.brutKar, inciOdul: 0, itibarOdul: 0,
        muhafizlar: v.aktifSefer.oyuncuMuhafizlar
      });
    }
    yolaCikar();
    bildir?.(`${x.n} kutu ${x.mal} ${r.bedel.toLocaleString('tr-TR')} altına alındı. Rota: ${teklif.hedefAd}`, '#f5db98');
  }

  // Fiyat beğenilmedi ya da daha iyisi çıktı: mal başka limana gider
  function maliGotur() {
    const sf = kendiSeferim(), x = pazar.secim();
    if (!sf || !x || x.burada) return;
    sf.hedefHarita = x.h;
    sf.hedefAd = DENIZ_ADI[x.h];
    profil.kaydet();
    hudCiz(true);
    rotayaCik();
  }

  async function maliSat() {
    const v = veriAl(), sf = kendiSeferim(), x = pazar.secim(), hid = aktifHaritaAl();
    if (!sf || !x?.burada || pazar.mesgul) return;
    const cevap = pazar.sat(x);
    ciz();
    const r = await cevap;
    if (!r.ok || v.aktifSefer !== sf) {
      if (r.hata) bildir?.(r.hata, '#e8b85c');
      if (acik) ciz();
      return;
    }
    const muhafizlar = sf.oyuncuMuhafizlar || [], yolYok = sf.kaynakHarita === hid;
    const kar = r.gelir - sf.bedel - (sf.muhafizUcreti || 0);
    const pay = yolYok ? 0 : Math.round(Math.max(0, kar) * Math.min(20, muhafizlar.reduce((t, m) => t + muhafizPayTemizle(m.istenenPay), 0)) / 100);
    const net = kar - pay, xp = ticaretXp(sf.kaynakHarita, net);
    if (muhafizlar.length && yolYok) {
      agAl?.()?.kervanIptalYolla?.({ seferNo: sf.seferNo }); // yol gidilmedi: muhafız prim almaz, kefaleti döner (al-sat döngüsüyle prim basılmasın)
    } else if (muhafizlar.length) {
      agAl?.()?.kervanTeslimYolla?.({ seferNo: sf.seferNo, brutKar: Math.max(1, kar), inciOdul: 0, itibarOdul: 0, mal: sf.mal, hedefHarita: hid });
    }
    profil.veri.altin = Math.round((profil.veri.altin || 0) + r.gelir - pay);
    // Yolda toplanan sandıklar pazarda satılmaz, yağma yükü olarak ambarda kalır
    const fazla = sf.dolu - sf.gorevDolu;
    v.aktifSefer = fazla > 0 ? yagmaSeferi(sf.yagmaMal, fazla, sf.yagmaDeger, hid) : null;
    yukTuru = 'mal'; // satıştan sonra panel pazarda kalır, sıradaki mal seçilir
    profil.kaydet();
    hizVeGemiSenkronla();
    if (xp > 0) profil.xpEkle?.(xp);
    ekonomiGuncelle?.();
    durumYolla?.();
    const tl = n => Math.round(n).toLocaleString('tr-TR');
    if (net > 0) {
      kontratTamamKutla({
        ustEtiket: `${DENIZ_ADI[hid]} · Pazar`,
        baslik: 'Malını Sattın',
        rotaMetin: `${sf.gorevDolu} Kutu ${sf.mal} · ${DENIZ_ADI[sf.kaynakHarita]} → ${DENIZ_ADI[hid]}`,
        netKar: net,
        karEtiket: 'Net Kâr',
        tecrube: xp
      });
    } else {
      ses?.satinAl?.();
      bildir?.(`Mal ${tl(r.gelir)} altına satıldı. Net zarar: ${tl(-net)} altın`, '#e86f5e');
    }
    if (acik) ciz();
  }

  const yagmaSeferi = (mal, adet, deger, hid) => ({
    id: 'yagma', mal, kaynakHarita: hid, hedefHarita: hid,
    hedefTur: 'iskele', hedefId: '', hedefAd: 'En Yakın Ticaret İskelesi',
    risk: 'orta', dolu: adet, maxSlot: maxSlotAl(),
    sermaye: deger, teminat: 0, bazKar: 0.25, atc: 1,
    itibarOdul: 0, koruma: 'yok', korumaAdet: 0, ganimetMi: true
  });

  function seferBaslat(teklif) {
    const v = veriAl();
    if (v.aktifSefer) {
      bildir?.('Zaten aktif bir ticaret seferin var!', '#e8b85c');
      return;
    }
    if (kilitliMi(teklif)) { kilitBildir(teklif); return; }
    const giris = hedefGiris(teklif);
    if (!giris.acik) {
      bildir?.(`🔒 ${giris.sebep}`, '#e86f5e');
      return;
    }
    const hid = aktifHaritaAl();
    const maxS = maxSlotAl();
    const dolu = Math.max(1, Math.min(maxS, seciliYuk));
    const malDegeri = dolu * yukDegeri(hid);
    const tem = teminatHesapla(malDegeri, teklif.risk, teklif.rota);
    const kabulMuhafizlar = seciliKoruma === 'oyuncu' ? kabulOyuncuMuhafizlarAl() : [];
    if (seciliKoruma === 'oyuncu' && !kabulMuhafizlar.length) {
      bildir?.('Önce en az 1 Kaptan Muhafızı davet edip onayını almalısın (veya başka koruma seç).', '#e8b85c');
      return;
    }
    const kor = korumaFiyatHesapla(malDegeri, dolu, teklif.risk, seciliAdet[seciliKoruma]);
    const gerekAltin = tem.tutar + (seciliKoruma === 'altin' ? kor.altin : 0);
    const gerekInci = seciliKoruma === 'inci' ? kor.inci : 0;

    if ((profil.veri.altin || 0) < gerekAltin) {
      bildir?.(`Yetersiz Altın! Teminat + Çıkış: ${gerekAltin.toLocaleString('tr-TR')} Altın`, '#e86f5e');
      return;
    }
    if ((profil.veri.inci || 0) < gerekInci) {
      bildir?.(`Yetersiz İnci! Gereken: ${gerekInci.toLocaleString('tr-TR')} İnci`, '#7ee4ff');
      return;
    }

    profil.veri.altin -= gerekAltin;
    if (gerekInci > 0) profil.veri.inci -= gerekInci;
    const at = arzTalepDurum(stokAl(teklif.id));
    const itbTip = seciliKoruma === 'oyuncu' ? 'yok' : seciliKoruma;
    const itbHesap = korumaItibarHesapla(teklif.itibar, itbTip, dolu, maxS, seciliAdet[seciliKoruma]);
    const seferNo = Date.now() % 1e9;
    const inciOdul = seferInciOdulu(teklif.risk, dolu, ticariItibarBilgi(v.itibar).bonus, teklif.rota);
    const brutKarTahmin = Math.round(malDegeri * teklif.bazKar * at.carpan * (1 + ticariItibarBilgi(v.itibar).bonus / 100));
    v.aktifSefer = {
      id: teklif.id,
      ikon: teklif.ikon,
      mal: teklif.mal,
      kaynakHarita: hid,
      hedefHarita: teklif.hedefHarita,
      hedefTur: teklif.hedefTur,
      hedefId: teklif.hedefId,
      hedefAd: teklif.hedefAd,
      risk: teklif.risk,
      dolu,
      gorevDolu: dolu,
      maxSlot: maxS,
      sermaye: malDegeri,
      teminat: tem.tutar,
      bazKar: teklif.bazKar,
      atc: at.carpan,
      itibarOdul: itbHesap.itibar,
      inciOdul,
      koruma: seciliKoruma,
      korumaAdet: seciliKoruma === 'oyuncu' ? kabulMuhafizlar.length : (seciliKoruma === 'yok' ? 0 : kor.gemiAdet),
      oyuncuMuhafizlar: muhafizKaydi(kabulMuhafizlar),
      seferNo,
      ganimetMi: false
    };
    if (kabulMuhafizlar.length) {
      agAl?.()?.kervanSozlesmeBaslatYolla?.({
        seferNo,
        mal: teklif.mal,
        kaynakHarita: hid,
        hedefHarita: teklif.hedefHarita,
        hedefAd: teklif.hedefAd,
        teminat: tem.tutar,
        brutKar: brutKarTahmin,
        inciOdul,
        itibarOdul: itbHesap.itibar,
        muhafizlar: v.aktifSefer.oyuncuMuhafizlar
      });
    }
    const k = yolaCikar();
    bildir?.(`Sefer Başladı: ${dolu} Sandık ${teklif.mal} (Teminat ${tem.tutar.toLocaleString('tr-TR')} Altın)${k ? '' : ' · [M] haritasından Ruh Koyu\'na geç'}`, '#f5db98');
  }

  // Acil kaçış: gemideki tüm malları denize at → anında tam hıza dön (teminat yanar, maks 3 büyük kutu denize düşer)
  // Başarısız sefer, teslimde kazanılacaktan biraz fazla itibar götürür (denizden toplanan ganimet görev sayılmaz)
  let itibarToast = null, itibarToastZaman = 0;
  function itibarKaybet(v, sf, sebep) {
    if (!sf || sf.ganimetMi || sf.pazarMi) return;
    const kayip = Math.min(v.itibar || 0, seferItibarKaybi(sf.itibarOdul || 6));
    if (kayip <= 0) return;
    v.itibar -= kayip;
    profil.kaydet();
    // Kral Katili kaybı gibi bildirim; aynı anda çıkabildikleri için ayrı kutuda, onun altında
    itibarToast ||= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'itibar-toast' }));
    itibarToast.textContent = `⚖ ${sebep}: -${kayip.toLocaleString('tr-TR')} Ticari İtibar kaybedildi!`;
    itibarToast.classList.remove('goster');
    void itibarToast.offsetWidth; // animasyon baştan oynasın
    itibarToast.classList.add('goster');
    clearTimeout(itibarToastZaman);
    itibarToastZaman = setTimeout(() => itibarToast.classList.remove('goster'), 4600);
    ses?.itibarKaybi?.();
  }

  function mallariDenizeAt() {
    const v = veriAl();
    const sf = v.aktifSefer;
    if (!sf || sf.dolu <= 0) return;
    const oy = oyuncuAl?.();
    const hid = aktifHaritaAl();
    const bt = batisPaketleriHesapla(sf.dolu);
    const yananTeminat = sf.pazarMi ? sf.bedel : sf.teminat ?? teminatHesapla(sf.sermaye || 0, sf.risk).tutar;
    const toplamSlot = sf.dolu;
    itibarKaybet(v, sf, 'Mallar Ziyan Oldu');
    v.aktifSefer = null;
    profil.kaydet();
    hizVeGemiSenkronla();
    ekonomiGuncelle?.();
    durumYolla?.();
    if (oy && bt.paketler.length > 0) {
      const arkaX = oy.x - Math.cos(oy.h || 0) * 18;
      const arkaZ = oy.z + Math.sin(oy.h || 0) * 18;
      denizKupuSac(arkaX, arkaZ, sf.mal, bt.paketler, sf.kaynakHarita || hid, yananTeminat, toplamSlot, 1, 5.5);
    }
    ses?.esyaSec?.('kapat');
    bildir?.(`Mallar denize atıldı! Tam hıza döndün (${bt.kutuSayi} büyük kutu suya bırakıldı).`, '#e8b85c');
    if (acik) ciz();
  }

  // ==================== 0-GC AKTİF KARGO HUD ====================
  let hudImza = '';
  let hudMesafeEl = null;
  let sonHudDist = -1;
  let atOnayZaman = 0;
  let _vw = window.innerWidth;
  let _vh = window.innerHeight;
  window.addEventListener('resize', () => { _vw = window.innerWidth; _vh = window.innerHeight; }, { passive: true });

  function hudCiz(zorla = false) {
    const sf = veriAl().aktifSefer;
    if (!sf) {
      if (hudImza !== '') { hudImza = ''; hudMesafeEl = null; sonHudDist = -1; hud.classList.remove('acik'); }
      return;
    }
    const oy = oyuncuAl?.();
    const maxS = maxSlotAl();
    const hk = hedefKoordinatBul(sf);
    const dist = (oy && hk) ? Math.round(Math.hypot(oy.x - hk.x, oy.z - hk.z)) : 0;
    const teslimHazir = teslimYakinMi(sf);
    const mesafeYazi = !hk ? '[M] Ruh Koyu' : hk.yon ? `${hk.yon} · ${dist} m` : `${dist} m`;
    const imza = `${sf.id}|${sf.dolu}|${maxS}|${sf.koruma}|${sf.korumaAdet}|${sf.hedefHarita}|${teslimHazir ? 1 : 0}`;
    if (!zorla && imza === hudImza) {
      if (hudMesafeEl && dist !== sonHudDist) {
        sonHudDist = dist;
        hudMesafeEl.textContent = mesafeYazi;
      }
      return;
    }
    hudImza = imza;
    sonHudDist = dist;
    const hb = kargoHizi(sf, maxS);
    const ikonSrc = sf.ikon ? `/ticaret-ikon/${sf.ikon}.webp` : '/ticaret-ikon/s_muhur.webp';
    hud.classList.add('acik');
    hud.innerHTML = `
      <div class="tch-ust-sat">
        <div class="tch-ik"><img src="${ikonSrc}" alt="${sf.mal}" draggable="false"></div>
        <div class="tch-bilgi">
          <div class="tch-ad">${sf.mal}</div>
          <div class="tch-alt-sat">
            <span class="tch-slot">${sf.dolu}/${maxS} Slot</span>
            <span class="tch-hiz">Hız -%${hb.yavaslamaYuzde}</span>
          </div>
        </div>
      </div>
      <div class="tch-hedef">
        <b>→ ${sf.ganimetMi ? 'En Yakın İskele' : sf.hedefAd}</b>
        <span id="tch-dist">${mesafeYazi}</span>
      </div>
      ${sf.korumaAdet > 0 ? `<div class="tch-koruma">Muhafız: ${sf.koruma === 'oyuncu' ? (sf.oyuncuMuhafizlar || []).map(m => `${escMuhafiz(m.ad)} (%${m.istenenPay})`).join(', ') : `${sf.korumaAdet}× ${sf.koruma === 'inci' ? 'Fırkateyn' : 'Kalyon'}`}</div>` : ''}
      <div class="tch-aks">
        ${teslimHazir
          ? `<button type="button" class="tch-btn teslim" id="tch-teslim-btn">${sf.pazarMi ? 'Pazara Çık' : 'Yükü Teslim Et'}</button>`
          : `<button type="button" class="tch-btn" id="tch-rota-btn">Rotaya Yelken Aç</button>`}
        <button type="button" class="tch-btn at" id="tch-at-btn" title="Malları denize atıp tam hıza dön">Malları At</button>
      </div>
    `;
    hudMesafeEl = hud.querySelector('#tch-dist');
    hud.querySelector('#tch-teslim-btn')?.addEventListener('click', seferiTeslimEt);
    hud.querySelector('#tch-rota-btn')?.addEventListener('click', () => {
      const k = hedefKoordinatBul(sf);
      if (k && hedefAyarla) {
        hedefAyarla(k.x, k.z);
        bildir?.(`Rota çizildi → ${k.ad}`, '#f5db98');
      }
    });
    const atBtn = hud.querySelector('#tch-at-btn');
    atBtn?.addEventListener('click', () => {
      const simdi = performance.now();
      if (simdi < atOnayZaman) {
        atOnayZaman = 0;
        mallariDenizeAt();
      } else {
        atOnayZaman = simdi + 3500;
        atBtn.classList.add('onay');
        atBtn.textContent = 'Emin misin?';
        setTimeout(() => {
          if (performance.now() >= atOnayZaman && atBtn.isConnected) {
            atBtn.classList.remove('onay');
            atBtn.textContent = 'Malları At';
          }
        }, 3600);
      }
    });
  }

  function ciz() {
    const hid = aktifHaritaAl();
    const bolge = TICARET_TEKLIFLERI[hid] || TICARET_TEKLIFLERI.map3;
    const teklifler = aktifTekliflerAl(hid);
    const v = veriAl();
    const sf = v.aktifSefer;
    const kendi = kendiMi(), x = kendi ? pazar.secim() : null; // Canlı Pazar'da seçili mal ve hedef
    // Pano yenilenirse seçili teklif değişmiş olur: ilk adıma dön. Aktif seferde yeni kontrat yok.
    if (sf || (!kendi && gorunen && gorunen.teklifler !== teklifler)) { adimNo = 1; imzali = false; }
    if (kendi && (!x || x.c === 'kacak')) { adimNo = 1; seciliKoruma = 'yok'; } // kaçak yüke muhafız tutulmaz
    const itb = ticariItibarBilgi(v.itibar);
    const maxS = maxSlotAl();
    seciliYuk = Math.max(1, Math.min(maxS, x?.n || seciliYuk || maxS));
    if (!teklifler[seciliTeklifIdx] || kilitliMi(teklifler[seciliTeklifIdx])) seciliTeklifIdx = 0;
    const teklif = !kendi ? teklifler[seciliTeklifIdx] : {
      id: `pazar_${x?.c}`, mal: x?.mal, ikon: x?.ikon, itibar: 0,
      hedefHarita: x?.h, hedefTur: 'liman', hedefId: '', hedefAd: DENIZ_ADI[x?.h], risk: !x || x.burada ? 'dusuk' : ILGI_RISK[x.ilgi]
    };
    const malDegeri = seciliYuk * yukDegeri(hid);
    const tem = teminatHesapla(malDegeri, teklif.risk, teklif.rota).tutar;
    const brutKarAl = t => Math.round(malDegeri * t.bazKar * arzTalepDurum(stokAl(t.id)).carpan * (1 + itb.bonus / 100));
    const brutKar = kendi ? Math.max(0, x?.net || 0) : brutKarAl(teklif);
    const kor = korumaFiyatHesapla(malDegeri, seciliYuk, teklif.risk, seciliAdet[seciliKoruma]);
    const fiyat = tip => korumaFiyatHesapla(malDegeri, seciliYuk, teklif.risk, seciliAdet[tip]);
    const itibarAl = tip => korumaItibarHesapla(teklif.itibar, tip === 'oyuncu' ? 'yok' : tip, seciliYuk, maxS, seciliAdet[tip] || 1).itibar;
    const kabulOyuncular = kabulOyuncuMuhafizlarAl();
    const oyuncuPayOran = seciliKoruma === 'oyuncu'
      ? Math.min(20, kabulOyuncular.reduce((t, m) => t + muhafizPayTemizle(m.istenenPay), 0))
      : 0;
    const oyuncuKesilenAltin = seciliKoruma === 'oyuncu' ? Math.round(brutKar * (oyuncuPayOran / 100)) : 0;
    const korAltin = seciliKoruma === 'altin' ? kor.altin : 0;
    const korInci = seciliKoruma === 'inci' ? kor.inci : 0;
    const inciOdul = kendi ? 0 : seferInciOdulu(teklif.risk, seciliYuk, itb.bonus, teklif.rota);
    const hiz = kendi ? x?.hiz || 0 : kargoHizBilgi(seciliYuk, maxS).yavaslamaYuzde;
    const kaynakAd = bolge.kaynakAd || HARITALAR[hid]?.limanAd || 'Liman';
    const kafa = TEHLIKE[teklif.risk].kafa;
    const tl = n => n.toLocaleString('tr-TR');
    const muhafizSay = seciliKoruma === 'oyuncu' ? kabulOyuncular.length : (seciliKoruma === 'yok' ? 0 : kor.gemiAdet);
    const muhafizAd = seciliKoruma === 'oyuncu' ? kabulOyuncular.map(m => m.ad).join(' & ') : (seciliKoruma === 'inci' ? 'Fırkateyn' : 'Kalyon');
    const kafalar = `<span class="kv-kurukafalar" aria-label="Tehlike ${kafa} / 3">${[0, 1, 2].map(i => `<i class="${i < kafa ? 'kv-dolu' : ''}">${KURUKAFA_SVG}</i>`).join('')}</span>`;
    gorunen = {
      teklif, teklifler, tem, brutKar, inciOdul, pazarda: !!x,
      koruma: { altin: korAltin, inci: korInci, pay: oyuncuPayOran, engel: seciliKoruma === 'oyuncu' && !kabulOyuncular.length },
      imzaEngeli: () => !!veriAl().aktifSefer || !hedefGiris(teklif).acik || (seciliKoruma === 'oyuncu' && !kabulOyuncular.length) || (profil.veri.altin || 0) < tem + korAltin || (profil.veri.inci || 0) < korInci
    };

    const [renk, rgb] = RENK[teklif.risk];
    Object.assign(pencere.dataset, { risk: teklif.risk, adim: adimNo, imzali: imzali ? '1' : '', pazar: kendi ? '1' : '' });
    pencere.style.setProperty('--risk', renk);
    pencere.style.setProperty('--risk-rgb', rgb);

    el('kv-baslik').textContent = bolge.baslik;
    el('kv-ust-soz').textContent = kendi ? (sf ? '"Malını getirdin. Satmak da sabır da senin işin."' : ['"Ucuza al, isteyene götür kaptan."', '"Denizde yalnız yürek yetmez."'][adimNo - 1]) : ['"Önce yükünü seç kaptan."', '"Denizde yalnız yürek yetmez."', '"İmza atılınca dönüş yok."'][adimNo - 1];
    el('kv-adimlar').innerHTML = (kendi ? ['Yük', 'Koruma'] : ['Yük', 'Koruma', 'Kontrat']).map((ad, i) => `${i ? `<span class="kv-cizgi ${adimNo > i ? 'kv-dolu' : ''}"></span>` : ''}<button type="button" class="kv-adim ${adimNo === i + 1 ? 'kv-simdi' : adimNo > i + 1 ? 'kv-bitti' : ''}" data-git="${i + 1}" ${(sf || (kendi && seciliKoruma === 'yok' && x?.c === 'kacak')) && i ? 'disabled' : ''}><i>${adimNo > i + 1 ? '✓' : i + 1}</i>${ad}</button>`).join('');
    const rozet = el('tc-itibar-ust-kutu');
    rozet.title = `${itb.sonraki ? `Sonraki unvan: ${itb.sonraki.ad} (${tl(itb.sonraki.min)})` : 'En yüksek unvan'}${itb.bonus ? ` · +%${itb.bonus} kâr` : ''}`;
    rozet.innerHTML = `${ARMA_SVG}<span class="tc-itibar-sol"><span>Ticari İtibar</span><b>${tl(itb.puan)}</b></span><span class="tc-itibar-unvan-ad">${itb.ad}</span>`;
    pencere.querySelectorAll('main > section').forEach((bolum, i) => {
      bolum.classList.toggle('kv-acik', i + 1 === adimNo);
      if (i + 1 !== adimNo) bolum.classList.remove('kv-gelis');
      else if (sonAdim !== adimNo) bolum.classList.add('kv-gelis');
    });
    sonAdim = adimNo;

    const ipucu = adimNo === 1 ? `${teklif.mal} → ${teklif.hedefAd} · teminatın ${tl(tem)} altın`
      : adimNo === 2 ? 'Koruma pahalıdır; yükü kaybetmek daha pahalı.' : 'Sağ varırsan teminatın da kârın da senin. Batarsan teminat loncaya kalır.';
    if (kendi) pazar.cizAlt(adimNo, gorunen.koruma);
    else pencere.querySelector('footer').innerHTML = sf ? `
      <div class="kv-sefer">
        <p><b>Aktif Sefer: ${sf.dolu} Sandık ${sf.mal}</b>Hedef: ${sf.hedefAd} · ${sf.pazarMi ? `Ödediğin: ${tl(sf.bedel)}` : `Teminat: ${tl(sf.teminat || 0)}`} altın · Hız -%${kargoHizi(sf, maxS).yavaslamaYuzde}</p>
        <div>${sf.pazarMi ? '' : '<button type="button" class="kv-geri" id="tc-modal-iptal">İptal Et (%50 teminat iade)</button>'}${teslimYakinMi(sf)
          ? '<button type="button" class="kv-ileri" id="tc-modal-teslim">Yükü Teslim Et</button>'
          : '<button type="button" class="kv-ileri" id="tc-modal-rota">Hedefe Rota Çiz</button>'}</div>
      </div>` : `
      <button type="button" class="kv-geri ${adimNo === 1 ? 'kv-gizli' : ''}" data-git="${adimNo - 1}">‹ Geri</button>
      <div class="kv-ipucu">${ipucu}</div>
      <button type="button" class="kv-ileri ${adimNo === 3 ? 'kv-gizli' : ''}" data-git="${adimNo + 1}">${adimNo === 1 ? 'Koruma seç ›' : 'Kaderini gör ›'}</button>`;

    if (kendi && adimNo === 1) { sonHaritaImza = ''; pazar.cizYuk(); }
    else if (adimNo === 1) cizYuk();
    else if (adimNo === 2) cizKoruma();
    else cizKontrat();

    function cizYuk() {
      const [x1, y1] = HARITA_NOKTA[hid];
      const duraklar = [...new Map(teklifler.filter(t => !kilitliMi(t)).map(t => [t.hedefHarita, t])).values()];
      const haritaImza = `${hid}|${kaynakAd}|${teklif.hedefHarita}|${teklif.risk}|${duraklar.map(t => `${t.hedefHarita}:${t.risk}:${t.hedefAd}:${t.riskAd}`).join(',')}`;
      if (haritaImza !== sonHaritaImza) {
        sonHaritaImza = haritaImza;
        el('kv-harita-katman').innerHTML = `<svg viewBox="0 0 100 56.25" preserveAspectRatio="none" aria-hidden="true">${duraklar.map(t => {
          const d = rotaYolu(hid, t.hedefHarita), c = RENK[t.risk][0], sec = t.hedefHarita === teklif.hedefHarita;
          return sec
            ? `<path class="kv-secili-hale" style="stroke:${c}" vector-effect="non-scaling-stroke" d="${d}"/><path class="kv-secili" style="stroke:${c}" vector-effect="non-scaling-stroke" d="${d}"/>`
            : `<path style="stroke:${c}" vector-effect="non-scaling-stroke" d="${d}"/>`;
        }).join('')}</svg>
        <div class="kv-pin kv-burada" style="left:${x1}%;top:${y1}%"><i></i><span><b>${kaynakAd}</b><small style="color:#f5db98">Buradasın</small></span></div>
        ${duraklar.map(t => `<button type="button" class="kv-pin ${t.hedefHarita === teklif.hedefHarita ? 'kv-secili' : ''}" data-hedef="${t.hedefHarita}" style="--c:${RENK[t.risk][0]};left:${HARITA_NOKTA[t.hedefHarita][0]}%;top:${HARITA_NOKTA[t.hedefHarita][1]}%"><i></i><span><b>${t.hedefAd}</b><small>${t.riskAd}</small></span></button>`).join('')}`;
      }
      const itibarKazanc = korumaItibarHesapla(teklif.itibar, 'yok', seciliYuk, maxS).itibar;
      const itibarKayip = seferItibarKaybi(itibarKazanc);
      const satir = (ikonHTML, ad, deger, bos) => `<li class="${bos ? 'kv-bos' : ''}">${ikonHTML}<span>${ad}</span><b>${deger}</b></li>`;
      const sonuc = (sinif, armaSVG, baslik, toplam, tur, satirlar) => `<div class="${sinif}">
        <div class="kv-sonuc-bas"><i>${armaSVG}</i><small>${baslik}</small><b>${ikon('altin', 28)}${toplam}</b><em>${tur}</em></div><ul>${satirlar}</ul></div>`;
      el('kv-istih').innerHTML = `<div class="kv-istih-bas"><div><span class="kv-etiket">${teklif.riskAd}</span><h3>${teklif.hedefAd}</h3></div>${kafalar}</div><p class="kv-soz">“${TEHLIKE[teklif.risk].soz}”</p>
        <div class="kv-yolda"><span>Gemin ağırlaşır: <b>Hız -%${hiz}</b></span></div>
        <div class="kv-bahis">
          ${sonuc('kv-kaz', CAPA_SVG, 'Sağ varırsan', '+' + tl(brutKar), 'kâr',
            satir(ikon('altin', 22), 'Teminat geri döner', '+' + tl(tem)) +
            satir(ikon('inci', 22), 'İnci ödülü', inciOdul ? '+' + inciOdul : '—', !inciOdul) +
            satir(ikon('itibar', 22), 'İtibar', '+' + itibarKazanc))}
          ${sonuc('kv-kay', KURUKAFA_SVG, 'Batarsan', '-' + tl(tem), 'kayıp',
            satir(ikon('altin', 22), 'Teminat yanar', '-' + tl(tem)) +
            satir(`<img src="/ticaret-ikon/${teklif.ikon}.webp" alt="" draggable="false">`, 'Yük dibe gider', `${batisPaketleriHesapla(seciliYuk).ziyan} / ${seciliYuk} kutu`) +
            satir(ikon('itibar', 22), 'İtibar', '-' + tl(itibarKayip)))}
        </div>`;
      const kalan = Math.max(0, Math.ceil((sonManuelYenileMs + 45000 - Date.now()) / 1000));
      el('kv-kartlar').innerHTML = `<div class="kv-satir">${pazarliMi(hid) ? pazar.secimHTML(false, !!sf) : '<h2>Yükünü seç</h2>'}
        <div class="kv-miktar"><span>Yük miktarı</span><div>${Array.from({ length: maxS }, (_, i) => `<button type="button" class="kv-sandik ${i < seciliYuk ? 'kv-dolu' : ''}" data-yuk="${i + 1}" title="${i + 1} kutu" aria-label="${i + 1} kutu" aria-pressed="${i < seciliYuk}">${SANDIK_SVG}</button>`).join('')}</div><b>${seciliYuk} / ${maxS} kutu</b><small>Değer ${tl(malDegeri)} · Hız -%${hiz}</small></div><button type="button" class="kv-kucuk" id="tc-yenile" ${kalan ? 'disabled' : ''}>${kalan ? `Yenile (${kalan}s)` : 'Teklifleri yenile'}</button></div>
        <div class="kv-kart-sira">${teklifler.map((t, i) => {
          const inci = seferInciOdulu(t.risk, seciliYuk, itb.bonus, t.rota), talep = arzTalepDurum(stokAl(t.id));
          const kilit = kilitliMi(t), rutbe = kilit ? ticariItibarBilgi(t.gerekItibar).ad : '';
          return `<button type="button" class="kv-kart tc-kart ${i === seciliTeklifIdx ? 'kv-secili' : ''} ${kilit ? 'kv-kilitli' : ''}" data-ti="${i}" style="--c:${RENK[t.risk][0]}" title="${kilit ? `${rutbe} rütbesinde açılır (${tl(t.gerekItibar)} itibar)` : `${t.mal} → ${t.hedefAd} (${t.riskAd})`}">
            <span class="kv-sol"><img src="/ticaret-ikon/${t.ikon}.webp" alt="" draggable="false"><b>${t.mal}</b><span>→ ${t.hedefAd}</span></span>
            <span class="kv-kutular">${kutu('kv-kar', 'Altın', ikon('altin'), '+' + tl(brutKarAl(t)))}${kutu(inci ? 'kv-inci' : 'kv-inci kv-bos', 'İnci', ikon('inci'), inci ? '+' + inci : '—')}${kutu('', 'İtibar', ikon('itibar'), '+' + korumaItibarHesapla(t.itibar, 'yok', seciliYuk, maxS).itibar)}</span>
            ${talep.sinif && !kilit ? `<span class="kv-talep kv-${talep.sinif}">${talep.ad}</span>` : ''}
            ${kilit ? `<span class="kv-kilit">${KILIT_SVG}<b>${rutbe}</b><span>${ikon('itibar', 18)}${tl(veriAl().itibar || 0)} / ${tl(t.gerekItibar)}</span><small>${t.riskAd}</small></span>` : ''}
          </button>`;
        }).join('')}</div>`;
    }

    function cizKoruma() {
      sonMuhafizImza = muhafizAdayImzaAl();
      const benimPay = muhafizPayTemizle(v.muhafizPay);
      const benimAcik = v.muhafizAcik !== false;
      el('kv-ambar').innerHTML = `<div class="kv-yuk"><img src="/ticaret-ikon/${teklif.ikon}.webp" alt="" draggable="false"><div><b>${teklif.mal}</b><span>${kaynakAd} → ${teklif.hedefAd}</span></div></div>
        <h2>Ambarın</h2><div class="kv-sandiklar">${Array.from({ length: maxS }, (_, i) => `<span class="kv-sandik ${i < seciliYuk ? 'kv-dolu' : ''}">${SANDIK_SVG}</span>`).join('')}</div>
        <div class="kv-olcu"><span>${kendi ? 'Ödeyeceğin' : 'Yük değeri'}</span><b>${tl(kendi ? x.bedel : malDegeri)}</b></div>
        <div class="kv-olcu"><span>Gemin ağırlaşır</span><b class="kv-kotu">Hız -%${hiz}</b></div><div class="kv-cubuk"><i style="width:${hiz * 2}%"></i></div>
        <div class="kv-tarife-kutu">
          <div class="kv-tarife-ust">
            <b>🛡 Muhafız Tarifen</b>
            <button type="button" class="kv-tarife-acik ${benimAcik ? '' : 'kapali'}" data-mh-toggle="1">${benimAcik ? '✓ Davete Açık' : 'Davete Kapalı'}</button>
          </div>
          <div class="kv-tarife-ayar">
            <span>İstediğin Tazminat</span>
            <span class="kv-pay-adim">
              <button type="button" data-mh-pay="-1" ${benimPay <= MUHAFIZ_PAY_MIN ? 'disabled' : ''}>−</button>
              <b>%${benimPay}</b>
              <button type="button" data-mh-pay="1" ${benimPay >= MUHAFIZ_PAY_MAX ? 'disabled' : ''}>+</button>
            </span>
          </div>
          <span class="kv-tarife-not">Başka bir kaptana muhafız olursan %${5 + benimPay} kefalet koyar, sağ varışta %${benimPay} pay + Lonca primi alırsın.</span>
        </div>`;
      const model = profil.veri.gemiModeli || 'korvet';
      const kart = (id, ad, seviye, gemi, ucret, kalkanSay, yazi, sinif) => `<div class="kv-mh ${id === 'inci' ? 'kv-inci-k' : ''} ${seciliKoruma === id ? 'kv-secili' : ''}" data-kor="${id}">
        <div class="kv-mh-bas"><div><b>${ad}</b><span>${seviye}</span></div>${kalkan(kalkanSay)}</div>
        <div class="kv-mh-govde"><div class="kv-vitrin"><img data-portre="${gemi}" src="${muhafizResmi(gemi)}" alt="${ad}" draggable="false"></div><div class="kv-kutular">${ucret}${kendi ? '' : kutu('', 'İtibar', ikon('itibar'), '+' + itibarAl(id))}</div></div>
        <div class="kv-mh-alt">${id === 'yok' ? '' : `<div class="kv-adet">${[1, 2].map(n => `<button type="button" class="${seciliAdet[id] === n ? 'kv-aktif' : ''}" data-adet="${n}" data-tip="${id}" aria-label="${n} gemi">${n}×</button>`).join('')}</div>`}<button type="button" class="kv-sec-btn ${seciliKoruma === id ? 'kv-secildi' : sinif}" data-kor="${id}">${seciliKoruma === id ? '✓ Seçildi' : yazi}</button></div></div>`;

      const ag = agAl?.();
      const benimId = ag?.id || '';
      const benimFilo = profil.veri.filoKopya?.kisaltma || '';
      const benimGrup = (ag?.profiller || []).find(p => p.id === benimId)?.grupId || '';
      const adaylar = (ag?.bagli && Array.isArray(ag.profiller))
        ? ag.profiller
            .filter(p => p.id !== benimId && (p.muhafizAcik !== false || seciliOyuncuMuhafizlar.has(p.id)))
            .sort((a, b) => {
              const aDost = Number((benimFilo && a.filoKisaltma === benimFilo) || (benimGrup && a.grupId === benimGrup));
              const bDost = Number((benimFilo && b.filoKisaltma === benimFilo) || (benimGrup && b.grupId === benimGrup));
              return (bDost - aDost) || ((b.seviye || 1) - (a.seviye || 1));
            })
        : [];

      const oyuncuKartHtml = `<div class="kv-mh ${seciliKoruma === 'oyuncu' ? 'kv-secili' : ''}" data-kor="oyuncu">
        <div class="kv-mh-bas"><div><b>⚓ Ortak Muhafız</b><span>Filo &amp; Kaptanlar (${kabulOyuncular.length}/${MUHAFIZ_MAX_TOPLAM})</span></div>${kalkan(3)}</div>
        <div class="kv-oyuncu-liste">
          ${adaylar.length ? adaylar.map(p => {
            const kayit = seciliOyuncuMuhafizlar.get(p.id);
            const pay = muhafizPayTemizle(kayit ? kayit.istenenPay : p.muhafizPay);
            const hsp = oyuncuMuhafizHesapla({ teminat: tem, brutKar, inciOdul, itibarOdul: teklif.itibar, istenenPay: pay });
            const durumSinif = kayit?.durum === 'kabul' ? 'hazir' : kayit?.durum === 'bekliyor' ? 'bekle' : '';
            const btnYazi = kayit?.durum === 'kabul' ? '✓ Hazır' : kayit?.durum === 'bekliyor' ? 'Bekleniyor…' : 'Davet Et';
            return `<div class="kv-oy-aday ${kayit?.durum === 'kabul' ? 'kabul' : ''}">
              <div class="kv-oy-ust">
                <span class="kv-oy-rtb">${rutbeMadalyonSvg(p.rutbeSv || p.seviye || 1)}</span>
                <b>${escMuhafiz(p.ad)}${p.filoKisaltma ? ` [${escMuhafiz(p.filoKisaltma)}]` : ''}</b>
                <small>Sv.${p.seviye || 1} · 🛡${p.kurtarilanKervan || 0}</small>
              </div>
              <div class="kv-oy-alt">
                <span>Pay <span class="kv-oy-pay">%${pay}</span> · Kefalet ${tl(hsp.kefaletAltin)}</span>
                <button type="button" class="kv-oy-davet ${durumSinif}" data-oy-davet="${p.id}">${btnYazi}</button>
              </div>
            </div>`;
          }).join('') : `<div class="kv-oy-bos">Aynı denizde müsait kaptan yok.<br>Filo veya grup arkadaşların bağlandığında seviyeleri ve istedikleri <b>%0–%10</b> pay burada görünür.</div>`}
        </div>
        <div class="kv-mh-alt">
          <button type="button" class="kv-sec-btn ${seciliKoruma === 'oyuncu' ? 'kv-secildi' : 'kv-altin-b'}" data-kor="oyuncu">${seciliKoruma === 'oyuncu' ? (kabulOyuncular.length ? `✓ ${kabulOyuncular.length} Kaptan Hazır` : 'Davet Bekleniyor') : 'Kaptan Seç'}</button>
        </div>
      </div>`;

      el('kv-muhafizlar').innerHTML =
        kart('yok', 'Tek Başına', 'Yalnız senin gemin', model, kutu('', 'Ücret', ikon('altin'), 'Ücretsiz'), 0, 'Tek git', 'kv-yalniz') +
        kart('altin', `${fiyat('altin').gemiAdet}× Kalyon`, 'Orta koruma', 'kalyon', kutu('', 'Ücret', ikon('altin'), tl(fiyat('altin').altin)), 2, 'Altınla kirala', 'kv-altin-b') +
        kart('inci', `${fiyat('inci').gemiAdet}× Fırkateyn`, 'Ağır koruma', 'elit_gemi', kutu('kv-inci', 'Ücret', ikon('inci'), tl(fiyat('inci').inci)), 3, 'İnciyle kirala', 'kv-inci-b') +
        oyuncuKartHtml;
      const [durum, durumRenk] = seciliKoruma === 'yok' ? ['Savunmasız', '#ff8a78'] : seciliKoruma === 'altin' ? ['Orta koruma', '#e8b85c'] : seciliKoruma === 'oyuncu' ? [kabulOyuncular.length ? `Ortak Muhafız (%${oyuncuPayOran})` : 'Muhafız Seçiliyor', '#8ef2be'] : ['Ağır koruma', '#72dba8'];
      el('kv-guc').innerHTML = `Halin<b style="color:${durumRenk}">${durum}</b>`;
      const muhafizGemi = seciliKoruma === 'inci' ? 'elit_gemi' : 'kalyon';
      const dostGemiler = seciliKoruma === 'oyuncu'
        ? kabulOyuncular.map((m, i) => ({ rol: 'dost', gemi: m.gemiModeli || 'kalyon', res: saydamResmi(m.gemiModeli || 'kalyon'), w: 98, renk: '#8ef2be', etiket: m.ad.slice(0, 10).toUpperCase(), aci: kabulOyuncular.length === 1 ? -.25 : (i ? Math.PI - .5 : -.35) }))
        : Array.from({ length: muhafizSay }, (_, i) => ({ rol: 'dost', gemi: muhafizGemi, res: saydamResmi(muhafizGemi), w: 96, renk: '#72dba8', etiket: 'MUHAFIZ', aci: muhafizSay === 1 ? -.25 : (i ? Math.PI - .5 : -.35) }));
      const korsanlar = [-2.55, -.45, 1.95].slice(0, kendi ? x.ilgi : 3);
      el('kv-masa').querySelector('p').textContent = korsanlar.length ? 'Yüklü gemi korsanların gözünden kaçmaz.' : 'Bu kadar az yük fark edilmeden geçer.';
      efekt.masaKur(el('kv-masa'), [
        { rol: 'ben', gemi: model, res: saydamResmi(model), w: 118, renk: '#f5db98', etiket: 'SEN' },
        ...dostGemiler,
        ...korsanlar.map((aci, i) => ({ rol: 'korsan', gemi: 'kalyon', res: saydamResmi('kalyon'), w: 88, renk: '#ff7a66', etiket: 'KORSAN', aci, i }))
      ], teklif.id + korsanlar.length);
    }

    function cizKontrat() {
      const oyuncuSeciliMi = seciliKoruma === 'oyuncu' && kabulOyuncular.length > 0;
      const ucret = oyuncuSeciliMi ? `teslimde kârdan %${oyuncuPayOran} (${tl(oyuncuKesilenAltin)} altın)` : (korAltin ? `${tl(korAltin)} altın` : `${tl(korInci)} inci`);
      const net = brutKar - korAltin - oyuncuKesilenAltin;
      const hesap = oyuncuSeciliMi ? `${tl(brutKar)} kâr − ${tl(oyuncuKesilenAltin)} (%${oyuncuPayOran} ortak muhafız payı) = <b class="${net < 0 ? 'kv-eksi' : ''}">${tl(net)} altın</b>`
        : korAltin ? `${tl(brutKar)} kâr − ${tl(korAltin)} muhafız ücreti = <b class="${net < 0 ? 'kv-eksi' : ''}">${tl(net)} altın</b>`
        : !korInci ? '' : inciOdul ? `${tl(inciOdul)} inci kârı − ${tl(korInci)} muhafız ücreti = <b class="${inciOdul < korInci ? 'kv-eksi' : ''}">${tl(inciOdul - korInci)} inci</b>`
        : `Muhafız ücreti <b class="kv-eksi">${tl(korInci)} inci</b> · bu seferde inci kârı yok`;
      const zarar = korAltin ? `${tl(tem)} teminat + ${tl(korAltin)} muhafız ücreti = <b class="kv-eksi">${tl(tem + korAltin)} altın</b>`
        : korInci ? `<b class="kv-eksi">${tl(tem)} altın</b> teminat + <b class="kv-eksi">${tl(korInci)} inci</b> muhafız ücreti`
        : oyuncuSeciliMi ? `Ana sorumlu sensin: <b class="kv-eksi">${tl(tem)} altın</b> teminatın ve muhafızların kefaleti yanar` : '';
      const madde = (no, ad, metin, ek = '<span></span>') => `<div class="kv-madde"><i>${no}</i><small>${ad}</small><p>${metin}</p>${ek}</div>`;
      const muhafizMaddeMetin = oyuncuSeciliMi
        ? `<b>${escMuhafiz(muhafizAd)}</b> ortak kefaletle eşlik eder; sağ varışta kârından <b>%${oyuncuPayOran} (${tl(oyuncuKesilenAltin)} altın)</b> pay alır. Ana sorumlu imzayı atan Kaptandır.`
        : (muhafizSay ? `<b>${muhafizSay}× ${muhafizAd}</b> eşlik eder; ${ucret} imzada ödenir.` : 'Muhafız yoktur; yolun tehlikesi <em>Kaptana aittir.</em>');
      el('kv-a3').innerHTML = `<div class="kv-sozlesme">
        ${imzali ? '<i class="kv-muhur-parla" aria-hidden="true"></i>' : ''}
        <div class="kv-sz-bas"><h3>Taşıma Sözleşmesi</h3><p>Aşağıda yazılı yükün taşınması için ${bolge.baslik} ile Kaptan arasında düzenlenmiştir.</p></div>
        <div class="kv-sz-govde">
          <div class="kv-sz-maddeler">
            ${madde('I', 'Yük', `<b>${seciliYuk} kutu ${teklif.mal}</b> · değeri ${tl(malDegeri)} altın`, `<img src="/ticaret-ikon/${teklif.ikon}.webp" alt="">`)}
            ${madde('II', 'Güzergâh', `<b>${kaynakAd} → ${teklif.hedefAd}</b> · ${teklif.riskAd}`, kafalar)}
            ${madde('III', 'Teminat', `Kaptan imzada <b>${tl(tem)} altın</b> bırakır; yük teslim edilirse geri alır.`)}
            ${madde('IV', 'Muhafız', muhafizMaddeMetin)}
            ${madde('V', 'Yol hali', `Yük gemiyi ağırlaştırır <em>(Hız -%${hiz})</em>.`)}
          </div>
          <div class="kv-sz-hukum">
            <div class="kv-hukum kv-teslim"><header class="kv-hb"><small>Teslim edersen</small><b class="${net < 0 ? 'kv-eksi' : ''}">${ikon('altin', 26)}${net < 0 ? '' : '+'}${tl(net)}<em>net kâr</em></b></header>
              <div class="kv-odul kv-iki">${kutu('', 'Teminat döner', ikon('altin'), '+' + tl(tem))}${kutu('kv-kar', 'Altın kârı', ikon('altin'), '+' + tl(net))}${kutu(inciOdul ? 'kv-inci' : 'kv-inci kv-bos', 'İnci kârı', ikon('inci'), inciOdul ? '+' + inciOdul : '—')}${kutu('', 'İtibar', ikon('itibar'), '+' + itibarAl(seciliKoruma))}</div>
              ${hesap ? `<p class="kv-hesap">${hesap}</p>` : ''}</div>
            <div class="kv-hukum kv-batar"><header class="kv-hb"><small>Yük batarsa</small><b>${ikon('altin', 26)}-${tl(tem + korAltin)}<em>net zarar</em></b></header>
              <div class="kv-odul kv-iki">${kutu('kv-gider', 'Teminat kalır', ikon('altin'), '-' + tl(tem))}${oyuncuSeciliMi ? kutu('kv-gider', 'Ortak kefalet', ikon('altin'), 'Yanar') : (muhafizSay ? kutu('kv-gider', 'Muhafız ücreti', ikon(korInci ? 'inci' : 'altin'), '-' + tl(korInci || korAltin)) : kutu('kv-gider kv-bos', 'Muhafız ücreti', ikon('altin'), '—'))}${kutu('kv-gider', 'Dibe giden yük', `<span class="kv-pi">${SANDIK_SVG}</span>`, `${batisPaketleriHesapla(seciliYuk).ziyan} / ${seciliYuk} kutu`)}${kutu('kv-gider', 'İtibar', ikon('itibar'), '-' + tl(seferItibarKaybi(itibarAl(seciliKoruma))))}</div>
              ${zarar ? `<p class="kv-hesap">${zarar}</p>` : ''}</div>
          </div>
        </div>
        <div class="kv-sz-imza">
          <div class="kv-imza"><div class="kv-yazi"><span class="kv-dolu">Kervanbaşı</span></div><small>Lonca adına</small>${imzali ? '<i class="kv-muhur-halka" aria-hidden="true"></i><img class="kv-muhur-resim" src="/ticaret-ikon/muhur_balmumu.webp" alt="Lonca mührü">' : ''}</div>
          <div class="kv-muhur-alan"><button type="button" class="kv-muhurle ${imzali ? 'kv-tamam' : ''}" id="kv-muhurle" ${imzali ? 'disabled' : ''}><i></i><span>${imzali ? '✓ Kontrat İmzalandı' : 'Kontrat İmzala'}</span></button>
            <small>${imzali ? 'Yelkenler fora kaptan; ufku gözle.' : 'İmzalamak için basılı tut; bırakırsan vazgeçersin.'}</small></div>
          <div class="kv-imza"><div class="kv-yazi"><span class="kv-kaptan-imza ${imzali ? 'kv-dolu' : ''}">Kaptan</span></div><small>Kaptan imzası</small></div>
        </div></div>`;
    }
  }

  pencere.addEventListener('click', e => {
    const b = e.target.closest('button, .kv-mh');
    if (!b || b.disabled || imzali || b.id === 'kv-muhurle') return;
    if (b.id === 'tc-kapat') return acKapa(false);
    if (b.id === 'tc-modal-teslim') return seferiTeslimEt();
    if (b.id === 'tc-modal-rota') return rotayaCik();
    if (b.id === 'tc-modal-iptal') return seferIptal();
    const d = b.dataset, onceki = gorunen.teklif.risk;
    if (d.is === 'al') return maliAl();
    if (d.is === 'git') return maliGotur();
    if (d.is === 'sat') return maliSat();
    if (d.mod) { yukTuru = d.mod; adimNo = 1; if (d.mod === 'mal') pazar.ac(); }
    else if (kendiMi() && pazar.tikla(d)) { /* pazarın kendi seçimi */ }
    else if (b.id === 'tc-yenile') {
      const kalan = Math.ceil((sonManuelYenileMs + 45000 - Date.now()) / 1000);
      if (kalan > 0) { bildir?.(`Teklif yenilemek için ${kalan} sn bekle.`, '#e8b85c'); return; }
      sonManuelYenileMs = Date.now();
      aktifTekliflerAl(aktifHaritaAl(), true);
    } else if (d.ti !== undefined) {
      const t = gorunen.teklifler[Number(d.ti)];
      if (kilitliMi(t)) { kilitBildir(t); return; }
      seciliTeklifIdx = Number(d.ti);
    } else if (d.hedef) {
      // Haritadaki limana tıklayınca o limanın teklifleri sırayla seçilir
      const sira = gorunen.teklifler.map((t, i) => t.hedefHarita === d.hedef && !kilitliMi(t) ? i : -1).filter(i => i >= 0);
      seciliTeklifIdx = sira[(sira.indexOf(seciliTeklifIdx) + 1) % sira.length];
    } else if (d.yuk) seciliYuk = Number(d.yuk);
    else if (d.mhToggle) {
      profil.muhafizAyarGuncelle?.({ acik: veriAl().muhafizAcik === false });
      durumYolla?.();
    } else if (d.mhPay) {
      profil.muhafizAyarGuncelle?.({ pay: muhafizPayTemizle(veriAl().muhafizPay) + Number(d.mhPay) });
      durumYolla?.();
    } else if (d.oyDavet) {
      seciliKoruma = 'oyuncu';
      const oid = d.oyDavet;
      const ag = agAl?.();
      if (seciliOyuncuMuhafizlar.has(oid)) {
        seciliOyuncuMuhafizlar.delete(oid);
        ag?.kervanMuhafizDavetIptalYolla?.(oid);
      } else {
        if (seciliOyuncuMuhafizlar.size >= MUHAFIZ_MAX_TOPLAM) {
          bildir?.(`Bir kervana en fazla ${MUHAFIZ_MAX_TOPLAM} ortak muhafız alabilirsin.`, '#e8b85c');
          return;
        }
        const aday = (ag?.profiller || []).find(p => p.id === oid);
        if (!aday) return;
        const pay = muhafizPayTemizle(aday.muhafizPay);
        const { teklif, tem, brutKar, inciOdul } = gorunen;
        const hid = aktifHaritaAl();
        seciliOyuncuMuhafizlar.set(oid, {
          id: oid,
          uyeNo: aday.uyeNo || '',
          ad: aday.ad || 'Kaptan',
          seviye: aday.seviye || 1,
          rutbeSv: aday.rutbeSv || aday.seviye || 1,
          gemiModeli: aday.gemiModeli || 'kalyon',
          filoKisaltma: aday.filoKisaltma || '',
          kurtarilanKervan: aday.kurtarilanKervan || 0,
          istenenPay: pay,
          durum: 'bekliyor'
        });
        ag?.kervanMuhafizDavetYolla?.({
          hedefId: oid,
          kaynakAd: DENIZ_ADI[hid] || 'Liman',
          hedefAd: teklif.hedefAd,
          hedefHarita: teklif.hedefHarita,
          teminat: tem,
          brutKar,
          inciOdul,
          itibarOdul: teklif.itibar,
          payYuzde: pay
        });
        bildir?.(`⚓ ${aday.ad} kaptanına muhafızlık teklifi gönderildi (%${pay} pay).`, '#f5db98');
      }
    } else if (d.adet) { seciliKoruma = d.tip; seciliAdet[d.tip] = Number(d.adet); }
    else if (d.kor) seciliKoruma = d.kor;
    else if (d.git) adimNo = Math.max(1, Math.min(3, Number(d.git)));
    else return;
    ses?.esyaSec?.('puk');
    ciz();
    if (gorunen.teklif.risk === 'yuksek' && onceki !== 'yuksek') efekt.tehlike();
  });

  function rotayaCik() {
    const k = hedefKoordinatBul(veriAl().aktifSefer);
    if (k && hedefAyarla) { denizeCik?.(); acKapa(false); hedefAyarla(k.x, k.z); bildir?.(`Rota çizildi → ${k.ad}`, '#f5db98'); }
  }

  function seferIptal() {
    const v = veriAl(), sf = v.aktifSefer;
    if (!sf || sf.pazarMi) return;
    if (Array.isArray(sf.oyuncuMuhafizlar) && sf.oyuncuMuhafizlar.length) {
      agAl?.()?.kervanIptalYolla?.({ seferNo: sf.seferNo });
    }
    const iade = Math.round((sf.teminat ?? teminatHesapla(sf.sermaye || 0, sf.risk).tutar) * 0.5);
    profil.veri.altin = Math.round((profil.veri.altin || 0) + iade);
    itibarKaybet(v, sf, 'Sefer İptali');
    v.aktifSefer = null;
    profil.kaydet();
    hizVeGemiSenkronla();
    ekonomiGuncelle?.();
    durumYolla?.();
    bildir?.(`Sefer iptal edildi (+${iade.toLocaleString('tr-TR')} Altın teminat iadesi).`, '#e8b85c');
    ciz();
  }

  function iskeleleriKur(haritaId) {
    while (iskeleDomlar.length) iskeleDomlar.pop().el.remove();
    const liste = TICARET_ISKELELERI[haritaId] || [];
    for (const isk of liste) {
      const d = document.createElement('div');
      d.className = 'tc-iskele-is';
      d.innerHTML = `<div class="tc-iskele-ic"><div class="tc-iskele-mad">${TERAZI_SVG}</div><div class="tc-iskele-et"><b>${isk.ad}</b><small>Ticaret İskelesi</small></div></div>`;
      d.addEventListener('click', e => {
        e.stopPropagation();
        const oy = oyuncuAl?.();
        const sf = veriAl().aktifSefer;
        if (oy && Math.hypot(oy.x - isk.x, oy.z - isk.z) <= isk.r + 16) {
          if (sf && teslimYakinMi(sf)) seferiTeslimEt();
          else acKapa(true);
        } else if (hedefAyarla) {
          hedefAyarla(isk.x, isk.z);
          bildir?.(`Ticaret İskelesine yönelindi → ${isk.ad}`, '#f5db98');
        }
      });
      katman.appendChild(d);
      iskeleDomlar.push({ el: d, ...isk, haritaId });
    }
  }

  // Denizde MAKS 3 büyük koyu ahşap küp saçma (anti-sömürü: birim yağma değeri yanan teminatın %68 tavanını aşamaz)
  function denizKupuSac(cx, cz, mal, paketler, haritaId, yananTeminat = 0, toplamSlot = 1, npcCarpan = 1, toplaBekle = 0) {
    if (!paketler || !paketler.length) return;
    const { geo, mat, hGeo, hMat } = kupKaynaklariAl();
    const acilar = [-0.6, 1.5, 3.6];
    const birimYagma = yagmaSlotDegeri(yananTeminat, toplamSlot, haritaId, npcCarpan);
    paketler.slice(0, 3).forEach((slotMiktar, i) => {
      const a = acilar[i % acilar.length];
      const x = cx + Math.cos(a) * (10 + i * 2.5);
      const z = cz + Math.sin(a) * (10 + i * 2.5);
      const sar = new THREE.Group();
      const kup = new THREE.Mesh(geo, mat);
      kup.castShadow = false; kup.receiveShadow = false;
      kup.scale.setScalar(2.44); // Denizde düşen kutu şimdikinin 2 katı büyük
      sar.add(kup);
      const halka = new THREE.Mesh(hGeo, hMat);
      halka.scale.setScalar(1.9);
      halka.position.y = 0.14;
      sar.add(halka);
      sar.position.set(x, 0, z);
      S.add(sar);
      yuzenKutular.push({
        mesh: sar, x, z, paketSlot: slotMiktar, haritaId,
        mal, birimSermaye: birimYagma, faz: i * 1.3, omur: 180, toplaBekle
      });
    });
  }

  // Batışta %40 ziyan + kalan %60 denizde MAKS 3 büyük koyu ahşap küp
  function oyuncuBatti(katilBilgi = null) {
    const v = veriAl();
    const sf = v.aktifSefer;
    if (!sf || sf.dolu <= 0) return;
    const oy = oyuncuAl?.();
    const hid = aktifHaritaAl();
    const bt = batisPaketleriHesapla(sf.dolu);
    const yananTeminat = sf.pazarMi ? sf.bedel : sf.teminat ?? teminatHesapla(sf.sermaye || 0, sf.risk).tutar;
    const toplamSlot = sf.dolu;
    if (Array.isArray(sf.oyuncuMuhafizlar) && sf.oyuncuMuhafizlar.length) {
      agAl?.()?.kervanBattiYolla?.({ seferNo: sf.seferNo, katilBilgi });
    }
    itibarKaybet(v, sf, 'Kervan Battı');
    v.aktifSefer = null;
    profil.kaydet();
    hizVeGemiSenkronla();
    durumYolla?.();

    if (oy && bt.paketler.length > 0) {
      denizKupuSac(oy.x, oy.z, sf.mal, bt.paketler, sf.kaynakHarita || hid, yananTeminat, toplamSlot);
    }
    bildir?.(`Kervan Battı! ${sf.pazarMi ? `${sf.bedel.toLocaleString('tr-TR')} altınlık malın gitti` : 'Teminat yandı'} · ${bt.ziyan} sandık ziyan, ${bt.kutuSayi} büyük kutu denize saçıldı!`, '#e86f5e');
  }

  function haritaDegisti(yeniHaritaId) {
    iskeleleriKur(yeniHaritaId);
    for (let i = yuzenKutular.length - 1; i >= 0; i--) {
      S.remove(yuzenKutular[i].mesh);
      yuzenKutular.splice(i, 1);
    }
    dunyaMotor?.haritaDegisti?.(yeniHaritaId);
    hizVeGemiSenkronla();
  }

  const _v3 = new THREE.Vector3();
  function proj(item, wx, wy, wz, gor) {
    const domEl = item.el;
    if (!gor || !C || yaziSiste(wx, wz, oyuncuAl?.())) {
      if (!item._gizli) { domEl.style.transform = 'translate3d(-9999px,-9999px,0)'; item._gizli = true; }
      return;
    }
    _v3.set(wx, wy, wz).project(C);
    if (_v3.z > 1 || _v3.x < -1.15 || _v3.x > 1.15 || _v3.y < -1.15 || _v3.y > 1.15) {
      if (!item._gizli) { domEl.style.transform = 'translate3d(-9999px,-9999px,0)'; item._gizli = true; }
      return;
    }
    const x = Math.round((_v3.x * 0.5 + 0.5) * _vw);
    const y = Math.round((-_v3.y * 0.5 + 0.5) * _vh);
    if (!item._gizli && item._px === x && item._py === y) return;
    item._gizli = false;
    item._px = x;
    item._py = y;
    domEl.style.transform = `translate3d(${x}px,${y}px,0)`;
  }

  // Kendi malının bulunduğu deniz ve girdiği kenar (limana varınca silinir): sayfa yenilenirse gemi oradan devam eder, main.js okur
  function malYeriniYaz(sf) {
    const hid = aktifHaritaAl(), oy = oyuncuAl?.();
    if (sf.deniz !== hid) {
      const k = haritaKomsulari(sf.deniz).find(n => n.id === hid);
      sf.kenar = k ? { dx: k.dx, dz: k.dz } : null;
      sf.deniz = hid;
    } else if (sf.kenar && oy && limanYakinMi(oy.x, oy.z)) sf.kenar = null;
    else return;
    profil.kaydet();
  }

  function adim(T, dt) {
    kareSay++;
    const v = veriAl();
    const sf = v.aktifSefer;
    if (sf?.pazarMi) malYeriniYaz(sf);

    if (kareSay % 300 === 0) {
      const now = performance.now();
      if (now - sonStokT > 60000) {
        sonStokT = now;
        for (const k in v.stoklar) {
          const s = v.stoklar[k];
          if (s > 50) v.stoklar[k] = Math.max(50, s - 3);
          else if (s < 50) v.stoklar[k] = Math.min(50, s + 3);
        }
      }
    }

    const oy = oyuncuAl?.();
    const hid = aktifHaritaAl();

    for (let i = yuzenKutular.length - 1; i >= 0; i--) {
      const k = yuzenKutular[i];
      k.omur -= dt;
      if (k.omur <= 0) {
        S.remove(k.mesh); yuzenKutular.splice(i, 1);
        continue;
      }
      k.mesh.position.y = dalga(k.x, k.z, T) - 0.14;
      k.mesh.rotation.y += dt * 0.25;
      if (k.toplaBekle > 0) k.toplaBekle -= dt;
      if (!(k.toplaBekle > 0) && oy && oy.hp > 0 && Math.hypot(oy.x - k.x, oy.z - k.z) <= 18) {
        const maxS = maxSlotAl();
        const mevcut = v.aktifSefer ? v.aktifSefer.dolu : 0;
        const bos = Math.max(0, maxS - mevcut);
        if (bos > 0) {
          const alinan = Math.min(bos, k.paketSlot);
          if (!v.aktifSefer) {
            v.aktifSefer = yagmaSeferi(k.mal, alinan, alinan * k.birimSermaye, hid);
          } else if (v.aktifSefer.pazarMi) {
            v.aktifSefer.dolu += alinan;
            v.aktifSefer.yagmaMal = k.mal;
            v.aktifSefer.yagmaDeger = (v.aktifSefer.yagmaDeger || 0) + alinan * k.birimSermaye;
          } else {
            v.aktifSefer.gorevDolu ??= v.aktifSefer.dolu;
            v.aktifSefer.dolu += alinan;
            v.aktifSefer.sermaye += alinan * k.birimSermaye;
          }
          profil.kaydet();
          hizVeGemiSenkronla();
          durumYolla?.();
          ses?.satinAl?.();
          bildir?.(`+${alinan} Sandık ${k.mal} ambara alındı!`, '#f5db98');
          S.remove(k.mesh); yuzenKutular.splice(i, 1);
          continue;
        }
      }
    }

    if ((kareSay & 1) === 0 && !acik) {
      for (let i = 0; i < iskeleDomlar.length; i++) {
        const isk = iskeleDomlar[i];
        const hedefMi = !!(sf && sf.hedefId === isk.id && sf.hedefHarita === hid);
        if (isk._hedef !== hedefMi) {
          isk._hedef = hedefMi;
          isk.el.classList.toggle('hedef', hedefMi);
        }
        proj(isk, isk.x, 4.5, isk.z, isk.haritaId === hid);
      }
      if (sf && (kareSay % 24 === 0)) hudCiz();
    }

    // 3 Şeffaf Deniz Yön Oku: geminin önünde hedef iskele/geçit yönünü dalgalı parlaklıkla gösterir
    const hk = sf ? hedefKoordinatBul(sf) : null;
    if (sf && oy && oy.hp > 0 && hk && !acik) {
      const dx = hk.x - oy.x;
      const dz = hk.z - oy.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 28) {
        okGrup.visible = true;
        const ux = dx / dist;
        const uz = dz / dist;
        const aci = Math.atan2(ux, uz);
        const yakinRenk = dist < 120 ? 0x72dba8 : 0xf2cf7e;
        for (let i = 0; i < 3; i++) {
          const mes = 20 + i * 11;
          const ax = oy.x + ux * mes;
          const az = oy.z + uz * mes;
          const o = yonOklari[i];
          o.mesh.position.set(ax, dalga(ax, az, T) + 0.45, az);
          o.mesh.rotation.y = aci;
          const dalgaParla = 0.5 + 0.5 * Math.sin(T * 4.2 - i * 1.15);
          o.mat.opacity = 0.20 + dalgaParla * 0.42;
          if (o.mat.color.getHex() !== yakinRenk) o.mat.color.setHex(yakinRenk);
        }
      } else {
        okGrup.visible = false;
      }
    } else if (okGrup.visible) {
      okGrup.visible = false;
    }
    dunyaMotor?.adim?.(T, dt, acik);
  }

  function acKapa(durumYeni) {
    const yeni = durumYeni === undefined ? !acik : !!durumYeni;
    if (yeni === acik) return;
    acik = yeni;
    arka.classList.toggle('acik', acik);
    if (acik) {
      const hid = aktifHaritaAl();
      const teklifler = aktifTekliflerAl(hid);
      const t0 = teklifler[seciliTeklifIdx] || teklifler[0];
      const maxS = maxSlotAl();
      const birimTeminat = teminatHesapla(yukDegeri(hid), t0.risk, t0.rota).tutar;
      const alinabilir = Math.floor((profil.veri.altin || 0) / Math.max(1, birimTeminat));
      seciliYuk = Math.max(1, Math.min(maxS, alinabilir > 0 ? alinabilir : 1));
      adimNo = 1; sonAdim = 0; imzali = false; gorunen = null; basili = false;
      if (kendiMi()) pazar.ac();
      pazarSaat = setInterval(() => { if (kendiMi()) { pazar.tik(); pazarTazele(); } }, 1000);
      efekt.ac();
      ciz();
      ses?.esyaSec?.('panel');
    } else {
      efekt.kapat();
      clearTimeout(imzaZamani);
      clearInterval(pazarSaat);
      pazar.kapat();
      ses?.esyaSec?.('kapat');
    }
  }

  kupKaynaklariAl();
  const dunyaMotor = ana ? ticaretDunyaKur({
    S, C, ana, kupKaynaklariAl, oyuncuAl, aktifHaritaAl,
    aktifSeferAl: () => veriAl().aktifSefer,
    dusmanlarAl, agBagliMi, canCubugu, canBariOturt, gulleEkle, halkaYap, halkaSil, kalkanYap, fx, hasarEkrana, ses, bildir,
    onNpcTeslim: (hid, teklifId) => {
      const v = veriAl();
      v.stoklar[teklifId] = Math.min(90, stokAl(teklifId) + 12);
      const havuz = TICARET_TEKLIFLERI[hid]?.teklifler || [];
      const diger = havuz.filter(t => t.id !== teklifId);
      if (diger.length) {
        const rast = diger[Math.floor(Math.random() * diger.length)];
        v.stoklar[rast.id] = Math.max(10, stokAl(rast.id) - 8);
      }
      if (acik) ciz();
    },
    onKutuSac: (x, z, mal, paketler, hid, slotSayisi, npcCarpan) => denizKupuSac(x, z, mal, paketler, hid, 0, slotSayisi, npcCarpan)
  }) : null;
  iskeleleriKur(aktifHaritaAl());
  hizVeGemiSenkronla();

  return {
    get acik() { return acik; },
    acKapa,
    kapat: () => acKapa(false),
    adim,
    oyuncuBatti,
    haritaDegisti,
    senkronla: hizVeGemiSenkronla,
    portreleriTazele: () => {
      if (!acik) return;
      for (const i of arka.querySelectorAll('[data-portre]')) i.src = muhafizResmi(i.dataset.portre);
      for (const i of arka.querySelectorAll('[data-saydam]')) i.src = saydamResmi(i.dataset.saydam);
      efekt.masaTazele();
    },
    uzakKargoGuncelle: (mesh, kargoDolu) => dunyaMotor?.uzakKargoGuncelle?.(mesh, kargoDolu),
    aktifHedefHaritaAl: () => veriAl().aktifSefer?.hedefHarita || '',
    kargoDurumAl: () => {
      const sf = veriAl().aktifSefer;
      const maxS = maxSlotAl();
      const dolu = sf ? Math.min(maxS, sf.dolu) : 0;
      return { dolu, maxSlot: maxS, hizCarpan: kargoHizi(sf, maxS).hizCarpan, ilgi: kargoIlgisi(sf) };
    },
    // Denizde yanında seyreden muhafızlar: yalnız koruması kalan aktif seferde
    korumaPaketi: () => {
      const sf = veriAl().aktifSefer;
      if (!sf || !(sf.korumaAdet > 0) || (sf.koruma !== 'altin' && sf.koruma !== 'inci')) return { seferNo: 0, koruma: 'yok', korumaAdet: 0 };
      sf.seferNo ||= Date.now() % 1e9; // muhafızlar gelmeden önce başlamış sefer
      return { seferNo: sf.seferNo, koruma: sf.koruma, korumaAdet: sf.korumaAdet };
    },
    refakatBatti: () => {
      const sf = veriAl().aktifSefer;
      if (!sf || !(sf.korumaAdet > 0)) return;
      sf.korumaAdet--;
      profil.kaydet();
      hudCiz();
      bildir?.(sf.korumaAdet > 0 ? 'Bir koruma gemin battı!' : 'Koruma gemilerin battı, kervan savunmasız!', '#e86f5e');
    },
    yenile: () => {
      if (!acik || adimNo !== 2) return;
      const yeniImza = muhafizAdayImzaAl();
      if (yeniImza === sonMuhafizImza) return;
      sonMuhafizImza = yeniImza;
      ciz();
    },
    muhafizDavetGeldi: m => {
      if (!m) return;
      gelenMuhafizDavet = m;
      davetKutuCiz();
      ses?.esyaSec?.('panel');
    },
    muhafizCevapGeldi: m => {
      if (!m?.muhafizId) return;
      const k = seciliOyuncuMuhafizlar.get(m.muhafizId);
      if (!k) return;
      if (m.kabul) {
        k.durum = 'kabul';
        k.istenenPay = muhafizPayTemizle(m.payYuzde ?? k.istenenPay);
        seciliKoruma = 'oyuncu';
        ses?.esyaSec?.('tak');
        bildir?.(`✓ ${k.ad} ortak muhafızlığı kabul etti (%${k.istenenPay} pay)!`, '#72dba8');
      } else {
        seciliOyuncuMuhafizlar.delete(m.muhafizId);
        ses?.esyaSec?.('kapat');
        bildir?.(`${m.muhafizAd || k.ad} muhafızlık davetini reddetti.`, '#e8b85c');
      }
      if (acik) ciz();
    },
    muhafizSozlesmeBasladi: m => {
      if (!m) return;
      const kefalet = Math.max(0, Math.round(Number(m.kefaletAltin) || 0));
      if (kefalet > 0) {
        profil.veri.altin = Math.max(0, Math.round((profil.veri.altin || 0) - kefalet));
        profil.kaydet();
        ekonomiGuncelle?.();
      }
      aktifRefakatGorevi = { ...m, kefaletAltin: kefalet };
      refakatHudGuncelle();
      ses?.satinAl?.();
      bildir?.(`🛡 Refakat Başladı: ${m.tuccarAd} → ${m.hedefAd} (${kefalet.toLocaleString('tr-TR')} Altın kefalet kilitlendi)!`, '#8ef2be', 5200);
    },
    muhafizDurumGuncelle: m => {
      if (!aktifRefakatGorevi || !m) return;
      Object.assign(aktifRefakatGorevi, m);
      refakatHudGuncelle();
    },
    muhafizOdulGeldi: m => {
      const eski = aktifRefakatGorevi;
      aktifRefakatGorevi = null;
      refakatHudGuncelle();
      if (!m) return;
      const iade = Math.max(0, Math.round(Number(m.kefaletIade) || 0));
      const kazanc = Math.max(0, Math.round(Number(m.kazancAltin) || 0));
      const inci = Math.max(0, Math.round(Number(m.primInci) || 0));
      const itibar = Math.max(0, Math.round(Number(m.primItibar) || 0));
      profil.veri.altin = Math.round((profil.veri.altin || 0) + iade + kazanc);
      if (inci > 0) profil.veri.inci = Math.round((profil.veri.inci || 0) + inci);
      veriAl().itibar = Math.max(0, (veriAl().itibar || 0) + itibar);
      profil.seyirOlay?.('refakat', { harita: m.hedefHarita || aktifHaritaAl(), tuccarAd: m.tuccarAd, fedakarMi: !!m.fedakarMi });
      profil.kaydet();
      ekonomiGuncelle?.();
      durumYolla?.();
      kontratTamamKutla({
        ustEtiket: 'Ortak Refakat · Kervan Kurtarıldı',
        baslik: 'Refakat Kontratı Tamamlandı',
        rotaMetin: `${m.tuccarAd || eski?.tuccarAd || 'Tüccar'} · ${eski?.hedefAd || DENIZ_ADI[m.hedefHarita] || 'Liman'}`,
        netKar: kazanc,
        karEtiket: 'Pay Kazancı',
        teminatIade: iade,
        teminatEtiket: 'Kefalet İadesi',
        inciOdul: inci,
        itibarKazanc: itibar
      });
    },
    muhafizKayipGeldi: m => {
      const eski = aktifRefakatGorevi;
      aktifRefakatGorevi = null;
      refakatHudGuncelle();
      const v = veriAl();
      const itbKayip = Math.min(v.itibar || 0, Math.max(1, Math.round(Number(m?.itibarKaybi) || 2)));
      if (itbKayip > 0) v.itibar -= itbKayip;
      if (m?.katilAd) {
        profil.kanDavasiBatirildim?.({
          uyeNo: m.katilUyeNo || '',
          ad: m.katilAd,
          seviye: m.katilSv || 1,
          rutbeSv: m.katilRutbe || m.katilSv || 1,
          filoKisaltma: m.katilFilo || '',
          haritaId: m.haritaId || aktifHaritaAl(),
          sebep: 'kervan'
        });
      }
      profil.kaydet();
      ekonomiGuncelle?.();
      ses?.itibarKaybi?.();
      bildir?.(`☠ Koruduğun kervan battı! ${(eski?.kefaletAltin || m?.kefaletAltin || 0).toLocaleString('tr-TR')} Altın kefaletin yandı${m?.katilAd ? ` · ${m.katilAd} Kan Davası'na yazıldı!` : '.'}`, '#ff7666', 5600);
    },
    muhafizIadeGeldi: m => {
      const iade = Math.max(0, Math.round(Number(m?.kefaletIade ?? aktifRefakatGorevi?.kefaletAltin) || 0));
      aktifRefakatGorevi = null;
      refakatHudGuncelle();
      if (iade > 0) {
        profil.veri.altin = Math.round((profil.veri.altin || 0) + iade);
        profil.kaydet();
        ekonomiGuncelle?.();
      }
      bildir?.(`⚓ Tüccar seferi iptal etti — ${iade.toLocaleString('tr-TR')} Altın kefaletin eksiksiz iade edildi.`, '#f5db98');
    },
    pazarDurumGeldi: pazar.durumGeldi,
    pazarSonucGeldi: pazar.sonucGeldi,
    aktifRefakatAl: () => aktifRefakatGorevi
  };
}
