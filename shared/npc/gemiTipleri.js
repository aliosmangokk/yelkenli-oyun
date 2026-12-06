// NPC ailelerinin paylaştığı 6 gemi tipi: 3D gövde modeli (GLB) ve yelken/direk düzeni.
export const NPC_GLB_HARITA = {
  salopa: { url: '/modeller3d/obsidyen_korvet.glb',  hedefBoy: 16.4, donmeY: 90, suY: -1.32, kaymaX: 0.20, enOlcek: 0.68, yukOlcek: 0.86 },
  korvet: { url: '/modeller3d/obsidyen_korvet.glb',  hedefBoy: 18.6, donmeY: 90, suY: -1.36, kaymaX: 0.20, enOlcek: 0.66, yukOlcek: 0.86 },
  kalyon: { url: '/modeller3d/obsidyen_amiral.glb',  hedefBoy: 20.8, donmeY: 90, suY: -1.32, kaymaX: 0.15, enOlcek: 0.78, yukOlcek: 0.90 },
  avci:   { url: '/modeller3d/obsidyen_amiral.glb',  hedefBoy: 21.8, donmeY: 90, suY: -1.34, kaymaX: 0.15, enOlcek: 0.80, yukOlcek: 0.92 },
  amiral: { url: '/modeller3d/elit_uzun_amiral.glb', hedefBoy: 23.6, donmeY: 90, suY: -1.66, kaymaX: 0.15, enOlcek: 0.90, yukOlcek: 0.95 },
  elit:   { url: '/modeller3d/elit_uzun_amiral.glb', hedefBoy: 24.4, donmeY: 90, suY: -1.68, kaymaX: 0.15, enOlcek: 0.92, yukOlcek: 0.96 }
};

// Direk, yelken ve (GLB yüklenene dek) yedek gövde düzeni
export const MODERN_NPC_SABLONLAR = {
  salopa:  { govdeTip: 'klasik_mese',       direkTip: '1',     kat: 1, kesim: 'duz',     yanKanat: 'yok', pruva: 'tek',   tepe: 'sade',      yelkenOlcek: 0.96, kavis: 1.02, egimDeg: 0, govdeUzunluk: 0.94 },
  korvet:  { govdeTip: 'firtina_avcisi',    direkTip: '2',     kat: 1, kesim: 'duz',     yanKanat: 'yok', pruva: 'tek',   tepe: 'flama',     yelkenOlcek: 1.04, kavis: 1.05, egimDeg: 0, govdeUzunluk: 1.02 },
  kalyon:  { govdeTip: 'kraliyet_kalyonu',  direkTip: '3',     kat: 1, kesim: 'duz',     yanKanat: 'yok', pruva: 'cift',  tepe: 'flama',     yelkenOlcek: 1.10, kavis: 1.08, egimDeg: 0, govdeUzunluk: 1.08 },
  avci:    { govdeTip: 'volkan_dovme',      direkTip: '3egik', kat: 2, kesim: 'duz',     yanKanat: 'yok', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.32, kavis: 0.92, egimDeg: 6, govdeUzunluk: 1.10 },
  amiral:  { govdeTip: 'altin_amiral',      direkTip: '4',     kat: 1, kesim: 'kalkan',  yanKanat: 'yok', pruva: 'uclu',  tepe: 'fener',     yelkenOlcek: 1.44, kavis: 1.45, egimDeg: 6, govdeUzunluk: 1.24 },
  elit:    { govdeTip: 'okyanus_hukumdari', direkTip: '3',     kat: 2, kesim: 'duz',     yanKanat: 'yok', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.49, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.28 }
};
