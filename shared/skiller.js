// Batık İmparatorluk — 25 Yeteneklik Kaptanlık & Sancak Kodeksi (Sunucu + İstemci Ortak Motoru)
// · 4 Korsan Doktrini × 6 Yetenek + 1 Merkez Kök (0) = Tam 25 Yetenek
// · Maksimum 22 Kaptanlık Puanı (KP): Sv.2–20 arası 19 KP + 3 Korsan Ailesi ★★★ Ölüm Fermanı (+3 KP)
// · Tüm ağaçta yalnızca 1 adet Efsanevi Mühür (Kademe 4) açılabilir; Zırh Delme & Can Çalma küresel tavanı %9!

export const MAX_KP = 22;
export const RESPEC_UCRETSIZ_SV = 8;
export const RESPEC_UCRET_ALTIN = 250;
export const KADEME_SART = { 0: 0, 1: 0, 2: 4, 3: 8, 4: 11 };

export const MERKEZ_SKILL = {
  id: '0',
  dal: 'merkez',
  kademe: 0,
  max: 1,
  ad: 'Demir Taç Yemini',
  degerler: ['+15 Can · +%5 Altın · +%5 Nam'],
  ozet: 'Sv.1 başında otomatik açılan Kaptanlık yemini: +15 Maks. Can, +%5 Altın Ganimeti ve +%5 Korsan Namı verir.',
  hikaye: 'Demir Taç Tersanesi surlarından açık denize açılan her kaptanın ilk mührü.'
};

