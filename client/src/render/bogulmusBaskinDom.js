// bogulmus-filo-onizleme.html içindeki baskın yazıları/plakaları (oyun ve önizleme ortak)
export const BASKIN_CSS = `
#bogulmus-katman{position:fixed;inset:0;pointer-events:none;z-index:6;overflow:hidden;--serif:'Cinzel',Georgia,serif;--kitap:'EB Garamond',Georgia,serif;--ui:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;--vurgu:#14f0ff;--av-rgb:20,240,255;color:#e6f7fc;font:500 12.5px/1.35 var(--ui)}
#bogulmus-katman .sinema-serit { position: fixed; left: 0; right: 0; height: 5.2vh; background: linear-gradient(180deg, rgba(1, 5, 9, 0.94), rgba(1, 5, 9, 0)); pointer-events: none; z-index: 8; opacity: 0; will-change: opacity; }
#bogulmus-katman .sinema-serit.alt { bottom: 0; background: linear-gradient(0deg, rgba(1, 5, 9, 0.94), rgba(1, 5, 9, 0)); }
#bogulmus-katman .sinema-serit.ust { top: 0; }
#bogulmus-katman #bildirim-kutu { position: fixed; left: 50%; top: 146px; transform: translateX(-50%) translateY(-8px) scale(0.96); z-index: 12; pointer-events: none; display: flex; flex-direction: column; align-items: center; text-align: center; opacity: 0; transition: opacity 0.28s ease, transform 0.36s cubic-bezier(.16, .88, .28, 1); max-width: min(94vw, 880px); }
#bogulmus-katman #bildirim-kutu.gorunur { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
#bogulmus-katman .bildirim-serit { display: inline-flex; align-items: center; justify-content: center; gap: 10px; padding: 10px 28px; border-radius: 5px; white-space: nowrap; background: linear-gradient(90deg, rgba(1, 10, 16, 0.32), rgba(2, 16, 26, 0.96) 14%, rgba(2, 20, 32, 0.98) 50%, rgba(2, 16, 26, 0.96) 86%, rgba(1, 10, 16, 0.32)); border-top: 2px solid rgba(var(--av-rgb), 0.96); border-bottom: 2px solid rgba(var(--av-rgb), 0.78); box-shadow: 0 0 28px rgba(var(--av-rgb), 0.42), 0 8px 26px rgba(0, 0, 0, 0.94); font: 800 clamp(17px, 2.2vw, 25px)/1.18 var(--serif); letter-spacing: 0.18em; color: #f4ffff; text-shadow: 0 0 18px rgba(var(--av-rgb), 0.95), 0 0 6px rgba(var(--av-rgb), 0.75), 0 2px 5px #000; text-transform: uppercase; }
#bogulmus-katman .bildirim-serit .vurgu-turkuaz { color: var(--vurgu); text-shadow: 0 0 22px rgba(var(--av-rgb), 1.0), 0 2px 6px #000; }
#bogulmus-katman .bildirim-alt { display: inline-flex; align-items: center; justify-content: center; gap: 8px; margin-top: 7px; padding: 5px 18px; border-radius: 4px; background: rgba(2, 14, 22, 0.92); border: 1px solid rgba(var(--av-rgb), 0.76); box-shadow: 0 0 18px rgba(var(--av-rgb), 0.32), 0 4px 14px rgba(0, 0, 0, 0.92); font: 800 12.5px/1.2 var(--ui); letter-spacing: 0.14em; color: #6ef7ff; text-shadow: 0 0 12px rgba(var(--av-rgb), 0.85), 0 1px 4px #000; text-transform: uppercase; }
#bogulmus-katman .bildirim-alt:empty { display: none; }
#bogulmus-katman #etiketler { position: fixed; inset: 0; pointer-events: none; z-index: 9; overflow: hidden; }
#bogulmus-katman .gemi-plaka { position: absolute; left: 0; top: 0; transform: translate3d(-9999px, -9999px, 0) translate(-50%, -100%); padding: 3px 9px; border-radius: 4px; white-space: nowrap; text-align: center; pointer-events: none; will-change: transform, opacity; transition: opacity 0.2s ease; }
#bogulmus-katman .gemi-plaka.boss { background: linear-gradient(180deg, rgba(3, 18, 28, 0.90), rgba(1, 9, 16, 0.95)); border: 1px solid rgba(var(--av-rgb), 0.78); box-shadow: 0 4px 18px rgba(0, 0, 0, 0.9), 0 0 18px rgba(var(--av-rgb), 0.34); }
#bogulmus-katman .gemi-plaka.boss .ad { font: 700 11.5px/1.2 var(--serif); letter-spacing: 0.08em; color: #e2fcff; text-shadow: 0 0 10px rgba(var(--av-rgb), 0.8); }
#bogulmus-katman .gemi-plaka.boss .alt { font: 600 9.5px/1.1 var(--ui); color: #84dcf0; }
#bogulmus-katman .gemi-plaka.muhafiz { background: rgba(2, 13, 21, 0.82); border: 1px solid rgba(var(--av-rgb), 0.48); }
#bogulmus-katman .gemi-plaka.muhafiz .ad { font: 700 10.5px/1.2 var(--serif); color: #b5eefc; }
#bogulmus-katman .gemi-plaka.oyuncu { background: rgba(16, 13, 9, 0.84); border: 1px solid rgba(235, 194, 118, 0.62); }
#bogulmus-katman .gemi-plaka.oyuncu .ad { font: 700 10.5px/1.2 var(--serif); color: #ffe9be; }
#bogulmus-katman .gemi-plaka.oyuncu .zincir-durum { margin-top: 2px; font: 700 9.5px/1.1 var(--ui); letter-spacing: 0.05em; color: #78f2ff; text-shadow: 0 0 8px rgba(20, 240, 255, 0.85); }
#bogulmus-katman .gemi-plaka.oyuncu .zincir-durum.kilitli { color: #c2fbff; text-shadow: 0 0 10px rgba(var(--av-rgb), 0.95); display: inline-flex; align-items: center; justify-content: center; gap: 4px; animation: kilitSnap 0.42s cubic-bezier(0.2, 0.9, 0.25, 1.25) both; }
#bogulmus-katman .kilit-svg { width: 12px; height: 12px; flex-shrink: 0; filter: drop-shadow(0 0 5px rgba(var(--av-rgb), 0.95)); }
    @keyframes kilitSnap {
      0%   { transform: scale(1.48); opacity: 0.25; }
      55%  { transform: scale(0.92); opacity: 1; }
      100% { transform: scale(1.0); opacity: 1; }
    }
`;
export const BASKIN_HTML = `
<div class="sinema-serit ust"></div><div class="sinema-serit alt"></div>
<div id="etiketler"></div>
<div id="bildirim-kutu"><div class="bildirim-serit" id="bildirim-metin"></div><div class="bildirim-alt" id="bildirim-alt"></div></div>
`;
