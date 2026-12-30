// Pirinç oyma çizgileri: batış ekranı ve filo sayfası aynı işlemeyi kullanır (köşe 96×96, kanat 74×104, alt süs 240×22).
// (x,y) merkezli, r0 yarıçapından içe sarılan kıvrım; a0 başlangıç açısı (derece), yon ±1
function kivrim(x, y, r0, a0, yon, tur = 1.6) {
  let d = '';
  for (let i = 0; i <= 48; i++) {
    const k = i / 48, a = a0 * Math.PI / 180 + yon * k * tur * 2 * Math.PI, r = r0 * (1 - k * .82);
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(2) + ' ' + (y + Math.sin(a) * r).toFixed(2);
  }
  return `<path d="${d}"/>`;
}
const baklava = (x, y, w, h) => `<path class="dolu" d="M${x} ${y-h}L${x+w} ${y}L${x} ${y+h}L${x-w} ${y}Z"/>`;
export const KOSE = `<path d="M2 92V16Q2 14 4 14H8Q14 14 14 8V4Q14 2 16 2H92"/><path class="ince" d="M7 72V22Q7 19 12 18Q18 17 18 12Q19 7 22 7H72"/>`
  + kivrim(26, 26, 11, 225, 1) + kivrim(47, 15, 6, 90, -1) + kivrim(15, 47, 6, 0, 1)
  + `<path class="ince" d="M19 19Q34 6 47 9M19 19Q6 34 9 47M34 34Q44 40 42 52M34 34Q40 44 52 42"/>`
  + baklava(36, 36, 3, 3) + `<circle class="dolu" cx="96" cy="2" r="1.4"/><circle class="dolu" cx="2" cy="96" r="1.4"/>`;
export const KANAT = `<path d="M70 92C62 76 44 78 46 62S70 46 62 30S42 16 34 24"/><path class="ince" d="M70 12C58 8 50 16 54 26M70 66C58 62 56 52 62 44M46 62C34 62 28 72 34 80"/>`
  + kivrim(34, 36, 12, 270, -1, 1.9) + kivrim(36, 80, 8, 180, -1) + kivrim(62, 14, 7, 90, 1) + kivrim(55, 90, 5, 270, 1)
  + `<path class="dolu" d="M46 62Q38 52 24 55Q35 60 46 62ZM62 30Q72 34 72 46Q64 39 62 30Z"/>` + baklava(8, 36, 6, 2.5) + `<circle class="dolu" cx="18" cy="36" r="1.5"/>`;
export const ALT = `<path d="M30 11H104M136 11H210"/>` + kivrim(100, 7, 5, 90, -1, 1.3) + kivrim(140, 7, 5, 90, 1, 1.3)
  + `<path class="dolu" d="M120 0L123 8L132 11L123 14L120 22L117 14L108 11L117 8Z"/>` + baklava(22, 11, 7, 2.5) + baklava(218, 11, 7, 2.5);
