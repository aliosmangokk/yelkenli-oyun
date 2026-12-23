// Kervan muhafızlarının sancağı. Seçilen desen SECILI_BAYRAK; her muhafız türü kendi rengini taşır. Can barının sağında görünür.
const RENK = {
  altin: { zemin: '#15293b', kenar: '#e9bd5c', motif: '#f6cf72', koyu: '#15293b' },
  inci: { zemin: '#eef4f5', kenar: '#1b7f9c', motif: '#0f5f78', koyu: '#eef4f5' }
};
// Motifler 0,0 merkezli, yaklaşık 110 birim yüksekliğinde
const MOTIF = {
  kalkan: r => `<path d="M0-54C18-42 33-39 45-39 45 6 30 38 0 55-30 38-45 6-45-39-33-39-18-42 0-54z" fill="${r.motif}"/>
    <g fill="none" stroke="${r.koyu}" stroke-width="7" stroke-linecap="round"><circle cy="-23" r="7"/><path d="M0-15v44M-14-4h28M-23 11c2 13 12 19 23 19s21-6 23-19"/></g>`,
  kilic: r => `<g fill="none" stroke="${r.motif}" stroke-width="10" stroke-linecap="round"><path d="M-44-44L38 38M44-44L-38 38M18 40L40 18M-18 40L-40 18"/></g>
    <circle r="17" fill="${r.zemin}" stroke="${r.motif}" stroke-width="7"/>`,
  terazi: r => `<g fill="none" stroke="${r.motif}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M0-46v86M-22 44h44M-44-28h88M-44-28l-15 34h30zM44-28L29 6h30z"/></g>
    <path d="M-60 7h32a16 16 0 0 1-32 0zM28 7h32a16 16 0 0 1-32 0z" fill="${r.motif}"/>`,
  pusula: r => `<circle r="38" fill="none" stroke="${r.motif}" stroke-width="6"/><path d="M0-56L12-12 56 0 12 12 0 56-12 12-56 0-12-12z" fill="${r.motif}"/><circle r="8" fill="${r.koyu}"/>`
};
export const BAYRAKLAR = Object.keys(MOTIF);
export const SECILI_BAYRAK = 'kalkan';

export function bayrakSvg(desen, tip) {
  const r = RENK[tip] || RENK.altin;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="384" height="192" viewBox="0 0 384 192">
    <path d="M0 0H384L316 96 384 192H0z" fill="${r.kenar}"/><path d="M0 14H352L298 96 352 178H0z" fill="${r.zemin}"/>
    <path d="M0 0h16v192H0z" fill="${r.kenar}"/><g transform="translate(152 96) scale(1.18)">${MOTIF[desen](r)}</g></svg>`;
}

export const bayrakUrl = tip => `data:image/svg+xml;utf8,${encodeURIComponent(bayrakSvg(SECILI_BAYRAK, tip))}`;
