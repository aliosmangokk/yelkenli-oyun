// NPC aile yelkenlerinin işlemeleri: 1024'lük tuvale çizilir, bütün yelkeni kaplar. Doku dosyası yoktur.
// r: { orta: bezin orta tonu (oyma çizgisi), islem: asıl işleme, isik: tek vurgu, koyu/parlak: isteğe bağlı }
const PI = Math.PI, TAU = PI * 2;
const rastgele = t => () => (t = t * 16807 % 2147483647) / 2147483647;
const P = d => new Path2D(d);
const daire = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
// Oyma: önce bez renginde kalın kontur, sonra dolgu; üst üste binen parçalar birbirinden ayrılır
const oyma = (g, r, p, renk = r.islem, kal = 14) => { g.lineJoin = 'round'; g.lineWidth = kal; g.strokeStyle = r.orta; g.stroke(p); g.fillStyle = renk; g.fill(p); };
const cizgi = (g, d, renk, kal) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = renk; g.lineWidth = kal; g.stroke(typeof d === 'string' ? P(d) : d); };
const ayna = (g, f) => { f(1); g.save(); g.translate(1024, 0); g.scale(-1, 1); f(-1); g.restore(); };
const don = (g, x, y, n, f, bas = 0) => { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(bas + i * TAU / n); f(i); g.restore(); } };
// Yaprak: (0,0)'dan yukarı uzanan sivri uçlu dilim
const yaprak = (L, w, sivri = .62) => P(`M0 0 C${w} ${-L * .22} ${w * 1.05} ${-L * sivri} 0 ${-L} C${-w * 1.05} ${-L * sivri} ${-w} ${-L * .22} 0 0 Z`);
const tuy = (g, r, x, y, a, L, w, renk = r.islem) => { g.save(); g.translate(x, y); g.rotate(a); oyma(g, r, yaprak(L, w, .8), renk, 9); cizgi(g, `M0 ${-L * .12} L0 ${-L * .86}`, r.orta, 3); g.restore(); };
// Kanat: omuzdan açılan iki sıra tüy + örtü tüyleri. a0..a1: ilk ve son tüyün açısı
function kanat(g, r, x, y, { a0, a1, n = 10, L = 330, w = 30, dx = 150, dy = -40, kis = .45, renk = r.islem, renk2 = renk }) {
  for (const [k, c, m] of [[1, renk, n], [.62, renk2, n - 1], [.34, renk, n - 3]]) for (let i = 0; i < m; i++) { const t = i / (m - 1); tuy(g, r, x + dx * (1 - t) * (k * .4 + .6), y + dy * Math.sin((1 - t) * PI * .5), a0 + (a1 - a0) * t, L * k * (1 - kis * t), w * (.75 + .25 * k), c); }
}
const dalgalar = (g, renk, y0, n, kal, gen = 128, yuk = 34) => { for (let k = 0; k < n; k++) { let d = ''; for (let x = -gen; x < 1024 + gen; x += gen) { const s = x + (k % 2) * gen / 2, y = y0 + k * 46; d += `M${s} ${y} C${s + gen * .3} ${y - yuk * 1.6} ${s + gen * .78} ${y - yuk * 1.3} ${s + gen * .72} ${y - yuk * .25} C${s + gen * .66} ${y + 4} ${s + gen * .5} ${y - yuk * .3} ${s + gen * .58} ${y - yuk * .62} M${s + gen * .5} ${y} L${s + gen} ${y}`; } cizgi(g, d, renk, kal); } };

