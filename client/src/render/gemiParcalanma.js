// Gemi parçalanması (V4.1 kritik son vuruş): gemi infilakla parçalara ayrılır, parçalar her yöne savrulur.
// - Modelin yapısına bağlı değildir: üçgenler gemi koordinatına göre bölünür (oyuncu, NPC, GLB gövde hepsinde çalışır).
// - Parçalar kaynak ağın köşe verisini ve materyalini PAYLAŞIR (yalnız yeni indeks) → yeni shader derlemesi yok.
// - Bölme sonucu her geometri + kesim için bir kez hesaplanıp önbelleğe alınır.
import * as THREE from 'three';

const _onbellek = new Map();
const _ters = new THREE.Matrix4(), _rel = new THREE.Matrix4(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _kutu = new THREE.Box3();

function armaMi(o, kok) {
  // Kökün doğrudan çocuklarından hangisinin altında? Yelken/bayrak içeren ve gövde içermeyen grup = arma.
  let c = o; while (c.parent && c.parent !== kok) c = c.parent;
  if (c.userData.__arma === undefined) {
    let yelken = false, govde = false;
    c.traverse(m => {
      const r = m.userData?.rol;
      if (r === 'yelken' || r === 'yelkenDuz' || r === 'bayrak' || m.userData?.bayrak) yelken = true;
      if (r === 'govde' || m.userData?.govde || m.userData?.npcGovde || m.userData?.glbModel) govde = true;
    });
    c.userData.__arma = yelken && !govde;
  }
  return c.userData.__arma;
}

// Bir ağın üçgenlerini parça kimliğine göre böler; aynı attribute'ları paylaşan alt geometriler döndürür.
function bol(geo, rel, parcaBul, anahtar) {
  const k = geo.uuid + '|' + anahtar;
  if (_onbellek.has(k)) return _onbellek.get(k);
  const pos = geo.attributes.position, idx = geo.index;
  const triSay = (idx ? idx.count : pos.count) / 3 | 0;
  const vi = t => idx ? idx.getX(t) : t;
  const gruplar = geo.groups.length ? geo.groups : [{ start: 0, count: triSay * 3, materialIndex: 0 }];
  const parcalar = new Map(); // id -> { dizi: [], gruplar: [] }
  for (const g of gruplar) {
    const bas = g.start / 3 | 0, son = Math.min(triSay, (g.start + g.count) / 3 | 0);
    for (let t = bas; t < son; t++) {
      const a = vi(t * 3), b = vi(t * 3 + 1), c = vi(t * 3 + 2);
      _v.fromBufferAttribute(pos, a).applyMatrix4(rel);
      _v2.fromBufferAttribute(pos, b).applyMatrix4(rel);
      _v3.fromBufferAttribute(pos, c).applyMatrix4(rel);
      const id = parcaBul((_v.x + _v2.x + _v3.x) / 3, (_v.y + _v2.y + _v3.y) / 3, (_v.z + _v2.z + _v3.z) / 3);
      let p = parcalar.get(id);
      if (!p) { p = { dizi: [], gruplar: [], top: new THREE.Vector3(), n: 0, kutu: new THREE.Box3() }; parcalar.set(id, p); }
      p.top.x += (_v.x + _v2.x + _v3.x) / 3; p.top.y += (_v.y + _v2.y + _v3.y) / 3; p.top.z += (_v.z + _v2.z + _v3.z) / 3; p.n++;
      p.kutu.expandByPoint(_v).expandByPoint(_v2).expandByPoint(_v3);
      const sg = p.gruplar[p.gruplar.length - 1];
      if (sg && sg.materialIndex === g.materialIndex && sg.start + sg.count === p.dizi.length) sg.count += 3;
      else p.gruplar.push({ start: p.dizi.length, count: 3, materialIndex: g.materialIndex });
      p.dizi.push(a, b, c);
    }
  }
  const sonuc = [];
  for (const [id, p] of parcalar) {
    const ng = new THREE.BufferGeometry();
    for (const ad in geo.attributes) ng.setAttribute(ad, geo.attributes[ad]);
    ng.setIndex(p.dizi);
    if (geo.groups.length) for (const g of p.gruplar) ng.addGroup(g.start, g.count, g.materialIndex);
    ng.boundingSphere = geo.boundingSphere || (geo.computeBoundingSphere(), geo.boundingSphere);
    sonuc.push({ id, geo: ng, top: p.top, n: p.n, kutu: p.kutu });
  }
  _onbellek.set(k, sonuc);
  return sonuc;
}

// Arma direklerini bul: armanın üst kısmındaki köşelerin x dağılımında en büyük boşluklar direk aralarıdır.
function direkSinirlari(armaAglari, ustY) {
  const xs = [];
  for (const { m, rel } of armaAglari) {
    const pos = m.geometry.attributes.position, adim = Math.max(1, (pos.count / 400) | 0);
    for (let i = 0; i < pos.count; i += adim) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(rel);
      if (_v.y > ustY) xs.push(_v.x);
    }
  }
  if (xs.length < 4) return [];
  xs.sort((a, b) => a - b);
  const bosluk = [];
  for (let i = 1; i < xs.length; i++) bosluk.push({ g: xs[i] - xs[i - 1], x: (xs[i] + xs[i - 1]) / 2 });
  bosluk.sort((a, b) => b.g - a.g);
  const boy = xs[xs.length - 1] - xs[0];
  const adet = boy > 15 ? 2 : 1; // 2–3 direk
  return bosluk.slice(0, adet).filter(b => b.g > .6).map(b => b.x).sort((a, b) => a - b);
}

