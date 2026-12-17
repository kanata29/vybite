/* =========================================================
   VYBITE - halaman/merchant.js
   Dashboard Khusus Merchant (Mode Bisnis Terpisah):
   - Overview: Ringkasan Omzet Voucher, Grafik Kunjungan 7 Hari, Kontrol Toko & QR Redeem
   - Profil Bisnis: Profil, Jam, Status Buka, Fasilitas, Link Delivery/Maps & Balas Ulasan (Pro)
   - Kelola Menu (100% GRATIS di Merchant Basic): Tambah, Edit, Hapus, Harga, Kategori, Deskripsi
   - Reservasi Masuk & Request Kejutan (Merchant Pro)
   - Event Management (Merchant Pro → Vybite Calendar)
   - Voucher Management (Merchant Pro → Vybite Deals & Riwayat Redeem)
   - Analitik Konversi, Jam Ramai, Demografi & Boost Promosi (Merchant Pro)
   - Langganan Merchant (Merchant Basic Gratis vs Merchant Pro Rp100rb/bln)
   ========================================================= */

const FASILITAS_MERCHANT_OPSI = [
  'Wi-Fi', 'Colokan', 'AC', 'Parkir', 'Halal', 'Outdoor',
  'Outdoor Taman', 'Meja Grup', 'Buka 24 Jam', 'Takeaway', 'Cashless', 'Pet Friendly',
];
const EMOJI_MENU_OPSI = ['🍽️', '🍜', '🍛', '🥩', '🍱', '🌯', '☕', '🥤', '🧋', '🍰', '🥐'];
const HARI_MINGGU = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function seedAngkaMerchant(id) {
  let h = 0;
  for (let i = 0; i < String(id).length; i++) h = (h * 31 + String(id).charCodeAt(i)) % 997;
  return h;
}

function dataKunjunganMingguan(m) {
  const seed = seedAngkaMerchant(m.id);
  const base = 36 + (seed % 34) + (m.boostAktif ? 18 : 0);
  const faktor = [0.78, 0.84, 0.92, 0.96, 1.18, 1.38, 1.26];
  return HARI_MINGGU.map((hari, i) => {
    const kunjungan = Math.round(base * faktor[i] + ((seed + i * 7) % 11));
    const redeem = Math.max(2, Math.round(kunjungan * (0.12 + ((seed + i) % 5) * 0.015)));
    return { hari, kunjungan, redeem };
  });
}

function hitungMetrikMerchant(m) {
  const vList = semuaVoucher(true).filter(v => v.merchantId === m.id);
  const eList = semuaEvent(true).filter(e => e.merchantId === m.id);
  const omzetVoucher = vList.reduce((s, v) => s + (v.terjual || 0) * (v.hargaVoucher || 0), 0);
  const totalTerjual = vList.reduce((s, v) => s + (v.terjual || 0), 0);
  const totalRedeem = vList.reduce((s, v) => s + (v.diredeem || 0), 0);
  const totalDilihat = vList.reduce((s, v) => s + (v.dilihat || 0), 0);
  const mingguan = dataKunjunganMingguan(m);
  const kunjungan7h = mingguan.reduce((s, d) => s + d.kunjungan, 0);
  const views30h = kunjungan7h * 4 + totalDilihat;
  const pendingRsv = (S.merchantReservations || []).filter(r => r.merchantId === m.id && r.status === 'menunggu').length;
  return { vList, eList, omzetVoucher, totalTerjual, totalRedeem, totalDilihat, mingguan, kunjungan7h, views30h, pendingRsv };
}

function merchant() {
  const m = dapatTempat(S.merchantAktifId) || semuaTempat()[0];
  if (m && m.id !== S.merchantAktifId) S.merchantAktifId = m.id;
  const isPro = S.merchantSub.tier === 'pro';
  const metrik = hitungMetrikMerchant(m);

  const subTabs = [
    ['overview', '📊 Overview'],
    ['profile', '🏪 Profil & Link'],
    ['menu', `🍽️ Menu (${m.menu.length}) · Gratis`],
    ['reservasi', `📋 Reservasi${metrik.pendingRsv ? ` (${metrik.pendingRsv})` : ''}`],
    ['events', '📅 Event'],
    ['vouchers', '🎟️ Voucher'],
    ['analytics', '📈 Analitik'],
    ['subscription', isPro ? '👑 Pro Aktif' : '👑 Upgrade Pro'],
  ];

  return `
  <div class="merchant-topbar card" style="padding:12px 16px;margin-bottom:10px">
    <div class="row sp wrap" style="gap:10px">
      <div class="row" style="gap:10px">
        <div class="av" style="background:var(--y)">🏪</div>
        <div>
          <div class="row wrap" style="gap:6px">
            <b>Merchant Dashboard</b>
            <span class="tag ${isPro ? 'p' : 'y'}">${isPro ? '👑 Merchant Pro' : 'Basic (Gratis)'}</span>
            ${m.boostAktif ? '<span class="tag b">🚀 Boost Aktif</span>' : ''}
          </div>
          <div class="mut">Kelola etalase, menu gratis, reservasi, voucher & event Vybite</div>
        </div>
      </div>
      <div class="row wrap" style="gap:8px">
        <select class="in" style="width:auto;padding:8px 12px;font-size:12.5px" onchange="gantiMerchantAktif(this.value)">
          ${semuaTempat().map(t => `<option value="${t.id}" ${t.id === m.id ? 'selected' : ''}>${escHtml(t.nama)}</option>`).join('')}
        </select>
        <button class="btn s" style="padding:8px 14px;font-size:12.5px" onclick="keluarModeMerchant()">← Mode Pengguna</button>
      </div>
    </div>
  </div>

  <div class="chips m-subnav" style="margin-bottom:14px">
    ${subTabs.map(t => `<button class="chip ${S.mTab === t[0] ? 'on' : ''}" onclick="S.mTab='${t[0]}';R()">${t[1]}</button>`).join('')}
  </div>

  ${S.mTab === 'overview'     ? mOverview(m, isPro, metrik) :
    S.mTab === 'profile'      ? mProfile(m, isPro) :
    S.mTab === 'menu'         ? mMenu(m) :
    S.mTab === 'reservasi'    ? mReservasi(m, isPro) :
    S.mTab === 'events'       ? mEvents(m, isPro) :
    S.mTab === 'vouchers'     ? mVouchers(m, isPro) :
    S.mTab === 'analytics'    ? mAnalytics(m, isPro, metrik) :
    mSubscription(isPro)}
  `;
}

function gantiMerchantAktif(id) {
  S.merchantAktifId = id;
  S.editingMenuIndex = null;
  S.editingEventId = null;
  S.editingVoucherId = null;
  S.menuFilterMerchant = 'semua';
  S.reservasiTabMerchant = 'semua';
  tulisLokal('vybite-m-id', id);
  R();
}

function keluarModeMerchant() {
  S.mode = 'user';
  tulisLokal('vybite-mode', 'user');
  go('profile');
}

function bukaModeMerchant() {
  S.mode = 'merchant';
  S.mTab = 'overview';
  tulisLokal('vybite-mode', 'merchant');
  go('merchant');
}

