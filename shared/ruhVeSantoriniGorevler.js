// Santorini & Ege Suları (Map 3) ve Ruh Ağacı Koyu (Ruh) — Haritaya Özel Görev Zincirleri
// Map 1 (MAP1_GOREV_SABLON) ve Map 2 (KUZEY_GOREV_SABLON) ile aynı veri şablonunu paylaşır.

export const SANTORINI_GOREV_SABLON = [
  { id: 'snt_ilk_av',    tip: 'santorini_batir', ad: 'Ege Sularında 3 Santorini Kalyonu Batır',              hedef: 3, altin: 900,  xp: 260,  inci: 6,  ruhKristal: 0 },
  { id: 'snt_sandik',    tip: 'sandik',          ad: 'Ege Sularında 3 Hazine Sandığı Topla',                  hedef: 3, altin: 1400, xp: 360,  inci: 8,  ruhKristal: 0 },
  { id: 'snt_devriye',   tip: 'santorini_batir', ad: 'Kaldera Boğazlarında 8 Santorini Gemisi Batır',         hedef: 8, altin: 2200, xp: 620,  inci: 14, ruhKristal: 0 },
  { id: 'snt_amaterasu', tip: 'amaterasu_katil', ad: 'Güneş Tutulması Bossu Amaterasu\'nun Batışına Katıl',   hedef: 1, altin: 4800, xp: 1400, inci: 35, ruhKristal: 0 }
];

export const RUH_GOREV_SABLON = [
  { id: 'ruh_hayalet_av', tip: 'ruh_b1_batir',       ad: 'Ruh Ağacı Koyu\'nda 5 Abis Hayaleti (B1) Batır',      hedef: 5,  altin: 3500,  xp: 900,  inci: 12, ruhKristal: 15 },
  { id: 'ruh_muhafiz_av', tip: 'ruh_a1_batir',       ad: '2 Obsidyen Ruh Muhafızı (A1) Batır',                  hedef: 2,  altin: 6500,  xp: 1800, inci: 25, ruhKristal: 30 },
  { id: 'ruh_buyuk_av',   tip: 'ruh_herhangi_batir', ad: 'Saf Ruh Filosundan Toplam 15 Gemi Batır',             hedef: 15, altin: 9000,  xp: 2600, inci: 35, ruhKristal: 45 },
  { id: 'ruh_boss_sefer', tip: 'ruh_boss_katil',     ad: '30/30 Abis Hükümdarı Bossu\'nun Batışına Katıl',      hedef: 1,  altin: 16000, xp: 4500, inci: 60, ruhKristal: 80 }
];
