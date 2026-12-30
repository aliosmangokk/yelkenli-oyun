// Görev Verici (Santorini · Aurelia Marina, Kuzey · Magnus Eisenbart, Unutulmuşlar · Amiral Rodrigo de Solis):
// İskelede altın "!" / "?" işareti + mühürlü emir penceresi + #sol-panel görev takip kartı.
// İşaret, zaten var olan #isim-katman DOM katmanında 2 karede bir ekrana yansıtılır (0 ağ paketi, kare başına 0 nesne).
import { yelkenKaresi } from './sevronOk.js';
import * as THREE from 'three';
import { KUZEY_GOREV_VERICI } from '../../shared/kuzeyIcerik.js';
import { MAP1_GOREV_VERICI } from '../../shared/map1Gorevler.js';
import { SANTORINI_GOREV_VERICI } from '../../shared/ruhVeSantoriniGorevler.js';
import { HARITA_GOREVLERI, seriTaze } from '../../shared/haritaGorevleri.js';
import { ALTIN_SVG, INCI_SVG, paraMetinHTML } from './paraIkon.js';
import { yaziSiste } from './gorus.js';

export const VERICI_BY_HARITA = {
  map1: MAP1_GOREV_VERICI,
  map3: SANTORINI_GOREV_VERICI,
  map2: {
    simge: '❄',
    bolgeAd: 'KUZEY GÖREVLERİ',
    limanAd: 'Buzul Tersanesi',
    unvanTamam: '♛ KUZEYİN DOSTU',
    tema: 'map2',
    ...KUZEY_GOREV_VERICI
  }
};

// Her iki harita görev vericisinin portre sembolleri (#gvpPortre = Magnus, #gvpPortreM1 = Amiral Rodrigo)
const PORTRE_SVG = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="gvpArka" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#1f3d52"/><stop offset=".6" stop-color="#0d1c28"/><stop offset="1" stop-color="#060c12"/></radialGradient>
<linearGradient id="gvpAur1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4fffc0" stop-opacity="0"/><stop offset=".45" stop-color="#4fffc0" stop-opacity=".7"/><stop offset="1" stop-color="#3cc8ff" stop-opacity="0"/></linearGradient>
<linearGradient id="gvpAur2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a6cff" stop-opacity="0"/><stop offset=".55" stop-color="#3cc8ff" stop-opacity=".55"/><stop offset="1" stop-color="#4fffc0" stop-opacity="0"/></linearGradient>
<filter id="gvpBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="gvpBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="gvpDoku"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<linearGradient id="gvpPalto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2f29"/><stop offset="1" stop-color="#120d0b"/></linearGradient>
<linearGradient id="gvpKurk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b3a28c"/><stop offset=".55" stop-color="#7d6b58"/><stop offset="1" stop-color="#4a3c30"/></linearGradient>
<radialGradient id="gvpTen" cx="60%" cy="40%" r="70%"><stop offset="0" stop-color="#f0c4a2"/><stop offset=".6" stop-color="#cf9a78"/><stop offset="1" stop-color="#8f5d43"/></radialGradient>
<linearGradient id="gvpSakal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f4ef"/><stop offset=".6" stop-color="#d4d9de"/><stop offset="1" stop-color="#9aa5b0"/></linearGradient>
<radialGradient id="gvpFener" cx="100%" cy="55%" r="65%"><stop offset="0" stop-color="#ffb35c" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
<radialGradient id="gvpKor" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".4" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ff5a10" stop-opacity="0"/></radialGradient>
<radialGradient id="gvpVin" cx="50%" cy="45%" r="70%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>

<radialGradient id="gvpM1Arka" cx="52%" cy="32%" r="78%"><stop offset="0" stop-color="#1d5144"/><stop offset=".55" stop-color="#0e2a25"/><stop offset="1" stop-color="#061210"/></radialGradient>
<linearGradient id="gvpM1Sis" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4c76b" stop-opacity="0"/><stop offset=".5" stop-color="#f4c76b" stop-opacity=".42"/><stop offset="1" stop-color="#52e5a8" stop-opacity="0"/></linearGradient>
<linearGradient id="gvpM1Ceket" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#193b34"/><stop offset="1" stop-color="#0a1917"/></linearGradient>
<radialGradient id="gvpM1Ten" cx="58%" cy="38%" r="70%"><stop offset="0" stop-color="#e3ad84"/><stop offset=".62" stop-color="#bc7f56"/><stop offset="1" stop-color="#7a492c"/></radialGradient>
<linearGradient id="gvpM1Sakal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c281c"/><stop offset=".65" stop-color="#24160e"/><stop offset="1" stop-color="#150c07"/></linearGradient>
<linearGradient id="gvpM1Sapka" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a221c"/><stop offset="1" stop-color="#100c09"/></linearGradient>

