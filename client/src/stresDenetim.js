// Faz 1 Canlı 50-Gemi Savaş Stresi & V4.2 ↔ V4.3 ↔ V4.4 A/B/C Denetim Paneli
// Yalnız ?stres veya ?denetim URL parametresiyle tembel yüklenir; normal oyunda 0 KB / 0 ms maliyeti vardır.

export function stresDenetimKur(ctx) {
  const {
    R, S, oyuncu, uzakOyuncular, dusmanlar, gulleHavuz, fx, ses,
    agOlaylar, haritaGecis, aktifHaritaAl,
    grafikProfilAl, grafikProfilAyarla, ayarlarUiGuncelle, GEMI_MODELLERI
  } = ctx;

  const params = new URLSearchParams(location.search);
  const hamAdet = Number(params.get('stres'));
  const hedefBotSayi = Number.isFinite(hamAdet) && hamAdet >= 1 ? Math.max(10, Math.min(80, Math.round(hamAdet))) : 50;
  const PROFIL_SIRA = ['v42', 'v43', 'v45'];

  // Zero-GC 240 karelik halka tampon (FPS + 1% Low + ortalama kare ms)
  const BUF_N = 240;
  const kareMs = new Float64Array(BUF_N);
  const sirali = new Float64Array(BUF_N);
  let bufIdx = 0, bufDol = 0, sonT = performance.now();

  let aktifStres = false;
  let botlar = [];
  let salvoZaman = 0;
  let abAktif = false;
  let haritaTestAktif = false;

  // Kompakt koyu pirinç yüzer panel
  const panel = document.createElement('div');
  panel.id = 'stres-denetim-panel';
  panel.style.cssText = [
    'position:fixed;right:12px;bottom:12px;z-index:9999;width:336px;',
    'background:rgba(10,12,16,.93);color:#efe4cc;border:1.5px solid #c69a50;',
    'border-radius:8px;padding:10px 12px;font:500 12px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;',
    'box-shadow:0 12px 34px rgba(0,0,0,.78);user-select:none'
  ].join('');
  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;border-bottom:1px solid rgba(198,154,80,.35);padding-bottom:5px">
      <strong style="color:#ffd878;font-size:12.5px">⚓ Stres &amp; V4.2/V4.3/V4.5 Denetim</strong>
      <span id="sd-profil" style="padding:2px 6px;border-radius:4px;background:#1d3a2f;color:#8ef0ff;font-weight:700"></span>
    </div>
    <div id="sd-metrik" style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;margin-bottom:8px;font-size:11.5px"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">
      <button id="sd-btn-profil" style="cursor:pointer;padding:6px;border-radius:5px;border:1px solid #c69a50;background:#1c2530;color:#ffe6a3;font-weight:700">V4.2 → V4.3 → V4.5</button>
      <button id="sd-btn-stres" style="cursor:pointer;padding:6px;border-radius:5px;border:1px solid #e06a4a;background:#3a1914;color:#ffd0c2;font-weight:700">${hedefBotSayi} Gemi Başlat</button>
      <button id="sd-btn-ab" style="cursor:pointer;padding:6px;border-radius:5px;border:1px solid #59b4d1;background:#132a36;color:#bdeeff;font-weight:700">3'lü A/B/C Kıyas</button>
      <button id="sd-btn-harita" style="cursor:pointer;padding:6px;border-radius:5px;border:1px solid #8a72cc;background:#211936;color:#decbff;font-weight:700">4 Harita Sızıntı</button>
    </div>
    <div id="sd-log" style="font-size:11px;color:#c9d6df;background:rgba(0,0,0,.38);padding:6px 7px;border-radius:5px;min-height:36px;white-space:pre-wrap">Hazır · ?stres=${hedefBotSayi} · 512 FIFO Gülle</div>
  `;
  document.body.appendChild(panel);

  const elProfil = panel.querySelector('#sd-profil');
  const elMetrik = panel.querySelector('#sd-metrik');
  const elLog = panel.querySelector('#sd-log');
  const btnProfil = panel.querySelector('#sd-btn-profil');
  const btnStres = panel.querySelector('#sd-btn-stres');
  const btnAb = panel.querySelector('#sd-btn-ab');
  const btnHarita = panel.querySelector('#sd-btn-harita');

  const logla = txt => { elLog.textContent = txt; };

  function girisEkraniKapat() {
    const ge = document.getElementById('giris-ekran');
    if (ge && !ge.classList.contains('gizli')) {
      ge.classList.add('gizli');
      ge.style.display = 'none';
    }
  }

  function istatistikHesapla() {
    const n = bufDol;
    if (!n) return { fps: 0, low1: 0, ortMs: 0 };
    let top = 0;
    for (let i = 0; i < n; i++) {
      const v = kareMs[i];
      top += v;
      sirali[i] = v;
    }
    const dilim = sirali.subarray(0, n);
    dilim.sort();
    const ortMs = top / n;
    const p99Ms = dilim[Math.min(n - 1, Math.floor(n * 0.99))];
    return {
      fps: Math.round(1000 / Math.max(0.5, ortMs)),
      low1: Math.round(1000 / Math.max(0.5, p99Ms)),
      ortMs
    };
  }

  function stresBaslat() {
    if (aktifStres) return;
    girisEkraniKapat();
    aktifStres = true;
    botlar = [];
    const modeller = (GEMI_MODELLERI && GEMI_MODELLERI.length) ? GEMI_MODELLERI : [{ id: 'sancak', maxHp: 300 }];
    const renkler = ['#dfd4bc', '#8b1e1e', '#1c4d66', '#2a5a3a', '#4a2666', '#b8860b'];
    const cx = oyuncu.x, cz = oyuncu.z;

    for (let i = 0; i < hedefBotSayi; i++) {
      const id = `stres_bot_${i}`;
      // %60 ekran içi çatışma halkası (38..145m), %40 frustum dışı ama AOI içi (195..310m)
      const iceride = i < Math.round(hedefBotSayi * 0.6);
      const r = iceride ? (38 + (i % 7) * 15) : (195 + (i % 6) * 20);
      const aci = (i / hedefBotSayi) * Math.PI * 2;
      const model = modeller[i % modeller.length];
      const maxHp = Math.max(200, model.maxHp || 300);
      const hpOran = 0.28 + (i % 6) * 0.11; // %28..%83 can → hasarGorunum shader'ı aktif!
      const b = {
        id,
        r,
        aci,
        omega: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 5) * 0.03),
        modelId: model.id,
        maxHp,
        hp: Math.round(maxHp * hpOran),
        yelken: renkler[i % renkler.length],
        x: cx + Math.cos(aci) * r,
        z: cz + Math.sin(aci) * r,
        h: aci + Math.PI * 0.5
      };
      botlar.push(b);
      agOlaylar.oyuncuGuncellendi({
        id: b.id,
        ad: `Bot-${i + 1}`,
        gemiModeli: b.modelId,
        x: b.x, z: b.z, h: b.h, v: 9.5,
        hp: b.hp, maxHp: b.maxHp, sh: i % 4 === 0 ? 40 : 0,
        yelken: b.yelken, yelkenFloat: 0.35
      });
    }
    btnStres.textContent = `${hedefBotSayi} Gemi Durdur`;
    btnStres.style.background = '#5a1e16';
    logla(`${hedefBotSayi} gemi + ~380 uçan gülle + kalkan/hasar aktif.\nV4.2 / V4.3 / V4.5 canlı kıyaslanabilir.`);
  }

  function stresDurdur() {
    if (!aktifStres) return;
    aktifStres = false;
    for (const b of botlar) agOlaylar.oyuncuAyrildi(b.id);
    botlar.length = 0;
    gulleHavuz?.hepsiniTemizle?.();
    const kalan = [...uzakOyuncular.keys()].filter(k => k.startsWith('stres_bot_')).length;
    btnStres.textContent = `${hedefBotSayi} Gemi Başlat`;
    btnStres.style.background = '#3a1914';
    logla(`Stres durduruldu · Kalan sentetik gemi: ${kalan} (${kalan === 0 ? 'TEMİZ' : 'SIZINTI!'})`);
  }

  function stresAdim(dt) {
    if (!aktifStres || !botlar.length) return;
    const cx = oyuncu.x, cz = oyuncu.z;
    for (let i = 0; i < botlar.length; i++) {
      const b = botlar[i];
      b.aci += b.omega * dt;
      b.x = cx + Math.cos(b.aci) * b.r;
      b.z = cz + Math.sin(b.aci) * b.r;
      b.h = -b.aci + (b.omega > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      agOlaylar.oyuncuGuncellendi({
        id: b.id, ad: `Bot-${i + 1}`, gemiModeli: b.modelId,
        x: b.x, z: b.z, h: b.h, v: 9.5,
        hp: b.hp, maxHp: b.maxHp, sh: i % 4 === 0 ? 40 : 0,
        yelken: b.yelken, yelkenFloat: 0.35
      });
    }
    // 50 gemilik tam borda yükü: eşzamanlı ~350–420 uçan gülle (512 FIFO havuzu testi!)
    salvoZaman -= dt;
    if (salvoZaman <= 0) {
      salvoZaman = 0.08;
      const paket = Math.min(28, Math.max(8, Math.round(botlar.length * 0.55)));
      for (let s = 0; s < paket; s++) {
        const a = botlar[(Math.random() * botlar.length) | 0];
        const h = botlar[(Math.random() * botlar.length) | 0];
        if (!a || !h || a === h) continue;
        gulleHavuz?.ekle?.({
          ox: a.x, oy: 2.2, oz: a.z,
          px: h.x, py: 1.5, pz: h.z,
          h: 9 + Math.random() * 5, ft: 0.95 + Math.random() * 0.45,
          t: 0, muhimmat: s % 3 === 0 ? 'alev' : s % 3 === 1 ? 'kar' : 'demir',
          sahip: 'stres', aticiId: a.id, tekSes: s === 0
        }, 2.2, 1.5, null);
      }
    }
  }

  const bekle = ms => new Promise(r => setTimeout(r, ms));

  async function abKiyasCalistir() {
    if (abAktif) return;
    abAktif = true;
    const orjProfil = grafikProfilAl();

    const olc = async (p) => {
      if (aktifStres) stresDurdur();
      grafikProfilAyarla(p);
      ayarlarUiGuncelle?.();
      await bekle(150);
      stresBaslat(); // Her profilde kalıp (yelken birleştirme dahil) profilin kendi ayarıyla kurulur
      logla(`A/B/C Kıyas: ${p.toUpperCase()} ısınıyor...`);
      await bekle(900);
      bufDol = 0; bufIdx = 0;
      logla(`A/B/C Kıyas: ${p.toUpperCase()} ölçülüyor (3.2 sn)...`);
      await bekle(3200);
      const st = istatistikHesapla();
      return {
        profil: p,
        fps: st.fps,
        low1: st.low1,
        ortMs: Number(st.ortMs.toFixed(2)),
        dc: R.info.render.calls,
        tri: R.info.render.triangles,
        geo: R.info.memory.geometries,
        tex: R.info.memory.textures,
        gulle: gulleHavuz?.aktifSayi || 0,
        ses: ses?.aktifSesSayisi || 0
      };
    };

    const r42 = await olc('v42');
    const r43 = await olc('v43');
    const r45 = await olc('v45');
    stresDurdur();
    grafikProfilAyarla(orjProfil);
    ayarlarUiGuncelle?.();

    const rapor = { zaman: new Date().toISOString(), gemi: hedefBotSayi, v42: r42, v43: r43, v45: r45 };
    window.__stresRapor = { ...(window.__stresRapor || {}), abc: rapor };
    logla(
      `V4.2: ${r42.fps} FPS (1%:${r42.low1}) · ${r42.dc} DC\n` +
      `V4.3: ${r43.fps} FPS (1%:${r43.low1}) · ${r43.dc} DC\n` +
      `V4.5: ${r45.fps} FPS (1%:${r45.low1}) · ${r45.dc} DC (${r45.dc - r42.dc} DC)`
    );
    abAktif = false;
  }

  async function haritaSizintiTesti() {
    if (haritaTestAktif) return;
    haritaTestAktif = true;
    girisEkraniKapat();
    const basHarita = aktifHaritaAl();
    const bas = {
      geo: R.info.memory.geometries,
      tex: R.info.memory.textures,
      cocuk: S.children.length
    };
    const sira = ['map3', 'map2', 'map1', 'ruh', basHarita];
    for (const hid of sira) {
      logla(`Harita sızıntı testi → ${hid} geçiliyor...`);
      haritaGecis(hid);
      await bekle(1300);
    }
    await bekle(1200);
    const son = {
      geo: R.info.memory.geometries,
      tex: R.info.memory.textures,
      cocuk: S.children.length
    };
    const dGeo = son.geo - bas.geo;
    const dTex = son.tex - bas.tex;
    const dCoc = son.cocuk - bas.cocuk;
    const temiz = Math.abs(dGeo) <= 4 && Math.abs(dTex) <= 6 && Math.abs(dCoc) <= 4;
    const rapor = { basHarita, bas, son, delta: { geo: dGeo, tex: dTex, cocuk: dCoc }, temiz };
    window.__stresRapor = { ...(window.__stresRapor || {}), haritaSizinti: rapor };
    logla(
      `4 Harita Sızıntı (${temiz ? 'GEÇTİ' : 'KONTROL'}):\n` +
      `Geo Δ:${dGeo} (${bas.geo}→${son.geo}) · Tex Δ:${dTex} (${bas.tex}→${son.tex}) · Sahne Δ:${dCoc}`
    );
    haritaTestAktif = false;
  }

  btnProfil.addEventListener('click', () => {
    const idx = PROFIL_SIRA.indexOf(grafikProfilAl());
    const sonraki = PROFIL_SIRA[(idx + 1) % PROFIL_SIRA.length];
    grafikProfilAyarla(sonraki);
    ayarlarUiGuncelle?.();
    bufDol = 0; bufIdx = 0;
    logla(`Aktif profil → ${sonraki.toUpperCase()}`);
  });
  btnStres.addEventListener('click', () => { if (aktifStres) stresDurdur(); else stresBaslat(); });
  btnAb.addEventListener('click', () => { abKiyasCalistir(); });
  btnHarita.addEventListener('click', () => { haritaSizintiTesti(); });

  let sonUiT = 0;
  function izle(simdi) {
    requestAnimationFrame(izle);
    const dtMs = Math.max(0.5, Math.min(200, simdi - sonT));
    sonT = simdi;
    kareMs[bufIdx] = dtMs;
    bufIdx = (bufIdx + 1) % BUF_N;
    if (bufDol < BUF_N) bufDol++;

    if (aktifStres) stresAdim(Math.min(0.05, dtMs / 1000));

    if (simdi - sonUiT >= 450) {
      sonUiT = simdi;
      const p = grafikProfilAl().toUpperCase();
      elProfil.textContent = p;
      elProfil.style.color = p === 'V44' ? '#8ef0ff' : p === 'V43' ? '#72ffb8' : '#ffe278';
      const st = istatistikHesapla();
      const mem = R.info.memory;
      const ren = R.info.render;
      const topGemi = 1 + uzakOyuncular.size + dusmanlar.length;
      const sesSay = ses?.aktifSesSayisi ?? 0;
      elMetrik.innerHTML =
        `<div>FPS: <b style="color:#72ffb8">${st.fps}</b> (1%:${st.low1})</div>` +
        `<div>Kare: <b>${st.ortMs.toFixed(1)} ms</b></div>` +
        `<div>Draw: <b>${ren.calls}</b> DC</div>` +
        `<div>Üçgen: <b>${(ren.triangles / 1000).toFixed(1)}k</b></div>` +
        `<div>VRAM: <b>${mem.geometries}G / ${mem.textures}T</b></div>` +
        `<div>Sahne: <b>${S.children.length}</b> obj</div>` +
        `<div>Gemi: <b>${topGemi}</b> · Ses: <b>${sesSay}</b></div>` +
        `<div>Gülle: <b>${gulleHavuz?.aktifSayi || 0}</b>/${gulleHavuz?.kapasite || 0}</div>`;
    }
  }
  requestAnimationFrame(izle);

  if (params.get('oto') === '1') {
    setTimeout(() => stresBaslat(), 1200);
  }
}
