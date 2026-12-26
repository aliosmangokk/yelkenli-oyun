// Kar yağışı seçim ekranı — yalnız ?harita=map2&kar=... ile açılır, normal oyunda yüklenmez.
const SECENEK = [
  ['sakin', 'A', 'Sakin kar', 'Rüzgârsız, süzülen taneler'],
  ['ruzgar', 'B', 'Rüzgârlı', 'İnce kar, denizde savrulan tül'],
  ['lapa', 'C', 'Lapa lapa', 'İri taneler, sütlü hava'],
  ['canli', 'D', 'Yaşayan hava', 'Üçü sırayla, yumuşak geçişle'],
  ['eski', 'Ø', 'Eski kar', 'Oyundaki bugünkü hâl']
];

export function karOnizlemeKur({ kuzeyKar, oyuncu, dusmanlar, ilk, tipiAyarla }) {
  const st = document.createElement('style');
  st.textContent = `#kar-sec{position:fixed;left:18px;top:50%;transform:translateY(-50%);z-index:9000;width:216px;padding:12px;border:1px solid rgba(214,178,98,.45);border-radius:8px;background:rgba(8,20,28,.86);color:#e9e2cf;font:13px/1.35 Inter,system-ui,sans-serif}
#kar-sec b{display:block;margin:0 2px 8px;color:#e4c57c;font-size:14px}
#kar-sec button{display:block;width:100%;margin:0 0 6px;padding:8px 10px;border:1px solid rgba(255,255,255,.12);border-radius:6px;background:rgba(255,255,255,.04);color:inherit;font:inherit;text-align:left;cursor:pointer}
#kar-sec button:hover{background:rgba(255,255,255,.1)}
#kar-sec button.acik{border-color:#e4c57c;background:rgba(228,197,124,.16)}
#kar-sec small{display:block;color:#a9b8bd;font-size:11.5px}
body.kar-temiz *:not(canvas):not(#wrap):not(#kar-sec):not(#kar-sec *){visibility:hidden!important}
body.kar-temiz canvas{visibility:visible!important}`;
  document.head.append(st);
  const p = document.createElement('div'); p.id = 'kar-sec';
  p.innerHTML = '<b>Kar seçenekleri</b>';
  const dugme = {};
  const sec = (ad) => { kuzeyKar.turSec(ad); for (const k in dugme) dugme[k].classList.toggle('acik', k === ad); };
  for (const [ad, harf, baslik, alt] of SECENEK) {
    const d = document.createElement('button'); dugme[ad] = d;
    d.innerHTML = `${harf} · ${baslik}<small>${alt}</small>`;
    d.onclick = () => { sec(ad); d.blur(); }; p.append(d);
  }
  const ac = (yazi, is) => {
    const d = document.createElement('button'); let v = false; d.textContent = yazi;
    d.onclick = () => { v = !v; is(v); d.classList.toggle('acik', v); d.blur(); }; p.append(d);
  };
  ac('Tipi anını göster', tipiAyarla);
  ac('Oyun arayüzünü gizle', (v) => document.body.classList.toggle('kar-temiz', v));
  document.body.append(p);
  for (const olay of ['pointerdown', 'mousedown', 'click', 'wheel']) p.addEventListener(olay, (e) => e.stopPropagation());
  sec(dugme[ilk] ? ilk : 'sakin');
  // Pazar adasının önünde başla; bakarken NPC'ler yaklaşıp ateş etmesin (yalnız bu önizlemede)
  oyuncu.x = -120; oyuncu.z = 185; oyuncu.v = 0;
  const can = oyuncu.hp; setInterval(() => { if (oyuncu.hp > 0 && oyuncu.hp < can) oyuncu.hp = can;
    for (const d of dusmanlar) {
      if (Math.hypot(d.s.x - oyuncu.x, d.s.z - oyuncu.z) < 260) { d.s.x = oyuncu.x > 0 ? -330 : 420; d.s.z = oyuncu.z > 0 ? -430 : 330; }
    }
  }, 200);
}
