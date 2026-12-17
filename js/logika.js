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
  const dihapus = new Set(S.deletedPlaceIds || []);
  const gabunganDasar = [...(S.customPlaces || []), ...TEMPAT.filter(t => !(S.customPlaces || []).some(c => c.id === t.id))]
    .filter(t => !dihapus.has(t.id));
  return gabunganDasar.map(p => {
    const customProfil = S.merchantProfilCustom[p.id] || {};
    const customMenu = S.merchantMenuCustom[p.id];
    const linkGabung = { ...(p.link || {}), ...(customProfil.link || {}) };
    return {
      ...p,
      ...customProfil,
      link: linkGabung,
      fasilitas: Array.isArray(customProfil.fasilitas) ? customProfil.fasilitas : (p.fasilitas || []),
      menu: Array.isArray(customMenu) ? customMenu : (p.menu || []),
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
  const hidden = new Set((S.moderatedReviews && S.moderatedReviews[p.id]) || []);
  return [...ulasanUser(p.id), ...(p.ulasan || [])].filter((_, idx) => !hidden.has(idx));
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

function analisisProfilSeleraUser() {
  const ulasanMap = bacaLokal(KUNCI_ULASAN, {});
  const skorRasa = {};
  const skorJenis = {};
  const skorMood = {};
  const skorArea = {};
  const disukaiIds = new Set();
  const dihindariIds = new Set();
  const hargaSampel = [];

  const tambahSkor = (obj, key, val) => {
    if (!key) return;
    obj[key] = (obj[key] || 0) + val;
  };

  let jumlahRating = 0;
  Object.keys(ulasanMap || {}).forEach(tempatId => {
    const p = dapatTempat(tempatId);
    const list = ulasanMap[tempatId] || [];
    list.forEach(u => {
      jumlahRating++;
      if (!p) return;
      const b = Number(u.bintang || 4);
      const bobot = b >= 4 ? (b - 2.5) * 1.4 : (b <= 2 ? -2 : 0.4);
      if (b >= 4) disukaiIds.add(p.id);
      if (b <= 2) dihindariIds.add(p.id);
      (p.rasa || []).forEach(r => tambahSkor(skorRasa, r, bobot));
      (p.mood || []).forEach(m => tambahSkor(skorMood, m, bobot * 0.8));
      tambahSkor(skorJenis, p.jenis, bobot * 1.3);
      if (p.area) tambahSkor(skorArea, p.area, bobot * 0.9);
      if (Array.isArray(p.harga)) hargaSampel.push((p.harga[0] + p.harga[1]) / 2);
    });
  });

  const vouchers = S.myVouchers || [];
  let jumlahVoucher = vouchers.length;
  vouchers.forEach(ov => {
    const p = dapatTempat(ov.merchantId);
    const bobot = ov.status === 'used' ? 2.4 : 1.7;
    if (ov.hargaBayar != null && ov.hargaBayar > 0) hargaSampel.push(ov.hargaBayar);
    if (!p) return;
    disukaiIds.add(p.id);
    (p.rasa || []).forEach(r => tambahSkor(skorRasa, r, bobot));
    (p.mood || []).forEach(m => tambahSkor(skorMood, m, bobot * 0.7));
    tambahSkor(skorJenis, p.jenis, bobot * 1.2);
    if (p.area) tambahSkor(skorArea, p.area, bobot * 0.8);
  });

  const savedIds = [...(S.saved || [])];
  savedIds.forEach(id => {
    const p = dapatTempat(id);
    if (!p) return;
    disukaiIds.add(p.id);
    (p.rasa || []).forEach(r => tambahSkor(skorRasa, r, 1.3));
    (p.mood || []).forEach(m => tambahSkor(skorMood, m, 1.0));
    tambahSkor(skorJenis, p.jenis, 1.4);
    if (p.area) tambahSkor(skorArea, p.area, 0.9);
    if (Array.isArray(p.harga)) hargaSampel.push(p.harga[0]);
  });

  (S.bucketList || []).forEach(b => {
    const p = dapatTempat(b.tempatId);
    if (!p) return;
    (p.rasa || []).forEach(r => tambahSkor(skorRasa, r, b.dikunjungi ? 1.5 : 1.0));
    tambahSkor(skorJenis, p.jenis, 1.1);
    if (p.area) tambahSkor(skorArea, p.area, 0.7);
  });

  (S.riwayatCari || []).forEach(q => {
    const qt = String(q || '').toLowerCase();
    if (!qt) return;
    if (qt.includes('kopi') || qt.includes('cafe')) tambahSkor(skorRasa, 'kopi', 1.0);
    if (qt.includes('pedas') || qt.includes('sambal')) tambahSkor(skorRasa, 'pedas', 1.0);
    if (qt.includes('manis') || qt.includes('gelato') || qt.includes('dessert')) tambahSkor(skorRasa, 'manis', 1.0);
    if (qt.includes('24 jam') || qt.includes('nugas')) tambahSkor(skorMood, 'study', 1.2);
  });

  // Penyesuaian dari kategori akun pengguna
  if (S.kat === 'plj' || S.kat === 'mhs') {
    tambahSkor(skorMood, 'budget', 1.0);
    tambahSkor(skorMood, 'study', 0.8);
  } else if (S.kat === 'pkj') {
    tambahSkor(skorMood, 'quick', 0.7);
    tambahSkor(skorMood, 'comfort', 0.7);
  }

  const urutKunci = obj => Object.entries(obj).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const topRasa = urutKunci(skorRasa).slice(0, 3);
  const topJenis = urutKunci(skorJenis).slice(0, 2);
  const topMood = urutKunci(skorMood).slice(0, 3);
  const topArea = urutKunci(skorArea).slice(0, 2);
  const avgHarga = hargaSampel.length ? Math.round(hargaSampel.reduce((a, b) => a + b, 0) / hargaSampel.length / 1000) * 1000 : 35000;
  const estimasiBudget = avgHarga <= 25000 ? 25000 : avgHarga <= 50000 ? 50000 : 100000;

  const labelRasaMap = {
    gurih: 'Gurih', asin: 'Asin', pedas: 'Pedas', manis: 'Manis',
    kopi: 'Kopi', segar: 'Segar', creamy: 'Creamy',
  };
  const labelPersona = topRasa.length
    ? `Pecinta ${topRasa.slice(0, 2).map(r => labelRasaMap[r] || r).join(' & ')}${topJenis[0] ? ' · Favorit ' + topJenis[0] : ''}`
    : 'Penjelajah Kuliner Semarang';

  const totalSinyal = jumlahRating + jumlahVoucher + savedIds.length + (S.bucketList || []).length;
  const ringkasan = totalSinyal > 0
    ? `Berdasarkan ${jumlahRating} rating, ${jumlahVoucher} histori voucher, & ${savedIds.length} tempat favoritmu: kamu cenderung suka cita rasa ${(topRasa.map(r => labelRasaMap[r] || r).join(', ')) || 'beragam'} dengan kisaran budget ±${Rp(avgHarga)}.`
    : 'Beri rating, klaim voucher, atau simpan tempat favorit agar Vybite makin akurat mempelajari selera pribadimu.';

  return {
    labelPersona,
    ringkasan,
    topRasa,
    topJenis,
    topMood,
    topArea,
    avgHarga,
    estimasiBudget,
    disukaiIds,
    dihindariIds,
    skorRasa,
    skorJenis,
    skorMood,
    skorArea,
    sumberHistori: {
      rating: jumlahRating,
      voucher: jumlahVoucher,
      saved: savedIds.length,
      bucket: (S.bucketList || []).length,
      cari: (S.riwayatCari || []).length,
    },
  };
}

function simpanKonteksPintar() {
  tulisLokal('vybite-konteks', S.konteks);
}

function terapkanPresetKonteks(presetId) {
  const preset = (typeof PRESET_KONTEKS !== 'undefined' ? PRESET_KONTEKS : []).find(x => x.id === presetId);
  if (!preset) return;
  S.konteks = { ...S.konteks, ...preset.nilai };
  simpanKonteksPintar();
  R();
}

function rekomendasiKontekstual(konteks = S.konteks) {
  const k = {
    waktu: 'sore',
    cuaca: 'sejuk',
    aktivitas: 'nongkrong',
    lapar: 'ringan',
    rasa: 'apa_aja',
    budget: 50000,
    fasilitas: 'bebas',
    pakaiHistori: true,
    ...(konteks || {}),
  };
  const profil = k.pakaiHistori !== false ? analisisProfilSeleraUser() : null;
  const voucherAktifSemua = semuaVoucher();

  const hasil = semuaTempat().map(p => {
    const sk = hitungSkor(p);
    let skor = (sk.rating || 4.3) * 1.4 + (sk.worth || 80) / 35;
    const alasanHistori = [];
    const alasanKonteks = [];

    // 1. Waktu
    if (k.waktu === 'pagi' && (p.jenis === 'Coffee Shop' || p.jenis === 'Cafe' || /0[678]\./.test(p.jam || ''))) {
      skor += 3.2; alasanKonteks.push('Buka sejak pagi');
    } else if (k.waktu === 'siang' && (p.kategori || []).includes('berat')) {
      skor += 3.0; alasanKonteks.push('Mantap buat makan siang');
    } else if (k.waktu === 'sore' && (['Cafe', 'Coffee Shop', 'Dessert'].includes(p.jenis) || (p.kategori || []).includes('ringan'))) {
      skor += 3.0; alasanKonteks.push('Pas buat ngopi / ngemil sore');
    } else if (k.waktu === 'malam' && ((p.mood || []).includes('late') || /2[23]\./.test(p.jam || ''))) {
      skor += 3.2; alasanKonteks.push('Asyik buat dinner malam');
    } else if (k.waktu === 'tengah_malam' && ((p.jam || '').toLowerCase().includes('24 jam') || (p.mood || []).includes('late'))) {
      skor += 4.2; alasanKonteks.push('Buka larut / 24 jam');
    }

    // 2. Cuaca & Suasana
    if (k.cuaca === 'hujan' && ((p.mood || []).includes('comfort') || (p.rasa || []).includes('pedas') || /soto|bakmi|steak|ramen|nasi/i.test(p.nama + ' ' + p.deskripsi))) {
      skor += 3.2; alasanKonteks.push('Hangat & comfort saat hujan');
    } else if (k.cuaca === 'cerah' && ((p.fasilitas || []).includes('AC') || p.jenis === 'Dessert' || (p.rasa || []).includes('segar'))) {
      skor += 2.8; alasanKonteks.push('Adem / segar pas terik');
    } else if (k.cuaca === 'sejuk' && ((p.fasilitas || []).includes('Outdoor') || (p.fasilitas || []).includes('Outdoor Taman') || p.jenis === 'Cafe')) {
      skor += 2.8; alasanKonteks.push('Spot santai / outdoor nyaman');
    } else if (k.cuaca === 'ac' && (p.fasilitas || []).includes('AC')) {
      skor += 3.0; alasanKonteks.push('Indoor ber-AC nyaman');
    }

    // 3. Aktivitas & Partner
    if (k.aktivitas === 'nugas' && ((p.mood || []).includes('study') || (p.fasilitas || []).includes('Wi-Fi'))) {
      skor += 4.0; alasanKonteks.push('Wi-Fi & colokan buat WFC/nugas');
    } else if (k.aktivitas === 'nongkrong' && ((p.mood || []).includes('friends') || (p.fasilitas || []).includes('Meja Grup'))) {
      skor += 3.5; alasanKonteks.push('Seru buat ramean');
    } else if (k.aktivitas === 'kencan' && (p.mood || []).includes('date')) {
      skor += 4.0; alasanKonteks.push('Suasana romantis / estetik');
    } else if (k.aktivitas === 'solo' && ((p.mood || []).includes('comfort') || (p.mood || []).includes('study') || p.jenis === 'Coffee Shop')) {
      skor += 3.0; alasanKonteks.push('Nyaman buat me-time');
    } else if (k.aktivitas === 'keluarga' && ((p.fasilitas || []).includes('Meja Grup') || p.jenis === 'Restoran' || p.jenis === 'Dessert')) {
      skor += 3.6; alasanKonteks.push('Ramah makan keluarga');
    } else if (k.aktivitas === 'cepat' && ((p.mood || []).includes('quick') || p.jenis === 'Street Food')) {
      skor += 3.8; alasanKonteks.push('Penyajian cepat & praktis');
    }

    // 4. Tingkat Lapar / Craving
    if (k.lapar === 'kenyang' && (p.kategori || []).includes('berat')) {
      skor += 3.2; alasanKonteks.push('Porsi mengenyangkan');
    } else if (k.lapar === 'ringan' && ((p.kategori || []).includes('ringan') || p.jenis === 'Cafe' || p.jenis === 'Dessert')) {
      skor += 2.8; alasanKonteks.push('Pas buat ngemil santai');
    } else if (k.lapar === 'ngopi' && (p.jenis === 'Coffee Shop' || p.jenis === 'Cafe' || (p.rasa || []).includes('kopi'))) {
      skor += 3.8; alasanKonteks.push('Pilihan kopi mantap');
    } else if (k.lapar === 'manis' && (p.jenis === 'Dessert' || (p.kategori || []).includes('dessert') || (p.rasa || []).includes('manis'))) {
      skor += 3.8; alasanKonteks.push('Banyak menu dessert manis');
    } else if (k.lapar === 'berkuah' && ((p.mood || []).includes('comfort') || /soto|bakmi|mie|kuah/i.test(p.nama + ' ' + p.deskripsi))) {
      skor += 3.8; alasanKonteks.push('Comfort food hangat');
    }

    // 5. Arah Rasa
    if (k.rasa && k.rasa !== 'apa_aja') {
      if ((p.rasa || []).includes(k.rasa)) {
        skor += 3.5;
        alasanKonteks.push('Cocok selera ' + k.rasa);
      } else {
        skor -= 1.2;
      }
    }

    // 6. Budget
    const budgetNum = Number(k.budget) || 0;
    if (budgetNum > 0) {
      if (p.harga && p.harga[0] <= budgetNum) {
        skor += 2.6;
        alasanKonteks.push(`Masuk budget ≤ ${Rp(budgetNum)}`);
      } else {
        skor -= 2.5;
      }
    }

    // 7. Prioritas Spesial + Voucher match
    const voucherPromo = voucherAktifSemua.find(v => v.merchantId === p.id);
    if (k.fasilitas === 'voucher' && voucherPromo) {
      skor += 4.2; alasanKonteks.push('Punya voucher promo aktif');
    } else if (k.fasilitas === 'dekat' && jarakAngka(p) <= 3) {
      skor += 3.8; alasanKonteks.push('Dekat lokasimu (' + teksJarak(p) + ')');
    } else if (k.fasilitas === 'wifi' && (p.fasilitas || []).includes('Wi-Fi')) {
      skor += 3.6; alasanKonteks.push('Ada Wi-Fi');
    } else if (k.fasilitas === 'reservasi' && p.reservasiTersedia) {
      skor += 3.8; alasanKonteks.push('Bisa reservasi / kejutan');
    }

    // 8. Pembelajaran Profil & Histori Vybite User
    if (profil) {
      if (profil.disukaiIds.has(p.id)) {
        skor += 2.6;
        alasanHistori.push('Sesuai histori favorit/voucher-mu');
      }
      if (profil.dihindariIds.has(p.id)) {
        skor -= 4.5;
      }
      const cocokRasaHistori = (p.rasa || []).filter(r => profil.topRasa.includes(r));
      if (cocokRasaHistori.length) {
        skor += cocokRasaHistori.length * 1.4;
        alasanHistori.push(`Seleramu: ${cocokRasaHistori[0]}`);
      }
      if (profil.topJenis.includes(p.jenis)) {
        skor += 1.6;
        if (!alasanHistori.length) alasanHistori.push(`Sering pilih ${p.jenis}`);
      }
      if (p.area && profil.topArea.includes(p.area)) {
        skor += 1.2;
      }
    }

    if (jarakAngka(p) <= 3 && !alasanKonteks.some(a => a.includes('Dekat'))) {
      skor += 0.9;
    }
    if (p.boostAktif) skor += 0.7;

    // Pilih menu spesifik terbaik dari tempat ini sesuai konteks & histori
    const menuValid = (p.menu || []).filter(m => m && m.nama);
    const skorMenu = m => {
      let sm = 0;
      if (!budgetNum || (m.harga != null && m.harga <= budgetNum)) sm += 3;
      if (k.lapar === 'ngopi' && m.tipe === 'minuman') sm += 4;
      if (k.lapar === 'manis' && m.tipe === 'dessert') sm += 4;
      if ((k.lapar === 'kenyang' || k.lapar === 'berkuah') && m.tipe === 'makanan') sm += 3.5;
      if (k.rasa === 'kopi' && m.tipe === 'minuman') sm += 3;
      if (m.foto) sm += 0.8;
      return sm;
    };
    const menuTerpilih = [...menuValid].sort((a, b) => skorMenu(b) - skorMenu(a))[0] || {
      nama: p.jenis, harga: p.harga ? p.harga[0] : 25000, tipe: 'makanan', emoji: p.emoji,
    };

    const alasan = [...alasanHistori.slice(0, 2), ...alasanKonteks.slice(0, 3)];
    return {
      p,
      skor,
      menuTerpilih,
      voucherPromo,
      alasanHistori: alasanHistori.slice(0, 2),
      alasanKonteks: alasanKonteks.slice(0, 3),
      alasan,
    };
  }).sort((a, b) => b.skor - a.skor);

  const topSkor = Math.max(hasil[0] ? hasil[0].skor : 1, 1);
  return hasil.slice(0, 6).map((item, idx) => ({
    ...item,
    kecocokan: Math.max(76, Math.min(99, Math.round(97 - idx * 3 - Math.max(0, (topSkor - item.skor) * 1.1)))),
  }));
}

function rekomendasiMenuPintar(opsi = {}) {
  const budget = Number(opsi.budget) || 0;
  const mood = opsi.mood || 'semua';
  const area = opsi.area || 'Semua';

  const kandidat = semuaTempat().filter(p => {
    if (area !== 'Semua') {
      const areaTeks = (p.area || p.alamat || '').toLowerCase();
      if (!areaTeks.includes(area.toLowerCase())) return false;
    }
    return true;
  });

  return kandidat.map(p => {
    const menuValid = (p.menu || []).filter(m => m && m.nama);
    let menuCocok = menuValid.filter(m => !budget || m.harga == null || m.harga <= budget);
    if (!menuCocok.length) menuCocok = menuValid;

    // Pilih item menu paling sesuai selera/mood
    const skorMenu = m => {
      let s = m.harga != null && budget && m.harga <= budget ? 3 : 0;
      if (mood === 'ngopi' && m.tipe === 'minuman') s += 4;
      if (mood === 'manis' && (m.tipe === 'dessert' || m.tipe === 'minuman')) s += 4;
      if ((mood === 'gurih' || mood === 'pedas') && m.tipe === 'makanan') s += 3;
      if (m.foto) s += 1;
      return s;
    };
    const menuTerpilih = [...menuCocok].sort((a, b) => skorMenu(b) - skorMenu(a))[0] || {
      nama: p.jenis, harga: p.harga ? p.harga[0] : 20000, tipe: 'makanan', emoji: p.emoji,
    };

    const hargaMenu = menuTerpilih.harga != null ? menuTerpilih.harga : (p.harga ? p.harga[0] : 20000);
    let skor = (p.rating || 4.3) + (p.worth || 80) / 100 + (p.boostAktif ? 0.5 : 0);
    const alasan = [];

    if (!budget || hargaMenu <= budget) {
      skor += 3;
      alasan.push(budget ? `Masuk budget ≤ ${Rp(budget)}` : 'Harga bersahabat');
    } else {
      skor -= 1.5;
    }

    if (mood === 'gurih' && ((p.rasa || []).some(r => ['gurih', 'umami', 'smoky'].includes(r)) || (p.kategori || []).includes('berat'))) {
      skor += 3; alasan.push('Cita rasa gurih/mengenyangkan');
    } else if (mood === 'pedas' && (p.rasa || []).includes('pedas')) {
      skor += 3.5; alasan.push('Ada pilihan menu pedas');
    } else if (mood === 'ngopi' && (p.jenis === 'Cafe' || p.subJenis === 'Coffee Shop')) {
      skor += 3.5; alasan.push('Spot ngopi favorit');
    } else if (mood === 'manis' && (p.jenis === 'Dessert' || (p.rasa || []).includes('manis'))) {
      skor += 3.5; alasan.push('Cocok untuk pencuci mulut');
    } else if (mood === 'nugas' && ((p.mood || []).includes('study') || (p.fasilitas || []).includes('Wi-Fi'))) {
      skor += 3.5; alasan.push('Nyaman & ada Wi-Fi buat nugas');
    }

    if (jarakAngka(p) <= 3.5) {
      skor += 1;
      alasan.push(`Dekat (${teksJarak(p)})`);
    }

    return { p, menuTerpilih, hargaMenu, skor, alasan };
  }).sort((a, b) => b.skor - a.skor).slice(0, 3);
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

function ujiCobaPaketDemo(tier = 'premium') {
  const validTier = ['basic', 'standard', 'premium'].includes(tier) ? tier : 'premium';
  const tglKini = tanggalIdSekarang();
  const tglAkhir = validTier === 'basic' ? 'Selamanya' : tanggalIdSekarang(1);
  S.membership.tier = validTier;
  S.membership.aktifSampai = tglAkhir;
  if (!Array.isArray(S.membership.riwayat)) S.membership.riwayat = [];
  S.membership.riwayat.unshift({
    id: 'DEMO-' + Math.floor(100 + Math.random() * 899),
    paket: namaTier(validTier) + ' (Uji Coba Demo)',
    harga: 0,
    tanggal: tglKini,
    periode: validTier === 'basic' ? 'Selamanya' : `1 Bulan Demo (s.d. ${tglAkhir})`,
    metode: 'Gratis Uji Coba Demo',
    status: 'Aktif',
  });
  tulisLokal('vybite-membership', S.membership);
  toast(`Mode Uji Coba ${namaTier(validTier)} aktif gratis! Semua fitur paket terbuka 🎉`);
  R();
}

function ujiCobaMerchantProDemo(tier = 'pro') {
  const valid = tier === 'pro' ? 'pro' : 'basic';
  S.merchantSub.tier = valid;
  S.merchantSub.aktifSampai = valid === 'pro' ? tanggalIdSekarang(1) : 'Selamanya';
  tulisLokal('vybite-m-sub', S.merchantSub);
  toast(valid === 'pro' ? 'Merchant Pro (Uji Coba Demo) aktif gratis! 🚀' : 'Merchant diubah ke Basic');
  R();
}

/* ---------- 8. RELASI EVENT & VOUCHER ---------- */
function semuaEvent(termasukDraft = false) {
  const dihapus = new Set(S.deletedEventIds || []);
  const mapCustom = new Map((S.customEvents || []).map(e => [e.id, e]));
  const statMap = S.eventStats || {};
  const gabungStat = e => statMap[e.id] ? { ...e, ...statMap[e.id] } : e;
  const dasar = EVENT_AWAL
    .filter(e => !dihapus.has(e.id))
    .map(e => gabungStat(mapCustom.has(e.id) ? mapCustom.get(e.id) : e));
  const tambahan = (S.customEvents || []).filter(e => !dihapus.has(e.id) && !EVENT_AWAL.some(a => a.id === e.id)).map(gabungStat);
  const gabungan = [...tambahan, ...dasar];
  return termasukDraft ? gabungan : gabungan.filter(e => e.published !== false);
}

function semuaVoucher(termasukDraft = false) {
  const dihapus = new Set(S.deletedVoucherIds || []);
  const mapCustom = new Map((S.customVouchers || []).map(v => [v.id, v]));
  const statMap = S.voucherStats || {};
  const gabungStat = v => statMap[v.id] ? { ...v, ...statMap[v.id] } : v;
  const dasar = VOUCHER_AWAL
    .filter(v => !dihapus.has(v.id))
    .map(v => gabungStat(mapCustom.has(v.id) ? mapCustom.get(v.id) : v));
  const tambahan = (S.customVouchers || []).filter(v => !dihapus.has(v.id) && !VOUCHER_AWAL.some(a => a.id === v.id)).map(gabungStat);
  const gabungan = [...tambahan, ...dasar];
  return termasukDraft ? gabungan : gabungan.filter(v => v.published !== false);
}

function catatStatVoucher(id, perubahan = {}) {
  const cur = semuaVoucher(true).find(v => v.id === id);
  if (!cur) return;
  if (!S.voucherStats) S.voucherStats = {};
  const base = S.voucherStats[id] || {};
  S.voucherStats[id] = {
    terjual: (base.terjual != null ? base.terjual : (cur.terjual || 0)) + (perubahan.terjual || 0),
    diredeem: (base.diredeem != null ? base.diredeem : (cur.diredeem || 0)) + (perubahan.diredeem || 0),
    dilihat: (base.dilihat != null ? base.dilihat : (cur.dilihat || 0)) + (perubahan.dilihat || 0),
  };
  tulisLokal('vybite-vc-stats', S.voucherStats);
}

function catatDaftarEvent(id) {
  const cur = semuaEvent(true).find(e => e.id === id);
  if (!cur) return;
  if (!S.eventStats) S.eventStats = {};
  const base = S.eventStats[id] || {};
  S.eventStats[id] = {
    terdaftar: (base.terdaftar != null ? base.terdaftar : (cur.terdaftar || 0)) + 1,
  };
  tulisLokal('vybite-ev-stats', S.eventStats);
}

function voucherMerchant(merchantId) {
  return semuaVoucher().filter(v => v.merchantId === merchantId);
}

function eventMerchant(merchantId) {
  return semuaEvent().filter(e => e.merchantId === merchantId);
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

/* ---------- 9. QR CODE GENERATOR STANDAR ISO (SVG MURNI) ---------- */
function buatQrSvg(kode, ukuran = 180) {
  const teks = String(kode || 'VYBITE');
  if (typeof qrcode === 'function') {
    try {
      const qr = qrcode(0, 'M');
      qr.addData(teks);
      qr.make();
      const count = qr.getModuleCount();
      const margin = 2;
      const total = count + margin * 2;
      const rects = [];
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            rects.push(`<rect x="${c + margin}" y="${r + margin}" width="1" height="1" fill="#1F1D18"/>`);
          }
        }
      }
      return `<svg viewBox="0 0 ${total} ${total}" width="${ukuran}" height="${ukuran}" shape-rendering="crispEdges" style="background:#fff;border-radius:14px;border:1px solid rgba(0,0,0,.08);display:block;margin:0 auto" role="img" aria-label="QR Code ${teks}"><rect width="${total}" height="${total}" fill="#fff"/>${rects.join('')}</svg>`;
    } catch (e) {}
  }

  // Fallback jika library belum termuat
  const n = 21;
  let hash = 2166136261;
  for (let i = 0; i < teks.length; i++) {
    hash ^= teks.charCodeAt(i);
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
      } else if (r !== 7 && c !== 7) {
        const seed = (hash ^ (r * 73856093) ^ (c * 19349663) ^ ((r + c) * 83492791)) >>> 0;
        isi = (seed % 11) < 5;
      }
      if (isi) kotak.push(`<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#1F1D18"/>`);
    }
  }
  return `<svg viewBox="0 0 ${n + 4} ${n + 4}" width="${ukuran}" height="${ukuran}" style="background:#fff;border-radius:14px;border:1px solid rgba(0,0,0,.08);display:block;margin:0 auto" role="img" aria-label="QR Code ${teks}">${kotak.join('')}</svg>`;
}