<symbol id="gvpArkaS" viewBox="0 0 240 300">
<rect width="240" height="300" fill="url(#gvpArka)"/>
<path d="M-20 70 C 50 20, 120 90, 260 40 L 260 75 C 130 120, 60 50, -20 105Z" fill="url(#gvpAur1)" filter="url(#gvpBlur)"/>
<path d="M-20 30 C 70 70, 150 0, 260 20 L 260 45 C 150 30, 80 95, -20 55Z" fill="url(#gvpAur2)" filter="url(#gvpBlur)"/>
<g fill="#fff" opacity=".8"><circle cx="22" cy="60" r="1.6"/><circle cx="40" cy="140" r="1.2"/><circle cx="208" cy="90" r="1.8"/><circle cx="222" cy="170" r="1.3"/><circle cx="190" cy="30" r="1.1"/><circle cx="15" cy="210" r="1.5"/><circle cx="60" cy="25" r="1"/></g>
</symbol>
<symbol id="gvpKisiS" viewBox="0 0 240 300">
<path d="M8 300 C 14 250, 40 226, 92 212 L 148 212 C 200 226, 226 250, 232 300Z" fill="url(#gvpPalto)"/>
<path d="M120 222 L 120 300" stroke="#0b0807" stroke-width="3"/>
<g fill="#c9a55a"><circle cx="128" cy="250" r="3.2"/><circle cx="128" cy="274" r="3.2"/><circle cx="128" cy="296" r="3.2"/></g>
<path d="M34 246 C 50 232, 70 226, 84 226 L 82 238 C 66 240, 52 246, 40 256Z" fill="#8a6c3c" stroke="#e8c87a" stroke-width="1"/>
<path d="M206 246 C 190 232, 170 226, 156 226 L 158 238 C 174 240, 188 246, 200 256Z" fill="#8a6c3c" stroke="#e8c87a" stroke-width="1"/>
<path d="M60 228 C 64 206, 82 196, 98 198 C 110 214, 130 214, 142 198 C 158 196, 176 206, 180 228 C 170 240, 150 236, 140 246 C 128 238, 112 238, 100 246 C 90 236, 70 240, 60 228Z" fill="url(#gvpKurk)"/>
<g stroke="#d6c8b4" stroke-width="1.4" fill="none" opacity=".55"><path d="M70 222 q4 -8 10 -10"/><path d="M84 230 q3 -9 9 -11"/><path d="M152 230 q-3 -9 -9 -11"/><path d="M166 222 q-4 -8 -10 -10"/><path d="M76 236 q2 -6 8 -8"/><path d="M162 236 q-2 -6 -8 -8"/></g>
<path d="M100 186 L 140 186 L 142 206 L 98 206Z" fill="#8f5d43"/>
<ellipse cx="120" cy="140" rx="40" ry="49" fill="url(#gvpTen)"/>
<path d="M84 150 C 88 176, 100 192, 120 194 C 108 186, 96 170, 92 146Z" fill="#7a4a34" opacity=".35"/>
<ellipse cx="97" cy="152" rx="10" ry="6" fill="#d9705a" opacity=".35"/><ellipse cx="143" cy="152" rx="10" ry="6" fill="#d9705a" opacity=".35"/>
<path d="M90 128 L 104 158" stroke="#9b5a45" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
<path d="M92 134 l5 -2 M95 142 l5 -2 M98 150 l5 -2" stroke="#9b5a45" stroke-width="1.2" opacity=".7"/>
<path d="M97 133 C 102 128, 110 128, 113 133 C 108 136, 101 136, 97 133Z" fill="#f2e6da"/>
<path d="M127 133 C 130 128, 138 128, 143 133 C 139 136, 132 136, 127 133Z" fill="#f2e6da"/>
<circle cx="106" cy="132.6" r="3.2" fill="#3e6f8a"/><circle cx="135" cy="132.6" r="3.2" fill="#3e6f8a"/>
<circle cx="106" cy="132.6" r="1.5" fill="#0b0f12"/><circle cx="135" cy="132.6" r="1.5" fill="#0b0f12"/>
<circle cx="107" cy="131.6" r=".8" fill="#fff"/><circle cx="136" cy="131.6" r=".8" fill="#fff"/>
<path d="M95 136 q-4 2 -6 6 M145 136 q4 2 6 6" stroke="#8f5d43" stroke-width="1.1" fill="none"/>
<path d="M96 128 q8 -4 17 0 M127 128 q9 -4 17 0" stroke="#8f5d43" stroke-width="1" fill="none" opacity=".7"/>
<path d="M90 124 C 98 114, 110 116, 116 122 C 108 120, 98 121, 92 127Z" fill="#eef0f2"/>
<path d="M150 124 C 142 114, 130 116, 124 122 C 132 120, 142 121, 148 127Z" fill="#eef0f2"/>
<path d="M120 134 C 117 146, 113 156, 113 161 C 116 165, 124 165, 128 161 C 127 154, 123 146, 120 134Z" fill="#c88466"/>
<ellipse cx="121" cy="160" rx="7" ry="4.5" fill="#d07a62" opacity=".7"/>
<path d="M82 150 C 80 178, 92 214, 108 238 C 114 250, 126 250, 132 238 C 148 214, 160 178, 158 150 C 150 168, 140 176, 120 176 C 100 176, 90 168, 82 150Z" fill="url(#gvpSakal)"/>
<g stroke="#a7b1bb" stroke-width="1" fill="none" opacity=".7"><path d="M96 180 q4 24 14 44"/><path d="M108 182 q2 26 8 50"/><path d="M122 182 q0 26 -2 52"/><path d="M134 180 q-2 24 -8 46"/><path d="M146 174 q-4 20 -12 38"/><path d="M90 170 q4 16 10 28"/></g>
<path d="M98 172 C 104 160, 116 162, 120 167 C 124 162, 136 160, 142 172 C 146 180, 152 182, 156 180 C 148 188, 136 180, 120 174 C 104 180, 92 188, 84 180 C 88 182, 94 180, 98 172Z" fill="#f4f3ef"/>
<path d="M134 176 C 146 182, 156 190, 164 196" stroke="#3b2516" stroke-width="4.5" stroke-linecap="round" fill="none"/>
<path d="M158 190 L 176 190 L 174 210 C 172 214, 162 214, 160 210Z" fill="#4a2e1a" stroke="#1d120a" stroke-width="1.2"/>
<ellipse cx="167" cy="190" rx="9" ry="3" fill="url(#gvpKor)"/>
<path d="M167 186 C 160 174, 176 166, 168 154 C 162 146, 174 138, 170 128" stroke="#c9d6df" stroke-width="3" fill="none" opacity=".35" filter="url(#gvpBlur2)"/>
<path d="M74 132 C 70 92, 92 70, 120 70 C 148 70, 170 92, 166 132 C 158 118, 146 110, 120 110 C 94 110, 82 118, 74 132Z" fill="url(#gvpKurk)"/>
<path d="M74 124 C 68 140, 68 166, 74 182 C 80 186, 86 182, 86 176 C 82 160, 82 140, 86 126Z" fill="#6e5d4b"/>
<path d="M166 124 C 172 140, 172 166, 166 182 C 160 186, 154 182, 154 176 C 158 160, 158 140, 154 126Z" fill="#6e5d4b"/>
<path d="M76 120 C 90 104, 150 104, 164 120 C 162 126, 158 128, 150 124 C 136 116, 104 116, 90 124 C 82 128, 78 126, 76 120Z" fill="#9c8a74"/>
<path d="M88 76 C 100 66, 140 66, 152 76 C 140 74, 100 74, 88 76Z" fill="#f4f8fb" opacity=".9"/>
<path d="M80 114 C 96 102, 144 102, 160 114 C 150 108, 92 108, 80 114Z" fill="#eaf4fb"/>
<g transform="translate(120 96)" stroke="#9fe6ff" stroke-width="1.6" stroke-linecap="round"><path d="M0 -8 V8 M-7 -4 L7 4 M-7 4 L7 -4"/><circle r="2" fill="#e8c87a" stroke="none"/></g>
<g stroke="#d6c8b4" stroke-width="1.2" fill="none" opacity=".4"><path d="M92 90 q6 -8 12 -8"/><path d="M134 84 q8 0 12 8"/><path d="M100 80 q6 -4 12 -4"/></g>
<g fill="#f4f9fc" opacity=".9"><circle cx="48" cy="244" r="2"/><circle cx="58" cy="238" r="1.6"/><circle cx="190" cy="240" r="2.2"/><circle cx="178" cy="234" r="1.4"/><circle cx="86" cy="206" r="1.6"/><circle cx="156" cy="204" r="1.8"/></g>
</symbol>
<symbol id="gvpPortre" viewBox="0 0 240 300">
<use href="#gvpArkaS"/><use href="#gvpKisiS"/>
<rect width="240" height="300" fill="url(#gvpFener)" style="mix-blend-mode:screen"/>
<rect width="240" height="300" filter="url(#gvpDoku)" opacity=".5"/>
<rect width="240" height="300" fill="url(#gvpVin)"/>
</symbol>

