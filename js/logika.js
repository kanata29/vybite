/* =========================================================
   VYBITE - logika.js
   Perhitungan & relasi data (tanpa tampilan):
   1. Ulasan pengguna & balasan merchant   2. Worth It Score & rating
   3. Pencocokan rekomendasi               4. Jarak Haversine & Jam Buka
   5. Membership gating                    6. Relasi Event & Voucher
   7. Generator matriks QR Code            8. Link Rute Google Maps
   ========================================================= */

/* ---------- 1. DATA TEMPAT TERGABUNG (termasuk edit merchant) ---------- */
function semuaTempat() {
  return TEMPAT.map(p => {
    const customProfil = S.merchantProfilCustom[p.id] || {};
    const customMenu = S.merchantMenuCustom[p.id];
    const linkGabung = { ...p.link, ...(customProfil.link || {}) };
    return {
      ...p,
      ...customProfil,
      link: linkGabung,
      fasilitas: Array.isArray(customProfil.fasilitas) ? customProfil.fasilitas : p.fasilitas,
      menu: Array.isArray(customMenu) ? customMenu : p.menu,
      boostAktif: !!(S.merchantBoost && S.merchantBoost[p.id]),
    };
  });
}

function dapatTempat(id) {
  return semuaTempat().find(t => t.id === id);
}

/* ---------- 2. ULASAN PENGGUNA & BALASAN MERCHANT ---------- */
const KUNCI_ULASAN = 'vybite-ulasan';

function ulasanUser(id) {
  return (bacaLokal(KUNCI_ULASAN, {})[id]) || [];
}
function simpanUlasan(id, ulasan) {
  const semua = bacaLokal(KUNCI_ULASAN, {});
  semua[id] = [ulasan, ...(semua[id] || [])];
  tulisLokal(KUNCI_ULASAN, semua);
}
function semuaUlasan(p) {
  return [...ulasanUser(p.id), ...p.ulasan];
}

/* ---------- 3. WORTH IT SCORE, RATING, RATING MENU ---------- */
const BOBOT_AWAL = 10;

function hitungSkor(p) {
  const baru = ulasanUser(p.id), n = baru.length;
  const rata = (dasar, nilaiBaru) => Math.round((dasar * BOBOT_AWAL + nilaiBaru) / (BOBOT_AWAL + n));

  const rating = n ? Math.round(((p.rating * BOBOT_AWAL + baru.reduce((s, u) => s + u.bintang, 0)) / (BOBOT_AWAL + n)) * 10) / 10 : p.rating;
  const worth = rata(p.worth, baru.reduce((s, u) => s + u.bintang * 20, 0));
  const skor = p.skor.map((v, i) => i < 5 ? rata(v, baru.reduce((s, u) => s + (u.aspek ? u.aspek[i] * 20 : v), 0)) : worth);

  const dasar = { 5: 60, 4: 28, 3: 8, 2: 3, 1: 1 }, total = 100 + n, dist = {};
  for (let b = 5; b >= 1; b--) dist[b] = Math.round((dasar[b] + baru.filter(u => u.bintang === b).length) / total * 100);

  return { rating, worth, skor, dist, jumlah: 120 + p.worth + n };
}

function ratingMenu(p, namaMenu) {
  const nilai = [];
  semuaUlasan(p).forEach(u => (u.pesan || []).forEach(x => { if (x.menu === namaMenu) nilai.push(x.bintang); }));
  if (!nilai.length) return null;
  return { rata: Math.round(nilai.reduce((a, b) => a + b, 0) / nilai.length * 10) / 10, n: nilai.length };
}

/* ---------- 4. LOKASI, JARAK HAVERSINE & JAM OPERASIONAL ---------- */
function hitungJarakKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function jarakAngka(p) {
  if (S.geo.status === 'granted' && S.geo.akurat && p.koordinat) {
    return Math.round(hitungJarakKm(S.geo.lat, S.geo.lng, p.koordinat.lat, p.koordinat.lng) * 10) / 10;
  }
  if (p.koordinat && S.geo.lat && S.geo.lng) {
    return Math.round(hitungJarakKm(S.geo.lat, S.geo.lng, p.koordinat.lat, p.koordinat.lng) * 10) / 10;
  }
  return parseFloat(p.jarak) || 1.5;
}

function teksJarak(p) {
  return jarakAngka(p).toFixed(1) + ' km';
}