export const SKILL_DALLARI = [
  {
    id: 'volkan',
    roma: 'I',
    ad: 'Kızıl Barut & Volkan',
    altAd: 'Zırh Delme %9 · 20sn Kritik · Borda İnfazı',
    renk: '#ff6b4a',
    skiller: [
      {
        id: 'I-1', dal: 'volkan', kademe: 1, max: 3, ad: 'Barut Kurutma',
        degerler: ['-%2.5 Dolum', '-%5.0 Dolum', '-%7.5 Dolum'],
        ozet: 'Sol (Q) ve Sağ (E) borda dolum süresini -{v} kısaltır.',
        hikaye: 'Volkan Dökümhanesi fırınlarında nemi alınmış saf kara barut.'
      },
      {
        id: 'I-2', dal: 'volkan', kademe: 1, max: 3, ad: 'Obsidyen Delici',
        degerler: ['%3 Zırh Delme', '%6 Zırh Delme', '%9 Zırh Delme'],
        ozet: 'Tüm top atışları hedefin gövde zırhının {v} kadarını deler (tavan %9).',
        hikaye: 'Ağır zırhlı Kalyon ve Boss kabuğunu yaran obsidyen uçlu gülleler.'
      },
      {
        id: 'I-3', dal: 'volkan', kademe: 2, max: 3, ad: 'Korsan Gazabı (20 sn)',
        degerler: ['+%1.5/istif (Maks +%7.5)', '+%2.5/istif (Maks +%12.5)', '+%3.5/istif (Maks +%17.5)'],
        ozet: 'PvP rakip, Aile Amirali veya Boss vurdukça mürettebat 20 sn boyunca coşar (maks 5 istif, her vuruş süreyi tazeler): {v} Kritik Şansı!',
        hikaye: 'Çatışma uzadıkça gaza gelen topçu mürettebatının amansız naraları.'
      },
      {
        id: 'I-4', dal: 'volkan', kademe: 2, max: 3, ad: 'İkiz Borda Dansı',
        degerler: ['+%6 Hasar', '+%12 Hasar', '+%18 Hasar'],
        ozet: 'Q ateşinden sonraki 4.5 sn içinde gemiyi çevirip E ateşlersen (veya tersi), ikinci borda {v} ek hasar vurur.',
        hikaye: 'S-Manevrasıyla iki bordayı art arda konuşturan kaptan ustalığı.'
      },
      {
        id: 'I-5', dal: 'volkan', kademe: 3, max: 2, ad: 'Yakın İnfaz Yatağı',
        degerler: ['+%6 Krit / 1s Kalkan Gecik.', '+%12 Krit / 2s Kalkan Gecik.'],
        ozet: 'Yarım menzil (<=%50) kritik hasar çarpanı artar; canı %30 altındaki hedeflere kritikler R Kalkan dolumunu geciktirir: {v}.',
        hikaye: 'Burnunun dibinden rakibin barut mahzenine inen son darbe.'
      },
      {
        id: 'I-6', dal: 'volkan', kademe: 4, max: 1, muhur: true, ad: '★ VOLKAN KIYAMETİ',
        degerler: ['26 + %7 MaxHP Kor Patlaması'],
        ozet: '7 sn içinde aynı hedefe 3 farklı yönle (Q + W + E veya Zıpkın) vurduğunda Obsidyen Kor Patlaması ({v}, NPC tavan 90) vurur ve borda dolumunu 1.5 sn kısaltır (14s CD).',
        hikaye: 'Efsanevi Mühür — Kusursuz üç yönlü borda ritminin yıkıcı imzası.'
      }
    ]
  },
  {
    id: 'lotus',
    roma: 'II',
    ad: 'Kara Lotus & Rüzgâr',
    altAd: 'Dümen · Kaçınma %29 · Kıyı Kiting',
    renk: '#f5b841',
    skiller: [
      {
        id: 'II-1', dal: 'lotus', kademe: 1, max: 3, ad: 'İpek Halat Donanımı',
        degerler: ['+%4 Dönüş', '+%8 Dönüş', '+%12 Dönüş'],
        ozet: 'Geminin kendi etrafında dümen dönüş hızı {v} artar.',
        hikaye: 'Kara Lotus tersanelerinin sürtünmesiz ipek makara donanımı.'
      },
      {
        id: 'II-2', dal: 'lotus', kademe: 1, max: 3, ad: 'Akıntı Okuyucu',
        degerler: ['+%5 Hız', '+%10 Hız', '+%15 Hız'],
        ozet: 'Savaş dışındayken (6 sn çatışmasız) seyir hızı {v} artar.',
        hikaye: 'Takımada koridorlarındaki gizli akıntılarla rakipten önce hedefe var.'
      },
      {
        id: 'II-3', dal: 'lotus', kademe: 2, max: 3, ad: 'Alacakaranlık Dümeni',
        degerler: ['%23 Tavan', '%26 Tavan', '%29 Tavan'],
        ozet: 'Manevra bazlı kaçınma tavanını %20 değerinden {v} seviyesine yükseltir.',
        hikaye: 'Keskin dönüş yapan geminin güvertesini ıskalayan düşman gülleleri.'
      },
      {
        id: 'II-4', dal: 'lotus', kademe: 2, max: 3, ad: 'Fırtına Nefesi',
        degerler: ['-1.5s CD / +%10 Dönüş', '-3.0s CD / +%20 Dönüş', '-4.5s CD / +%30 Dönüş'],
        ozet: 'Rüzgâr Patlaması (5) bekleme süresini kısaltır ve aktifken dümen dönüşünü güçlendirir: {v}.',
        hikaye: 'Ani fırtına hamlesiyle rakibin kör noktasına süzülme.'
      },
      {
        id: 'II-5', dal: 'lotus', kademe: 3, max: 2, ad: 'Sisten Kıyı Hayaleti',
        degerler: ['+10m / +%15 Krit / +%10 Kıyı', '+18m / +%30 Krit / +%18 Kıyı'],
        ozet: '8 sn ateş etmedikten sonraki ilk açılış salvosu menzil ve kritik kazanır; adalara 38m yakında dönüş hızın artar: {v}.',
        hikaye: 'Kayalıkların arasında dev kalyonların başını döndüren gölge kaptan.'
      },
      {
        id: 'II-6', dal: 'lotus', kademe: 4, max: 1, muhur: true, ad: '★ DOKUZ KUYRUKLU FIRTINA',
        degerler: ['+%24 Hız & +%30 Dönüş (3.5 sn)'],
        ozet: '3.5 sn içinde hedefe 2 farklı atış tutturduğunda {v} kazanırsın (15s CD).',
        hikaye: 'Efsanevi Mühür — Vur, rakibin kör noktasına süzül ve kaybol.'
      }
    ]
  },
  {
    id: 'demir',
    roma: 'III',
    ad: 'Demir Taç & Batık Zırh',
    altAd: 'Zırh %9 · Can Çalma %9 · Kusursuz Siper',
    renk: '#5ee6a0',
    skiller: [
      {
        id: 'III-1', dal: 'demir', kademe: 1, max: 3, ad: 'Meşe & Çelik Zırh',
        degerler: ['+%3 Zırh & Can', '+%6 Zırh & Can', '+%9 Zırh & Can'],
        ozet: 'Gemine {v} ekler (Zırh Delme ile doğrudan etkileşir).',
        hikaye: 'Demir Taç Tersanesi çift katmanlı zırhlı meşe omurgası.'
      },
      {
        id: 'III-2', dal: 'demir', kademe: 1, max: 3, ad: 'Kanlı Güverte (Can Çalma)',
        degerler: ['%3 Can Çalma', '%6 Can Çalma', '%9 Can Çalma'],
        ozet: 'Vurulan top hasarının {v} kadarı anında canını yeniler (toplar dahil küresel tavan %9).',
        hikaye: 'Savaştıkça ayakta kalan korkusuz borda dövüşçüleri.'
      },
      {
        id: 'III-3', dal: 'demir', kademe: 2, max: 3, ad: 'Kusursuz Siper Ustası',
        degerler: ['-1.5s CD / %10 Yansıtma', '-3.0s CD / %18 Yansıtma', '-4.5s CD / %25 Yansıtma'],
        ozet: 'Kalkan (R) ilk 0.75 sn Kusursuz Siper tutarsa dolumu kısalır ve emilen hasarın bir kısmı sonraki bordana eklenir (maks +35): {v}.',
        hikaye: 'Fitil parıltısını okuyup son anda siper alan usta kaptan.'
      },
      {
        id: 'III-4', dal: 'demir', kademe: 2, max: 3, ad: 'Demir Taç Marangozları',
        degerler: ['-1.5s CD / +%15 Verim', '-3.0s CD / +%30 Verim', '-4.5s CD / +%45 Verim'],
        ozet: 'Tamir (8) bekleme süresini kısaltır ve çatışma altında tamir verimini korur: {v}.',
        hikaye: 'Gülle yağmuru altında bile gövde gediklerini kapatan başmarangozlar.'
      },
      {
        id: 'III-5', dal: 'demir', kademe: 3, max: 2, ad: 'Son Sancak Direnişi',
        degerler: ['%18 Azaltma (3s)', '%32 Azaltma (3s)'],
        ozet: 'Canın %30 altına indiğinde 3 sn boyunca {v} açılır ve borda dolumların 1.0 sn hızlanır (45s CD).',
        hikaye: 'Sancak gemisi batmanın eşiğindeyken uyanan demir irade.'
      },
      {
        id: 'III-6', dal: 'demir', kademe: 4, max: 1, muhur: true, ad: '★ ÖLÜMSÜZ ARMADA',
        degerler: ['%5 MaxHP Darbe & Şifa'],
        ozet: 'Aktif çatışmada her 4 sn sonunda sonraki bordan hedefe {v} ek darbe vurur ve seni iyileştirir (10s CD).',
        hikaye: 'Efsanevi Mühür — Uzun düellolarda rakibi yıpratarak ezen amiral sancağı.'
      }
    ]
  },
  {
    id: 'kurukafa',
    roma: 'IV',
    ad: 'Kurukafa & Leviathan',
    altAd: 'Gülle Kârı · Zıpkın · Mayın · Boss Avı',
    renk: '#68d8ff',
    skiller: [
      {
        id: 'IV-1', dal: 'kurukafa', kademe: 1, max: 3, ad: 'Ganimet & Baharat İkmali',
        degerler: ['18m / %8 Gülle Tasarruf', '23m / %16 Gülle Tasarruf', '28m / %24 Gülle Tasarruf'],
        ozet: 'Sandık toplama yarıçapı büyür ve her atışta {v} şansla gülle harcanmaz!',
        hikaye: 'Ada 08 Baharat Loncası tüccarlarının kârlılık ve ikmal sırrı.'
      },
      {
        id: 'IV-2', dal: 'kurukafa', kademe: 1, max: 3, ad: 'Leviathan Zıpkıncısı',
        degerler: ['-%8 CD / +%15 Altın', '-%16 CD / +%25 Altın', '-%24 CD / +%35 Altın'],
        ozet: 'Zıpkın (4) dolumu kısalır ve menzili uzar (+5/+10/+15m); Zıpkın son vuruşuyla batan NPC {v} ekstra bırakır!',
        hikaye: 'Son vuruşu zıpkınla bitirme ustalığını ödüllendiren avcı geleneği.'
      },
      {
        id: 'IV-3', dal: 'kurukafa', kademe: 2, max: 3, ad: 'Kuru Kafa Mayın Tuzakçısı',
        degerler: ['+%8 Çap', '+%16 Çap', '+%24 Çap'],
        ozet: 'Barut Fıçısı (6) 0.5 sn içinde kurulur, patlama çapı {v} büyür ve vurduğu hedefi 2.5 sn %25 yavaşlatır.',
        hikaye: 'Kuru Kafa Mağarası boğazlarının sinsi mayın tuzakları.'
      },
      {
        id: 'IV-4', dal: 'kurukafa', kademe: 2, max: 3, ad: 'Hanedan & Ferman Avcısı',
        degerler: ['+%4 Hasar / +%1 İnci', '+%8 Hasar / +%2 İnci', '+%12 Hasar / +%3 İnci'],
        ozet: '3 Korsan Ailesi gemilerine hasar, +%15/+%30/+%45 Nam ve ★★/★★★ kalelerde ekstra İnci şansı: {v}.',
        hikaye: 'Ölüm fermanı büyüdükçe hazine sandığı ağırlaşır.'
      },
      {
        id: 'IV-5', dal: 'kurukafa', kademe: 3, max: 2, ad: 'Zafer Yağması (Takedown)',
        degerler: ['%20 CD / %8 Eksik Can', '%35 CD / %14 Eksik Can'],
        ozet: 'PvP rakip, Aile Amirali veya Boss batırınca tüm yetenek dolumları sıfırlanır ve can yenilenir: {v}.',
        hikaye: 'Kalabalık savaşta bir gemiyi batırıp diğerine dönen zafer sarhoşluğu.'
      },
      {
        id: 'IV-6', dal: 'kurukafa', kademe: 4, max: 1, muhur: true, ad: '★ ALTIN ŞELALE KARA FERMANI',
        degerler: ['5 Mühür + Zıpkın +%18 Darbe'],
        ozet: 'Elit NPC / PvP batırma başına 1 Ferman Mührü (maks 5; +%2 Hasar, +%1.5 Hız, +%5 Ganimet). 5 Mühürdeyken Zıpkın hedefi 2.5 sn işaretler: ilk bordan +%18 gerçek darbe vurur!',
        hikaye: 'Efsanevi Mühür — Altın Şelale mahzeninin mühürlü korsan fermanı.'
      }
    ]
  }
];

