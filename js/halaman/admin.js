/* =========================================================
   VYBITE - halaman/admin.js
   Admin Dashboard Vybite (Kurasi, Moderasi & Balasan Human CS):
   1. Overview Ekosistem & Promo Banner Home
   2. Kelola Restoran & Menu (Verifikasi Mitra, Layanan Request, Tambah Resto)
   3. Kelola Voucher Deals (Publish/Draft)
   4. Kelola Akun Demo & Tier Membership
   5. Moderasi Ulasan Pelanggan
   6. Tiket Customer Service (Ubah Status & Kirim Balasan Human CS)
   ========================================================= */

function bukaModeAdmin() {
  S.mode = 'user';
  S.adminTab = S.adminTab || 'overview';
  tulisLokal('vybite-mode', 'user');
  go('admin');
}

function adminDashboard() {
  const tab = S.adminTab || 'overview';
  const semua = semuaTempat();
  const vList = semuaVoucher(true);
  const tickets = S.supportTickets || [];
  const openTickets = tickets.filter(t => t.status !== 'Selesai').length;

  const tabs = [
    ['overview', '📊 Ringkasan & Promo'],
    ['places', `🍽️ Restoran (${semua.length})`],
    ['vouchers', `🎟️ Voucher (${vList.length})`],
    ['users', `👥 User & Tier`],
    ['reviews', '⭐ Moderasi Ulasan'],
    ['tickets', `🎧 Tiket CS${openTickets ? ` (${openTickets})` : ''}`],
  ];

  return `
  <div class="merchant-topbar card" style="padding:14px 16px;margin-bottom:10px">
    <div class="row sp wrap" style="gap:10px">
      <div class="row" style="gap:10px">
        <div class="av" style="background:var(--b)">🛠️</div>
        <div>
          <div class="row wrap" style="gap:6px">
            <b>Admin Dashboard Vybite</b>
            <span class="tag b">Mode Pengelola &amp; Kurator (Lokal)</span>
          </div>
          <div class="mut">Kelola restoran, verifikasi mitra, voucher, moderasi ulasan, banner promo &amp; balas tiket CS</div>
        </div>
      </div>
      <div class="row wrap" style="gap:8px">
        <button class="btn s" style="padding:8px 14px;font-size:12.5px" onclick="go('profile')">← Kembali ke Profile</button>
        <button class="btn s" style="padding:8px 14px;font-size:12.5px" onclick="go('home')">🏠 Lihat Home</button>
      </div>
    </div>
  </div>

  <div class="chips m-subnav" style="margin-bottom:14px">
    ${tabs.map(t => `<button class="chip ${tab === t[0] ? 'on' : ''}" onclick="S.adminTab='${t[0]}';R()">${t[1]}</button>`).join('')}
  </div>

  ${tab === 'overview' ? adminOverview(semua, vList, tickets) :
    tab === 'places'   ? adminPlaces(semua) :
    tab === 'vouchers' ? adminVouchers(vList) :
    tab === 'users'    ? adminUsers() :
    tab === 'reviews'  ? adminReviews(semua) :
    adminTickets(tickets)}`;
}

