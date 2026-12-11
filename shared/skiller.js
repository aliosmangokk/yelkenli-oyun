// Batık İmparatorluk — 25 Yeteneklik Kaptanlık & Sancak Kodeksi (Sunucu + İstemci Ortak Motoru)
// · 4 Korsan Doktrini × 6 Yetenek + 1 Merkez Kök (0) = Tam 25 Yetenek
// · Maksimum 22 Kaptanlık Puanı (KP): Sv.2–20 arası 19 KP + 3 Korsan Ailesi ★★★ Ölüm Fermanı (+3 KP)
// · Tüm ağaçta yalnızca 1 adet Efsanevi Mühür (Kademe 4) açılabilir; Zırh Delme & Can Çalma küresel tavanı %9!

import { v2SpaceAktifMi, V1_SKILL_YAMA, V2_SKILL_YAMA } from './atisMekanik.js';

export const MAX_KP = 26;
export const RESPEC_UCRETSIZ_SV = 8;
export const RESPEC_UCRET_ALTIN = 250;
export const KADEME_SART = { 0: 0, 1: 0, 2: 4, 3: 8, 4: 11 };

export const MERKEZ_SKILL = {
  id: '0',
  dal: 'merkez',
  kademe: 0,
  max: 1,
  ad: 'Demir Taç Yemini',
  kisa: '+15 Can · +%5 Altın',
  degerler: ['+15 Maks. Can · +%5 Altın · +%5 Nam'],
  ozet: 'Sv.1 başında otomatik açıktır. Gemine kalıcı +15 Maks. Can, +%5 Altın ganimeti ve +%5 Korsan Namı kazandırır.',
  hikaye: 'Demir Taç Tersanesi surlarından açık denize açılan her kaptanın ilk mührü.'
};

export const BORDA_SKILL = {
  id: '0-B',
  dal: 'merkez',
  kademe: 0,
  max: 4,
  ad: 'Ağır Borda Donanımı',
  kisa: '+16 Top Yuvası',
  degerler: [
    '+4 Top (+2 Sol · +2 Sağ)',
    '+8 Top (+4 Sol · +4 Sağ)',
    '+12 Top (+6 Sol · +6 Sağ)',
    '+16 Top (+8 Sol · +8 Sağ)'
  ],
  ozet: 'Gemi bordalarına ek top yuvası açar. Elit Gemi (32) ve 8 İnci Güverte (32) ile birlikte gemiyi maksimum 80 topa ulaştırır.',
  hikaye: 'İmparatorluk tersanelerinin çift sıralı top lombarı mühendisliği.'
};