// ---- Baharat ----
function badem(g, r) { // baskı kumaşın iri badem motifi
  const D = 'M520 948 C300 950 168 790 214 604 C252 452 420 404 470 262 C500 172 452 112 366 128 C500 18 668 92 672 256 C674 392 792 440 830 596 C876 790 742 946 520 948 Z';
  for (const [k, c] of [[1, r.islem], [.86, r.orta], [.80, r.isik], [.66, r.orta], [.60, r.islem]]) { g.save(); g.translate(522, 640); g.scale(k, k); g.translate(-522, -640); g.fillStyle = c; g.fill(P(D)); g.restore(); }
  don(g, 522, 700, 8, i => { oyma(g, r, yaprak(150, 34), i % 2 ? r.isik : r.orta, 5); }); g.fillStyle = r.islem; daire(g, 522, 700, 40); g.fill(); g.fillStyle = r.isik; daire(g, 522, 700, 20); g.fill();
  for (let i = 0; i < 5; i++) { g.fillStyle = r.orta; daire(g, 556 - i * 6, 500 - i * 52, 20 - i * 2.4); g.fill(); }
  ayna(g, () => { g.save(); g.translate(150, 300); g.rotate(-.5); for (const a of [-.9, -.3, .3, .9]) { g.save(); g.rotate(a); g.fillStyle = r.islem; g.fill(yaprak(120, 26)); g.restore(); } g.restore(); });
}
function anason(g, r) { // yıldız anason: sekiz kapsül, içinde birer tohum
  don(g, 512, 500, 32, i => { g.fillStyle = i % 2 ? r.islem : r.isik; g.translate(0, -396); g.fill(yaprak(58, 17)); });
  for (const R of [392, 374]) { g.lineWidth = R > 380 ? 9 : 4; g.strokeStyle = r.islem; daire(g, 512, 500, R); g.stroke(); }
  don(g, 512, 500, 8, () => { oyma(g, r, P('M0 -40 C74 -92 96 -196 0 -352 C-96 -196 -74 -92 0 -40 Z'), r.islem, 12); g.fillStyle = r.orta; g.fill(P('M0 -84 C38 -124 48 -196 0 -300 C-48 -196 -38 -124 0 -84 Z')); g.fillStyle = r.isik; g.beginPath(); g.ellipse(0, -172, 21, 44, 0, 0, TAU); g.fill(); });
  don(g, 512, 500, 8, () => { g.translate(0, -262); g.fillStyle = r.islem; g.fill(yaprak(84, 15)); }, PI / 8);
  oyma(g, r, (() => { const p = new Path2D(); p.arc(512, 500, 58, 0, TAU); return p; })(), r.islem, 10); g.fillStyle = r.isik; daire(g, 512, 500, 26); g.fill();
}
function kuzgun(g, r) { // Gurab: iki kanadı yelkenin iki ucuna açılan kuzgun
  ayna(g, () => kanat(g, r, 520, 440, { a0: 1.06, a1: 2.72, n: 11, L: 450, w: 32, dx: 130, dy: -96, kis: .42, renk2: r.isik }));
  for (let i = -3; i <= 3; i++) tuy(g, r, 512 + i * 16, 690, PI + i * -.14, 268 - Math.abs(i) * 18, 25);
  oyma(g, r, P('M512 214 C574 214 604 262 596 318 C590 366 622 420 620 520 C618 640 572 740 512 780 C452 740 406 640 404 520 C402 420 434 366 428 318 C420 262 450 214 512 214 Z'));
  oyma(g, r, P('M500 178 C566 168 616 204 618 262 C666 270 716 296 752 340 C700 336 654 334 612 336 C582 372 524 380 484 356 C436 326 432 192 500 178 Z')); // başı yana dönük, ağır gaga
  cizgi(g, 'M620 300 C664 306 704 318 740 336', r.orta, 5); g.fillStyle = r.isik; daire(g, 566, 252, 15); g.fill(); g.fillStyle = r.orta; daire(g, 569, 252, 6); g.fill();
  for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) cizgi(g, `M${512 + i * 34 - 14} ${430 + j * 56 + (i % 2) * 20} q14 26 28 0`, r.orta, 5);
}
function usturlap(g, r) { // Süheyl: yön yıldızı, çevresinde usturlap halkaları
  for (const [R, k] of [[424, 12], [400, 4], [322, 4], [304, 9]]) { g.lineWidth = k; g.strokeStyle = r.islem; daire(g, 512, 500, R); g.stroke(); }
  don(g, 512, 500, 72, i => cizgi(g, `M0 -396 L0 ${i % 6 ? -376 : -330}`, r.islem, i % 6 ? 4 : 9)); don(g, 512, 500, 12, i => { g.translate(0, -350); g.fillStyle = r.isik; g.beginPath(); g.arc(0, 0, i % 3 ? 9 : 15, 0, TAU); g.fill(); }, PI / 12);
  const kol = (L, w, a, c1, c2) => don(g, 512, 500, 8, () => { g.lineWidth = 9; g.strokeStyle = r.orta; const s = P(`M0 0 L${w} ${-w * 1.35} L0 ${-L} Z`), t = P(`M0 0 L${-w} ${-w * 1.35} L0 ${-L} Z`); g.stroke(s); g.stroke(t); g.fillStyle = c1; g.fill(s); g.fillStyle = c2; g.fill(t); }, a);
  kol(212, 40, PI / 8, r.koyu, r.islem); g.save(); kol(296, 58, 0, r.islem, r.isik); g.restore();
  don(g, 512, 500, 4, () => { const s = P('M0 0 L64 -84 L0 -470 Z'), t = P('M0 0 L-64 -84 L0 -470 Z'); g.lineWidth = 10; g.strokeStyle = r.orta; g.stroke(s); g.stroke(t); g.fillStyle = r.islem; g.fill(s); g.fillStyle = r.isik; g.fill(t); });
  g.fillStyle = r.orta; daire(g, 512, 500, 52); g.fill(); g.fillStyle = r.isik; daire(g, 512, 500, 36); g.fill();
}

