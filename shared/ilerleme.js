// Pirates of Goktuga — Harita Açma Kuralı (Tek Kaynak)
// Oyun ortadaki Santorini'de başlar. Görevleri biten her harita, bir komşu harita açma hakkı verir; hangisi açılacağını oyuncu seçer.
// Menü ve sistemlerde seviye kilidi yoktur; Elit Yelkenler elit gemi sahipliğine bağlıdır (elitGemiyeSahipMi, ekipman.js).

import { haritaBul } from './haritalar.js';
import { HARITA_DUZENI, haritaKomsulari } from './haritaDuzeni.js';

export const BASLANGIC_HARITASI = 'map3';
// Ruh Ağacı Koyu şimdilik oyundan kapalı tutulur (ileride tek anahtarla geri açılır; top gereksinimleri korunur)
export const RUH_ACIK = false;
const DUZEN = HARITA_DUZENI.flat();
// Kuzey'in son görevi (Buz Tacı) yalnız gece 00:00 olayında yapılır: hak ilk 3 görevle gelir
const HAK_GOREV_SAYISI = { map2: 3 };

// Haritanın hakkı için bitmesi gereken görev sayısı
export const hakGorevSayisi = (haritaId, gorevler) => HAK_GOREV_SAYISI[haritaId] || (gorevler || []).length;
export function haritaBittiMi(haritaId, gorevler) {
  const n = hakGorevSayisi(haritaId, gorevler);
  return n > 0 && gorevler.slice(0, n).every(g => g.alindi);
}

// Kayıt: acik = açılmış haritalar, kullanilan = { hakkı veren harita: açtığı harita }
export const haritaAcilisVarsayilan = () => ({ acik: [BASLANGIC_HARITASI], kullanilan: {} });
export function haritaAcilisTemizle(ham) {
  const v = haritaAcilisVarsayilan();
  if (Array.isArray(ham?.acik)) v.acik = [...new Set([BASLANGIC_HARITASI, ...ham.acik.filter(id => DUZEN.includes(id))])];
  for (const [kaynak, hedef] of Object.entries(ham?.kullanilan || {})) {
    if (DUZEN.includes(kaynak) && v.acik.includes(hedef)) v.kullanilan[kaynak] = hedef;
  }
  return v;
}

// Santorini'den hedefe giden kareler (hedef dahil): eski kayıtta girilmiş harita, yolu kapalı kalmasın diye yoluyla açılır
export function haritaYolu(hedefId) {
  const kuyruk = [[BASLANGIC_HARITASI]], gorulen = new Set([BASLANGIC_HARITASI]);
  while (kuyruk.length) {
    const yol = kuyruk.shift(), son = yol[yol.length - 1];
    if (son === hedefId) return yol;
    for (const { id } of haritaKomsulari(son)) if (!gorulen.has(id)) { gorulen.add(id); kuyruk.push([...yol, id]); }
  }
  return [];
}

// Kullanılmamış haklar: [{ kaynak, hedefler }]. Komşularının hepsi açıksa hak yanmaz, açık haritalardan birinin kapalı komşusunda kullanılır.
export function haritaHaklari(acilis, gorevlerAl) {
  const kapali = id => haritaKomsulari(id).map(k => k.id).filter(k => !acilis.acik.includes(k));
  const haklar = [];
  for (const kaynak of acilis.acik) {
    if (acilis.kullanilan[kaynak] || !haritaBittiMi(kaynak, gorevlerAl(kaynak))) continue;
    const komsu = kapali(kaynak), hedefler = komsu.length ? komsu : [...new Set(acilis.acik.flatMap(kapali))];
    if (hedefler.length) haklar.push({ kaynak, hedefler });
  }
  return haklar;
}

// Hakkı harcayıp haritayı açar; önce hedefin kendi komşusunun hakkı kullanılır. Hak yoksa null.
export function haritaHakkiKullan(acilis, haklar, hedefId) {
  const uygun = haklar.filter(h => h.hedefler.includes(hedefId));
  const hak = uygun.find(h => haritaKomsulari(h.kaynak).some(k => k.id === hedefId)) || uygun[0];
  if (!hak) return null;
  return { acik: [...acilis.acik, hedefId], kullanilan: { ...acilis.kullanilan, [hak.kaynak]: hedefId } };
}

// Ruh Ağacı Koyu düzenin dışındadır; RUH_ACIK = true olduğunda herkese açıktır.
export function haritaGirisKontrol(hedefId, { acilis = haritaAcilisVarsayilan(), haklar = [], zorlaAcik = false } = {}) {
  if (hedefId === 'ruh' && !RUH_ACIK) {
    return { acik: false, acilabilir: false, kisa: 'Kapalı', sebep: 'Ruh Ağacı Koyu şimdilik kapalı.' };
  }
  if (zorlaAcik || !DUZEN.includes(hedefId) || acilis.acik.includes(hedefId)) return { acik: true, acilabilir: false, sebep: '', kisa: 'Açık Deniz' };
  const ad = haritaBul(hedefId).ad;
  if (haklar.some(h => h.hedefler.includes(hedefId))) {
    return { acik: false, acilabilir: true, sebep: `${ad} henüz kapalı. Harita açma hakkın var: [M] haritasından açabilirsin.`, kisa: 'Açılabilir' };
  }
  const komsu = haritaKomsulari(hedefId).map(k => k.id).filter(id => acilis.acik.includes(id) && !acilis.kullanilan[id]);
  return {
    acik: false, acilabilir: false, kisa: 'Kapalı',
    sebep: komsu.length
      ? `${ad} kapalı. ${komsu.map(id => haritaBul(id).ad).join(' ya da ')} görevlerini bitir, bir komşu harita açma hakkı kazan.`
      : `${ad} kapalı. Önce bu haritanın bir komşusunu açmalısın.`
  };
}
