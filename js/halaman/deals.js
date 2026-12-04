/* =========================================================
   VYBITE - halaman/deals.js
   1. deals()         = Vybite Deals Marketplace (ala TikTok Shop)
   2. voucherDetail() = Halaman Detail Voucher
   3. myVouchers()    = My Vouchers (Active, Used, Expired) + QR Code & Redeem
   ========================================================= */

const TAB_DEALS = [
  ['all', '🔥 Semua Deals'],
  ['bestseller', '⭐ Best Seller'],
  ['makanan', '🍽️ Makanan'],
  ['minuman', '🥤 Minuman'],
  ['paket', '🍱 Paket & Dessert'],
  ['promo', '⚡ Promo & Diskon'],
  ['pelajar', '🎓 Pelajar / Mahasiswa'],
  ['exclusive', '👑 Exclusive'],
];

function deals() {
  const semua = semuaVoucher();
  const mList = semuaTempat();
  const q = (S.dealCari || '').trim().toLowerCase();

  // Filter berdasarkan tab, pencarian, dan merchant
  const daftar = semua.filter(v => {
    const m = dapatTempat(v.merchantId);
    if (S.dealMerchant === 'near' && m && jarakAngka(m) > 5) return false;
    if (S.dealMerchant !== 'Semua' && S.dealMerchant !== 'near' && v.merchantId !== S.dealMerchant) return false;
    if (q && !(v.judul + ' ' + v.menuNama + ' ' + (m ? m.nama : '') + ' ' + v.jenis).toLowerCase().includes(q)) return false;

    if (S.dealTab === 'all') return true;
    if (S.dealTab === 'bestseller') return v.label === 'Best Seller' || v.terjual >= 40;
    if (S.dealTab === 'makanan') return v.jenis === 'Voucher Menu Makanan';
    if (S.dealTab === 'minuman') return v.jenis === 'Voucher Minuman';
    if (S.dealTab === 'paket') return v.jenis === 'Paket Makanan & Minuman' || v.jenis === 'Voucher Dessert';
    if (S.dealTab === 'promo') return ['Buy 1 Get 1', 'Diskon Persentase', 'Potongan Harga', 'Cashback', 'Special Event Voucher'].includes(v.jenis);
    if (S.dealTab === 'pelajar') return v.gratisPelajar || v.untukAkun === 'mhs' || v.untukAkun === 'plj';
    if (S.dealTab === 'exclusive') return v.tierMinimum === 'standard' || v.tierMinimum === 'premium' || v.label.includes('Exclusive') || v.label.includes('Flash');
    return true;
  });

  const featured = semua.slice(0, 3);

  return `
  ${judulVibi('Vybite Deals 🎟️', 'expr-cool', UCAPAN_VIBI.deals)}

  <!-- STATUS AKUN & AKSES MEMBERSHIP -->
  <div class="glass row sp wrap" style="padding:10px 14px;margin:10px 0;gap:8px">
    <div class="row" style="gap:8px">
      <span>👑</span>
      <div>
        <b>Paket ${namaTier(tierUser())} · Akun ${NAMA_AKUN[S.kat] || 'Umum'}</b>
        <div class="mut">${punyaAkses('premium') ? 'Semua voucher VIP & Early Access terbuka' : punyaAkses('standard') ? 'Voucher Member & Flash Deals terbuka' : 'Voucher umum & pelajar/mahasiswa gratis bisa langsung diklaim'}</div>
      </div>
    </div>
    <div class="row" style="gap:6px">
      <button class="chip" onclick="go('myVouchers')">🎫 My Vouchers (${S.myVouchers.filter(x => x.status === 'active').length})</button>
      ${!punyaAkses('premium') ? `<button class="btn" style="padding:7px 14px;font-size:12px" onclick="go('membership')">Upgrade</button>` : ''}
    </div>
  </div>

  <!-- FEATURED DEALS SLIDER -->
  <h2>✨ Featured Deals</h2>
  <div class="hs" style="margin-bottom:10px">
    ${featured.map(v => kartuVoucherMarket(v, true)).join('')}
  </div>

  <!-- SEARCH & FILTER MERCHANT -->
  <div class="row wrap" style="gap:8px;margin:12px 0 8px">
    <input class="in grow" placeholder="Cari menu voucher (Matcha, Croffle, Katsu, Steak…)" value="${S.dealCari}"
           oninput="S.dealCari=this.value;R()">
    <select class="in" style="width:auto;min-width:160px;padding:10px 14px" onchange="S.dealMerchant=this.value;R()">
      <option value="Semua" ${S.dealMerchant === 'Semua' ? 'selected' : ''}>🏪 Semua Merchant</option>
      <option value="near" ${S.dealMerchant === 'near' ? 'selected' : ''}>📍 Merchant Terdekat (≤5 km)</option>
      ${mList.map(m => `<option value="${m.id}" ${S.dealMerchant === m.id ? 'selected' : ''}>${m.nama}</option>`).join('')}
    </select>
  </div>

  ${barisChip(TAB_DEALS, S.dealTab, 'setDealTab')}

  <h2>Katalog Voucher (${daftar.length})</h2>
  <div class="deals-grid">
    ${daftar.map(v => kartuVoucherMarket(v)).join('') || `
      <div class="card" style="padding:24px;text-align:center;grid-column:1/-1">
        ${vibi('expr-curious', 110, 'tengah')}
        <b>Voucher tidak ditemukan</b>
        <div class="mut" style="margin:6px 0 12px">Coba kata kunci atau kategori lain ya.</div>
        <button class="btn s" onclick="S.dealTab='all';S.dealCari='';S.dealMerchant='Semua';R()">Reset Filter</button>
      </div>`}
  </div>`;
}

