import buzUrl from './assets/hud/buz_capa.webp';

// Rakip kaptanın Kar Güllesi yavaşlattığı sürece can barının sağında duran küçük gösterge (savaş alanını kapatmaz).
export function buzEtkiKur(katman) {
  const el = document.createElement('div');
  el.id = 'buz-etki';
  el.innerHTML = `<img src="${buzUrl}" alt="Yavaşladın"><i class="be-kar"></i><i class="be-yay"></i>`;
  katman.appendChild(el);
  const yay = el.lastElementChild;
  let acik = false, tam = 3.6, onceki = 0, sonK = -1;

  return s => {
    if (!(s.yavasSure > 0) || s.hp <= 0) s.buzYavas = false;
    if (s.buzYavas !== acik) { acik = s.buzYavas; el.classList.toggle('acik', acik); }
    if (!acik) { onceki = 0; return; }
    if (s.yavasSure > onceki + .25) tam = s.yavasSure; // yeni isabet süreyi tazeler
    onceki = s.yavasSure;
    const k = Math.round(Math.min(1, s.yavasSure / tam) * 120);
    if (k !== sonK) { sonK = k; yay.style.setProperty('--p', `${360 - k * 3}deg`); }
  };
}