export const SKILL_LISTE = [MERKEZ_SKILL, ...SKILL_DALLARI.flatMap(d => d.skiller)];
export const SKILL_BY_ID = Object.fromEntries(SKILL_LISTE.map(s => [s.id, s]));

// Kaptan seviyesi (Sv.2..20 = 19 KP) + 3 Korsan Ailesi ★★★ Ölüm Fermanı (>=18 kesim = +1'er KP) = Maks 22 KP
export function kaptanlikPuaniHesapla(seviye = 1, aileKesilen = null) {
  const svKp = Math.max(0, Math.min(19, Math.floor(Number(seviye) || 1) - 1));
  let aileKp = 0;
  if (aileKesilen && typeof aileKesilen === 'object') {
    for (const id of ['lotus', 'uzak_dogu', 'kizilbas']) {
      if ((Number(aileKesilen[id]) || 0) >= 18) aileKp++;
    }
  }
  return Math.min(MAX_KP, svKp + aileKp);
}

export function harcananKp(skiller) {
  if (!skiller || typeof skiller !== 'object') return 0;
  let t = 0;
  for (const s of SKILL_LISTE) {
    if (s.id === '0') continue;
    t += Math.max(0, Math.min(s.max, Math.floor(Number(skiller[s.id]) || 0)));
  }
  return t;
}