export const SKILL_DALLARI = [
  {
    id: 'volkan',
    roma: 'I',
    ad: 'Kızıl Barut & Volkan',
    rol: 'Saldırı & Delme',
    altAd: 'Hızlı borda dolumu, %9 Zırh Delme ve yakın menzil kritik infazı.',
    renk: '#ff7048',
    img: '/skill-ikon/volkan.webp',
    skiller: [
      {
        id: 'I-1', dal: 'volkan', kademe: 1, max: 3, ad: 'Barut Kurutma', kisa: 'Hızlı Top Dolumu',
        degerler: ['%3.0 hızlı dolum', '%6.0 hızlı dolum', '%9.0 hızlı dolum'],
        ozet: 'Gemideki Demir (5 sn), Altın (4 sn) ve İnci (2.5 sn) tüm top kademelerinin yeniden dolma döngüsünü kalıcı olarak hızlandırır.',
        hikaye: 'Volkan Dökümhanesi fırınlarında nemi alınmış saf kara barut.'
      },
      {
        id: 'I-2', dal: 'volkan', kademe: 1, max: 3, ad: 'Obsidyen Delici', kisa: '%9 Zırh Delme',
        degerler: ['%3 Zırh Delme', '%6 Zırh Delme', '%9 Zırh Delme'],
        ozet: 'Top atışların düşman zırhının bir kısmını yok sayarak ağır gemilere daha yüksek hasar vurur (küresel tavan %9).',
        hikaye: 'Ağır zırhlı Kalyon ve Boss kabuğunu yaran obsidyen uçlu gülleler.'
      },
      {
        id: 'I-3', dal: 'volkan', kademe: 2, max: 3, ad: 'Korsan Gazabı', kisa: 'Biriken Kritik Şansı',
        degerler: ['Maks +%7.5 Kritik', 'Maks +%12.5 Kritik', 'Maks +%17.5 Kritik'],
        ozet: 'Rakip kaptan, Aile Amirali veya Boss vurdukça mürettebat 20 sn boyunca coşar (en fazla 5 yük, her isabet süreyi tazeler).',
        hikaye: 'Çatışma uzadıkça gaza gelen topçu mürettebatının amansız naraları.'
      },
      {
        id: 'I-4', dal: 'volkan', kademe: 2, max: 3, ad: 'Usta Topçu Nişanı', kisa: '+%9 Top İsabeti',
        degerler: ['+%3 İsabet', '+%6 İsabet', '+%9 İsabet'],
        ozet: 'Tüm top kademelerinin (Demir %50 · Altın %65 · İnci %75) taban isabet yüzdesini artırarak manevra yapan rakiplere karşı ıskayı azaltır.',
        hikaye: 'Dalgalı denizde bile hedef güverteyi şaşmayan kıdemli nişancılar.'
      },
      {
        id: 'I-5', dal: 'volkan', kademe: 3, max: 2, ad: 'Yakın İnfaz Yatağı', kisa: 'Yakın Kritik & Kalkan Kır',
        degerler: ['+%6 Krit · 1 sn Gecikme', '+%12 Krit · 2 sn Gecikme'],
        ozet: 'Yarım menzilde kritik hasarın artar; canı %30 altındaki hedeflere vurduğun kritikler rakibin Kalkan (1) dolumunu geciktirir.',
        hikaye: 'Burnunun dibinden rakibin barut mahzenine inen son darbe.'
      },
      {
        id: 'I-6', dal: 'volkan', kademe: 4, max: 1, muhur: true, ad: 'VOLKAN KIYAMETİ', kisa: '4 Salvo Kor Patlaması',
        degerler: ['26 + Hedefin %7 Maks. Canı Kor Patlaması (14 sn bekleme)'],
        ozet: '10 sn içinde aynı hedefe 4 top salvosu isabet ettirdiğinde büyük Kor Patlaması patlatır (NPC tavan 90) ve tüm top dolumlarını 0.8 sn ileri sarar.',
        hikaye: 'Efsanevi Mühür — Aralıksız yaylım ritminin hedefi küle çeviren imzası.'
      }
    ]
  },
  {
    id: 'lotus',
    roma: 'II',
    ad: 'Kara Lotus & Rüzgâr',
    rol: 'Hız & Manevra',
    altAd: 'Keskin dümen dönüşü, %29 kaçınma tavanı ve kıyı pusu manevraları.',
    renk: '#f5b841',
    img: '/skill-ikon/lotus.webp',
    skiller: [
      {
        id: 'II-1', dal: 'lotus', kademe: 1, max: 3, ad: 'İpek Halat Donanımı', kisa: 'Hızlı Dümen Dönüşü',
        degerler: ['+%4 Dönüş', '+%8 Dönüş', '+%12 Dönüş'],
        ozet: 'Geminin kendi etrafında dümen dönüş hızını kalıcı olarak artırır.',
        hikaye: 'Kara Lotus tersanelerinin sürtünmesiz ipek makara donanımı.'
      },
      {
        id: 'II-2', dal: 'lotus', kademe: 1, max: 3, ad: 'Akıntı Okuyucu', kisa: 'Açık Deniz Hızı',
        degerler: ['+%5 Seyir Hızı', '+%10 Seyir Hızı', '+%15 Seyir Hızı'],
        ozet: '6 saniye boyunca çatışmaya girmediğinde açık deniz seyir hızın yükselir.',
        hikaye: 'Takımada koridorlarındaki gizli akıntılarla rakipten önce hedefe var.'
      },
      {
        id: 'II-3', dal: 'lotus', kademe: 2, max: 3, ad: 'Alacakaranlık Dümeni', kisa: '%29 Kaçınma Tavanı',
        degerler: ['%23 Tavan', '%26 Tavan', '%29 Tavan'],
        ozet: 'Keskin dönüş yaparken düşman güllelerinden sıyrılma (kaçınma) üst sınırını %20 değerinden yukarı çıkarır.',
        hikaye: 'Keskin dönüş yapan geminin güvertesini ıskalayan düşman gülleleri.'
      },
      {
        id: 'II-4', dal: 'lotus', kademe: 2, max: 3, ad: 'Savaş Manevrası', kisa: 'Çatışmada Hız & Dönüş',
        degerler: ['+%3 Hız · +%5 Dönüş', '+%6 Hız · +%10 Dönüş', '+%9 Hız · +%15 Dönüş'],
        ozet: 'Aktif çatışmadayken (son 5 sn içinde ateş ettiğinde veya hasar aldığında) geminin seyir hızını ve dümen kıvraklığını artırır.',
        hikaye: 'Gülle yağmuru altında bile keskin manevrayla hedef kaçıran kaptan.'
      },
      {
        id: 'II-5', dal: 'lotus', kademe: 3, max: 2, ad: 'Sisten Kıyı Hayaleti', kisa: 'Pusu & Kıyı Çevikliği',
        degerler: ['+10m · +%15 Krit · +%10 Kıyı', '+18m · +%30 Krit · +%18 Kıyı'],
        ozet: '8 sn ateş etmeden sonraki ilk açılış atışın menzil ve kritik kazanır; adalara 38m yakında daha hızlı dönersin.',
        hikaye: 'Kayalıkların arasında dev kalyonların başını döndüren gölge kaptan.'
      },
      {
        id: 'II-6', dal: 'lotus', kademe: 4, max: 1, muhur: true, ad: 'DOKUZ KUYRUKLU FIRTINA', kisa: 'Vur-Kaç Hız Patlaması',
        degerler: ['3.5 sn boyunca +%24 Hız & +%30 Dönüş (15 sn bekleme)'],
        ozet: '3.5 sn içinde hedefe 2 farklı atış tutturduğunda gemin fırtına hızıyla sıyrılır ve keskin döner.',
        hikaye: 'Efsanevi Mühür — Vur, rakibin kör noktasına süzül ve kaybol.'
      }
    ]
  },
  {
    id: 'demir',
    roma: 'III',
    ad: 'Demir Taç & Batık Zırh',
    rol: 'Zırh & Can Çalma',
    altAd: 'Ağır gövde zırhı, %9 Can Çalma, Kusursuz Siper yansıtması ve çatışma tamiri.',
    renk: '#5ee6a0',
    img: '/skill-ikon/demir.webp',
    skiller: [
      {
        id: 'III-1', dal: 'demir', kademe: 1, max: 3, ad: 'Meşe & Çelik Zırh', kisa: '+Can ve +Zırh',
        degerler: ['+%3 Can & Zırh', '+%6 Can & Zırh', '+%9 Can & Zırh'],
        ozet: 'Geminin hem maksimum canını hem de gelen top hasarını azaltan gövde zırhını artırır.',
        hikaye: 'Demir Taç Tersanesi çift katmanlı zırhlı meşe omurgası.'
      },
      {
        id: 'III-2', dal: 'demir', kademe: 1, max: 3, ad: 'Kanlı Güverte', kisa: '%9 Can Çalma',
        degerler: ['%3 Can Çalma', '%6 Can Çalma', '%9 Can Çalma'],
        ozet: 'Toplarınla vurduğun her hasarın bir kısmı anında geminin canını yeniler (küresel tavan %9).',
        hikaye: 'Savaştıkça ayakta kalan korkusuz borda dövüşçüleri.'
      },
      {
        id: 'III-3', dal: 'demir', kademe: 2, max: 3, ad: 'Kusursuz Siper Ustası', kisa: 'Kalkan (1) Karşı Darbe',
        degerler: ['-1.5 sn · %10 Yansıtma', '-3.0 sn · %18 Yansıtma', '-4.5 sn · %25 Yansıtma'],
        ozet: 'Kalkan (1) ilk 0.75 sn içinde hasar emerse dolumu kısalır ve emilen hasarın bir kısmı sonraki top salvona eklenir (maks +35).',
        hikaye: 'Fitil parıltısını okuyup son anda siper alan usta kaptan.'
      },
      {
        id: 'III-4', dal: 'demir', kademe: 2, max: 3, ad: 'Demir Taç Marangozları', kisa: 'Çatışma Tamiri (R)',
        degerler: ['-1.5 sn · +%15 Verim', '-3.0 sn · +%30 Verim', '-4.5 sn · +%45 Verim'],
        ozet: 'Tamir (R) bekleme süresini kısaltır ve ateş altındayken bile tamir verimini korur.',
        hikaye: 'Gülle yağmuru altında bile gövde gediklerini kapatan başmarangozlar.'
      },
      {
        id: 'III-5', dal: 'demir', kademe: 3, max: 2, ad: 'Son Sancak Direnişi', kisa: 'Düşük Canda Zırh',
        degerler: ['%18 Hasar Azaltma (3 sn)', '%32 Hasar Azaltma (3 sn)'],
        ozet: 'Canın %30 altına indiğinde 3 sn boyunca gelen hasarı azaltır ve tüm top dolumlarını 0.8 sn hızlandırır (45 sn bekleme).',
        hikaye: 'Sancak gemisi batmanın eşiğindeyken uyanan demir irade.'
      },
      {
        id: 'III-6', dal: 'demir', kademe: 4, max: 1, muhur: true, ad: 'ÖLÜMSÜZ ARMADA', kisa: '4 sn Ek Darbe & Şifa',
        degerler: ['Maks. Canın %5\'i kadar ek darbe ve şifa (10 sn bekleme)'],
        ozet: 'Aktif çatışmada her 4 saniyede bir sonraki top salvon hedefin canını oyarken seni aynı oranda iyileştirir.',
        hikaye: 'Efsanevi Mühür — Uzun düellolarda rakibi yıpratarak ezen amiral sancağı.'
      }
    ]
  },
  {
    id: 'kurukafa',
    roma: 'IV',
    ad: 'Kurukafa & Leviathan',
    rol: 'Ganimet & Boss',
    altAd: 'Bedava gülle tasarrufu, uzun zıpkın avı, yavaşlatan mayın ve aile fermanı.',
    renk: '#68d8ff',
    img: '/skill-ikon/kurukafa.webp',
    skiller: [
      {
        id: 'IV-1', dal: 'kurukafa', kademe: 1, max: 3, ad: 'Ganimet & Baharat İkmali', kisa: 'Uzak Sandık & Tasarruf',
        degerler: ['18m · %8 Tasarruf', '23m · %16 Tasarruf', '28m · %24 Tasarruf'],
        ozet: 'Sandıkları daha uzaktan toplar ve her atışta belirli bir şansla gülle harcamazsın.',
        hikaye: 'Ada 08 Baharat Loncası tüccarlarının kârlılık ve ikmal sırrı.'
      },
      {
        id: 'IV-2', dal: 'kurukafa', kademe: 1, max: 3, ad: 'Leviathan Zıpkıncısı', kisa: 'Uzun Zıpkın & Altın',
        degerler: ['-%8 · +5m · +%15 Altın', '-%16 · +10m · +%25 Altın', '-%24 · +15m · +%35 Altın'],
        ozet: 'Zıpkın (4) daha hızlı dolar ve uzağa gider; Zıpkınla bitirdiğin NPC ekstra Altın bırakır.',
        hikaye: 'Son vuruşu zıpkınla bitirme ustalığını ödüllendiren avcı geleneği.'
      },
      {
        id: 'IV-3', dal: 'kurukafa', kademe: 2, max: 3, ad: 'Mayın Tuzakçısı', kisa: 'Geniş Yavaşlatan Mayın',
        degerler: ['+%8 Çap · Yavaşlatma', '+%16 Çap · Yavaşlatma', '+%24 Çap · Yavaşlatma'],
        ozet: 'Barut Fıçısı (2) 0.5 sn içinde kurulur, patlama alanı büyür ve vurduğu hedefi 2.5 sn %25 yavaşlatır.',
        hikaye: 'Kuru Kafa Mağarası boğazlarının sinsi mayın tuzakları.'
      },
      {
        id: 'IV-4', dal: 'kurukafa', kademe: 2, max: 3, ad: 'Hanedan Avcısı', kisa: 'Aile Hasar & İnci',
        degerler: ['+%4 Hasar · +%1 İnci', '+%8 Hasar · +%2 İnci', '+%12 Hasar · +%3 İnci'],
        ozet: '3 Korsan Ailesi gemilerine ek hasar, +%15/+%30/+%45 daha hızlı Nam ve zorlu kalelerde ekstra İnci şansı verir.',
        hikaye: 'Ölüm fermanı büyüdükçe hazine sandığı ağırlaşır.'
      },
      {
        id: 'IV-5', dal: 'kurukafa', kademe: 3, max: 2, ad: 'Zafer Yağması', kisa: 'Batırınca Dolum & Can',
        degerler: ['%20 Dolum · %8 Can', '%35 Dolum · %14 Can'],
        ozet: 'Rakip kaptan, Aile Amirali veya Boss batırınca bekleme sürelerin kısalır ve eksik canının bir kısmı yenilenir.',
        hikaye: 'Kalabalık savaşta bir gemiyi batırıp diğerine dönen zafer sarhoşluğu.'
      },
      {
        id: 'IV-6', dal: 'kurukafa', kademe: 4, max: 1, muhur: true, ad: 'ALTIN ŞELALE FERMANI', kisa: '5 Mühür & Açılış Darbesi',
        degerler: ['Maks 5 Ferman (+%10 Hasar) · Açılış salvosuna +%18 gerçek darbe'],
        ozet: 'Elit zaferlerde biriken 5 Ferman doluyken (+%10 Hasar, +%7.5 Hız, +%25 Ganimet) 8 sn ateş etmeden sonraki ilk açılış salvon hedefe +%18 gerçek darbe vurur.',
        hikaye: 'Efsanevi Mühür — Altın Şelale mahzeninin mühürlü korsan fermanı.'
      }
    ]
  }
];