/* ---------- 1. OVERVIEW: STATISTIK OMZET + GRAFIK KUNJUNGAN + QR REDEEM ---------- */
function mOverview(m, isPro, metrik) {
  const sk = hitungSkor(m);
  const { vList, eList, omzetVoucher, totalTerjual, totalRedeem, mingguan, kunjungan7h, pendingRsv } = metrik;
  const maxKunjungan = Math.max(...mingguan.map(d => d.kunjungan), 1);
  const rasioRedeem = totalTerjual ? Math.round((totalRedeem / totalTerjual) * 100) : 0;
  const buka = apakahBukaSekarang(m);
  const voucherAktifUser = S.myVouchers.filter(v => v.merchantId === m.id && v.status === 'active');
  const riwayatRedeem = S.myVouchers.filter(v => v.merchantId === m.id && v.status === 'used').slice(0, 4);

  return `
  <!-- RINGKASAN STATISTIK OMZET VOUCHER & KUNJUNGAN (TOP OVERVIEW) -->
  <div class="kpi-grid-4" style="margin-bottom:14px">
    <div class="card stat-card kpi-highlight">
      <div class="mut">Omzet Voucher (30h)</div>
      <b class="kpi-num">${Rp(omzetVoucher)}</b>
      <div class="kpi-sub">${vList.length} voucher aktif di Deals</div>
    </div>
    <div class="card stat-card">
      <div class="mut">Voucher Terjual / Redeem</div>
      <b class="kpi-num">${totalTerjual} / ${totalRedeem}</b>
      <div class="kpi-sub">Konversi redeem ${rasioRedeem}%</div>
    </div>
    <div class="card stat-card">
      <div class="mut">Kunjungan Profil (7 Hari)</div>
      <b class="kpi-num">${kunjungan7h.toLocaleString('id-ID')}x</b>
      <div class="kpi-sub">${m.boostAktif ? '🚀 +32% efek Boost' : '+14% vs minggu lalu'}</div>
    </div>
    <div class="card stat-card">
      <div class="mut">Rating & Worth It</div>
      <b class="kpi-num">⭐ ${sk.rating} · ${sk.worth}%</b>
      <div class="kpi-sub">${sk.jumlah} ulasan pelanggan</div>
    </div>
  </div>

  <!-- GRAFIK KUNJUNGAN & TRANSAKSI MINGGUAN (7 HARI) -->
  <div class="card" style="padding:16px;margin-bottom:14px">
    <div class="row sp wrap" style="gap:8px;margin-bottom:12px">
      <div>
        <b>📈 Grafik Kunjungan &amp; Redeem Mingguan (7 Hari)</b>
        <div class="mut">Tren kunjungan &amp; penukaran voucher · <span class="tag">🧪 Estimasi Trafik Simulasi</span></div>
      </div>
      <div class="row" style="gap:10px;font-size:12px">
        <span><i class="legend-dot y"></i> Kunjungan Profil</span>
        <span><i class="legend-dot b"></i> Voucher Redeem</span>
      </div>
    </div>
    <div class="chart-bars">
      ${mingguan.map(d => {
        const hKunj = Math.max(16, Math.round((d.kunjungan / maxKunjungan) * 100));
        const hRed = Math.max(8, Math.round((d.redeem / maxKunjungan) * 100));
        return `
        <div class="chart-col">
          <div class="chart-val">${d.kunjungan}</div>
          <div class="chart-track">
            <div class="chart-bar-y" style="height:${hKunj}%" title="${d.hari}: ${d.kunjungan} kunjungan"></div>
            <div class="chart-bar-b" style="height:${hRed}%" title="${d.hari}: ${d.redeem} redeem"></div>
          </div>
          <div class="chart-lbl">${d.hari}</div>
        </div>`;
      }).join('')}
    </div>
  </div>

  <!-- IDENTITAS BISNIS & KONTROL CEPAT -->
  <div class="hero" style="margin-bottom:14px">
    <div class="row sp wrap" style="gap:10px">
      <div class="grow">
        <div class="row wrap" style="gap:6px">
          <span class="tag ${buka ? 'y' : ''}">${buka ? '🟢 Buka Sekarang' : '🔴 Tutup'}</span>
          ${m.tutupSementara ? '<span class="tag p">Mode Tutup Sementara Aktif</span>' : ''}
          ${m.boostAktif ? '<span class="tag b">🚀 Diprioritaskan di Home & Explore</span>' : ''}
        </div>
        <h1 style="margin-top:6px">${escHtml(m.nama)}</h1>
        <div class="mut-dark">${escHtml(m.jenis)} · 📍 ${escHtml(m.alamat)} · 🕒 ${escHtml(m.jam)}</div>
      </div>
      <div class="row wrap" style="gap:8px">
        <button class="btn s" style="padding:9px 14px;font-size:12.5px" onclick="toggleTutupSementara('${m.id}')">
          ${m.tutupSementara ? '🟢 Buka Toko Kembali' : '⏸️ Tutup Sementara'}
        </button>
        <button class="btn s" style="padding:9px 14px;font-size:12.5px" onclick="S.mode='user';tulisLokal('vybite-mode','user');go('place','${m.id}')">👁️ Lihat Halaman Publik</button>
        ${!isPro ? `<button class="btn p" style="padding:9px 14px;font-size:12.5px" onclick="S.mTab='subscription';R()">Upgrade Pro 👑</button>` : ''}
      </div>
    </div>
  </div>

  <!-- ANTREAN RESERVASI & BOOST PROMOSI -->
  <div class="g2" style="margin-bottom:14px">
    <div class="card pcard" style="padding:14px" onclick="S.mTab='reservasi';R()">
      <div class="row sp">
        <b>📋 Reservasi Masuk & Kejutan</b>
        <span class="tag ${pendingRsv ? 'p' : 'y'}">${pendingRsv ? pendingRsv + ' Menunggu' : 'Semua Aman'}</span>
      </div>
      <div class="mut" style="margin-top:4px">${isPro ? 'Klik untuk konfirmasi meja atau permintaan kejutan pelanggan.' : 'Fitur Merchant Pro: terima & kelola booking meja pelanggan.'}</div>
    </div>
    <div class="card" style="padding:14px">
      <div class="row sp">
        <b>🚀 Boost Promosi</b>
        <span class="tag ${m.boostAktif ? 'b' : ''}">${m.boostAktif ? 'Aktif' : 'Nonaktif'}</span>
      </div>
      <div class="mut" style="margin:4px 0 8px">Tampilkan ${escHtml(m.nama)} lebih atas di Home & Explore.</div>
      <button class="btn ${m.boostAktif ? 's' : 'p'} w" style="padding:7px 12px;font-size:12px" onclick="toggleBoostMerchant('${m.id}')">
        ${!isPro ? '🔒 Aktifkan Boost (Khusus Pro)' : m.boostAktif ? 'Matikan Boost Promosi' : 'Aktifkan Boost Promosi 🚀'}
      </button>
    </div>
  </div>

  <!-- VERIFIKASI & REDEEM QR PELANGGAN -->
  <div class="card" style="padding:16px;margin-bottom:14px">
    <b>📱 Verifikasi & Redeem QR Voucher Pelanggan</b>
    <div class="mut" style="margin:4px 0 10px">Masukkan kode voucher pelanggan atau konfirmasi dari antrean voucher aktif di kasir.</div>
    <div class="row" style="gap:8px">
      <input class="in grow" id="m-qr-kode" placeholder="Contoh: VYB-8492-KTS">
      <button class="btn" onclick="verifikasiQrDariMerchant()">Verifikasi & Redeem</button>
    </div>
    ${voucherAktifUser.length ? `
      <div style="margin-top:10px">
        <div class="mut" style="margin-bottom:6px">Voucher aktif menunggu redeem di ${escHtml(m.nama)}:</div>
        ${voucherAktifUser.map(ov => `
          <div class="row sp wrap" style="padding:8px 0;border-top:1px solid var(--line);gap:8px">
            <div><b>${ov.kodeUnik}</b> · ${escHtml(ov.menuNama)} <span class="mut">(${ov.tanggalBeli})</span></div>
            <button class="btn b" style="padding:6px 12px;font-size:12px" onclick="konfirmasiRedeemVoucher('${ov.kodeUnik}')">Konfirmasi Redeem ✓</button>
          </div>`).join('')}
      </div>` : `<div class="mut" style="margin-top:8px">Belum ada voucher aktif menunggu redeem untuk merchant ini.</div>`}
    ${riwayatRedeem.length ? `
      <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)">
        <div class="mut" style="margin-bottom:4px">Riwayat redeem terbaru:</div>
        ${riwayatRedeem.map(ov => `<div class="mut" style="font-size:12px">✓ <b>${ov.kodeUnik}</b> · ${escHtml(ov.menuNama)} (${ov.waktuRedeem || ov.tanggalBeli})</div>`).join('')}
      </div>` : ''}
  </div>

  <h2>Pintasan Pengelolaan</h2>
  <div class="g2">
    <div class="card pcard" style="padding:14px" onclick="S.mTab='menu';R()"><b>🍽️ Kelola Menu (${m.menu.length}) · Gratis</b><div class="mut">Tambah, edit harga, kategori & deskripsi</div></div>
    <div class="card pcard" style="padding:14px" onclick="S.mTab='reservasi';R()"><b>📋 Reservasi Masuk (${pendingRsv} baru)</b><div class="mut">Konfirmasi booking & request kejutan</div></div>
    <div class="card pcard" style="padding:14px" onclick="S.mTab='events';R()"><b>📅 Event Management (${eList.length})</b><div class="mut">Publish ke Vybite Calendar</div></div>
    <div class="card pcard" style="padding:14px" onclick="S.mTab='vouchers';R()"><b>🎟️ Voucher Management (${vList.length})</b><div class="mut">Buat promo dari menu & lacak kuota</div></div>
  </div>`;
}

function verifikasiQrDariMerchant() {
  const kode = ($('#m-qr-kode').value || '').trim().toUpperCase();
  if (!kode) return toast('Masukkan kode voucher terlebih dahulu');
  konfirmasiRedeemVoucher(kode);
}

function toggleTutupSementara(id) {
  const m = dapatTempat(id);
  const statusBaru = !m.tutupSementara;
  S.merchantProfilCustom[id] = {
    ...(S.merchantProfilCustom[id] || {}),
    tutupSementara: statusBaru,
  };
  tulisLokal('vybite-m-profil', S.merchantProfilCustom);
  toast(statusBaru ? 'Toko ditandai Tutup Sementara 🔴' : 'Toko dibuka kembali 🟢');
  R();
}

function toggleBoostMerchant(id) {
  if (S.merchantSub.tier !== 'pro') {
    toast('Boost Promosi tersedia di Merchant Pro 👑');
    S.mTab = 'subscription';
    return R();
  }
  S.merchantBoost[id] = !S.merchantBoost[id];
  tulisLokal('vybite-m-boost', S.merchantBoost);
  toast(S.merchantBoost[id] ? 'Boost Promosi diaktifkan! Merchant diprioritaskan 🚀' : 'Boost Promosi dimatikan');
  R();
}