export function dalPuanHesapla(skiller, dalId, maxKademe = 4) {
  const dal = SKILL_DALLARI.find(d => d.id === dalId);
  if (!dal || !skiller) return 0;
  let t = 0;
  for (const s of dal.skiller) {
    if (s.kademe <= maxKademe) t += Math.max(0, Math.min(s.max, Math.floor(Number(skiller[s.id]) || 0)));
  }
  return t;
}

export function aktifMuhurBul(skiller) {
  if (!skiller) return '';
  for (const dal of SKILL_DALLARI) {
    for (const s of dal.skiller) {
      if (s.muhur && (Number(skiller[s.id]) || 0) > 0) return s.id;
    }
  }
  return '';
}

// Sunucu-yetkili hile korumalı doğrulama: kademe şartı, 1 Mühür kuralı ve maxKP üst sınırını kesin uygular.
export function skillAgaciDogrula(ham, maxPuan = MAX_KP, seviye = 20) {
  const temiz = { '0': 1 };
  const limit = Math.max(0, Math.min(MAX_KP, Math.floor(Number(maxPuan) || 0)));
  if (!ham || typeof ham !== 'object') return temiz;

  let kalan = limit;
  let muhurAlindi = false;

  for (const dal of SKILL_DALLARI) {
    let dalOnceki = 0;
    for (let kad = 1; kad <= 4; kad++) {
      if (dalOnceki < KADEME_SART[kad]) break;
      const kademeSkilleri = dal.skiller.filter(s => s.kademe === kad);
      let kademeToplam = 0;
      for (const s of kademeSkilleri) {
        if (kalan <= 0) break;
        if (s.muhur && (muhurAlindi || seviye < 15)) continue;
        const istek = Math.max(0, Math.min(s.max, Math.floor(Number(ham[s.id]) || 0)));
        const ver = Math.min(istek, kalan);
        if (ver > 0) {
          temiz[s.id] = ver;
          kalan -= ver;
          kademeToplam += ver;
          if (s.muhur) muhurAlindi = true;
        }
      }
      dalOnceki += kademeToplam;
    }
  }
  return temiz;
}