/* ---------- 1. OVERVIEW & BANNER PROMO HOME ---------- */
function adminOverview(semua, vList, tickets) {
  const verified = semua.filter(p => p.sourceType === 'partner_verified').length;
  const demo = semua.length - verified;
  const reservasiSupport = semua.filter(p => p.reservasiTersedia).length;
  const totalUlasan = semua.reduce((s, p) => s + semuaUlasan(p).length, 0);
  const openTickets = tickets.filter(t => t.status !== 'Selesai').length;
  const banner = S.promoBanner || {};

  return `
  <div class="glass" style="padding:10px 14px;margin-bottom:12px;font-size:12.5px">
    ℹ️ <b>Penyimpanan Lokal:</b> Perubahan admin tersimpan di browser ini (<code>localStorage</code>) agar langsung terlihat saat demo di halaman Home, Explore, Deals, dan Help Center.
  </div>

  <div class="kpi-grid-4" style="margin-bottom:14px">
    <div class="card stat-card kpi-highlight">
      <div class="mut">Total Tempat Kuliner</div>
      <b class="kpi-num">${semua.length}</b>
      <div class="kpi-sub">✓ ${verified} Mitra · 🧪 ${demo} Demo</div>
    </div>
    <div class="card stat-card">
      <div class="mut">Support Request &amp; Surprise</div>
      <b class="kpi-num">${reservasiSupport}</b>
      <div class="kpi-sub">Partner reservasi aktif</div>
    </div>
    <div class="card stat-card">
      <div class="mut">Voucher &amp; Event</div>
      <b class="kpi-num">${vList.length} / ${semuaEvent(true).length}</b>
      <div class="kpi-sub">${S.myVouchers.filter(v => v.status === 'active').length} voucher user aktif</div>
    </div>
    <div class="card stat-card">
      <div class="mut">Ulasan &amp; Tiket CS</div>
      <b class="kpi-num">${totalUlasan} / ${tickets.length}</b>
      <div class="kpi-sub">${openTickets} tiket perlu tindak lanjut</div>
    </div>
  </div>

  <div class="card" style="padding:16px;margin-bottom:14px">
    <b>📢 Kelola Banner Promo Membership di Halaman Home</b>
    <div class="mut" style="margin:4px 0 10px">Ubah teks pengumuman promo yang tampil pada halaman utama Vybite.</div>
    <label class="row" style="gap:8px;margin-bottom:10px;cursor:pointer;font-size:13px">
      <input type="checkbox" id="adm-bn-aktif" ${banner.aktif !== false ? 'checked' : ''}>
      <span>Tampilkan Banner Promo di Home</span>
    </label>
    <div class="mut" style="margin-bottom:4px">Judul Banner</div>
    <input class="in" id="adm-bn-judul" value="${escHtml(banner.judul || '')}">
    <div class="mut" style="margin:8px 0 4px">Subjudul Banner</div>
    <input class="in" id="adm-bn-sub" value="${escHtml(banner.sub || '')}">
    <button class="btn w" style="margin-top:10px" onclick="simpanPromoBannerAdmin()">Simpan Banner Promo ✅</button>
  </div>

  <h2>Aksi Cepat Pengelola</h2>
  <div class="g2">
    <div class="card pcard" style="padding:14px" onclick="S.adminTab='places';R()"><b>🍽️ Verifikasi &amp; Tambah Restoran</b><div class="mut">Atur badge Mitra Terverifikasi atau tambah tempat baru</div></div>
    <div class="card pcard" style="padding:14px" onclick="S.adminTab='tickets';R()"><b>🎧 Balas Tiket Human CS (${openTickets} aktif)</b><div class="mut">Balasan otomatis tampil di Help Center pengguna</div></div>
  </div>`;
}

function simpanPromoBannerAdmin() {
  S.promoBanner = {
    aktif: $('#adm-bn-aktif') ? $('#adm-bn-aktif').checked : true,
    judul: ($('#adm-bn-judul') && $('#adm-bn-judul').value.trim()) || 'Buka Unlimited Favorit, Kalender Penuh, Squad Bites & Food Trail',
    sub: ($('#adm-bn-sub') && $('#adm-bn-sub').value.trim()) || 'Nikmati voucher eksklusif dan akses prioritas event kuliner Semarang.',
  };
  tulisLokal('vybite-promo-banner', S.promoBanner);
  toast('Banner Promo Home diperbarui! ✅');
  R();
}

