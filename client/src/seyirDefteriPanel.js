// Pirates of Goktuga — Seyir Defteri Sekmesi (Gemi Gövdesi Çentik Sayacı, Sıfır Yüklü Başarımlar & Kaptan Günlüğü)
// Kaptan birleşik penceresinin (🧭 Kaptan Ustalığı · ⚡ Yetenek Ağacı · 📖 Seyir Defteri) 3. sekmesini çizer.

import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { DENIZ_ADI } from '../../shared/ticaret.js';
import { rutbeBilgi, rutbeMadalyonSvg } from '../../shared/rutbe.js';
import {
  SEYIR_KATEGORILER,
  SEYIR_BASARIMLARI,
  seyirVarsayilan,
  seyirGemiSicilAl,
  seyirGemiOzetMetni,
  seyirGemiToplamBatirma,
  seyirIlerlemeHaritasi
} from '../../shared/seyirDefteri.js';
import { paraMetinHTML } from './paraIkon.js';

const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
  c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;'
));

const HARITA_ETIKET = {
  ...DENIZ_ADI,
  ruh: 'Ruh Ağacı Koyu'
};

function zamanYazi(ts) {
  if (!ts) return 'Az önce';
  const dk = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (dk < 1) return 'Az önce';
  if (dk < 60) return `${dk} dk önce`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa} sa önce`;
  const d = new Date(ts);
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
}

export function seyirDefteriCiz(kap, {
  profil,
  gemiResimAl = () => '',
  onKaptanGec = null,
  onYetenekGec = null,
  onUnvanSec = null,
  onKapat = null,
  ses = null
} = {}) {
  let altSekme = 'sicil'; // 'sicil' | 'basarim' | 'gunluk'
  let aktifKat = 'tumu';
  let seciliGemiId = profil?.veri?.gemiModeli || 'korvet';

  function render() {
    const v = profil.veri;
    if (!v.seyirDefteri) v.seyirDefteri = seyirVarsayilan();
    const sd = v.seyirDefteri;
    const rtb = rutbeBilgi(v);
    const sayaclar = seyirIlerlemeHaritasi(v);
    const acikSet = new Set(sd.acilanBasarimlar || []);
    const sahipGemiler = Array.isArray(v.sahipGemiler) && v.sahipGemiler.length ? v.sahipGemiler : ['korvet'];
    if (!sahipGemiler.includes(seciliGemiId)) seciliGemiId = v.gemiModeli || sahipGemiler[0];

    const gemiModel = GEMI_MODELLERI.find(m => m.id === seciliGemiId) || GEMI_MODELLERI[0];
    const sicil = seyirGemiSicilAl(sd, gemiModel.id, v);
    const gemiPortre = gemiResimAl(gemiModel.id) || `/kaptan-kart/gemi/${gemiModel.id === 'kalyon' || gemiModel.id === 'korvet' ? gemiModel.id : 'elit'}-temiz.webp`;

    let govdeIcerik = '';

    if (altSekme === 'sicil') {
      const gemiSeciciHtml = sahipGemiler.map(gid => {
        const gm = GEMI_MODELLERI.find(m => m.id === gid);
        if (!gm) return '';
        const gs = seyirGemiSicilAl(sd, gid, v);
        const bat = seyirGemiToplamBatirma(gs);
        const aktifGemiMi = v.gemiModeli === gid;
        return `<button type="button" class="sd-gemi-hap${gid === seciliGemiId ? ' secili' : ''}" data-sd-gemi="${esc(gid)}">
          <b>${esc(gm.ad)}${aktifGemiMi ? ' · ⚓' : ''}</b>
          <small>${sayi(bat)} Batırma · ${sayi((gs.kervanRefakat || 0) + (gs.kervanTamam || 0))} Kervan</small>
        </button>`;
      }).join('');

      govdeIcerik = `
        <div class="sd-vitrin-kart">
          <div class="sd-vitrin-gorsel">
            <img src="${esc(gemiPortre)}" alt="${esc(gemiModel.ad)}" draggable="false">
            ${v.gemiModeli === gemiModel.id ? '<span class="sd-aktif-etiket">DENİZDE AKTİF</span>' : '<span class="sd-aktif-etiket pasif">TERSANEDE</span>'}
          </div>
          <div class="sd-vitrin-sag">
            <div class="sd-vitrin-ust">
              <div>
                <span class="sd-sinif">${esc(gemiModel.sinif || 'Savaş Gemisi')}</span>
                <h3>${esc(gemiModel.ad)} · Gövde Çentik Defteri</h3>
              </div>
              <div class="sd-rutbe-kutu" title="${esc(rtb.aciklama)}">
                <span class="sd-rutbe-ikon">${rutbeMadalyonSvg(rtb.sv)}</span>
                <div>
                  <b>${rtb.romen} · ${esc(rtb.ad)}</b>
                  <small>${sayi(rtb.puan)} Şeref${rtb.sonraki ? ` / ${sayi(rtb.sonraki.minPuan)}` : ' · Zirve'}</small>
                </div>
              </div>
            </div>
            <div class="sd-parsomen-ozet">
              <span>✒️ ${esc(seyirGemiOzetMetni(sicil))}</span>
            </div>
            <div class="sd-gemi-serit">${gemiSeciciHtml}</div>
          </div>
        </div>

        <div class="sd-centik-grid">
          <div class="sd-centik-kutu"><span>⚔ Batırılan NPC</span><b>${sayi(sicil.npcBatirilan)}</b></div>
          <div class="sd-centik-kutu"><span>☠ PvP Zaferi</span><b>${sayi(sicil.pvpBatirilan)}</b></div>
          <div class="sd-centik-kutu"><span>👑 Sancak &amp; Boss</span><b>${sayi(sicil.sancakBatirilan)}</b></div>
          <div class="sd-centik-kutu"><span>🩸 Alınan Öç</span><b>${sayi(sicil.alinanOc)}</b></div>
          <div class="sd-centik-kutu"><span>📦 Teslim Kervan</span><b>${sayi(sicil.kervanTamam)}</b></div>
          <div class="sd-centik-kutu"><span>🛡 Kurtarılan Kervan</span><b>${sayi(sicil.kervanRefakat)}</b></div>
          <div class="sd-centik-kutu"><span>🏰 Savunulan Ada</span><b>${sayi(sicil.adaSavunma)}</b></div>
          <div class="sd-centik-kutu"><span>🔥 En Uzun Seri</span><b>×${sayi(sicil.enUzunSeri)}</b></div>
        </div>`;
    } else if (altSekme === 'basarim') {
      const filtreli = SEYIR_BASARIMLARI.filter(b => aktifKat === 'tumu' || b.kat === aktifKat);
      govdeIcerik = `
        <div class="sd-basarim-ust">
          <div class="sd-kat-serit">
            ${SEYIR_KATEGORILER.map(k => `<button type="button" class="sd-kat-btn${aktifKat === k.id ? ' aktif' : ''}" data-sd-kat="${k.id}">${k.ikon} ${esc(k.ad)}</button>`).join('')}
          </div>
          <div class="sd-unvan-ozet">
            <span>Aktif Unvan:</span>
            <b>${sd.seciliUnvan ? esc(sd.seciliUnvan) : 'Seçilmedi'}</b>
          </div>
        </div>
        <div class="sd-basarim-grid">
          ${filtreli.map(b => {
            const acikMi = acikSet.has(b.id);
            const mevcut = Math.min(b.hedef, sayaclar[b.alan] || 0);
            const yuzde = Math.max(0, Math.min(100, Math.round((mevcut / Math.max(1, b.hedef)) * 100)));
            const unvanSecili = sd.seciliUnvan && sd.seciliUnvan === b.unvan;
            return `<div class="sd-basarim-kart${acikMi ? ' acik' : ''}">
              <div class="sd-bk-ust">
                <b>${acikMi ? '🏆 ' : '🔒 '}${esc(b.ad)}</b>
                <span class="sd-bk-seref">+${sayi(b.seref)} Şeref</span>
              </div>
              <p class="sd-bk-aciklama">${esc(b.aciklama)}</p>
              <div class="sd-bk-bar-sar">
                <div class="sd-bk-bar"><i style="width:${yuzde}%"></i></div>
                <span>${sayi(mevcut)} / ${sayi(b.hedef)}</span>
              </div>
              <div class="sd-bk-alt">
                <div class="sd-bk-odul">
                  ${b.altin > 0 ? paraMetinHTML(b.altin, 'altin', { boyut: 12, isaret: '+' }) : ''}
                  ${b.inci > 0 ? paraMetinHTML(b.inci, 'inci', { boyut: 12, isaret: '+' }) : ''}
                  ${b.unvan ? `<span class="sd-unvan-etiket">«${esc(b.unvan)}»</span>` : ''}
                </div>
                ${acikMi && b.unvan
                  ? `<button type="button" class="sd-unvan-btn${unvanSecili ? ' secili' : ''}" data-sd-unvan="${esc(b.unvan)}">${unvanSecili ? '✓ Kuşanıldı' : 'Unvanı Kuşan'}</button>`
                  : ''}
              </div>
            </div>`;
          }).join('')}
        </div>`;
    } else {
      const gunluk = Array.isArray(sd.gunluk) ? sd.gunluk : [];
      govdeIcerik = gunluk.length
        ? `<div class="sd-gunluk-liste">
            ${gunluk.map(g => `<div class="sd-gunluk-satir">
              <span class="sd-g-ikon">${esc(g.ikon || '⚓')}</span>
              <div class="sd-g-metin">
                <b>${esc(g.metin)}</b>
                <small>${esc(HARITA_ETIKET[g.harita] || 'Açık Deniz')} · ${zamanYazi(g.t)}</small>
              </div>
            </div>`).join('')}
          </div>`
        : `<div class="sd-gunluk-bos">
            <b>Seyir defterinin sayfaları henüz taze mürekkep bekliyor kaptan.</b>
            <span>Denizde kazandığın zaferler, teslim ettiğin ve koruduğun kervanlar, aldığın kan davası öçleri ve açtığın başarımlar tarih damgasıyla buraya işlenir.</span>
          </div>`;
    }

    kap.innerHTML = `<div class="kk-panel kk-panel-genis sd-panel">
      <div class="kk-ust">
        <div class="kk-ust-sol">
          <b>Kaptan</b>
          <div class="kaptan-birlesik-sekmeler" role="tablist" aria-label="Kaptan Sekmeleri">
            <button type="button" class="kbs-btn" data-sd-ust="kaptan" role="tab" aria-selected="false">🧭 Kaptan Ustalığı</button>
            <button type="button" class="kbs-btn" data-sd-ust="yetenek" role="tab" aria-selected="false">⚡ Yetenek Ağacı</button>
            <button type="button" class="kbs-btn aktif" role="tab" aria-selected="true">📖 Seyir Defteri</button>
          </div>
        </div>
        <div class="kk-ust-sag">
          <div class="kk-ust-chip">${rtb.romen} · <b>${esc(rtb.ad)}</b></div>
          <div class="kk-ust-chip">Başarım <b>${acikSet.size} / ${SEYIR_BASARIMLARI.length}</b></div>
          <div class="kk-ust-chip">Şeref <b>+${sayi(sd.toplamSeref || 0)}</b></div>
          ${onKapat ? '<button type="button" class="kk-kapat-btn" data-sd-kapat="1" aria-label="Kapat">✕</button>' : ''}
        </div>
      </div>

      <div class="sd-alt-sekmeler">
        <button type="button" class="fp-tab${altSekme === 'sicil' ? ' aktif' : ''}" data-sd-alt="sicil">⚓ Gemi Sicili &amp; Çentikler</button>
        <button type="button" class="fp-tab${altSekme === 'basarim' ? ' aktif' : ''}" data-sd-alt="basarim">🏆 Başarımlar &amp; Unvanlar (${acikSet.size}/${SEYIR_BASARIMLARI.length})</button>
        <button type="button" class="fp-tab${altSekme === 'gunluk' ? ' aktif' : ''}" data-sd-alt="gunluk">📜 Kaptan Günlüğü</button>
      </div>

      <div class="sd-icerik">${govdeIcerik}</div>
    </div>`;

    kap.querySelector('[data-sd-kapat]')?.addEventListener('click', () => onKapat?.());
    kap.querySelector('[data-sd-ust="kaptan"]')?.addEventListener('click', () => { ses?.esyaSec?.('sec'); onKaptanGec?.(); });
    kap.querySelector('[data-sd-ust="yetenek"]')?.addEventListener('click', () => { ses?.esyaSec?.('sec'); onYetenekGec?.(); });
    kap.querySelectorAll('[data-sd-alt]').forEach(b => {
      b.addEventListener('click', () => {
        altSekme = b.dataset.sdAlt;
        ses?.esyaSec?.('sec');
        render();
      });
    });
    kap.querySelectorAll('[data-sd-gemi]').forEach(b => {
      b.addEventListener('click', () => {
        seciliGemiId = b.dataset.sdGemi;
        ses?.esyaSec?.('sec');
        render();
      });
    });
    kap.querySelectorAll('[data-sd-kat]').forEach(b => {
      b.addEventListener('click', () => {
        aktifKat = b.dataset.sdKat;
        ses?.esyaSec?.('sec');
        render();
      });
    });
    kap.querySelectorAll('[data-sd-unvan]').forEach(b => {
      b.addEventListener('click', () => {
        const u = b.dataset.sdUnvan || '';
        const yeni = sd.seciliUnvan === u ? '' : u;
        onUnvanSec?.(yeni);
        ses?.esyaSec?.('tak');
        render();
      });
    });
  }

  render();
}
