// Batık İmparatorluk — 25 Yeteneklik Kaptanlık & Sancak Kodeksi (Sunucu + İstemci Ortak Motoru)
// · 4 Korsan Doktrini × 6 Yetenek (dal başı 15 kademe) = Toplam 60 Kademe · Yalnızca Ruh Kristali ile açılır (Tam 35.000 Ruh Kristali)
// · 4 Efsanevi Zirve Mühür'ün hepsi açılabilir; savaşta aynı anda yalnızca 1 tanesi aktif seçilir!

import { v2SpaceAktifMi, V1_SKILL_YAMA, V2_SKILL_YAMA } from './atisMekanik.js';
import { RUH_KRISTAL_YETENEK_BEDEL } from './npc/ruhFilo.js';

export { RUH_KRISTAL_YETENEK_BEDEL };
export const MAX_KP = 64;
export const TOPLAM_YETENEK_KRISTAL = 38000;
export const RESPEC_UCRETSIZ_SV = 8;
export const RESPEC_UCRET_ALTIN = 250;
export const KADEME_SART = { 0: 0, 1: 0, 2: 4, 3: 8, 4: 11 };

// Demir Taç Yemini oyundan kaldırıldı (kullanıcı kararı 2026-12-13): etkisi yok, arayüzde gösterilmez.
// '0' anahtarı eski kayıtlarla uyum için yerinde durur.
export const MERKEZ_SKILL = {
  id: '0',
  dal: 'merkez',
  kademe: 0,
  max: 1,
  ad: 'Demir Taç Yemini',
  kisa: 'Kaldırıldı',
  degerler: ['Etkisi yok'],
  ozet: 'Bu yetenek oyundan kaldırıldı.',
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
    altAd: 'Hızlı top dolumu, zırh delme, isabet ve düşük canda infaz.',
    renk: '#ff7048',
    img: '/skill-ikon/volkan.webp',
    skiller: [
      {
        id: 'I-1', dal: 'volkan', kademe: 1, max: 3, ad: 'Barut Kurutma', kisa: 'Hızlı Top Dolumu',
        degerler: ['%3 Hızlı Dolum', '%6 Hızlı Dolum', '%9 Hızlı Dolum'],
        ozet: 'Tüm toplarının dolum süresini kalıcı olarak hızlandırır (en az 1.80 sn).',
        hikaye: 'Volkan Dökümhanesi fırınlarında nemi alınmış saf kara barut.'
      },
      {
        id: 'I-2', dal: 'volkan', kademe: 1, max: 3, ad: 'Obsidyen Delici', kisa: 'Zırh Delme',
        degerler: ['%3 Zırh Delme', '%6 Zırh Delme', '%9 Zırh Delme'],
        ozet: 'Salvoların düşman zırhının belirtilen yüzdesini kalıcı olarak deler.',
        hikaye: 'Ağır zırhlı Kalyon ve Boss kabuğunu yaran obsidyen uçlu gülleler.'
      },
      {
        id: 'I-3', dal: 'volkan', kademe: 2, max: 3, ad: 'Korsan Gazabı', kisa: 'Biriken Kritik',
        degerler: ['20 sn · Maks +%7.5', '20 sn · Maks +%10', '20 sn · Maks +%12.5'],
        ozet: 'Kaptan, Amiral veya Boss vurdukça 20 sn boyunca kritik şansın artar (en fazla 5 yük).',
        hikaye: 'Çatışma uzadıkça gaza gelen topçu mürettebatının amansız naraları.'
      },
      {
        id: 'I-4', dal: 'volkan', kademe: 2, max: 3, ad: 'Usta Topçu Nişanı', kisa: 'Top İsabeti',
        degerler: ['+%3 İsabet', '+%6 İsabet', '+%9 İsabet'],
        ozet: 'Tüm toplarının isabet oranını kalıcı olarak artırır.',
        hikaye: 'Dalgalı denizde bile hedef güverteyi şaşmayan kıdemli nişancılar.'
      },
      {
        id: 'I-5', dal: 'volkan', kademe: 3, max: 2, ad: 'İnfaz Yatağı', kisa: '<%30 Hedefe İnfaz',
        degerler: ['+%6 İnfaz', '+%12 İnfaz'],
        ozet: 'Canı %30\'un altındaki hedeflere ekstra infaz hasarı vurur (maks. +%12).',
        hikaye: 'Yaralı avı tek salvoda bitiren soğukkanlı nişancı doktrini.'
      },
      {
        id: 'I-6', dal: 'volkan', kademe: 4, max: 1, muhur: true, ad: 'VOLKAN KIYAMETİ', kisa: '4 Salvo Kor Patlaması',
        degerler: ['26 + Hedefin %7 Canı Patlama · -0.8 sn Dolum (14 sn bekleme)'],
        ozet: '10 sn içinde aynı hedefe 4 salvo tutturduğunda kor patlaması vurur ve top dolumunu 0.8 sn hızlandırır (14 sn bekleme).',
        hikaye: 'Zirve Yetenek — Aralıksız yaylım ritminin hedefi küle çeviren imzası.'
      }
    ]
  },
  {
    id: 'lotus',
    roma: 'II',
    ad: 'Kara Lotus & Rüzgâr',
    rol: 'Hız & Manevra',
    altAd: 'Keskin dümen dönüşü, kaçınma ve vur-kaç manevraları.',
    renk: '#f5b841',
    img: '/skill-ikon/lotus.webp',
    skiller: [
      {
        id: 'II-1', dal: 'lotus', kademe: 1, max: 3, ad: 'İpek Halat Donanımı', kisa: 'Dümen Dönüşü',
        degerler: ['+%4 Dönüş', '+%8 Dönüş', '+%12 Dönüş'],
        ozet: 'Geminin dümen dönüş hızını kalıcı olarak artırır.',
        hikaye: 'Kara Lotus tersanelerinin sürtünmesiz ipek makara donanımı.'
      },
      {
        id: 'II-2', dal: 'lotus', kademe: 1, max: 3, ad: 'Akıntı Okuyucu', kisa: 'Savaş Dışı Hız',
        degerler: ['+%5 Hız', '+%10 Hız', '+%15 Hız'],
        ozet: '6 sn boyunca çatışmaya girmediğinde seyir hızın yükselir.',
        hikaye: 'Takımada koridorlarındaki gizli akıntılarla rakipten önce hedefe var.'
      },
      {
        id: 'II-3', dal: 'lotus', kademe: 2, max: 3, ad: 'Alacakaranlık Dümeni', kisa: 'Kaçınma',
        degerler: ['%3 Kaçınma', '%6 Kaçınma', '%9 Kaçınma'],
        ozet: 'Keskin dönüş yaparken düşman güllelerinden sıyrılma (kaçınma) oranını artırır.',
        hikaye: 'Keskin dönüş yapan geminin güvertesini ıskalayan düşman gülleleri.'
      },
      {
        id: 'II-4', dal: 'lotus', kademe: 2, max: 3, ad: 'Savaş Manevrası', kisa: 'Çatışma Hızı',
        degerler: ['5 sn +%3 Hız · +%5 Dönüş', '5 sn +%6 Hız · +%10 Dönüş', '5 sn +%9 Hız · +%15 Dönüş'],
        ozet: 'Ateş ettiğinde veya hasar aldığında 5 sn boyunca seyir ve dönüş hızın artar.',
        hikaye: 'Gülle yağmuru altında bile keskin manevrayla hedef kaçıran kaptan.'
      },
      {
        id: 'II-5', dal: 'lotus', kademe: 3, max: 2, ad: 'Sisten Kıyı Hayaleti', kisa: 'Pusu & Kıyı Hızı',
        degerler: ['+8m · +%10 Krit · +%10 Kıyı', '+12m · +%18 Krit · +%18 Kıyı'],
        ozet: '8 sn ateş etmediysen ilk atışın ek menzil ve kritik kazanır; adalara 38m yakınsan daha hızlı dönersin.',
        hikaye: 'Kayalıkların arasında dev kalyonların başını döndüren gölge kaptan.'
      },
      {
        id: 'II-6', dal: 'lotus', kademe: 4, max: 1, muhur: true, ad: 'DOKUZ KUYRUKLU FIRTINA', kisa: 'Vur-Kaç Hız Patlaması',
        degerler: ['3.5 sn +%24 Hız & +%30 Dönüş (15 sn bekleme)'],
        ozet: '3.5 sn içinde hedefe 2 salvo tutturduğunda 3.5 sn boyunca +%24 hız ve +%30 dönüş kazanırsın (15 sn bekleme).',
        hikaye: 'Zirve Yetenek — Vur, rakibin kör noktasına süzül ve kaybol.'
      }
    ]
  },
  {
    id: 'demir',
    roma: 'III',
    ad: 'Demir Taç & Batık Zırh',
    rol: 'Zırh & Can Çalma',
    altAd: 'Gövde zırhı, düşük canda süreli can çalma ve kuşatma direnci.',
    renk: '#5ee6a0',
    img: '/skill-ikon/demir.webp',
    skiller: [
      {
        id: 'III-1', dal: 'demir', kademe: 1, max: 3, ad: 'Meşe & Çelik Zırh', kisa: 'Can & Zırh',
        degerler: ['+%3 Can · +3 Zırh', '+%6 Can · +6 Zırh', '+%9 Can · +9 Zırh'],
        ozet: 'Geminin maksimum canını ve gövde zırhını kalıcı olarak artırır.',
        hikaye: 'Demir Taç Tersanesi çift katmanlı zırhlı meşe omurgası.'
      },
      {
        id: 'III-2', dal: 'demir', kademe: 1, max: 3, ad: 'Kanlı Güverte', kisa: '<%40 Can Çalma',
        degerler: ['8 sn %6 Can Çalma', '8 sn %11 Can Çalma', '8 sn %16 Can Çalma'],
        ozet: 'Canın %40\'ın altına düştüğünde 8 sn boyunca vurduğun top hasarının belirtilen yüzdesi kadar can yeniler (30 sn bekleme).',
        hikaye: 'Batmanın eşiğine geldiğinde gözünü karartan korkusuz borda dövüşçüleri.'
      },
      {
        id: 'III-3', dal: 'demir', kademe: 2, max: 3, ad: 'Yalnız Kurt Siperi', kisa: 'Hasar Engelleme',
        degerler: ['+%5 Hasar Engelleme', '+%10 Hasar Engelleme', '+%15 Hasar Engelleme'],
        ozet: 'Son 4 sn içinde 2 veya daha fazla farklı rakipten hasar aldığında Hasar Engelleme kazanırsın.',
        hikaye: 'Kuşatma altına alındığında gövdeyi çelik gibi kilitleyen amiral direnişi.'
      },
      {
        id: 'III-4', dal: 'demir', kademe: 2, max: 3, ad: 'Demir Taç Marangozları', kisa: 'Hızlı Tamir',
        degerler: ['+%15 Tamir Hızı', '+%30 Tamir Hızı', '+%45 Tamir Hızı'],
        ozet: 'Sürekli Kalafat Tamiri (R) hızını kalıcı olarak artırır.',
        hikaye: 'Gülle yağmuru altında bile gövde gediklerini kapatan başmarangozlar.'
      },
      {
        id: 'III-5', dal: 'demir', kademe: 3, max: 2, ad: 'Son Sancak Direnişi', kisa: '<%30 Hasar Engelleme',
        degerler: ['3 sn +%18 Hasar Engelleme', '3 sn +%32 Hasar Engelleme'],
        ozet: 'Canın %30\'un altına indiğinde 3 sn boyunca Hasar Engelleme kazanır ve top dolumlarını 0.8 sn hızlandırır (45 sn bekleme).',
        hikaye: 'Sancak gemisi batmanın eşiğindeyken uyanan demir irade.'
      },
      {
        id: 'III-6', dal: 'demir', kademe: 4, max: 1, muhur: true, ad: 'ÖLÜMSÜZ ARMADA', kisa: 'Ek Darbe & Şifa',
        degerler: ['Maks. Canın %3.5\'i Ek Hasar & Şifa (10 sn bekleme)'],
        ozet: 'Aktif çatışmada her 4 sn\'de bir sonraki salvon hedeften can oyarken seni aynı oranda iyileştirir (en fazla 95 · 10 sn bekleme).',
        hikaye: 'Zirve Yetenek — Uzun düellolarda rakibi yıpratarak ezen amiral sancağı.'
      }
    ]
  },
  {
    id: 'kurukafa',
    roma: 'IV',
    ad: 'Kurukafa & Leviathan',
    rol: 'Ganimet & Boss',
    altAd: 'Gülle tasarrufu, ekstra altın, mayın ve aile avcılığı.',
    renk: '#68d8ff',
    img: '/skill-ikon/kurukafa.webp',
    skiller: [
      {
        id: 'IV-1', dal: 'kurukafa', kademe: 1, max: 3, ad: 'Ganimet & Baharat İkmali', kisa: 'Sandık & Tasarruf',
        degerler: ['18m · %8 Tasarruf', '23m · %16 Tasarruf', '28m · %24 Tasarruf'],
        ozet: 'Sandıkları daha uzaktan toplar ve atışlarda belirtilen şansla gülle harcamazsın.',
        hikaye: 'Ada 08 Baharat Loncası tüccarlarının kârlılık ve ikmal sırrı.'
      },
      {
        id: 'IV-2', dal: 'kurukafa', kademe: 1, max: 3, ad: 'Hazine Yağmacısı', kisa: 'Altın Ganimeti',
        degerler: ['+%5 NPC Altın', '+%10 NPC Altın', '+%15 NPC Altın'],
        ozet: 'Batırdığın tüm NPC ve Boss gemilerinden gelen Altın ganimetini kalıcı olarak artırır.',
        hikaye: 'Batık ambarlardaki gizli altın keselerini tek tek bulan usta yağmacılar.'
      },
      {
        id: 'IV-3', dal: 'kurukafa', kademe: 2, max: 3, ad: 'Mayın Tuzakçısı', kisa: 'Yavaşlatan Mayın',
        degerler: ['+%8 Çap · 2.5 sn Yavaş', '+%16 Çap · 2.5 sn Yavaş', '+%24 Çap · 2.5 sn Yavaş'],
        ozet: 'Barut Fıçısı (2) 0.5 sn içinde kurulur, patlama çapı büyür ve vurduğu hedefi 2.5 sn %25 yavaşlatır.',
        hikaye: 'Kuru Kafa Mağarası boğazlarının sinsi mayın tuzakları.'
      },
      {
        id: 'IV-4', dal: 'kurukafa', kademe: 2, max: 3, ad: 'Hanedan Avcısı', kisa: 'Aile Hasar & İnci',
        degerler: ['+%4 Hasar · +%1 İnci', '+%8 Hasar · +%2 İnci', '+%12 Hasar · +%3 İnci'],
        ozet: 'Korsan Ailesi gemilerine ek hasar vurur, Nam artışını hızlandırır ve kalelerde ekstra İnci şansı verir.',
        hikaye: 'Ölüm fermanı büyüdükçe hazine sandığı ağırlaşır.'
      },
      {
        id: 'IV-5', dal: 'kurukafa', kademe: 3, max: 2, ad: 'Zafer Yağması', kisa: 'Batırınca Şifa',
        degerler: ['%20 Dolum · %8 Can', '%35 Dolum · %14 Can'],
        ozet: 'Rakip kaptan, Amiral veya Boss batırdığında bekleme sürelerin kısalır ve eksik canının bir kısmı yenilenir.',
        hikaye: 'Kalabalık savaşta bir gemiyi batırıp diğerine dönen zafer sarhoşluğu.'
      },
      {
        id: 'IV-6', dal: 'kurukafa', kademe: 4, max: 1, muhur: true, ad: 'ALTIN ŞELALE FERMANI', kisa: '5 Ferman & Zırh Kırma',
        degerler: ['Maks +%10 Hasar · Açılış +%10 & 4 sn -%5 Zırh'],
        ozet: 'Elit zaferlerde biriken 5 Ferman doluyken, 8 sn ateş etmediysen açılış salvon +%10 ek hasar vurur ve hedefi 4 sn -%5 zırh kırar.',
        hikaye: 'Zirve Yetenek — Altın Şelale mahzeninin korsan fermanı.'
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

// Yetenek ağacı yalnızca Ruh Kristali ile açılır (seviye / aile fermanı şartı yok · 4 dal × 15 = 60 kademe · Tam 35.000 Ruh Kristali)
export function kaptanlikPuaniHesapla() {
  return MAX_KP;
}

export function skillKristalBedel(id, mevcutSv = 0) {
  const s = SKILL_BY_ID[id];
  if (!s || s.id === '0') return 0;
  const cur = Math.max(0, Math.floor(Number(mevcutSv) || 0));
  if (cur >= s.max) return 0;
  const liste = RUH_KRISTAL_YETENEK_BEDEL[s.kademe];
  return Array.isArray(liste) ? (Number(liste[cur]) || 0) : 0;
}

export function harcananKristal(skiller) {
  if (!skiller || typeof skiller !== 'object') return 0;
  let toplam = 0;
  for (const s of SKILL_LISTE) {
    if (s.id === '0') continue;
    const r = Math.max(0, Math.min(s.max, Math.floor(Number(skiller[s.id]) || 0)));
    for (let i = 0; i < r; i++) toplam += skillKristalBedel(s.id, i);
  }
  return toplam;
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
  if (!skiller || typeof skiller !== 'object') return '';
  const secili = typeof skiller.aktifMuhur === 'string' ? skiller.aktifMuhur : '';
  if (secili && SKILL_BY_ID[secili]?.muhur && (Number(skiller[secili]) || 0) > 0) return secili;
  for (const dal of SKILL_DALLARI) {
    for (const s of dal.skiller) {
      if (s.muhur && (Number(skiller[s.id]) || 0) > 0) return s.id;
    }
  }
  return '';
}

// Sunucu-yetkili hile korumalı doğrulama: dal içi kademe şartı, 0..max sınırı ve tek aktif Zirve Mühür seçimi uygular.
export function skillAgaciDogrula(ham, maxPuan = MAX_KP) {
  const temiz = { '0': 1 };
  const limit = Math.max(0, Math.min(MAX_KP, Math.floor(Number(maxPuan) || MAX_KP)));
  if (!ham || typeof ham !== 'object') return temiz;

  let kalan = limit;

  // 0-B Ağır Borda Donanımı (+4 / +8 / +12 / +16 Top → Elit 32 + 8 İnci Güverte 32 + 16 = 80 Top)
  const istek0B = Math.max(0, Math.min(BORDA_SKILL.max, Math.floor(Number(ham['0-B']) || 0)));
  const ver0B = Math.min(istek0B, kalan);
  if (ver0B > 0) {
    temiz['0-B'] = ver0B;
    kalan -= ver0B;
  }

  for (const dal of SKILL_DALLARI) {
    let dalOnceki = 0;
    for (let kad = 1; kad <= 4; kad++) {
      if (dalOnceki < KADEME_SART[kad]) break;
      const kademeSkilleri = dal.skiller.filter(s => s.kademe === kad);
      let kademeToplam = 0;
      for (const s of kademeSkilleri) {
        if (kalan <= 0) break;
        const istek = Math.max(0, Math.min(s.max, Math.floor(Number(ham[s.id]) || 0)));
        const ver = Math.min(istek, kalan);
        if (ver > 0) {
          temiz[s.id] = ver;
          kalan -= ver;
          kademeToplam += ver;
        }
      }
      dalOnceki += kademeToplam;
    }
  }

  const istenenMuhur = typeof ham.aktifMuhur === 'string' ? ham.aktifMuhur : '';
  const aktifM = (istenenMuhur && SKILL_BY_ID[istenenMuhur]?.muhur && (temiz[istenenMuhur] || 0) > 0)
    ? istenenMuhur
    : aktifMuhurBul(temiz);
  if (aktifM) temiz.aktifMuhur = aktifM;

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

  const muhur = aktifMuhurBul(skiller);
  const v2 = v2SpaceAktifMi();

  return {
    // Merkez Kök (0-B) — +4 / +8 / +12 / +16 Top Yuvası (+2/+4/+6/+8 Sol ve Sağ Borda)
    maxHpEk: 0,
    altinCarpan: 1 + rIV2 * 0.05,
    namCarpan: 1 + rIV4 * 0.15,
    ekBordaSol: r0B * 2,
    ekBordaSag: r0B * 2,
    ekTopKapasite: r0B * 4,

    // Dal I: Kızıl Barut
    dolumAzalt: v2 ? rI1 * 0.03 : rI1 * 0.025,     // V2: %3/%6/%9 tüm toplar (min 1.80 sn tabanlı)
    zirhDelme: rI2 * 3,                            // 0 / 3 / 6 / 9 (%) kalıcı zırh delme
    optZirhDelme: 0,                               // Optimum halka kaldırıldı
    gazapKritikBasi: [0, 1.5, 2.0, 2.5][rI3],      // 20 sn, maks 5 istif (0 .. 12.5%)
    topIsabetEk: v2 ? rI4 * 3 : 0,                 // V2 I-4: +%3 / +%6 / +%9 Top İsabeti
    ikizBordaHasar: v2 ? 0 : rI4 * 0.06,           // V1 I-4: +%6 / +%12 / +%18 Q→E Çapraz Hasar
    yakinKritikEk: 0,                              // Optimum halka kaldırıldı
    infazHasar: rI5 * 0.06,                        // IF hedef <%30 can: +%6 / +%12 İnfaz Hasarı (maks %12)
    infazKalkanGecikme: rI5 * 1.0,                 // 0 / 1 / 2 sn

    // Dal II: Kara Lotus
    donusYuzde: rII1 * 4,                          // 0 .. 12
    savasDisiHiz: rII2 * 5,                        // 0 .. 15
    kacinmaTavan: 20 + rII3 * 3,                   // 20 / 23 / 26 / 29
    catismaHizEk: v2 ? rII4 * 3 : 0,               // V2 II-4: +%3 / +%6 / +%9 Çatışma Hızı
    catismaDonusEk: v2 ? rII4 * 5 : 0,             // V2 II-4: +%5 / +%10 / +%15 Çatışma Dönüşü
    hizCdAzalt: rII4 * 1.5,                        // V1 II-4: 0 .. 4.5 sn
    hizDonusEk: rII4 * 10,                         // V1 II-4: 0 .. 30
    pusuMenzil: [0, 8, 12][rII5],                  // 0 / 8 / 12 m
    pusuKritik: [0, 10, 18][rII5],                 // 0 / 10 / 18 %
    kiyiDonus: [0, 10, 18][rII5],                  // 0 / 10 / 18 %

    // Dal III: Demir Taç
    zirh: Math.min(9, rIII1 * 3),                  // 0 / 3 / 6 / 9 (%)
    maxHpYuzde: rIII1 * 3,                         // 0 / 3 / 6 / 9 (%)
    canCalma: 0,                                   // Tabanda düz can çalma yok; <%40 canda uyanır!
    canCalmaDusukCan: [0, 6, 11, 16][rIII2],       // IF gemi canı <%40: %6 / %11 / %16 Can Çalma
    yalnizKurtAzalt: rIII3 * 0.05,                 // IF son 4 sn'de 2+ rakip vurduysa: -%5 / -%10 / -%15 Hasar
    siperCdAzalt: rIII3 * 1.5,                     // (gelecek kalkan uyumluluğu)
    siperYansit: [0, 0.10, 0.18, 0.25][rIII3],     // 0 .. 0.25
    tamirCdAzalt: 0,
    catismaTamirKoruma: rIII4 * 0.15,              // 0 .. 0.45 (+%15/+%30/+%45 Tamir Hızı)
    tamirHizOran: rIII4 * 0.15,                    // 0 .. 0.45 (+%15/+%30/+%45 Tamir Hızı)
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