// ---- Fırtına Kıyısı ----
function yama(g, r, x, y, w, h, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = r.yama; g.fillRect(-w / 2, -h / 2, w, h); g.setLineDash([15, 11]); g.lineWidth = 5; g.strokeStyle = r.islem; g.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24); g.setLineDash([]); g.restore(); }
const CAPA = 'M476 250 L548 250 L548 330 L664 330 L664 392 L548 392 L548 768 C640 752 706 694 726 610 L672 628 L772 480 L846 640 L794 622 C772 782 668 880 512 912 C356 880 252 782 230 622 L178 640 L252 480 L352 628 L298 610 C318 694 384 752 476 768 L476 392 L360 392 L360 330 L476 330 Z';
function capa(g, r) { // yaralı çapa: kolu çatlak, halatı kopuk; bez yamalı
  yama(g, r, 250, 280, 230, 190, -.12); yama(g, r, 800, 800, 220, 170, .10); yama(g, r, 792, 232, 150, 150, .2);
  cizgi(g, 'M540 176 C700 90 860 190 800 330 C750 450 620 420 560 520 C500 620 380 560 330 660', r.orta, 40); cizgi(g, 'M540 176 C700 90 860 190 800 330 C750 450 620 420 560 520 C500 620 380 560 330 660', r.isik, 24);
  oyma(g, r, P(CAPA), r.islem, 18); g.lineWidth = 34; g.strokeStyle = r.islem; daire(g, 512, 190, 58); g.stroke();
  cizgi(g, 'M700 742 L744 706 L722 690 L776 652', r.orta, 11); cizgi(g, 'M512 420 L512 850 M330 740 C390 812 440 846 512 868', r.orta, 5);
}
function siren(g, r) { // fenerin önünde dalgadan yükselen siren kuyruğu
  g.fillStyle = r.isik; daire(g, 512, 420, 318); g.fill(); don(g, 512, 420, 28, i => { g.fillStyle = r.isik; g.translate(0, -340); g.fill(yaprak(i % 2 ? 56 : 92, 11)); });
  g.lineWidth = 6; g.strokeStyle = r.orta; for (const R of [286, 268]) { daire(g, 512, 420, R); g.stroke(); }
  oyma(g, r, P('M512 372 C470 250 330 214 116 118 C150 268 250 392 420 432 C452 440 470 466 474 504 C478 640 420 760 330 900 L694 900 C604 760 546 640 550 504 C554 466 572 440 604 432 C774 392 874 268 908 118 C694 214 554 250 512 372 Z'), r.islem, 18);
  ayna(g, () => { for (const d of ['M486 420 C420 350 300 300 168 180', 'M462 432 C380 390 280 330 196 246', 'M494 400 C450 320 350 264 214 176']) cizgi(g, d, r.orta, 6); });
  for (let j = 0; j < 9; j++) { const y = 520 + j * 40, w = 24 + j * j * 2.3; for (let i = 0, n = 2 + j; i < n; i++) { const x = 512 + (i - (n - 1) / 2) * (w * 2 / n + 14); cizgi(g, `M${x - 15} ${y} q15 26 30 0`, r.orta, 5); } }
  g.fillStyle = r.orta; g.fillRect(0, 868, 1024, 160); dalgalar(g, r.islem, 886, 4, 11, 146, 44);
}
const KAFA = 'M512 214 C668 214 762 316 758 446 C756 510 734 548 716 578 C704 600 712 628 700 652 C684 682 640 676 624 694 C612 712 618 764 604 788 C580 820 444 820 420 788 C406 764 412 712 400 694 C384 676 340 682 324 652 C312 628 320 600 308 578 C290 548 268 510 266 446 C262 316 356 214 512 214 Z';
function kafa(g, r) {
  oyma(g, r, P(KAFA), r.islem, 20); g.fillStyle = r.orta;
  ayna(g, () => { g.fill(P('M470 520 C452 456 374 436 330 474 C310 540 350 590 410 584 C446 580 470 556 470 520 Z')); }); g.fill(P('M512 560 C530 590 548 622 536 638 C524 648 516 634 512 624 C508 634 500 648 488 638 C476 622 494 590 512 560 Z'));
  cizgi(g, 'M424 716 L600 716 M452 690 L452 784 M482 694 L482 796 M512 696 L512 800 M542 694 L542 796 M572 690 L572 784', r.orta, 8); cizgi(g, 'M600 230 L574 300 L618 340 L590 400', r.orta, 8);
}
function dumen(g, r) { // enkazın dümeni ve kurukafa
  don(g, 512, 500, 8, () => { oyma(g, r, P('M-19 -190 L19 -190 L17 -396 C36 -412 34 -452 14 -468 C22 -486 0 -506 0 -506 C0 -506 -22 -486 -14 -468 C-34 -452 -36 -412 -17 -396 Z'), r.demir, 10); }, PI / 8);
  for (const [R, k, c] of [[330, 62, r.orta], [330, 46, r.demir], [330, 6, r.orta], [212, 30, r.demir]]) { g.lineWidth = k; g.strokeStyle = c; daire(g, 512, 500, R); g.stroke(); }
  don(g, 512, 500, 16, () => { g.fillStyle = r.isik; g.beginPath(); g.arc(0, -330, 9, 0, TAU); g.fill(); }); g.save(); g.translate(512, 500); g.scale(.86, .86); g.translate(-512, -516); kafa(g, r); g.restore();
}
function fener(g, r) { // sahte ışık: kayanın üstündeki fener kulesi
  for (const s of [-1, 1]) { const z = g.createLinearGradient(512, 300, 512 + s * 520, 420); z.addColorStop(0, r.isik); z.addColorStop(1, 'rgba(201,160,82,.10)'); g.fillStyle = z; g.fill(P(`M512 262 L${512 + s * 560} 190 L${512 + s * 560} 560 L512 338 Z`)); } // iki yana dönen tek ışık hüzmesi
  don(g, 512, 300, 16, i => { g.fillStyle = r.isik; g.translate(0, -150); g.fill(yaprak(i % 2 ? 30 : 54, 7)); });
  g.fillStyle = r.orta; daire(g, 512, 300, 134); g.fill(); g.fillStyle = r.isik; daire(g, 512, 300, 112); g.fill();
  oyma(g, r, P('M460 398 L564 398 L614 800 L410 800 Z'), r.islem, 18); for (let i = 0; i < 4; i++) { g.fillStyle = r.orta; g.fill(P(`M${452 - i * 12} ${462 + i * 84} L${572 + i * 12} ${440 + i * 84} L${577 + i * 12} ${478 + i * 84} L${447 - i * 12} ${500 + i * 84} Z`)); }
  oyma(g, r, P('M430 372 L594 372 L594 404 L430 404 Z')); oyma(g, r, P('M462 236 L562 236 L562 372 L462 372 Z'), r.isik, 12); cizgi(g, 'M462 236 L462 372 M495 236 L495 372 M529 236 L529 372 M562 236 L562 372', r.islem, 10); oyma(g, r, P('M444 240 L512 156 L580 240 Z')); cizgi(g, 'M512 160 L512 112', r.islem, 12);
  oyma(g, r, P('M96 1010 L170 880 L262 900 L330 806 L420 790 L604 790 L690 812 L760 892 L856 876 L930 1010 Z'), r.islem, 16); cizgi(g, 'M330 830 L300 930 M470 820 L440 960 M600 820 L650 950 M760 910 L740 990', r.orta, 6);
}

