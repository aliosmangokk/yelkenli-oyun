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

// ---- Endülüs: Herkül Sütunları ----
function altinElma(g, r) { // Hesperidlerin altın elma ağacı: dallar yelkenin iki ucuna açılır
  const dal = 'M512 900 C508 760 512 640 512 470 M512 640 C440 560 330 560 214 470 M512 560 C450 470 400 380 300 270 M512 470 C500 380 512 280 512 170 M330 552 C260 580 190 600 130 660';
  oyma(g, r, P('M400 930 C470 890 482 800 478 640 L546 640 C542 800 554 890 624 930 C590 944 556 930 512 948 C468 930 434 944 400 930 Z'), r.islem, 16);
  ayna(g, () => { cizgi(g, dal, r.orta, 44); }); ayna(g, () => cizgi(g, dal, r.islem, 28));
  const uc = [[130, 660, -1.9], [214, 470, -1.2], [300, 270, -.7], [190, 566, -1.5], [380, 390, -.9], [420, 210, -.3], [330, 660, -2.0], [110, 420, -1.2], [230, 180, -.6]];
  ayna(g, () => { for (const [x, y, a] of uc) for (const d of [-1.15, -.55, 0, .55, 1.15]) { g.save(); g.translate(x, y); g.rotate(a + d); oyma(g, r, yaprak(118 - Math.abs(d) * 16, 25), r.islem, 7); cizgi(g, 'M0 -18 L0 -84', r.orta, 3); g.restore(); } });
  for (const a of [-.9, -.45, 0, .45, .9]) { g.save(); g.translate(512, 190); g.rotate(a); oyma(g, r, yaprak(128, 26), r.islem, 7); g.restore(); }
  const elma = (x, y, k = 52) => { g.fillStyle = r.orta; daire(g, x, y, k + 9); g.fill(); g.fillStyle = r.isik; daire(g, x, y, k); g.fill(); g.fillStyle = r.parlak; daire(g, x - k * .32, y - k * .34, k * .26); g.fill(); g.fillStyle = r.islem; daire(g, x, y - k * .86, k * .16); g.fill(); };
  ayna(g, () => { elma(176, 742); elma(286, 412); elma(400, 262, 46); elma(392, 610, 56); elma(128, 536, 46); elma(300, 150, 42); }); elma(512, 330, 60); elma(512, 520, 54);
}
function sutunlar(g, r) { // dünyanın bittiği yer: iki sütun, aralarında gerili zincir ve batan güneş
  for (const [k, c] of [[214, r.isik], [186, r.orta], [172, r.isik]]) { g.fillStyle = c; daire(g, 512, 470, k); g.fill(); } don(g, 512, 470, 24, i => { g.fillStyle = r.isik; g.translate(0, -230); g.fill(yaprak(i % 2 ? 52 : 92, 11)); });
  ayna(g, () => { // sütun: yivli gövde, sarmal kuşak, basamaklı taban
    oyma(g, r, P('M146 262 L318 262 L304 816 L160 816 Z'), r.islem, 18); for (const x of [190, 218, 246, 274]) cizgi(g, `M${x} 284 L${x + (232 - x) * .10} 800`, r.orta, 6);
    for (const y of [330, 470, 610]) { oyma(g, r, P(`M140 ${y + 74} C190 ${y + 60} 270 ${y + 10} 322 ${y} L322 ${y + 48} C270 ${y + 60} 190 ${y + 110} 140 ${y + 122} Z`), r.isik, 9); }
    for (const [x, y, w, h] of [[112, 176, 240, 40], [128, 216, 208, 46], [130, 816, 204, 40], [104, 856, 256, 46]]) oyma(g, r, P(`M${x} ${y} h${w} v${h} h${-w} Z`), r.islem, 11); oyma(g, r, P('M160 176 L184 118 L280 118 L304 176 Z'), r.islem, 11); g.fillStyle = r.isik; daire(g, 232, 92, 30); g.fill();
  });
  for (let i = 0; i < 9; i++) { const t = i / 8, x = 336 + t * 352, y = 590 + Math.sin(t * PI) * 92, a = Math.atan2(Math.cos(t * PI) * 289, 352); g.save(); g.translate(x, y); g.rotate(a); for (const [k, c] of [[25, r.orta], [14, r.islem]]) { g.lineWidth = k; g.strokeStyle = c; g.beginPath(); g.ellipse(0, 0, 29, i % 2 ? 10 : 20, 0, 0, TAU); g.stroke(); } g.restore(); }
  dalgalar(g, r.islem, 800, 3, 12, 146, 46);
}
// ---- Mısır: Apofis ----
function skarabe(g, r) { // güneşi iten kanatlı bokböceği
  ayna(g, () => { kanat(g, r, 540, 520, { a0: .74, a1: 2.18, n: 13, L: 470, w: 29, dx: 100, dy: -70, kis: .34, renk2: r.isik }); });
  g.fillStyle = r.orta; daire(g, 512, 232, 150); g.fill(); g.fillStyle = r.kirmizi; daire(g, 512, 232, 134); g.fill(); g.lineWidth = 7; g.strokeStyle = r.isik; daire(g, 512, 232, 112); g.stroke();
  ayna(g, () => { for (const d of ['M440 430 C390 390 390 320 424 280', 'M420 600 C350 640 320 720 340 800', 'M440 700 C400 770 400 850 440 910']) { cizgi(g, d, r.orta, 36); cizgi(g, d, r.islem, 21); } });
  oyma(g, r, P('M512 380 C600 380 628 440 612 486 L412 486 C396 440 424 380 512 380 Z'), r.islem, 16); oyma(g, r, P('M512 480 C628 480 662 570 650 680 C638 800 580 864 512 870 C444 864 386 800 374 680 C362 570 396 480 512 480 Z'), r.islem, 18);
  cizgi(g, 'M384 580 C440 546 584 546 640 580 M512 560 L512 860', r.orta, 9); ayna(g, () => { for (const x of [420, 460]) cizgi(g, `M${x} ${600} C${x - 8} 700 ${x + 14} 780 ${x + 34} 830`, r.isik, 6); g.fillStyle = r.isik; daire(g, 466, 430, 13); g.fill(); });
}
function kobra(g, r) { // Apofis: kabarmış yılan, boynu yelkeni kaplar
  const B = 'M512 150 C600 150 640 200 690 240 C800 300 880 410 860 550 C842 680 716 752 640 850 L384 850 C308 752 182 680 164 550 C144 410 224 300 334 240 C384 200 424 150 512 150 Z';
  oyma(g, r, P(B), r.islem, 20); g.save(); g.clip(P(B));
  for (let i = 0; i < 11; i++) { const y = 330 + i * 50; g.fillStyle = i % 2 ? r.kirmizi : r.isik; ayna(g, () => g.fill(P(`M420 ${y} C330 ${y - 14} 240 ${y - 50} 120 ${y - 130} L120 ${y - 98} C240 ${y - 16} 330 ${y + 20} 420 ${y + 31} Z`))); } g.restore();
  oyma(g, r, P('M434 330 L590 330 C606 500 596 700 566 864 L458 864 C428 700 418 500 434 330 Z'), r.islem, 12); for (let i = 0; i < 9; i++) cizgi(g, `M${442 + i * 1.5} ${440 + i * 46} Q512 ${466 + i * 46} ${582 - i * 1.5} ${440 + i * 46}`, r.orta, 8);
  oyma(g, r, P('M512 78 C566 78 604 108 626 160 C642 200 636 250 612 292 L584 392 C560 410 464 410 440 392 L412 292 C388 250 382 200 398 160 C420 108 458 78 512 78 Z'), r.islem, 16); // açık ağız, iki diş
  g.fillStyle = r.kirmizi; g.fill(P('M440 296 C470 276 554 276 584 296 L566 380 C540 394 484 394 458 380 Z')); cizgi(g, 'M512 340 L512 430 M512 430 L482 476 M512 430 L542 476', r.orta, 17); cizgi(g, 'M512 340 L512 430 M512 430 L482 476 M512 430 L542 476', r.kirmizi, 9);
  ayna(g, () => { g.fillStyle = r.islem; g.fill(P('M448 284 L482 282 L464 366 Z')); g.fillStyle = r.orta; g.fill(P('M406 172 L492 220 C478 248 430 244 406 172 Z')); g.fillStyle = r.kirmizi; g.fill(P('M424 194 L478 222 C466 236 438 230 424 194 Z')); cizgi(g, 'M500 98 C486 130 488 160 498 190', r.orta, 7); cizgi(g, 'M398 156 L490 206', r.orta, 9); });
  for (const [y, w, k] of [[868, 250, 58], [930, 330, 62]]) { oyma(g, r, P(`M${512 - w} ${y} C${512 - w} ${y - k * .8} ${512 + w} ${y - k * .8} ${512 + w} ${y} C${512 + w} ${y + k * .8} ${512 - w} ${y + k * .8} ${512 - w} ${y} Z`), r.islem, 12); for (let i = -5; i <= 5; i++) cizgi(g, `M${512 + i * w * .16 - 14} ${y - 18} L${512 + i * w * .16 + 14} ${y + 20}`, r.orta, 7); }
}
// ---- Batı Afrika: Anansi ----
function baobab(g, r) { // kök salmış baobab, ardında harmattan güneşi
  for (const [k, c] of [[356, r.isik], [328, r.orta], [314, r.isik]]) { g.fillStyle = c; daire(g, 512, 470, k); g.fill(); }
  const dal = [['M470 560 C440 440 330 420 190 380', 38], ['M480 540 C450 400 370 330 270 240', 36], ['M500 520 C480 380 450 270 420 150', 34], ['M340 430 C270 440 190 470 110 480', 22], ['M330 300 C280 260 220 250 160 250', 20], ['M448 260 C420 210 370 170 330 140', 18]];
  const yapraklar = [[120, 480], [180, 390], [250, 430], [150, 250], [230, 300], [280, 220], [330, 330], [330, 130], [420, 130], [390, 230], [460, 220], [430, 330]];
  ayna(g, () => { for (const [x, y] of yapraklar) { g.fillStyle = r.orta; daire(g, x, y, 62); g.fill(); } }); ayna(g, () => { for (const [x, y] of yapraklar) { g.fillStyle = r.yaprak; daire(g, x, y, 53); g.fill(); } });
  ayna(g, () => { for (const [d, k] of dal) cizgi(g, d, r.islem, k); }); ayna(g, () => { for (const [x, y] of yapraklar) don(g, x, y, 5, () => { g.translate(0, -26); g.fillStyle = r.acikYaprak; g.fill(yaprak(26, 9)); }, x); });
  oyma(g, r, P('M452 500 C480 470 544 470 572 500 C590 560 628 620 632 710 C636 790 700 850 900 900 C780 916 700 896 640 878 C620 910 640 940 660 970 C600 950 560 910 512 900 C464 910 424 950 364 970 C384 940 404 910 384 878 C324 896 244 916 124 900 C324 850 388 790 392 710 C396 620 434 560 452 500 Z'), r.islem, 18);
  for (const d of ['M476 540 C450 640 440 740 400 830', 'M500 520 C492 640 484 760 472 870', 'M524 520 C532 640 540 760 552 870', 'M548 540 C574 640 584 740 624 830']) cizgi(g, d, r.orta, 7);
}
function anansi(g, r) { // ağını germiş bekleyen örümcek: bacaklar köşeli ve sivri, uçları yelkenin kenarına uzanır
  const kol = i => i * PI / 6 + PI / 12, n = (i, q) => `${512 + Math.cos(kol(i)) * q} ${470 + Math.sin(kol(i)) * q}`;
  for (let i = 0; i < 12; i++) { cizgi(g, `M512 470 L${n(i, 700)}`, r.ag, 5); for (const q of [150, 250, 350, 450, 560]) cizgi(g, `M${n(i, q)} L${n(i + 1, q)}`, r.ag, 5); }
  // Bacak: kökten uca incelen üç boğum
  const bacak = noktalar => { const sol = [], sag = [], w = [15, 25, 17, 2]; noktalar.forEach(([x, y], i) => { const a = noktalar[Math.max(0, i - 1)], b = noktalar[Math.min(noktalar.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * w[i], ny = (b[0] - a[0]) / L * w[i]; sol.push(`${x + nx} ${y + ny}`); sag.unshift(`${x - nx} ${y - ny}`); }); return P(`M${[...sol, ...sag].join(' L')} Z`); };
  const B = [[[486, 372], [404, 236], [330, 178], [392, 44]], [[470, 398], [300, 300], [196, 262], [92, 96]], [[470, 430], [292, 486], [190, 560], [84, 800]], [[484, 456], [372, 600], [300, 720], [262, 962]]];
  ayna(g, () => { for (const b of B) { oyma(g, r, bacak(b), r.islem, 18); const [p, q, t] = b; cizgi(g, `M${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2} L${q[0]} ${q[1]} L${t[0]} ${t[1]}`, r.orta, 5); g.save(); g.translate(...t); g.rotate(PI / 4); g.fillStyle = r.kirmizi; g.fillRect(-9, -9, 18, 18); g.restore(); } });
  oyma(g, r, P('M512 478 C566 470 632 540 640 628 C646 716 580 810 512 900 C444 810 378 716 384 628 C392 540 458 470 512 478 Z'), r.islem, 20);
  // Karın: iç içe kente dilimleri
  g.save(); g.clip(P('M512 502 C556 496 610 556 616 630 C620 704 566 784 512 862 C458 784 404 704 408 630 C414 556 468 496 512 502 Z')); for (const [i, renk] of [r.koyu, r.kirmizi, r.isik, r.koyu, r.kirmizi].entries()) { const y = 470 + i * 62; g.fillStyle = renk; g.fill(P(`M380 ${y} L512 ${y + 74} L644 ${y} L644 ${y + 30} L512 ${y + 104} L380 ${y + 30} Z`)); } g.restore();
  oyma(g, r, P('M512 322 C552 322 580 352 578 398 C576 444 548 486 512 496 C476 486 448 444 446 398 C444 352 472 322 512 322 Z'), r.islem, 16);
  ayna(g, () => { oyma(g, r, P('M508 344 L470 338 C452 304 462 270 492 246 C484 284 490 310 508 324 Z'), r.isik, 8); g.fillStyle = r.kirmizi; g.fill(P('M500 392 L462 366 L468 396 L496 412 Z')); g.fill(P('M500 424 L476 414 L482 432 L500 440 Z')); });
}
// ---- Sibirya: Mamut Dişi ----
function atesKusu(g, r) { // tayganın ateş kuşu: kuyruğu yelkenin eteğine dökülür
  ayna(g, () => kanat(g, r, 520, 420, { a0: .50, a1: 2.0, n: 11, L: 470, w: 33, dx: 96, dy: -70, kis: .46, renk2: r.isik }));
  for (const [a, L, w] of [[-.62, 420, 30], [.62, 420, 30], [-.32, 470, 34], [.32, 470, 34], [0, 460, 38]]) { g.save(); g.translate(512, 520); g.rotate(PI + a); oyma(g, r, yaprak(L, w, .86), r.islem, 10); cizgi(g, `M0 -40 L0 ${-L * .72}`, r.orta, 4); g.fillStyle = r.orta; g.beginPath(); g.ellipse(0, -L * .82, w * .82, w * 1.2, 0, 0, TAU); g.fill(); g.fillStyle = r.isik; g.beginPath(); g.ellipse(0, -L * .82, w * .60, w * .95, 0, 0, TAU); g.fill(); g.fillStyle = r.orta; daire(g, 0, -L * .80, w * .26); g.fill(); g.restore(); }
  oyma(g, r, P('M512 300 C572 330 600 420 580 520 C566 590 540 620 512 634 C484 620 458 590 444 520 C424 420 452 330 512 300 Z'), r.islem, 14); for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) cizgi(g, `M${512 + i * 40 - 15} ${430 + j * 42 + Math.abs(i) * 8} q15 22 30 0`, r.orta, 5);
  oyma(g, r, P('M512 178 C560 178 580 216 574 256 C566 310 544 340 512 352 C480 340 458 310 450 256 C444 216 464 178 512 178 Z'), r.islem, 12); g.fillStyle = r.isik; g.fill(P('M494 262 L530 262 L512 316 Z')); ayna(g, () => { g.fillStyle = r.orta; daire(g, 484, 238, 9); g.fill(); }); for (const a of [-.55, 0, .55]) { g.save(); g.translate(512, 186); g.rotate(a); oyma(g, r, yaprak(108, 13, .8), r.isik, 6); g.restore(); }
}
function mamut(g, r) { // karşıdan mamut: kubbe başı, saçaklı kürkü, dişleri yelkenin iki yanını kucaklar
  let kurk = 'M512 70 C600 66 654 120 672 196 C740 214 800 280 812 372'; const uc = [[830, 470], [800, 560], [764, 640], [712, 706], [648, 744]]; let [ax, ay] = [812, 372]; for (const [x, y] of uc) { kurk += ` L${x + 16} ${y} L${x - 26} ${y - 26}`; ax = x; ay = y; }
  kurk += ' L600 690 L424 690 L376 744'; for (const [x, y] of [...uc].reverse().slice(1)) kurk += ` L${1024 - x + 26} ${y - 26} L${1024 - x - 16} ${y}`; kurk += ' L194 470 L212 372 C224 280 284 214 352 196 C370 120 424 66 512 70 Z';
  oyma(g, r, P(kurk), r.islem, 20);
  ayna(g, () => { oyma(g, r, P('M306 330 C250 296 196 330 186 400 C184 460 210 510 262 520 C300 500 320 440 306 330 Z'), r.golge, 10);
    for (const d of ['M480 84 C460 150 452 210 456 270', 'M430 112 C404 170 396 220 402 280', 'M380 196 C344 232 332 280 336 330', 'M330 470 C320 530 300 580 280 620', 'M376 500 C366 560 350 620 330 660', 'M286 540 C270 570 250 590 232 600']) cizgi(g, d, r.golge, 8);
    cizgi(g, 'M352 372 C384 350 424 356 446 388', r.golge, 12); g.fillStyle = r.orta; daire(g, 402, 408, 17); g.fill(); g.fillStyle = r.goz; daire(g, 404, 408, 10); g.fill(); });
  oyma(g, r, P('M428 330 C470 306 554 306 596 330 C612 470 588 600 590 740 C594 830 640 860 630 920 C612 980 520 972 496 920 C460 850 446 700 442 600 C436 500 420 420 428 330 Z'), r.islem, 14); for (let i = 0; i < 12; i++) cizgi(g, `M${442 + i * 2.5} ${420 + i * 38} Q${514 + i} ${446 + i * 38} ${586 + (i > 8 ? (i - 8) * 8 : 0)} ${420 + i * 38}`, r.golge, 7);
  ayna(g, () => { oyma(g, r, P('M430 560 C420 690 330 800 220 790 C130 780 84 690 104 570 C40 700 50 880 200 920 C360 950 480 800 494 600 Z'), r.isik, 20); cizgi(g, 'M452 640 C420 770 320 872 214 866 C150 858 108 812 92 744', r.golge, 6); g.fillStyle = r.islem; g.fill(P('M412 536 L510 552 L500 628 L416 606 Z')); });
}
// ---- Kanada: Lanetli Kürkçüler ----
function kano(g, r) { // lanetli kano: ayın önünden uçan kürkçüler, altta ladin ormanı
  g.fillStyle = r.isik; daire(g, 512, 400, 336); g.fill(); g.lineWidth = 6; g.strokeStyle = r.isik; daire(g, 512, 400, 358); g.stroke(); const rn = rastgele(31); for (let i = 0; i < 26; i++) { const a = rn() * TAU, q = rn() * 290, k = 14 + rn() * 44; g.fillStyle = 'rgba(70,40,10,.10)'; daire(g, 512 + Math.cos(a) * q, 400 + Math.sin(a) * q, k); g.fill(); }
  const x0 = 196, ara = 104; for (let i = 0; i < 7; i++) { const x = x0 + 4 + i * ara, y = 404 + Math.pow((i - 3) / 3, 2) * -22; // kürekçiler
    cizgi(g, `M${x + 24} ${y - 56} L${x - 46} ${y + 176}`, r.koyu, 12); g.fillStyle = r.koyu; g.save(); g.translate(x - 50, y + 190); g.rotate(.29); g.beginPath(); g.ellipse(0, 0, 17, 42, 0, 0, TAU); g.fill(); g.restore();
    g.fill(P(`M${x - 34} ${y + 72} C${x - 40} ${y - 8} ${x - 20} ${y - 28} ${x + 6} ${y - 28} C${x + 34} ${y - 26} ${x + 42} ${y + 10} ${x + 36} ${y + 72} Z`)); daire(g, x + 6, y - 50, 24); g.fill(); g.fill(P(`M${x - 24} ${y - 58} L${x + 36} ${y - 58} C${x + 32} ${y - 96} ${x - 14} ${y - 98} ${x - 24} ${y - 58} Z`)); }
  oyma(g, r, P('M54 330 C80 360 110 420 170 440 C400 470 624 470 854 440 C914 420 944 360 970 330 C980 430 930 530 820 556 C620 590 404 590 204 556 C94 530 44 430 54 330 Z'), r.islem, 18); cizgi(g, 'M120 446 C360 500 664 500 904 446', r.koyu, 8); for (let i = 0; i < 13; i++) { const x = 190 + i * 54; cizgi(g, `M${x} 500 L${x + 16} 548 L${x + 32} 500`, r.koyu, 6); }
  for (const [n, y, k, c] of [[12, 1010, .86, r.cam], [9, 1050, 1.16, r.koyu]]) for (let i = 0; i <= n; i++) { const x = i * 1024 / n + (n === 9 ? 30 : 0), b = (210 + rn() * 90) * k; g.fillStyle = c; for (let q = 0; q < 4; q++) { const w = (26 + q * 17) * k, t = y - b + q * b * .22; g.fill(P(`M${x} ${t} L${x + w} ${t + b * .36} L${x - w} ${t + b * .36} Z`)); } }
}
function vendigo(g, r) { // Vendigo: geyik kafatası, boynuzları yelkenin iki ucuna dallanır
  const dal = [['M452 372 C400 300 300 320 220 250 C150 190 130 110 150 40', 42], ['M330 300 C330 220 300 160 270 90', 30], ['M400 330 C420 250 410 180 390 110', 28], ['M226 254 C170 270 110 260 60 210', 28], ['M160 170 C130 160 90 130 70 80', 22], ['M300 310 C240 360 180 380 120 370', 24]];
  ayna(g, () => { for (const [d, k] of dal) cizgi(g, d, r.orta, k + 18); }); ayna(g, () => { for (const [d, k] of dal) cizgi(g, d, r.islem, k); cizgi(g, 'M440 366 C396 312 300 326 230 262 C176 208 150 140 154 76', r.golge, 6); });
  oyma(g, r, P('M512 340 C600 336 660 380 664 450 C668 510 640 540 620 580 C606 660 600 760 580 850 C566 910 540 940 512 944 C484 940 458 910 444 850 C424 760 418 660 404 580 C384 540 356 510 360 450 C364 380 424 336 512 340 Z'), r.islem, 20);
  ayna(g, () => { g.fillStyle = r.koyu; g.fill(P('M390 470 C420 436 476 452 480 500 C478 546 436 566 408 546 C388 530 382 496 390 470 Z')); g.fillStyle = r.isik; daire(g, 440, 504, 15); g.fill(); g.fillStyle = r.koyu; g.fill(P('M500 760 C480 770 462 830 474 876 C490 880 502 850 504 800 Z')); cizgi(g, 'M430 600 C446 680 452 730 456 790', r.golge, 8); cizgi(g, 'M396 420 C430 392 470 392 500 410', r.golge, 7); });
  cizgi(g, 'M512 360 L506 440 L518 500 L510 580 L512 720', r.golge, 7); cizgi(g, 'M476 906 L476 930 M500 912 L500 940 M524 912 L524 940 M548 906 L548 930', r.koyu, 7);
  const yap = P('M0 -92 L18 -52 L48 -66 L40 -26 L84 -30 L62 0 L78 18 L34 36 L38 56 L8 46 L6 92 L-6 92 L-8 46 L-38 56 L-34 36 L-78 18 L-62 0 L-84 -30 L-40 -26 L-48 -66 L-18 -52 Z'); ayna(g, () => { for (const [x, y, a, k] of [[210, 560, -.5, 1.15], [280, 760, .4, 1.3], [120, 720, .9, .9], [160, 900, -.3, 1.05]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); oyma(g, r, yap, r.isik, 8); g.restore(); } });
}
// ---- Muson: Kaplanlar ----
function kris(g, r) { // dalgalı hançer, iki yanında alev ağacı dalları
  ayna(g, () => { cizgi(g, 'M470 930 C310 900 170 780 130 570 C100 430 130 300 190 170', r.islem, 13); for (let i = 0; i < 15; i++) { const t = i / 14, a = 1.62 + t * 1.86, x = 516 + Math.cos(a) * 396, y = 530 + Math.sin(a) * 392; for (const s of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + PI + s * .9 - .1); oyma(g, r, yaprak(118, 24), r.islem, 6); g.restore(); } }
    for (const [x, y, k] of [[330, 850, 1.1], [190, 710, 1.3], [128, 520, 1.35], [150, 330, 1.2], [230, 170, 1.05], [270, 600, .85], [250, 420, .8]]) { don(g, x, y, 5, () => { g.scale(k, k); oyma(g, r, yaprak(78, 32, .7), r.isik, 7); }); g.fillStyle = r.krem; daire(g, x, y, 16 * k); g.fill(); } });
  let sol = '', sag = '', orta = ''; for (let i = 0; i <= 48; i++) { const t = i / 48, y = 650 - t * 590, w = 84 * Math.pow(1 - t, .66) + 3, k = Math.sin(t * PI * 5.2) * 38 * (1 - t * .5); sol += `${i ? 'L' : 'M'}${512 + k - w} ${y} `; sag = `L${512 + k + w} ${y} ` + sag; if (i < 44) orta += `${i ? 'L' : 'M'}${512 + k} ${y} `; } oyma(g, r, P(sol + sag + 'Z'), r.celik, 20); cizgi(g, orta, r.krem, 10);
  oyma(g, r, P('M512 636 C580 640 650 616 690 570 C706 640 664 720 580 724 L444 724 C360 720 318 640 334 570 C374 616 444 640 512 636 Z'), r.isik, 14); for (const x of [420, 466, 512, 558, 604]) { g.fillStyle = r.krem; daire(g, x, 682, 10); g.fill(); }
  oyma(g, r, P('M468 724 L556 724 C548 780 552 820 580 866 C610 920 566 972 512 972 C458 972 414 920 444 866 C472 820 476 780 468 724 Z'), r.islem, 14); for (const y of [752, 786, 820]) cizgi(g, `M480 ${y} L544 ${y}`, r.isik, 9); g.fillStyle = r.isik; daire(g, 512, 904, 26); g.fill();
}
function kaplan(g, r) { // kükreyen kaplan: çatık kaş, açık çene, sivri yanak tüyleri
  ayna(g, () => { oyma(g, r, P('M330 262 C262 226 232 160 238 84 C318 92 392 130 430 186 Z'), r.islem, 16); g.fillStyle = r.koyu; g.fill(P('M330 226 C290 196 272 158 272 120 C322 132 362 156 386 186 Z')); });
  oyma(g, r, P('M512 128 C630 124 730 176 776 268 L858 300 L826 366 L916 432 L848 482 L922 580 L838 604 L876 706 L786 706 L794 800 L706 782 C680 870 610 934 512 952 C414 934 344 870 318 782 L230 800 L238 706 L148 706 L186 604 L102 580 L176 482 L108 432 L198 366 L166 300 L248 268 C294 176 394 124 512 128 Z'), r.islem, 20);
  g.fillStyle = r.krem; ayna(g, () => { g.fill(P('M494 566 C420 548 336 580 306 650 C288 716 300 772 330 800 C350 742 404 690 494 684 Z')); g.fill(P('M256 380 C318 330 404 344 466 424 C400 392 330 392 270 424 Z')); g.fill(P('M150 588 L216 600 L250 690 L188 684 L204 620 Z')); });
  // Ağız: üstte burundan sarkan dudak, altta çene
  oyma(g, r, P('M512 664 C594 664 668 690 690 742 C684 830 610 900 512 910 C414 900 340 830 334 742 C356 690 430 664 512 664 Z'), r.koyu, 10);
  g.fillStyle = r.burun; g.fill(P('M512 776 C570 766 612 796 610 830 C586 868 552 884 512 886 C472 884 438 868 414 830 C412 796 454 766 512 776 Z')); cizgi(g, 'M512 796 L512 868', r.koyu, 7);
  g.fillStyle = r.krem; ayna(g, () => { g.fill(P('M372 692 L448 672 L420 822 Z')); g.fill(P('M408 884 L460 902 L424 800 Z')); for (const x of [462, 488]) g.fill(P(`M${x - 11} 668 L${x + 12} 666 L${x} 702 Z`)); g.fill(P('M476 908 L500 910 L488 878 Z')); });
  g.fillStyle = r.koyu; ayna(g, () => {
    for (const d of ['M512 138 L534 142 L512 330 Z', 'M452 146 L494 148 C500 220 494 280 478 344 C472 270 466 210 452 146 Z', 'M360 180 L412 156 C442 220 448 280 440 336 C420 270 396 222 360 180 Z', 'M196 372 L262 300 C308 306 344 320 372 348 C316 340 256 346 196 372 Z', 'M124 434 L186 398 C222 412 246 432 258 456 C214 442 170 436 124 434 Z', 'M122 576 L184 496 C238 492 280 506 304 534 C240 526 180 540 122 576 Z', 'M204 616 C238 574 280 560 318 570 C272 592 242 622 226 660 Z', 'M168 698 L200 664 C240 652 270 664 284 690 C246 680 206 682 168 698 Z', 'M250 786 L258 730 C274 712 290 710 304 722 C282 740 264 760 250 786 Z',
      'M250 398 C330 350 410 372 494 462 L488 486 C410 420 330 398 250 398 Z', 'M300 436 C360 420 430 446 476 508 C410 528 338 504 300 436 Z']) g.fill(P(d));
    g.fillStyle = r.isik; g.fill(P('M330 448 C380 440 426 464 454 502 C404 508 358 490 330 448 Z')); g.fillStyle = r.koyu; g.fill(P('M398 450 L414 460 L410 502 L394 498 Z')); for (const [x, y] of [[372, 628], [412, 612], [398, 652]]) { daire(g, x, y, 7); g.fill(); }
    cizgi(g, 'M470 520 C440 540 420 556 404 580', r.koyu, 9); });
  oyma(g, r, P('M512 668 C492 640 452 622 440 584 C462 556 562 556 584 584 C572 622 532 640 512 668 Z'), r.burun, 10); ayna(g, () => { g.fillStyle = r.koyu; g.fill(P('M458 590 C474 580 494 588 498 606 C482 612 466 606 458 590 Z')); });
}
// ---- Japonya: Dokuz Kuyruk ----
function kitsune(g, r) { // dokuz kuyruklu tilki: kuyruklar yelpaze gibi yelkeni kaplar
  for (const i of [4, -4, 3, -3, 2, -2, 1, -1, 0]) { g.save(); g.translate(512, 720); g.rotate(i * .36); const L = 640 - Math.abs(i) * 30, k = P(`M0 0 C-30 ${-L * .3} -92 ${-L * .5} -74 ${-L * .78} C-66 ${-L * .9} -30 ${-L * .96} 10 ${-L} C64 ${-L * .92} 92 ${-L * .74} 80 ${-L * .56} C68 ${-L * .34} 26 ${-L * .22} 0 0 Z`); oyma(g, r, k, r.islem, 16); g.save(); g.clip(k); g.fillStyle = r.isik; g.fill(P(`M-120 ${-L * .80} C-60 ${-L * .70} -40 ${-L * .84} 0 ${-L * .74} C40 ${-L * .84} 60 ${-L * .68} 130 ${-L * .76} L130 ${-L * 1.1} L-120 ${-L * 1.1} Z`)); g.restore(); cizgi(g, `M4 ${-L * .22} C-20 ${-L * .4} -34 ${-L * .5} -26 ${-L * .66} M12 ${-L * .24} C30 ${-L * .38} 46 ${-L * .5} 40 ${-L * .62}`, r.golge, 5); g.restore(); }
  oyma(g, r, P('M512 520 C600 560 640 700 640 800 C640 900 600 950 512 960 C424 950 384 900 384 800 C384 700 424 560 512 520 Z'), r.islem, 18); ayna(g, () => { oyma(g, r, P('M450 960 C420 960 396 940 400 900 C404 860 440 850 466 870 L490 960 Z'), r.islem, 10); cizgi(g, 'M452 760 C440 820 446 860 466 880', r.golge, 6); });
  oyma(g, r, P('M512 760 C470 720 420 680 386 610 C366 560 360 500 372 430 C410 450 440 480 462 510 C490 500 534 500 562 510 C584 480 614 450 652 430 C664 500 658 560 638 610 C604 680 554 720 512 760 Z'), r.islem, 18);
  ayna(g, () => { g.fillStyle = r.isik; g.fill(P('M390 470 C410 486 428 506 440 530 C420 540 404 556 396 580 C388 540 386 510 390 470 Z')); g.fill(P('M410 600 C440 584 476 600 484 624 C454 632 428 626 410 600 Z')); g.fillStyle = r.koyu; g.fill(P('M424 604 C446 596 466 606 474 620 C452 624 438 618 424 604 Z')); cizgi(g, 'M440 690 L382 672 M446 704 L392 706', r.golge, 5); }); g.fillStyle = r.isik; g.fill(P('M512 526 C526 552 526 576 512 598 C498 576 498 552 512 526 Z')); g.fillStyle = r.koyu; daire(g, 512, 744, 14); g.fill();
}
function oni(g, r) { // oni maskesi: boynuz, çatık kaş, diş
  ayna(g, () => { oyma(g, r, P('M392 316 C330 280 240 240 214 130 C208 90 216 60 230 34 C268 130 340 170 456 214 Z'), r.kemik, 18); for (const d of ['M250 160 C270 150 280 140 286 128', 'M290 214 C312 200 324 188 330 172', 'M340 258 C362 242 374 226 380 206']) cizgi(g, d, r.orta, 7);
    for (const [x, y, a, L] of [[250, 420, -1.5, 200], [230, 500, -1.75, 210], [240, 590, -2.0, 200], [270, 680, -2.25, 190], [270, 350, -1.2, 180]]) { g.save(); g.translate(x, y); g.rotate(a); oyma(g, r, yaprak(L, 40, .4), r.koyu, 8); g.restore(); } });
  oyma(g, r, P('M512 236 C650 226 770 300 790 430 C806 540 780 640 730 720 C690 800 640 900 512 920 C384 900 334 800 294 720 C244 640 218 540 234 430 C254 300 374 226 512 236 Z'), r.islem, 20);
  ayna(g, () => { g.fillStyle = r.koyu; g.fill(P('M280 400 C340 350 440 390 494 470 L470 500 C410 450 340 440 286 470 Z')); g.fill(P('M310 500 C350 460 430 476 464 530 C410 560 340 550 310 500 Z')); g.fillStyle = r.isik; g.beginPath(); g.ellipse(392, 512, 38, 24, .22, 0, TAU); g.fill(); g.fillStyle = r.koyu; daire(g, 398, 512, 12); g.fill(); cizgi(g, 'M300 600 C340 580 390 600 420 650 M320 680 C350 660 380 670 400 700 M440 290 C460 320 480 350 488 390 M390 300 C400 320 420 340 440 350', r.golge, 9); });
  oyma(g, r, P('M512 480 C540 540 580 580 596 620 C590 660 550 660 512 648 C474 660 434 660 428 620 C444 580 484 540 512 480 Z'), r.islem, 12); ayna(g, () => { g.fillStyle = r.koyu; g.beginPath(); g.ellipse(470, 628, 18, 11, -.3, 0, TAU); g.fill(); });
  g.fillStyle = r.koyu; g.fill(P('M340 716 C420 680 604 680 684 716 C672 800 610 850 512 854 C414 850 352 800 340 716 Z')); g.fillStyle = r.kemik; for (let i = -3; i <= 3; i++) { g.fillRect(512 + i * 44 - 19, 698 + Math.abs(i) * 3, 38, 40); if (Math.abs(i) < 3) g.fillRect(512 + i * 44 - 17, 802 - Math.abs(i) * 5, 34, 36); } ayna(g, () => { oyma(g, r, P('M350 706 C360 690 392 690 402 704 L380 800 Z'), r.kemik, 7); oyma(g, r, P('M396 836 L420 740 L446 850 Z'), r.kemik, 7); });
}
// ---- Avustralya: Güneyin Dişleri ----
function vatoz(g, r) { // üstten vatoz: kanatları yelkenin iki ucuna açılır
  cizgi(g, 'M512 640 C520 760 470 820 500 900 C516 950 560 960 590 1000', r.orta, 34); cizgi(g, 'M512 640 C520 760 470 820 500 900 C516 950 560 960 590 1000', r.islem, 18);
  oyma(g, r, P('M512 210 C556 210 590 220 616 246 C720 250 900 320 1000 520 C880 470 800 500 730 590 C680 660 610 690 512 700 C414 690 344 660 294 590 C224 500 144 470 24 520 C124 320 304 250 408 246 C434 220 468 210 512 210 Z'), r.islem, 20);
  ayna(g, () => { oyma(g, r, P('M440 244 C420 180 430 120 470 96 C492 130 500 180 496 226 Z'), r.islem, 13); g.fillStyle = r.krem; daire(g, 408, 292, 15); g.fill(); g.fillStyle = r.orta; daire(g, 408, 292, 6); g.fill(); for (let i = 0; i < 5; i++) cizgi(g, `M${440 - i * 5} ${400 + i * 38} q22 -14 40 4`, r.orta, 7);
    for (const d of ['M390 340 C290 350 190 400 110 450', 'M390 400 C310 420 240 450 190 480', 'M396 470 C340 500 300 530 280 560']) cizgi(g, d, r.golge, 7); for (const [x, y, k] of [[330, 330, 16], [270, 372, 14], [210, 392, 11], [340, 430, 13], [284, 456, 11], [350, 520, 12], [400, 580, 10], [160, 432, 8]]) { g.fillStyle = r.krem; daire(g, x, y, k); g.fill(); } });
  g.fillStyle = r.isik; g.fill(P('M512 330 L540 420 L512 620 L484 420 Z')); dalgalar(g, r.isik, 800, 3, 12, 170, 44);
}
function timsah(g, r) { // üstten tuzlu su timsahı: ağzı yelkenin tepesinde açık, kuyruğu eteğinde kıvrılır
  const omur = t => [512 + Math.sin(Math.max(0, t - .5) * 9.6) * 420 * Math.max(0, t - .5), 336 + t * 640], N = 60, sirt = []; let sol = '', sag = '';
  for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = omur(t), w = t < .46 ? 104 + 62 * Math.sin(t / .46 * PI) : Math.max(5, 104 * Math.pow((1 - t) / .54, .8)); sol += `${i ? 'L' : 'M'}${x - w} ${y} `; sag = `L${x + w} ${y} ` + sag; sirt.push([x, y, w]); }
  ayna(g, () => { for (const [d, x, y, a] of [['M420 420 L300 452 L232 372', 232, 372, -.35], ['M430 590 L290 600 L250 700', 250, 700, -2.6]]) { cizgi(g, d, r.orta, 92); cizgi(g, d, r.islem, 72); for (const b of [-.75, -.25, .25, .75]) { g.save(); g.translate(x, y); g.rotate(a + b); oyma(g, r, yaprak(104, 17, .3), r.islem, 6); g.restore(); } } });
  ayna(g, () => { oyma(g, r, P('M516 384 C440 386 390 350 384 288 C366 220 384 150 350 74 C340 40 372 18 400 34 C426 48 436 90 452 134 C470 190 486 230 516 262 Z'), r.islem, 16); g.fillStyle = r.krem; for (let i = 0; i < 7; i++) { const t = i / 6, x = 408 + t * 74, y = 50 + t * 176; g.fill(P(`M${x} ${y} L${x + 40} ${y + 26} L${x + 13} ${y + 30} Z`)); } });
  oyma(g, r, P(sol + sag + 'Z'), r.islem, 20); ayna(g, () => { g.fillStyle = r.orta; daire(g, 432, 296, 27); g.fill(); g.fillStyle = r.isik; daire(g, 432, 296, 20); g.fill(); g.fillStyle = r.islem; g.fillRect(428, 280, 8, 32); });
  for (let i = 2; i < N - 3; i += 4) { const [x, y, w] = sirt[i]; for (const k of i < 34 ? [-.70, -.36, 0, .36, .70] : [-.38, .38]) { const e = Math.max(7, w * .13), h = Math.max(12, e * 1.5); g.fillStyle = Math.abs(k) < .4 && i < 34 ? r.isik : r.golge; g.fill(P(`M${x + k * w - e} ${y + h} L${x + k * w} ${y - h} L${x + k * w + e} ${y + h} Z`)); } }
}

export const DESEN = { altinElma, sutunlar, skarabe, kobra, baobab, anansi, atesKusu, mamut, kano, vendigo, kris, kaplan, kitsune, oni, vatoz, timsah, badem, anason, kuzgun, usturlap, capa, siren, dumen, fener, ejder, kaplumbaga, turna, lotusGonca: lotus(2, false), lotusAcik: lotus(3, false), lotusTac: lotus(4, true), pala, boga: boga(false), sancakboga: boga(true), baykus, kristal, yunus, ahtapot, yaba, zincirliCapa, can, yarimTac };