/* ---------- 2. KELOLA RESTORAN & MENU ---------- */
function adminPlaces(semua) {
  const q = (S.adminCari || '').trim().toLowerCase();
  const filtered = semua.filter(p => !q || (p.nama + ' ' + p.alamat + ' ' + (p.area || '') + ' ' + p.jenis).toLowerCase().includes(q));

  return `
  <div class="card" style="padding:16px;margin-bottom:14px">
    <b>+ Tambah Restoran / Cafe Baru ke Katalog Semarang</b>
    <div class="row wrap" style="gap:8px;margin-top:10px">
      <input class="in grow" id="adm-p-nama" placeholder="Nama tempat (mis. Kedai Kopi Simpang)" style="min-width:190px">
      <select class="in" id="adm-p-jenis" style="width:auto">
        ${JENIS_TEMPAT.map(j => `<option value="${j}">${j}</option>`).join('')}
      </select>
      <input class="in" id="adm-p-area" placeholder="Area (mis. Pleburan)" style="width:150px">
    </div>
    <div class="row wrap" style="gap:8px;margin-top:8px">
      <input class="in grow" id="adm-p-alamat" placeholder="Alamat lengkap di Semarang">
      <input class="in" id="adm-p-jam" placeholder="Jam buka" value="10.00–22.00" style="width:140px">
      <input class="in" id="adm-p-min" type="number" placeholder="Harga min" value="18000" style="width:110px">
      <input class="in" id="adm-p-max" type="number" placeholder="Harga max" value="45000" style="width:110px">
    </div>
    <div class="row wrap" style="gap:8px;margin-top:8px">
      <input class="in grow" id="adm-p-menu" placeholder="Menu andalan awal (mis. Kopi Susu Gula Aren)">
      <input class="in" id="adm-p-menu-harga" type="number" placeholder="Harga menu" value="22000" style="width:130px">
      <label class="row" style="gap:6px;font-size:12.5px;cursor:pointer">
        <input type="checkbox" id="adm-p-resv" checked><span>Support Request Reservasi</span>
      </label>
    </div>
    <button class="btn w" style="margin-top:10px" onclick="tambahRestoAdmin()">+ Tambahkan ke Database Vybite</button>
  </div>

  <div class="row wrap" style="gap:8px;margin-bottom:10px">
    <input class="in grow" placeholder="Cari restoran berdasarkan nama, area, atau kategori…" value="${escHtml(S.adminCari)}" oninput="S.adminCari=this.value;R()">
  </div>

  ${filtered.map(p => {
    const isPartner = p.sourceType === 'partner_verified';
    return `
    <div class="card" style="padding:12px 14px;margin-bottom:8px">
      <div class="row sp wrap" style="gap:8px">
        <div class="row" style="gap:10px;min-width:220px;flex:1">
          <div style="width:48px;height:48px;border-radius:12px;overflow:hidden;flex:none">${fotoTempat(p, 0)}</div>
          <div style="min-width:0">
            <div class="row wrap" style="gap:6px">
              <b>${escHtml(p.nama)}</b>
              <span class="tag ${isPartner ? 'b' : ''}">${isPartner ? '✓ Mitra Terverifikasi' : '🧪 Data Demo'}</span>
              ${p.reservasiTersedia ? '<span class="tag y">🎁 Request Aktif</span>' : ''}
            </div>
            <div class="mut" style="font-size:12px">${escHtml(p.jenis)} · ${escHtml(p.area || 'Semarang')} · ${p.menu.length} menu · ⭐ ${hitungSkor(p).rating}</div>
          </div>
        </div>
        <div class="row wrap" style="gap:6px">
          <button class="chip ${isPartner ? 'on' : ''}" onclick="toggleStatusMitraAdmin('${escHtml(p.id)}')">${isPartner ? 'Ubah ke Demo' : '✓ Verifikasi Mitra'}</button>
          <button class="chip ${p.reservasiTersedia ? 'on' : ''}" onclick="toggleReservasiAdmin('${escHtml(p.id)}')">🎁 Reservasi</button>
          <button class="chip" onclick="S.merchantAktifId='${escHtml(p.id)}';S.mode='merchant';S.mTab='menu';tulisLokal('vybite-mode','merchant');tulisLokal('vybite-m-id','${escHtml(p.id)}');go('merchant')">Kelola Menu →</button>
          <button class="chip" onclick="go('place','${escHtml(p.id)}')">Lihat</button>
        </div>
      </div>
    </div>`;
  }).join('')}`;
}