// ---- Penglai ----
function dag(g, r) { // çok soluk mürekkep dağları: üç ailenin de zemininde
  const rn = rastgele(19); for (let k = 0; k < 3; k++) { const y = 700 + k * 92; let d = `M0 1024 L0 ${y + 40}`; for (let x = 0; x <= 1024; x += 64) d += ` Q${x + 18} ${y - 20 - rn() * (190 - k * 46)} ${x + 64} ${y + 20 + rn() * 34}`; g.save(); const z = g.createLinearGradient(0, y - 180, 0, y + 150); z.addColorStop(0, r.murekkep); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.globalAlpha = .34 + k * .12; g.fill(P(d + ' L1024 1024 Z')); g.restore(); }
}
function ejder(g, r) { // sel ejderi: gövdesi yelkeni sarar
  dag(g, r); const N = 150, Q = [], f = t => { const a = -2.5 + t * 7.9, R = 330 - t * 190; return [512 + Math.cos(a) * R * 1.06, 520 + Math.sin(a) * R]; };
  for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = f(t), [x2, y2] = f(t + .004), L = Math.hypot(x2 - x, y2 - y); Q.push([x, y, -(y2 - y) / L, (x2 - x) / L, 8 + 44 * Math.pow(Math.sin(PI * Math.min(1, .06 + t * .74)), .8) * (t < .1 ? .4 + t * 6 : 1)]); }
  for (let i = 4; i < N - 8; i += 3) { const [x, y, nx, ny, w] = Q[i]; g.fillStyle = r.isik; g.fill(P(`M${x - nx * w * .8} ${y - ny * w * .8} L${x - nx * (w + 34) - ny * 16} ${y - ny * (w + 34) + nx * 16} L${Q[i + 3][0] - nx * w * .8} ${Q[i + 3][1] - ny * w * .8} Z`)); }
  let d = ''; Q.forEach(([x, y, nx, ny, w], i) => { d += `${i ? 'L' : 'M'}${x + nx * w} ${y + ny * w} `; }); [...Q].reverse().forEach(([x, y, nx, ny, w]) => { d += `L${x - nx * w} ${y - ny * w} `; }); oyma(g, r, P(d + 'Z'), r.islem, 18);
  for (let i = 6; i < N - 6; i += 4) { const [x, y, nx, ny, w] = Q[i]; for (const k of [-.55, 0, .55]) { g.beginPath(); g.arc(x + nx * w * k, y + ny * w * k, w * .30, Math.atan2(nx, -ny) - .3, Math.atan2(nx, -ny) + PI - .3); g.lineWidth = 4.5; g.strokeStyle = r.orta; g.stroke(); } }
  // baş: içte, sağa bakar
  g.save(); g.translate(486, 512); g.scale(1.12, 1.12); cizgi(g, 'M-60 -40 C-130 -110 -190 -100 -214 -160 M-40 -56 C-80 -140 -140 -160 -140 -214', r.orta, 32); cizgi(g, 'M-60 -40 C-130 -110 -190 -100 -214 -160 M-40 -56 C-80 -140 -140 -160 -140 -214', r.isik, 17);
  oyma(g, r, P('M-92 6 C-90 -62 -28 -88 34 -74 C60 -92 92 -84 100 -58 C142 -50 184 -34 200 -6 C188 16 156 18 122 14 C140 32 166 36 182 30 C168 66 116 74 74 58 C20 86 -88 80 -92 6 Z'), r.islem, 14);
  cizgi(g, 'M40 24 C84 10 120 14 150 10', r.orta, 7); g.fillStyle = r.isik; daire(g, 48, -30, 14); g.fill(); g.fillStyle = r.orta; daire(g, 52, -30, 6); g.fill(); cizgi(g, 'M176 -20 C230 -60 210 -130 270 -150 M170 6 C240 20 250 90 320 84', r.islem, 9); g.restore();
}
function kaplumbaga(g, r) { // Bixi: sırtı kale gibi altıgen levhalı ejder kaplumbağa
  dag(g, r); ayna(g, () => { oyma(g, r, P('M330 330 C240 250 150 260 96 336 C140 350 160 392 206 430 C250 460 300 430 330 400 Z'), r.islem, 16); oyma(g, r, P('M320 700 C250 730 190 800 186 888 C250 880 330 850 378 780 Z'), r.islem, 16); for (const d of ['M130 340 C180 340 220 360 260 392', 'M218 860 C240 810 280 770 330 748']) cizgi(g, d, r.orta, 6); });
  oyma(g, r, P('M512 800 C540 860 536 920 512 978 C488 920 484 860 512 800 Z'), r.islem, 14);
  oyma(g, r, P('M512 60 C568 60 600 104 594 156 C590 206 566 240 566 290 L458 290 C458 240 434 206 430 156 C424 104 456 60 512 60 Z'), r.islem, 16); ayna(g, () => { cizgi(g, 'M470 96 C430 40 380 40 352 8', r.islem, 17); g.fillStyle = r.isik; daire(g, 476, 128, 12); g.fill(); }); cizgi(g, 'M486 180 Q512 200 538 180', r.orta, 6);
  g.save(); g.translate(512, 540); g.scale(1, 1.06); g.fillStyle = r.orta; daire(g, 0, 0, 308); g.fill(); g.fillStyle = r.islem; daire(g, 0, 0, 292); g.fill(); g.beginPath(); g.arc(0, 0, 250, 0, TAU); g.clip();
  g.fillStyle = r.orta; g.fillRect(-300, -300, 600, 600); const h = 92; for (let q = -4; q <= 4; q++) for (let s = -4; s <= 4; s++) { const x = h * 1.5 * q, y = h * Math.sqrt(3) * (s + q / 2); for (const [k, c] of [[.92, r.islem], [.70, r.orta], [.60, r.isik], [.40, r.islem]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(i * PI / 3) * h * k, y + Math.sin(i * PI / 3) * h * k); g.fill(); } } g.restore();
  don(g, 512, 540, 24, () => { g.fillStyle = r.orta; g.beginPath(); g.arc(0, -284, 7, 0, TAU); g.fill(); });
}
function turna(g, r) { // ölümsüzlerin adasına yol gösteren turna, ardında sabah güneşi
  dag(g, r); g.fillStyle = r.isik; daire(g, 512, 400, 250); g.fill(); g.lineWidth = 5; g.strokeStyle = r.isik; daire(g, 512, 400, 270); g.stroke();
  for (const s of [-1, 1]) { cizgi(g, `M${512 + s * 12} 720 L${512 + s * 26} 960`, r.orta, 22); cizgi(g, `M${512 + s * 12} 720 L${512 + s * 26} 960`, r.islem, 10); }
  ayna(g, () => kanat(g, r, 520, 500, { a0: .62, a1: 2.30, n: 12, L: 500, w: 31, dx: 96, dy: -60, kis: .52, renk: r.islem, renk2: r.ak }));
  for (let i = -3; i <= 3; i++) tuy(g, r, 512 + i * 15, 660, PI + i * -.17, 190, 24);
  oyma(g, r, P('M512 400 C568 440 590 530 570 620 C560 690 536 730 512 748 C488 730 464 690 454 620 C434 530 456 440 512 400 Z'), r.ak, 14);
  cizgi(g, 'M512 470 C540 400 470 350 480 280 C486 236 506 214 520 190', r.orta, 60); cizgi(g, 'M512 470 C540 400 470 350 480 280 C486 236 506 214 520 190', r.islem, 42);
  oyma(g, r, P('M494 150 C526 128 562 144 566 176 C614 176 662 188 706 212 C656 216 606 214 560 208 C534 226 500 214 490 190 Z'), r.islem, 10); g.fillStyle = r.taç || r.isik; g.fill(P('M498 148 C520 128 548 134 560 152 C540 158 518 160 498 148 Z')); g.fillStyle = r.orta; daire(g, 544, 176, 6); g.fill();
}

