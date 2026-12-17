/* =========================================================
   VYBITE - halaman/membership.js
   Halaman Membership Pengguna (Basic, Standard, Premium),
   tabel perbandingan fitur, simulasi checkout & upgrade,
   serta riwayat langganan.
   ========================================================= */

const METODE_BAYAR = [
  ['QRIS', '📱 QRIS (Instan)'],
  ['GoPay', '💚 GoPay'],
  ['OVO / DANA', '💙 DANA / OVO'],
  ['VA BCA', '🏦 Virtual Account BCA'],
  ['Kartu', '💳 Kartu Debit / Kredit'],
];

function membership() {
  const m = S.membership;
  const paketAktif = MEMBERSHIP_USER.find(p => p.id === m.tier) || MEMBERSHIP_USER[0];

  return `
  ${headerHalaman('Vybite Membership 👑', 'profile')}

  <div class="hero" style="margin-bottom:16px">
    <div class="row sp wrap" style="gap:12px">
      <div class="grow">
        <span class="tag p">Status Aktif: ${paketAktif.nama}</span>
        <h1 style="margin-top:8px">Upgrade Pengalaman Kulinermu</h1>
        <div class="mut-dark" style="margin-top:4px">
          Periode aktif: <b>${m.aktifSampai}</b> · ${paketAktif.tagline}
        </div>
      </div>
      ${vibi('expr-cool', 100)}
    </div>
  </div>

  <!-- AKSES UJI COBA DEMO GRATIS (TANPA TRANSAKSI UANG ASLI) -->
  <div class="glass row sp wrap" style="padding:12px 16px;margin-bottom:14px;gap:10px">
    <div class="grow" style="min-width:220px">
      <b>🧪 Uji Coba Demo Semua Paket (Gratis Rp0)</b>
      <div class="mut">Ingin langsung mencoba fitur Standard &amp; Premium seperti Request Reservasi, Food Trail, dan Kontekstual? Aktifkan instan di mode demo tanpa biaya.</div>
    </div>
    <div class="row wrap" style="gap:6px">
      <button class="chip ${m.tier === 'basic' ? 'on' : ''}" onclick="ujiCobaPaketDemo('basic')">Basic</button>
      <button class="chip ${m.tier === 'standard' ? 'on' : ''}" onclick="ujiCobaPaketDemo('standard')">Standard Demo</button>
      <button class="chip ${m.tier === 'premium' ? 'on' : ''}" onclick="ujiCobaPaketDemo('premium')">👑 Premium Demo</button>
    </div>
  </div>

  <!-- 3 PRICING CARDS -->
  <h2>Pilih Paket Langganan</h2>
  <div class="pricing-grid">
    ${MEMBERSHIP_USER.map(p => {
      const sedangAktif = m.tier === p.id;
      const lebihRendah = URUTAN_TIER[p.id] < URUTAN_TIER[m.tier];
      return `
      <div class="card pricing-card ${p.id === 'standard' ? 'popular' : ''} ${p.id === 'premium' ? 'exclusive' : ''} ${sedangAktif ? 'aktif' : ''}">
        <div class="row sp" style="margin-bottom:6px">
          <b style="font-size:18px">${p.nama}</b>
          ${p.badge ? `<span class="tag ${p.id === 'premium' ? 'p' : 'y'}">${p.badge}</span>` : ''}
        </div>
        <div class="harga-paket">
          <b>${p.hargaTeks}</b>
          <span class="mut">${p.periode}</span>
        </div>
        <p class="mut" style="margin:6px 0 12px">${p.tagline}</p>

        <ul class="fitur-list">
          ${p.fitur.map(f => `<li><span>✓</span><span>${f}</span></li>`).join('')}
        </ul>

        <div style="margin-top:auto;padding-top:14px">
          ${sedangAktif
            ? `<button class="btn s w" disabled>✅ Paket Aktif Saat Ini</button>`
            : lebihRendah
              ? `<button class="btn s w" onclick="pilihPaketGratis('${p.id}')">Kembali ke ${p.nama}</button>`
              : `<button class="btn ${p.id === 'premium' ? 'p' : ''} w" onclick="mulaiCheckoutMembership('${p.id}')">Upgrade Sekarang</button>
                 <button class="btn s w" style="margin-top:6px;font-size:12px;min-height:36px" onclick="ujiCobaPaketDemo('${p.id}')">🧪 Uji Coba Demo Gratis</button>`}
        </div>
      </div>`;
    }).join('')}
  </div>

  <!-- PERBANDINGAN FITUR -->
  <h2>Perbandingan Fitur Lengkap</h2>
  <div class="card" style="overflow-x:auto">
    <table class="tabel-banding">
      <thead>
        <tr>
          <th>Fitur</th>
          <th>Basic</th>
          <th>Standard</th>
          <th>Premium</th>
        </tr>
      </thead>
      <tbody>
        ${PERBANDINGAN_MEMBERSHIP.map(r => `
          <tr>
            <td><b>${r[0]}</b></td>
            <td>${r[1]}</td>
            <td>${r[2]}</td>
            <td>${r[3]}</td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <!-- RIWAYAT LANGGANAN -->
  <h2>Riwayat Langganan</h2>
  <div class="card" style="padding:14px">
    ${(m.riwayat || []).length ? m.riwayat.map(r => `
      <div class="row sp wrap" style="padding:8px 0;border-bottom:1px solid var(--line);gap:8px">
        <div>
          <b>Paket ${r.paket}</b>
          <div class="mut">${r.tanggal} · ${r.periode} · ${r.metode || 'Simulasi'}</div>
        </div>
        <div style="text-align:right">
          <b>${r.harga ? Rp(r.harga) : 'Gratis'}</b>
          <div><span class="tag y">${r.status}</span></div>
        </div>
      </div>`).join('') : '<div class="mut">Belum ada riwayat langganan.</div>'}
  </div>`;
}

function pilihPaketGratis(tier) {
  if (tier === 'basic' || tier === 'standard') {
    S.membership.tier = tier;
    S.membership.aktifSampai = tier === 'basic' ? 'Selamanya' : tanggalIdSekarang(1);
    tulisLokal('vybite-membership', S.membership);
    toast(`Paket diubah ke ${namaTier(tier)}`);
    R();
  }
}

function mulaiCheckoutMembership(tier) {
  const p = MEMBERSHIP_USER.find(x => x.id === tier);
  if (!p) return;
  S.checkout = {
    tipe: 'membership',
    paket: p,
    durasiBulan: 1,
    metode: 'QRIS',
  };
  S.checkoutSukses = null;
  go('checkout');
}

/* ---------- HALAMAN CHECKOUT TERPADU (Voucher, Membership, Merchant Pro) ---------- */
function checkout() {
  if (S.checkoutSukses) return renderCheckoutSukses(S.checkoutSukses);
  const c = S.checkout;
  if (!c) return `${headerHalaman('Checkout', 'home')}<div class="card" style="padding:20px">Tidak ada pesanan aktif.</div>`;

  let judulItem = '', subItem = '', harga = 0, hargaAsli = 0, fotoHtml = '';
  if (c.tipe === 'voucher') {
    const v = c.voucher;
    const m = dapatTempat(v.merchantId);
    judulItem = v.judul;
    subItem = `${m ? m.nama : v.merchantId} · Berlaku s.d. ${v.berlakuSampai}`;
    harga = v.hargaVoucher;
    hargaAsli = v.hargaNormal;
    fotoHtml = `<img src="${FOTO}${v.foto}" alt="${escHtml(v.judul)}" style="width:72px;height:72px;object-fit:cover;border-radius:16px" onerror="this.style.display='none'">`;
  } else if (c.tipe === 'membership') {
    judulItem = `Upgrade Vybite ${c.paket.nama}`;
    subItem = `Langganan ${c.durasiBulan} Bulan · Semua benefit ${c.paket.nama} langsung aktif`;
    harga = c.paket.harga * c.durasiBulan;
    fotoHtml = vibi('expr-cool', 72);
  } else if (c.tipe === 'merchantSub') {
    judulItem = `Langganan ${c.paket.nama}`;
    subItem = `Akses penuh Merchant Dashboard selama 1 bulan`;
    harga = c.paket.harga;
    fotoHtml = vibi('sticker-best', 72);
  }

  return `
  ${headerHalaman('Checkout Pembayaran (Demo) 💳', c.tipe === 'voucher' ? 'voucherDetail' : c.tipe === 'merchantSub' ? 'merchant' : 'membership')}

  <div class="glass" style="padding:10px 14px;margin-bottom:12px;font-size:12.5px">
    🧪 <b>Mode Simulasi Demo — Tanpa Transaksi Uang Asli:</b> Checkout ini berjalan secara lokal di browser untuk simulasi alur transaksi dan penerbitan QR/akses.
  </div>

  <div class="card" style="padding:16px;margin-bottom:14px">
    <div class="mut" style="margin-bottom:8px">Ringkasan Pesanan</div>
    <div class="row">
      ${fotoHtml}
      <div class="grow">
        <b style="font-size:16px">${escHtml(judulItem)}</b>
        <div class="mut">${escHtml(subItem)}</div>
        <div class="row" style="margin-top:6px;gap:8px">
          <b style="font-size:18px">${harga === 0 ? 'GRATIS (Rp0)' : Rp(harga)}</b>
          ${hargaAsli > harga ? `<span class="mut" style="text-decoration:line-through">${Rp(hargaAsli)}</span>` : ''}
        </div>
      </div>
    </div>
  </div>

  ${c.tipe === 'membership' ? `
    <div class="card" style="padding:14px;margin-bottom:14px">
      <b>Pilih Periode Langganan</b>
      <div class="chips" style="margin-top:8px">
        ${[1, 3, 6].map(b => `<button class="chip ${c.durasiBulan === b ? 'on' : ''}" onclick="S.checkout.durasiBulan=${b};R()">${b} Bulan (${Rp(c.paket.harga * b)})</button>`).join('')}
      </div>
    </div>` : ''}

  <div class="card" style="padding:16px;margin-bottom:14px">
    <b>Metode Pembayaran (Simulasi Lokal)</b>
    <div class="chips wr" style="margin-top:10px">
      ${METODE_BAYAR.map(m => `<button class="chip ${c.metode === m[0] ? 'on' : ''}" onclick="S.checkout.metode='${m[0]}';R()">${m[1]}</button>`).join('')}
    </div>
  </div>

  <div class="glass" style="padding:16px;margin-bottom:14px">
    <div class="row sp"><span>Subtotal</span><b>${harga === 0 ? 'Rp0' : Rp(harga)}</b></div>
    <div class="row sp" style="margin-top:4px"><span>Biaya Layanan</span><b>Rp0 (Gratis)</b></div>
    <div class="row sp" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line);font-size:17px">
      <b>Total Simulasi</b><b>${harga === 0 ? 'Rp0' : Rp(harga)}</b>
    </div>
  </div>

  <button class="btn w" onclick="prosesBayarSimulasi()">
    ${harga === 0 ? 'Klaim Gratis Sekarang 🎉' : 'Simulasikan Pembayaran (' + c.metode + ') 💳'}
  </button>`;
}

function prosesBayarSimulasi() {
  const c = S.checkout;
  if (!c) return;
  const tglKini = tanggalIdSekarang();

  if (c.tipe === 'voucher') {
    const v = c.voucher;
    const kodeUnik = 'VYB-' + Math.floor(1000 + Math.random() * 9000) + '-' + v.merchantId.slice(0, 3).toUpperCase();
    const owned = {
      kodeUnik,
      voucherId: v.id,
      merchantId: v.merchantId,
      menuNama: v.menuNama,
      judul: v.judul,
      foto: v.foto,
      hargaBayar: v.hargaVoucher,
      hargaNormal: v.hargaNormal,
      tanggalBeli: tglKini,
      berlakuSampai: v.berlakuSampai,
      caraRedeem: v.caraRedeem,
      status: 'active',
      waktuRedeem: null,
    };
    S.myVouchers.unshift(owned);
    tulisLokal('vybite-my-vouchers', S.myVouchers);

    // Update terjual pada voucher secara persisten
    catatStatVoucher(v.id, { terjual: 1 });

    S.checkoutSukses = { tipe: 'voucher', owned, metode: c.metode };
    S.checkout = null;
    toast('Simulasi selesai! Voucher masuk ke My Vouchers 🎟️');
    R();
    return;
  }

  if (c.tipe === 'membership') {
    const p = c.paket;
    const total = p.harga * c.durasiBulan;
    const tglAkhir = tanggalIdSekarang(c.durasiBulan);
    S.membership.tier = p.id;
    S.membership.aktifSampai = tglAkhir;
    S.membership.riwayat.unshift({
      id: 'SUB-' + Math.floor(100 + Math.random() * 900),
      paket: p.nama,
      harga: total,
      tanggal: tglKini,
      periode: `${c.durasiBulan} Bulan (s.d. ${tglAkhir})`,
      metode: c.metode + ' (Simulasi Demo)',
      status: 'Aktif',
    });
    tulisLokal('vybite-membership', S.membership);
    S.checkoutSukses = { tipe: 'membership', paket: p, total, tglAkhir, metode: c.metode };
    S.checkout = null;
    toast(`Selamat! Membership ${p.nama} aktif (Simulasi Demo) 🎉`);
    R();
    return;
  }

  if (c.tipe === 'merchantSub') {
    const p = c.paket;
    const tglAkhirM = tanggalIdSekarang(1);
    S.merchantSub.tier = p.id;
    S.merchantSub.aktifSampai = tglAkhirM;
    S.merchantSub.riwayat.unshift({
      id: 'MSUB-' + Math.floor(100 + Math.random() * 900),
      paket: p.nama,
      harga: p.harga,
      tanggal: tglKini,
      periode: `1 Bulan (s.d. ${tglAkhirM})`,
      status: 'Aktif',
    });
    tulisLokal('vybite-m-sub', S.merchantSub);
    S.checkoutSukses = { tipe: 'merchantSub', paket: p, total: p.harga, metode: c.metode };
    S.checkout = null;
    toast('Merchant Pro aktif! Semua fitur promosi terbuka 🚀');
    R();
  }
}

function renderCheckoutSukses(res) {
  return `
  <div class="card" style="padding:28px 20px;text-align:center;margin-top:14px">
    ${vibi('sticker-nice', 150, 'tengah')}
    <span class="tag y" style="margin-top:8px">Pembayaran Berhasil ✓</span>
    <h1 style="margin-top:10px">Transaksi Selesai! 🎉</h1>

    ${res.tipe === 'voucher' ? `
      <p class="mut" style="margin:8px 0 16px">Voucher <b>${res.owned.judul}</b> sudah aktif dan siap digunakan di merchant.</p>
      <div class="glass" style="padding:14px;margin-bottom:16px">
        <div class="mut">Kode Voucher Unik</div>
        <b style="font-size:20px;letter-spacing:1px">${res.owned.kodeUnik}</b>
      </div>
      <div class="g2">
        <button class="btn" onclick="S.myVoucherTab='active';S.qrModalKode='${res.owned.kodeUnik}';go('myVouchers')">Lihat My Vouchers & QR</button>
        <button class="btn s" onclick="go('deals')">Cari Voucher Lain</button>
      </div>` : ''}

    ${res.tipe === 'membership' ? `
      <p class="mut" style="margin:8px 0 16px">Paket <b>Vybite ${res.paket.nama}</b> aktif sampai <b>${res.tglAkhir}</b> via ${res.metode}.</p>
      <div class="g2">
        <button class="btn" onclick="go('profile')">Kembali ke Profile</button>
        <button class="btn b" onclick="go('explore')">Mulai Explore</button>
      </div>` : ''}

    ${res.tipe === 'merchantSub' ? `
      <p class="mut" style="margin:8px 0 16px">Paket <b>${res.paket.nama}</b> sudah aktif! Sekarang kamu bisa membuat voucher, event, dan membalas ulasan.</p>
      <button class="btn w" onclick="S.mTab='overview';go('merchant')">Buka Merchant Dashboard</button>` : ''}
  </div>`;
}