function kartuVoucherMarket(v, kompak = false) {
  const m = dapatTempat(v.merchantId);
  const cek = bisaBeliVoucher(v);
  const hemat = v.hargaNormal > v.hargaVoucher ? Math.round((1 - v.hargaVoucher / v.hargaNormal) * 100) : 0;

  return `
  <div class="card pcard vcard ${kompak ? 'kompak' : ''}" onclick="bukaDetailVoucher('${v.id}')">
    <div class="vcard-img">
      <img src="${FOTO}${v.foto}" alt="${v.menuNama}" loading="lazy" onerror="this.style.display='none'">
      <span class="tag ${v.label.includes('Exclusive') || v.label.includes('Flash') ? 'p' : 'y'} vcard-badge">${v.label}</span>
      ${hemat > 0 ? `<span class="vcard-disc">-${hemat}%</span>` : ''}
    </div>
    <div class="vcard-body">
      <div class="mut" style="font-size:11px">${v.jenis}</div>
      <b class="vcard-title">${v.judul}</b>
      <div class="mut" style="font-size:12px">🏪 ${m ? m.nama : v.merchantId}</div>
      <div class="mut" style="font-size:11px">📍 ${m ? teksJarak(m) + ' · ' + m.alamat.split(',')[0] : ''}</div>
      <div class="vcard-foot">
        <div class="row sp">
          <div>
            <b class="vcard-price">${v.hargaVoucher === 0 ? 'GRATIS' : Rp(v.hargaVoucher)}</b>
            ${v.hargaNormal > v.hargaVoucher ? `<span class="mut" style="text-decoration:line-through;font-size:11px;margin-left:4px">${Rp(v.hargaNormal)}</span>` : ''}
          </div>
        </div>
        <div class="mut" style="font-size:11px;margin-top:2px">Berlaku s.d. ${v.berlakuSampai}</div>
        <button class="btn ${cek.ok ? '' : 's'} w" style="padding:8px 10px;min-height:36px;font-size:12.5px;margin-top:8px"
                onclick="event.stopPropagation();aksiCepatVoucher('${v.id}')">
          ${!cek.ok ? '🔒 ' + cek.alasan : v.hargaVoucher === 0 ? 'Klaim Gratis' : 'Beli Voucher'}
        </button>
      </div>
    </div>
  </div>`;
}

const setDealTab = t => { S.dealTab = t; R(); };

function bukaDetailVoucher(id) {
  const v = semuaVoucher(true).find(x => x.id === id);
  if (v) v.dilihat = (v.dilihat || 0) + 1;
  go('voucherDetail', id);
}

function aksiCepatVoucher(id) {
  bukaDetailVoucher(id);
}