// ---- Unutulmuşlar ----
const lotus = (acik, taç) => (g, r) => { // acik: yan yaprak sayısı; kademe büyüdükçe çiçek açılır
  const cx = 512, cy = 700; if (taç) { don(g, cx, 470, 40, i => { g.fillStyle = r.isik; g.translate(0, -372); g.fill(yaprak(i % 2 ? 40 : 76, 9)); }); for (const [R, k] of [[368, 9], [350, 4]]) { g.lineWidth = k; g.strokeStyle = r.isik; daire(g, cx, 470, R); g.stroke(); } }
  const dilim = (a, L, w, c) => { g.save(); g.translate(cx, cy); g.rotate(a); oyma(g, r, yaprak(L, w, .56), c, 15); cizgi(g, `M0 ${-L * .1} L0 ${-L * .84} M0 ${-L * .2} C${w * .4} ${-L * .4} ${w * .4} ${-L * .6} ${w * .12} ${-L * .8} M0 ${-L * .2} C${-w * .4} ${-L * .4} ${-w * .4} ${-L * .6} ${-w * .12} ${-L * .8}`, r.orta, 4); g.restore(); };
  for (let i = acik; i >= 1; i--) for (const s of [-1, 1]) dilim(s * i * (1.45 / acik), 540 - i * (150 / acik), 96, i % 2 ? r.islem : r.golge);
  dilim(0, 560, 104, r.islem); for (const s of [-1, 1]) dilim(s * .30, 380, 82, r.golge); for (const s of [-1, 1]) dilim(s * .62, 300, 72, r.islem); dilim(0, 360, 88, r.islem);
  g.save(); g.translate(cx, cy - 116); g.fillStyle = r.orta; g.beginPath(); g.ellipse(0, 0, 74, 34, 0, 0, TAU); g.fill(); g.fillStyle = r.isik; g.beginPath(); g.ellipse(0, 0, 58, 24, 0, 0, TAU); g.fill(); g.restore();
  ayna(g, () => { oyma(g, r, P('M512 760 C420 700 300 710 170 800 C290 850 420 840 512 790 Z'), r.golge, 12); cizgi(g, 'M480 772 C400 752 310 764 226 796', r.orta, 5); }); for (const [y, w] of [[868, 250], [908, 180], [944, 110]]) cizgi(g, `M${512 - w} ${y} Q512 ${y + 26} ${512 + w} ${y}`, r.islem, 9);
};
const PALA = 'M-34 330 L34 330 L30 206 L88 196 L88 168 L26 172 C40 40 130 -120 60 -400 C30 -300 -60 -180 -26 172 L-88 168 L-88 196 L-30 206 Z';
function pala(g, r) { // çapraz palalar
  for (const s of [-1, 1]) { g.save(); g.translate(512, 510); g.scale(s, 1); g.rotate(.78); g.scale(1.12, 1.12); oyma(g, r, P(PALA), r.islem, 16); cizgi(g, 'M44 -330 C80 -140 14 20 2 160', r.orta, 7); g.fillStyle = r.isik; g.fillRect(-32, 216, 64, 104); cizgi(g, 'M-30 240 L30 240 M-30 268 L30 268 M-30 296 L30 296', r.orta, 6); g.restore(); }
  don(g, 512, 470, 12, () => { g.fillStyle = r.isik; g.fill(P('M-20 -76 L0 -152 L20 -76 Z')); }); oyma(g, r, (() => { const p = new Path2D(); p.arc(512, 470, 82, 0, TAU); return p; })(), r.isik, 14); g.fillStyle = r.orta; daire(g, 512, 470, 54); g.fill(); g.fillStyle = r.islem; daire(g, 512, 470, 34); g.fill();
}
const boga = kilicli => (g, r) => { // demir mahmuzlu boğa başı: boynuzlar yelkenin iki üst köşesine uzanır
  if (kilicli) for (const s of [-1, 1]) { g.save(); g.translate(512, 640); g.scale(s, 1); g.rotate(1.02); g.scale(1.10, 1.10); oyma(g, r, P(PALA), r.golge, 14); g.restore(); }
  ayna(g, () => { oyma(g, r, P('M430 372 C330 380 214 330 172 216 C152 158 160 104 188 66 C196 176 262 246 440 262 Z'), r.kemik, 16); oyma(g, r, P('M392 404 C320 380 250 404 214 452 C276 482 350 486 402 462 Z'), r.islem, 12); });
  oyma(g, r, P('M512 236 C592 232 654 276 662 360 C668 446 640 520 622 600 C616 652 640 690 626 754 C606 826 566 852 512 856 C458 852 418 826 398 754 C384 690 408 652 402 600 C384 520 356 446 362 360 C370 276 432 232 512 236 Z'), r.islem, 18);
  ayna(g, () => { g.fillStyle = r.orta; g.fill(P('M470 488 C440 452 402 446 382 454 C388 492 424 516 470 508 Z')); g.fillStyle = r.isik; g.fill(P('M456 492 C436 472 414 464 398 468 C404 488 428 502 456 500 Z')); g.fillStyle = r.orta; g.fill(P('M478 742 C452 716 424 720 416 746 C436 772 462 770 478 742 Z')); cizgi(g, 'M440 560 C452 620 446 670 452 700', r.orta, 6); });
  oyma(g, r, P('M512 262 L556 330 L540 470 L512 560 L484 470 L468 330 Z'), r.isik, 9); cizgi(g, 'M512 290 L512 520', r.orta, 5); g.lineWidth = 26; g.strokeStyle = r.orta; daire(g, 512, 800, 50); g.stroke(); g.lineWidth = 14; g.strokeStyle = r.kemik; daire(g, 512, 800, 50); g.stroke();
};