function tambahRestoAdmin() {
  const nama = ($('#adm-p-nama') && $('#adm-p-nama').value || '').trim();
  const jenis = ($('#adm-p-jenis') && $('#adm-p-jenis').value) || 'Cafe';
  const area = ($('#adm-p-area') && $('#adm-p-area').value || '').trim() || 'Semarang Tengah';
  const alamat = ($('#adm-p-alamat') && $('#adm-p-alamat').value || '').trim() || `Jl. ${area}, Semarang`;
  const jam = ($('#adm-p-jam') && $('#adm-p-jam').value || '').trim() || '10.00–22.00';
  const pMin = Math.max(5000, +($('#adm-p-min') && $('#adm-p-min').value) || 18000);
  const pMax = Math.max(pMin, +($('#adm-p-max') && $('#adm-p-max').value) || 45000);
  const menuNama = ($('#adm-p-menu') && $('#adm-p-menu').value || '').trim() || 'Menu Signature';
  const menuHarga = Math.max(5000, +($('#adm-p-menu-harga') && $('#adm-p-menu-harga').value) || pMin);
  const resv = $('#adm-p-resv') ? $('#adm-p-resv').checked : true;

  if (!nama) return toast('Isi nama restoran/cafe terlebih dahulu.');
  const id = 'adm-' + nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18) + '-' + String(Date.now()).slice(-3);
  const fotoSample = jenis === 'Cafe' || jenis === 'Coffee Shop'
    ? ['kopitagram/taman-1.jpg']
    : jenis === 'Street Food'
      ? ['mieayam/depan.jpg']
      : ['katsu/depan.jpg'];

  const entri = {
    ...DASAR_TEMPAT,
    id,
    nama,
    jenis,
    kota: 'Semarang',
    area,
    sourceType: 'partner_verified',
    reservasiTersedia: resv,
    layananReservasi: resv ? ['Reservasi Meja', 'Birthday Surprise', 'Special Occasion'] : [],
    emoji: IKON_JENIS[jenis] || '🍽️',
    rating: 4.6,
    worth: 88,
    harga: [pMin, pMax],
    jarak: '2.1 km',
    jam,
    alamat,
    suasana: 'Nyaman · Bersih',
    deskripsi: `${nama} adalah tambahan kurasi Admin Vybite di area ${area}, Semarang.`,
    foto: fotoSample,
    fotoDetail: fotoSample,
    menu: [{ nama: menuNama, harga: menuHarga, tipe: jenis === 'Coffee Shop' ? 'minuman' : 'makanan', foto: fotoSample[0], emoji: IKON_JENIS[jenis] || '🍴' }],
    koordinat: { lat: -6.990 + (Math.random() - 0.5) * 0.03, lng: 110.420 + (Math.random() - 0.5) * 0.03 },
    skor: [88, 86, 89, 87, 86, 88],
    rasa: ['gurih', 'manis'],
    asal: ['nusantara'],
    kategori: [jenis === 'Cafe' || jenis === 'Coffee Shop' ? 'nongkrong' : 'berat'],
    mood: ['friends', 'comfort'],
    fasilitas: ['Wi-Fi', 'Parkir', 'Halal'],
    link: {},
    ulasan: [{ user: 'Kurator Vybite', bintang: 5, waktu: 'Baru saja', teks: 'Tempat nyaman dengan sajian konsisten!' }],
  };

  if (!Array.isArray(S.customPlaces)) S.customPlaces = [];
  S.customPlaces.unshift(entri);
  tulisLokal('vybite-admin-places', S.customPlaces);
  toast(`${nama} berhasil ditambahkan ke database Vybite! ✅`);
  R();
}

