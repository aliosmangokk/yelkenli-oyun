// bogulmus-filo-onizleme.html içindeki baskın yazıları/plakaları (AAA Sinematik — oyun ve önizleme ortak)
export const BASKIN_CSS = `
#bogulmus-katman{position:fixed;inset:0;pointer-events:none;z-index:6;overflow:hidden;--serif:'Cinzel',Georgia,serif;--kitap:'EB Garamond',Georgia,serif;--ui:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;--vurgu:#7ef4ff;--av-rgb:90,235,248;color:#e6f4f8;font:500 12.5px/1.35 var(--ui)}
#bogulmus-katman .sinema-serit { position: fixed; left: 0; right: 0; height: 6.5vh; background: linear-gradient(180deg, rgba(1, 4, 8, 0.96), rgba(1, 4, 8, 0)); pointer-events: none; z-index: 8; opacity: 0; will-change: opacity; }
#bogulmus-katman .sinema-serit.alt { bottom: 0; background: linear-gradient(0deg, rgba(1, 4, 8, 0.96), rgba(1, 4, 8, 0)); }
#bogulmus-katman .sinema-serit.ust { top: 0; }

/* AAA Sinematik Başlık (Elden Ring / Pirates of the Caribbean stili — sıfır kutu, sıfır neon leke, sıfır emoji) */
#bogulmus-katman #bildirim-kutu {
  position: fixed; left: 0; right: 0; top: 16vh; z-index: 12; pointer-events: none;
  width: 100%; max-width: none; margin: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  padding: 34px 0 28px; border: 0; border-radius: 0; box-shadow: none;
  background: linear-gradient(180deg, transparent 0%, rgba(1, 5, 10, 0.56) 30%, rgba(1, 5, 10, 0.62) 50%, rgba(1, 5, 10, 0.56) 70%, transparent 100%);
  opacity: 0; transform: translateY(6px);
  transition: opacity 0.65s cubic-bezier(.16, .84, .24, 1), transform 0.75s cubic-bezier(.16, .84, .24, 1);
}
#bogulmus-katman #bildirim-kutu.gorunur { opacity: 1; transform: translateY(0); }
#bogulmus-katman #bildirim-kutu.gorunur .bildirim-serit { animation: abisSinemaGiris 1.05s cubic-bezier(.16, .84, .24, 1) both; }
#bogulmus-katman #bildirim-kutu.gorunur .bildirim-alt { animation: abisAltGiris 1.15s cubic-bezier(.16, .84, .24, 1) 0.14s both; }

/* Baskın başlık satırını amiral plakasıyla aynı süslü işlemeli dilde sarmala */
#bogulmus-katman .bildirim-ust {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
}
#bogulmus-katman .bildirim-filigran {
  width: 44px; height: 56px; flex-shrink: 0; color: rgba(214, 248, 255, 0.90);
  filter: drop-shadow(0 0 10px rgba(var(--av-rgb), 0.62)) drop-shadow(0 3px 10px rgba(0, 0, 0, 0.92));
}
#bogulmus-katman .bildirim-filigran.sag { transform: scaleX(-1); }
#bogulmus-katman .bildirim-tac {
  width: 34px; height: 13px; margin-bottom: 4px; color: #e2fcff;
  filter: drop-shadow(0 0 10px rgba(var(--av-rgb), 0.92)) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.95));
}
#bogulmus-katman .bildirim-serit {
  position: relative; display: inline-block; padding: 2px 18px 12px; white-space: nowrap;
  border: 0; border-radius: 0; box-shadow: none;
  font: 700 clamp(30px, 4.1vw, 52px)/1.06 var(--serif);
  letter-spacing: 0.24em; text-indent: 0.24em; text-transform: uppercase;
  background: linear-gradient(180deg, #f8fdff 0%, #c6eaf4 58%, #58d2e0 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 5px 18px rgba(0, 0, 0, 0.96)) drop-shadow(0 0 20px rgba(var(--av-rgb), 0.26));
}
#bogulmus-katman .bildirim-serit .vurgu-turkuaz { color: inherit; background: inherit; -webkit-background-clip: text; background-clip: text; }

/* İnce 1px oyma ayırıcı çizgi + ortada elmas mühür */
#bogulmus-katman .bildirim-ayirici {
  position: relative; width: min(62vw, 540px); height: 1px; margin: 0 auto 13px;
  background: linear-gradient(90deg, transparent 0%, rgba(186, 236, 246, 0.30) 20%, rgba(196, 242, 250, 0.90) 50%, rgba(186, 236, 246, 0.30) 80%, transparent 100%);
  opacity: 0; transform: scaleX(0.32);
  transition: opacity 0.8s ease 0.12s, transform 0.95s cubic-bezier(.16, .84, .24, 1) 0.08s;
}
#bogulmus-katman #bildirim-kutu.gorunur .bildirim-ayirici { opacity: 1; transform: scaleX(1); }
#bogulmus-katman .bildirim-ayirici::after {
  content: ''; position: absolute; left: 50%; top: 50%; width: 6px; height: 6px;
  transform: translate(-50%, -50%) rotate(45deg);
  background: #e2fcff; box-shadow: 0 0 12px rgba(var(--av-rgb), 0.98);
}

#bogulmus-katman .bildirim-alt {
  display: inline-block; padding: 0 16px; border: 0; border-radius: 0; box-shadow: none; background: transparent;
  font: 500 clamp(11px, 1.12vw, 13.5px)/1.3 var(--serif);
  letter-spacing: 0.40em; text-indent: 0.40em; text-transform: uppercase;
  color: rgba(204, 238, 248, 0.90);
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.98);
}
#bogulmus-katman .bildirim-alt:empty { display: none; }

/* Gemi plakaları: sade, ince, sinematik */
#bogulmus-katman #etiketler { position: fixed; inset: 0; pointer-events: none; z-index: 9; overflow: hidden; }
#bogulmus-katman .gemi-plaka { position: absolute; left: 0; top: 0; transform: translate3d(-9999px, -9999px, 0) translate(-50%, -100%); padding: 2px 12px 3px; white-space: nowrap; text-align: center; pointer-events: none; will-change: transform, opacity; transition: opacity 0.25s ease; }
#bogulmus-katman .gemi-plaka.boss {
  display: inline-flex; align-items: center; justify-content: center; gap: 0; padding: 0;
  background: none; border: 0; filter: drop-shadow(0 3px 12px rgba(0, 0, 0, 0.92));
}
#bogulmus-katman .gemi-plaka.boss .amiral-filigran {
  width: 26px; height: 34px; flex-shrink: 0; color: rgba(214, 248, 255, 0.92);
  filter: drop-shadow(0 0 6px rgba(var(--av-rgb), 0.72));
}
#bogulmus-katman .gemi-plaka.boss .amiral-filigran.sag { transform: scaleX(-1); }
#bogulmus-katman .gemi-plaka.boss .amiral-ic {
  position: relative; display: flex; flex-direction: column; align-items: center;
  padding: 5px 14px 4px; min-width: 158px;
  background: linear-gradient(180deg, rgba(6, 22, 32, 0.88) 0%, rgba(2, 10, 16, 0.92) 100%);
  border-top: 1px solid rgba(206, 244, 252, 0.72);
  border-bottom: 1px solid rgba(var(--av-rgb), 0.85);
  box-shadow: inset 0 0 0 1px rgba(180, 236, 246, 0.14), 0 0 18px rgba(var(--av-rgb), 0.24);
}
#bogulmus-katman .gemi-plaka.boss .amiral-ic::before,
#bogulmus-katman .gemi-plaka.boss .amiral-ic::after {
  content: ''; position: absolute; left: 50%; transform: translateX(-50%);
  width: 72%; height: 1px;
  background: linear-gradient(90deg, transparent, rgba(214, 248, 255, 0.65), transparent);
}
#bogulmus-katman .gemi-plaka.boss .amiral-ic::before { top: 2px; }
#bogulmus-katman .gemi-plaka.boss .amiral-ic::after { bottom: 2px; }
#bogulmus-katman .gemi-plaka.boss .amiral-tac {
  position: absolute; left: 50%; top: -10px; transform: translateX(-50%);
  width: 24px; height: 10px; color: #dffbff;
  filter: drop-shadow(0 0 6px rgba(var(--av-rgb), 0.9));
}
#bogulmus-katman .gemi-plaka.boss .ad {
  font: 700 12.5px/1.18 var(--serif); letter-spacing: 0.18em; text-indent: 0.18em;
  background: linear-gradient(180deg, #f8fdff 0%, #c6eaf4 58%, #58d2e0 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.95));
  text-transform: uppercase;
}
#bogulmus-katman .gemi-plaka.boss .alt {
  margin-top: 2px; font: 600 8.5px/1.1 var(--serif); letter-spacing: 0.16em; text-indent: 0.16em;
  color: rgba(164, 228, 242, 0.92); text-transform: uppercase;
}
#bogulmus-katman .gemi-plaka.muhafiz { background: linear-gradient(90deg, transparent, rgba(2, 10, 16, 0.62) 22%, rgba(2, 10, 16, 0.62) 78%, transparent); border-bottom: 1px solid rgba(var(--av-rgb), 0.36); }
#bogulmus-katman .gemi-plaka.muhafiz .ad { font: 600 10px/1.2 var(--serif); letter-spacing: 0.12em; color: rgba(206, 238, 246, 0.9); text-shadow: 0 1px 4px #000; }
#bogulmus-katman .gemi-plaka.oyuncu { background: linear-gradient(90deg, transparent, rgba(14, 11, 8, 0.68) 22%, rgba(14, 11, 8, 0.68) 78%, transparent); border-bottom: 1px solid rgba(235, 194, 118, 0.52); }
#bogulmus-katman .gemi-plaka.oyuncu .ad { font: 600 10px/1.2 var(--serif); letter-spacing: 0.12em; color: #f4dfba; text-shadow: 0 1px 4px #000; }
#bogulmus-katman .gemi-plaka.oyuncu .zincir-durum { margin-top: 2px; font: 600 9px/1.1 var(--ui); letter-spacing: 0.1em; color: #8cecf8; text-transform: uppercase; text-shadow: 0 1px 4px #000; }
#bogulmus-katman .gemi-plaka.oyuncu .zincir-durum.kilitli { color: #e2fcff; display: inline-flex; align-items: center; justify-content: center; gap: 4px; animation: kilitSnap 0.42s cubic-bezier(0.2, 0.9, 0.25, 1.25) both; }
#bogulmus-katman .kilit-svg { width: 11px; height: 11px; flex-shrink: 0; }

@keyframes abisSinemaGiris {
  0%   { letter-spacing: 0.40em; opacity: 0; transform: translateY(4px); }
  100% { letter-spacing: 0.28em; opacity: 1; transform: translateY(0); }
}
@keyframes abisAltGiris {
  0%   { letter-spacing: 0.46em; opacity: 0; }
  100% { letter-spacing: 0.36em; opacity: 1; }
}
@keyframes kilitSnap {
  0%   { transform: scale(1.38); opacity: 0.2; }
  55%  { transform: scale(0.95); opacity: 1; }
  100% { transform: scale(1.0); opacity: 1; }
}
`;
export const BASKIN_HTML = `
<div class="sinema-serit ust"></div><div class="sinema-serit alt"></div>
<div id="etiketler"></div>
<div id="bildirim-kutu">
  <svg class="bildirim-tac" viewBox="0 0 28 11" fill="none" aria-hidden="true">
    <path d="M2 9.5 L4.5 3 L9.5 6.8 L14 1 L18.5 6.8 L23.5 3 L26 9.5 Z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" fill="rgba(126,244,255,0.16)"/>
    <circle cx="14" cy="1" r="1.2" fill="currentColor"/><circle cx="4.5" cy="3" r="0.95" fill="currentColor"/><circle cx="23.5" cy="3" r="0.95" fill="currentColor"/>
  </svg>
  <div class="bildirim-ust">
    <svg class="bildirim-filigran" viewBox="0 0 38 44" fill="none" aria-hidden="true">
      <path d="M36 4 C28 4 24 10 26 16 C27.5 20.5 22 23 16 20 C9 16.5 11 7 18 7 C22 7 23 11 20 13" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M35 20 C26 20 20 26 22 33 C23 37 18 39 14 36 C11 33.5 13 30 16 31" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M36 38 C31 38 28 34 30 30 C31.5 27 35 27.5 34.5 30.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M35 12 C24 12 14 14 7 22 C11 22 15 20 18 17" stroke="currentColor" stroke-width="0.95" stroke-linecap="round" opacity="0.88"/>
      <path d="M12 10 L14 12 L12 14 L10 12 Z" fill="currentColor" opacity="0.9"/>
      <path d="M36 4 L36 40" stroke="currentColor" stroke-width="0.9" opacity="0.55"/>
      <path d="M29 41 L36 41 L36 36" stroke="currentColor" stroke-width="1.0" stroke-linecap="round" opacity="0.85"/>
    </svg>
    <div class="bildirim-serit" id="bildirim-metin"></div>
    <svg class="bildirim-filigran sag" viewBox="0 0 38 44" fill="none" aria-hidden="true">
      <path d="M36 4 C28 4 24 10 26 16 C27.5 20.5 22 23 16 20 C9 16.5 11 7 18 7 C22 7 23 11 20 13" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M35 20 C26 20 20 26 22 33 C23 37 18 39 14 36 C11 33.5 13 30 16 31" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/>
      <path d="M36 38 C31 38 28 34 30 30 C31.5 27 35 27.5 34.5 30.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M35 12 C24 12 14 14 7 22 C11 22 15 20 18 17" stroke="currentColor" stroke-width="0.95" stroke-linecap="round" opacity="0.88"/>
      <path d="M12 10 L14 12 L12 14 L10 12 Z" fill="currentColor" opacity="0.9"/>
      <path d="M36 4 L36 40" stroke="currentColor" stroke-width="0.9" opacity="0.55"/>
      <path d="M29 41 L36 41 L36 36" stroke="currentColor" stroke-width="1.0" stroke-linecap="round" opacity="0.85"/>
    </svg>
  </div>
  <div class="bildirim-ayirici"></div>
  <div class="bildirim-alt" id="bildirim-alt"></div>
</div>
`;