// ---- Donmuş Kuzey ----
function baykus(g, r) { // kar baykuşu: sessiz gelir, iki yana kanat açar
  ayna(g, () => kanat(g, r, 540, 420, { a0: .98, a1: 2.62, n: 11, L: 440, w: 36, dx: 110, dy: -100, kis: .42, renk: r.islem, renk2: r.golge })); for (let i = -3; i <= 3; i++) tuy(g, r, 512 + i * 26, 730, PI + i * -.12, 210, 32);
  oyma(g, r, P('M512 250 C628 250 676 360 664 500 C654 650 600 800 512 836 C424 800 370 650 360 500 C348 360 396 250 512 250 Z'), r.islem, 16);
  for (let j = 0; j < 7; j++) for (let i = 0, n = 6 - (j > 4 ? j - 4 : 0); i < n; i++) { const x = 512 + (i - (n - 1) / 2) * 42 + (j % 2) * 6; g.fillStyle = r.golge; g.fill(P(`M${x - 13} ${520 + j * 42} L${x} ${548 + j * 42} L${x + 13} ${520 + j * 42} Z`)); }
  oyma(g, r, P('M512 160 C620 150 690 210 684 310 C680 400 610 452 512 456 C414 452 344 400 340 310 C334 210 404 150 512 160 Z'), r.islem, 16);
  ayna(g, () => { g.fillStyle = r.golge; daire(g, 440, 304, 84); g.fill(); don(g, 440, 304, 18, () => cizgi(g, 'M0 -52 L0 -80', r.islem, 6)); g.fillStyle = r.orta; daire(g, 440, 304, 50); g.fill(); g.fillStyle = r.isik; daire(g, 440, 304, 40); g.fill(); g.fillStyle = r.orta; daire(g, 444, 304, 20); g.fill(); cizgi(g, 'M500 236 C450 200 400 200 356 224', r.orta, 14); }); oyma(g, r, P('M512 316 L538 352 L512 410 L486 352 Z'), r.orta, 4);
}
function kristal(g, r) { // buz kristali: altı kol, kale burcu gibi dallanır
  for (const [R, k] of [[436, 14], [410, 4]]) { g.lineWidth = k; g.strokeStyle = r.islem; daire(g, 512, 500, R); g.stroke(); } don(g, 512, 500, 6, () => { g.translate(0, -422); g.fillStyle = r.isik; g.fill(P('M0 -30 L22 0 L0 30 L-22 0 Z')); }, PI / 6);
  const kol = (renk, k) => don(g, 512, 500, 6, () => { cizgi(g, 'M0 -40 L0 -372 M0 -150 L-66 -212 M0 -150 L66 -212 M0 -220 L-86 -300 M0 -220 L86 -300 M0 -296 L-52 -346 M0 -296 L52 -346 M-40 -188 L-40 -238 M40 -188 L40 -238', renk, k); }); kol(r.orta, 38); kol(r.islem, 21); kol(r.golge, 5);
  don(g, 512, 500, 6, () => { oyma(g, r, P('M0 -26 L40 -82 L0 -138 L-40 -82 Z'), r.isik, 8); }, PI / 6); don(g, 512, 500, 6, () => { g.translate(0, -384); oyma(g, r, P('M0 -26 L22 0 L0 26 L-22 0 Z'), r.islem, 8); }); g.fillStyle = r.orta; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(512 + Math.cos(i * PI / 3) * 46, 500 + Math.sin(i * PI / 3) * 46); g.fill(); g.fillStyle = r.isik; daire(g, 512, 500, 24); g.fill();
}