function toggleStatusMitraAdmin(id) {
  const p = dapatTempat(id);
  if (!p) return;
  const baru = p.sourceType === 'partner_verified' ? 'demo_sample' : 'partner_verified';
  S.merchantProfilCustom[id] = { ...(S.merchantProfilCustom[id] || {}), sourceType: baru };
  tulisLokal('vybite-m-profil', S.merchantProfilCustom);
  toast(baru === 'partner_verified' ? `${p.nama} ditandai ✓ Mitra Terverifikasi` : `${p.nama} ditandai 🧪 Data Demo`);
  R();
}

function toggleReservasiAdmin(id) {
  const p = dapatTempat(id);
  if (!p) return;
  const aktif = !p.reservasiTersedia;
  S.merchantProfilCustom[id] = {
    ...(S.merchantProfilCustom[id] || {}),
    reservasiTersedia: aktif,
    layananReservasi: aktif && !(p.layananReservasi && p.layananReservasi.length) ? ['Reservasi Meja', 'Birthday Surprise'] : p.layananReservasi,
  };
  tulisLokal('vybite-m-profil', S.merchantProfilCustom);
  toast(aktif ? `Layanan Request Reservasi diaktifkan untuk ${p.nama}` : `Request Reservasi dinonaktifkan untuk ${p.nama}`);
  R();
}

/* ---------- 3. KELOLA VOUCHER DEALS ---------- */
function adminVouchers(vList) {
  return `
  <h2 style="margin-top:0">Semua Voucher di Platform (${vList.length})</h2>
  <p class="mut" style="margin-bottom:12px">Admin dapat mempublikasikan atau menjeda voucher dari seluruh merchant.</p>
  ${vList.map(v => {
    const m = dapatTempat(v.merchantId);
    const tayang = v.published !== false;
    return `
    <div class="card row sp wrap" style="padding:12px 14px;margin-bottom:8px;gap:10px">
      <div style="min-width:200px;flex:1">
        <div class="row wrap" style="gap:6px">
          <b>${escHtml(v.judul)}</b>
          <span class="tag ${tayang ? 'y' : ''}">${tayang ? 'Tayang' : 'Dijeda'}</span>
          <span class="tag">${escHtml(namaTier(v.tierMinimum || 'basic'))}</span>
        </div>
        <div class="mut" style="font-size:12px">🏪 ${m ? escHtml(m.nama) : escHtml(v.merchantId)} · ${v.hargaVoucher === 0 ? 'GRATIS' : Rp(v.hargaVoucher)} · Terjual ${v.terjual}/${v.kuota}</div>
      </div>
      <div class="row" style="gap:6px">
        <button class="chip" onclick="togglePublishVoucher('${escHtml(v.id)}')">${tayang ? 'Jeda' : 'Aktifkan'}</button>
        <button class="chip" onclick="go('voucherDetail','${escHtml(v.id)}')">Lihat</button>
      </div>
    </div>`;
  }).join('')}`;
}