function apakahBukaSekarang(p) {
  if (p.tutupSementara) return false;
  const jam = String(p.jam || '').toLowerCase();
  if (jam.includes('24 jam')) return true;
  const cocok = jam.match(/(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/);
  if (!cocok) return true;
  const now = new Date();
  const menitKini = now.getHours() * 60 + now.getMinutes();
  const buka = parseInt(cocok[1], 10) * 60 + parseInt(cocok[2], 10);
  let tutup = parseInt(cocok[3], 10) * 60 + parseInt(cocok[4], 10);
  if (tutup <= buka) tutup += 24 * 60;
  const cekKini = menitKini < buka ? menitKini + 24 * 60 : menitKini;
  return cekKini >= buka && cekKini <= tutup;
}

/* ---------- 5. PENCOCOKAN REKOMENDASI (VibeMatch, Terserah & Kontekstual) ---------- */
function cocokkan(k) {
  return semuaTempat().map(p => {
    let skor = 0; const alasan = [];
    if (k.mood && p.mood.includes(k.mood)) { skor += 2; alasan.push('Pas buat mood-mu'); }
    if (k.jenis) {
      if (p.kategori.includes(k.jenis)) { skor += 3; alasan.push('Sesuai jenis yang kamu mau'); } else skor -= 3;
    }
    if (k.rasa && p.rasa.includes(k.rasa)) { skor += 2; alasan.push('Rasanya ' + k.rasa); }
    if (k.asal) {
      if (p.asal.includes(k.asal)) { skor += 2.5; alasan.push('Gaya masakan cocok'); } else skor -= 1;
    }
    if (k.budget && p.harga[0] <= k.budget) { skor += 1.5; alasan.push('Masuk budget'); }
    if (k.dekat && jarakAngka(p) <= 2.5) { skor += 1; alasan.push('Dekat dari lokasimu'); }
    skor += p.rating / 5 + p.worth / 200 + (p.boostAktif ? 0.6 : 0);
    return { p, skor, alasan };
  }).sort((a, b) => b.skor - a.skor).slice(0, 3);
}

function rekomendasiKontekstual(konteks) {
  const { waktu, cuaca, aktivitas } = konteks;
  return semuaTempat().map(p => {
    let skor = p.worth / 25;
    const alasan = [];
    if (waktu === 'pagi' && (p.jenis === 'Cafe' || p.subJenis === 'Coffee Shop')) { skor += 3; alasan.push('Cocok untuk kopi pagi'); }
    if (waktu === 'siang' && p.kategori.includes('berat')) { skor += 3; alasan.push('Pas untuk makan siang kenyang'); }
    if (waktu === 'sore' && (p.jenis === 'Cafe' || p.jenis === 'Dessert')) { skor += 3; alasan.push('Sore santai & ngemil'); }
    if (waktu === 'malam' && p.mood.includes('late')) { skor += 4; alasan.push('Buka sampai malam'); }
    if (cuaca === 'hujan' && (p.mood.includes('comfort') || p.rasa.includes('pedas') || p.fasilitas.includes('AC'))) {
      skor += 3; alasan.push('Hangat & nyaman saat hujan');
    }
    if (cuaca === 'cerah' && (p.fasilitas.includes('Outdoor') || p.fasilitas.includes('Outdoor Taman') || p.jenis === 'Dessert')) {
      skor += 2.5; alasan.push('Segar/outdoor pas cuaca cerah');
    }
    if (aktivitas === 'nugas' && p.mood.includes('study')) { skor += 4; alasan.push('Ada Wi-Fi & colokan buat nugas'); }
    if (aktivitas === 'nongkrong' && p.mood.includes('friends')) { skor += 3.5; alasan.push('Asyik buat rame-rame'); }
    if (aktivitas === 'kencan' && p.mood.includes('date')) { skor += 4; alasan.push('Suasana estetik buat date'); }
    if (aktivitas === 'cepat' && p.mood.includes('quick')) { skor += 4; alasan.push('Penyajian cepat'); }
    if (jarakAngka(p) <= 3) { skor += 1.5; alasan.push('Radius dekat (' + teksJarak(p) + ')'); }
    if (p.boostAktif) { skor += 0.8; }
    return { p, skor, alasan };
  }).sort((a, b) => b.skor - a.skor).slice(0, 4);
}

/* ---------- 6. LINK: RUTE GOOGLE MAPS & SOSMED ---------- */
function urlRute(p) {
  if (p.koordinat && S.geo.status === 'granted' && S.geo.akurat) {
    return `https://www.google.com/maps/dir/?api=1&origin=${S.geo.lat},${S.geo.lng}&destination=${p.koordinat.lat},${p.koordinat.lng}`;
  }
  if (p.link && p.link.gmaps) return p.link.gmaps;
  if (p.koordinat) {
    return `https://www.google.com/maps/dir/?api=1&destination=${p.koordinat.lat},${p.koordinat.lng}`;
  }
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.nama + ' ' + p.alamat);
}