// ---- Santorini ----
const meander = (g, renk, y, kal = 9, b = 64) => { let d = ''; for (let x = 0; x < 1024; x += b) d += `M${x} ${y + b * .8} L${x} ${y} L${x + b * .78} ${y} L${x + b * .78} ${y + b * .56} L${x + b * .36} ${y + b * .56} L${x + b * .36} ${y + b * .28} M${x} ${y + b * .8} L${x + b} ${y + b * .8}`; cizgi(g, d, renk, kal); };
function yunus(g, r) { // duvar resminden çıkmış yunus, dalganın üstünde
  g.fillStyle = r.isik; daire(g, 512, 440, 262); g.fill(); g.lineWidth = 6; g.strokeStyle = r.isik; daire(g, 512, 440, 284); g.stroke();
  oyma(g, r, P('M150 640 C190 640 214 616 226 590 C190 566 182 530 190 494 C228 504 258 526 272 556 C330 380 470 268 620 264 C612 222 634 178 676 158 C684 200 700 240 724 276 C796 300 846 346 868 402 C908 414 936 440 948 470 C910 484 872 482 836 476 C768 520 690 514 618 500 C612 556 578 598 528 612 C530 570 520 532 502 502 C410 526 330 580 286 640 C250 690 190 690 150 640 Z'), r.islem, 18);
  cizgi(g, 'M300 600 C390 480 520 420 640 420 C720 420 786 440 836 470', r.orta, 16); cizgi(g, 'M300 600 C390 480 520 420 640 420 C720 420 786 440 836 470', r.isik, 7); cizgi(g, 'M836 452 C872 456 906 462 938 468', r.orta, 5); g.fillStyle = r.orta; daire(g, 800, 392, 15); g.fill(); g.fillStyle = r.islem; daire(g, 802, 392, 7); g.fill();
  g.fillStyle = r.orta; g.fillRect(0, 730, 1024, 300); dalgalar(g, r.islem, 768, 4, 13, 146, 50); meander(g, r.islem, 78);
}
function ahtapot(g, r) { // Ege vazolarındaki ahtapot: sekiz kol yelkeni sarar
  ayna(g, () => { for (const [d, k] of [['M470 470 C360 380 230 300 150 180 C110 110 180 70 220 120 C240 150 216 180 190 170', 40], ['M460 510 C330 480 190 470 104 380 C60 320 110 270 156 300 C186 324 164 362 132 352', 38], ['M462 550 C340 580 200 600 110 540 C50 500 70 440 120 446 C156 456 150 494 120 494', 36], ['M480 590 C420 700 290 780 170 720 C100 680 124 610 178 626 C214 642 200 684 168 678', 36], ['M500 600 C490 740 420 860 300 900 C220 920 180 860 224 826 C262 804 290 840 268 866', 34]]) { cizgi(g, d, r.orta, k + 20); cizgi(g, d, r.islem, k); g.setLineDash([1, 26]); cizgi(g, d, r.orta, 10); g.setLineDash([]); } });
  oyma(g, r, P('M512 110 C640 110 690 230 650 350 C626 420 610 470 620 540 C620 610 570 650 512 650 C454 650 404 610 404 540 C414 470 398 420 374 350 C334 230 384 110 512 110 Z'), r.islem, 18);
  ayna(g, () => { g.fillStyle = r.orta; g.beginPath(); g.ellipse(454, 470, 42, 34, .2, 0, TAU); g.fill(); g.fillStyle = r.isik; g.beginPath(); g.ellipse(454, 470, 30, 24, .2, 0, TAU); g.fill(); g.fillStyle = r.orta; daire(g, 460, 470, 11); g.fill(); }); for (const [y, w] of [[190, 60], [240, 84], [290, 74], [338, 50]]) cizgi(g, `M${512 - w} ${y} Q512 ${y + 36} ${512 + w} ${y}`, r.orta, 7); cizgi(g, 'M470 570 Q512 600 554 570', r.orta, 7);
}
function yaba(g, r) { // üç dişli yaba, defne dalı ve çift meander
  meander(g, r.islem, 70); meander(g, r.islem, 878); for (const [R, k] of [[340, 10], [322, 4]]) { g.lineWidth = k; g.strokeStyle = r.isik; daire(g, 512, 500, R); g.stroke(); }
  ayna(g, () => { for (let i = 0; i < 11; i++) { const a = PI * .56 + i * .165, x = 512 + Math.cos(a) * 262, y = 500 + Math.sin(a) * 262; for (const s of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + PI + s * .62); g.fillStyle = s > 0 ? r.islem : r.isik; g.fill(yaprak(74, 17)); g.restore(); } } let d = ''; for (let i = 0; i <= 20; i++) { const a = PI * .53 + i * .092; d += `${i ? 'L' : 'M'}${512 + Math.cos(a) * 262} ${500 + Math.sin(a) * 262} `; } cizgi(g, d, r.islem, 7); });
  oyma(g, r, P('M488 850 L536 850 L532 470 L640 440 C676 424 684 370 676 270 L716 300 L660 140 L604 300 L640 274 C644 350 636 384 610 392 L536 412 L536 236 L574 262 L512 90 L450 262 L488 236 L488 412 L414 392 C388 384 380 350 384 274 L420 300 L364 140 L308 300 L348 270 C340 370 348 424 384 440 L492 470 Z'), r.islem, 20); g.fillStyle = r.isik; for (const y of [520, 560, 600]) { g.fillRect(486, y, 52, 18); }
}