export const SKILL_LISTE = [MERKEZ_SKILL, BORDA_SKILL, ...SKILL_DALLARI.flatMap(d => d.skiller)];
export const SKILL_BY_ID = Object.fromEntries(SKILL_LISTE.map(s => [s.id, s]));

export function skillAtisModuUygula(mod = 'v2') {
  const yama = mod === 'v1' ? V1_SKILL_YAMA : V2_SKILL_YAMA;
  for (const [id, veri] of Object.entries(yama)) {
    const s = SKILL_BY_ID[id];
    if (s && veri) Object.assign(s, veri);
  }
}

// Kaptan seviyesi (Sv.2..20 = 19 KP + her 5 seviyede +1 Borda KP [maks +4]) + 3 Korsan Ailesi ★★★ Ölüm Fermanı (+3 KP) = Maks 26 KP
export function kaptanlikPuaniHesapla(seviye = 1, aileKesilen = null) {
  const sv = Math.max(1, Math.floor(Number(seviye) || 1));
  const svKp = Math.max(0, Math.min(19, sv - 1));
  const bordaKp = Math.min(4, Math.floor(sv / 5));
  let aileKp = 0;
  if (aileKesilen && typeof aileKesilen === 'object') {
    for (const id of ['lotus', 'uzak_dogu', 'kizilbas']) {
      if ((Number(aileKesilen[id]) || 0) >= 18) aileKp++;
    }
  }
  return Math.min(MAX_KP, svKp + bordaKp + aileKp);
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

  // Ortak Merkez Borda Yeteneği (0-B: +4/+8/+12/+16 Top Yuvası)
  const bordaIstek = Math.max(0, Math.min(BORDA_SKILL.max, Math.floor(Number(ham['0-B']) || 0)));
  const bordaVer = Math.min(bordaIstek, kalan);
  if (bordaVer > 0) {
    temiz['0-B'] = bordaVer;
    kalan -= bordaVer;
  }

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
  const r0B = g('0-B');
  const rI1 = g('I-1'), rI2 = g('I-2'), rI3 = g('I-3'), rI4 = g('I-4'), rI5 = g('I-5'), rI6 = g('I-6');
  const rII1 = g('II-1'), rII2 = g('II-2'), rII3 = g('II-3'), rII4 = g('II-4'), rII5 = g('II-5'), rII6 = g('II-6');
  const rIII1 = g('III-1'), rIII2 = g('III-2'), rIII3 = g('III-3'), rIII4 = g('III-4'), rIII5 = g('III-5'), rIII6 = g('III-6');
  const rIV1 = g('IV-1'), rIV2 = g('IV-2'), rIV3 = g('IV-3'), rIV4 = g('IV-4'), rIV5 = g('IV-5'), rIV6 = g('IV-6');

  const muhur = rI6 ? 'I-6' : rII6 ? 'II-6' : rIII6 ? 'III-6' : rIV6 ? 'IV-6' : '';
  const v2 = v2SpaceAktifMi();

  return {
    // Merkez Kök (0) & Ağır Borda Donanımı (0-B)
    maxHpEk: 15,
    altinCarpan: 1.05,
    namCarpan: 1.05 + rIV4 * 0.15,
    ekBordaSol: r0B * 2,                           // 0 / 2 / 4 / 6 / 8 Sol Top
    ekBordaSag: r0B * 2,                           // 0 / 2 / 4 / 6 / 8 Sağ Top
    ekTopKapasite: r0B * 4,                        // 0 / 4 / 8 / 12 / 16 Toplam Top

    // Dal I: Kızıl Barut
    dolumAzalt: v2 ? rI1 * 0.03 : rI1 * 0.025,     // V2: %3/%6/%9 tüm toplar · V1: %2.5/%5/%7.5
    zirhDelme: Math.min(9, rI2 * 3),               // 0 / 3 / 6 / 9 (%)
    gazapKritikBasi: [0, 1.5, 2.5, 3.5][rI3],      // 20 sn, maks 5 istif (0 .. 17.5%)
    topIsabetEk: v2 ? rI4 * 3 : 0,                 // V2 I-4: +%3 / +%6 / +%9 Top İsabeti
    ikizBordaHasar: v2 ? 0 : rI4 * 0.06,           // V1 I-4: +%6 / +%12 / +%18 Q→E Çapraz Hasar
    yakinKritikEk: rI5 * 0.06,                     // 0 .. 0.12
    infazKalkanGecikme: rI5 * 1.0,                 // 0 / 1 / 2 sn

    // Dal II: Kara Lotus
    donusYuzde: rII1 * 4,                          // 0 .. 12
    savasDisiHiz: rII2 * 5,                        // 0 .. 15
    kacinmaTavan: 20 + rII3 * 3,                   // 20 / 23 / 26 / 29
    catismaHizEk: v2 ? rII4 * 3 : 0,               // V2 II-4: +%3 / +%6 / +%9 Çatışma Hızı
    catismaDonusEk: v2 ? rII4 * 5 : 0,             // V2 II-4: +%5 / +%10 / +%15 Çatışma Dönüşü
    hizCdAzalt: rII4 * 1.5,                        // V1 II-4: 0 .. 4.5 sn
    hizDonusEk: rII4 * 10,                         // V1 II-4: 0 .. 30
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
