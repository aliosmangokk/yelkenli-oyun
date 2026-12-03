import { Schema, MapSchema, type } from '@colyseus/schema';

export class KaptanSchema extends Schema {
  @type('string') id: string = '';
  @type('string') ad: string = 'Kaptan';
  @type('uint16') seviye: number = 1;
  @type('uint16') batirilan: number = 0;

  @type('float32') x: number = -4;
  @type('float32') z: number = -93;
  @type('float32') h: number = -1.89;
  @type('float32') v: number = 0;

  @type('uint16') hp: number = 100;
  @type('uint16') maxHp: number = 100;
  @type('float32') sh: number = 0;
  @type('float32') shCd: number = 0;
  @type('float32') solCd: number = 0;
  @type('float32') ortaCd: number = 0;
  @type('float32') sagCd: number = 0;
  @type('float32') tamir: number = 0;
  @type('float32') tamirCd: number = 0;
  @type('float32') hizSure: number = 0;
  @type('float32') hizCd: number = 0;
  @type('float32') ficiCd: number = 0;
  @type('float32') dead: number = 0;
  @type('boolean') limanTamir: boolean = false;

  @type('string') gemiModeli: string = 'salopa';
  @type('string') yelken: string = '#dfd4bc';
  @type('string') yelkenPaket: string = '';
  @type('float32') yelkenFloat: number = 0.22;
  @type('string') govde: string = '#6a3c1d';
  @type('string') grupId: string = '';
}

export class NpcSchema extends Schema {
  @type('string') id: string = '';
  @type('string') ad: string = '';
  @type('string') tip: string = 'korsan';

  @type('float32') x: number = 0;
  @type('float32') z: number = 0;
  @type('float32') h: number = 0;
  @type('float32') v: number = 0;

  @type('uint16') hp: number = 100;
  @type('uint16') maxHp: number = 100;
  @type('float32') sh: number = 0;
  @type('float32') dead: number = 0;
  @type('float32') fitil: number = 0;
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
  @type('string') surum: string = '3.0.0';
  @type('uint8') tickHz: number = 20;
  @type('uint8') bossSayac: number = 0;

  @type({ map: KaptanSchema }) oyuncular = new MapSchema<KaptanSchema>();
  @type({ map: NpcSchema }) npcler = new MapSchema<NpcSchema>();
  @type({ map: SandikSchema }) sandiklar = new MapSchema<SandikSchema>();
  @type({ map: FiciSchema }) ficilar = new MapSchema<FiciSchema>();
}