<symbol id="gvpPortreM1" viewBox="0 0 240 300">
<rect width="240" height="300" fill="url(#gvpM1Arka)"/>
<path d="M-20 82 C 50 38, 128 104, 260 54 L 260 92 C 134 134, 62 72, -20 116Z" fill="url(#gvpM1Sis)" filter="url(#gvpBlur)"/>
<g stroke="#52e5a8" stroke-width="1.2" opacity=".25"><line x1="28" y1="18" x2="18" y2="62"/><line x1="56" y1="8" x2="46" y2="52"/><line x1="196" y1="22" x2="186" y2="68"/><line x1="218" y1="48" x2="208" y2="96"/></g>
<path d="M10 300 C 16 248, 44 224, 94 210 L 146 210 C 196 224, 224 248, 230 300Z" fill="url(#gvpM1Ceket)"/>
<path d="M98 212 L 120 260 L 142 212Z" fill="#e9dfc4"/>
<path d="M92 212 L 116 266 L 106 276 L 82 222Z" fill="#25544a" stroke="#e4bc68" stroke-width="1.4"/>
<path d="M148 212 L 124 266 L 134 276 L 158 222Z" fill="#25544a" stroke="#e4bc68" stroke-width="1.4"/>
<path d="M28 242 C 44 226, 68 220, 86 220 L 82 236 C 64 238, 46 244, 34 256Z" fill="#b48536" stroke="#f8db8c" stroke-width="1.4"/>
<path d="M212 242 C 196 226, 172 220, 154 220 L 158 236 C 176 238, 194 244, 206 256Z" fill="#b48536" stroke="#f8db8c" stroke-width="1.4"/>
<g fill="#f5d484"><circle cx="120" cy="272" r="3.4"/><circle cx="120" cy="292" r="3.4"/></g>
<path d="M102 186 L 138 186 L 140 212 L 100 212Z" fill="#8b5536"/>
<ellipse cx="120" cy="142" rx="38" ry="47" fill="url(#gvpM1Ten)"/>
<path d="M98 134 C 103 129, 110 129, 114 134 C 109 137, 102 137, 98 134Z" fill="#f3e9dc"/>
<path d="M126 134 C 130 129, 137 129, 142 134 C 138 137, 131 137, 126 134Z" fill="#f3e9dc"/>
<circle cx="106" cy="133.5" r="3.1" fill="#3a2819"/><circle cx="134" cy="133.5" r="3.1" fill="#3a2819"/>
<circle cx="106" cy="133.5" r="1.4" fill="#0b0806"/><circle cx="134" cy="133.5" r="1.4" fill="#0b0806"/>
<circle cx="107" cy="132.5" r=".8" fill="#fff"/><circle cx="135" cy="132.5" r=".8" fill="#fff"/>
<path d="M92 125 C 100 119, 110 120, 116 125" stroke="#2c1b10" stroke-width="3.2" stroke-linecap="round" fill="none"/>
<path d="M148 125 C 140 119, 130 120, 124 125" stroke="#2c1b10" stroke-width="3.2" stroke-linecap="round" fill="none"/>
<path d="M120 135 C 117 147, 114 155, 114 160 C 117 164, 123 164, 126 160 C 125 153, 123 146, 120 135Z" fill="#b4724a"/>
<path d="M84 152 C 84 178, 96 208, 120 218 C 144 208, 156 178, 156 152 C 148 168, 138 174, 120 174 C 102 174, 92 168, 84 152Z" fill="url(#gvpM1Sakal)"/>
<path d="M98 171 C 106 161, 116 164, 120 168 C 124 164, 134 161, 142 171 C 146 177, 152 178, 156 175 C 148 184, 136 178, 120 173 C 104 178, 92 184, 84 175 C 88 178, 94 177, 98 171Z" fill="#311f15"/>
<path d="M44 108 C 68 88, 92 66, 120 62 C 148 66, 172 88, 196 108 C 176 118, 154 114, 120 114 C 86 114, 64 118, 44 108Z" fill="url(#gvpM1Sapka)" stroke="#e4bc68" stroke-width="2.2"/>
<path d="M74 112 C 92 104, 148 104, 166 112 L 160 120 C 142 114, 98 114, 80 120Z" fill="#1b433a" stroke="#f3cf7c" stroke-width="1.3"/>
<g transform="translate(120 92)" stroke="#f5d88e" stroke-width="1.8" fill="none" stroke-linecap="round"><circle cx="0" cy="-6" r="2.6"/><path d="M0 -3 V8 M-5 2 H5 M-8 5 C-6 10, 6 10, 8 5"/></g>
<rect width="240" height="300" fill="url(#gvpFener)" style="mix-blend-mode:screen" opacity=".82"/>
<rect width="240" height="300" filter="url(#gvpDoku)" opacity=".45"/>
<rect width="240" height="300" fill="url(#gvpVin)"/>
</symbol>
</defs></svg>`;

// Görev verici 4K portreleri (Map 1: Amiral Rodrigo · Map 2: Magnus Eisenbart · Map 3: Aurelia Marina)
const M1_PORTRE = '/yemin-ikon/amiral_rodrigo.webp';
const M2_PORTRE = '/liman-portre/magnus.webp';
const M3_PORTRE = '/liman-portre/aurelia.webp';
const portreHTML = (hid, vb = '0 0 240 300') => hid === 'map3'
  ? `<span class="gv-foto" style="background:url(${M3_PORTRE}) ${vb === '0 0 240 300' ? '50% 18%/128% auto' : '50% 22%/215% auto'} no-repeat"></span>`
  : hid === 'map2'
    ? `<span class="gv-foto" style="background:url(${M2_PORTRE}) ${vb === '0 0 240 300' ? '50% 18%/128% auto' : '50% 22%/215% auto'} no-repeat"></span>`
    : `<span class="gv-foto" style="background:url(${M1_PORTRE}) ${vb === '0 0 240 300' ? '38% 18%/133% auto' : '44.5% 29%/222% auto'} no-repeat"></span>`;

export const MUHUR_MAP2 = `<svg class="gv-muhur" viewBox="0 0 78 78"><path d="M39 4 C52 2 66 10 72 22 C78 34 76 50 68 60 C60 72 44 78 30 74 C16 70 4 58 3 42 C2 26 12 10 26 6 C30 5 34 4 39 4Z" fill="#2a6f9a"/><circle cx="39" cy="40" r="22" fill="none" stroke="#173f59" stroke-width="2.5"/><g stroke="#cdefff" stroke-width="2.6" stroke-linecap="round"><path d="M39 26 V54 M27 33 L51 47 M27 47 L51 33"/></g><path d="M20 18 C26 14 30 13 34 13" stroke="#7fc4e8" stroke-width="2.5" fill="none" opacity=".7"/></svg>`;
export const MUHUR_MAP1 = `<svg class="gv-muhur" viewBox="0 0 78 78"><path d="M39 4 C52 2 66 10 72 22 C78 34 76 50 68 60 C60 72 44 78 30 74 C16 70 4 58 3 42 C2 26 12 10 26 6 C30 5 34 4 39 4Z" fill="#8f241c"/><circle cx="39" cy="40" r="22" fill="none" stroke="#4d110c" stroke-width="2.5"/><g stroke="#ffe39c" stroke-width="2.5" fill="none" stroke-linecap="round"><circle cx="39" cy="28" r="3"/><path d="M39 31 V52 M31 38 H47 M27 45 C30 54, 48 54, 51 45"/></g><path d="M20 18 C26 14 30 13 34 13" stroke="#e27a66" stroke-width="2.5" fill="none" opacity=".65"/></svg>`;

const KRISTAL_MAP2 = `<svg class="gv-kristal" viewBox="0 0 230 230"><g fill="#c9f4ff" stroke="#8ee4ff" stroke-width="1"><path d="M115 0 l6 16 l-6 6 l-6 -6Z"/><path d="M115 230 l6 -16 l-6 -6 l-6 6Z"/><path d="M0 115 l16 6 l6 -6 l-6 -6Z"/><path d="M230 115 l-16 6 l-6 -6 l6 -6Z"/></g><g fill="#f5d88e"><circle cx="33" cy="33" r="5"/><circle cx="197" cy="33" r="5"/><circle cx="33" cy="197" r="5"/><circle cx="197" cy="197" r="5"/></g></svg>`;
const KRISTAL_MAP1 = `<svg class="gv-kristal" viewBox="0 0 230 230"><g fill="#ffe29a" stroke="#52e5a8" stroke-width="1"><path d="M115 0 l6 16 l-6 6 l-6 -6Z"/><path d="M115 230 l6 -16 l-6 -6 l-6 6Z"/><path d="M0 115 l16 6 l6 -6 l-6 -6Z"/><path d="M230 115 l-16 6 l-6 -6 l6 -6Z"/></g><g fill="#52e5a8"><circle cx="33" cy="33" r="5"/><circle cx="197" cy="33" r="5"/><circle cx="33" cy="197" r="5"/><circle cx="197" cy="197" r="5"/></g></svg>`;

// Takip kartının yuvarlağı: görev vericisi olmayan haritada portre yerine mühür durur
const kartResmi = hid => VERICI_BY_HARITA[hid] ? portreHTML(hid, '58 62 124 124') : MUHUR_MAP1;

const sayi = n => Number(n || 0).toLocaleString('tr-TR');

export function gorevVericiKur({ profil, kamera, aktifHaritaAl, oyuncuAl, panelAcikMi, bildir, ses, onOdul, onMuhur }) {
  document.body.insertAdjacentHTML('beforeend', PORTRE_SVG);

  const vericiAl = () => VERICI_BY_HARITA[aktifHaritaAl()] || null;
  const gorevler = hid => profil.haritaGorevleri(hid);

  // ---- Dünya içi işaret (madalyon + halka + isim kartı) ----
  const katman = document.getElementById('isim-katman') || document.body;
  const isaret = document.createElement('div');
  isaret.className = 'gv-isaret';
  isaret.innerHTML = `
    <div class="gv-halka"></div><div class="gv-halka gv-h2"></div>
    <button type="button" class="gv-madalyon" aria-label="Görev Verici">!</button>
    <div class="gv-ipucu">
      <div class="gv-mini"></div>
      <div><b class="gv-ipucu-ad"></b><i class="gv-ipucu-unv"></i><span class="gv-rozet"></span><span class="gv-tik">🖱 Konuşmak için tıkla</span></div>
    </div>`;
  katman.appendChild(isaret);
  const madalyonEl = isaret.querySelector('.gv-madalyon');
  const miniPortreEl = isaret.querySelector('.gv-mini');
  const ipucuAdEl = isaret.querySelector('.gv-ipucu-ad');
  const ipucuUnvEl = isaret.querySelector('.gv-ipucu-unv');
  const rozetEl = isaret.querySelector('.gv-rozet');

  // ---- Mühürlü emir penceresi ----
  const modal = document.createElement('div');
  modal.className = 'kuzey-modal gv-modal';
  document.body.appendChild(modal);
  let acik = false;
  let limandan = false; // limandaki Rodrigo'dan açıldıysa: limanın üstünde, "← Limana Dön" düğmesiyle

  // ---- Görev takip kartı: #sol-panel akışında durur, grup/hedef kartlarını aşağı iter (üst üste binmez) ----
  const takip = document.createElement('div');
  takip.id = 'gorev-takip';
  takip.innerHTML = `
    <div class="gt-portre"></div>
    <div class="gt-govde">
      <div class="gt-ust"><span class="gt-sira"></span><b class="gt-say"></b></div>
      <div class="gt-ad"></div>
      <div class="gt-bar"><i></i></div>
      <div class="gt-alt"></div>
    </div>`;
  document.getElementById('sol-panel')?.prepend(takip);
  const gtPortre = takip.querySelector('.gt-portre');
  const [gtSira, gtSay, gtAd, gtBar, gtAlt] = ['.gt-sira', '.gt-say', '.gt-ad', '.gt-bar i', '.gt-alt'].map(q => takip.querySelector(q));

  let sonIsaretHarita = '', sonTakipHarita = '';
  let tkG = null, tkIl = -1, tkTamam = false, tkMesafe = -1, tkSay = '';

  // Kartın sağ üstündeki sayaç: geçit görevinde yön ve mesafe, süreli seride kalan süre de yazılır
  const OKLAR = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗']; // mini haritadaki yönler: +x sağ, +z aşağı
  function sayacYazi(g, il) {
    if (g.nokta) {
      const o = oyuncuAl(), dx = g.nokta[0] - o.x, dz = g.nokta[1] - o.z;
      return `${OKLAR[(Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) + 8) % 8]} ${Math.round(Math.hypot(dx, dz) / 10) * 10} m`;
    }
    let ek = '';
    if (g.sure && il) {
      const sn = Math.max(0, Math.ceil(g.sure - (Date.now() - seriTaze(g)[0]) / 1000)) || 0;
      ek = ` · ${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`;
    }
    return `${sayi(il)} / ${sayi(g.hedef)}${ek}`;
  }

  function haritaGorunumuEslestir(hid, gv) {
    if (sonIsaretHarita !== hid) {
      sonIsaretHarita = hid;
      isaret.classList.toggle('gv-map1', hid === 'map1');
      madalyonEl.setAttribute('aria-label', gv.ad);
      miniPortreEl.innerHTML = portreHTML(hid, '58 62 124 124');
      ipucuAdEl.textContent = gv.ad;
      ipucuUnvEl.textContent = gv.unvan;
      sonKod = '';
    }
  }

  // ---- Görev tamamlanma anı: kartın içinde. Altın kalem adı çizer → mühür çarpar (ödül bildirimi o an) → kart silinir ----
  // Yalnız CSS dönüşümü/opaklığı oynar; 3B sahneye çizim eklemez. Zamanlar gorev_tamam.ogg ile eşlidir.
  let kutlama = null, bekleyenKutlama = null;
  function kutla(g) {
    const hid = aktifHaritaAl(), liste = gorevler(hid), sira = liste.indexOf(g);
    if (!(VERICI_BY_HARITA[hid] || HARITA_GOREVLERI[hid]) || sira < 0) return false;
    if (acik) { bekleyenKutlama = g; return true; } // emir penceresi açıkken kart görünmez: kapanınca oynar
    kutlama?.();
    const anim = [], zaman = [], gecici = [];
    const oynat = (el, kareler, o) => { const a = el.animate(kareler, { fill: 'both', ...o }); anim.push(a); return a; };
    const sonra = (ms, f) => zaman.push(setTimeout(f, ms));
    kutlama = () => {
      kutlama = null;
      zaman.forEach(clearTimeout); anim.forEach(a => a.cancel()); gecici.forEach(e => e.remove());
      takip.classList.remove('acik', 'tamam', 'kutlama', 'eriyor');
      tkG = null;
      takipGuncelle();
    };
    if (sonTakipHarita !== hid) {
      sonTakipHarita = hid;
      takip.classList.toggle('gv-map1', hid === 'map1');
      gtPortre.innerHTML = kartResmi(hid);
    }
    gtSira.textContent = `Görev ${sira + 1} / ${liste.length}`;
    gtSay.textContent = `${sayi(g.hedef)} / ${sayi(g.hedef)}`;
    gtBar.style.width = '100%';
    gtAd.innerHTML = '<span class="gt-cizgi"></span>';
    gtAd.firstChild.textContent = g.ad;
    gtAlt.innerHTML = `${paraMetinHTML(g.altin, 'altin', { boyut: 13 })} · ${paraMetinHTML(g.inci, 'inci', { boyut: 13 })} · ${sayi(g.xp)} XP`;
    const ekle = (etiket, sinif, html = '') => {
      const e = document.createElement(etiket);
      e.className = sinif; e.innerHTML = html;
      takip.appendChild(e); gecici.push(e);
      return e;
    };
    const parla = ekle('i', 'gt-parla'), halka = ekle('i', 'gt-halka');
    const muhur = ekle('div', 'gt-muhur', hid === 'map2' ? MUHUR_MAP2 : MUHUR_MAP1);
    takip.classList.add('acik', 'kutlama');
    ses?.gorevTamam?.();

    // 1) Kalem çizgisi (150-850) · 2) mühür hızlanarak iner, VURUS anında çarpar · 3) kart silinir
    const VURUS = 1100;
    oynat(gtAd.firstChild, [{ backgroundSize: '0% 2px' }, { backgroundSize: '100% 2px' }], { delay: 150, duration: 700, easing: 'cubic-bezier(.45,.05,.35,1)' });
    oynat(gtAd.firstChild, [{ color: '#f6dfaa' }, { color: '#9c8f72' }], { delay: 650, duration: 400 }); // ad solar, çizgi parlak kalır
    oynat(muhur, [
      { opacity: 0, transform: 'translateY(-26px) scale(2.7) rotate(-26deg)', easing: 'cubic-bezier(.6,0,1,.7)' },
      { opacity: 1, transform: 'translateY(-10px) scale(1.7) rotate(-17deg)', offset: .22, easing: 'cubic-bezier(.7,0,1,.8)' },
      { opacity: 1, transform: 'scale(.86) rotate(-9deg)', offset: .4, easing: 'ease-out' },
      { opacity: 1, transform: 'scale(1.07) rotate(-9deg)', offset: .62, easing: 'ease-in-out' },
      { opacity: 1, transform: 'scale(1) rotate(-9deg)' }
    ], { delay: VURUS - 220, duration: 550 });
    oynat(halka, [{ opacity: .95, transform: 'scale(.55)' }, { opacity: 0, transform: 'scale(2.5)' }], { delay: VURUS, duration: 700, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
    oynat(parla, [{ opacity: .85 }, { opacity: 0 }], { delay: VURUS, duration: 650, easing: 'ease-out', fill: 'forwards' });
    oynat(takip, [
      { transform: 'none' }, { transform: 'translate(-3px,4px) rotate(-.7deg)', offset: .14 }, { transform: 'translate(2px,-2px) rotate(.35deg)', offset: .4 },
      { transform: 'translate(-1px,1px)', offset: .68 }, { transform: 'none' }
    ], { delay: VURUS, duration: 340, fill: 'none' });
    sonra(VURUS, () => {
      takip.classList.add('tamam'); gtSira.textContent = 'Görev Tamamlandı'; gtSay.textContent = '✓';
      onMuhur?.(g); // ödül, marketin altındaki ganimet bildiriminde görünür
    });
    // Kart sağdan mühre doğru yumuşakça erir; en son mühür söner
    sonra(3100, () => takip.classList.add('eriyor'));
    const erime = { delay: 3300, duration: 1400, easing: 'cubic-bezier(.45,.05,.55,.95)' };
    oynat(takip, [{ maskPosition: '0% 0', webkitMaskPosition: '0% 0' }, { maskPosition: '100% 0', webkitMaskPosition: '100% 0' }], erime);
    oynat(takip, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translateY(-3px)', offset: .72 }, { opacity: 0, transform: 'translateY(-6px)' }], { ...erime, fill: 'forwards' });
    sonra(4750, () => kutlama?.());
    return VURUS;
  }

  function takipGuncelle() {
    if (kutlama) return;
    const hid = aktifHaritaAl();
    const gv = VERICI_BY_HARITA[hid];
    const a = gv || HARITA_GOREVLERI[hid] ? profil.aktifGorev(hid) : null;
    const g = a && a.kabul ? a : null;
    if (!g) { if (tkG) { tkG = null; takip.classList.remove('acik'); } return; }
    if (sonTakipHarita !== hid) {
      sonTakipHarita = hid;
      takip.classList.toggle('gv-map1', hid === 'map1');
      gtPortre.innerHTML = kartResmi(hid);
    }
    const liste = gorevler(hid);
    const il = Math.min(g.hedef, g.ilerleme || 0), tamam = !!g.tamam;
    if (g !== tkG || il !== tkIl || tamam !== tkTamam) {
      const ilerledi = g === tkG && il > tkIl;
      const yeni = g !== tkG;
      tkG = g; tkIl = il; tkTamam = tamam; tkMesafe = -1; tkSay = '';
      gtSira.textContent = tamam ? 'Görev Tamamlandı' : `Görev ${liste.indexOf(g) + 1} / ${liste.length}`;
      gtAd.textContent = g.ad;
      gtBar.style.width = `${il / Math.max(1, g.hedef) * 100}%`;
      if (!tamam) gtAlt.innerHTML = `${paraMetinHTML(g.altin, 'altin', { boyut: 13 })} · ${paraMetinHTML(g.inci, 'inci', { boyut: 13 })} · ${sayi(g.xp)} XP`;
      takip.classList.toggle('tamam', tamam);
      if (yeni) takip.classList.add('acik');
      if (ilerledi && g.hedef < 100) takip.animate([{ filter: 'brightness(1.7)' }, { filter: 'brightness(1)' }], { duration: 600, easing: 'ease-out' });
    }
    const say = tamam ? '✓' : sayacYazi(g, il);
    if (say !== tkSay) gtSay.textContent = tkSay = say;
    if (tamam && gv) { // ödül için dönüş mesafesi, 10 m adımlı
      const o = oyuncuAl();
      const m = Math.round(Math.hypot(o.x - gv.konum.x, o.z - gv.konum.z) / 10) * 10;
      if (m !== tkMesafe) {
        tkMesafe = m;
        gtAlt.textContent = m <= gv.konusmaR ? `Ödülünü ${gv.kimden} al` : `${gv.kime} geri dön · ${m} m`;
      }
    }
  }

  function durum(hid = aktifHaritaAl()) {
    const g = profil.aktifGorev(hid);
    if (!g) return { g: null, kod: 'bitti' };
    if (g.tamam) return { g, kod: 'odul' };
    if (g.kabul) return { g, kod: 'suruyor' };
    return { g, kod: 'yeni' };
  }

  function ciz() {
    const hid = aktifHaritaAl();
    const gv = VERICI_BY_HARITA[hid];
    if (!gv) return;
    modal.classList.toggle('gv-map1', hid === 'map1');
    const { g, kod } = durum(hid);
    const liste = gorevler(hid);
    const n = liste.length, sira = g ? liste.indexOf(g) + 1 : n;
    const alinan = liste.filter(x => x.alindi).length;
    const pips = liste.map((x, i) => `<i class="gv-pip${i < alinan ? ' on' : ''}"></i>`).join('');
    const m = g ? (gv.mektuplar[g.id] || { baslik: g.ad, metin: '' }) : gv.bitis;
    const metin = kod === 'odul' ? (m.tamam || m.metin) : m.metin;
    const durumYazi = { yeni: 'YENİ EMİR', suruyor: 'SÜRÜYOR', odul: 'TAMAMLANDI', bitti: 'TÜM EMİRLER TAMAM' }[kod];
    let emir = '', dugmeler = '';
    if (g) {
      const il = Math.min(g.hedef, g.ilerleme || 0), pct = Math.round(il / Math.max(1, g.hedef) * 100), bitti = kod === 'odul';
      emir = `
        <div class="gv-emir"><div class="gv-bas">EMİR</div>
          <div class="gv-satir${bitti ? ' ok' : ''}"><i class="gv-kutu"></i>${g.ad}<span class="gv-say">${il} / ${g.hedef}</span></div>
          <div class="gv-bar"><i style="width:${pct}%"></i></div>
        </div>
        <div class="gv-oduller"><span class="gv-b">ÖDÜL</span>
          <div class="gv-odul"><span class="gv-ik">${ALTIN_SVG}</span>${sayi(g.altin)} Altın</div>
          <div class="gv-odul"><span class="gv-ik gv-inci">${INCI_SVG}</span>${sayi(g.inci)} İnci</div>
          <div class="gv-odul"><span class="gv-ik">✦</span>${sayi(g.xp)} XP</div>
          ${g.yelken ? `<div class="gv-odul">${yelkenKaresi(g.yelken)}</div>` : ''}
        </div>`;
      dugmeler = kod === 'yeni'
        ? `<button type="button" class="gv-btn" data-gv="kabul">⚓ Emri Kabul Et</button><button type="button" class="gv-btn ikincil" data-gv="kapat">Sonra Konuşalım</button>`
        : kod === 'odul'
        ? `<button type="button" class="gv-btn altin" data-gv="odul">🏆 Ödülü Al</button><button type="button" class="gv-btn ikincil" data-gv="kapat">Sonra</button>`
        : `<button type="button" class="gv-btn" data-gv="kapat">⚓ Göreve Dön</button>`;
    } else {
      dugmeler = `<button type="button" class="gv-btn" data-gv="kapat">⚓ Rüzgâr Güzel Essin</button>`;
    }
    const kristal = hid === 'map2' ? KRISTAL_MAP2 : KRISTAL_MAP1;
    const muhur = hid === 'map2' ? MUHUR_MAP2 : MUHUR_MAP1;
    modal.innerHTML = `
      <div class="kuzey-cerceve gv-pencere">
        ${limandan ? '<button type="button" class="gv-liman-don" data-gv="kapat">← Limana Dön</button>' : '<button type="button" class="kuzey-kapat gv-x" data-gv="kapat">✕</button>'}
        <div class="gv-ust">
          <div class="gv-sol">
            <div class="gv-madalyon-b"><div class="gv-daire">${portreHTML(hid)}</div>${kristal}</div>
            <div class="gv-ad"><b>${gv.ad}</b><span>${gv.unvan}</span></div>
            <div class="gv-guven"><span>Güven</span>${pips}</div>
          </div>
          <div class="gv-parsomen">
            <div class="gv-kas">${gv.simge} ${g ? `GÖREV ${sira} / ${n}` : gv.bolgeAd} · ${durumYazi}</div>
            <h4>${m.baslik}</h4>
            <p class="gv-hitap">${gv.hitap}</p>
            <p>${metin}</p>
            ${emir}
            <div class="gv-imza">${gv.imza}</div>
            ${muhur}
          </div>
        </div>
        <div class="gv-dugmeler">${dugmeler}</div>
      </div>`;
  }

  function ac(secenek) {
    limandan = !!secenek?.limandan;
    modal.classList.toggle('limanda', limandan);
    const gv = vericiAl();
    if (!gv) return;
    const o = oyuncuAl();
    if (Math.hypot(o.x - gv.konum.x, o.z - gv.konum.z) > gv.konusmaR) {
      bildir?.(`⚓ ${gv.ad} ile konuşmak için ${gv.limanAd} iskelesine yaklaş.`, gv.tema === 'map1' ? '#ffe08a' : '#8ee4ff');
      ses?.esyaSec?.('hata');
      return;
    }
    ciz();
    modal.classList.add('acik');
    acik = true;
    ses?.esyaSec?.('panel');
  }
  function kapat() {
    if (!acik) return;
    modal.classList.remove('acik');
    acik = false;
    if (bekleyenKutlama) { const g = bekleyenKutlama; bekleyenKutlama = null; kutla(g); }
  }

  madalyonEl.addEventListener('click', e => { e.stopPropagation(); ac(); });
  modal.addEventListener('click', e => {
    const k = e.target.closest('[data-gv]')?.dataset.gv;
    if (e.target === modal || k === 'kapat') { kapat(); ses?.esyaSec?.('kapat'); return; }
    const hid = aktifHaritaAl();
    const { g } = durum(hid);
    if (k === 'kabul' && g && profil.gorevKabul(g.id, hid)) {
      if (g.tamam) { ciz(); takipGuncelle(); } else { kapat(); takipGuncelle(); }
      ses?.puk?.();
    }
    if (k === 'odul' && g && profil.gorevOdulAl(g.id)) { onOdul?.(); ses?.esyaSec?.('panel'); ciz(); takipGuncelle(); }
  });
  addEventListener('keydown', e => { if (e.code === 'Escape' && acik) { kapat(); if (limandan) e.stopImmediatePropagation(); } });

  // ---- Kare güncellemesi: görev vericisi olan haritada ekrandayken ve değiştiğinde DOM'a yazar ----
  const proj = new THREE.Vector3();
  let gorunur = false, sonX = -1e9, sonY = -1e9, sonAlt = false, sonKod = '', sonG = null, sonIl = -1;
  let vpW = innerWidth, vpH = innerHeight, kare = 0;
  addEventListener('resize', () => { vpW = innerWidth; vpH = innerHeight; });
  function gizle() { if (gorunur) { isaret.classList.remove('acik'); gorunur = false; } }
  function guncelle() {
    if ((++kare & 1) === 1) return;
    if (kare % 12 === 0) takipGuncelle();
    const hid = aktifHaritaAl();
    const gv = VERICI_BY_HARITA[hid];
    if (!gv || panelAcikMi?.() || acik) { gizle(); return; }
    haritaGorunumuEslestir(hid, gv);
    if (yaziSiste(gv.konum.x, gv.konum.z, oyuncuAl())) { gizle(); return; }
    proj.set(gv.konum.x, 3, gv.konum.z).project(kamera);
    if (proj.z >= 1 || Math.abs(proj.x) > 1.05 || Math.abs(proj.y) > 1.05) { gizle(); return; }
    const x = Math.round((proj.x + 1) * vpW), y = Math.round((1 - proj.y) * vpH); // yarım piksel adımlı
    if (x !== sonX || y !== sonY) {
      sonX = x; sonY = y;
      isaret.style.transform = `translate3d(${x * 0.5}px,${y * 0.5}px,0)`;
      const alt = y * 0.5 < 190; // ekranın üstüne yakınsa isim kartı aşağı açılır (üst HUD ile çakışmaz)
      if (alt !== sonAlt) { sonAlt = alt; isaret.classList.toggle('gv-alt', alt); }
    }
    const g = profil.aktifGorev(hid);
    const kod = !g ? 'bitti' : g.tamam ? 'odul' : g.kabul ? 'suruyor' : 'yeni';
    const il = g ? (g.ilerleme || 0) : 0;
    if (kod !== sonKod || g !== sonG || il !== sonIl) {
      sonKod = kod; sonG = g; sonIl = il;
      madalyonEl.textContent = kod === 'yeni' ? '!' : kod === 'odul' ? '?' : kod === 'bitti' ? '♛' : '…';
      isaret.dataset.durum = kod;
      const liste = gorevler(hid);
      const n = liste.length, sira = g ? liste.indexOf(g) + 1 : n;
      rozetEl.textContent = kod === 'yeni' ? `${gv.simge} YENİ EMİR · ${sira}/${n}` : kod === 'odul' ? '🏆 ÖDÜL HAZIR' : kod === 'suruyor' ? `${gv.simge} GÖREV · ${il}/${g.hedef}` : gv.unvanTamam;
    }
    if (!gorunur) { isaret.classList.add('acik'); gorunur = true; }
  }

  return { guncelle, ac, kapat, kutla, get acik() { return acik; } };
}