// Zero-GC düz sayısal stat nesnesi: sim.js ve DenizOdasi.ts doğrudan s.sk üzerinden O(1) okur!
export function skillStatHesapla(skiller = {}) {
  const g = id => Math.max(0, Math.min(SKILL_BY_ID[id]?.max || 0, Math.floor(Number(skiller?.[id]) || 0)));
  const rI1 = g('I-1'), rI2 = g('I-2'), rI3 = g('I-3'), rI4 = g('I-4'), rI5 = g('I-5'), rI6 = g('I-6');
  const rII1 = g('II-1'), rII2 = g('II-2'), rII3 = g('II-3'), rII4 = g('II-4'), rII5 = g('II-5'), rII6 = g('II-6');
  const rIII1 = g('III-1'), rIII2 = g('III-2'), rIII3 = g('III-3'), rIII4 = g('III-4'), rIII5 = g('III-5'), rIII6 = g('III-6');
  const rIV1 = g('IV-1'), rIV2 = g('IV-2'), rIV3 = g('IV-3'), rIV4 = g('IV-4'), rIV5 = g('IV-5'), rIV6 = g('IV-6');

  const muhur = rI6 ? 'I-6' : rII6 ? 'II-6' : rIII6 ? 'III-6' : rIV6 ? 'IV-6' : '';

  return {
    // Merkez Kök (0)
    maxHpEk: 15,
    altinCarpan: 1.05,
    namCarpan: 1.05 + rIV4 * 0.15,

    // Dal I: Kızıl Barut
    dolumAzalt: rI1 * 0.025,                       // 0 .. 0.075
    zirhDelme: Math.min(9, rI2 * 3),               // 0 / 3 / 6 / 9 (%)
    gazapKritikBasi: [0, 1.5, 2.5, 3.5][rI3],      // 20 sn, maks 5 istif (0 .. 17.5%)
    ikizBordaHasar: rI4 * 0.06,                    // 0 .. 0.18
    yakinKritikEk: rI5 * 0.06,                     // 0 .. 0.12
    infazKalkanGecikme: rI5 * 1.0,                 // 0 / 1 / 2 sn

    // Dal II: Kara Lotus
    donusYuzde: rII1 * 4,                          // 0 .. 12
    savasDisiHiz: rII2 * 5,                        // 0 .. 15
    kacinmaTavan: 20 + rII3 * 3,                   // 20 / 23 / 26 / 29
    hizCdAzalt: rII4 * 1.5,                        // 0 .. 4.5 sn
    hizDonusEk: rII4 * 10,                         // 0 .. 30
    pusuMenzil: [0, 10, 18][rII5],                 // 0 / 10 / 18 m
    pusuKritik: [0, 15, 30][rII5],                 // 0 / 15 / 30 %
    kiyiDonus: [0, 10, 18][rII5],                  // 0 / 10 / 18 %

    // Dal III: Demir Taç
    zirh: Math.min(9, rIII1 * 3),                  // 0 / 3 / 6 / 9 (%)
    maxHpYuzde: rIII1 * 3,                         // 0 / 3 / 6 / 9 (%)
    canCalma: Math.min(9, rIII2 * 3),              // 0 / 3 / 6 / 9 (%)
    siperCdAzalt: rIII3 * 1.5,                     // 0 .. 4.5 sn
    siperYansit: [0, 0.10, 0.18, 0.25][rIII3],     // 0 .. 0.25
    tamirCdAzalt: rIII4 * 1.5,                     // 0 .. 4.5 sn
    catismaTamirKoruma: rIII4 * 0.15,              // 0 .. 0.45
    sonSancakAzalt: [0, 0.18, 0.32][rIII5],        // 0 / 0.18 / 0.32

    // Dal IV: Kurukafa & Leviathan
    sandikYaricap: [13.5, 18, 23, 28][rIV1],       // m
    gulleTasarruf: rIV1 * 0.08,                    // 0 .. 0.24
    zipkinCdAzalt: rIV2 * 0.08,                    // 0 .. 0.24
    zipkinMenzilEk: rIV2 * 5,                      // 0 .. 15 m
    zipkinSonVurusAltin: [0, 0.15, 0.25, 0.35][rIV2],
    ficiHazirSure: rIV3 > 0 ? 0.5 : 1.0,
    ficiYaricapC: 1 + rIV3 * 0.08,                 // 1 .. 1.24
    ficiYavasSure: rIV3 > 0 ? 2.5 : 0,
    aileHasar: rIV4 * 0.04,                        // 0 .. 0.12
    aileInciEk: rIV4 * 0.01,                       // 0 .. 0.03
    zaferCdOran: [0, 0.20, 0.35][rIV5],
    zaferCanOran: [0, 0.08, 0.14][rIV5],

    // Kademe 4 Efsanevi Mühür (en fazla 1)
    muhur
  };
}