/* ---------- 2. BUSINESS PROFILE, FASILITAS, LINK & BALAS ULASAN ---------- */
function mProfile(m, isPro) {
  const ulasan = semuaUlasan(m);
  const balasan = (S.merchantBalasan && S.merchantBalasan[m.id]) || {};
  const fasSet = new Set(m.fasilitas || []);
  const lnk = m.link || {};

  return `
  <h1 style="font-size:22px;margin-bottom:4px">Profil Bisnis & Tautan — ${escHtml(m.nama)}</h1>
  <p class="mut" style="margin-bottom:12px">Seluruh pengaturan profil, fasilitas, status buka, dan link pesan antar tersedia gratis di Merchant Basic.</p>

  <div class="card" style="padding:16px;margin-bottom:14px">
    <div class="row wrap" style="gap:8px">
      <div class="grow" style="min-width:200px">
        <div class="mut" style="margin-bottom:4px">Nama Bisnis</div>
        <input class="in" id="mp-nama" value="${escHtml(m.nama)}">
      </div>
      <div style="min-width:150px">
        <div class="mut" style="margin-bottom:4px">Kategori Tempat</div>
        <select class="in" id="mp-jenis">
          ${['Street Food', 'Cafe', 'Restoran', 'Dessert'].map(j => `<option value="${j}" ${m.jenis === j ? 'selected' : ''}>${j}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="mut" style="margin:10px 0 4px">Alamat Lengkap</div>
    <input class="in" id="mp-alamat" value="${escHtml(m.alamat)}">

    <div class="row wrap" style="gap:8px;margin-top:10px">
      <div class="grow">
        <div class="mut" style="margin-bottom:4px">Jam Operasional</div>
        <input class="in" id="mp-jam" value="${escHtml(m.jam)}">
      </div>
      <div class="grow">
        <div class="mut" style="margin-bottom:4px">Suasana Utama</div>
        <input class="in" id="mp-suasana" value="${escHtml(m.suasana || '')}">
      </div>
    </div>

    <label class="row" style="gap:8px;margin-top:10px;cursor:pointer;font-size:13px">
      <input type="checkbox" id="mp-tutup" ${m.tutupSementara ? 'checked' : ''}>
      <span>Tutup sementara (override jam operasional menjadi 🔴 Tutup di halaman pengguna)</span>
    </label>

    <div class="mut" style="margin:10px 0 4px">Deskripsi Bisnis</div>
    <textarea class="in area" id="mp-desk">${escHtml(m.deskripsi)}</textarea>

    <div class="mut" style="margin:12px 0 6px"><b>Fasilitas Tersedia</b> (klik untuk aktif/nonaktif)</div>
    <div class="chips wr">
      ${FASILITAS_MERCHANT_OPSI.map(fs => `<button type="button" class="chip ${fasSet.has(fs) ? 'on' : ''}" onclick="toggleFasilitasMerchant('${m.id}','${fs}')">${fs}</button>`).join('')}
    </div>

    <div class="mut" style="margin:14px 0 6px"><b>Tautan Google Maps, Sosmed & Pesan Antar</b></div>
    <div class="g2" style="gap:8px">
      <input class="in" id="mp-gmaps" placeholder="Link Google Maps" value="${escHtml(lnk.gmaps || '')}">
      <input class="in" id="mp-ig" placeholder="Link Instagram" value="${escHtml(lnk.instagram || '')}">
      <input class="in" id="mp-gofood" placeholder="Link GoFood" value="${escHtml(lnk.gofood || '')}">
      <input class="in" id="mp-shopeefood" placeholder="Link ShopeeFood" value="${escHtml(lnk.shopeefood || '')}">
      <input class="in" id="mp-grabfood" placeholder="Link GrabFood" value="${escHtml(lnk.grabfood || '')}">
      <input class="in" id="mp-tiktok" placeholder="Link TikTok / Website" value="${escHtml(lnk.tiktok || lnk.website || '')}">
    </div>

    <button class="btn w" style="margin-top:14px" onclick="simpanProfilMerchant('${m.id}')">Simpan Perubahan Profil ✅</button>
  </div>

  <h2>Ulasan Pelanggan (${ulasan.length})</h2>
  ${!isPro ? bannerUpgradeMerchantPro('Membalas ulasan pelanggan secara resmi tersedia di paket Merchant Pro.') : ''}
  ${ulasan.map((u, idx) => `
    <div class="card" style="padding:12px;margin-bottom:8px">
      <div class="row sp"><b>${escHtml(u.user)}</b><span>${'⭐'.repeat(u.bintang)}</span></div>
      ${u.teks ? `<p style="margin-top:4px">${escHtml(u.teks)}</p>` : ''}
      ${balasan[idx] ? `<div class="glass" style="padding:8px 12px;margin-top:8px"><b>Balasan Resmi:</b> ${escHtml(balasan[idx])}</div>` : ''}
      ${isPro ? `
        <div class="row" style="margin-top:8px;gap:6px">
          <input class="in grow" id="balas-${idx}" placeholder="Tulis balasan resmi…" value="${escHtml(balasan[idx] || '')}">
          <button class="btn b" style="padding:8px 14px;font-size:12px" onclick="simpanBalasanMerchant('${m.id}',${idx})">Balas</button>
        </div>` : ''}
    </div>`).join('') || '<div class="card mut" style="padding:14px">Belum ada ulasan.</div>'}`;
}

function bacaDraftProfilForm(id) {
  const m = dapatTempat(id);
  const existing = S.merchantProfilCustom[id] || {};
  const lnkOld = m.link || {};
  return {
    ...existing,
    nama: ($('#mp-nama') ? $('#mp-nama').value.trim() : m.nama) || m.nama,
    jenis: $('#mp-jenis') ? $('#mp-jenis').value : m.jenis,
    alamat: ($('#mp-alamat') ? $('#mp-alamat').value.trim() : m.alamat) || m.alamat,
    jam: ($('#mp-jam') ? $('#mp-jam').value.trim() : m.jam) || m.jam,
    suasana: $('#mp-suasana') ? $('#mp-suasana').value.trim() : m.suasana,
    tutupSementara: $('#mp-tutup') ? $('#mp-tutup').checked : !!m.tutupSementara,
    deskripsi: $('#mp-desk') ? $('#mp-desk').value.trim() : m.deskripsi,
    link: {
      ...lnkOld,
      gmaps: $('#mp-gmaps') ? $('#mp-gmaps').value.trim() : (lnkOld.gmaps || ''),
      instagram: $('#mp-ig') ? $('#mp-ig').value.trim() : (lnkOld.instagram || ''),
      gofood: $('#mp-gofood') ? $('#mp-gofood').value.trim() : (lnkOld.gofood || ''),
      shopeefood: $('#mp-shopeefood') ? $('#mp-shopeefood').value.trim() : (lnkOld.shopeefood || ''),
      grabfood: $('#mp-grabfood') ? $('#mp-grabfood').value.trim() : (lnkOld.grabfood || ''),
      tiktok: $('#mp-tiktok') ? $('#mp-tiktok').value.trim() : (lnkOld.tiktok || ''),
    },
  };
}

function toggleFasilitasMerchant(id, fas) {
  const m = dapatTempat(id);
  const draft = bacaDraftProfilForm(id);
  const cur = new Set(m.fasilitas || []);
  cur.has(fas) ? cur.delete(fas) : cur.add(fas);
  S.merchantProfilCustom[id] = { ...draft, fasilitas: [...cur] };
  tulisLokal('vybite-m-profil', S.merchantProfilCustom);
  R();
}

function simpanProfilMerchant(id) {
  const m = dapatTempat(id);
  const draft = bacaDraftProfilForm(id);
  S.merchantProfilCustom[id] = {
    ...draft,
    fasilitas: Array.isArray(draft.fasilitas) ? draft.fasilitas : m.fasilitas,
  };
  tulisLokal('vybite-m-profil', S.merchantProfilCustom);
  toast('Profil bisnis diperbarui & langsung tayang! ✅');
  R();
}

function simpanBalasanMerchant(id, idx) {
  const teks = ($('#balas-' + idx).value || '').trim();
  if (!teks) return toast('Isi balasan terlebih dahulu');
  if (!S.merchantBalasan[id]) S.merchantBalasan[id] = {};
  S.merchantBalasan[id][idx] = teks;
  tulisLokal('vybite-m-balas', S.merchantBalasan);
  toast('Balasan ulasan disimpan ✅');
  R();
}

/* ---------- 3. MENU MANAGEMENT (100% GRATIS DI MERCHANT BASIC) ---------- */
function mMenu(m) {
  const isEditing = S.editingMenuIndex !== null && m.menu[S.editingMenuIndex] != null;
  const ed = isEditing ? m.menu[S.editingMenuIndex] : null;
  const filter = S.menuFilterMerchant || 'semua';
  const daftarTampil = m.menu
    .map((item, idx) => ({ item, idx }))
    .filter(x => filter === 'semua' || x.item.tipe === filter);

  return `
  <div class="row sp wrap" style="gap:8px;margin-bottom:8px">
    <h1 style="font-size:22px">Kelola Menu — ${escHtml(m.nama)}</h1>
    <span class="tag b">✓ Gratis di Merchant Basic</span>
  </div>
  <div class="glass" style="padding:10px 14px;margin-bottom:14px;font-size:12.5px">
    <b>Bebas biaya selamanya:</b> Tambah, edit, dan hapus menu beserta harga, kategori, deskripsi singkat, dan foto langsung tayang di halaman merchant.
  </div>

  <!-- FORM TAMBAH / EDIT MENU (GRATIS) -->
  <div class="card" style="padding:16px;margin-bottom:14px;${isEditing ? 'border:2px solid var(--y)' : ''}">
    <b>${isEditing ? '✏️ Edit Menu: ' + escHtml(ed.nama) : '+ Tambah Menu Baru'}</b>
    <div class="row wrap" style="gap:8px;margin-top:10px">
      <input class="in grow" id="mm-nama" placeholder="Nama menu (mis. Iced Matcha Latte)" value="${ed ? escHtml(ed.nama) : ''}" style="min-width:190px">
      <select class="in" id="mm-tipe" style="width:auto">
        <option value="makanan" ${ed && ed.tipe === 'makanan' ? 'selected' : ''}>🍽️ Makanan</option>
        <option value="minuman" ${ed && ed.tipe === 'minuman' ? 'selected' : ''}>🥤 Minuman</option>
        <option value="dessert" ${ed && ed.tipe === 'dessert' ? 'selected' : ''}>🍰 Dessert</option>
      </select>
      <input class="in" id="mm-harga" type="number" placeholder="Harga (Rp)" value="${ed && ed.harga != null ? ed.harga : ''}" style="width:130px">
    </div>

    <div class="row wrap" style="gap:14px;margin-top:8px;font-size:12.5px">
      <label class="row" style="gap:6px;cursor:pointer">
        <input type="checkbox" id="mm-est" ${ed && ed.estimasi ? 'checked' : ''}>
        <span>Harga masih perkiraan (±)</span>
      </label>
      <label class="row" style="gap:6px;cursor:pointer">
        <input type="checkbox" id="mm-cek" ${ed && ed.harga == null ? 'checked' : ''} onchange="if(this.checked && $('#mm-harga')) $('#mm-harga').value='';">
        <span>Tampilkan "Cek harga"</span>
      </label>
    </div>

    <div class="mut" style="margin:10px 0 4px">Deskripsi Singkat Menu (opsional)</div>
    <input class="in" id="mm-desk" placeholder="Mis. Katsu ayam renyah disiram saus mentai creamy + nasi hangat" value="${ed && ed.deskripsi ? escHtml(ed.deskripsi) : ''}">

    <div class="row wrap" style="gap:8px;margin-top:8px">
      <select class="in grow" id="mm-foto">
        <option value="">Tanpa Foto (Gunakan Emoji)</option>
        ${(m.foto || []).map(f => `<option value="${escHtml(f)}" ${ed && ed.foto === f ? 'selected' : ''}>Foto: ${escHtml(f)}</option>`).join('')}
      </select>
      <select class="in" id="mm-emoji" style="width:auto">
        ${EMOJI_MENU_OPSI.map(em => `<option value="${em}" ${ed && ed.emoji === em ? 'selected' : ''}>Emoji ${em}</option>`).join('')}
      </select>
    </div>

    <div class="row wrap" style="gap:8px;margin-top:12px">
      <button class="btn grow" onclick="simpanMenuMerchant('${m.id}')">
        ${isEditing ? 'Simpan Perubahan Menu ✅' : '+ Tambah ke Daftar Menu'}
      </button>
      ${isEditing ? `<button class="btn s" onclick="S.editingMenuIndex=null;R()">Batal Edit</button>` : ''}
    </div>
  </div>

  <!-- FILTER KATEGORI MENU -->
  <div class="row sp wrap" style="gap:8px;margin-bottom:8px">
    <h2 style="margin:0">Daftar Menu Saat Ini (${daftarTampil.length}/${m.menu.length})</h2>
    <div class="chips">
      ${[['semua', 'Semua'], ['makanan', '🍽️ Makanan'], ['minuman', '🥤 Minuman'], ['dessert', '🍰 Dessert']].map(c =>
        `<button class="chip ${filter === c[0] ? 'on' : ''}" onclick="S.menuFilterMerchant='${c[0]}';R()">${c[1]}</button>`).join('')}
    </div>
  </div>

  <div class="g2">
    ${daftarTampil.map(({ item, idx }) => {
      const r = ratingMenu(m, item.nama);
      return `
      <div class="card" style="padding:12px">
        <div class="row sp" style="gap:10px;align-items:flex-start">
          <div class="row" style="gap:10px;align-items:flex-start;flex:1;min-width:0">
            <div style="width:52px;height:52px;border-radius:12px;overflow:hidden;flex:none">${fotoMenu(m, item)}</div>
            <div style="min-width:0;flex:1">
              <div class="row wrap" style="gap:6px">
                <b>${escHtml(item.nama)}</b>
                <span class="tag">${NAMA_TIPE[item.tipe] || item.tipe}</span>
              </div>
              <div class="row wrap" style="gap:8px;margin-top:2px">
                <b style="color:#d97706;font-size:13px">${teksHarga(item)}</b>
                <span class="mut" style="font-size:11.5px">${r ? `⭐ ${r.rata} (${r.n})` : 'Belum dirating'}</span>
              </div>
              ${item.deskripsi ? `<div class="mut" style="font-size:11.5px;margin-top:4px;line-height:1.35">${escHtml(item.deskripsi)}</div>` : ''}
            </div>
          </div>
          <div class="row" style="gap:4px;flex:none">
            <button class="chip kecil" title="Edit menu" onclick="mulaiEditMenuMerchant('${m.id}',${idx})">✏️</button>
            <button class="chip kecil" title="Hapus menu" onclick="hapusMenuMerchant('${m.id}',${idx})">🗑️</button>
          </div>
        </div>
      </div>`;
    }).join('') || `<div class="card mut" style="padding:18px;grid-column:1/-1;text-align:center">Belum ada menu pada kategori ini.</div>`}
  </div>`;
}

function mulaiEditMenuMerchant(id, idx) {
  S.editingMenuIndex = idx;
  R();
  if (typeof scrollTo === 'function') scrollTo(0, 0);
}

function simpanMenuMerchant(id) {
  const m = dapatTempat(id);
  const nama = ($('#mm-nama').value || '').trim();
  const tipe = $('#mm-tipe').value;
  const hargaVal = ($('#mm-harga').value || '').trim();
  const estimasi = $('#mm-est') ? $('#mm-est').checked : false;
  const cekHarga = $('#mm-cek') ? $('#mm-cek').checked : false;
  const deskripsi = ($('#mm-desk').value || '').trim();
  const foto = $('#mm-foto') ? $('#mm-foto').value : '';
  const emoji = $('#mm-emoji') ? $('#mm-emoji').value : (tipe === 'minuman' ? '🥤' : tipe === 'dessert' ? '🍰' : '🍽️');

  if (!nama) return toast('Isi nama menu dulu');
  if (!cekHarga && hargaVal !== '' && Number(hargaVal) < 0) return toast('Harga tidak boleh negatif');

  const itemBaru = {
    nama,
    harga: (cekHarga || hargaVal === '') ? null : Number(hargaVal),
    tipe,
    emoji,
    ...(estimasi ? { estimasi: true } : {}),
    ...(deskripsi ? { deskripsi } : {}),
    ...(foto ? { foto } : {}),
  };

  let daftar;
  const isEditing = S.editingMenuIndex !== null && m.menu[S.editingMenuIndex] != null;
  if (isEditing) {
    daftar = m.menu.map((x, i) => i === S.editingMenuIndex ? itemBaru : x);
  } else {
    daftar = [...m.menu, itemBaru];
  }

  S.merchantMenuCustom[id] = daftar;
  tulisLokal('vybite-m-menu', S.merchantMenuCustom);
  S.editingMenuIndex = null;
  toast(isEditing ? 'Menu diperbarui! ✅' : 'Menu ditambahkan ke etalase! 🍽️');
  R();
}

// Kompatibilitas bila ada pemanggilan lama
function tambahMenuMerchant(id) {
  S.editingMenuIndex = null;
  simpanMenuMerchant(id);
}

function hapusMenuMerchant(id, idx) {
  const m = dapatTempat(id);
  const daftar = m.menu.filter((_, i) => i !== idx);
  S.merchantMenuCustom[id] = daftar;
  if (S.editingMenuIndex === idx) S.editingMenuIndex = null;
  tulisLokal('vybite-m-menu', S.merchantMenuCustom);
  toast('Menu dihapus');
  R();
}

/* ---------- 4. RESERVASI MASUK & REQUEST KEJUTAN (MERCHANT PRO) ---------- */
function mReservasi(m, isPro) {
  const semua = (S.merchantReservations || []).filter(r => r.merchantId === m.id);
  const tab = S.reservasiTabMerchant || 'semua';
  const daftar = tab === 'semua' ? semua : semua.filter(r => r.status === tab);
  const hitung = st => semua.filter(r => r.status === st).length;

  const badgeStatus = {
    menunggu: ['p', '⏳ Menunggu Konfirmasi'],
    dikonfirmasi: ['y', '✓ Diterima'],
    selesai: ['b', '🎉 Selesai'],
    ditolak: ['', '✕ Ditolak'],
  };

  return `
  <h1 style="font-size:22px;margin-bottom:4px">Reservasi Masuk & Kejutan — ${escHtml(m.nama)}</h1>
  <p class="mut" style="margin-bottom:12px">Hanya menampilkan permintaan yang dikirim khusus untuk ${escHtml(m.nama)}.</p>

  ${!isPro ? bannerUpgradeMerchantPro('Konfirmasi reservasi masuk dan kelola request kejutan pelanggan tersedia di paket Merchant Pro (Rp100.000/bulan).') : ''}

  <div class="kpi-grid-4" style="margin-bottom:12px">
    <div class="card stat-card"><div class="mut">Total Masuk</div><b>${semua.length}</b></div>
    <div class="card stat-card"><div class="mut">Menunggu Respon</div><b>${hitung('menunggu')}</b></div>
    <div class="card stat-card"><div class="mut">Diterima</div><b>${hitung('dikonfirmasi')}</b></div>
    <div class="card stat-card"><div class="mut">Selesai</div><b>${hitung('selesai')}</b></div>
  </div>

  <div class="chips" style="margin-bottom:12px">
    ${[
      ['semua', `Semua (${semua.length})`],
      ['menunggu', `Menunggu (${hitung('menunggu')})`],
      ['dikonfirmasi', `Diterima (${hitung('dikonfirmasi')})`],
      ['selesai', `Selesai (${hitung('selesai')})`],
      ['ditolak', `Ditolak (${hitung('ditolak')})`],
    ].map(t => `<button class="chip ${tab === t[0] ? 'on' : ''}" onclick="S.reservasiTabMerchant='${t[0]}';R()">${t[1]}</button>`).join('')}
  </div>

  ${daftar.map(r => {
    const st = badgeStatus[r.status] || ['', r.status];
    return `
    <div class="card rsv-card" style="padding:14px;margin-bottom:10px">
      <div class="row sp wrap" style="gap:8px">
        <div>
          <div class="row wrap" style="gap:6px">
            <b>${escHtml(r.namaPemesan)}</b>
            ${r.kodeRequest ? `<span class="mut" style="font-size:11.5px">${escHtml(r.kodeRequest)}</span>` : ''}
            ${r.jenisRequest ? `<span class="tag y">${escHtml(r.jenisRequest)}</span>` : ''}
            <span class="tag ${st[0]}">${st[1]}</span>
          </div>
          <div class="mut" style="margin-top:4px">
            📅 ${r.tanggal} · 🕒 ${r.jam} · 👥 ${r.orang} orang${r.preferensiMeja ? ` · 🪑 ${escHtml(r.preferensiMeja)}` : ''}${r.kontak ? ` · 📞 ${escHtml(r.kontak)}` : ''} · <span style="font-size:11px">Dikirim ${r.dibuatPada}</span>
          </div>
        </div>
        ${isPro ? `
          <div class="row wrap" style="gap:6px">
            ${r.status === 'menunggu' ? `
              <button class="btn" style="padding:7px 12px;min-height:34px;font-size:12px" onclick="ubahStatusReservasi('${r.id}','dikonfirmasi')">✓ Terima</button>
              <button class="btn s" style="padding:7px 12px;min-height:34px;font-size:12px" onclick="ubahStatusReservasi('${r.id}','ditolak')">✕ Tolak</button>` : ''}
            ${r.status === 'dikonfirmasi' ? `
              <button class="btn b" style="padding:7px 12px;min-height:34px;font-size:12px" onclick="ubahStatusReservasi('${r.id}','selesai')">🎉 Tandai Selesai</button>
              <button class="btn s" style="padding:7px 12px;min-height:34px;font-size:12px" onclick="ubahStatusReservasi('${r.id}','ditolak')">Batalkan</button>` : ''}
          </div>` : `<span class="tag">🔒 Aksi khusus Merchant Pro</span>`}
      </div>
      ${(r.detailKhusus || r.catatan) ? `
        <div style="padding:10px 12px;margin-top:8px;border-radius:12px;background:var(--surface-soft);font-size:12.5px">
          ${r.detailKhusus ? `<div>🎁 <b>Detail Request:</b> ${escHtml(r.detailKhusus)}</div>` : ''}
          ${r.catatan ? `<div class="mut" style="margin-top:${r.detailKhusus ? '3px' : '0'}"><b>Catatan Tambahan:</b> ${escHtml(r.catatan)}</div>` : ''}
        </div>` : ''}
    </div>`;
  }).join('') || `<div class="card mut" style="padding:20px;text-align:center">Belum ada permintaan reservasi pada status ini untuk ${escHtml(m.nama)}.</div>`}`;
}

function ubahStatusReservasi(id, statusBaru) {
  if (S.merchantSub.tier !== 'pro') {
    toast('Fitur reservasi khusus Merchant Pro 👑');
    return;
  }
  const mAktif = S.merchantAktifId;
  S.merchantReservations = (S.merchantReservations || []).map(r => (r.id === id && r.merchantId === mAktif) ? { ...r, status: statusBaru } : r);
  tulisLokal('vybite-m-reservasi', S.merchantReservations);
  const pesan = statusBaru === 'dikonfirmasi' ? 'Request diterima! ✅' : statusBaru === 'selesai' ? 'Request ditandai selesai 🎉' : 'Request ditolak';
  toast(pesan);
  R();
}

/* ---------- 5. EVENT MANAGEMENT (MERCHANT PRO) ---------- */
function mEvents(m, isPro) {
  const daftar = semuaEvent(true).filter(e => e.merchantId === m.id);
  const ed = S.editingEventId ? daftar.find(e => e.id === S.editingEventId) : null;

  return `
  <h1 style="font-size:22px;margin-bottom:10px">Event Management — ${escHtml(m.nama)}</h1>
  ${!isPro ? bannerUpgradeMerchantPro('Pembuatan & publikasi event ke Vybite Calendar hanya tersedia untuk Merchant Pro (Rp100.000/bulan).') : ''}

  ${isPro ? `
    <div class="card" style="padding:16px;margin-bottom:14px">
      <b>${ed ? '✏️ Edit Event: ' + escHtml(ed.judul) : '+ Buat Event Baru'}</b>
      <div class="row wrap" style="gap:8px;margin-top:10px">
        <input class="in grow" id="me-judul" placeholder="Nama event" value="${ed ? escHtml(ed.judul) : ''}">
        <select class="in" id="me-kat" style="width:auto">
          ${KATEGORI_EVENT.filter(k => k !== 'Semua').map(k => `<option value="${k}" ${ed && ed.kategori === k ? 'selected' : ''}>${k}</option>`).join('')}
        </select>
      </div>
      <div class="row wrap" style="gap:8px;margin-top:8px">
        <input class="in" id="me-tgl" type="date" value="${ed ? ed.tanggal : '2026-12-20'}" style="flex:1;min-width:130px">
        <input class="in" id="me-mulai" type="time" value="${ed ? ed.jamMulai.replace('.', ':') : '18:00'}" style="width:115px">
        <input class="in" id="me-selesai" type="time" value="${ed ? ed.jamSelesai.replace('.', ':') : '21:00'}" style="width:115px">
      </div>
      <div class="row wrap" style="gap:8px;margin-top:8px">
        <input class="in grow" id="me-lokasi" placeholder="Lokasi event" value="${ed ? escHtml(ed.lokasi) : escHtml(m.alamat)}">
        <input class="in" id="me-harga" type="number" placeholder="Harga tiket (0=Gratis)" value="${ed ? ed.hargaTiket : 0}" style="width:160px">
        <input class="in" id="me-kuota" type="number" placeholder="Kuota" value="${ed ? ed.kuota : 40}" style="width:100px">
      </div>
      <div class="row wrap" style="gap:8px;margin-top:8px">
        <select class="in grow" id="me-foto">
          ${m.foto.map(f => {
            const pth = f.includes('/') ? f : m.id + '/' + f;
            return `<option value="${pth}" ${ed && ed.foto === pth ? 'selected' : ''}>Banner: ${f}</option>`;
          }).join('') || `<option value="">Banner Default Merchant</option>`}
        </select>
        <input class="in grow" id="me-kontak" placeholder="Kontak penyelenggara" value="${ed ? escHtml(ed.kontak) : '0812-3456-7890'}">
      </div>
      <input class="in" id="me-resv" style="margin-top:8px" placeholder="Informasi reservasi (mis. Wajib konfirmasi H-1 via WhatsApp)" value="${ed ? escHtml(ed.syarat) : 'Tunjukkan tiket Vybite saat tiba di lokasi.'}">
      <textarea class="in area" id="me-desk" placeholder="Deskripsi lengkap event…">${ed ? escHtml(ed.deskripsi) : ''}</textarea>

      <div class="row wrap" style="margin-top:10px;gap:8px">
        <button class="btn" onclick="simpanEventMerchant('${m.id}', true)">🚀 Simpan & Publish ke Vybite Calendar</button>
        <button class="btn s" onclick="simpanEventMerchant('${m.id}', false)">Simpan sebagai Draft</button>
        ${ed ? `<button class="btn s" onclick="S.editingEventId=null;R()">Batal Edit</button>` : ''}
      </div>
    </div>` : ''}

  <h2>Daftar Event (${daftar.length})</h2>
  ${daftar.map(e => {
    const pct = e.kuota ? Math.min(100, Math.round((e.terdaftar / e.kuota) * 100)) : 0;
    return `
    <div class="card" style="padding:14px;margin-bottom:10px">
      <div class="row sp wrap" style="gap:8px">
        <div class="grow">
          <div class="row wrap" style="gap:6px">
            <b>${escHtml(e.judul)}</b>
            <span class="tag ${e.published !== false ? 'y' : ''}">${e.published !== false ? 'Published' : 'Draft'}</span>
          </div>
          <div class="mut">📅 ${formatTanggalId(e.tanggal)} · ${e.jamMulai}–${e.jamSelesai} · ${e.kategori}</div>
          <div class="mut">🎟️ ${e.hargaTiket ? Rp(e.hargaTiket) : 'Gratis'} · ❤️ Disimpan <b>${(e.disimpanAwal || 0) + (S.savedEvents.has(e.id) ? 1 : 0)}</b> · 👥 ${e.terdaftar}/${e.kuota} peserta</div>
          <div class="quota-bar" style="margin-top:6px"><i style="width:${pct}%"></i></div>
        </div>
        ${isPro ? `
          <div class="row" style="gap:6px">
            <button class="chip" onclick="togglePublishEvent('${e.id}')">${e.published !== false ? 'Sembunyikan' : 'Publish'}</button>
            <button class="chip" onclick="S.editingEventId='${e.id}';R()">✏️ Edit</button>
            <button class="chip" onclick="hapusEventMerchant('${e.id}')">🗑️</button>
          </div>` : ''}
      </div>
    </div>`;
  }).join('') || '<div class="card mut" style="padding:16px">Belum ada event untuk merchant ini.</div>'}`;
}

function simpanEventMerchant(merchantId, publish) {
  const judul = $('#me-judul').value.trim();
  if (!judul) return toast('Isi nama event dulu');
  const existing = S.editingEventId ? (S.customEvents.find(x => x.id === S.editingEventId) || EVENT_AWAL.find(x => x.id === S.editingEventId)) : null;

  const baru = {
    id: existing ? existing.id : 'ev-m-' + Date.now(),
    merchantId,
    judul,
    kategori: $('#me-kat').value,
    tanggal: $('#me-tgl').value || '2026-12-20',
    jamMulai: $('#me-mulai').value || '18:00',
    jamSelesai: $('#me-selesai').value || '21:00',
    lokasi: $('#me-lokasi').value.trim(),
    hargaTiket: +$('#me-harga').value || 0,
    kuota: Math.max(1, +$('#me-kuota').value || 40),
    terdaftar: existing ? existing.terdaftar : 0,
    deskripsi: $('#me-desk').value.trim() || 'Event kuliner spesial dari merchant.',
    syarat: $('#me-resv').value.trim() || 'Tunjukkan tiket Vybite saat hadir.',
    label: publish ? 'Baru' : 'Draft',
    foto: $('#me-foto').value || '',
    eksklusifPremium: false,
    earlyAccess: false,
    reservasiTersedia: true,
    kontak: $('#me-kontak').value.trim(),
    published: publish,
    disimpanAwal: existing ? (existing.disimpanAwal || 0) : 0,
  };

  S.customEvents = [baru, ...S.customEvents.filter(x => x.id !== baru.id)];
  tulisLokal('vybite-m-events', S.customEvents);
  S.editingEventId = null;
  toast(publish ? 'Event dipublish & langsung muncul di Vybite Calendar! 📅' : 'Draft event disimpan');
  R();
}

function togglePublishEvent(id) {
  const ev = S.customEvents.find(x => x.id === id) || EVENT_AWAL.find(x => x.id === id);
  if (!ev) return;
  const copy = { ...ev, published: ev.published === false };
  S.customEvents = [copy, ...S.customEvents.filter(x => x.id !== id)];
  tulisLokal('vybite-m-events', S.customEvents);
  toast(copy.published ? 'Event tayang di Vybite Calendar ✅' : 'Event disembunyikan (Draft)');
  R();
}

function hapusEventMerchant(id) {
  S.customEvents = S.customEvents.filter(x => x.id !== id);
  if (!S.deletedEventIds.includes(id)) S.deletedEventIds.push(id);
  tulisLokal('vybite-m-events', S.customEvents);
  tulisLokal('vybite-m-ev-del', S.deletedEventIds);
  toast('Event dihapus');
  R();
}

/* ---------- 6. VOUCHER MANAGEMENT (MERCHANT PRO) ---------- */
function mVouchers(m, isPro) {
  const daftar = semuaVoucher(true).filter(v => v.merchantId === m.id);
  const totalDilihat = daftar.reduce((s, v) => s + (v.dilihat || 0), 0);
  const totalTerjual = daftar.reduce((s, v) => s + (v.terjual || 0), 0);
  const totalRedeem = daftar.reduce((s, v) => s + (v.diredeem || 0), 0);
  const omzet = daftar.reduce((s, v) => s + (v.terjual || 0) * (v.hargaVoucher || 0), 0);
  const ed = S.editingVoucherId ? daftar.find(v => v.id === S.editingVoucherId) : null;
  const riwayatRedeem = S.myVouchers.filter(v => v.merchantId === m.id && v.status === 'used');

  return `
  <h1 style="font-size:22px;margin-bottom:10px">Voucher Management — ${escHtml(m.nama)}</h1>
  ${!isPro ? bannerUpgradeMerchantPro('Pembuatan & manajemen kuota voucher hanya tersedia untuk paket Merchant Pro (Rp100.000/bulan).') : ''}

  <!-- STATISTIK VOUCHER -->
  <div class="kpi-grid-4" style="margin-bottom:14px">
    <div class="card stat-card"><div class="mut">Omzet Voucher</div><b class="kpi-num">${Rp(omzet)}</b></div>
    <div class="card stat-card"><div class="mut">Voucher Dilihat</div><b class="kpi-num">${totalDilihat}x</b></div>
    <div class="card stat-card"><div class="mut">Terjual / Diklaim</div><b class="kpi-num">${totalTerjual}</b></div>
    <div class="card stat-card"><div class="mut">Sudah Diredeem</div><b class="kpi-num">${totalRedeem}</b></div>
  </div>

  ${isPro ? `
    <div class="card" style="padding:16px;margin-bottom:14px">
      <b>${ed ? '✏️ Edit Voucher: ' + escHtml(ed.judul) : '+ Buat Voucher dari Daftar Menu'}</b>
      <div class="row wrap" style="gap:8px;margin-top:10px">
        <select class="in grow" id="mv-menu" onchange="sinkronMenuVoucher('${m.id}')">
          ${m.menu.map(mn => `<option value="${escHtml(mn.nama)}" ${ed && ed.menuNama === mn.nama ? 'selected' : ''}>Menu: ${escHtml(mn.nama)} (${teksHarga(mn)})</option>`).join('')}
        </select>
        <select class="in grow" id="mv-jenis">
          ${['Voucher Menu Makanan', 'Voucher Minuman', 'Voucher Dessert', 'Paket Makanan & Minuman', 'Buy 1 Get 1', 'Diskon Persentase', 'Potongan Harga', 'Cashback', 'Special Event Voucher', 'Khusus Pelajar / Mahasiswa'].map(j =>
            `<option value="${j}" ${ed && ed.jenis === j ? 'selected' : ''}>${j}</option>`).join('')}
        </select>
      </div>
      <input class="in" id="mv-judul" style="margin-top:8px" placeholder="Nama voucher (mis. Paket Hemat Katsu Mentai)" value="${ed ? escHtml(ed.judul) : ''}">
      <div class="row wrap" style="gap:8px;margin-top:8px">
        <input class="in" id="mv-normal" type="number" placeholder="Harga normal (Rp)" value="${ed ? ed.hargaNormal : (m.menu[0] && m.menu[0].harga ? m.menu[0].harga : 35000)}" style="flex:1;min-width:120px">
        <input class="in" id="mv-harga" type="number" placeholder="Harga voucher (0=Gratis)" value="${ed ? ed.hargaVoucher : 25000}" style="flex:1;min-width:120px">
        <input class="in" id="mv-kuota" type="number" placeholder="Kuota" value="${ed ? ed.kuota : 50}" style="width:100px">
      </div>
      <div class="row wrap" style="gap:8px;margin-top:8px">
        <input class="in" id="mv-periode" placeholder="Periode jual" value="${ed ? escHtml(ed.periodeJual) : '04 – 31 Des 2026'}" style="flex:1;min-width:140px">
        <input class="in" id="mv-berlaku" type="date" value="${ed ? ed.berlakuSampai : '2027-01-31'}" style="flex:1;min-width:130px">
        <input class="in" id="mv-min" type="number" placeholder="Min. transaksi (Rp)" value="${ed ? ed.minTransaksi : 0}" style="width:140px">
      </div>
      <input class="in" id="mv-syarat" style="margin-top:8px" placeholder="Syarat & Ketentuan" value="${ed ? escHtml(ed.syarat) : 'Berlaku untuk dine-in dan takeaway. 1 voucher per transaksi.'}">
      <textarea class="in area" id="mv-desk" placeholder="Deskripsi singkat voucher…">${ed ? escHtml(ed.deskripsi) : ''}</textarea>

      <div class="row wrap" style="margin-top:10px;gap:8px">
        <button class="btn" onclick="simpanVoucherMerchant('${m.id}', true)">🎟️ Publish ke Deals & Detail Merchant</button>
        <button class="btn s" onclick="simpanVoucherMerchant('${m.id}', false)">Simpan Draft</button>
        ${ed ? `<button class="btn s" onclick="S.editingVoucherId=null;R()">Batal</button>` : ''}
      </div>
    </div>` : ''}

  <h2>Daftar Voucher Merchant (${daftar.length})</h2>
  ${daftar.map(v => {
    const pct = v.kuota ? Math.min(100, Math.round((v.terjual / v.kuota) * 100)) : 0;
    return `
    <div class="card row sp wrap" style="padding:12px;margin-bottom:8px;gap:10px">
      <div class="row" style="gap:10px;flex:1;min-width:220px">
        <img src="${FOTO}${v.foto}" alt="${escHtml(v.menuNama)}" style="width:56px;height:56px;border-radius:12px;object-fit:cover;flex:none" onerror="this.style.display='none'">
        <div class="grow">
          <div class="row wrap" style="gap:6px">
            <b>${escHtml(v.judul)}</b>
            <span class="tag ${v.published !== false ? 'y' : ''}">${v.published !== false ? 'Tayang' : 'Dijeda'}</span>
          </div>
          <div class="mut">${escHtml(v.menuNama)} · ${v.hargaVoucher === 0 ? 'GRATIS' : Rp(v.hargaVoucher)} (normal ${Rp(v.hargaNormal)})</div>
          <div class="mut" style="font-size:11.5px">Terjual ${v.terjual}/${v.kuota} · Redeem ${v.diredeem || 0} · s.d. ${v.berlakuSampai}</div>
          <div class="quota-bar" style="margin-top:5px"><i style="width:${pct}%"></i></div>
        </div>
      </div>
      ${isPro ? `
        <div class="row wrap" style="gap:6px">
          <button class="chip" onclick="togglePublishVoucher('${v.id}')">${v.published !== false ? 'Jeda' : 'Aktifkan'}</button>
          <button class="chip" onclick="S.editingVoucherId='${v.id}';R()">✏️ Edit</button>
          <button class="chip" onclick="hapusVoucherMerchant('${v.id}')">🗑️</button>
        </div>` : ''}
    </div>`;
  }).join('') || '<div class="card mut" style="padding:16px">Belum ada voucher untuk merchant ini.</div>'}

  <h2 style="margin-top:16px">Riwayat Redeem Terbaru (${riwayatRedeem.length})</h2>
  ${riwayatRedeem.map(ov => `
    <div class="card row sp wrap" style="padding:10px 14px;margin-bottom:6px;gap:8px">
      <div><b>${ov.kodeUnik}</b> · ${escHtml(ov.menuNama)}</div>
      <div class="mut">✓ Diredeem ${ov.waktuRedeem || ov.tanggalBeli} · ${ov.hargaBayar === 0 ? 'Gratis' : Rp(ov.hargaBayar)}</div>
    </div>`).join('') || '<div class="card mut" style="padding:14px">Belum ada voucher yang diredeem untuk merchant ini.</div>'}`;
}

function sinkronMenuVoucher(merchantId) {
  const m = dapatTempat(merchantId);
  const menuNama = $('#mv-menu').value;
  const mn = m.menu.find(x => x.nama === menuNama);
  if (mn && mn.harga) {
    $('#mv-normal').value = mn.harga;
    $('#mv-harga').value = Math.round(mn.harga * 0.75);
    if (!$('#mv-judul').value.trim()) $('#mv-judul').value = mn.nama + ' Spesial';
  }
}

function simpanVoucherMerchant(merchantId, publish) {
  const m = dapatTempat(merchantId);
  const menuNama = $('#mv-menu').value;
  const mn = m.menu.find(x => x.nama === menuNama);
  const judul = $('#mv-judul').value.trim() || (menuNama + ' Spesial');
  const jenis = $('#mv-jenis').value;
  const fotoMenu = mn && mn.foto ? (mn.foto.includes('/') ? mn.foto : m.id + '/' + mn.foto) : (m.foto[0] ? (m.foto[0].includes('/') ? m.foto[0] : m.id + '/' + m.foto[0]) : 'katsu/chicken-katsu-nasi.jpg');
  const existing = S.editingVoucherId ? (S.customVouchers.find(x => x.id === S.editingVoucherId) || VOUCHER_AWAL.find(x => x.id === S.editingVoucherId)) : null;

  const baru = {
    id: existing ? existing.id : 'vc-m-' + Date.now(),
    merchantId,
    menuNama,
    judul,
    jenis,
    foto: fotoMenu,
    hargaNormal: +$('#mv-normal').value || 30000,
    hargaVoucher: Math.max(0, +$('#mv-harga').value || 0),
    label: jenis.includes('Pelajar') ? 'Khusus Mahasiswa' : 'Best Deal',
    tierMinimum: 'basic',
    untukAkun: jenis.includes('Pelajar') ? 'mhs' : 'all',
    gratisPelajar: (+$('#mv-harga').value || 0) === 0,
    kuota: Math.max(1, +$('#mv-kuota').value || 50),
    terjual: existing ? existing.terjual : 0,
    dilihat: existing ? existing.dilihat : 1,
    diredeem: existing ? existing.diredeem : 0,
    periodeJual: $('#mv-periode').value.trim(),
    berlakuSampai: $('#mv-berlaku').value || '2027-01-31',
    minTransaksi: +$('#mv-min').value || 0,
    deskripsi: $('#mv-desk').value.trim() || `Nikmati ${menuNama} dengan harga spesial di ${m.nama}.`,
    syarat: $('#mv-syarat').value.trim(),
    caraRedeem: `Tunjukkan QR Code My Vouchers di kasir ${m.nama}.`,
    published: publish,
  };

  S.customVouchers = [baru, ...S.customVouchers.filter(x => x.id !== baru.id)];
  tulisLokal('vybite-m-vouchers', S.customVouchers);
  S.editingVoucherId = null;
  toast(publish ? 'Voucher dipublish! Muncul di Vybite Deals & Detail Merchant 🎟️' : 'Draft voucher disimpan');
  R();
}

function togglePublishVoucher(id) {
  const vc = S.customVouchers.find(x => x.id === id) || VOUCHER_AWAL.find(x => x.id === id);
  if (!vc) return;
  const copy = { ...vc, published: vc.published === false };
  S.customVouchers = [copy, ...S.customVouchers.filter(x => x.id !== id)];
  tulisLokal('vybite-m-vouchers', S.customVouchers);
  toast(copy.published ? 'Voucher aktif di Vybite Deals ✅' : 'Voucher dijeda sementara');
  R();
}

function hapusVoucherMerchant(id) {
  S.customVouchers = S.customVouchers.filter(x => x.id !== id);
  if (!S.deletedVoucherIds.includes(id)) S.deletedVoucherIds.push(id);
  tulisLokal('vybite-m-vouchers', S.customVouchers);
  tulisLokal('vybite-m-vc-del', S.deletedVoucherIds);
  toast('Voucher dihapus');
  R();
}

/* ---------- 7. ANALYTICS KONVERSI, JAM RAMAI, DEMOGRAFI & BOOST PROMOSI ---------- */
function mAnalytics(m, isPro, metrik) {
  const { eList, omzetVoucher, totalTerjual, totalRedeem, views30h } = metrik;
  const seed = seedAngkaMerchant(m.id);
  const klikMenu = Math.round(views30h * 0.46) + m.menu.length * 14;
  const convMenu = views30h ? Math.round((klikMenu / views30h) * 100) : 0;
  const convBeli = klikMenu ? Math.round((totalTerjual / klikMenu) * 100) : 0;
  const convRedeem = totalTerjual ? Math.round((totalRedeem / totalTerjual) * 100) : 0;

  const segmen = [
    ['🎓 Mahasiswa', 38 + (seed % 14)],
    ['🎒 Pelajar', 18 + (seed % 8)],
    ['💼 Pekerja', 24 + (seed % 10)],
    ['🙂 Umum', 14 + (seed % 6)],
  ];
  const sumSeg = segmen.reduce((s, x) => s + x[1], 0);
  const jamRamai = [
    ['10.00', 34 + (seed % 15)],
    ['12.00', 78 + (seed % 18)],
    ['15.00', 62 + (seed % 16)],
    ['19.00', 92],
    ['21.00', m.jam.includes('24') || m.jam.includes('23') ? 84 : 51],
  ];

  return `
  <h1 style="font-size:22px;margin-bottom:10px">Analitik Konversi & Promosi — ${escHtml(m.nama)}</h1>
  ${!isPro ? bannerUpgradeMerchantPro('Funnel konversi pelanggan, demografi pengunjung, jam ramai, dan fitur Boost Promosi tersedia di Merchant Pro.') : ''}

  <!-- BOOST PROMOSI & HIGHLIGHT -->
  <div class="card" style="padding:16px;margin-bottom:14px;border:2px solid ${m.boostAktif ? 'var(--b)' : 'var(--line)'}">
    <div class="row sp wrap" style="gap:10px">
      <div class="grow">
        <div class="row wrap" style="gap:6px">
          <b>🚀 Boost Promosi di Home & Explore</b>
          <span class="tag ${m.boostAktif ? 'b' : ''}">${m.boostAktif ? 'Sedang Aktif' : 'Nonaktif'}</span>
        </div>
        <div class="mut" style="margin-top:3px">Prioritaskan ${escHtml(m.nama)} pada feed Popular, Recommended, dan hasil pencarian Explore dengan badge “✨ Promosi”.</div>
      </div>
      <button class="btn ${m.boostAktif ? 's' : 'p'}" onclick="toggleBoostMerchant('${m.id}')">
        ${!isPro ? '🔒 Khusus Merchant Pro' : m.boostAktif ? 'Matikan Boost' : 'Aktifkan Boost Sekarang 🚀'}
      </button>
    </div>
  </div>

  <div class="kpi-grid-4" style="margin-bottom:14px">
    <div class="card stat-card"><div class="mut">Pengunjung Profil (30h)</div><b class="kpi-num">${isPro ? views30h.toLocaleString('id-ID') : '🔒 Pro'}</b></div>
    <div class="card stat-card"><div class="mut">Klik Menu & Voucher</div><b class="kpi-num">${isPro ? klikMenu.toLocaleString('id-ID') : '🔒 Pro'}</b></div>
    <div class="card stat-card"><div class="mut">Omzet Voucher</div><b class="kpi-num">${Rp(omzetVoucher)}</b></div>
    <div class="card stat-card"><div class="mut">Tingkat Redeem</div><b class="kpi-num">${convRedeem}%</b></div>
  </div>

  <!-- FUNNEL KONVERSI PELANGGAN -->
  <div class="card" style="padding:16px;margin-bottom:14px">
    <b>🔄 Funnel Konversi Pelanggan (30 Hari)</b>
    <div class="mut" style="margin-bottom:10px">Angka trafik profil/klik adalah simulasi estimasi lokal, sedangkan transaksi voucher &amp; redeem sinkron dengan aksi di aplikasi.</div>
    ${isPro ? `
      <div class="funnel-list">
        <div class="funnel-step">
          <div class="row sp"><span>1. Pengunjung Profil</span><b>${views30h.toLocaleString('id-ID')} (100%)</b></div>
          <div class="bar"><i style="width:100%"></i></div>
        </div>
        <div class="funnel-step">
          <div class="row sp"><span>2. Klik Daftar Menu & Voucher</span><b>${klikMenu.toLocaleString('id-ID')} (${convMenu}%)</b></div>
          <div class="bar"><i style="width:${Math.min(100, convMenu)}%"></i></div>
        </div>
        <div class="funnel-step">
          <div class="row sp"><span>3. Beli / Klaim Voucher</span><b>${totalTerjual} (${convBeli}% dari klik)</b></div>
          <div class="bar"><i style="width:${Math.max(10, Math.min(100, convBeli))}%"></i></div>
        </div>
        <div class="funnel-step">
          <div class="row sp"><span>4. Redeem QR di Kasir</span><b>${totalRedeem} (${convRedeem}% dari terjual)</b></div>
          <div class="bar"><i style="width:${Math.max(8, Math.min(100, convRedeem))}%"></i></div>
        </div>
      </div>` : `<div class="mut">Upgrade ke Merchant Pro untuk membuka funnel konversi detail.</div>`}
  </div>

  <!-- DEMOGRAFI SEGMEN & JAM RAMAI -->
  <div class="g2" style="margin-bottom:14px">
    <div class="card" style="padding:16px">
      <b>👥 Segmen Pengunjung</b>
      <div style="margin-top:10px">
        ${isPro ? segmen.map(([lbl, v]) => {
          const pct = Math.round((v / sumSeg) * 100);
          return `
          <div style="margin:8px 0">
            <div class="row sp" style="font-size:13px;margin-bottom:3px"><span>${lbl}</span><b>${pct}%</b></div>
            <div class="bar"><i style="width:${pct}%"></i></div>
          </div>`;
        }).join('') : '<div class="mut">Tersedia di Merchant Pro.</div>'}
      </div>
    </div>

    <div class="card" style="padding:16px">
      <b>🕒 Jam Ramai Kunjungan</b>
      <div style="margin-top:10px">
        ${isPro ? jamRamai.map(([jam, pct]) => `
          <div style="margin:8px 0">
            <div class="row sp" style="font-size:13px;margin-bottom:3px"><span>Pukul ${jam}</span><b>${pct}% okupansi</b></div>
            <div class="bar"><i style="width:${pct}%"></i></div>
          </div>`).join('') : '<div class="mut">Tersedia di Merchant Pro.</div>'}
      </div>
    </div>
  </div>

  <!-- PERFORMA MENU -->
  <div class="card" style="padding:16px">
    <b>🍽️ Performa Menu & Minat Pelanggan</b>
    ${m.menu.slice(0, 6).map((mn, i) => {
      const pct = Math.max(25, 92 - i * 11);
      const r = ratingMenu(m, mn.nama);
      return `
      <div style="margin:10px 0">
        <div class="row sp" style="margin-bottom:4px">
          <span>${escHtml(mn.nama)} ${r ? `<span class="mut">(⭐ ${r.rata})</span>` : ''}</span>
          <b>${isPro ? pct + ' klik' : 'Statistik Dasar'}</b>
        </div>
        <div class="bar"><i style="width:${pct}%"></i></div>
      </div>`;
    }).join('')}
    <div class="mut" style="margin-top:10px">Event aktif: ${eList.length} · Total simpan event oleh pengguna: ${eList.reduce((s, e) => s + (e.disimpanAwal || 0), 0)}</div>
  </div>`;
}

/* ---------- 8. MERCHANT SUBSCRIPTION PAGE ---------- */
function mSubscription(isPro) {
  return `
  <h1 style="font-size:22px;margin-bottom:6px">Langganan Bisnis Merchant 👑</h1>
  <p class="mut" style="margin-bottom:14px">Kelola profil dan daftar menu 100% gratis selamanya di Merchant Basic. Upgrade ke Merchant Pro untuk membuka reservasi masuk, analitik konversi, boost promosi, voucher Deals, dan event Calendar.</p>

  <div class="pricing-grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
    ${MEMBERSHIP_MERCHANT.map(p => {
      const aktif = S.merchantSub.tier === p.id;
      return `
      <div class="card pricing-card ${p.id === 'pro' ? 'exclusive' : ''} ${aktif ? 'aktif' : ''}">
        <div class="row sp">
          <b style="font-size:18px">${p.nama}</b>
          ${p.badge ? `<span class="tag p">${p.badge}</span>` : ''}
        </div>
        <div class="harga-paket"><b>${p.hargaTeks}</b> <span class="mut">${p.periode}</span></div>
        <p class="mut" style="margin:6px 0 12px">${p.tagline}</p>
        <ul class="fitur-list">${p.fitur.map(f => `<li><span>✓</span><span>${f}</span></li>`).join('')}</ul>
        <div style="margin-top:auto;padding-top:14px">
          ${aktif
            ? `<button class="btn s w" disabled>✅ Paket Bisnis Aktif</button>`
            : p.id === 'pro'
              ? `<button class="btn p w" onclick="mulaiCheckoutMerchantPro()">Upgrade ke Merchant Pro 🚀</button>
                 <button class="btn s w" style="margin-top:6px;font-size:12px;min-height:36px" onclick="ujiCobaMerchantProDemo('pro')">🧪 Uji Coba Demo Merchant Pro</button>`
              : `<button class="btn s w" onclick="S.merchantSub.tier='basic';tulisLokal('vybite-m-sub',S.merchantSub);R()">Kembali ke Basic</button>`}
        </div>
      </div>`;
    }).join('')}
  </div>

  <h2>Perbandingan Paket Merchant</h2>
  <div class="card" style="overflow-x:auto">
    <table class="tabel-banding">
      <thead><tr><th>Fitur Bisnis</th><th>Merchant Basic</th><th>Merchant Pro</th></tr></thead>
      <tbody>
        ${PERBANDINGAN_MERCHANT.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function mulaiCheckoutMerchantPro() {
  const p = MEMBERSHIP_MERCHANT.find(x => x.id === 'pro');
  S.checkout = { tipe: 'merchantSub', paket: p, metode: 'QRIS' };
  S.checkoutSukses = null;
  go('checkout');
}

function bannerUpgradeMerchantPro(pesan) {
  return `
  <div class="hero" style="padding:14px 16px;margin-bottom:14px">
    <div class="row sp wrap" style="gap:10px">
      <div class="grow">
        <b>👑 Tingkatkan Penjualan dengan Merchant Pro</b>
        <div class="mut-dark">${pesan}</div>
      </div>
      <button class="btn p" style="padding:9px 16px;font-size:12.5px" onclick="S.mTab='subscription';R()">Upgrade Merchant Pro</button>
    </div>
  </div>`;
}
