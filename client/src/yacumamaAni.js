// YACUMAMA · binme anı (~6,5 sn): deniz kabuğu borusu çalar, yılan baştan kuyruğa uyanır, efsane okunur.
// Anlatıya göre halk suya girmeden önce boru çalar; Yacumama oradaysa kendini gösterir.
import * as THREE from 'three';

export const YACUMAMA_ANI = { sure: 6.6, uyanis: [1.1, 3.9], satirlar: [
  { t: [.15, 1.8], tip: 'fisilti', yazi: 'Boru çaldı. Sular sustu.' },
  { t: [1.8, 6.4], tip: 'ad', yazi: 'Yacumama', alt: 'Suların Anası' },
  { t: [2.5, 4.4], tip: 'soz', yazi: 'Deniz onu değil, o denizi doğurdu.' },
  { t: [4.4, 6.4], tip: 'soz', yazi: 'Uyandı, kaptan. Dümene geç!' }] };

const st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Deniz kabuğu borusu: alttan tırmanan kalın nefes, iki üfleme; ikincisi uzun ve beşli yukarıda
export function kabukBoru(ctx, cikis, t0 = ctx.currentTime) {
  const ana = ctx.createGain(); ana.gain.value = .5; ana.connect(cikis);
  const gec = ctx.createDelay(1), geri = ctx.createGain(), koyu = ctx.createBiquadFilter(); gec.delayTime.value = .31; geri.gain.value = .42; koyu.type = 'lowpass'; koyu.frequency.value = 900; ana.connect(gec); gec.connect(koyu); koyu.connect(geri); geri.connect(gec); geri.connect(cikis);
  const gur = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const [bas, sure, f] of [[0, 1.15, 146.8], [1.35, 2.7, 220]]) {
    const t = t0 + bas, z = ctx.createGain(), s = ctx.createBiquadFilter(); s.type = 'lowpass'; s.Q.value = 1.1; s.frequency.setValueAtTime(280, t); s.frequency.linearRampToValueAtTime(1150, t + sure * .45); s.frequency.linearRampToValueAtTime(380, t + sure);
    z.gain.setValueAtTime(0, t); z.gain.linearRampToValueAtTime(.55, t + .22); z.gain.linearRampToValueAtTime(.7, t + sure * .55); z.gain.exponentialRampToValueAtTime(.001, t + sure); s.connect(z); z.connect(ana);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 4.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .009, t + sure * .6); lfo.connect(lg); lfo.start(t); lfo.stop(t + sure);
    for (const [k, g, tip] of [[1, .42, 'sawtooth'], [1.003, .22, 'triangle'], [2, .10, 'sine'], [.5, .16, 'sine']]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = tip; o.frequency.setValueAtTime(f * k * .86, t); o.frequency.exponentialRampToValueAtTime(f * k, t + .26); lg.connect(o.frequency); og.gain.value = g; o.connect(og); og.connect(s); o.start(t); o.stop(t + sure + .05); }
    const n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = gur; nf.type = 'bandpass'; nf.frequency.value = f * 3; nf.Q.value = .8; ng.gain.value = .10; n.connect(nf); nf.connect(ng); ng.connect(z); n.start(t); n.stop(t + sure);
  }
  setTimeout(() => { for (const x of [ana, gec, geri, koyu]) x.disconnect(); }, 9000);
}

// Uyanış ışığı: kendi renginden parlar (siyah ahşap karanlık kalır, yeşim ve altın yanar). Yalnız bu geminin malzeme kopyasını kullanır
function uyanisTak(govde) {
  const u = { uDalga: { value: 40 }, uBas: { value: 0 }, uGuc: { value: 0 } }, eski = [];
  govde.traverse(m => { if (!m.isMesh || !m.material?.userData?.ozelYama) return; const asil = m.material, k = asil.clone(); k.userData = asil.userData;
    k.onBeforeCompile = (s, r) => { asil.onBeforeCompile(s, r); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUyanX;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUyanX = position.x;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUyanX;\nuniform float uDalga, uBas, uGuc;')
        .replace('#include <opaque_fragment>', `float uyF = vUyanX - uDalga; float uyK = exp(-uyF * uyF * .20) + .45 * smoothstep(12.0, 0.0, uyF) * step(0.0, uyF) + uBas * smoothstep(12.2, 14.6, vUyanX);
          outgoingLight += diffuseColor.rgb * (.25 + diffuseColor.rgb) * uyK * uGuc;\n#include <opaque_fragment>`); };
    k.customProgramCacheKey = () => asil.customProgramCacheKey() + '_uyanis'; m.material = k; eski.push([m, asil, k]); });
  return { u, birak() { for (const [m, asil, k] of eski) { if (m.material === k) m.material = asil; k.dispose(); } } };
}

