import { RUTBELER, rutbeBul, rutbeMadalyonSvg } from '../../shared/rutbe.js';

// 4 kritik evrim basamağı yan yana: Demir → Danger Turuncu-Kızıl → Kan Kırmızısı → Kara Sancak Obsidyen
const SAHNE_VARSAYILAN = [3, 8, 12, 15];
const sahnelerEl = document.getElementById('sahneler');
const katalogEl = document.getElementById('katalog');
const btnSabit = document.getElementById('btn-sabit');
let sabitMod = false;

let ac = null;
function muhurSesiCal(sv = 1) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ac) ac = new AC();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime;
    // Rütbe yükseldikçe daha tok, ağır ve tehditkâr tunç/obsidyen mühür yankısı
    const baz = sv >= 13 ? 118 : sv >= 10 ? 148 : sv >= 7 ? 178 : 225;
    const katmanlar = sv >= 13 ? [0.5, 1, 1.5, 2.02] : sv >= 10 ? [0.5, 1, 1.5] : [1, 1.25, 1.5];
    katmanlar.forEach((carpan, idx) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = idx === 0 && sv >= 10 ? 'sawtooth' : (idx === 0 ? 'triangle' : 'sine');
      osc.frequency.setValueAtTime(baz * carpan, t + idx * 0.04);
      osc.frequency.exponentialRampToValueAtTime(baz * carpan * 0.94, t + 1.05 + sv * 0.03);
      gain.gain.setValueAtTime(0.0001, t + idx * 0.04);
      gain.gain.linearRampToValueAtTime((sv >= 13 ? 0.14 : 0.1) / (idx + 1), t + idx * 0.04 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.05 + sv * 0.04);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t + idx * 0.04);
      osc.stop(t + 1.12 + sv * 0.04);
    });
  } catch {}
}

const GEMI_SVG = `<svg viewBox="0 0 120 70" width="94" height="54" aria-hidden="true">
  <ellipse cx="60" cy="56" rx="44" ry="8" fill="rgba(120,235,255,.22)"/>
  <path d="M18 44 L102 44 L88 58 L30 58 Z" fill="#4e3019" stroke="#d4a756" stroke-width="1.8"/>
  <path d="M60 10 L60 44" stroke="#2c190b" stroke-width="2.6"/>
  <path d="M60 13 C78 19 82 31 60 39 Z" fill="#f3e5c8" stroke="#c89e52" stroke-width="1.1"/>
  <path d="M58 16 C42 22 40 32 58 38 Z" fill="#e6d3ad" stroke="#b98e45" stroke-width="1.1"/>
</svg>`;

function sahneleriCiz() {
  sahnelerEl.innerHTML = SAHNE_VARSAYILAN.map((sv, idx) => {
    const r = rutbeBul(sv);
    return `<div class="deniz-kart" data-sahne="${idx}" data-sv="${sv}" data-kademe="${r.kademe}">
      <div class="deniz-baslik">
        <b>${r.romen} · ${r.ad}</b>
        <span>${r.palet.ad} · Tıkla · Ctrl+1 / Mac: ⌥+1</span>
      </div>
      <div class="ge-rutbe-arma${sabitMod ? ' sabit' : ''}" data-rtb-kademe="${r.kademe}" data-rtb-sv="${r.sv}" style="--rtb-isik:${r.palet.isik};--rtb-parlama:${r.palet.parlama};--rtb-zemin:${r.palet.kurdeleZemin}">
        <div class="ge-rutbe-tutulma"></div>
        <div class="ge-rutbe-isin"></div>
        <div class="ge-rutbe-halka"></div>
        <div class="ge-rutbe-halka2"></div>
        <div class="ge-rutbe-gobek">${rutbeMadalyonSvg(sv, { romenGoster: true })}</div>
        <div class="ge-rutbe-kurdele">${r.romen} · ${r.ad}</div>
      </div>
      <div class="plaka-ornek">
        <div class="plaka-ad">KAPTAN GÖKTUĞA</div>
        <div class="plaka-bar-satir">
          <div class="plaka-madalyon" data-rtb-kademe="${r.kademe}">${rutbeMadalyonSvg(sv)}</div>
          <div class="plaka-bar"><i></i><span>2.250 / 2.250</span></div>
        </div>
      </div>
      <div class="gemi-siluet">${GEMI_SVG}</div>
    </div>`;
  }).join('');

  sahnelerEl.querySelectorAll('.deniz-kart').forEach(kart => {
    kart.addEventListener('click', () => sahneOynat(Number(kart.dataset.sahne)));
  });
}