/* ---------- VOUCHER DETAIL PAGE ---------- */
function voucherDetail() {
  const v = semuaVoucher(true).find(x => x.id === S.arg);
  if (!v) return `${headerHalaman('Detail Voucher', 'deals')}<div class="card" style="padding:20px">Voucher tidak ditemukan.</div>`;
  const m = dapatTempat(v.merchantId);
  const cek = bisaBeliVoucher(v);
  const sisa = Math.max(0, v.kuota - v.terjual);
  const hemat = v.hargaNormal > v.hargaVoucher ? Math.round((1 - v.hargaVoucher / v.hargaNormal) * 100) : 0;

  return `
  ${headerHalaman('Detail Voucher 🎟️', 'deals')}

  <div class="card" style="overflow:hidden;margin-bottom:14px">
    <div style="height:240px;position:relative;background:var(--surface-soft)">
      <img src="${FOTO}${v.foto}" alt="${v.menuNama}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none'">
      <div style="position:absolute;left:12px;top:12px;display:flex;gap:6px">
        <span class="tag y">${v.label}</span>
        ${hemat ? `<span class="tag p">Hemat ${hemat}%</span>` : ''}
      </div>
    </div>

    <div style="padding:18px">
      <div class="mut">${v.jenis} · Menu: <b>${v.menuNama}</b></div>
      <h1 style="font-size:22px;margin-top:4px">${v.judul}</h1>

      <div class="row" style="margin:10px 0;gap:10px">
        <b style="font-size:24px">${v.hargaVoucher === 0 ? 'GRATIS (Rp0)' : Rp(v.hargaVoucher)}</b>
        ${v.hargaNormal > v.hargaVoucher ? `<span class="mut" style="text-decoration:line-through;font-size:15px">${Rp(v.hargaNormal)}</span>` : ''}
      </div>

      <p>${v.deskripsi}</p>

      <div class="glass" style="padding:12px 14px;margin:12px 0">
        <div class="mut">🏪 Merchant: <b style="color:var(--ink);cursor:pointer;text-decoration:underline" onclick="go('place','${v.merchantId}')">${m ? m.nama : v.merchantId}</b></div>
        <div class="mut" style="margin-top:4px">📍 Lokasi: ${m ? m.alamat + ' (' + teksJarak(m) + ')' : '-'}</div>
        <div class="mut" style="margin-top:4px">📅 Masa Berlaku: <b>${v.berlakuSampai}</b> · Kuota tersisa: <b>${sisa} / ${v.kuota}</b></div>
        ${v.minTransaksi ? `<div class="mut" style="margin-top:4px">💳 Min. Transaksi: ${Rp(v.minTransaksi)}</div>` : ''}
      </div>

      ${!cek.ok && cek.butuhMembership ? bannerKunciMembership(cek.butuhMembership, `Voucher ini khusus member ${namaTier(cek.butuhMembership)}.`) : ''}

      <button class="btn ${cek.ok ? '' : 's'} w" onclick="mulaiBeliVoucher('${v.id}')">
        ${cek.ok ? (v.hargaVoucher === 0 ? 'Klaim Voucher Gratis Sekarang 🎁' : 'Beli Voucher Sekarang 💳') : '🔒 ' + cek.alasan}
      </button>
    </div>
  </div>

  <h2>Syarat & Ketentuan</h2>
  <div class="card" style="padding:14px;margin-bottom:12px"><p>${v.syarat}</p></div>

  <h2>Cara Redeem</h2>
  <div class="card" style="padding:14px"><p>${v.caraRedeem}</p></div>`;
}

function mulaiBeliVoucher(id) {
  const v = semuaVoucher(true).find(x => x.id === id);
  if (!v) return;
  const cek = bisaBeliVoucher(v);
  if (!cek.ok) {
    toast(cek.alasan);
    if (cek.butuhMembership) go('membership');
    return;
  }
  S.checkout = {
    tipe: 'voucher',
    voucher: v,
    metode: v.hargaVoucher === 0 ? 'Klaim Gratis' : 'QRIS',
  };
  S.checkoutSukses = null;
  go('checkout');
}

/* ---------- MY VOUCHERS & QR CODE REDEMPTION ---------- */
function myVouchers() {
  const aktifCount = S.myVouchers.filter(v => v.status === 'active').length;
  const usedCount = S.myVouchers.filter(v => v.status === 'used').length;
  const expCount = S.myVouchers.filter(v => v.status === 'expired').length;
  const daftar = S.myVouchers.filter(v => v.status === S.myVoucherTab);
  const modalVoucher = S.qrModalKode ? S.myVouchers.find(v => v.kodeUnik === S.qrModalKode) : null;

  return `
  ${headerHalaman('My Vouchers 🎫', 'profile')}

  <div class="chips" style="margin-bottom:12px">
    <button class="chip ${S.myVoucherTab === 'active' ? 'on' : ''}" onclick="S.myVoucherTab='active';R()">✅ Active (${aktifCount})</button>
    <button class="chip ${S.myVoucherTab === 'used' ? 'on' : ''}" onclick="S.myVoucherTab='used';R()">🧾 Used (${usedCount})</button>
    <button class="chip ${S.myVoucherTab === 'expired' ? 'on' : ''}" onclick="S.myVoucherTab='expired';R()">⌛ Expired (${expCount})</button>
  </div>

  ${daftar.map(ov => {
    const m = dapatTempat(ov.merchantId);
    return `
    <div class="card row wrap" style="padding:12px;margin-bottom:10px;gap:12px">
      <img src="${FOTO}${ov.foto}" alt="${ov.menuNama}" style="width:74px;height:74px;border-radius:16px;object-fit:cover;flex:none" onerror="this.style.display='none'">
      <div class="grow" style="min-width:180px">
        <div class="row sp">
          <b>${ov.menuNama}</b>
          <span class="tag ${ov.status === 'active' ? 'y' : ov.status === 'used' ? 'b' : ''}">
            ${ov.status === 'active' ? 'Aktif' : ov.status === 'used' ? 'Sudah Dipakai' : 'Kedaluwarsa'}
          </span>
        </div>
        <div class="mut">🏪 ${m ? m.nama : ov.merchantId} · ${ov.hargaBayar === 0 ? 'Gratis' : Rp(ov.hargaBayar)}</div>
        <div class="mut" style="font-size:11.5px">Kode: <b>${ov.kodeUnik}</b> · Berlaku s.d. ${ov.berlakuSampai}</div>
        ${ov.waktuRedeem ? `<div class="mut" style="font-size:11px">Diredeem pada ${ov.waktuRedeem}</div>` : ''}
      </div>
      ${ov.status === 'active' ? `
        <button class="btn" style="padding:9px 14px;font-size:12.5px" onclick="S.qrModalKode='${ov.kodeUnik}';R()">📱 Lihat QR Code</button>` : ''}
    </div>`;
  }).join('') || `
    <div class="card" style="padding:24px;text-align:center">
      ${vibi('pose-boba', 120, 'tengah')}
      <b>Belum ada voucher di tab ${S.myVoucherTab}</b>
      <div class="mut" style="margin:6px 0 12px">Yuk cari promo makanan & minuman menarik di Vybite Deals!</div>
      <button class="btn" onclick="go('deals')">Jelajahi Vybite Deals</button>
    </div>`}

  <!-- MODAL QR CODE & SIMULASI REDEEM MERCHANT -->
  ${modalVoucher ? renderModalQr(modalVoucher) : ''}`;
}

