// Kervan Loncası & Canlı Liman Ticaret Sistemi — İstemci Modülü (Fırtına Güvertesi · 120 FPS · 0-GC)
// · Geniş 2 sütunlu liman panosu: solda rastgele 5 teklif (mal resmi + risk), sağda Ambar Yükü + Teminat + Koruma
// · 4 Ana Gemi (4/7/11/16 Slot) + Özel Gemiler (16 Slot), %0 → -%50 hız düşüşü
// · Tek tip koyu sıcak ahşap küp (12 üçgen, 1 draw call, gölgesiz), güvertede ve batışta MAKS 3 küp
// · Teminat Yatırma (%30 / %40 / %50): teslimatta tam iade + kâr, batışta yanar
import * as THREE from 'three';
import { dalga, limanYakinMi } from '../../shared/sim.js';
import { HARITALAR } from '../../shared/haritalar.js';
import { haritaGirisKontrol } from '../../shared/ilerleme.js';
import { HARITA_DUZENI, haritaKomsulari } from '../../shared/haritaDuzeni.js';
import {
  TICARET_ISKELELERI, TICARET_TEKLIFLERI, rastgeleTekliflerSec, DENIZ_ADI,
  gemiAmbarSlotu, kargoHizBilgi, seferInciOdulu, slotSermaye, teminatHesapla, yagmaSlotDegeri, arzTalepDurum,
  batisPaketleriHesapla, korumaFiyatHesapla, korumaItibarHesapla, ticariItibarBilgi, ticaretVeriTemizle
} from '../../shared/ticaret.js';
import { ticaretDunyaKur } from './ticaretDunya.js';
import { ALTIN_SVG, INCI_SVG, paraIkonHTML } from './paraIkon.js';

const paraHTML = (tutar, para = 'altin', isaret = '', ekSinif = '') => {
  const s = Math.round(Number(tutar) || 0).toLocaleString('tr-TR');
  const tur = para === 'inci' ? 'inci' : 'altin';
  return `<span class="tc-para ${tur}${ekSinif ? ' ' + ekSinif : ''}"><span class="para-ik ${tur}" role="img" aria-label="${tur === 'inci' ? 'İnci' : 'Altın'}">${tur === 'inci' ? INCI_SVG : ALTIN_SVG}</span><span>${isaret}${s}</span></span>`;
};

// İtibar da altın ve inci gibi kare ikon kutusunda gösterilir
const itibarIkonHTML = (boyut = 16) => `<span class="para-ik itibar" style="--pi:${boyut}px" role="img" aria-label="İtibar"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.8 6 6.4.8-4.7 4.4 1.3 6.4L12 16.9l-5.8 3.2 1.3-6.4-4.7-4.4 6.4-.8z" fill="#ffe49a" stroke="#c0453a" stroke-width="1.6" stroke-linejoin="round"/></svg></span>`;

// Teklif ve muhafız kartlarında altın, itibar, inci aynı ölçülü kutularda alt alta durur
const odulKutu = (tur, etiket, ikon, deger, sinif = '') => `<span class="tc-kutu ${tur}${sinif ? ' ' + sinif : ''}">${ikon || '<span class="tc-ik-yer"></span>'}<span class="tc-kutu-yazi"><small>${etiket}</small><b>${deger}</b></span></span>`;