/* ---------- 4. KELOLA USER & MEMBERSHIP DEMO ---------- */
function adminUsers() {
  return `
  <div class="card" style="padding:16px;margin-bottom:14px">
    <b>Kontrol Paket Demo Aktif Saat Ini</b>
    <div class="mut" style="margin:4px 0 10px">Ubah paket user aktif atau paket merchant untuk menguji seluruh skenario prototipe tanpa biaya.</div>
    <div class="row wrap" style="gap:8px">
      <button class="chip ${tierUser() === 'basic' ? 'on' : ''}" onclick="ujiCobaPaketDemo('basic')">User Basic</button>
      <button class="chip ${tierUser() === 'standard' ? 'on' : ''}" onclick="ujiCobaPaketDemo('standard')">User Standard</button>
      <button class="chip ${tierUser() === 'premium' ? 'on' : ''}" onclick="ujiCobaPaketDemo('premium')">👑 User Premium</button>
      <button class="chip ${S.merchantSub.tier === 'basic' ? 'on' : ''}" onclick="ujiCobaMerchantProDemo('basic')">Merchant Basic</button>
      <button class="chip ${S.merchantSub.tier === 'pro' ? 'on' : ''}" onclick="ujiCobaMerchantProDemo('pro')">🏪 Merchant Pro</button>
    </div>
  </div>

  <h2>Daftar Akun Demo Terdaftar (${(S.usersRegistered || []).length})</h2>
  ${(S.usersRegistered || []).map(u => `
    <div class="card row sp wrap" style="padding:12px 14px;margin-bottom:8px;gap:10px">
      <div>
        <div class="row wrap" style="gap:6px">
          <b>${escHtml(u.nama)}</b>
          <span class="tag ${u.role === 'admin' ? 'b' : u.role === 'merchant' ? 'y' : 'p'}">${escHtml(u.role.toUpperCase())}</span>
          <span class="tag">${escHtml(namaTier(u.tier || 'basic'))}</span>
        </div>
        <div class="mut" style="font-size:12px">@${escHtml(u.username || (u.email ? u.email.split('@')[0] : 'user'))}${u.telepon ? ' · 📞 ' + escHtml(u.telepon) : ''}${u.email ? ' · ' + escHtml(u.email) : ''} · ${escHtml(NAMA_AKUN[u.kat] || 'Umum')}${u.detail ? ' · ' + escHtml(u.detail) : ''}</div>
      </div>
      <button class="btn s" style="padding:7px 12px;font-size:12px;min-height:34px" onclick="masukSebagaiAkunDemo('${escHtml(u.id)}')">Gunakan Akun Ini</button>
    </div>`).join('')}`;
}

/* ---------- 5. MODERASI ULASAN ---------- */
function adminReviews(semua) {
  const rows = [];
  semua.forEach(p => {
    const gabung = [...ulasanUser(p.id), ...(p.ulasan || [])];
    const hiddenSet = new Set((S.moderatedReviews && S.moderatedReviews[p.id]) || []);
    gabung.forEach((u, idx) => {
      rows.push({ tempatId: p.id, tempatNama: p.nama, idx, u, hidden: hiddenSet.has(idx) });
    });
  });

  return `
  <h2 style="margin-top:0">Moderasi Ulasan Pelanggan (${rows.length})</h2>
  <p class="mut" style="margin-bottom:12px">Sembunyikan ulasan spam/tidak pantas atau tampilkan kembali secara instan.</p>
  ${rows.slice(0, 35).map(r => `
    <div class="card row sp wrap" style="padding:12px 14px;margin-bottom:8px;gap:10px;opacity:${r.hidden ? 0.6 : 1}">
      <div class="grow" style="min-width:210px">
        <div class="row wrap" style="gap:6px">
          <b>${escHtml(r.u.user)}</b>
          <span>${'⭐'.repeat(r.u.bintang || 5)}</span>
          <span class="mut">di <b>${escHtml(r.tempatNama)}</b></span>
          ${r.hidden ? '<span class="tag">Disembunyikan Admin</span>' : ''}
        </div>
        ${r.u.teks ? `<div style="font-size:13px;margin-top:4px">${escHtml(r.u.teks)}</div>` : ''}
      </div>
      <button class="chip ${r.hidden ? 'on' : ''}" onclick="toggleModerasiUlasan('${escHtml(r.tempatId)}',${r.idx})">
        ${r.hidden ? 'Tampilkan Kembali' : '🚫 Sembunyikan'}
      </button>
    </div>`).join('')}`;
}