const R = Math.random;

/**
 * kok: sahnedeki gemi grubu (gizlenir). S: sahne. olcek: patlama ölçeği.
 * Gövde 6 parçaya (kıç/orta/baş × iskele/sancak), arma her direkte 3 parçaya (alt/orta/üst) bölünür;
 * hepsi patlama merkezinden dışarı fırlar, takla atar, suya düşüp sıçratır ve batar.
 * cb.parcaHazir(grup, pivot): her parça kurulunca (hasar görünümünü parçaya taşımak için).
 * cb.suyaDustu(dunyaPos, guc): bir parça suya çarptığında. cb.kesikYanar(dunyaPos, k): yanan gövde parçaları (k: 1→0).
 */
// tur: 'dagil' (ambar infilakı, her yöne) | 'omurga' (gemi ortadan kırılır, iki uç V çizip batar) | 'yan' (yandan patlama, enkaz tek yöne savrulur)
// itYon: dünya xz'de enkazın itileceği yön (vurandan gemiye); yoksa rastgele bir borda seçilir.
export function gemiParcala(S, kok, olcek = 1, cb = {}, tur = 'dagil', itYon = null) {
  kok.updateMatrixWorld(true);
  _ters.copy(kok.matrixWorld).invert();

  // 1) Ağları topla ve sınırları bul
  const govdeAglari = [], armaAglari = [];
  kok.traverse(o => {
    if (!o.isMesh || !o.visible || o.userData?.sabitGolge || o.userData?.parlamaKatmani || !o.geometry?.attributes?.position) return;
    let gorunur = true; for (let p = o.parent; p && p !== kok; p = p.parent) if (!p.visible || p.userData?.sabitGolge) gorunur = false;
    if (!gorunur) return;
    const rel = new THREE.Matrix4().multiplyMatrices(_ters, o.matrixWorld);
    (armaMi(o, kok) ? armaAglari : govdeAglari).push({ m: o, rel });
  });
  const govdeKutu = new THREE.Box3();
  for (const { m, rel } of govdeAglari) {
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    govdeKutu.union(_kutu.copy(m.geometry.boundingBox).applyMatrix4(rel));
  }
  if (govdeKutu.isEmpty()) govdeKutu.set(new THREE.Vector3(-8, -1, -2.5), new THREE.Vector3(8, 2, 2.5));
  const boy = govdeKutu.max.x - govdeKutu.min.x;
  const x1 = govdeKutu.min.x + boy * .35, x2 = govdeKutu.min.x + boy * .66;
  const zOrta = (govdeKutu.min.z + govdeKutu.max.z) / 2;
  const guverte = govdeKutu.max.y;
  let armaUst = guverte;
  for (const { m, rel } of armaAglari) {
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    armaUst = Math.max(armaUst, _kutu.copy(m.geometry.boundingBox).applyMatrix4(rel).max.y);
  }
  const armaBoy = Math.max(1, armaUst - guverte);
  const sinir = direkSinirlari(armaAglari, guverte + armaBoy * .55);
  const bant = x => { let i = 0; while (i < sinir.length && x > sinir[i]) i++; return i; };
  const anahtar = x1.toFixed(2) + ':' + sinir.map(s => s.toFixed(2)).join(',');

  const govdeId = (x, y, z) => (x < x1 ? 0 : x < x2 ? 1 : 2) * 2 + (z < zOrta ? 0 : 1);            // 0..5
  const armaId = (x, y) => 10 + bant(x) * 3 + Math.max(0, Math.min(2, ((y - guverte) / armaBoy * 3) | 0)); // 10+

  // 2) Parçalar: her biri kendi ağırlık merkezinde pivotlu, doğrudan kapta
  const kap = new THREE.Group();
  kok.matrixWorld.decompose(kap.position, kap.quaternion, kap.scale);
  S.add(kap);
  const parcalar = new Map();
  const ekle = (m, rel, s) => {
    let p = parcalar.get(s.id);
    if (!p) { p = { id: s.id, g: new THREE.Group(), top: new THREE.Vector3(), n: 0, kutu: new THREE.Box3(), ag: [] }; parcalar.set(s.id, p); }
    const c = new THREE.Mesh(s.geo, m.material);
    c.castShadow = m.castShadow; c.receiveShadow = m.receiveShadow;
    c.matrixAutoUpdate = false; c.matrix.copy(rel); c.renderOrder = m.renderOrder;
    p.g.add(c); p.top.add(s.top); p.n += s.n; p.kutu.union(s.kutu);
  };
  for (const { m, rel } of govdeAglari) for (const s of bol(m.geometry, rel, govdeId, 'g6' + anahtar)) ekle(m, rel, s);
  for (const { m, rel } of armaAglari) for (const s of bol(m.geometry, rel, armaId, 'a3' + anahtar)) ekle(m, rel, s);

  const merkez = govdeKutu.getCenter(new THREE.Vector3());
  const hiz = Math.max(.6, boy / 16); // gemi boyuna göre (yerel birim)
  const hareket = [];
  const yanS = R() < .5 ? -1 : 1; // 'omurga': direklerin devrildiği taraf
  // 'yan': itiş yönü gemi yerel koordinatında (vurandan uzağa); bilinmiyorsa rastgele borda
  const it = new THREE.Vector3(0, 0, yanS);
  if (itYon && (itYon.x || itYon.z)) { it.set(itYon.x, 0, itYon.z).applyQuaternion(kap.quaternion.clone().invert()); it.y = 0; }
  it.normalize();
  for (const [id, p] of parcalar) {
    const pv = p.n ? p.top.clone().divideScalar(p.n) : p.kutu.getCenter(new THREE.Vector3());
    p.pivot = pv;
    const T = new THREE.Matrix4().makeTranslation(-pv.x, -pv.y, -pv.z);
    p.g.children.forEach(c => c.matrix.premultiply(T));
    p.g.position.copy(pv);
    kap.add(p.g);
    const govde = id < 10;
    const ortaMi = govde && (id >> 1) === 1;
    // Dışarı yön: merkezden parçaya + rastgele sapma (arma parçaları her yöne, gövde yanlara)
    let dx = pv.x - merkez.x, dz = pv.z - merkez.z;
    if (!govde) { const a = R() * 6.283; dx = dx * .35 + Math.cos(a) * boy * .3; dz = dz * .35 + Math.sin(a) * boy * .3; }
    else { dz += (pv.z < zOrta ? -1 : 1) * boy * .12; }
    const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    const yat = govde ? (ortaMi ? 2.2 + R() * 1.6 : 3.4 + R() * 2.2) : 7 + R() * 7;
    const dik = govde ? (ortaMi ? 3 + R() * 2 : 4.5 + R() * 2.5) : 9 + R() * 8 - (id % 3) * 1.2;
    const don = govde ? .7 + R() * .9 : 2.4 + R() * 3.2;
    const eksen = new THREE.Vector3(R() - .5, (R() - .5) * .6, R() - .5).normalize();
    const v = new THREE.Vector3(dx * yat * hiz, dik * hiz, dz * yat * hiz);
    let wh = don * (R() < .5 ? -1 : 1), wSon = 0;
    if (tur === 'omurga') {
      const xb = (id >> 1); // gövde: 0 kıç, 1 orta, 2 baş
      if (govde && !ortaMi) {
        // Uçlar dışa doğru kayar, dış uçları havaya kalkar (V), sonra kırık taraftan batar
        const sx = xb === 0 ? -1 : 1;
        v.set(sx * (1.2 + R() * .8) * hiz, (3.2 + R()) * hiz, (pv.z < zOrta ? -1 : 1) * (.2 + R() * .4) * hiz);
        eksen.set((R() - .5) * .25, 0, sx).normalize(); wh = 1 + R() * .35; wSon = 1.4;
      } else if (govde) {
        v.set((R() - .5) * hiz, (1.5 + R()) * hiz, (pv.z < zOrta ? -1 : 1) * (.6 + R() * .6) * hiz); wh *= .4;
      } else {
        // Direkler kırılan ortaya doğru değil, yanlara devrilir: alçak ve yavaş takla
        const sz = (((id - 10) / 3) | 0) % 2 ? yanS : -yanS; // aynı direğin parçaları aynı yana devrilir
        v.set((pv.x - merkez.x) / boy * 4 * hiz, (2.5 + R() * 3 + (id % 3) * 1.4) * hiz, sz * (4 + R() * 4) * hiz);
        eksen.set(1, (R() - .5) * .3, (R() - .5) * .3).normalize(); wh = -sz * (1.4 + R() * 1.2);
      }
    } else if (tur === 'yan') {
      // Yandan patlama: enkazın çoğu tek yöne savrulur, gemi o yöne yuvarlanır
      const a = (R() - .5) * 1.1, ca = Math.cos(a), sa = Math.sin(a);
      const ix = it.x * ca - it.z * sa, iz = it.x * sa + it.z * ca; // itiş yönü ± sapma
      const ileri = govde ? (2.2 + R() * 2) : (8 + R() * 8);
      v.set((ix * ileri + (pv.x - merkez.x) / boy * 1.5) * hiz, (govde ? 3 + R() * 2.5 : 6 + R() * 7) * hiz, (iz * ileri + (pv.z - merkez.z) / boy * 1.5) * hiz);
      // Parçalar itiş yönüne doğru yuvarlanır (eksen = yukarı × itiş)
      eksen.set(it.z + (R() - .5) * .3, (R() - .5) * .3, -it.x + (R() - .5) * .3).normalize(); wh = govde ? .9 + R() * .6 : 2.5 + R() * 3;
    }
    cb.parcaHazir?.(p.g, pv);
    hareket.push({
      p, govde, wSon,
      v, w: eksen, wh,
      su: govde ? Math.min(pv.y, .3) : .2,          // suya değdiği yükseklik (yerel)
      suda: false, batma: (govde ? .9 : .5) + R() * .5, faz: R() * 6.28,
      sic: govde ? olcek * .9 : olcek * (.45 + R() * .25)
    });
  }
  kok.visible = false;

  const YC = 22 * hiz;            // yerçekimi: ağır, tok düşüş
  const _q = new THREE.Quaternion(), ucNokta = new THREE.Vector3();
  let t = 0, yanmaT = 0;
  return {
    kap,
    bitti: false,
    guncelle(dt) {
      if (this.bitti) return;
      t += dt;
      for (const h of hareket) {
        const g = h.p.g;
        if (!h.suda) {
          h.v.y -= YC * dt;
          g.position.addScaledVector(h.v, dt);
          g.quaternion.premultiply(_q.setFromAxisAngle(h.w, h.wh * dt));
          if (h.wSon) h.wh *= Math.exp(-h.wSon * dt);
          if (h.v.y < 0 && g.position.y <= h.su) {
            h.suda = true; g.position.y = h.su;
            h.v.multiplyScalar(.22); h.v.y = 0; h.wh *= .25;
            g.localToWorld(ucNokta.set(0, 0, 0));
            cb.suyaDustu?.(ucNokta.clone(), h.sic, h.govde);
          }
        } else {
          // Suda: yavaş sürüklenir, sallanır ve batar
          h.v.multiplyScalar(Math.exp(-1.6 * dt));
          g.position.x += h.v.x * dt; g.position.z += h.v.z * dt;
          g.position.y -= h.batma * hiz * dt * (1 + t * .25);
          g.quaternion.premultiply(_q.setFromAxisAngle(h.w, h.wh * dt + Math.sin(t * 2.3 + h.faz) * .004));
        }
      }
      // Yanan gövde parçaları (ilk 3.2 sn, sönerek)
      if (cb.kesikYanar && t < 3.2 && (yanmaT -= dt) <= 0) {
        yanmaT = .08;
        for (const h of hareket) {
          if (!h.govde || R() < .45) continue;
          ucNokta.set((R() - .5) * 1.2, .4 + R() * .6, (R() - .5) * 1.2); h.p.g.localToWorld(ucNokta);
          cb.kesikYanar(ucNokta, 1 - t / 3.2);
        }
      }
      if (t > 5) this.temizle();
    },
    temizle() {
      if (this.bitti) return;
      this.bitti = true;
      S.remove(kap); // alt geometriler önbellekte kalır (aynı gemi tipi tekrar parçalanınca yeniden kullanılır)
    }
  };
}
