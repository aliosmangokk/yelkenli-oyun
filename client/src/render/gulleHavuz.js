import * as THREE from 'three';

// Zero-GC 120-Gülle Nesne Havuzu + InstancedMesh Batching (3 draw call ile 120 uçan gülle, 0 GC!)
export const GULLE_HAVUZ_BOY = 120;

const MUH_DEMIR = 0;
const MUH_ZINCIR = 1;
const MUH_ALEV = 2;
const MUH_KAR = 3;

const muhTipBul = m => (m === 'kar' ? MUH_KAR : m === 'alev' ? MUH_ALEV : m === 'zincir' ? MUH_ZINCIR : MUH_DEMIR);

export function gulleHavuzKur(S) {
  const geo = new THREE.SphereGeometry(.713, 12, 10); // V3 +%20 büyütülmüş net gülle (.594 → .713)
  const matlar = [
    new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .4, metalness: .3 }),
    new THREE.MeshStandardMaterial({ color: 0x7cb8e8, emissive: 0x1e4d7a, roughness: .35, metalness: .7 }),
    new THREE.MeshStandardMaterial({ color: 0xff8c30, emissive: 0xff4510, emissiveIntensity: 1.2, roughness: .3 }),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdcf0ff, emissiveIntensity: 0.42, roughness: .84, metalness: .0 })
  ];

  // Her mühimmat türü için tek InstancedMesh (4 tür = en fazla 4 draw call!)
  const gruplar = matlar.map(mat => {
    const im = new THREE.InstancedMesh(geo, mat, GULLE_HAVUZ_BOY);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.castShadow = false; // Uçan minik gülle gölgesi suda görünmez; savaşta gölge geçişinden 28k üçgen tasarruf!
    im.frustumCulled = false;
    im.count = 0;
    S.add(im);
    return im;
  });
  const oncekiSayi = new Int16Array(4);

  // Sabit 120 slot — hiç yeni nesne (new Object / new Mesh) üretilmez!
  const slotlar = new Array(GULLE_HAVUZ_BOY);
  const bosYigin = new Int16Array(GULLE_HAVUZ_BOY);
  const aktifListe = new Int16Array(GULLE_HAVUZ_BOY);
  let bosUst = GULLE_HAVUZ_BOY;
  let aktifSayi = 0;

  for (let i = 0; i < GULLE_HAVUZ_BOY; i++) {
    slotlar[i] = {
      _idx: i,
      aktif: false,
      cikti: false,
      izVar: false,
      izBirik: 0,
      izAdim: 0,
      izX: 0, izY: 0, izZ: 0,
      ox: 0, oy: 0, oz: 0,
      px: 0, py: 0, pz: 0,
      cx: 0, cy: 0, cz: 0,
      h: 4, t: 0, ft: 1,
      dx: 1, dz: 0,
      off: 0, sg: 1,
      namluIdx: -1, namluTop: 0,
      muhimmat: 'demir',
      muhTip: MUH_DEMIR,
      agir: false,
      barutlu: false,
      tekSes: false,
      sahip: 'p',
      dusmanAtisi: false,
      sid: 0,
      kademeSv: 0,
      hasar: 7,
      sapmaHazir: false,
      kritikSans: 0,
      kritikHasarC: 1.15,
      yakinMenzil: false,
      canCalma: 0,
      zirhDelme: 0,
      kaynak: null,
      aticiId: '',
      hedefTip: '',
      hedefId: '',
      sapX: 0,
      sapZ: 0
    };
    bosYigin[i] = GULLE_HAVUZ_BOY - 1 - i;
  }

  // Tekrar kullanılan geçici diziler ve matris (0 GC)
  const cikan = [];
  const inen = [];
  const _m4 = new THREE.Matrix4();
  const _me = _m4.elements;

  function slotAl() {
    let idx;
    if (bosUst > 0) {
      idx = bosYigin[--bosUst];
    } else {
      // 120 yuva tamamen doluysa en eski aktif gülleyi devral (takılma / taşma yok)
      idx = aktifListe[0];
      aktifListe[0] = aktifListe[--aktifSayi];
    }
    const B = slotlar[idx];
    B.aktif = true;
    aktifListe[aktifSayi++] = idx;
    return B;
  }

  function ekle(veri, y0, py, kaynak = null) {
    const B = slotAl();
    B.cikti = false;
    B.izVar = false;
    B.izBirik = 0;
    B.izAdim = 0;
    B.izX = veri.ox;
    B.izY = y0;
    B.izZ = veri.oz;
    B.ox = veri.ox;
    B.oy = y0;
    B.oz = veri.oz;
    B.px = veri.px;
    B.py = py;
    B.pz = veri.pz;
    B.cx = veri.ox;
    B.cy = y0;
    B.cz = veri.oz;
    B.h = veri.h;
    B.t = veri.t;
    B.ft = veri.ft || 1;
    B.dx = veri.dx || 0;
    B.dz = veri.dz || 0;
    B.off = veri.off || 0;
    B.sg = veri.sg || 1;
    B.namluIdx = veri.namluIdx ?? -1;
    B.namluTop = veri.namluTop || 0;
    B.muhimmat = veri.muhimmat || 'demir';
    B.muhTip = muhTipBul(B.muhimmat);
    B.agir = !!veri.agir;
    B.barutlu = !!veri.barutlu;
    B.tekSes = !!veri.tekSes;
    B.sahip = veri.sahip || 'p';
    B.dusmanAtisi = !!veri.dusmanAtisi;
    B.sid = veri.sid || 0;
    B.kademeSv = veri.kademeSv || 0;
    B.hasar = veri.hasar || 7;
    B.sapmaHazir = !!veri.sapmaHazir;
    B.kritikSans = veri.kritikSans || 0;
    B.kritikHasarC = veri.kritikHasarC || 1.15;
    B.yakinMenzil = !!veri.yakinMenzil;
    B.canCalma = veri.canCalma || 0;
    B.zirhDelme = veri.zirhDelme || 0;
    B.kaynak = kaynak;
    B.aticiId = veri.aticiId || '';
    B.hedefTip = veri.hedefTip || '';
    B.hedefId = veri.hedefId || '';
    B.sapX = veri.sapX || 0;
    B.sapZ = veri.sapZ || 0;
    return B;
  }

  // Batan gemi/NPC'nin havadaki görsel güllelerini ANINDA temizler (ölü NPC'den gülle uçmaz!)
  function kaynakTemizle(kaynak) {
    if (!kaynak) return 0;
    let silinen = 0;
    for (let a = aktifSayi - 1; a >= 0; a--) {
      const idx = aktifListe[a];
      const B = slotlar[idx];
      if (B.kaynak === kaynak) {
        B.aktif = false;
        B.kaynak = null;
        B.aticiId = '';
        B.hedefTip = '';
        B.hedefId = '';
        aktifListe[a] = aktifListe[--aktifSayi];
        bosYigin[bosUst++] = idx;
        silinen++;
      }
    }
    return silinen;
  }

  function aticiTemizle(id) {
    if (!id) return 0;
    let silinen = 0;
    for (let a = aktifSayi - 1; a >= 0; a--) {
      const idx = aktifListe[a];
      const B = slotlar[idx];
      if (B.aticiId === id) {
        B.aktif = false;
        B.kaynak = null;
        B.aticiId = '';
        B.hedefTip = '';
        B.hedefId = '';
        aktifListe[a] = aktifListe[--aktifSayi];
        bosYigin[bosUst++] = idx;
        silinen++;
      }
    }
    return silinen;
  }

  function adim(dt, gorunurTest, izCb, hedefBul = null, cikisCb = null) {
    // Önceki karede inenlerin referanslarını şimdi boşalt (main.js aynı karede B.kaynak'ı okuyabilsin!)
    for (let i = 0; i < inen.length; i++) {
      // Yuva bu arada yeni bir atışa verildiyse o atışın gemisini silme (yoksa alev gemiden kopuk çıkar)
      if (!inen[i].aktif) inen[i].kaynak = null;
    }
    cikan.length = 0;
    inen.length = 0;
    const sayac = [0, 0, 0, 0];

    // Geriye doğru tarayarak O(1) swap-remove yap
    for (let a = aktifSayi - 1; a >= 0; a--) {
      const idx = aktifListe[a];
      const B = slotlar[idx];
      B.t += dt;
      if (B.t < 0) continue;

      // Kilitli hareketli hedef (PvP/NPC) uçuş sırasında canlı takip edilir → görsel gülle hedefe tam oturur!
      if (hedefBul && B.hedefId && B.hedefTip) {
        const hs = hedefBul(B.hedefTip, B.hedefId);
        if (hs && hs.hp > 0) {
          B.px = hs.x + B.sapX;
          B.pz = hs.z + B.sapZ;
        }
      }

      if (!B.cikti) {
        B.cikti = true;
        // İlk görünür kare çizilmeden HEMEN ÖNCE geminin anlık 3D GLB top lumbuzuna kilitle (eski suda zıplama/kayma sıfır!)
        if (cikisCb) cikisCb(B);
        cikan.push(B);
      }

      if (B.t >= B.ft) {
        inen.push(B);
        B.aktif = false;
        B.hedefTip = '';
        B.hedefId = '';
        aktifListe[a] = aktifListe[--aktifSayi];
        bosYigin[bosUst++] = idx;
        continue;
      }

      const k = B.t / B.ft;
      const ax = B.cx, ay = B.cy, az = B.cz;
      const nx = B.ox + (B.px - B.ox) * k;
      const ny = B.oy + (B.py - B.oy) * k + 4 * B.h * k * (1 - k);
      const nz = B.oz + (B.pz - B.oz) * k;
      B.cx = nx; B.cy = ny; B.cz = nz;

      // Ekran/AOI dışı mermilerin GPU matrisi ve parçacık izi atlanır
      const gor = !gorunurTest || gorunurTest(nx, nz);
      if (gor) {
        // Gülle boyutu mühimmat türüne göre sabit (Normal: 1.15×, Kar Güllesi: 1.69×; barut gülle boyutunu değiştirmez)
        const sc = (B.agir ? 1.32 : 1) * (B.muhTip === MUH_KAR ? 1.69 : 1.15);
        _me[0] = sc; _me[1] = 0;  _me[2] = 0;  _me[3] = 0;
        _me[4] = 0;  _me[5] = sc; _me[6] = 0;  _me[7] = 0;
        _me[8] = 0;  _me[9] = 0;  _me[10] = sc; _me[11] = 0;
        _me[12] = nx; _me[13] = ny; _me[14] = nz; _me[15] = 1;
        const tip = B.muhTip;
        gruplar[tip].setMatrixAt(sayac[tip]++, _m4);
        if (B.izVar && izCb) {
          const adimMes = 1.15;
          B.izBirik += Math.hypot(nx - ax, ny - ay, nz - az);
          if (B.izBirik >= adimMes) {
            const adim = Math.min(8, Math.floor(B.izBirik / adimMes));
            B.izBirik = adim >= 8 ? 0 : (B.izBirik - adim * adimMes);
            B.izAdim = adim;
            izCb(B, B.izX, B.izY, B.izZ, nx, ny, nz);
            B.izX = nx; B.izY = ny; B.izZ = nz;
          }
        }
        if (!B.izVar) {
          B.izVar = true;
          B.izX = nx; B.izY = ny; B.izZ = nz;
          B.izBirik = 0;
        }
      } else {
        B.izVar = false;
        B.izBirik = 0;
      }
    }

    for (let tip = 0; tip < 4; tip++) {
      const c = sayac[tip];
      gruplar[tip].count = c;
      if (c > 0 || oncekiSayi[tip] > 0) {
        gruplar[tip].instanceMatrix.needsUpdate = true;
        oncekiSayi[tip] = c;
      }
    }

    return { cikan, inen };
  }

  return {
    ekle,
    adim,
    kaynakTemizle,
    aticiTemizle,
    get aktifSayi() { return aktifSayi; },
    get kapasite() { return GULLE_HAVUZ_BOY; },
    get drawCalls() { return (gruplar[0].count > 0 ? 1 : 0) + (gruplar[1].count > 0 ? 1 : 0) + (gruplar[2].count > 0 ? 1 : 0) + (gruplar[3].count > 0 ? 1 : 0); },
    gruplar
  };
}