// Su halkaları: gemi etrafında yavaşça açılan ince, kırık halkalar
function halkaYap() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uG: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform float uT, uG;
      void main(){ float a = atan(vP.y, vP.x), r = length(vP / vec2(1.25, 1.0)) + sin(a * 7.0 + uT * .6) * .14 + sin(a * 13.0 - uT) * .07, s = 0.0;
        for (int i = 0; i < 3; i++) { float y = uT * 7.0 - float(i) * 6.5 + 7.0, g = .20 + y * .010; s += step(7.0, y) * exp(-pow((r - y) / g, 2.0)) * (1.0 - smoothstep(18.0, 38.0, y)); }
        gl_FragColor = vec4(mix(vec3(.55, .93, .80), vec3(.95, .98, .92), .35), s * .24 * uG); }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(110, 90), m); o.rotation.x = -Math.PI / 2; o.position.y = .35; o.renderOrder = 3; return o;
}

const CSS = `body.yac-binme :is(#yetenekler,#sol-panel,#miniharita-kutu,#liman-btn,#oyuncu-can-hud,#alt-bar,#sohbet-kutu,#filo-isaret-bar,#isim-katman,#hud-kutu){opacity:0!important;transition:opacity .35s ease}
.yac-an{position:absolute;inset:0;z-index:7;pointer-events:none;color:#f1e8d2;text-align:center;font-family:'EB Garamond',Georgia,serif;text-shadow:0 2px 14px rgba(0,0,0,.85)}
.yac-an::before{content:'';position:absolute;inset:0;opacity:var(--k,0);background:radial-gradient(ellipse 62% 58% at 50% 44%,transparent 40%,rgba(2,12,13,.80) 100%),linear-gradient(0deg,rgba(2,12,13,.72),transparent 42%)}
.yac-an div{position:absolute;left:0;right:0;opacity:0;padding:0 20px}
.yac-fisilti{bottom:20%;font-style:italic;font-size:clamp(17px,2vw,24px)}
.yac-ad{bottom:18%;font-family:Cinzel,Georgia,serif;font-weight:700;font-size:clamp(34px,5.2vw,68px);line-height:1.05;text-transform:uppercase}
.yac-ad small{display:block;margin-top:6px;font:600 clamp(14px,1.5vw,19px)/1.2 Cinzel,Georgia,serif;color:#7fd8bb;text-transform:none}
.yac-soz{bottom:11%;font-style:italic;font-size:clamp(17px,1.9vw,23px)}`;

// kap: yazıların duracağı kutu · gemi: gövde ve halkaların ekleneceği grup · ses: { ctx, cikis } (yoksa sessiz)
// guncelle(dt) her karede çağrılır; dönüşü kameranın yaklaşma oranıdır (0..1). Tıklama ve Esc anı bitirir; tıklama oyuna da geçer, kontrol hiç kilitlenmez.
export function yacumamaAni({ kap, gemi, govde, ses, bitti }) {
  if (!document.getElementById('yac-stil')) { const s = document.createElement('style'); s.id = 'yac-stil'; s.textContent = CSS; document.head.append(s); }
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, A = YACUMAMA_ANI, el = document.createElement('div'); el.className = 'yac-an'; el.setAttribute('role', 'status');
  const satir = A.satirlar.map(s => { const d = document.createElement('div'); d.className = 'yac-' + s.tip; d.textContent = s.yazi; if (s.alt) { const k = document.createElement('small'); k.textContent = s.alt; d.append(k); } el.append(d); return d; });
  kap.append(el); document.body.classList.add('yac-binme'); const uy = uyanisTak(govde), halka = halkaYap(); if (!sakin) gemi.add(halka);
  if (ses) kabukBoru(ses.ctx, ses.cikis, ses.ctx.currentTime + .05);
  let T = 0, acik = true;
  const kapat = () => { if (!acik) return; acik = false; removeEventListener('keydown', tus); removeEventListener('pointerdown', gec); document.body.classList.remove('yac-binme'); el.remove(); uy.birak(); gemi.remove(halka); halka.geometry.dispose(); halka.material.dispose(); bitti?.(); };
  const gec = () => { T = Math.max(T, A.sure - .6); }, tus = e => { if (e.key === 'Escape') gec(); }; addEventListener('pointerdown', gec); addEventListener('keydown', tus);
  return { get acik() { return acik; }, kapat, gec, guncelle(dt) {
    if (!acik) return 0; T += dt; if (T >= A.sure) { kapat(); return 0; }
    if (T > A.sure - .6) document.body.classList.remove('yac-binme'); // göstergeler an biterken geri gelir
    const son = 1 - st(A.sure - .9, A.sure, T); el.style.setProperty('--k', st(0, .9, T) * son);
    A.satirlar.forEach((s, i) => { const o = st(s.t[0], s.t[0] + .6, T) * (1 - st(s.t[1] - .5, s.t[1], T)) * son; satir[i].style.opacity = o; if (!sakin) satir[i].style.transform = `translateY(${(1 - st(s.t[0], s.t[0] + .9, T)) * 10}px)`; });
    const [a, b] = A.uyanis; uy.u.uGuc.value = 1.55 * son * (sakin ? .35 : 1); uy.u.uDalga.value = sakin ? 40 : 19 - st(a, b, T) * 38; uy.u.uBas.value = st(a - .3, a + .5, T) * .28;
    halka.material.uniforms.uT.value = Math.max(0, T - a); halka.material.uniforms.uG.value = st(a, a + .4, T) * son;
    return sakin ? 0 : st(.2, 2.2, T) * (1 - st(A.sure - 1.8, A.sure, T));
  } };
}
