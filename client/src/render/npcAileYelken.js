// NPC aile yelkenleri: işleme bütün yelkeni kaplar. Her resim bir kez çizilir, aynı tipteki bütün gemiler paylaşır.
import * as THREE from 'three';
import { DESEN } from './npcAileDesen.js';

const W = 1024;
const rastgele = t => () => (t = t * 16807 % 2147483647) / 2147483647;

// Dokuma, dikiş, yıpranma ve tuz izi
function kumas(g, [ust, orta, alt], tohum) {
  const z = g.createLinearGradient(0, 0, 0, W), rn = rastgele(tohum);
  z.addColorStop(0, ust); z.addColorStop(.45, orta); z.addColorStop(1, alt); g.fillStyle = z; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 26; i++) { const x = rn() * W, y = rn() * W, r = 90 + rn() * 230, q = g.createRadialGradient(x, y, 0, x, y, r), k = rn() < .55; q.addColorStop(0, k ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.07)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
}
function dikis(g, tohum) {
  const rn = rastgele(tohum);
  for (let y = 0; y < W; y += 4) { g.fillStyle = rn() < .5 ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.03)'; g.fillRect(0, y, W, 1); }
  for (let i = 1; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,.20)'; g.fillRect(W / 8 * i, 0, 2.5, W); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(W / 8 * i + 3, 0, 1.5, W); }
  for (let i = 0; i < 60; i++) { const x = rn() * W, b = 60 + rn() * 260, q = g.createLinearGradient(0, W - b, 0, W); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(0,0,0,${.05 + rn() * .10})`); g.fillStyle = q; g.fillRect(x, W - b, 6 + rn() * 26, b); }
}
// Kenar: iki kollu örgü şerit
function orgu(g, renk, zemin, kal = 34) {
  const kenar = (x0, y0, x1, y1) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 58), a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.translate(x0, y0); g.rotate(a);
    g.fillStyle = zemin; g.fillRect(0, -kal / 2 - 7, L, kal + 14); g.fillStyle = renk; g.fillRect(0, -kal / 2 - 9, L, 4); g.fillRect(0, kal / 2 + 5, L, 4);
    for (const f of [0, 1]) for (let i = 0; i < n; i++) { const p = L / n; g.beginPath(); for (let k = 0; k <= 10; k++) { const t = (i + k / 10) * p, y = Math.sin((i + k / 10) * Math.PI + f * Math.PI) * kal * .34; k ? g.lineTo(t, y) : g.moveTo(t, y); } g.lineWidth = 15; g.strokeStyle = zemin; g.stroke(); g.lineWidth = 7.5; g.strokeStyle = renk; g.stroke(); }
    g.restore();
  };
  const p = 28; kenar(p, 0, p, W); kenar(W - p, 0, W - p, W); kenar(0, W - p, W, W - p); g.fillStyle = zemin; g.fillRect(0, 0, W, 20); g.fillStyle = renk; g.fillRect(0, 20, W, 4);
}

// Öteki ailelerin kenarı: şerit üstünde yinelenen tek biçim. yol: köşe noktaları (yelkenin biçimini izler)
const SUS = {
  baski: (g, b) => { g.beginPath(); g.moveTo(0, b * .42); g.lineTo(b * .5, -b * .42); g.lineTo(b, b * .42); g.fill(); g.beginPath(); g.arc(0, -b * .22, b * .13, 0, 7); g.fill(); },
  dikis: (g, b) => { g.fillRect(b * .12, -b * .10, b * .62, b * .20); },
  cift: (g, b) => { g.fillRect(-1, -b * .34, b + 2, b * .10); g.fillRect(-1, b * .24, b + 2, b * .10); },
  elmas: (g, b) => { g.beginPath(); g.moveTo(b * .5, -b * .36); g.lineTo(b * .92, 0); g.lineTo(b * .5, b * .36); g.lineTo(b * .08, 0); g.fill(); },
  dis: (g, b) => { g.beginPath(); g.moveTo(0, b * .5); g.lineTo(b * .5, -b * .44); g.lineTo(b, b * .5); g.fill(); },
  yildiz: (g, b) => { g.save(); g.translate(b * .5, 0); for (const a of [0, Math.PI / 4]) { g.save(); g.rotate(a); g.fillRect(-b * .25, -b * .25, b * .5, b * .5); g.restore(); } g.restore(); }, // sekiz köşeli çini yıldızı
  kente: (g, b) => { for (let i = 0; i < 3; i++) g.fillRect(b * (.06 + i * .15), -b * .36, b * .08, b * .72); for (let i = 0; i < 3; i++) g.fillRect(b * .54, b * (-.36 + i * .27), b * .40, b * .15); }, // dokuma karesi
  blok: (g, b) => { g.fillRect(b * .10, -b * .36, b * .52, b * .72); g.fillRect(b * .76, -b * .36, b * .10, b * .72); },
  pul: (g, b) => { g.lineWidth = b * .09; g.strokeStyle = g.fillStyle; for (const q of [.46, .28, .10]) { g.beginPath(); g.arc(b * .5, b * .36, b * q, Math.PI, Math.PI * 2); g.stroke(); } },
  zincir: (g, b) => { g.lineWidth = b * .16; g.strokeStyle = g.fillStyle; g.beginPath(); g.ellipse(b * .5, 0, b * .50, b * .28, 0, 0, 7); g.stroke(); },
  dalga: (g, b) => { g.lineWidth = b * .17; g.strokeStyle = g.fillStyle; g.beginPath(); g.arc(b * .5, b * .16, b * .34, Math.PI, Math.PI * 2.55); g.moveTo(0, b * .34); g.lineTo(b, b * .34); g.stroke(); }
};
function kenarSus(g, tur, renk, zemin, yol, kal = 44) {
  for (let i = 1; i < yol.length; i++) { const [x0, y0] = yol[i - 1], [x1, y1] = yol[i], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / (kal * 1.05))), b = L / n;
    g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.fillStyle = zemin; g.fillRect(-kal * .5, -kal * .5, L + kal, kal); g.fillStyle = renk; g.fillRect(-kal * .5, -kal * .5 - 3, L + kal, 4); g.fillRect(-kal * .5, kal * .5 - 1, L + kal, 4); for (let k = 0; k < n; k++) { g.save(); g.translate(k * b, 0); SUS[tur](g, b); g.restore(); } g.restore(); }
}
const KARE_YOL = [[W - 26, 0], [W - 26, W - 26], [26, W - 26], [26, 0]];
// Latin yelken: ön alt köşe, tepe, arka alt köşe, ön etek. Gövde ağı aynı köşelerden kurulur (npcAileGemi.js)
export const LATIN = [[.02, .27], [.80, 1], [1, .03], [.06, .13]];
const LATIN_YOL = [0, 1, 2, 3, 0].map(i => { const [x, y] = LATIN[i], mx = .62, my = .42; return [(x + (mx - x) * .055) * W, (1 - (y + (my - y) * .055)) * W]; });

// Yandan kurt başı, sağa bakar: çene gök cismine kapanmak üzere
const KURT = {
  govde: 'M70 960 C120 880 96 820 60 760 C128 772 150 742 138 690 C96 664 74 626 66 574 C120 604 162 592 172 548 C128 508 112 456 118 396 C164 440 208 442 232 404 C206 340 214 270 262 206 C276 254 300 280 334 286 C330 214 352 140 410 84 C424 160 452 214 500 252 C560 280 604 306 640 334 C716 344 792 356 862 384 C898 398 914 424 902 452 C896 474 880 486 858 490 C856 512 846 530 830 546 C822 526 812 510 796 500 C786 512 774 520 758 524 C752 510 744 502 732 498 C716 506 700 518 684 522 C678 510 668 504 656 504 C604 528 560 560 534 606 C560 654 604 688 652 706 C660 690 672 680 684 678 C688 694 696 706 708 714 C722 704 734 700 748 698 C752 672 764 648 784 630 C798 664 802 700 792 732 C782 768 754 786 716 788 C652 794 596 786 548 762 C520 800 486 826 442 838 C470 872 474 916 452 962 Z',
  // zemin renginde oyma çizgileri
  oyma: ['M520 352 C566 354 604 366 634 392 C596 402 556 396 520 352 Z', 'M826 402 C846 404 858 414 858 430 C842 430 830 420 826 402 Z', 'M404 150 C392 210 404 262 440 300 C424 262 412 208 404 150 Z'],
  cizgi: ['M470 316 C430 344 414 392 424 440 C436 492 486 510 520 486 C550 462 544 416 510 408 C482 404 464 430 478 450', 'M642 420 C700 416 756 424 806 448', 'M662 448 C704 444 746 450 782 466', 'M560 700 C606 738 662 754 726 750', 'M412 560 C380 612 380 668 412 716 C438 754 480 768 516 754', 'M372 500 C322 560 306 636 330 706 C346 754 376 790 412 812', 'M334 372 C282 436 250 520 254 610 C258 684 286 752 330 806', 'M262 640 C222 700 214 770 236 838 C246 868 260 892 280 914', 'M196 610 C168 690 166 790 200 880', 'M352 850 C342 880 340 912 346 940', 'M286 330 C262 372 246 410 238 452']
};
function gok(g, tur, x, y, r, renk) { // Sköll'ün güneşi, Hati'nin hilali, Mánagarm'ın sis ayı
  g.save(); g.translate(x, y);
  if (tur === 'gunes') {
    g.fillStyle = renk; for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * Math.PI / 8); g.beginPath(); g.moveTo(-r * .14, -r * 1.12); g.quadraticCurveTo(r * .10, -r * 1.34, i % 2 ? 0 : r * .16, -r * (i % 2 ? 1.46 : 1.78)); g.quadraticCurveTo(r * .30, -r * 1.30, r * .14, -r * 1.12); g.fill(); g.restore(); }
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = r * .07; g.strokeStyle = 'rgba(40,16,4,.55)'; g.beginPath(); g.arc(0, 0, r * .80, 0, 7); g.stroke();
    g.fillStyle = 'rgba(40,16,4,.55)'; g.beginPath(); g.arc(0, 0, r * .30, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(Math.cos(i * Math.PI / 4) * r * .56, Math.sin(i * Math.PI / 4) * r * .56, r * .085, 0, 7); g.fill(); }
  } else if (tur === 'hilal') {
    g.fillStyle = renk; g.beginPath(); g.arc(0, 0, r * 1.25, Math.PI * .36, Math.PI * 1.64, true); g.arc(-r * .52, 0, r * 1.02, Math.PI * 1.72, Math.PI * .28); g.fill();
  }
  g.restore();
}
function kurt(g, r, yon) {
  g.save(); g.translate(W / 2, 0); g.scale(yon, 1); g.translate(-W / 2, 0);
  gok(g, r.gok, 818, 590, 92, r.isik);
  // boynun arkasından yelkenin üstüne ve altına uzanan örgü kollar
  g.lineCap = 'round'; for (const [d, k] of [['M250 250 C180 130 330 60 430 96 C560 140 700 60 800 130 C880 190 850 280 770 268 C706 256 716 186 770 190', 24], ['M440 880 C560 980 700 860 800 900 C890 940 900 850 846 834 C800 824 786 870 820 884', 24]]) { const p = new Path2D(d); g.lineWidth = k + 12; g.strokeStyle = r.orta; g.stroke(p); g.lineWidth = k; g.strokeStyle = r.islem; g.stroke(p); g.lineWidth = 4; g.strokeStyle = r.orta; g.stroke(p); }
  const p = new Path2D(KURT.govde); g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = r.orta; g.stroke(p); g.fillStyle = r.islem; g.fill(p);
  g.save(); g.clip(p); const z = g.createLinearGradient(0, 100, 0, 960); z.addColorStop(0, r.parlak); z.addColorStop(.5, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(0, 0, W, W); g.restore();
  g.strokeStyle = r.orta; g.lineWidth = 9; for (const d of KURT.cizgi) g.stroke(new Path2D(d));
  g.fillStyle = r.orta; for (const d of KURT.oyma) g.fill(new Path2D(d));
  g.fillStyle = r.isik; g.beginPath(); g.ellipse(584, 378, 17, 9, .28, 0, 7); g.fill();
  g.restore();
}
// Koruyucu stav: ortadan sekiz kol, uçları çatal
function stav(g, r) {
  g.save(); g.translate(W / 2, 508); g.lineCap = 'square'; g.lineJoin = 'miter';
  const ciz = (kal, renk) => { g.strokeStyle = renk; g.lineWidth = kal; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); const u = i % 2 ? 372 : 404; g.beginPath(); g.moveTo(0, -96); g.lineTo(0, -u);
    for (const [y, e] of [[158, 38], [204, 48], [250, 58]]) { g.moveTo(-e, -y); g.lineTo(e, -y); }
    g.moveTo(-74, -u - 6); g.quadraticCurveTo(-70, -u + 62, 0, -u + 66); g.quadraticCurveTo(70, -u + 62, 74, -u - 6); g.stroke(); g.restore(); } };
  ciz(32, r.orta); ciz(19, r.islem);
  for (const [q, k, c] of [[96, 34, r.orta], [96, 20, r.islem], [58, 9, r.islem]]) { g.lineWidth = k; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); }
  g.fillStyle = r.isik; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.restore();
}
// Uluyan kurt, ardında sisin içindeki dolunay: başı göğe kalkık, çenesi aya açılır
const ULUYAN = {
  govde: 'M150 1000 C172 938 176 900 162 846 C200 846 220 826 220 788 C196 776 180 756 176 728 C214 730 238 712 244 674 C224 656 214 632 216 602 C252 612 280 596 292 560 C278 540 274 514 280 488 C308 498 330 484 340 456 C322 430 320 400 334 372 C310 330 300 284 306 230 C350 244 398 268 436 300 C470 268 512 246 552 226 C602 190 650 146 694 104 C716 86 750 88 766 112 C778 134 770 158 750 172 C722 226 690 278 650 326 C690 300 724 268 756 236 C774 226 794 238 792 262 C784 326 752 386 704 432 C690 446 684 462 682 484 C698 498 704 516 698 536 C720 552 730 574 724 600 C748 618 760 644 754 674 C778 694 788 722 780 756 C806 778 816 808 806 844 C832 872 848 930 862 1000 Z',
  cizgi: ['M600 268 C640 236 676 196 706 154', 'M330 262 C352 300 384 330 424 346', 'M452 352 C470 396 470 440 446 482', 'M430 520 C396 566 384 622 396 676', 'M530 440 C492 520 478 610 494 694', 'M620 430 C580 516 570 606 596 694', 'M350 610 C318 668 312 736 330 800', 'M660 540 C638 600 642 664 668 720', 'M430 740 C404 800 402 870 420 940', 'M546 750 C522 810 524 880 546 950', 'M280 810 C258 862 256 916 270 968', 'M690 760 C674 820 684 888 710 948'],
  goz: 'M500 324 C522 300 552 290 584 290 C574 318 544 334 500 324 Z', dis: ['M738 190 L734 236 L718 218 Z', 'M746 246 L736 208 L724 262 Z', 'M690 270 L690 300 L676 290 Z']
};
function uluyan(g, r) {
  const cx = 540, cy = 430, R = 404; g.fillStyle = r.ay; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); const rn = rastgele(77); for (let i = 0; i < 44; i++) { const x = 130 + rn() * 820, y = 30 + rn() * 800, q = 20 + rn() * 90, z = g.createRadialGradient(x, y, 0, x, y, q); z.addColorStop(0, i % 3 ? 'rgba(24,48,54,.26)' : 'rgba(255,255,255,.20)'); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(x - q, y - q, q * 2, q * 2); } g.restore();
  g.lineWidth = 7; g.strokeStyle = r.ay; g.beginPath(); g.arc(cx, cy, R + 20, 0, 7); g.stroke();
  const p = new Path2D(ULUYAN.govde); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = r.hat; g.stroke(p); g.fillStyle = r.islem; g.fill(p);
  g.lineWidth = 8; for (const d of ULUYAN.cizgi) g.stroke(new Path2D(d));
  g.fillStyle = r.isik; g.fill(new Path2D(ULUYAN.goz)); g.fillStyle = r.dis; for (const d of ULUYAN.dis) g.fill(new Path2D(d));
}

export const AILE_YELKEN = {
  // Güneşi kovalayan: sis beyazı bez, katran karası kurt, sisin ardındaki soluk altın güneş
  skoll: { zemin: ['#aab4b1', '#ccd2cc', '#a7b2af'], orta: '#c6cdc7', islem: '#1d292d', parlak: 'rgba(80,104,108,.35)', isik: '#b3924c', gok: 'gunes', ciz: (g, r) => kurt(g, r, 1), bordur: ['#1d292d', '#bcc5c0'], flok: ['#b9c2bd', '#1d292d'], flama: 0x4a7e79 },
  // Ayı kovalayan: gece karası bez, gümüş kurt, buz mavisi hilal. İkizinin aynadaki eşi
  hati: { zemin: ['#2b4550', '#3a5a66', '#263e48'], orta: '#324e59', islem: '#b9c6ca', parlak: 'rgba(255,255,255,.22)', isik: '#8fe0e6', gok: 'hilal', ciz: (g, r) => kurt(g, r, -1), bordur: ['#aebcc1', '#17232b'], flok: ['#40606b', '#aebcc1'], flama: 0x9fb4bb },
  stav: { zemin: ['#376663', '#4a7e79', '#305a57'], orta: '#40716c', islem: '#c3cbc4', isik: '#9ff0c0', ciz: stav, bordur: ['#c8d0c8', '#24443f'], flok: ['#3a605d', '#b4beb7'], flama: 0xb4beb7 },
  // Ayı yutan: koyu petrol bez, sis içinde dev dolunay, önünde uluyan kara kurt; gözünde fiyordun yeşili
  managarm: { zemin: ['#1b3b40', '#25494d', '#17333a'], orta: '#20413f', islem: '#101b1f', hat: '#6f8b8b', dis: '#dde3dd', ay: '#b7c6c2', isik: '#7fe8bd', ciz: uluyan, bordur: ['#b7c6c2', '#132a2f'], flok: ['#2b5558', '#b7c6c2'], flama: 0xb7c6c2 },

  // Baharat Denizi: akşam güneşi, çivit, safran, tarçın
  sambuk: { zemin: ['#c98d3a', '#d9a44e', '#bd7f33'], orta: '#cf9743', islem: '#2b3450', isik: '#8c3f22', desen: 'badem', kenar: ['baski', '#e6c98d', '#2b3450'], flok: ['#d3a256', '#2b3450'], flama: 0x2b3450, latin: true },
  bagla: { zemin: ['#cdb68c', '#dcc8a0', '#c2a97d'], orta: '#d3be94', islem: '#7d3a22', isik: '#b9802e', desen: 'anason', kenar: ['baski', '#dcc8a0', '#7d3a22'], flok: ['#d3be94', '#7d3a22'], flama: 0x7d3a22, latin: true },
  gurab: { zemin: ['#323c58', '#414f71', '#2b354e'], orta: '#384463', islem: '#d9b265', isik: '#b26a30', desen: 'kuzgun', kenar: ['baski', '#d9b265', '#1d2439'], flok: ['#435170', '#d9b265'], flama: 0xd9b265, latin: true },
  suheyl: { zemin: ['#814630', '#99583c', '#723c2a'], orta: '#894b34', islem: '#e2c17c', isik: '#f0dcab', koyu: '#c08a3c', desen: 'usturlap', kenar: ['baski', '#e2c17c', '#2b3450'], flok: ['#905237', '#e2c17c'], flama: 0xe2c17c, latin: true },
  // Fırtına Kıyısı: katran, pas, fırtına grisi, tek kehribar
  yaralibrik: { zemin: ['#8d8a80', '#a39f92', '#827f76'], orta: '#99958a', islem: '#2f2f2e', isik: '#a9742f', yama: '#7b6f5c', desen: 'capa', kenar: ['dikis', '#3a3836', '#8a867b'], flok: ['#969286', '#3a3836'], flama: 0x6b6458 },
  sirensalopa: { zemin: ['#455159', '#58676f', '#3b464d'], orta: '#4d5a64', islem: '#cfccbf', isik: '#bd9a58', desen: 'siren', kenar: ['dikis', '#c4c1b4', '#272e33'], flok: ['#526169', '#c4c1b4'], flama: 0xbd9a58 },
  enkaz: { zemin: ['#6b625a', '#83766d', '#5e554e'], orta: '#746960', islem: '#cbc3b0', isik: '#b0622e', demir: '#2b2826', desen: 'dumen', kenar: ['dikis', '#cbc3b0', '#3a342f'], flok: ['#7b6f65', '#cbc3b0'], flama: 0x7c4526 },
  sonisik: { zemin: ['#303b41', '#414f57', '#283238'], orta: '#364349', islem: '#b9b3a2', isik: '#c9a052', desen: 'fener', kenar: ['dikis', '#c9a052', '#161b1e'], flok: ['#43525a', '#c9a052'], flama: 0xc9a052 },
  // Penglai: fildişi, seladon, mürekkep, akçaağaç
  jiao: { zemin: ['#a0bfb0', '#b9d2c4', '#94b3a3'], orta: '#acc7b9', islem: '#25433f', isik: '#d8c48a', murekkep: 'rgba(28,62,58,.55)', desen: 'ejder', kenar: ['cift', '#dfe2cf', '#335a52'], flok: ['#adc8ba', '#335a52'], flama: 0x335a52, yuz: [.88, 1.04] },
  bixi: { zemin: ['#dad2bc', '#e7e1ce', '#cfc7af'], orta: '#dfd8c3', islem: '#3f6a60', isik: '#a9874a', murekkep: 'rgba(60,84,80,.50)', desen: 'kaplumbaga', kenar: ['cift', '#a9874a', '#33564e'], flok: ['#dfd8c3', '#3f6a60'], flama: 0x3f6a60, yuz: [.88, 1.04] },
  turna: { zemin: ['#dfd9c7', '#ebe6d8', '#d5ceba'], orta: '#e3ddcd', islem: '#2c3b42', isik: '#c39a74', ak: '#e6e0cd', taç: '#a83c28', murekkep: 'rgba(70,92,96,.50)', desen: 'turna', kenar: ['cift', '#a83c28', '#2c3b42'], flok: ['#e3ddcd', '#2c3b42'], flama: 0xa83c28, yuz: [.88, 1.04] },
  // Unutulmuşların Adası: obsidyen, yosun, gümüş lotus · pişmiş toprak, kemik
  lotus1: { zemin: ['#658071', '#7d9687', '#597162'], orta: '#708c7b', islem: '#d3d8cf', golge: '#a4b3a6', isik: '#c9ae67', desen: 'lotusGonca', kenar: ['elmas', '#d3d8cf', '#2f3d36'], flok: ['#769180', '#d3d8cf'], flama: 0xa4b3a6 },
  lotus2: { zemin: ['#40695c', '#508070', '#36594e'], orta: '#477365', islem: '#cfd8d0', golge: '#93aa9e', isik: '#c9ae67', desen: 'lotusGonca', kenar: ['elmas', '#cfd8d0', '#1a2b26'], flok: ['#4d7a66', '#cfd8d0'], flama: 0x93aa9e },
  lotus3: { zemin: ['#364644', '#475c59', '#2c3a38'], orta: '#3e514d', islem: '#c3cec8', golge: '#7f9a90', isik: '#76c2a2', desen: 'lotusAcik', kenar: ['elmas', '#8fb8a6', '#141a19'], flok: ['#4a615c', '#8fb8a6'], flama: 0x76c2a2 },
  lotus4: { zemin: ['#252f31', '#354545', '#1d2627'], orta: '#2b3839', islem: '#dde3dc', golge: '#8fa79d', isik: '#c9ae67', desen: 'lotusTac', kenar: ['elmas', '#c9ae67', '#0e1213'], flok: ['#384848', '#c9ae67'], flama: 0xc9ae67 },
  kizil1: { zemin: ['#96604f', '#a97564', '#885546'], orta: '#a16957', islem: '#e3d5b7', isik: '#33211c', desen: 'pala', kenar: ['dis', '#e3d5b7', '#33211c'], flok: ['#a46c5a', '#e3d5b7'], flama: 0x33211c },
  kizil2: { zemin: ['#774239', '#8e5247', '#683930'], orta: '#824b43', islem: '#2a1c19', isik: '#c98f3f', kemik: '#e3d5b7', golge: '#b7a37f', desen: 'boga', kenar: ['dis', '#c98f3f', '#2a1c19'], flok: ['#895146', '#c98f3f'], flama: 0xc98f3f },
  kizil3: { zemin: ['#48332e', '#5f443d', '#3d2a26'], orta: '#523a35', islem: '#a2432e', isik: '#d9a94f', kemik: '#e9dcc0', golge: '#bfae8b', desen: 'sancakboga', kenar: ['dis', '#d9a94f', '#7a2f20'], flok: ['#644b44', '#d9a94f'], flama: 0xa2432e },
  // Donmuş Kuzey: buz, çelik, kuzey ışığı
  akinci: { zemin: ['#a9bbc6', '#c2d1d9', '#9cafbb'], orta: '#b5c6cf', islem: '#e9eef0', golge: '#7f98a8', isik: '#d39a3a', desen: 'baykus', kenar: ['dalga', '#e9eef0', '#3f5a6b'], flok: ['#b5c6cf', '#3f5a6b'], flama: 0x3f5a6b, konturKoyu: '#3f5a6b' },
  muhafiz: { zemin: ['#3f647c', '#527c97', '#36566b'], orta: '#497088', islem: '#dbe7ec', golge: '#8fb4c6', isik: '#8fd6e6', desen: 'kristal', kenar: ['dalga', '#dbe7ec', '#22343f'], flok: ['#527b94', '#dbe7ec'], flama: 0xdbe7ec },
  // Santorini: kireç beyazı, Ege mavisi, güneş altını
  gozcu: { zemin: ['#dcd3bf', '#e8e0cf', '#d2c8b2'], orta: '#e0d8c5', islem: '#2b6796', isik: '#d3a95a', desen: 'yunus', kenar: ['dalga', '#e8e0cf', '#2b6796'], flok: ['#e0d8c5', '#2b6796'], flama: 0x2b6796 },
  egefirkateyn: { zemin: ['#d9cfba', '#e6ddca', '#cec4ad'], orta: '#ddd4c0', islem: '#1f4f7a', isik: '#cf9f4e', desen: 'ahtapot', kenar: ['dalga', '#e6ddca', '#1f4f7a'], flok: ['#ddd4c0', '#1f4f7a'], flama: 0x1f4f7a },
  egekalyon: { zemin: ['#335f85', '#42759e', '#2c5374'], orta: '#3a6991', islem: '#ebe3d0', isik: '#d6a850', desen: 'yaba', kenar: ['dalga', '#ebe3d0', '#1b4164'], flok: ['#417298', '#ebe3d0'], flama: 0xd6a850 },
  // Abisin Laneti: çevre karanlık olduğu için bez açık; tek ışık abis camgöbeği
  zincirli: { zemin: ['#8fa3a3', '#a7baba', '#829696'], orta: '#9aadad', islem: '#12262c', isik: '#2f8f92', desen: 'zincirliCapa', kenar: ['zincir', '#a7baba', '#16303a'], flok: ['#9aadad', '#16303a'], flama: 0x2f8f92 },
  batikcan: { zemin: ['#b3ad97', '#c6c0aa', '#a59f89'], orta: '#bcb6a0', islem: '#1b3036', isik: '#3aa6a4', desen: 'can', kenar: ['zincir', '#c6c0aa', '#1b3036'], flok: ['#bcb6a0', '#1b3036'], flama: 0x3aa6a4 },
  yarimtac: { zemin: ['#3d6873', '#50838d', '#355b65'], orta: '#46757f', islem: '#e4dcc2', golge: '#c0b590', isik: '#7fe9ea', desen: 'yarimTac', kenar: ['zincir', '#e4dcc2', '#14272d'], flok: ['#50828d', '#e4dcc2'], flama: 0xe4dcc2 },
  // Endülüs: kayısı bez, yaprak yeşili, portakal · kobalt, kireçtaşı
  hesperia: { zemin: ['#d3ab86', '#e1be9b', '#c79d78'], orta: '#d9b491', islem: '#2e4a36', isik: '#cc6a22', parlak: 'rgba(255,226,170,.75)', desen: 'altinElma', kenar: ['yildiz', '#ecd6b4', '#2c4f7e'], flok: ['#d9b491', '#2c4f7e'], flama: 0x2c4f7e },
  sutun: { zemin: ['#29496f', '#375c88', '#223e60'], orta: '#30527c', islem: '#e6d6b4', isik: '#d98a35', desen: 'sutunlar', kenar: ['yildiz', '#e6d6b4', '#8c3b28'], flok: ['#3a5f8a', '#e6d6b4'], flama: 0xd98a35 },
  // Mısır: altın kum, turkuaz, kızıl
  skarabe: { zemin: ['#d3b47c', '#e2c692', '#c6a56c'], orta: '#dabd87', islem: '#176b69', isik: '#c08a2e', kirmizi: '#a63f28', desen: 'skarabe', kenar: ['blok', '#ead6a8', '#176b69'], flok: ['#dabd87', '#176b69'], flama: 0xa63f28 },
  kobra: { zemin: ['#24807c', '#319690', '#1e6e6b'], orta: '#2a8a85', islem: '#ecd9a6', isik: '#c4943a', kirmizi: '#8e3524', desen: 'kobra', kenar: ['blok', '#ecd9a6', '#1b3558'], flok: ['#359690', '#ecd9a6'], flama: 0xecd9a6 },
  // Batı Afrika: laterit, baobab · çivit, altın kumaş
  baobab: { zemin: ['#a9502f', '#bd6240', '#9a4629'], orta: '#b35938', islem: '#2a1c18', isik: '#e0a844', yaprak: '#46542b', acikYaprak: '#7f8a44', desen: 'baobab', kenar: ['kente', '#e8d3a2', '#1f1a1c'], flok: ['#b86040', '#e8d3a2'], flama: 0xe0a844 },
  anansi: { zemin: ['#28336b', '#354284', '#212a5b'], orta: '#2e3a77', islem: '#dfa63c', isik: '#efd9a0', kirmizi: '#b4482a', koyu: '#17191f', ag: 'rgba(226,216,190,.34)', desen: 'anansi', kenar: ['kente', '#dfa63c', '#17191f'], flok: ['#3b4888', '#dfa63c'], flama: 0xb4482a },
  // Sibirya: kızılcık, karaçam altını · huş kabuğu, kütük
  ateskusu: { zemin: ['#78303a', '#8e3e48', '#692932'], orta: '#833741', islem: '#dba545', isik: '#f0d79c', desen: 'atesKusu', kenar: ['dis', '#e6d9bc', '#2f2a2c'], flok: ['#8b3f49', '#e6d9bc'], flama: 0xdba545 },
  mamut: { zemin: ['#cfc4aa', '#ded5be', '#c2b699'], orta: '#d7cdb5', islem: '#43332b', golge: '#86705d', isik: '#cb8a2b', goz: '#8a2f35', desen: 'mamut', kenar: ['dis', '#e6dcc4', '#5a2229'], flok: ['#d7cdb5', '#5a2229'], flama: 0xcb8a2b },
  // Kanada: gece mürekkebi, hasat ayı · akçaağaç, kemik
  kano: { zemin: ['#2b4b60', '#386077', '#234052'], orta: '#325670', islem: '#d9c49a', isik: '#e2ab4a', koyu: '#16242c', cam: '#22433f', desen: 'kano', kenar: ['dikis', '#e4cf9f', '#8d3322'], flok: ['#3c647b', '#e4cf9f'], flama: 0xc0501f },
  vendigo: { zemin: ['#ad4d1f', '#c4612c', '#9c431a'], orta: '#ba5726', islem: '#eadcbd', golge: '#b09472', isik: '#edb23d', koyu: '#2a1a14', desen: 'vendigo', kenar: ['dikis', '#eadcbd', '#1c3a3c'], flok: ['#bd5d2c', '#eadcbd'], flama: 0xeadcbd },
  // Muson: altın saz, alev ağacı · yağmur ormanı yeşili
  kris: { zemin: ['#cdb57e', '#dcc795', '#bfa66e'], orta: '#d4be89', islem: '#1f5239', isik: '#cf5526', krem: '#f3e4b4', celik: '#39444a', desen: 'kris', kenar: ['baski', '#efe0b2', '#1f5239'], flok: ['#d4be89', '#1f5239'], flama: 0xcf5526 },
  kaplan: { zemin: ['#22573d', '#2f6d4e', '#1c4a33'], orta: '#28634a', islem: '#dd8a34', isik: '#e9d36a', krem: '#f0e2bd', koyu: '#1d1b18', burun: '#a84c44', desen: 'kaplan', kenar: ['baski', '#e3c987', '#1d1b18'], flok: ['#327254', '#e3c987'], flama: 0xe3c987 },
  // Japonya: kiraz çiçeği, fildişi · gece çividi, kiraz kızılı
  kitsune: { zemin: ['#c98d99', '#dba4ae', '#bd7f8c'], orta: '#d299a4', islem: '#f0e5d8', golge: '#c0a49c', isik: '#a5304e', koyu: '#33262c', desen: 'kitsune', kenar: ['pul', '#f0e5d8', '#7c2a40'], flok: ['#d299a4', '#7c2a40'], flama: 0x7c2a40 },
  oni: { zemin: ['#333a4b', '#434c60', '#2b3140'], orta: '#3a4254', islem: '#b53a57', golge: '#7a2239', kemik: '#ece0cb', isik: '#e3b34d', koyu: '#15161c', desen: 'oni', kenar: ['pul', '#e6b4bf', '#191b23'], flok: ['#485165', '#e6b4bf'], flama: 0xe6b4bf },
  // Avustralya: mercan, gece safiri · kızıl kaya, ağaç kabuğu gümüşü
  vatoz: { zemin: ['#cc7f6a', '#dd9681', '#bf725e'], orta: '#d58b76', islem: '#1d3a52', golge: '#4c7389', krem: '#f2e4cd', isik: '#f0d3a8', desen: 'vatoz', kenar: ['dalga', '#f2e4cd', '#1d3a52'], flok: ['#d58b76', '#1d3a52'], flama: 0x1d3a52 },
  timsah: { zemin: ['#8f3b25', '#a64c33', '#82331f'], orta: '#9b432b', islem: '#e2d3b4', golge: '#2b4450', krem: '#fff0d2', isik: '#c56f2a', desen: 'timsah', kenar: ['dalga', '#e4d6bb', '#23313a'], flok: ['#a24b33', '#e4d6bb'], flama: 0xe4d6bb }
};

const depo = new Map();
const tuval = () => { const c = document.createElement('canvas'); c.width = c.height = W; return c; };
export function aileYelkenResmi(ad) {
  if (depo.has(ad)) return depo.get(ad);
  const r = AILE_YELKEN[ad], c = tuval(), g = c.getContext('2d'); kumas(g, r.zemin, 91);
  if (r.desen) { g.save(); if (r.latin) { g.translate(W * .665, W * .635); g.scale(.50, .50); g.translate(-W / 2, -W * .49); } DESEN[r.desen](g, r); g.restore(); kenarSus(g, ...r.kenar, r.latin ? LATIN_YOL : KARE_YOL); if (!r.latin) { g.fillStyle = r.kenar[2]; g.fillRect(0, 0, W, 22); } } else { r.ciz(g, r); orgu(g, ...r.bordur); }
  dikis(g, 37);
  const f = document.createElement('canvas'); f.width = f.height = 256; const q = f.getContext('2d'); // u: kenara uzaklık, v: yükseklik
  q.fillStyle = r.flok[0]; q.fillRect(0, 0, 256, 256); for (let i = 1; i < 9; i++) { q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(0, i * 28, 256, 1.5); } q.fillStyle = r.flok[1]; q.fillRect(0, 0, 14, 256); q.fillRect(22, 0, 4, 256);
  const tex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const s = { kare: tex(c), flok: tex(f), flama: r.flama, yuz: r.yuz }; depo.set(ad, s); return s;
}
