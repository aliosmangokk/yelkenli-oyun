// Güneş Tutulması — Map 1 boss ambiyans yönetmeni.
// Boss denize inince: sinema şeritleri, gökyüzünde ay güneşi örter (elmas yüzük parlaması),
// sahne bakır-kızıl karanlığa gömülür, sert şimşekte boss belirir, isim kartı ve boss müziği başlar.
// Boss batınca tutulma açılır, ışık geri döner, zafer akoru çalar.
// Maliyet: 3D tarafta 0 ek draw call (yalnız son geçiş renk derecelendirmesi + ışık değerleri);
// 2D gökyüzü tuvali yalnız giriş/çıkış sinematiği sırasında çizilir.

const GIRIS = {
  serit: 0.0,      // sinema şeritleri iner
  kararBas: 0.15,  // karanlık başlar
  ayBas: 0.45,     // ay güneşin önüne kaymaya başlar
  ayBit: 2.35,     // tam tutulma
  simsek: 2.6,     // sert şimşek → boss belirir
  kart: 2.85,      // isim kartı
  kartBit: 5.9,
  gokBit: 6.6,     // gökyüzü diski kaybolur
  seritBit: 6.4,
  bitis: 7.0
};
const CIKIS_SURE = 4.2;

export function tutulmaKur({ atmosfer, firtina, sarsit, muzik, ad = 'Güneş Tutulması Kalyonu', altYazi = 'Sv.8 · Dünya Bossu' }) {
  // ---- DOM katmanları ----
  const kok = document.createElement('div');
  kok.id = 'tutulma-katman';
  kok.innerHTML = `
    <div class="tt-serit tt-ust"></div><div class="tt-serit tt-alt"></div>
    <canvas class="tt-gok"></canvas>
    <div class="tt-kart">
      <div class="tt-ust-yazi">Gökyüzü karardı</div>
      <div class="tt-ad"></div>
      <div class="tt-cizgi"><span></span><i></i><span></span></div>
      <div class="tt-alt-yazi"></div>
    </div>`;
  const stil = document.createElement('style');
  stil.textContent = `
#tutulma-katman{position:fixed;inset:0;pointer-events:none;z-index:9000;overflow:hidden}
#tutulma-katman .tt-serit{position:absolute;left:0;right:0;height:10.5vh;background:#000;transition:transform .75s cubic-bezier(.2,.8,.2,1)}
#tutulma-katman .tt-ust{top:0;transform:translateY(-101%)}
#tutulma-katman .tt-alt{bottom:0;transform:translateY(101%)}
#tutulma-katman.serit .tt-serit{transform:translateY(0)}
#tutulma-katman .tt-gok{position:absolute;left:50%;top:-2vh;width:min(58vh,640px);height:min(58vh,640px);transform:translateX(-50%);opacity:0;transition:opacity .9s ease}
#tutulma-katman.gok .tt-gok{opacity:1}
#tutulma-katman .tt-kart{position:absolute;left:0;right:0;top:44vh;text-align:center;opacity:0;transform:translateY(10px);transition:opacity 1.1s ease,transform 1.4s cubic-bezier(.2,.8,.2,1);font-family:Georgia,'Times New Roman',serif}
#tutulma-katman.kart .tt-kart{opacity:1;transform:translateY(0)}
#tutulma-katman .tt-ust-yazi{font-size:clamp(11px,1.25vh,14px);letter-spacing:.55em;text-transform:uppercase;color:#d9a46a;opacity:.85;margin-bottom:1.1vh;text-shadow:0 0 12px rgba(0,0,0,.9)}
#tutulma-katman .tt-ad{font-size:clamp(28px,5.4vh,64px);font-weight:400;letter-spacing:.9em;text-transform:uppercase;line-height:1.1;
  background:linear-gradient(180deg,#fff6dc 0%,#ffd27a 38%,#e58a2e 70%,#8a3410 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 0 18px rgba(255,120,40,.45)) drop-shadow(0 2px 2px rgba(0,0,0,.9));transition:letter-spacing 3.2s cubic-bezier(.15,.85,.2,1);padding-left:.9em}
#tutulma-katman.kart .tt-ad{letter-spacing:.22em;padding-left:.22em}
#tutulma-katman .tt-cizgi{display:flex;align-items:center;justify-content:center;gap:14px;margin:1.4vh auto 1.2vh;width:min(70vw,760px)}
#tutulma-katman .tt-cizgi span{flex:1;height:1px;background:linear-gradient(90deg,transparent,#e8a04e,transparent);transform:scaleX(0);transition:transform 1.6s cubic-bezier(.2,.8,.2,1) .25s}
#tutulma-katman.kart .tt-cizgi span{transform:scaleX(1)}
#tutulma-katman .tt-cizgi i{width:9px;height:9px;border-radius:50%;background:#0b0505;box-shadow:0 0 0 1.5px #ffcf7a,0 0 14px 3px rgba(255,150,60,.75)}
#tutulma-katman .tt-alt-yazi{font-size:clamp(12px,1.6vh,18px);letter-spacing:.32em;text-transform:uppercase;color:#f0c89a;text-shadow:0 0 10px rgba(0,0,0,.95)}
`;
  document.head.appendChild(stil);
  document.body.appendChild(kok);
  kok.querySelector('.tt-ad').textContent = ad;
  kok.querySelector('.tt-alt-yazi').textContent = altYazi;
  const ustYazi = kok.querySelector('.tt-ust-yazi');
  const gokCv = kok.querySelector('.tt-gok');
  const g = gokCv.getContext('2d');
  const GW = 640;
  gokCv.width = gokCv.height = GW;

  // Korona ışınları (sabit rastgele dağılım, yavaş döner)
  const ISIN = 120;
  const isinlar = Array.from({ length: ISIN }, (_, i) => ({
    a: (i / ISIN) * Math.PI * 2 + (Math.random() - .5) * .05,
    boy: .35 + Math.random() * Math.random() * 1.25,
    kal: .6 + Math.random() * 1.8,
    faz: Math.random() * 6.28
  }));

  // ---- Durum ----
  let faz = 'yok', t = 0, k = 0, flas = 0, kartKapandi = false;
  let bossGizli = false;
  let cikisZafer = true, cikisK0 = 1;

  function sinif(ad, acik) { kok.classList.toggle(ad, !!acik); }
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

  // ayOrt: 0 = ay güneşin solunda (açık), 1 = tam örtülü, 2 = sağa geçmiş (açılıyor)
  function gokCiz(ayOrt, koronaG, elmas, zaman) {
    const c = GW / 2, R = GW * .12;
    g.clearRect(0, 0, GW, GW);
    g.globalCompositeOperation = 'lighter';
    // Geniş sıcak hale
    const haleG = .25 + koronaG * .75;
    let gr = g.createRadialGradient(c, c, R * .9, c, c, GW * .5);
    gr.addColorStop(0, `rgba(255,170,90,${.34 * haleG})`);
    gr.addColorStop(.35, `rgba(200,80,40,${.14 * haleG})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, GW, GW);
    // Korona ışınları
    if (koronaG > .01) {
      g.save(); g.translate(c, c); g.rotate(zaman * .02);
      for (const s of isinlar) {
        const titre = .82 + .18 * Math.sin(zaman * .9 + s.faz);
        const L = R * (1 + s.boy * titre * koronaG * 1.6);
        const ca = Math.cos(s.a), sa = Math.sin(s.a);
        const lg = g.createLinearGradient(ca * R, sa * R, ca * L, sa * L);
        lg.addColorStop(0, `rgba(255,236,200,${.5 * koronaG})`);
        lg.addColorStop(1, 'rgba(255,140,60,0)');
        g.strokeStyle = lg; g.lineWidth = s.kal;
        g.beginPath(); g.moveTo(ca * R * .98, sa * R * .98); g.lineTo(ca * L, sa * L); g.stroke();
      }
      g.restore();
      // İç korona halkası
      gr = g.createRadialGradient(c, c, R * .96, c, c, R * 1.55);
      gr.addColorStop(0, `rgba(255,248,230,${.95 * koronaG})`);
      gr.addColorStop(.18, `rgba(255,210,150,${.55 * koronaG})`);
      gr.addColorStop(1, 'rgba(255,120,50,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(c, c, R * 1.6, 0, Math.PI * 2); g.fill();
    }
    // Güneş diski (ay örttükçe görünmez olur)
    g.globalCompositeOperation = 'source-over';
    const gunesG = 1; // ay diski üstüne çizildiği için örtülen kısım kendiliğinden kaybolur
    {
      g.globalCompositeOperation = 'lighter';
      gr = g.createRadialGradient(c, c, 0, c, c, R * 1.05);
      gr.addColorStop(0, `rgba(255,252,240,${gunesG})`);
      gr.addColorStop(.85, `rgba(255,220,150,${gunesG})`);
      gr.addColorStop(1, 'rgba(255,170,80,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(c, c, R * 1.05, 0, Math.PI * 2); g.fill();
      g.globalCompositeOperation = 'source-over';
    }
    // Ay diski: tuvalden oyulur → arkasındaki kararmış deniz görünür, ay gerçekten gökyüzünde bir boşluk gibi durur
    const ayX = c + (ayOrt - 1) * R * 2.3, ayY = c - (ayOrt - 1) * R * .18;
    g.globalCompositeOperation = 'destination-out';
    gr = g.createRadialGradient(ayX, ayY, R * .9, ayX, ayY, R * 1.02);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,.96)');
    g.fillStyle = gr; g.beginPath(); g.arc(ayX, ayY, R * 1.015, 0, Math.PI * 2); g.fill();
    // Ayın kenarında ince sıcak çizgi (kenar ışığı)
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(255,190,120,${.22 + .4 * koronaG})`; g.lineWidth = 1.2;
    g.beginPath(); g.arc(ayX, ayY, R * 1.015, 0, Math.PI * 2); g.stroke();
    g.globalCompositeOperation = 'source-over';
    // Elmas yüzük
    if (elmas > .01) {
      g.globalCompositeOperation = 'lighter';
      const ex = c + R * .93 * (ayOrt < 1 ? 1 : -1), ey = c - R * .22 * (ayOrt < 1 ? 1 : -1);
      gr = g.createRadialGradient(ex, ey, 0, ex, ey, R * 1.4);
      gr.addColorStop(0, `rgba(255,255,255,${elmas})`);
      gr.addColorStop(.08, `rgba(255,245,220,${.85 * elmas})`);
      gr.addColorStop(.35, `rgba(255,190,120,${.22 * elmas})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, GW, GW);
      g.strokeStyle = `rgba(255,250,235,${.8 * elmas})`; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(ex - R * 1.6 * elmas, ey); g.lineTo(ex + R * 1.6 * elmas, ey);
      g.moveTo(ex, ey - R * .9 * elmas); g.lineTo(ex, ey + R * .9 * elmas); g.stroke();
      g.globalCompositeOperation = 'source-over';
    }
  }

  function bitirTemiz() {
    faz = 'yok'; k = 0; flas = 0; bossGizli = false;
    sinif('serit', false); sinif('gok', false); sinif('kart', false);
    firtina?.firtinaZorla(0);
    atmosfer(0, 0);
  }

  return {
    get aktif() { return faz !== 'yok'; },
    get bossGizli() { return bossGizli; },
    // Boss denize indi
    basla() {
      if (faz === 'giris' || faz === 'aktif') return;
      faz = 'giris'; t = 0; flas = 0; bossGizli = true; kartKapandi = false;
      ustYazi.textContent = 'Gökyüzü karardı';
      kok.querySelector('.tt-ad').textContent = ad;
      kok.querySelector('.tt-alt-yazi').textContent = altYazi;
      sinif('serit', true); sinif('gok', true); sinif('kart', false);
      firtina?.firtinaZorla(1);
      muzik?.giris();
    },
    // Boss batırıldı (zafer) ya da sahneden çıktı (sessiz kapanış)
    bitir(zafer = true) {
      if (faz === 'yok' || faz === 'cikis') return;
      bossGizli = false;
      cikisZafer = zafer; cikisK0 = k; faz = 'cikis'; t = 0; kartKapandi = false;
      sinif('kart', false);
      if (zafer) {
        ustYazi.textContent = 'Işık geri döndü';
        kok.querySelector('.tt-ad').textContent = 'Tutulma sona erdi';
        kok.querySelector('.tt-alt-yazi').textContent = ad + ' batırıldı';
        sinif('serit', true); sinif('gok', true);
        muzik?.zafer();
      } else {
        sinif('serit', false); sinif('gok', false);
        muzik?.dur();
      }
    },
    guncelle(dt, zaman) {
      if (faz === 'yok') return;
      t += dt;
      flas = Math.max(0, flas - dt * 2.6);
      if (faz === 'giris') {
        k = ease((t - GIRIS.kararBas) / 2.3);
        const ay = Math.min(1, Math.max(0, (t - GIRIS.ayBas) / (GIRIS.ayBit - GIRIS.ayBas)));
        const ayOrt = ease(ay);
        const korona = ease((t - GIRIS.ayBit + .35) / .9);
        const elmasT = t - (GIRIS.ayBit - .12);
        const elmas = elmasT > 0 && elmasT < .55 ? Math.sin((elmasT / .55) * Math.PI) : 0;
        if (t < GIRIS.gokBit + 1) gokCiz(ayOrt, korona, elmas, zaman);
        if (bossGizli && t >= GIRIS.simsek) {
          bossGizli = false;
          flas = 1.25;
          firtina?.simsekCak(true);
          sarsit?.(1.7, .7);
          muzik?.vurus();
        }
        if (!kartKapandi && t >= GIRIS.kart) sinif('kart', true);
        if (!kartKapandi && t >= GIRIS.kartBit) { sinif('kart', false); kartKapandi = true; }
        if (t >= GIRIS.seritBit) sinif('serit', false);
        if (t >= GIRIS.gokBit) sinif('gok', false);
        if (t >= GIRIS.bitis) { faz = 'aktif'; k = 1; }
      } else if (faz === 'aktif') {
        // Savaş boyunca karanlık biraz açılır: hedefler ve gülleler net okunur
        k = Math.max(.86, k - dt * .08);
        const p = firtina?.simsekParilti || 0; // atmosferdeki şimşekler de sahneyi aydınlatır
        if (p > .9 && flas < .35) flas = Math.max(flas, (p - .9) * .9);
      } else if (faz === 'cikis') {
        const sure = cikisZafer ? CIKIS_SURE : 1.2;
        const u = Math.min(1, t / sure);
        k = cikisK0 * (1 - ease(u));
        if (cikisZafer) {
          const ayOrt = 1 + ease(Math.min(1, t / 2.6));
          const korona = 1 - ease(t / 1.6);
          const elmasT = t - .15;
          const elmas = elmasT > 0 && elmasT < .7 ? Math.sin((elmasT / .7) * Math.PI) : 0;
          if (t < 3.4) gokCiz(ayOrt, korona, elmas, zaman);
          if (t > .1 && t < .2 && flas < .3) flas = .55;
          if (t >= .9 && !kartKapandi) { sinif('kart', true); kartKapandi = true; }
          if (t >= 3.0) { sinif('kart', false); sinif('gok', false); }
          if (t >= 3.3) sinif('serit', false);
        }
        if (u >= 1) { bitirTemiz(); return; }
      }
      atmosfer(k, flas);
    },
    sifirla: bitirTemiz
  };
}