function sahneOynat(idx, sessiz = false) {
  const kart = sahnelerEl.querySelector(`[data-sahne="${idx}"]`);
  if (!kart) return;
  const arma = kart.querySelector('.ge-rutbe-arma');
  arma.classList.remove('oyna', 'sabit');
  void arma.offsetWidth;
  arma.classList.add('oyna');
  if (sabitMod) {
    sabitMod = false;
    btnSabit?.classList.remove('aktif');
  }
  if (!sessiz) muhurSesiCal(Number(kart.dataset.sv) || 1);
}

function katalogCiz() {
  katalogEl.innerHTML = RUTBELER.map(ham => {
    const r = rutbeBul(ham.sv);
    return `<div class="rutbe-kart${SAHNE_VARSAYILAN[0] === r.sv ? ' secili' : ''}" data-rsv="${r.sv}" data-kademe="${r.kademe}">
      <div class="rk-ikon">${rutbeMadalyonSvg(r.sv)}</div>
      <div class="rk-bilgi">
        <b>${r.sv}. ${r.ad}</b>
        <small>${r.minPuan.toLocaleString('tr-TR')} Şeref · ${r.romen}</small>
        <span style="color:${r.palet.isik}">${r.palet.ad}</span>
      </div>
    </div>`;
  }).join('');

  katalogEl.querySelectorAll('.rutbe-kart').forEach(el => {
    el.addEventListener('click', () => {
      SAHNE_VARSAYILAN[0] = Number(el.dataset.rsv) || 1;
      sahneleriCiz();
      katalogCiz();
      sahneOynat(0);
    });
  });
}

document.getElementById('btn-hepsi')?.addEventListener('click', () => {
  SAHNE_VARSAYILAN.forEach((_sv, idx) => setTimeout(() => sahneOynat(idx, idx > 0), idx * 160));
});

btnSabit?.addEventListener('click', () => {
  sabitMod = !sabitMod;
  btnSabit.classList.toggle('aktif', sabitMod);
  sahnelerEl.querySelectorAll('.ge-rutbe-arma').forEach(arma => {
    arma.classList.remove('oyna');
    arma.classList.toggle('sabit', sabitMod);
  });
});

let turTimer = 0;
document.getElementById('btn-tur')?.addEventListener('click', () => {
  clearInterval(turTimer);
  let sv = 1;
  const adim = () => {
    SAHNE_VARSAYILAN[0] = sv;
    sahneleriCiz();
    katalogCiz();
    sahneOynat(0);
    sv++;
    if (sv > 15) clearInterval(turTimer);
  };
  adim();
  turTimer = setInterval(adim, 1450);
});

addEventListener('keydown', e => {
  if (!e.metaKey && (e.ctrlKey || e.altKey || e.shiftKey) && e.code === 'Digit1') {
    e.preventDefault();
    SAHNE_VARSAYILAN.forEach((_sv, idx) => setTimeout(() => sahneOynat(idx, idx > 0), idx * 140));
  }
});

sahneleriCiz();
katalogCiz();
setTimeout(() => SAHNE_VARSAYILAN.forEach((_sv, idx) => setTimeout(() => sahneOynat(idx, true), idx * 150)), 250);
