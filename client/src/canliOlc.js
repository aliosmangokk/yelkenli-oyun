// YALNIZ GELİŞTİRME: tools/deniz-canlisi/olc.mjs açar. Sürünün gerçek yükünü ölçer ve yerel alıcıya yollar.
const kare = () => new Promise(requestAnimationFrame), med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
export async function olc(adres) {
  const yaz = m => fetch(adres, { method: 'POST', body: m }), W = window, R = W.__o.R, gl = R.getContext(), px = new Uint8Array(4), ORNEK = 160, TEKRAR = 3;
  try {
    const uz = gl.getExtension('WEBGL_debug_renderer_info'); await yaz(`${uz ? gl.getParameter(uz.UNMASKED_RENDERER_WEBGL) : '?'} · ${R.domElement.width}x${R.domElement.height}`);
    // Aynı an, aynı deniz: canlılar gizli ve açık art arda çizilir; fark yalnız canlıların yüküdür
    const cek = () => { const t = performance.now(); for (let i = 0; i < TEKRAR; i++) W.__ciz(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t) / TEKRAR; };
    const cift = async (ad = null) => { const M = W.__suru.meshler, g = M.map(m => m.visible), A = [], D = []; for (let i = 0; i < 10; i++) cek(); for (let i = 0; i < ORNEK; i++) { M.forEach(m => { m.visible = false; }); const a = cek(); M.forEach((m, j) => { m.visible = g[j] && (!ad || m.name === ad); }); D.push(cek() - a); A.push(a); if (i % 10 === 9) await kare(); } M.forEach((m, j) => { m.visible = g[j]; }); return [med(A), med(D)]; };
    const akis = async sn => { const a = [], b = await kare(); let o = b; while (o - b < sn * 1000) { const t = await kare(); a.push(t - o); o = t; } a.sort((x, y) => x - y); return `${(a.length * 1000 / (o - b)).toFixed(0)} FPS, karelerin %99'u ${a[a.length * .99 | 0].toFixed(1)} ms altında, en uzun ${a[a.length - 1].toFixed(1)} ms`; };
    for (const [n, gorus, ad, hepsiSicra] of [[1, 230, '1 canlı, oyun kamerası'], [10, 230, '10 canlı, oyun kamerası'], [50, 230, '50 canlı, oyun kamerası'], [50, 380, '50 canlı, hepsi ekranda'], [50, 380, '50 canlı, hepsi aynı anda suya düşer', true]]) {
      W.__dur(true); W.__doldur(n); W.__gorus(gorus); W.__oto(true); W.__ileri(24);
      if (hepsiSicra) { const h = W.__suru.hepsi; h.forEach(c => { c.sn = 1e3; }); W.__oto(false); for (let i = 0; i < 1500 && h.some(c => W.__suru.mesgul(c)); i++) W.__adim(1 / 60, false); h.forEach(c => W.__suru.yap(c, 'sicra')); W.__ileri(6.9 * Math.sqrt(W.__suru.oran)); }
      const [bos, fark] = await cift(), i = R.info.render, g = W.__suru.hepsi.filter(c => c.gorunur).length;
      await yaz(`${ad}: ekranda ${g} · deniz ve gemi ${bos.toFixed(2)} ms, canlıların eklediği ${fark.toFixed(2)} ms (120 FPS karesinin %${(fark / 8.333 * 100).toFixed(1)}'i) · işlemci ${W.__islem().toFixed(3)} ms · ${i.calls} çizim, ${i.triangles} üçgen (sahne toplamı)`);
      if (n === 50) { const p = []; for (const k of ['gövde', 'yüzüş izi', 'olay suyu', 'damla']) p.push(`${k} ${(await cift(k))[1].toFixed(2)}`); await yaz(`   katmanlar (ms): ${p.join(' · ')}`); }
    }
    W.__oto(true); W.__gorus(230); for (const n of [0, 50, 0, 50]) { W.__doldur(n); W.__dur(false); await kare(); await kare(); await yaz(`serbest akış, ${n} canlı: ${await akis(6)}`); }
    await yaz('BİTTİ');
  } catch (e) { await yaz('HATA ' + (e.stack || e)); }
}
