// Kervan Loncası & Canlı Liman Ticaret Sistemi — İstemci Modülü (Fırtına Güvertesi · 120 FPS · 0-GC)
// · Geniş 2 sütunlu liman panosu: solda rastgele 5 teklif (mal resmi + risk), sağda Ambar Yükü + Teminat + Koruma
// · 4 Ana Gemi (4/7/11/16 Slot) + Özel Gemiler (16 Slot), %0 → -%50 hız düşüşü
// · Tek tip koyu sıcak ahşap küp (12 üçgen, 1 draw call, gölgesiz), güvertede ve batışta MAKS 3 küp
// · Teminat Yatırma (%30 / %40 / %50): teslimatta tam iade + kâr, batışta yanar
import * as THREE from 'three';
import { dalga, limanYakinMi } from '../../shared/sim.js';
import { HARITALAR } from '../../shared/haritalar.js';
import {
  TICARET_ISKELELERI, TICARET_TEKLIFLERI, rastgeleTekliflerSec,
  gemiAmbarSlotu, kargoHizBilgi, slotSermaye, teminatHesapla, yagmaSlotDegeri, arzTalepDurum,
  batisPaketleriHesapla, korumaFiyatHesapla, korumaItibarHesapla, ticariItibarBilgi, ticaretVeriTemizle
} from '../../shared/ticaret.js';
import { ticaretDunyaKur } from './ticaretDunya.js';
import { ALTIN_SVG, INCI_SVG } from './paraIkon.js';