const INFO_LINK = {
  instagram:  ['📸', 'Instagram'],
  tiktok:     ['🎵', 'TikTok'],
  gofood:     ['🟢', 'GoFood'],
  shopeefood: ['🟠', 'ShopeeFood'],
  grabfood:   ['🟩', 'GrabFood'],
  website:    ['🌐', 'Website'],
};

/* ---------- 7. MEMBERSHIP & ACCESS CONTROL ---------- */
const URUTAN_TIER = { basic: 0, standard: 1, premium: 2 };

function tierUser() {
  return (S.membership && S.membership.tier) || 'basic';
}

function punyaAkses(minTier = 'basic') {
  return (URUTAN_TIER[tierUser()] || 0) >= (URUTAN_TIER[minTier] || 0);
}

function maksFavorit() {
  return punyaAkses('standard') ? Infinity : 10;
}

function namaTier(tier) {
  return tier === 'premium' ? 'Premium' : tier === 'standard' ? 'Standard' : 'Basic';
}

/* ---------- 8. RELASI EVENT & VOUCHER ---------- */
function semuaEvent(termasukDraft = false) {
  const dihapus = new Set(S.deletedEventIds || []);
  const mapCustom = new Map((S.customEvents || []).map(e => [e.id, e]));
  const dasar = EVENT_AWAL
    .filter(e => !dihapus.has(e.id))
    .map(e => mapCustom.has(e.id) ? mapCustom.get(e.id) : e);
  const tambahan = (S.customEvents || []).filter(e => !dihapus.has(e.id) && !EVENT_AWAL.some(a => a.id === e.id));
  const gabungan = [...tambahan, ...dasar];
  return termasukDraft ? gabungan : gabungan.filter(e => e.published !== false);
}

function semuaVoucher(termasukDraft = false) {
  const dihapus = new Set(S.deletedVoucherIds || []);
  const mapCustom = new Map((S.customVouchers || []).map(v => [v.id, v]));
  const dasar = VOUCHER_AWAL
    .filter(v => !dihapus.has(v.id))
    .map(v => mapCustom.has(v.id) ? mapCustom.get(v.id) : v);
  const tambahan = (S.customVouchers || []).filter(v => !dihapus.has(v.id) && !VOUCHER_AWAL.some(a => a.id === v.id));
  const gabungan = [...tambahan, ...dasar];
  return termasukDraft ? gabungan : gabungan.filter(v => v.published !== false);
}

function voucherMerchant(merchantId) {
  return semuaVoucher().filter(v => v.merchantId === merchantId);
}

function eventMerchant(merchantId) {
  return semuaEvent().filter(e => e.merchantId === merchantId);
}

function layak(d) {
  if (!d) return false;
  if (d.tierMinimum && !punyaAkses(d.tierMinimum)) return false;
  if (!d.untuk || d.untuk === 'all') {
    if (!d.untukAkun || d.untukAkun === 'all') return true;
    return S.kat === d.untukAkun;
  }
  if (S.kat !== d.untuk) return false;
  return d.untuk === 'mhs' ? S.verif : true;
}

function bisaBeliVoucher(v) {
  if (!punyaAkses(v.tierMinimum || 'basic')) {
    return { ok: false, alasan: `Khusus member ${namaTier(v.tierMinimum)}`, butuhMembership: v.tierMinimum };
  }
  if (v.untukAkun && v.untukAkun !== 'all' && S.kat !== v.untukAkun) {
    return { ok: false, alasan: `Khusus akun ${NAMA_AKUN[v.untukAkun] || v.untukAkun}` };
  }
  if ((v.kuota - v.terjual) <= 0) {
    return { ok: false, alasan: 'Kuota voucher habis' };
  }
  return { ok: true };
}

/* ---------- 9. QR CODE GENERATOR DETERMINISTIK (SVG MURNI) ---------- */
function buatQrSvg(kode, ukuran = 180) {
  const n = 21;
  let hash = 2166136261;
  for (let i = 0; i < kode.length; i++) {
    hash ^= kode.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const kotak = [];
  const adalahFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let isi = false;
      if (adalahFinder(r, c)) {
        const lr = r >= n - 7 ? r - (n - 7) : r;
        const lc = c >= n - 7 ? c - (n - 7) : c;
        isi = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else if (r === 7 || c === 7) {
        isi = false;
      } else {
        const seed = (hash ^ (r * 73856093) ^ (c * 19349663) ^ ((r + c) * 83492791)) >>> 0;
        isi = (seed % 11) < 5;
      }
      if (isi) kotak.push(`<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#1b1915"/>`);
    }
  }
  return `<svg viewBox="0 0 ${n + 4} ${n + 4}" width="${ukuran}" height="${ukuran}" style="background:#fff;border-radius:14px;border:1px solid rgba(0,0,0,.08)" aria-label="QR Code ${kode}">${kotak.join('')}</svg>`;
}