function renderModalQr(ov) {
  const m = dapatTempat(ov.merchantId);
  const sudahDipakai = ov.status !== 'active';

  return `
  <div class="modal-overlay" onclick="S.qrModalKode=null;R()">
    <div class="card modal-sheet" onclick="event.stopPropagation()">
      <div class="row sp" style="margin-bottom:10px">
        <b>QR Code Voucher</b>
        <button class="back glass" style="width:34px;height:34px" onclick="S.qrModalKode=null;R()">✕</button>
      </div>

      <div style="text-align:center">
        ${buatQrSvg(ov.kodeUnik, 184)}
        <div style="margin-top:8px;font-weight:800;font-size:18px;letter-spacing:1.2px">${ov.kodeUnik}</div>
        <span class="tag ${sudahDipakai ? 'p' : 'y'}" style="margin-top:4px">
          ${sudahDipakai ? '✓ Sudah Diredeem (' + ov.waktuRedeem + ')' : 'Siap Ditukarkan'}
        </span>
      </div>

      <div class="glass" style="padding:12px;margin:12px 0;font-size:13px">
        <div><b>Menu:</b> ${ov.menuNama}</div>
        <div><b>Merchant:</b> ${m ? m.nama : ov.merchantId}</div>
        <div><b>Harga Voucher:</b> ${ov.hargaBayar === 0 ? 'GRATIS' : Rp(ov.hargaBayar)}</div>
        <div><b>Tanggal Beli:</b> ${ov.tanggalBeli}</div>
        <div><b>Masa Berlaku:</b> ${ov.berlakuSampai}</div>
        <div class="mut" style="margin-top:6px"><b>Petunjuk Redeem:</b> ${ov.caraRedeem}</div>
      </div>

      ${!sudahDipakai ? `
        <div class="card" style="padding:12px;background:var(--bg)">
          <b style="font-size:13px">Simulasi Verifikasi Merchant</b>
          <div class="mut" style="margin:3px 0 8px">Tunjukkan QR di atas ke kasir. Merchant menekan tombol di bawah untuk menyelesaikan redeem (voucher tidak dapat dipakai 2x).</div>
          <button class="btn b w" onclick="konfirmasiRedeemVoucher('${ov.kodeUnik}')">✅ Konfirmasi Redeem Merchant</button>
        </div>` : `
        <button class="btn s w" onclick="S.qrModalKode=null;R()">Tutup</button>`}
    </div>
  </div>`;
}

function konfirmasiRedeemVoucher(kode) {
  const ov = S.myVouchers.find(v => v.kodeUnik === kode);
  if (!ov) return toast('Kode voucher tidak ditemukan');
  if (ov.status !== 'active') return toast('Voucher ini sudah digunakan atau kedaluwarsa!');

  const now = new Date();
  const jam = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  ov.status = 'used';
  ov.waktuRedeem = `04 Des 2026, ${jam}`;
  tulisLokal('vybite-my-vouchers', S.myVouchers);

  // Update statistik redeem pada voucher
  const target = S.customVouchers.find(x => x.id === ov.voucherId) || VOUCHER_AWAL.find(x => x.id === ov.voucherId);
  if (target) target.diredeem = (target.diredeem || 0) + 1;
  tulisLokal('vybite-m-vouchers', S.customVouchers);

  toast('Redeem berhasil! Status voucher berubah menjadi Used ✅');
  R();
}
