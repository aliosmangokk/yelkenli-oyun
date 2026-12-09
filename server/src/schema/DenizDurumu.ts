import { Schema, MapSchema, type } from '@colyseus/schema';

// Küresel düşük frekanslı kaptan profil/görünüm şeması (yalnızca giriş/ekipman/grup değişiminde güncellenir).
// 20 Hz yüksek frekanslı konum/hız/can/cooldown verileri sunucudan Uzamsal Izgara AOI kanalıyla sadece yakın çevreye gönderilir!
export class KaptanSchema extends Schema {
  @type('string') id: string = '';
  @type('string') ad: string = 'Kaptan';
  @type('uint16') seviye: number = 1;
  @type('uint16') batirilan: number = 0;
  @type('uint16') pvpSkor: number = 0;
  @type('uint16') pvpSeri: number = 0;
  @type('uint16') kralKatiliPuan: number = 0;
  @type('uint16') bossHasar: number = 0;
  @type('uint16') korsanNami: number = 0;
  @type('uint16') maxHp: number = 120;

  @type('string') gemiModeli: string = 'korvet';
  @type('string') yelken: string = '#dfd4bc';
  @type('string') yelkenPaket: string = '';
  @type('float32') yelkenFloat: number = 0.22;
  @type('string') govde: string = '#6a3c1d';
  @type('string') govdeBoya: string = ''; // Elit 3 renkli gövde boyası: "bitis|#govde|#guverte|#serit"
  @type('string') grupId: string = '';
  @type('string') muhur: string = '';
  @type('string') seciliRozet: string = '';
  @type('boolean') buzTaci: boolean = false;
  @type('string') guverteler: string = ''; // Takılı güverteler, yuva başına 0/1/2: "22110000"
  @type('string') filoKisaltma: string = ''; // İsim plakasındaki Kılıçlı Kalkan
  @type('string') filoRenk: string = '';
}

export class NpcSchema extends Schema {
  @type('string') id: string = '';
  @type('string') ad: string = '';
  @type('string') tip: string = 'korsan';
  @type('uint16') maxHp: number = 100;
  @type('string') aileId: string = '';
  @type('uint8') kademe: number = 1;
  @type('uint8') sv: number = 1;
  @type('float32') olcek: number = 1;
  @type('uint8') zafer: number = 0;
  @type('uint8') rutbe: number = 0;
}

export class SandikSchema extends Schema {
  @type('string') id: string = '';
  @type('float32') x: number = 0;
  @type('float32') z: number = 0;
  @type('uint16') altin: number = 0;
  @type('uint16') inci: number = 0;
  @type('uint16') xp: number = 0;
  @type('boolean') nadir: boolean = false;
  @type('string') npcTip: string = 'korsan';
}

export class FiciSchema extends Schema {
  @type('string') id: string = '';
  @type('float32') x: number = 0;
  @type('float32') z: number = 0;
  @type('string') sahipId: string = '';
  @type('float32') hazir: number = 1.0;
}

export class DenizDurumu extends Schema {
  @type('string') surum: string = '3.9.7';
  @type('string') harita: string = 'map1';
  @type('uint8') tickHz: number = 20;
  @type('uint8') bossSayac: number = 0;
  @type('boolean') tipiAktif: boolean = false;
  @type('boolean') auroraAktif: boolean = false;
  @type('string') buzTaciSahip: string = '';
  @type('string') pvpLiderId: string = '';
  // Map 1: Kara Kanlı Kızılbaşlar Seviyeli Ada Kalesi & Savunma Kuleleri (Sv.0 Yıkılmış .. Sv.4 Kızıl Hisar)
  @type('uint8') kizilbasSv: number = 1;
  @type('uint16') kizilbasHp: number = 900;
  @type('uint16') kizilbasMaxHp: number = 900;
  @type('uint8') kizilbasIlerleme: number = 0;
  @type('boolean') kizilbasSaldiriAltinda: boolean = false;
  @type('string') kizilbasSahipFiloId: string = '';
  @type('string') kizilbasSahipAd: string = '';
  @type('string') kizilbasSahipKisaltma: string = '';
  @type('string') kizilbasSahipRenk: string = '';
  @type('uint8') kizilbasTopSv: number = 0;
  @type('uint8') kizilbasSurSv: number = 0;

  @type({ map: KaptanSchema }) oyuncular = new MapSchema<KaptanSchema>();
  @type({ map: NpcSchema }) npcler = new MapSchema<NpcSchema>();
  @type({ map: SandikSchema }) sandiklar = new MapSchema<SandikSchema>();
  @type({ map: FiciSchema }) ficilar = new MapSchema<FiciSchema>();
}