const TERAZI_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="#f5db98" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v16M6 20h12M4 8h16"/><path d="M4 8l-2 5h4L4 8zm16 0l-2 5h4l-2-5z" fill="rgba(245,219,152,.22)"/></svg>`;
const KARGO_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`;
const YENILE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`;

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
#ticaret-arka{position:fixed;inset:0;z-index:96;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(4,10,15,.76)}
#ticaret-arka.acik{display:flex}
.tc-pencere{position:relative;width:min(1440px,97vw);max-height:min(900px,95vh);display:grid;grid-template-columns:200px minmax(0,1fr);grid-template-rows:minmax(0,1fr);border-radius:11px;overflow:hidden;
  background:var(--v2-panel,linear-gradient(155deg,#0b1c26 0%,#07131a 56%,#050d13 100%));
  border:1px solid var(--v2-brass-mid,rgba(212,174,104,.64));box-shadow:var(--v2-shadow-modal,0 28px 78px rgba(0,0,0,.86));
  color:var(--v2-ink,#ece3d2);font:500 13.5px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
@media (max-width:1180px){.tc-pencere{grid-template-columns:minmax(0,1fr)}.tc-pencere .tc-npc-sol{display:none}}
/* Sol Fırtına Kervanbaşı Portre Sütunu (.lp-npc-sol diliyle birebir) */
.tc-npc-sol{padding:16px 15px;background:linear-gradient(180deg,#0b1c26 0%,#050e14 100%);border-right:1px solid var(--v2-brass-dim,rgba(212,174,104,.24));
  display:flex;flex-direction:column;gap:11px}
.tc-npc-portre{position:relative;width:100%;aspect-ratio:3/4;border-radius:8px;overflow:hidden;border:1.5px solid var(--v2-brass-mid,rgba(212,174,104,.64));background:#050d13;
  box-shadow:0 12px 28px rgba(0,0,0,.6)}
.tc-npc-portre img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block}
.tc-npc-portre::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 62%,rgba(5,13,19,.86) 100%);pointer-events:none}
.tc-npc-kimlik{text-align:center}
.tc-npc-ad{font:700 18px/1.15 var(--v1-serif,Georgia,serif);color:var(--v2-gold,#f5db98)}
.tc-npc-is{font:600 11px/1.2 sans-serif;color:var(--v2-gold-dim,#b89a64);text-transform:uppercase;letter-spacing:.9px;margin-top:3px}
.tc-npc-soz{margin:0;padding:9px 10px;border-radius:7px;background:rgba(5,13,19,.72);border:1px solid rgba(212,174,104,.18);
  font:italic 12.5px/1.45 var(--kitap,Georgia,serif);color:#d7cfbe;text-align:center}
.tc-itibar-kart{margin-top:auto;padding:10px 11px;border-radius:7px;background:rgba(5,13,19,.9);border:1px solid var(--v2-brass,rgba(212,174,104,.46));display:flex;flex-direction:column;gap:5px}
.tc-itibar-ust{display:flex;align-items:center;justify-content:space-between;gap:6px}
.tc-itibar-ust span{font:700 10.5px/1 sans-serif;color:var(--v2-gold-dim,#b89a64);text-transform:uppercase;letter-spacing:.5px}
.tc-itibar-ust b{font:700 12.5px/1 sans-serif;color:#72dba8}
.tc-itibar-unvan{font:700 13.5px/1.15 var(--v1-serif,Georgia,serif);color:#fff3d2}
.tc-itibar-bar{height:5px;border-radius:99px;background:#102431;overflow:hidden}
.tc-itibar-bar i{display:block;height:100%;background:linear-gradient(90deg,#b89a64,#72dba8);border-radius:99px}
.tc-itibar-alt{font:600 10.5px/1 sans-serif;color:#9ab0ba;display:flex;justify-content:space-between}
/* Sağ Ana Alan */
.tc-ana{display:flex;flex-direction:column;min-width:0;min-height:0}
.tc-ust{padding:11px 18px;background:linear-gradient(180deg,#102431 0%,#08151d 100%);border-bottom:1px solid var(--v2-brass-dim,rgba(212,174,104,.24));
  display:flex;align-items:center;justify-content:space-between;gap:14px}
.tc-ust h2{margin:0;font:700 19px/1.15 var(--v1-serif,Georgia,serif);color:var(--v2-gold,#f5db98);letter-spacing:.2px}
.tc-ust-sag{display:flex;align-items:center;gap:12px;flex-shrink:0}
.tc-itibar-ust-kutu{display:flex;align-items:center;gap:10px;padding:5px 14px 5px 7px;border-radius:6px;background:#050d13;border:1px solid var(--v2-brass-mid,rgba(212,174,104,.55))}
.tc-arma{width:38px;height:38px;flex-shrink:0}
.tc-itibar-sol{display:flex;align-items:center;gap:10px}
.tc-itibar-sol span{font:700 11px/1 var(--serif);color:var(--v2-gold-dim,#b89a64);text-transform:uppercase;letter-spacing:1px}
.tc-itibar-sol b{font:700 19px/1 var(--serif);color:#ffe49a;font-variant-numeric:tabular-nums}
.tc-itibar-unvan-ad{font:700 13px/1.2 var(--v1-serif,Georgia,serif);color:var(--v2-ink,#ece3d2);border-left:1px solid var(--v2-brass-dim,rgba(212,174,104,.3));padding-left:12px}
.tc-kapat{cursor:pointer;width:32px;height:32px;border-radius:6px;border:1px solid var(--v2-brass,rgba(212,174,104,.46));
  background:rgba(8,21,29,.92);color:var(--v2-gold,#f5db98);font:700 14px/1 sans-serif}
.tc-kapat:hover{border-color:#ffe4a0;color:#fff}
.tc-govde{flex:1;min-height:0;overflow-y:auto;padding:15px 18px;display:flex;flex-direction:column;gap:12px}
.tc-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(380px,1fr);gap:14px;align-items:start}
/* Fırtına gecesi deniz haritası: parşömen atlas lacivert örtü altında, rotalar risk renginde */
.tc-harita{position:relative;aspect-ratio:16/9;border-radius:9px;overflow:hidden;background:#050d13;border:1.5px solid var(--v2-brass-mid,rgba(212,174,104,.64));box-shadow:inset 0 0 40px rgba(0,0,0,.8)}
.tc-harita>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.5) saturate(.55) contrast(1.12)}
.tc-harita::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(14,44,62,.28),rgba(4,11,17,.82) 100%)}
.tc-harita svg{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.tc-harita path{fill:none;stroke-width:2;stroke-dasharray:5 6;opacity:.6;vector-effect:non-scaling-stroke;stroke-linecap:round}
.tc-harita path.dusuk{stroke:#72dba8}.tc-harita path.orta{stroke:#e8b85c}.tc-harita path.yuksek{stroke:#e86f5e}
.tc-harita path.secili{stroke-width:3.5;stroke-dasharray:10 7;opacity:1;animation:tc-rota-ak 1.1s linear infinite}
@keyframes tc-rota-ak{to{stroke-dashoffset:-34}}
.tc-pin{position:absolute;z-index:2;transform:translate(-50%,-9px);display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;background:none;border:0;padding:0;color:#ece3d2}
.tc-pin i{width:18px;height:18px;box-sizing:border-box;border-radius:50%;border:2.5px solid currentColor;background:#061018;box-shadow:0 0 0 2px rgba(5,13,19,.85),0 0 12px currentColor}
.tc-pin.dusuk{color:#72dba8}.tc-pin.orta{color:#e8b85c}.tc-pin.yuksek{color:#e86f5e}.tc-pin.burada{color:#f5db98;cursor:default}
.tc-pin span{display:block;padding:4px 8px;border-radius:5px;background:rgba(5,13,19,.92);border:1px solid rgba(212,174,104,.45);text-align:center;white-space:nowrap}
.tc-pin b{display:block;font:700 12px/1.2 var(--v1-serif,Georgia,serif);color:#fff3d2}
.tc-pin small{display:block;font:700 11px/1.3 sans-serif;color:currentColor}
.tc-pin.secili i{background:currentColor}
.tc-pin.secili span{border-color:currentColor;box-shadow:0 0 0 1px currentColor}
@media (max-width:860px){.tc-grid{grid-template-columns:minmax(0,1fr)}}
.tc-sol,.tc-sag-sut{display:flex;flex-direction:column;gap:10px;min-width:0}
.tc-bas{display:flex;align-items:center;justify-content:space-between;gap:10px}
.tc-bas span{font:700 11px/1 sans-serif;color:var(--v2-gold-dim,#b89a64);text-transform:uppercase;letter-spacing:.9px}
.tc-yenile{cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:5px;
  border:1px solid var(--v2-brass,rgba(212,174,104,.42));background:rgba(12,28,38,.9);color:var(--v2-gold,#f5db98);font:700 11px/1 sans-serif}
.tc-yenile:hover{border-color:#ffe4a0;background:#163345}
.tc-yenile svg{width:13px;height:13px}
.tc-liste{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}
@media (max-width:760px){.tc-liste{grid-template-columns:repeat(3,minmax(0,1fr))}}
.tc-kart{cursor:pointer;position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;
  padding:9px 6px 8px;border-radius:8px;background:var(--v2-card,linear-gradient(180deg,#0d1f2a,#071219));
  border:1px solid var(--v2-brass-dim,rgba(212,174,104,.22));transition:border-color .14s,background .14s}
.tc-kart::before{content:"";position:absolute;left:10px;right:10px;top:0;height:3px;border-radius:0 0 3px 3px}
.tc-kart .tc-ik{width:52px;height:52px}
.tc-kart-ad{font:700 12px/1.2 var(--v1-serif,Georgia,serif);color:#fff3d2;min-height:29px;display:flex;align-items:center}
.tc-kart[data-risk="dusuk"]::before{background:#72dba8}
.tc-kart[data-risk="orta"]::before{background:#e8b85c}
.tc-kart[data-risk="yuksek"]::before{background:#e86f5e}
.tc-kart:hover{border-color:var(--v2-brass,rgba(212,174,104,.46));background:var(--v2-card-hi,linear-gradient(180deg,#132b3a,#091720))}
.tc-kart.secili{border-color:var(--v2-brass-hi,#e8c67c);background:linear-gradient(180deg,#173547,#0a1a26);box-shadow:0 0 0 1px rgba(232,198,124,.28)}
.tc-ik{width:62px;height:62px;border-radius:7px;overflow:hidden;border:1px solid var(--v2-brass,rgba(212,174,104,.46));background:#061018;flex-shrink:0}
.tc-ik img{width:100%;height:100%;object-fit:cover;display:block}
.tc-orta{min-width:0;display:flex;flex-direction:column;gap:4px}
.tc-ad-sat{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.tc-ad-sat b{font:700 14.5px/1.15 var(--v1-serif,Georgia,serif);color:#fff3d2}
.tc-risk{padding:2.5px 7px;border-radius:4px;font:700 10px/1 sans-serif;letter-spacing:.45px;text-transform:uppercase}
.tc-risk.dusuk{color:#72dba8;background:rgba(114,219,168,.12);border:1px solid rgba(114,219,168,.42)}
.tc-risk.orta{color:#e8b85c;background:rgba(232,184,92,.12);border:1px solid rgba(232,184,92,.45)}
.tc-risk.yuksek{color:#e86f5e;background:rgba(232,111,94,.14);border:1px solid rgba(232,111,94,.48)}
.tc-rota{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font:600 12.5px/1.2 sans-serif;color:#c9d6dc}
.tc-rota .tc-kaynak{color:#9ab0ba;font-weight:500}
.tc-rota .tc-ok{color:#e8c67c;font-weight:800}
.tc-rota .tc-hedef-ad{color:#f5ebd4;font-weight:700}
.tc-pazar{display:flex;align-items:center;gap:8px;font:600 11px/1 sans-serif}
.tc-talep.kitlik{color:#72dba8}
.tc-talep.doygun{color:#e86f5e}
.tc-sag{text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:3px}
.tc-yuzde{font:700 14.5px/1 sans-serif;color:#72dba8;font-variant-numeric:tabular-nums}
.tc-itb{display:inline-flex;align-items:center;gap:5px;font:700 14px/1 var(--serif);color:var(--v2-gold,#f5db98)}
.tc-kutu{align-self:stretch;display:flex;align-items:center;gap:8px;padding:5px 7px;border-radius:4px;text-align:left;background:#050d13;border:1px solid var(--v2-brass-dim,rgba(212,174,104,.22))}
.tc-ik-yer{width:24px;height:24px;flex-shrink:0}
.tc-kutu-yazi{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0;text-align:left}
.tc-kutu-yazi small{font:600 9px/1 var(--serif);color:var(--v2-gold-dim,#b89a64);text-transform:uppercase;letter-spacing:.6px}
.tc-kutu .tc-kutu-yazi b,.tc-alt-blok .tc-kutu-yazi b{margin:0;font:700 15px/1 var(--serif);color:var(--v2-gold,#f5db98);font-variant-numeric:tabular-nums;white-space:nowrap}
.tc-kutu.kar{background:linear-gradient(180deg,rgba(114,219,168,.16),rgba(114,219,168,.05));border-color:rgba(114,219,168,.42)}
.tc-kutu.kar small{color:#a9d9c2}
.tc-kutu.kar .tc-kutu-yazi b{color:var(--v2-ok,#72dba8)}
.tc-kutu.inci .tc-kutu-yazi b{color:var(--v2-pearl,#7ee4ff)}
.tc-kutu.bos{opacity:.4}
.para-ik.itibar{border-color:#c0705f}
.tc-yuk-ust b{display:inline-flex;align-items:center;gap:5px}
.tc-para{display:inline-flex;align-items:center;gap:5px;font:700 13px/1 sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}
.tc-para.altin{color:var(--v2-gold,#f5db98)}
.tc-para.inci{color:var(--v2-pearl,#7ee4ff)}
.tc-para.kar-yesil{color:#72dba8}
.tc-para.gider-kehribar{color:#f2b85c}
.tc-kontrol{padding:13px 14px;border-radius:8px;background:rgba(5,13,19,.86);border:1px solid var(--v2-brass-dim,rgba(212,174,104,.24));display:flex;flex-direction:column;gap:11px}
.tc-secili-ozet{display:flex;align-items:center;gap:11px;padding-bottom:10px;border-bottom:1px solid rgba(212,174,104,.18)}
.tc-secili-ozet .tc-ik{width:50px;height:50px}
.tc-secili-ozet h3{margin:0;font:700 15.5px/1.15 var(--v1-serif,Georgia,serif);color:#fff3d2}
.tc-yuk-ust{display:flex;justify-content:space-between;align-items:center}
.tc-yuk-ust span{font:700 12.5px/1 var(--v1-serif,Georgia,serif);color:var(--v2-gold,#f5db98)}
.tc-yuk-ust b{font:700 13px/1 sans-serif;font-variant-numeric:tabular-nums;color:#fff3d2}
.tc-surgu{width:100%;height:7px;cursor:pointer;accent-color:#e8c67c}
.tc-terazi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.tc-tk{padding:7px 9px;border-radius:6px;background:linear-gradient(180deg,#0d1f2a,#071219);border:1px solid rgba(212,174,104,.2)}
.tc-tk span{display:block;font:600 10.5px/1.1 sans-serif;color:var(--v2-ink-dim,#9ab0ba)}
.tc-tk b{display:block;font:700 12.5px/1.2 sans-serif;margin-top:3px;font-variant-numeric:tabular-nums}
.tc-tk b.ok{color:#72dba8}.tc-tk b.warn{color:#e8b85c}.tc-tk b.danger{color:#e86f5e}
.tc-teminat-kutu{padding:10px 12px;border-radius:7px;background:linear-gradient(180deg,#132836,#08151e);border:1px solid rgba(232,198,124,.5);display:flex;flex-direction:column;gap:6px}
.tc-teminat-ust{display:flex;align-items:center;justify-content:space-between;gap:10px}
.tc-teminat-ust strong{font:700 13px/1.2 var(--v1-serif,Georgia,serif);color:#f5db98}
.tc-teminat-ust .tc-para{font-size:14.5px}
.tc-teminat-not{font:500 11.5px/1.35 sans-serif;color:#b7c6ce;padding-top:6px;border-top:1px solid rgba(212,174,104,.16)}
.tc-teminat-not b{color:#e86f5e;font-weight:600}
.tc-teminat-oran{display:inline-block;margin-left:6px;padding:1.5px 6px;border-radius:4px;background:rgba(232,184,92,.14);border:1px solid rgba(232,184,92,.35);font:700 10.5px/1.1 sans-serif;color:#e8b85c}
/* Görselli Muhafız Seçim Kartları */
.tc-kgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.tc-kbtn{cursor:pointer;text-align:center;padding:8px 8px 9px;border-radius:7px;background:var(--v2-card,linear-gradient(180deg,#0d1f2a,#071219));
  border:1px solid var(--v2-brass-dim,rgba(212,174,104,.24));color:var(--v2-ink,#ece3d2);display:flex;flex-direction:column;align-items:center;gap:4px;transition:border-color .14s,background .14s}
.tc-kbtn:hover{border-color:rgba(212,174,104,.55);background:linear-gradient(180deg,#132b3a,#08151e)}
.tc-kbtn.aktif{border-color:var(--v2-brass-hi,#e8c67c);background:linear-gradient(180deg,#19394d,#0b1c26);box-shadow:0 0 0 1px rgba(232,198,124,.32)}
.tc-kbtn.aktif.inci-k{border-color:#7ee4ff;background:linear-gradient(180deg,#123d52,#081e29);box-shadow:0 0 0 1px rgba(126,228,255,.35)}
.tc-kgorsel{width:100%;aspect-ratio:8/5;flex-shrink:0;display:flex;align-items:center;justify-content:center;border-radius:6px;background:radial-gradient(circle,rgba(212,174,104,.16),rgba(5,13,19,.6) 76%);border:1px solid rgba(212,174,104,.2);overflow:hidden}
.tc-kgorsel img{max-width:100%;max-height:52px;object-fit:contain;display:block}
.tc-kgorsel img[data-portre]{width:100%;height:100%;max-height:none;object-fit:cover}
.tc-kbtn.inci-k .tc-kgorsel{background:radial-gradient(circle,rgba(126,228,255,.2),rgba(5,13,19,.6) 76%);border-color:rgba(126,228,255,.28)}
.tc-kbtn b{font:700 11.5px/1.15 sans-serif;color:#fff3d2;margin-top:1px}
.tc-ksev{font:600 10px/1 sans-serif;color:#9ab0ba}
.tc-kitb{font:700 10.5px/1.1 sans-serif;color:#72dba8}
.tc-kitb.dusuk{color:#e8b85c}
.tc-kitb.orta-dusuk{color:#e86f5e}
/* Alt Özet & Renk Ayrımı (Gider: Kehribar · Net Kâr + Oran: Yeşil) */
.tc-alt{padding:12px 18px;background:linear-gradient(180deg,#0e212d 0%,#071219 100%);border-top:1px solid var(--v2-brass,rgba(212,174,104,.46));
  display:flex;align-items:center;justify-content:flex-end;gap:14px}
.tc-alt .tc-alt-blok,.tc-alt #tc-baslat{box-sizing:border-box;width:220px;height:52px;margin:0}
.tc-alt .tc-alt-blok{display:flex;align-items:center;gap:9px;padding:0 10px}
.tc-alt-ozet{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.tc-alt-blok{padding:7px 12px;border-radius:7px;background:rgba(5,13,19,.86);border:1px solid rgba(212,174,104,.28)}
.tc-alt-blok.gider{border-color:rgba(242,184,92,.45);background:linear-gradient(180deg,rgba(242,184,92,.09),rgba(5,13,19,.9))}
.tc-alt-blok.kazanc{border-color:rgba(114,219,168,.48);background:linear-gradient(180deg,rgba(114,219,168,.11),rgba(5,13,19,.9))}
.tc-alt-blok > span{display:block;font:600 10.5px/1.1 sans-serif;color:#9ab0ba;margin-bottom:4px}
.tc-alt-blok.gider > span{color:#f2c97d}
.tc-alt-blok.kazanc > span{color:#8ce8bc}
.tc-alt .tc-alt-blok > span.para-ik{display:inline-flex;margin:0}
.tc-alt .tc-alt-blok > span.tc-kutu-yazi{display:flex;margin:0}
.tc-kar-rozet{padding:2px 6px;border-radius:4px;background:rgba(114,219,168,.18);border:1px solid rgba(114,219,168,.45);font:700 11.5px/1 sans-serif;color:#72dba8}
.tc-cta{cursor:pointer;padding:13px 22px;border-radius:7px;background:var(--v2-cta,linear-gradient(180deg,#9c2c28,#6e1b19 58%,#4c1110));
  border:1px solid var(--v2-brass-hi,#e8c67c);color:#fff5db;font:700 13px/1 var(--v1-serif,Georgia,serif);letter-spacing:.6px;text-transform:uppercase;white-space:nowrap}
.tc-cta:hover:not(:disabled){filter:brightness(1.1)}
.tc-cta:disabled{opacity:.45;cursor:not-allowed}
.tc-cta.yesil{background:linear-gradient(180deg,#1f6e49,#103d28);border-color:#72dba8}
.tc-aktif-kutu{padding:12px 15px;border-radius:8px;background:linear-gradient(160deg,#132b3a,#07131a);border:1px solid var(--v2-brass-hi,#e8c67c);
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.tc-aktif-kutu h3{margin:0;font:700 15px/1.2 var(--v1-serif,Georgia,serif);color:var(--v2-gold,#f5db98)}
.tc-aktif-kutu p{margin:3px 0 0;font-size:12.5px;color:var(--v2-ink-dim,#9ab0ba)}
.tc-harita-muhafiz{position:absolute;z-index:2;display:flex;gap:3px;transform:translate(14px,-36px);pointer-events:none}
.tc-harita-muhafiz img{width:34px;height:34px;border-radius:50%;object-fit:cover;border:1.5px solid #f0cc7a;background:#061018;box-shadow:0 2px 8px #000}
/* Ambar sandıkları */
.tc-yuk-ust b i{font-style:normal;color:#e86f5e}
.tc-sandiklar{display:flex;gap:8px;margin-top:8px}
.tc-sandik{cursor:pointer;width:52px;height:52px;padding:6px;border-radius:8px;border:1.5px dashed rgba(212,174,104,.35);background:rgba(5,13,19,.7)}
.tc-sandik svg{width:100%;height:100%;opacity:.16;filter:grayscale(1)}
.tc-sandik.dolu{border-style:solid;border-color:#f0cc7a;background:linear-gradient(180deg,#5c3a17,#2a1808)}
.tc-sandik.dolu svg{opacity:1;filter:none}
/* Kader anı: ganimet ya da dip */
.tc-kader{display:flex;flex-direction:column;gap:8px}
.tc-kader-bas{display:flex;align-items:center;gap:10px}
.tc-kader-bas q{font:italic 600 12px/1.3 var(--v1-serif,Georgia,serif);color:#e8d3a2}
.tc-kurukafalar{display:flex;gap:3px;flex-shrink:0}
.tc-kurukafalar i{width:19px;height:19px;color:#3d4a52}
.tc-kurukafalar svg{width:100%;height:100%}
.tc-kurukafalar i.dolu{color:#e8dcc0;filter:drop-shadow(0 0 4px rgba(255,90,60,.9))}
.tc-kefeler{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tc-kefe{display:flex;flex-direction:column;gap:6px;padding:9px 10px 10px;border-radius:6px;background:var(--v2-card,#0b1a23);border:1px solid var(--v2-brass,rgba(212,174,104,.46));border-top:2px solid var(--v2-brass-hi,#e8c67c);box-shadow:inset 0 1px 0 rgba(255,234,184,.1)}
.tc-kefe.bat{border-top-color:var(--v2-danger,#e86f5e)}
.tc-kefe h4{display:flex;align-items:center;justify-content:center;gap:6px;margin:0;font:700 11.5px/1 var(--serif);color:var(--v2-gold,#f5db98);text-transform:uppercase;letter-spacing:.6px;white-space:nowrap}
.tc-kefe h4 svg{width:16px;height:16px;flex-shrink:0}
.tc-kefe.bat h4{color:var(--v2-danger,#e86f5e)}
.tc-kefe div{display:flex;justify-content:space-between;align-items:center;gap:6px;font:500 11.5px/1.3 sans-serif;color:var(--v2-ink-dim,#9ab0ba)}
.tc-kefe div b{display:inline-flex;align-items:center;gap:5px;font:700 12px/1 var(--serif);color:var(--v2-gold,#f5db98);font-variant-numeric:tabular-nums;white-space:nowrap}
.tc-kefe div:not(.tc-tutar) b{min-width:58px;justify-content:flex-start}
.tc-kefe.bat div b{color:var(--v2-ink,#ece3d2)}
.tc-kefe div.tc-tutar{justify-content:flex-start;gap:9px;padding:7px 9px;border-radius:4px;background:#050d13;border:1px solid var(--v2-brass-dim,rgba(212,174,104,.22))}
.tc-tutar small{display:block;margin-bottom:3px;font:600 9px/1 var(--serif);color:var(--v2-gold-dim,#b89a64);text-transform:uppercase;letter-spacing:.55px}
.tc-tutar strong{display:flex;align-items:center;gap:8px;font:700 21px/1 var(--serif);color:var(--v2-gold,#f5db98);font-variant-numeric:tabular-nums;white-space:nowrap}
.tc-kefe.bat .tc-tutar strong{color:var(--v2-danger,#e86f5e)}
.tc-carpisma{position:absolute;left:50%;top:3px;width:26px;height:26px;transform:translateX(-50%);z-index:2;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#050d13;border:1px solid var(--v2-brass,rgba(212,174,104,.46))}
.tc-carpisma svg{width:18px;height:18px}
.tc-kwrap{position:relative;display:flex}
.tc-kwrap .tc-kbtn{flex:1;padding-bottom:34px}
.tc-adet{position:absolute;right:6px;bottom:6px;display:flex;align-items:center;gap:2px;padding:2px;border-radius:6px;border:1px solid rgba(212,174,104,.45);background:#050d13}
.tc-adet button{cursor:pointer;width:22px;height:21px;border:0;border-radius:4px;background:#12303f;color:#ffe49a;font:700 15px/1 sans-serif}
.tc-adet button:hover:not(:disabled){background:#1d4a60}
.tc-adet button:disabled{opacity:.3;cursor:default}
.tc-adet b{min-width:18px;text-align:center;font:700 13px/1 var(--v1-serif,Georgia,serif);color:#fff3d2}
.tc-inci-odul{font:700 11px/1.3 sans-serif;color:#7ee4ff}
.tc-kefe div.tc-inci-odul b{color:var(--v2-pearl,#7ee4ff)}
.tc-kalkan{display:flex;gap:2px}
.tc-kalkan svg{width:13px;height:13px;fill:none;stroke:#6f858f;stroke-width:1.2}
.tc-kalkan svg.dolu{fill:#f0cc7a;stroke:#f0cc7a}
/* Mühür */
.tc-muhur{position:absolute;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;background:rgba(4,10,15,.45)}
.tc-muhur span{width:190px;height:190px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 38% 34%,#b23a30,#6e1b19 60%,#3d0d0c);border:6px double #f0cc7a;color:#ffe9b0;font:700 21px/1 var(--v1-serif,Georgia,serif);box-shadow:0 18px 50px #000;animation:tc-muhur .32s cubic-bezier(.2,1.4,.4,1) both}
@keyframes tc-muhur{from{transform:scale(2.6) rotate(-28deg);opacity:0}to{transform:scale(1) rotate(-9deg);opacity:1}}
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
body.panel-acik #ticaret-hud,body.panel-acik .tc-iskele-is{display:none!important}
`;
  document.head.appendChild(s);
}

// ticaret15.webp üzerindeki liman noktaları (yüzde), HARITA_DUZENI sırasıyla; Ruh Koyu düzenin dışında, sol kenarda
const HARITA_YERI = [
  [[16, 28], [32.5, 22], [50, 26], [67.5, 21], [84, 27]],
  [[17.5, 54], [33, 49], [49, 52], [67, 49.5], [83.5, 53]],
  [[16.5, 79], [32, 75], [50, 79.5], [67.5, 72], [83, 80]]
];
const HARITA_NOKTA = Object.fromEntries(HARITA_DUZENI.flatMap((sira, r) => sira.map((id, c) => [id, HARITA_YERI[r][c]])));
HARITA_NOKTA.ruh = [8.5, 67];
function rotaYolu(a, b) {
  const [x1, y1] = HARITA_NOKTA[a], [x2, y2] = HARITA_NOKTA[b];
  return `M${x1} ${y1 * .5625} Q${(x1 + x2) / 2 + (y2 - y1) * .18} ${((y1 + y2) / 2 - (x2 - x1) * .18) * .5625} ${x2} ${y2 * .5625}`;
}

const SANDIK_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="2" fill="#c08a42" stroke="#2a1606"/><path d="M7.5 7.5h17v17h-17z" fill="#8a5a22" stroke="#2a1606"/><path d="M7.5 21 21 7.5h3.500V11L11 24.500H7.500z" fill="#d9a85a" stroke="#2a1606"/></svg>';
const KALKAN = dolu => `<span class="tc-kalkan" aria-label="Koruma ${dolu} / 3">${[0, 1, 2].map(i => `<svg viewBox="0 0 16 16" class="${i < dolu ? 'dolu' : ''}"><path d="M8 1.500 14 4v4c0 3.500-2.500 5.500-6 6.800C4.500 13.500 2 11.500 2 8V4z"/></svg>`).join('')}</span>`;

const TEHLIKE = {
  dusuk: { kafa: 1, soz: 'Sular sakin. Yine de gözünü ufuktan ayırma.' },
  orta: { kafa: 2, soz: 'Ufukta kara yelkenler görüldü. Toplar dolu olsun.' },
  yuksek: { kafa: 3, soz: 'Bu rotaya gidenin çoğu dönmedi. Ya servet, ya deniz dibi.' }
};
const KURUKAFA_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor"><g stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M9 30 39 44M39 30 9 44"/></g><path fill-rule="evenodd" d="M24 3C14 3 8 10 8 18c0 5 2 8 6 10v5c0 1.500 1 2.500 2.500 2.500h15c1.500 0 2.500-1 2.500-2.500v-5c4-2 6-5 6-10C40 10 34 3 24 3zM17 16a4.500 4.500 0 100 9 4.500 4.500 0 000-9zm14 0a4.500 4.500 0 100 9 4.500 4.500 0 000-9zm-7 9-2.500 5h5z"/></svg>';
const HAZINE_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#ffd45a" stroke="#7a5410"><circle cx="17" cy="18" r="6"/><circle cx="31" cy="17" r="6"/><circle cx="24" cy="13" r="6.500"/></g><path d="M6 22h36v18a2 2 0 01-2 2H8a2 2 0 01-2-2z" fill="#7a4a1c" stroke="#2a1606"/><path d="M6 22h36v5H6z" fill="#9a6428"/><g fill="#e2b95a" stroke="#5a3c0c"><path d="M11 22h4v20h-4zM33 22h4v20h-4z"/><rect x="20" y="24" width="8" height="9" rx="1.500"/></g></svg>';
const KILIC_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke-linecap="round"><path d="M5 4c9 4 15 12 19 20M27 4C18 8 12 16 8 24" stroke="#dfe8ee" stroke-width="2.600"/><path d="M19 26l8-5M13 26l-8-5M24 24l3 4M8 24l-3 4" stroke="#e2b95a" stroke-width="2.600"/></svg>';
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
  kuzeyAcikKontrol,
  testKuzeyAcik = false
}) {
  stilEkle();
  profil.veri.ticaret = ticaretVeriTemizle(profil.veri.ticaret);

  const katman = document.getElementById('isim-katman') || document.body;
  // Muhafız kartları gemi satın alma ekranının resimlerini kullanır (çekilene kadar temiz kesim)
  const muhafizResmi = id => gemiPortreleri[id] || `/kaptan-kart/gemi/${id === 'kalyon' ? 'kalyon' : 'elit'}-temiz.webp`;
  let acik = false;
  let seciliTeklifIdx = 0;
  let seciliYuk = 4;
  let seciliKoruma = 'yok'; // 'yok' | 'altin' | 'inci'
  const seciliAdet = { altin: 1, inci: 1 }; // muhafız gemisi sayısı: 1 | 2
  let kareSay = 0;
  let sonStokT = performance.now();

  // Harita başına rastgele 5 teklif panosu (5 dk otomatik, manuel yenileme 45 sn bekleme — sınırsız yenileme sömürüsü yok)
  const panoHaritaTeklifleri = {};
  const panoSonYenileMs = {};
  let sonManuelYenileMs = 0;
  function aktifTekliflerAl(hid, zorlaYenile = false) {
    const simdi = Date.now();
    const suresiDoldu = (simdi - (panoSonYenileMs[hid] || 0)) > 300000;
    if (zorlaYenile || suresiDoldu || !panoHaritaTeklifleri[hid] || panoHaritaTeklifleri[hid].length !== 5) {
      panoHaritaTeklifleri[hid] = rastgeleTekliflerSec(hid, 5);
      panoSonYenileMs[hid] = simdi;
      seciliTeklifIdx = 0;
    }
    return panoHaritaTeklifleri[hid];
  }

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
  arka.addEventListener('click', e => { if (e.target === arka) acKapa(false); });

  const hud = document.createElement('div');
  hud.id = 'ticaret-hud';
  const mhKutu = document.getElementById('miniharita-kutu');
  if (mhKutu) {
    mhKutu.appendChild(hud);
  } else {
    hud.classList.add('bagimsiz');
    document.body.appendChild(hud);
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

  function hizVeGemiSenkronla() {
    const oy = oyuncuAl?.();
    const sefer = veriAl().aktifSefer;
    const maxS = maxSlotAl();
    const dolu = sefer ? Math.min(maxS, sefer.dolu) : 0;
    const hb = kargoHizBilgi(yavaslatanSlot(sefer, maxS), maxS);
    if (oy) {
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
        const sinir = HARITALAR[hid].yaricap - 20, oy = oyuncuAl?.(), boy = v => Math.max(-sinir + 160, Math.min(sinir - 160, v || 0));
        const yon = ilk.dx > 0 ? 'Doğu' : ilk.dx < 0 ? 'Batı' : ilk.dz > 0 ? 'Güney' : 'Kuzey';
        return { x: ilk.dx ? ilk.dx * sinir : boy(oy?.x), z: ilk.dz ? ilk.dz * sinir : boy(oy?.z), r: 60, ad: `${DENIZ_ADI[ilk.id]} (${yon} kenarı)`, yon, gecitMi: true };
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

  function seferiTeslimEt() {
    const v = veriAl();
    const sf = v.aktifSefer;
    if (!sf) return;
    if (!teslimYakinMi(sf)) {
      bildir?.(`Teslim için ${sf.hedefAd} iskelesine yanaşmalısın!`, '#e8b85c');
      return;
    }
    const itb = ticariItibarBilgi(v.itibar);
    let odeme = 0, netKar = 0, itibarKazanc = 0, teminatIade = 0;
    if (sf.ganimetMi) {
      // Anti-sömürü: yağma kargo sermaye değeri zaten yanan teminatın %68 tavanına göre hesaplanmıştır
      odeme = Math.round(sf.sermaye);
      netKar = odeme;
    } else {
      teminatIade = Math.max(0, Math.round(sf.teminat ?? teminatHesapla(sf.sermaye, sf.risk).tutar));
      const brutKar = Math.round(sf.sermaye * sf.bazKar * sf.atc * (1 + itb.bonus / 100));
      odeme = teminatIade + brutKar;
      netKar = brutKar;
      itibarKazanc = sf.itibarOdul || 6;
      v.itibar += itibarKazanc;
      if (sf.inciOdul) profil.veri.inci = Math.round((profil.veri.inci || 0) + sf.inciOdul);
      v.tamamlanan = (v.tamamlanan || 0) + 1;
      v.stoklar[sf.id] = Math.min(90, stokAl(sf.id) + 18);
    }
    profil.veri.altin = Math.round((profil.veri.altin || 0) + odeme);
    v.aktifSefer = null;
    profil.kaydet();
    ses?.satinAl?.();
    hizVeGemiSenkronla();
    ekonomiGuncelle?.();
    durumYolla?.();
    bildir?.(
      sf.ganimetMi
        ? `Kaçak Kargo Satıldı: +${odeme.toLocaleString('tr-TR')} Altın!`
        : `Teslimat Tamamlandı: +${netKar.toLocaleString('tr-TR')} Kâr · ${teminatIade.toLocaleString('tr-TR')} Teminat İadesi · +${itibarKazanc} İtibar${sf.inciOdul ? ` · +${sf.inciOdul} İnci` : ''}!`,
      '#72dba8'
    );
    if (acik) ciz();
  }

  // Hedef deniz henüz açılmadıysa kontrat imzalanmaz (teminat boşa bağlanmasın)
  const hedefGiris = teklif => haritaGirisKontrol(teklif.hedefHarita, {
    seviye: profil.veri.seviye || 1, kuzeyAcik: !!kuzeyAcikKontrol?.(), zorlaAcik: !!testKuzeyAcik
  });

  function seferBaslat(teklif) {
    const v = veriAl();
    if (v.aktifSefer) {
      bildir?.('Zaten aktif bir ticaret seferin var!', '#e8b85c');
      return;
    }
    const giris = hedefGiris(teklif);
    if (!giris.acik) {
      bildir?.(`🔒 ${giris.sebep}`, '#e86f5e');
      return;
    }
    const hid = aktifHaritaAl();
    const maxS = maxSlotAl();
    const dolu = Math.max(1, Math.min(maxS, seciliYuk));
    const malDegeri = dolu * slotSermaye(hid);
    const tem = teminatHesapla(malDegeri, teklif.risk);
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
    const itbHesap = korumaItibarHesapla(teklif.itibar, seciliKoruma, dolu, maxS, seciliAdet[seciliKoruma]);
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
      inciOdul: seferInciOdulu(teklif.risk, dolu),
      koruma: seciliKoruma,
      korumaAdet: seciliKoruma === 'yok' ? 0 : kor.gemiAdet,
      seferNo: Date.now() % 1e9,
      ganimetMi: false
    };
    profil.kaydet();
    ses?.satinAl?.();
    hizVeGemiSenkronla();
    ekonomiGuncelle?.();
    durumYolla?.();
    denizeCik?.();
    acKapa(false);
    const k = hedefKoordinatBul(v.aktifSefer);
    if (k && hedefAyarla) hedefAyarla(k.x, k.z);
    bildir?.(`Sefer Başladı: ${dolu} Sandık ${teklif.mal} (Teminat ${tem.tutar.toLocaleString('tr-TR')} Altın)${k ? '' : ' · [M] haritasından Ruh Koyu\'na geç'}`, '#f5db98');
  }

  // Acil kaçış: gemideki tüm malları denize at → anında tam hıza dön (teminat yanar, maks 3 büyük kutu denize düşer)
  // Başarısız sefer, teslimde kazanılacak kadar itibar götürür (denizden toplanan ganimet görev sayılmaz)
  let itibarToast = null, itibarToastZaman = 0;
  function itibarKaybet(v, sf, sebep) {
    if (!sf || sf.ganimetMi) return;
    const kayip = Math.min(v.itibar || 0, sf.itibarOdul || 6);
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
    const yananTeminat = sf.teminat ?? teminatHesapla(sf.sermaye || 0, sf.risk).tutar;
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
    const hb = kargoHizBilgi(yavaslatanSlot(sf, maxS), maxS);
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
      ${sf.korumaAdet > 0 ? `<div class="tch-koruma">Muhafız: ${sf.korumaAdet}× ${sf.koruma === 'inci' ? 'Fırkateyn' : 'Kalyon'}</div>` : ''}
      <div class="tch-aks">
        ${teslimHazir
          ? `<button type="button" class="tch-btn teslim" id="tch-teslim-btn">Yükü Teslim Et</button>`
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
    const itb = ticariItibarBilgi(v.itibar);
    const maxS = maxSlotAl();
    seciliYuk = Math.max(1, Math.min(maxS, seciliYuk || maxS));
    const teklif = teklifler[seciliTeklifIdx] || teklifler[0];
    const birim = slotSermaye(hid);
    const malDegeri = seciliYuk * birim;
    const tem = teminatHesapla(malDegeri, teklif.risk);
    const at = arzTalepDurum(stokAl(teklif.id));
    const brutKar = Math.round(malDegeri * teklif.bazKar * at.carpan * (1 + itb.bonus / 100));
    const kor = korumaFiyatHesapla(malDegeri, seciliYuk, teklif.risk, seciliAdet[seciliKoruma]);
    const korK = korumaFiyatHesapla(malDegeri, seciliYuk, teklif.risk, seciliAdet.altin);
    const korF = korumaFiyatHesapla(malDegeri, seciliYuk, teklif.risk, seciliAdet.inci);
    const inciOdul = seferInciOdulu(teklif.risk, seciliYuk);
    const korAltin = seciliKoruma === 'altin' ? kor.altin : 0;
    const korInci = seciliKoruma === 'inci' ? kor.inci : 0;
    const netKar = brutKar - korAltin;
    const cikisAltin = tem.tutar + korAltin;
    const itbTam = korumaItibarHesapla(teklif.itibar, 'yok', seciliYuk, maxS);
    const itbSecili = korumaItibarHesapla(teklif.itibar, seciliKoruma, seciliYuk, maxS, seciliAdet[seciliKoruma]);
    const itbAltin = korumaItibarHesapla(teklif.itibar, 'altin', seciliYuk, maxS, seciliAdet.altin);
    const itbInci = korumaItibarHesapla(teklif.itibar, 'inci', seciliYuk, maxS, seciliAdet.inci);
    const yenileKalanSn = Math.max(0, Math.ceil((sonManuelYenileMs + 45000 - Date.now()) / 1000));
    const kaynakAd = bolge.kaynakAd || HARITALAR[hid]?.limanAd || 'Liman';
    const hb = kargoHizBilgi(seciliYuk, maxS);
    const tl = n => n.toLocaleString('tr-TR');
    const sf = v.aktifSefer;
    const teslimHazir = sf ? teslimYakinMi(sf) : false;

    // Haritada her hedef limanın bir durağı olur; yüzde o limandaki en iyi teklifindir
    const duraklar = [];
    for (const t of teklifler) {
      const yuzde = Math.round(t.bazKar * arzTalepDurum(stokAl(t.id)).carpan * (1 + itb.bonus / 100) * 100);
      const d = duraklar.find(x => x.hid === t.hedefHarita);
      if (!d) duraklar.push({ hid: t.hedefHarita, ad: t.hedefAd, risk: t.risk, riskAd: t.riskAd, yuzde });
      else d.yuzde = Math.max(d.yuzde, yuzde);
    }

    const adetSecici = (tip, ad) => `<span class="tc-adet" role="group" aria-label="${ad} sayısı">
      <button type="button" data-adet="${seciliAdet[tip] - 1}" data-tip="${tip}" aria-label="Azalt" ${seciliAdet[tip] <= 1 ? 'disabled' : ''}>−</button>
      <b>${seciliAdet[tip]}</b>
      <button type="button" data-adet="${seciliAdet[tip] + 1}" data-tip="${tip}" aria-label="Artır" ${seciliAdet[tip] >= 2 ? 'disabled' : ''}>+</button>
    </span>`;

    pencere.innerHTML = `
      <aside class="tc-npc-sol">
        <div class="tc-npc-portre">
          <img src="/liman-portre/tuccar.webp" alt="Kervanbaşı" draggable="false">
        </div>
        <div class="tc-npc-kimlik">
          <div class="tc-npc-ad">Kervanbaşı</div>
          <div class="tc-npc-is">Kervan Loncası</div>
        </div>
        <p class="tc-npc-soz">"Yük ağır, deniz acımasızdır. Sağ varırsan teminatın da kârın da senin; batarsan teminat loncaya kalır."</p>
      </aside>

      <div class="tc-ana">
        <div class="tc-ust">
          <h2>${bolge.baslik}</h2>
          <div class="tc-ust-sag">
            <div class="tc-itibar-ust-kutu" title="${itb.sonraki ? `Sonraki unvan: ${itb.sonraki.ad} (${itb.sonraki.min.toLocaleString('tr-TR')})` : 'En yüksek unvan'}${itb.bonus ? ` · +%${itb.bonus} kâr` : ''}">
              ${ARMA_SVG}
              <span class="tc-itibar-sol"><span>Ticari İtibar</span><b>${itb.puan.toLocaleString('tr-TR')}</b></span>
              <span class="tc-itibar-unvan-ad">${itb.ad}</span>
            </div>
            <button type="button" class="tc-kapat" id="tc-kapat" aria-label="Kapat">✕</button>
          </div>
        </div>

        <div class="tc-govde">
          ${sf ? `
            <div class="tc-aktif-kutu">
              <div>
                <h3>Aktif Sefer: ${sf.dolu} Sandık ${sf.mal}</h3>
                <p>Hedef: <b>${sf.hedefAd}</b> · Teminat: ${paraIkonHTML('altin', 14)} ${(sf.teminat || 0).toLocaleString('tr-TR')} · Hız -%${kargoHizBilgi(yavaslatanSlot(sf, maxS), maxS).yavaslamaYuzde}</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${teslimHazir
                  ? `<button type="button" class="tc-cta yesil" id="tc-modal-teslim">Yükü Teslim Et</button>`
                  : `<button type="button" class="tc-kbtn aktif" id="tc-modal-rota" style="padding:8px 14px"><b>Hedefe Rota Çiz</b></button>`}
                <button type="button" class="tc-kbtn" id="tc-modal-iptal" style="padding:8px 12px"><b>İptal Et (%50 Teminat İade)</b></button>
              </div>
            </div>
          ` : ''}

          <div class="tc-grid">
            <div class="tc-sol">
              <div class="tc-harita">
                <img src="/atlas/ticaret15.webp" alt="Deniz haritası" draggable="false">
                <svg viewBox="0 0 100 56.25" preserveAspectRatio="none" aria-hidden="true">
                  ${duraklar.map(d => `<path class="${d.risk}${d.hid === teklif.hedefHarita ? ' secili' : ''}" d="${rotaYolu(hid, d.hid)}"/>`).join('')}
                </svg>
                <div class="tc-pin burada" style="left:${HARITA_NOKTA[hid][0]}%;top:${HARITA_NOKTA[hid][1]}%"><i></i><span><b>${kaynakAd}</b><small>Buradasın</small></span></div>
                ${seciliKoruma === 'yok' ? '' : `<div class="tc-harita-muhafiz" style="left:${HARITA_NOKTA[hid][0]}%;top:${HARITA_NOKTA[hid][1]}%">${`<img src="${muhafizResmi(seciliKoruma === 'inci' ? 'elit_gemi' : 'kalyon')}" alt="Muhafız">`.repeat(kor.gemiAdet)}</div>`}
                ${duraklar.map(d => `
                  <button type="button" class="tc-pin ${d.risk}${d.hid === teklif.hedefHarita ? ' secili' : ''}" data-hedef="${d.hid}" style="left:${HARITA_NOKTA[d.hid][0]}%;top:${HARITA_NOKTA[d.hid][1]}%">
                    <i></i><span><b>${d.ad}</b><small>${d.riskAd} · +%${d.yuzde}</small></span>
                  </button>`).join('')}
              </div>

              <div class="tc-bas">
                <span>Teklifler (${teklifler.length})</span>
                <button type="button" class="tc-yenile" id="tc-yenile" ${yenileKalanSn > 0 ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}>${YENILE_SVG}<span>${yenileKalanSn > 0 ? `Yenile (${yenileKalanSn}s)` : 'Teklifleri Yenile'}</span></button>
              </div>

              <div class="tc-liste">
                ${teklifler.map((t, i) => `
                  <div class="tc-kart ${i === seciliTeklifIdx ? 'secili' : ''}" data-risk="${t.risk}" data-ti="${i}" title="${t.mal} → ${t.hedefAd} (${t.riskAd})">
                    <div class="tc-ik"><img src="/ticaret-ikon/${t.ikon}.webp" alt="${t.mal}" draggable="false"></div>
                    <div class="tc-kart-ad">${t.mal}</div>
                    ${odulKutu('kar', 'Altın', paraIkonHTML('altin', 24), `+${tl(Math.round(malDegeri * t.bazKar * arzTalepDurum(stokAl(t.id)).carpan * (1 + itb.bonus / 100)))}`)}
                    ${odulKutu('inci', 'İnci', paraIkonHTML('inci', 24), seferInciOdulu(t.risk, seciliYuk) ? `+${seferInciOdulu(t.risk, seciliYuk)}` : '—', seferInciOdulu(t.risk, seciliYuk) ? '' : 'bos')}
                    ${odulKutu('itibar', 'İtibar', itibarIkonHTML(24), `+${t.itibar}`)}
                    ${arzTalepDurum(stokAl(t.id)).sinif ? `<div class="tc-pazar"><span class="tc-talep ${arzTalepDurum(stokAl(t.id)).sinif}">${arzTalepDurum(stokAl(t.id)).ad}</span></div>` : ''}
                  </div>`).join('')}
              </div>
            </div>

            <div class="tc-sag-sut">
              <div class="tc-bas"><span>Sefer Hazırlığı</span></div>
              <div class="tc-kontrol">
                <div class="tc-secili-ozet">
                  <div class="tc-ik"><img src="/ticaret-ikon/${teklif.ikon}.webp" alt="${teklif.mal}" draggable="false"></div>
                  <div>
                    <div class="tc-ad-sat"><h3>${teklif.mal}</h3><span class="tc-risk ${teklif.risk}">${teklif.riskAd}</span></div>
                    <div class="tc-rota" style="margin-top:4px"><span class="tc-kaynak">${kaynakAd}</span><span class="tc-ok">→</span><span class="tc-hedef-ad">${teklif.hedefAd}</span></div>
                  </div>
                </div>

                <div>
                  <div class="tc-yuk-ust">
                    <span>Ambar · ${seciliYuk} / ${maxS} kutu</span>
                    <b>Yük ${paraIkonHTML('altin', 14)}${tl(malDegeri)} · <i>Hız -%${hb.yavaslamaYuzde}</i></b>
                  </div>
                  <div class="tc-sandiklar">
                    ${Array.from({ length: maxS }, (_, i) => `<button type="button" class="tc-sandik${i < seciliYuk ? ' dolu' : ''}" data-yuk="${i + 1}" aria-label="${i + 1} kutu" aria-pressed="${i < seciliYuk}">${SANDIK_SVG}</button>`).join('')}
                  </div>
                </div>

                <div class="tc-kader ${teklif.risk}">
                  <div class="tc-kader-bas">
                    <span class="tc-kurukafalar" aria-label="Tehlike ${TEHLIKE[teklif.risk].kafa} / 3">${[0, 1, 2].map(i => `<i class="${i < TEHLIKE[teklif.risk].kafa ? 'dolu' : ''}">${KURUKAFA_SVG}</i>`).join('')}</span>
                    <q>${TEHLIKE[teklif.risk].soz}</q>
                  </div>
                  <div class="tc-kefeler">
                    <div class="tc-kefe kazan">
                      <h4>${HAZINE_SVG}Ganimet Senin</h4>
                      <div class="tc-tutar">${paraIkonHTML('altin', 32)}<span><small>Altın</small><strong>+${tl(brutKar)}</strong></span></div>
                      <div><span>Teminat geri döner</span><b>${paraIkonHTML('altin', 14)}+${tl(tem.tutar)}</b></div>
                      ${inciOdul ? `<div class="tc-inci-odul"><span>İnci primi</span><b>${paraIkonHTML('inci', 14)}+${inciOdul}</b></div>` : ''}
                      <div><span>İtibar</span><b>${itibarIkonHTML(14)}+${itbSecili.itibar}</b></div>
                    </div>
                    <span class="tc-carpisma">${KILIC_SVG}</span>
                    <div class="tc-kefe bat">
                      <h4>${KURUKAFA_SVG}Deniz Yutar</h4>
                      <div class="tc-tutar">${paraIkonHTML('altin', 32)}<span><small>Dibe Giden</small><strong>-${tl(tem.tutar + korAltin)}</strong></span></div>
                      ${korInci ? `<div><span>Muhafız ücreti</span><b>${paraIkonHTML('inci', 14)}-${korInci}</b></div>` : ''}
                    </div>
                  </div>
                </div>

                <div>
                  <div class="tc-bas" style="margin-bottom:7px"><span>Refakatçi Muhafızlar</span>
                  </div>
                  <div class="tc-kgrid">
                    <button type="button" class="tc-kbtn ${seciliKoruma === 'yok' ? 'aktif' : ''}" data-kor="yok">
                      <div class="tc-kgorsel"><img src="/yemin-ikon/deniz_kurdu.webp" alt="Tek Başına" draggable="false"></div>
                      <b>Tek Başına</b>
                      <span class="tc-ksev">Koruma Yok</span>
                      ${odulKutu('ucret', 'Ücret', '', 'Ücretsiz')}
                      ${KALKAN(0)}${odulKutu('itibar', 'İtibar', itibarIkonHTML(24), `+${itbTam.itibar}`)}
                    </button>
                    <div class="tc-kwrap">
                    <button type="button" class="tc-kbtn ${seciliKoruma === 'altin' ? 'aktif' : ''}" data-kor="altin">
                      <div class="tc-kgorsel"><img data-portre="kalyon" src="${muhafizResmi('kalyon')}" alt="Altın Muhafızı" draggable="false"></div>
                      <b>${korK.gemiAdet}× Kalyon</b>
                      <span class="tc-ksev">Orta Koruma</span>
                      ${odulKutu('ucret', 'Ücret', paraIkonHTML('altin', 24), tl(korK.altin))}
                      ${KALKAN(2)}${odulKutu('itibar', 'İtibar', itibarIkonHTML(24), `+${itbAltin.itibar}`)}
                    </button>
                    ${adetSecici('altin', 'Kalyon')}
                    </div>
                    <div class="tc-kwrap">
                    <button type="button" class="tc-kbtn inci-k ${seciliKoruma === 'inci' ? 'aktif' : ''}" data-kor="inci">
                      <div class="tc-kgorsel"><img data-portre="elit_gemi" src="${muhafizResmi('elit_gemi')}" alt="İnci Muhafızı" draggable="false"></div>
                      <b>${korF.gemiAdet}× Fırkateyn</b>
                      <span class="tc-ksev">Ağır Koruma</span>
                      ${odulKutu('inci', 'Ücret', paraIkonHTML('inci', 24), tl(korF.inci))}
                      ${KALKAN(3)}${odulKutu('itibar', 'İtibar', itibarIkonHTML(24), `+${itbInci.itibar}`)}
                    </button>
                    ${adetSecici('inci', 'Fırkateyn')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="tc-alt">
          <div class="tc-alt-ozet">
            <div class="tc-alt-blok gider">
              ${paraIkonHTML('altin', 24)}<span class="tc-kutu-yazi"><small>Teminat Miktarı${korAltin || korInci ? ' + Muhafız' : ''}</small><b>${tl(cikisAltin)}</b></span>
              ${korInci > 0 ? `${paraIkonHTML('inci', 24)}<span class="tc-kutu-yazi"><small>İnci</small><b>${korInci}</b></span>` : ''}
            </div>
          </div>
          <button type="button" class="tc-cta" id="tc-baslat" ${sf ? 'disabled' : ''}>Kontrat İmzala</button>
        </div>
      </div>
    `;

    pencere.querySelector('#tc-kapat')?.addEventListener('click', () => acKapa(false));
    pencere.querySelector('#tc-yenile')?.addEventListener('click', () => {
      const kalan = Math.ceil((sonManuelYenileMs + 45000 - Date.now()) / 1000);
      if (kalan > 0) { bildir?.(`Teklif yenilemek için ${kalan} sn bekle.`, '#e8b85c'); return; }
      sonManuelYenileMs = Date.now();
      aktifTekliflerAl(hid, true);
      ses?.esyaSec?.('puk');
      ciz();
    });
    pencere.querySelectorAll('.tc-kart').forEach(k => k.addEventListener('click', () => {
      seciliTeklifIdx = Number(k.dataset.ti);
      ses?.esyaSec?.('puk');
      ciz();
    }));
    // Haritadaki limana tıklayınca o limanın teklifleri sırayla seçilir
    pencere.querySelectorAll('[data-hedef]').forEach(p => p.addEventListener('click', () => {
      const sira = teklifler.map((t, i) => t.hedefHarita === p.dataset.hedef ? i : -1).filter(i => i >= 0);
      seciliTeklifIdx = sira[(sira.indexOf(seciliTeklifIdx) + 1) % sira.length];
      ses?.esyaSec?.('puk');
      ciz();
    }));
    pencere.querySelectorAll('[data-yuk]').forEach(b => b.addEventListener('click', () => {
      seciliYuk = Number(b.dataset.yuk);
      ses?.esyaSec?.('puk');
      ciz();
    }));
    pencere.querySelectorAll('[data-kor]').forEach(b => b.addEventListener('click', () => {
      seciliKoruma = b.dataset.kor;
      ses?.esyaSec?.('puk');
      ciz();
    }));
    pencere.querySelectorAll('[data-adet]').forEach(b => b.addEventListener('click', () => {
      seciliKoruma = b.dataset.tip;
      seciliAdet[seciliKoruma] = Number(b.dataset.adet);
      ses?.esyaSec?.('puk');
      ciz();
    }));
    pencere.querySelector('#tc-baslat')?.addEventListener('click', e => {
      // Para yetmiyorsa mühür basılmaz, seferBaslat uyarıyı verir
      if (v.aktifSefer || !hedefGiris(teklif).acik || (profil.veri.altin || 0) < cikisAltin || (profil.veri.inci || 0) < korInci) return seferBaslat(teklif);
      e.currentTarget.disabled = true;
      pencere.insertAdjacentHTML('beforeend', '<div class="tc-muhur"><span>Mühürlendi</span></div>');
      ses?.esyaSec?.('kapat');
      setTimeout(() => { if (acik) seferBaslat(teklif); }, 750);
    });
    pencere.querySelector('#tc-modal-teslim')?.addEventListener('click', seferiTeslimEt);
    pencere.querySelector('#tc-modal-rota')?.addEventListener('click', () => {
      const k = hedefKoordinatBul(sf);
      if (k && hedefAyarla) { denizeCik?.(); acKapa(false); hedefAyarla(k.x, k.z); bildir?.(`Rota çizildi → ${k.ad}`, '#f5db98'); }
    });
    pencere.querySelector('#tc-modal-iptal')?.addEventListener('click', () => {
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
    });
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
  function oyuncuBatti() {
    const v = veriAl();
    const sf = v.aktifSefer;
    if (!sf || sf.dolu <= 0) return;
    const oy = oyuncuAl?.();
    const hid = aktifHaritaAl();
    const bt = batisPaketleriHesapla(sf.dolu);
    const yananTeminat = sf.teminat ?? teminatHesapla(sf.sermaye || 0, sf.risk).tutar;
    const toplamSlot = sf.dolu;
    itibarKaybet(v, sf, 'Kervan Battı');
    v.aktifSefer = null;
    profil.kaydet();
    hizVeGemiSenkronla();
    durumYolla?.();

    if (oy && bt.paketler.length > 0) {
      denizKupuSac(oy.x, oy.z, sf.mal, bt.paketler, sf.kaynakHarita || hid, yananTeminat, toplamSlot);
    }
    bildir?.(`Kervan Battı! Teminat yandı · ${bt.ziyan} sandık ziyan, ${bt.kutuSayi} büyük kutu denize saçıldı!`, '#e86f5e');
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
    if (!gor || !C) {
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

  function adim(T, dt) {
    kareSay++;
    const v = veriAl();
    const sf = v.aktifSefer;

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
            v.aktifSefer = {
              id: 'yagma', mal: k.mal, kaynakHarita: hid, hedefHarita: hid,
              hedefTur: 'iskele', hedefId: '', hedefAd: 'En Yakın Ticaret İskelesi',
              risk: 'orta', dolu: alinan, maxSlot: maxS,
              sermaye: alinan * k.birimSermaye, teminat: 0, bazKar: 0.25, atc: 1,
              itibarOdul: 0, koruma: 'yok', korumaAdet: 0, ganimetMi: true
            };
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
      const birimTeminat = teminatHesapla(slotSermaye(hid), t0.risk).tutar;
      const alinabilir = Math.floor((profil.veri.altin || 0) / Math.max(1, birimTeminat));
      seciliYuk = Math.max(1, Math.min(maxS, alinabilir > 0 ? alinabilir : 1));
      ciz();
      ses?.esyaSec?.('panel');
    } else {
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
    portreleriTazele: () => { if (acik) for (const i of arka.querySelectorAll('[data-portre]')) i.src = muhafizResmi(i.dataset.portre); },
    uzakKargoGuncelle: (mesh, kargoDolu) => dunyaMotor?.uzakKargoGuncelle?.(mesh, kargoDolu),
    aktifHedefHaritaAl: () => veriAl().aktifSefer?.hedefHarita || '',
    kargoDurumAl: () => {
      const sf = veriAl().aktifSefer;
      const maxS = maxSlotAl();
      const dolu = sf ? Math.min(maxS, sf.dolu) : 0;
      return { dolu, maxSlot: maxS, hizCarpan: kargoHizBilgi(yavaslatanSlot(sf, maxS), maxS).hizCarpan };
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
    }
  };
}