function toggleModerasiUlasan(tempatId, idx) {
  if (!S.moderatedReviews) S.moderatedReviews = {};
  const arr = new Set(S.moderatedReviews[tempatId] || []);
  arr.has(idx) ? arr.delete(idx) : arr.add(idx);
  S.moderatedReviews[tempatId] = [...arr];
  tulisLokal('vybite-admin-rev-hide', S.moderatedReviews);
  toast(arr.has(idx) ? 'Ulasan disembunyikan oleh moderator 🚫' : 'Ulasan ditampilkan kembali ✅');
  R();
}

/* ---------- 6. TIKET CUSTOMER SERVICE & BALASAN HUMAN CS ---------- */
function adminTickets(tickets) {
  return `
  <h2 style="margin-top:0">Antrean Tiket Human CS (${tickets.length})</h2>
  <p class="mut" style="margin-bottom:12px">Balasan yang dikirim dari sini langsung tampil di halaman Help Center → Tiket Human CS pengguna.</p>
  ${tickets.map(t => `
    <div class="card" style="padding:14px 16px;margin-bottom:10px">
      <div class="row sp wrap" style="gap:8px">
        <div>
          <div class="row wrap" style="gap:6px">
            <b>${escHtml(t.id)} — ${escHtml(t.subjek)}</b>
            <span class="tag">${escHtml(t.kategori)}</span>
          </div>
          <div class="mut" style="font-size:12px">Dari ${escHtml(t.namaPengirim)} (${escHtml(t.kontak)}) · ${escHtml(t.dibuatPada)}</div>
        </div>
        <select class="in" style="width:auto;padding:7px 12px;font-size:12px" onchange="ubahStatusTiketAdmin('${escHtml(t.id)}',this.value)">
          ${['Menunggu Balasan', 'Diproses', 'Selesai'].map(st => `<option value="${st}" ${t.status === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
      </div>
      <div class="glass" style="padding:10px 12px;margin:8px 0;font-size:13px">${escHtml(t.deskripsi)}</div>
      ${(t.balasan || []).map(b => `
        <div style="padding:8px 10px;border-radius:10px;margin-bottom:6px;background:var(--surface-soft);font-size:12.5px">
          <b>${escHtml(b.dari)}</b> <span class="mut">(${escHtml(b.waktu)})</span>: ${escHtml(b.pesan)}
        </div>`).join('')}
      <div class="row" style="gap:8px;margin-top:8px">
        <input class="in grow" id="adm-tk-rep-${escHtml(t.id)}" placeholder="Tulis balasan resmi Human CS untuk ${escHtml(t.namaPengirim)}…">
        <button class="btn b" style="padding:8px 14px;font-size:12.5px" onclick="balasTiketAdmin('${escHtml(t.id)}')">Kirim Balasan ✓</button>
      </div>
    </div>`).join('') || '<div class="card mut" style="padding:18px;text-align:center">Belum ada tiket CS masuk.</div>'}`;
}

function ubahStatusTiketAdmin(id, statusBaru) {
  const t = (S.supportTickets || []).find(x => x.id === id);
  if (!t) return;
  t.status = statusBaru;
  tulisLokal('vybite-cs-tickets', S.supportTickets);
  toast(`Status tiket ${id} diubah ke ${statusBaru} ✅`);
  R();
}

function balasTiketAdmin(id) {
  const inp = $('#adm-tk-rep-' + id);
  const pesan = (inp && inp.value || '').trim();
  if (!pesan) return toast('Isi balasan terlebih dahulu.');
  const t = (S.supportTickets || []).find(x => x.id === id);
  if (!t) return;
  if (!Array.isArray(t.balasan)) t.balasan = [];
  t.balasan.push({
    dari: 'Admin / Human CS',
    waktu: `${tanggalIdSekarang()}, ${waktuSekarang()}`,
    pesan,
  });
  if (t.status === 'Menunggu Balasan') t.status = 'Diproses';
  tulisLokal('vybite-cs-tickets', S.supportTickets);
  toast(`Balasan resmi untuk ${id} terkirim ke Help Center! 🎧`);
  R();
}