// ---- Abisin Laneti ----
function zincirliCapa(g, r) { // Tuz Yemini: çapa kendi zinciriyle bağlı
  const halka = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); for (const [k, c] of [[30, r.orta], [17, r.isik]]) { g.lineWidth = k; g.strokeStyle = c; g.beginPath(); g.ellipse(0, 0, 44, 25, 0, 0, TAU); g.stroke(); } g.restore(); };
  oyma(g, r, P(CAPA), r.islem, 20); g.lineWidth = 34; g.strokeStyle = r.islem; daire(g, 512, 190, 58); g.stroke(); cizgi(g, 'M512 420 L512 850', r.orta, 5);
  for (let i = 0; i < 15; i++) { const t = i / 14; halka(90 + t * 844, 300 + Math.sin(t * PI * 2.0 + .3) * 120 + t * 290, Math.atan2(Math.cos(t * PI * 2 + .3) * 754 + 290, 844)); }
}
function can(g, r) { // batık çan: sesi dipten gelir
  for (const [R, k] of [[250, 9], [320, 7], [392, 5], [460, 4]]) ayna(g, () => { g.lineWidth = k; g.strokeStyle = r.isik; g.beginPath(); g.arc(512, 560, R, PI * .86, PI * 1.24); g.stroke(); });
  oyma(g, r, P('M470 150 C470 90 554 90 554 150 L554 206 C660 224 700 320 704 450 C708 590 740 660 800 720 L800 772 L224 772 L224 720 C284 660 316 590 320 450 C324 320 364 224 470 206 Z'), r.islem, 20); g.lineWidth = 16; g.strokeStyle = r.orta; daire(g, 512, 144, 18); g.stroke();
  cizgi(g, 'M334 420 L690 420 M326 452 L698 452 M282 688 L742 688 M236 730 L788 730', r.orta, 8); oyma(g, r, P('M470 772 C470 860 554 860 554 772 Z'), r.isik, 12); for (let i = -3; i <= 3; i++) { g.save(); g.translate(512 + i * 48, 570); oyma(g, r, P('M0 -56 L22 0 L0 56 L-22 0 Z'), i % 2 ? r.isik : r.orta, 4); g.restore(); } cizgi(g, 'M560 210 L540 262 L584 310 L552 372 L586 412', r.orta, 9);
}
function yarimTac(g, r) { // imparatorun ikiye kırılan tacı, altında boş taht ışığı
  const z = g.createRadialGradient(512, 560, 20, 512, 560, 440); z.addColorStop(0, r.isik); z.addColorStop(.42, 'rgba(40,150,150,.30)'); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(0, 0, 1024, 1024);
  const sol = 'M150 300 L262 520 L330 210 L424 500 L500 130 L516 240 L486 330 L530 420 L488 520 L524 620 L498 760 L196 760 Z', sag = 'M560 158 L612 500 L700 226 L762 520 L880 318 L834 760 L566 760 L588 630 L548 530 L590 420 L546 330 L576 246 Z';
  for (const [d, a, c] of [[sol, -.06, r.islem], [sag, .10, r.golge]]) { g.save(); g.translate(512, 600); g.rotate(a); g.translate(a * 260 - 512, -600); oyma(g, r, P(d), c, 20); cizgi(g, a < 0 ? 'M190 690 L500 690 M184 640 L510 640' : 'M574 690 L842 690 M580 640 L848 640', r.orta, 8); for (const x of a < 0 ? [236, 332, 428] : [640, 730, 806]) { g.fillStyle = r.isik; g.beginPath(); g.ellipse(x, 724, 20, 15, 0, 0, TAU); g.fill(); } for (const [x, y] of a < 0 ? [[150, 292], [330, 200], [500, 122]] : [[560, 150], [700, 216], [880, 310]]) { g.fillStyle = r.orta; daire(g, x, y, 25); g.fill(); g.fillStyle = r.isik; daire(g, x, y, 17); g.fill(); } g.restore(); }
  }

export const DESEN = { badem, anason, kuzgun, usturlap, capa, siren, dumen, fener, ejder, kaplumbaga, turna, lotusGonca: lotus(2, false), lotusAcik: lotus(3, false), lotusTac: lotus(4, true), pala, boga: boga(false), sancakboga: boga(true), baykus, kristal, yunus, ahtapot, yaba, zincirliCapa, can, yarimTac };