const paraHTML = (tutar, para = 'altin', isaret = '', ekSinif = '') => {
  const s = Math.round(Number(tutar) || 0).toLocaleString('tr-TR');
  const tur = para === 'inci' ? 'inci' : 'altin';
  return `<span class="tc-para ${tur}${ekSinif ? ' ' + ekSinif : ''}"><span class="para-ik ${tur}">${tur === 'inci' ? INCI_SVG : ALTIN_SVG}</span><span>${isaret}${s}${tur === 'inci' ? ' İnci' : ' Altın'}</span></span>`;
};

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
  _kupMat = new THREE.MeshLambertMaterial({ map: tex });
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
#ticaret-arka{position:fixed;inset:0;z-index:96;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,10,15,.76)}
#ticaret-arka.acik{display:flex}
.tc-pencere{position:relative;width:min(1260px,96vw);max-height:min(780px,92vh);display:grid;grid-template-columns:236px minmax(0,1fr);border-radius:11px;overflow:hidden;
  background:var(--v2-panel,linear-gradient(155deg,#0b1c26 0%,#07131a 56%,#050d13 100%));
  border:1px solid var(--v2-brass-mid,rgba(212,174,104,.64));box-shadow:var(--v2-shadow-modal,0 28px 78px rgba(0,0,0,.86));
  color:var(--v2-ink,#ece3d2);font:500 13.5px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
@media (max-width:1020px){.tc-pencere{grid-template-columns:1fr}.tc-npc-sol{display:none}}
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
.tc-itibar-ust-kutu{display:flex;align-items:center;gap:12px;padding:6px 12px;border-radius:7px;background:rgba(5,13,19,.9);
  border:1px solid var(--v2-brass,rgba(212,174,104,.48))}
.tc-itibar-sol{display:flex;flex-direction:column;gap:3px;min-width:136px}
.tc-itibar-sat{display:flex;align-items:center;justify-content:space-between;gap:8px}
.tc-itibar-sat span{font:700 10px/1 sans-serif;color:var(--v2-gold-dim,#b89a64);text-transform:uppercase;letter-spacing:.55px}
.tc-itibar-sat b{font:700 11.5px/1 sans-serif;color:#fff3d2}
.tc-itibar-bonus{padding:4px 8px;border-radius:5px;background:rgba(114,219,168,.14);border:1px solid rgba(114,219,168,.42);
  font:700 12px/1 sans-serif;color:#72dba8;white-space:nowrap}
.tc-kapat{cursor:pointer;width:32px;height:32px;border-radius:6px;border:1px solid var(--v2-brass,rgba(212,174,104,.46));
  background:rgba(8,21,29,.92);color:var(--v2-gold,#f5db98);font:700 14px/1 sans-serif}
.tc-kapat:hover{border-color:#ffe4a0;color:#fff}
.tc-govde{flex:1;min-height:0;overflow-y:auto;padding:15px 18px;display:flex;flex-direction:column;gap:12px}
.tc-grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(370px,0.96fr);gap:16px;align-items:start}
@media (max-width:860px){.tc-grid{grid-template-columns:1fr}}
.tc-sol,.tc-sag-sut{display:flex;flex-direction:column;gap:10px;min-width:0}
.tc-bas{display:flex;align-items:center;justify-content:space-between;gap:10px}
.tc-bas span{font:700 11px/1 sans-serif;color:var(--v2-gold-dim,#b89a64);text-transform:uppercase;letter-spacing:.9px}
.tc-yenile{cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:5px;
  border:1px solid var(--v2-brass,rgba(212,174,104,.42));background:rgba(12,28,38,.9);color:var(--v2-gold,#f5db98);font:700 11px/1 sans-serif}
.tc-yenile:hover{border-color:#ffe4a0;background:#163345}
.tc-yenile svg{width:13px;height:13px}
.tc-liste{display:flex;flex-direction:column;gap:8px}
.tc-kart{cursor:pointer;position:relative;display:grid;grid-template-columns:60px minmax(0,1fr) auto;gap:12px;align-items:center;
  padding:9px 13px;border-radius:8px;background:var(--v2-card,linear-gradient(180deg,#0d1f2a,#071219));
  border:1px solid var(--v2-brass-dim,rgba(212,174,104,.22));transition:border-color .14s,background .14s}
.tc-kart::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3.5px;border-radius:0 3px 3px 0}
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
.tc-itb{font:700 11px/1 sans-serif;color:var(--v2-gold-dim,#b89a64)}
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
.tc-kgorsel{width:100%;height:66px;display:flex;align-items:center;justify-content:center;border-radius:6px;background:radial-gradient(circle,rgba(212,174,104,.16),rgba(5,13,19,.6) 76%);border:1px solid rgba(212,174,104,.2);overflow:hidden}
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
  display:flex;align-items:center;justify-content:space-between;gap:14px}
.tc-alt-ozet{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.tc-alt-blok{padding:7px 12px;border-radius:7px;background:rgba(5,13,19,.86);border:1px solid rgba(212,174,104,.28)}
.tc-alt-blok.gider{border-color:rgba(242,184,92,.45);background:linear-gradient(180deg,rgba(242,184,92,.09),rgba(5,13,19,.9))}
.tc-alt-blok.kazanc{border-color:rgba(114,219,168,.48);background:linear-gradient(180deg,rgba(114,219,168,.11),rgba(5,13,19,.9))}
.tc-alt-blok > span{display:block;font:600 10.5px/1.1 sans-serif;color:#9ab0ba;margin-bottom:4px}
.tc-alt-blok.gider > span{color:#f2c97d}
.tc-alt-blok.kazanc > span{color:#8ce8bc}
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
.tc-kup-et{position:absolute;left:0;top:0;transform:translate3d(-9999px,-9999px,0);pointer-events:none;z-index:2}
.tc-kup-et span{display:inline-block;transform:translate(-50%,-100%);padding:3px 7px;border-radius:4px;background:rgba(14,11,6,.9);
  border:1px solid #e8c67c;color:#ffe8a3;font:700 10.5px/1 sans-serif;white-space:nowrap}
body.panel-acik #ticaret-hud,body.panel-acik .tc-iskele-is,body.panel-acik .tc-kup-et{display:none!important}
`;
  document.head.appendChild(s);
}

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
  kanunsuzYap,
  hedefAyarla,
  ekonomiGuncelle,
  durumYolla,
  bildir,
  ses,
  denizeCik,
  gemiPortreleri = {}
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

  function hizVeGemiSenkronla() {
    const oy = oyuncuAl?.();
    const sefer = veriAl().aktifSefer;
    const maxS = maxSlotAl();
    const dolu = sefer ? Math.min(maxS, sefer.dolu) : 0;
    const hb = kargoHizBilgi(dolu, maxS);
    if (oy) {
      oy.kargoHizC = hb.hizCarpan;
      oy.kargoDolu = dolu;
      oy.kargoMax = maxS;
    }
    oyuncuCanAl?.()?.kargoAyarla?.(dolu > 0);
    guverteKupuGuncelle(dolu, maxS);
    hudCiz(true);
    dunyaMotor?.senkronla?.();
  }

  function guverteKupuGuncelle(dolu, maxS) {
    const gemi = oyuncuGemiAl?.();
    if (!gemi) return;
    // Güvertede MAKS 3 küp (tek mesh 12 üçgen, gölgesiz)
    const kupAdet = Math.min(3, dolu <= 0 ? 0 : (dolu / maxS > 0.66 ? 3 : dolu / maxS > 0.30 ? 2 : 1));
    if (gemi === sonGemiRef && kupAdet === sonGuverteKupAdet && (kupAdet === 0 || guverteKargoGrup?.parent === gemi)) return;
    if (guverteKargoGrup && guverteKargoGrup.parent) guverteKargoGrup.parent.remove(guverteKargoGrup);
    guverteKargoGrup = null;
    sonGemiRef = gemi;
    sonGuverteKupAdet = kupAdet;
    if (kupAdet <= 0) return;

    const { geo, mat } = kupKaynaklariAl();
    const g = new THREE.Group();
    g.name = 'ticaret_guverte_kup';
    const noktalar = maxS <= 4 ? [[-1.0, 2.2, 0], [2.4, 2.2, 0], [0.7, 2.2, 1.15]]
      : maxS <= 7 ? [[0.8, 2.7, 0], [-3.8, 2.7, 0], [2.8, 2.7, 0]]
      : [[2.4, 3.0, 0], [-4.2, 3.0, 0], [0.7, 3.0, 1.25]];
    const sc = maxS <= 4 ? 0.76 : 0.92;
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
    if (sefer.hedefHarita !== hid) {
      const bg = HARITALAR[hid]?.buzGecidi;
      return bg ? { x: bg.x, z: bg.z, r: bg.r || 42, ad: bg.ad || 'Harita Geçidi', gecitMi: true } : null;
    }
    if (sefer.hedefTur === 'liman') {
      const lim = HARITALAR[hid]?.liman?.guvenli;
      return lim ? { x: lim.x, z: lim.z, r: (lim.r || 74) + 18, ad: HARITALAR[hid].limanAd, gecitMi: false } : null;
    }
    const isk = (TICARET_ISKELELERI[hid] || []).find(x => x.id === sefer.hedefId);
    return isk ? { x: isk.x, z: isk.z, r: isk.r, ad: isk.ad, gecitMi: false } : null;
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
        : `Teslimat Tamamlandı: +${netKar.toLocaleString('tr-TR')} Kâr · ${teminatIade.toLocaleString('tr-TR')} Teminat İadesi · +${itibarKazanc} İtibar!`,
      '#72dba8'
    );
    if (acik) ciz();
  }

  function seferBaslat(teklif) {
    const v = veriAl();
    if (v.aktifSefer) {
      bildir?.('Zaten aktif bir ticaret seferin var!', '#e8b85c');
      return;
    }
    const hid = aktifHaritaAl();
    const maxS = maxSlotAl();
    const dolu = Math.max(1, Math.min(maxS, seciliYuk));
    const malDegeri = dolu * slotSermaye(hid);
    const tem = teminatHesapla(malDegeri, teklif.risk);
    const kor = korumaFiyatHesapla(malDegeri, dolu, teklif.risk);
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
    const itbHesap = korumaItibarHesapla(teklif.itibar, seciliKoruma, dolu, maxS);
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
      maxSlot: maxS,
      sermaye: malDegeri,
      teminat: tem.tutar,
      bazKar: teklif.bazKar,
      atc: at.carpan,
      itibarOdul: itbHesap.itibar,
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
    bildir?.(`Sefer Başladı: ${dolu} Sandık ${teklif.mal} (Teminat ${tem.tutar.toLocaleString('tr-TR')} Altın)`, '#f5db98');
  }

  // Acil kaçış: gemideki tüm malları denize at → anında tam hıza dön (teminat yanar, maks 3 büyük kutu denize düşer)
  function mallariDenizeAt() {
    const v = veriAl();
    const sf = v.aktifSefer;
    if (!sf || sf.dolu <= 0) return;
    const oy = oyuncuAl?.();
    const hid = aktifHaritaAl();
    const bt = batisPaketleriHesapla(sf.dolu);
    const yananTeminat = sf.teminat ?? teminatHesapla(sf.sermaye || 0, sf.risk).tutar;
    const toplamSlot = sf.dolu;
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
    const imza = `${sf.id}|${sf.dolu}|${maxS}|${sf.koruma}|${sf.korumaAdet}|${sf.hedefHarita}|${teslimHazir ? 1 : 0}`;
    if (!zorla && imza === hudImza) {
      if (hudMesafeEl && dist !== sonHudDist) {
        sonHudDist = dist;
        hudMesafeEl.textContent = hk ? `${dist} m` : '';
      }
      return;
    }
    hudImza = imza;
    sonHudDist = dist;
    const hb = kargoHizBilgi(sf.dolu, maxS);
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
        <span id="tch-dist">${hk ? `${dist} m` : ''}</span>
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
    const kor = korumaFiyatHesapla(malDegeri, seciliYuk, teklif.risk);
    const korAltin = seciliKoruma === 'altin' ? kor.altin : 0;
    const korInci = seciliKoruma === 'inci' ? kor.inci : 0;
    const netKar = brutKar - korAltin;
    const cikisAltin = tem.tutar + korAltin;
    const itbTam = korumaItibarHesapla(teklif.itibar, 'yok', seciliYuk, maxS);
    const itbSecili = korumaItibarHesapla(teklif.itibar, seciliKoruma, seciliYuk, maxS);
    const itbAltin = korumaItibarHesapla(teklif.itibar, 'altin', seciliYuk, maxS);
    const itbInci = korumaItibarHesapla(teklif.itibar, 'inci', seciliYuk, maxS);
    const yenileKalanSn = Math.max(0, Math.ceil((sonManuelYenileMs + 45000 - Date.now()) / 1000));
    const kaynakAd = bolge.kaynakAd || HARITALAR[hid]?.limanAd || 'Liman';
    const hb = kargoHizBilgi(seciliYuk, maxS);
    const bt = batisPaketleriHesapla(seciliYuk);
    const netYuzde = malDegeri > 0 ? Math.round((netKar / malDegeri) * 100) : 0;
    const itbDoluluk = itb.sonraki
      ? Math.min(100, Math.round(((itb.puan - itb.min) / Math.max(1, itb.sonraki.min - itb.min)) * 100))
      : 100;
    const ctaMetin = korInci > 0
      ? `${cikisAltin.toLocaleString('tr-TR')} Altın + ${korInci} İnci · Sefere Çık`
      : korAltin > 0
        ? `${cikisAltin.toLocaleString('tr-TR')} Altın Öde · Sefere Çık`
        : `${cikisAltin.toLocaleString('tr-TR')} Altın Teminat Yatır · Sefere Çık`;

    const sf = v.aktifSefer;
    const teslimHazir = sf ? teslimYakinMi(sf) : false;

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
            <div class="tc-itibar-ust-kutu">
              <div class="tc-itibar-sol">
                <div class="tc-itibar-sat"><span>Ticaret İtibarı · ${itb.sv}/5</span><b>${itb.ad}</b></div>
                <div class="tc-itibar-bar"><i style="width:${itbDoluluk}%"></i></div>
                <div class="tc-itibar-alt"><span>${itb.puan} Puan</span><span>${itb.sonraki ? `Hedef: ${itb.sonraki.min}` : 'Zirve'}</span></div>
              </div>
              <span class="tc-itibar-bonus">+%${itb.bonus} Kâr</span>
            </div>
            <button type="button" class="tc-kapat" id="tc-kapat" aria-label="Kapat">✕</button>
          </div>
        </div>

        <div class="tc-govde">
          ${sf ? `
            <div class="tc-aktif-kutu">
              <div>
                <h3>Aktif Sefer: ${sf.dolu} Sandık ${sf.mal}</h3>
                <p>Hedef: <b>${sf.hedefAd}</b> · Teminat: ${(sf.teminat || 0).toLocaleString('tr-TR')} Altın · Hız -%${kargoHizBilgi(sf.dolu, maxS).yavaslamaYuzde}</p>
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
              <div class="tc-bas">
                <span>Teklifler (${teklifler.length})</span>
                <button type="button" class="tc-yenile" id="tc-yenile" ${yenileKalanSn > 0 ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}>${YENILE_SVG}<span>${yenileKalanSn > 0 ? `Yenile (${yenileKalanSn}s)` : 'Teklifleri Yenile'}</span></button>
              </div>

              <div class="tc-liste">
                ${teklifler.map((t, i) => {
                  const tat = arzTalepDurum(stokAl(t.id));
                  const kKar = Math.round(malDegeri * t.bazKar * tat.carpan * (1 + itb.bonus / 100));
                  const kYuz = Math.round(t.bazKar * tat.carpan * (1 + itb.bonus / 100) * 100);
                  return `
                    <div class="tc-kart ${i === seciliTeklifIdx ? 'secili' : ''}" data-risk="${t.risk}" data-ti="${i}">
                      <div class="tc-ik"><img src="/ticaret-ikon/${t.ikon}.webp" alt="${t.mal}" draggable="false"></div>
                      <div class="tc-orta">
                        <div class="tc-ad-sat"><b>${t.mal}</b><span class="tc-risk ${t.risk}">${t.riskAd}</span></div>
                        <div class="tc-rota"><span class="tc-kaynak">${kaynakAd}</span><span class="tc-ok">→</span><span class="tc-hedef-ad">${t.hedefAd}</span></div>
                        ${tat.sinif ? `<div class="tc-pazar"><span class="tc-talep ${tat.sinif}">${tat.ad}</span></div>` : ''}
                      </div>
                      <div class="tc-sag">
                        <span class="tc-yuzde">+%${kYuz}</span>
                        ${paraHTML(kKar, 'altin', '+', 'kar-yesil')}
                        <span class="tc-itb">+${t.itibar} İtibar</span>
                      </div>
                    </div>`;
                }).join('')}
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
                    <span>Ambar Yükü</span>
                    <b>${seciliYuk} / ${maxS} Slot (%${Math.round(seciliYuk / maxS * 100)})</b>
                  </div>
                  <input type="range" class="tc-surgu" id="tc-yuk-surgu" min="1" max="${maxS}" value="${seciliYuk}" style="margin-top:7px">
                </div>

                <div class="tc-terazi">
                  <div class="tc-tk"><span>Seyir Hızı</span><b class="${hb.yavaslamaYuzde >= 35 ? 'danger' : hb.yavaslamaYuzde >= 18 ? 'warn' : 'ok'}">-%${hb.yavaslamaYuzde}</b></div>
                  <div class="tc-tk"><span>Yük Değeri</span><b>${malDegeri.toLocaleString('tr-TR')} Altın</b></div>
                  <div class="tc-tk"><span>Batışta (Maks 3)</span><b class="warn">${bt.kutuSayi} Kutu · ${bt.ziyan} Ziyan</b></div>
                </div>

                <div class="tc-teminat-kutu">
                  <div class="tc-teminat-ust">
                    <div><strong>Teminat Yatırma</strong><span class="tc-teminat-oran">Yükün %${tem.oranYuzde}'i</span></div>
                    ${paraHTML(tem.tutar, 'altin', '', 'gider-kehribar')}
                  </div>
                  <div class="tc-teminat-not">
                    Hedefe ulaşırsan teminatın <span style="color:#72dba8;font-weight:600">eksiksiz iade edilir</span>; batarsan <b>bu teminat loncaya kalır</b>.
                  </div>
                </div>

                <div>
                  <div class="tc-bas" style="margin-bottom:7px"><span>Refakatçi Muhafızlar</span></div>
                  <div class="tc-kgrid">
                    <button type="button" class="tc-kbtn ${seciliKoruma === 'yok' ? 'aktif' : ''}" data-kor="yok">
                      <div class="tc-kgorsel"><img src="/yemin-ikon/deniz_kurdu.webp" alt="Tek Başına" draggable="false"></div>
                      <b>Tek Başına</b>
                      <span class="tc-ksev">Koruma Yok</span>
                      <span style="font-size:11.5px;color:#9ab0ba;font-weight:700">Ücretsiz</span>
                      <span class="tc-kitb">Tam İtibar (+${itbTam.itibar})</span>
                    </button>
                    <button type="button" class="tc-kbtn ${seciliKoruma === 'altin' ? 'aktif' : ''}" data-kor="altin">
                      <div class="tc-kgorsel"><img data-portre="kalyon" src="${muhafizResmi('kalyon')}" alt="Altın Muhafızı" draggable="false"></div>
                      <b>${kor.gemiAdet}× Kalyon</b>
                      <span class="tc-ksev">Orta Koruma</span>
                      ${paraHTML(kor.altin, 'altin')}
                      <span class="tc-kitb dusuk">-%25 İtibar (+${itbAltin.itibar})</span>
                    </button>
                    <button type="button" class="tc-kbtn inci-k ${seciliKoruma === 'inci' ? 'aktif' : ''}" data-kor="inci">
                      <div class="tc-kgorsel"><img data-portre="elit_gemi" src="${muhafizResmi('elit_gemi')}" alt="İnci Muhafızı" draggable="false"></div>
                      <b>${kor.gemiAdet}× Fırkateyn</b>
                      <span class="tc-ksev">Ağır Koruma</span>
                      ${paraHTML(kor.inci, 'inci')}
                      <span class="tc-kitb orta-dusuk">-%45 İtibar (+${itbInci.itibar})</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="tc-alt">
          <div class="tc-alt-ozet">
            <div class="tc-alt-blok gider">
              <span>Şimdi Yatırılacak (Teminat${korAltin || korInci ? ' + Muhafız' : ''})</span>
              <div style="display:flex;align-items:center;gap:10px">
                ${paraHTML(cikisAltin, 'altin', '', 'gider-kehribar')}
                ${korInci > 0 ? paraHTML(korInci, 'inci') : ''}
              </div>
            </div>
            <div class="tc-alt-blok kazanc">
              <span>Teslimde Net Kâr (+ Teminat İadesi)</span>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="tc-kar-rozet">${netYuzde >= 0 ? '+' : ''}%${netYuzde}</span>
                ${paraHTML(netKar, 'altin', netKar >= 0 ? '+' : '', 'kar-yesil')}
                <span style="font:700 12px/1 sans-serif;color:#72dba8">+${itbSecili.itibar} İtibar</span>
              </div>
            </div>
          </div>
          <button type="button" class="tc-cta" id="tc-baslat" ${sf ? 'disabled' : ''}>${ctaMetin}</button>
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
    pencere.querySelector('#tc-yuk-surgu')?.addEventListener('input', e => {
      seciliYuk = Number(e.target.value);
      ciz();
    });
    pencere.querySelectorAll('[data-kor]').forEach(b => b.addEventListener('click', () => {
      seciliKoruma = b.dataset.kor;
      ses?.esyaSec?.('puk');
      ciz();
    }));
    pencere.querySelector('#tc-baslat')?.addEventListener('click', () => seferBaslat(teklif));
    pencere.querySelector('#tc-modal-teslim')?.addEventListener('click', seferiTeslimEt);
    pencere.querySelector('#tc-modal-rota')?.addEventListener('click', () => {
      const k = hedefKoordinatBul(sf);
      if (k && hedefAyarla) { denizeCik?.(); acKapa(false); hedefAyarla(k.x, k.z); bildir?.(`Rota çizildi → ${k.ad}`, '#f5db98'); }
    });
    pencere.querySelector('#tc-modal-iptal')?.addEventListener('click', () => {
      const iade = Math.round((sf.teminat ?? teminatHesapla(sf.sermaye || 0, sf.risk).tutar) * 0.5);
      profil.veri.altin = Math.round((profil.veri.altin || 0) + iade);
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
      const etEl = document.createElement('div');
      etEl.className = 'tc-kup-et';
      etEl.innerHTML = `<span>${slotMiktar} Sandık ${mal}</span>`;
      katman.appendChild(etEl);
      yuzenKutular.push({
        mesh: sar, etEl, x, z, paketSlot: slotMiktar, haritaId,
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
      yuzenKutular[i].etEl.remove();
      yuzenKutular.splice(i, 1);
    }
    dunyaMotor?.haritaDegisti?.(yeniHaritaId);
    hizVeGemiSenkronla();
  }

  const _v3 = new THREE.Vector3();
  function proj(item, wx, wy, wz, gor) {
    const domEl = item.el || item.etEl;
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
        S.remove(k.mesh); k.etEl.remove(); yuzenKutular.splice(i, 1);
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
            v.aktifSefer.dolu += alinan;
            v.aktifSefer.sermaye += alinan * k.birimSermaye;
          }
          profil.kaydet();
          hizVeGemiSenkronla();
          durumYolla?.();
          ses?.satinAl?.();
          bildir?.(`+${alinan} Sandık ${k.mal} ambara alındı!`, '#f5db98');
          S.remove(k.mesh); k.etEl.remove(); yuzenKutular.splice(i, 1);
          continue;
        }
      }
      if ((kareSay & 1) === 0 && !acik) proj(k, k.x, k.mesh.position.y + 5.2, k.z, true);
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
    dusmanlarAl, agBagliMi, canCubugu, canBariOturt, gulleEkle, halkaYap, halkaSil, kalkanYap, fx, hasarEkrana, ses, bildir, kanunsuzYap,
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
      return { dolu, maxSlot: maxS, hizCarpan: kargoHizBilgi(dolu, maxS).hizCarpan };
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
