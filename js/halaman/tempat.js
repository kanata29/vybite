/* =========================================================
   VYBITE - halaman/tempat.js   (detail satu tempat makan)
   Meliputi:
   1. Galeri foto & info tempat + jarak real-time
   2. Tombol Aksi (Save dengan batas Basic 10, Review, Share, Rute Gmaps,
      Bucket List, Food Trail, Reservasi/Surprise Premium)
   3. Voucher Menu Tersedia (otomatis filter voucher merchant ini!)
   4. Event di Merchant Ini (otomatis filter event merchant ini!)
   5. Worth It Score & Menu & Harga
   6. Ulasan & Balasan Resmi Merchant
   ========================================================= */

const NAMA_ASPEK = ['Rasa', 'Harga', 'Porsi', 'Pelayanan', 'Suasana'];
const NAMA_TIPE  = { makanan: '🍽️ Makanan', minuman: '🥤 Minuman', dessert: '🍰 Dessert' };

function place() {
  const p = dapatTempat(S.arg);
  if (!p) return `${headerHalaman('Detail Tempat', 'explore')}<div class="card" style="padding:20px">Tempat tidak ditemukan.</div>`;
  const sk = hitungSkor(p);
  const tipe = [...new Set(p.menu.map(m => m.tipe))];
  const voucherList = voucherMerchant(p.id);
  const eventList = eventMerchant(p.id);
  const balasanMap = (S.merchantBalasan && S.merchantBalasan[p.id]) || {};
  const daftarUlasan = semuaUlasan(p);
  const buka = apakahBukaSekarang(p);
  const isPremium = punyaAkses('premium');

  return `
  <div class="detail">

    <!-- 1. GALERI FOTO -->
    <div class="galeri">
      <div class="gal-scroll" onscroll="tandaiGaleri(this)">
        ${p.foto.length ? p.foto.map((_, i) => fotoTempat(p, i, 'gi')).join('') : fotoTempat(p, 0, 'gi')}
      </div>
      <button class="back glass" onclick="go('${S.tab}')">←</button>
      <span class="skor glass" id="gal-info">📷 1 / ${Math.max(p.foto.length, 1)}</span>
      ${p.foto.length > 1 ? `<div class="gal-thumb">${p.foto.map((_, i) => `<button class="${i === 0 ? 'on' : ''}" onclick="geserGaleri(${i})">${fotoTempat(p, i)}</button>`).join('')}</div>` : ''}
    </div>

    <div class="sheet">
      <!-- 2. NAMA, LABEL, INFO -->
      <div class="row sp" style="align-items:flex-start;gap:12px">
        <div class="grow">
          <div class="mut" style="margin-bottom:4px">
            <span style="font-weight:700;color:var(--ink)">${buka ? '🟢 Buka Sekarang' : '🔴 Tutup'}</span>
            <span> · ${p.jenis}</span>
            ${p.hiddenGem ? '<span> · 💎 Hidden Gem</span>' : ''}
            ${sk.worth >= 85 ? '<span> · Worth It ✓</span>' : ''}
          </div>
          <h1 style="font-size:24px">${p.nama}</h1>
        </div>
        <div class="worth-badge"><b>${sk.worth}</b><small>WORTH IT</small></div>
      </div>
      <div class="mut" style="margin:10px 0 8px;display:flex;flex-direction:column;gap:3px">
        <div>⭐ <b style="color:var(--ink)">${sk.rating}</b> (${sk.jumlah} review) · ${Rp(p.harga[0])} – ${Rp(p.harga[1])}</div>
        <div>📍 ${p.alamat} · <b style="color:var(--ink)">${teksJarak(p)}</b></div>
        <div>🕒 ${p.jam} · ✨ ${p.suasana}</div>
      </div>
      <p style="margin-top:6px">${p.deskripsi}</p>
      ${(p.fasilitas || []).length || p.label.length ? `
        <div class="mut" style="margin-top:8px;font-size:12px">
          ${[...p.label.slice(0, 2), ...(p.fasilitas || [])].join(' · ')}
        </div>` : ''}

      <!-- 3. TOMBOL AKSI + RUTE GOOGLE MAPS -->
      <div class="aksi">
        <button class="btn ${S.saved.has(p.id) ? 'p' : ''}" onclick="simpan('${p.id}')">${S.saved.has(p.id) ? '❤️ Saved' : '🤍 Save'}</button>
        <button class="btn s" onclick="bukaForm('${p.id}')">✍️ Review</button>
        <button class="btn s" onclick="toast('Link disalin 🔗')">🔗 Share</button>
        <a class="btn b" href="${urlRute(p)}" target="_blank" rel="noopener">🧭 Rute</a>
      </div>

      <!-- PINTASAN BUCKET LIST, FOOD TRAIL & RESERVASI/SURPRISE PREMIUM -->
      <div class="chips wr" style="margin:6px 0">
        <button class="chip" onclick="tambahCepatBucket('${p.id}')">📝 + Bucket List</button>
        <button class="chip" onclick="tambahCepatTrail('${p.id}')">🗺️ + Food Trail</button>
        <button class="chip ${isPremium ? 'on' : ''}" onclick="bukaReservasiTempat('${p.id}')">
          ${isPremium ? '🎁 Reservasi / Kejutan VIP' : '🔒 Reservasi VIP (Premium)'}
        </button>
      </div>
      ${S.reservasiDraft && S.reservasiDraft.id === p.id ? formReservasiVIP(p) : ''}
      ${linkSosmed(p)}

      <!-- VOUCHER MENU TERSEDIA (OTOMATIS SESUAI MERCHANT INI) -->
      <h2>
        <span>🎟️ Voucher Menu Tersedia (${voucherList.length})</span>
        <a onclick="go('deals')">Lihat Marketplace</a>
      </h2>
      ${voucherList.length ? `
        <div class="daftar-voucher-merchant">
          ${voucherList.map(v => `
            <div class="card row sp wrap" style="padding:10px;margin-bottom:8px;gap:10px" onclick="bukaDetailVoucher('${v.id}')">
              <div class="row" style="gap:10px;flex:1;min-width:190px">
                <img src="${FOTO}${v.foto}" alt="${v.menuNama}" style="width:66px;height:66px;border-radius:14px;object-fit:cover;flex:none" onerror="this.style.display='none'">
                <div>
                  <div class="row" style="gap:4px;flex-wrap:wrap">
                    <b>${v.menuNama}</b>
                    <span class="tag y">${v.label}</span>
                  </div>
                  <div class="mut" style="font-size:11.5px">${v.deskripsi.slice(0, 68)}…</div>
                  <div style="margin-top:3px">
                    <b>${v.hargaVoucher === 0 ? 'GRATIS' : Rp(v.hargaVoucher)}</b>
                    ${v.hargaNormal > v.hargaVoucher ? `<span class="mut" style="text-decoration:line-through;margin-left:5px">${Rp(v.hargaNormal)}</span>` : ''}
                  </div>
                </div>
              </div>
              <button class="btn" style="padding:8px 14px;font-size:12px;flex:none" onclick="event.stopPropagation();bukaDetailVoucher('${v.id}')">
                ${v.hargaVoucher === 0 ? 'Klaim Voucher' : 'Beli Voucher'}
              </button>
            </div>`).join('')}
        </div>` : `<div class="card mut" style="padding:12px">Belum ada voucher aktif dari merchant ini saat ini.</div>`}

      <!-- EVENT DI MERCHANT INI -->
      ${eventList.length ? `
        <h2>📅 Event di ${p.nama}</h2>
        ${eventList.map(e => `
          <div class="card pcard row sp wrap" style="padding:12px;margin-bottom:8px;gap:8px" onclick="go('eventDetail','${e.id}')">
            <div>
              <b>${e.judul}</b>
              <div class="mut">📅 ${formatTanggalId(e.tanggal)} · ${e.jamMulai} · ${e.hargaTiket ? Rp(e.hargaTiket) : 'Gratis'}</div>
            </div>
            <span class="chip">Lihat Event →</span>
          </div>`).join('')}` : ''}

      <!-- 4. WORTH IT SCORE -->
      <h2>Worth It Score</h2>
      <div class="card" style="padding:14px">
        ${['Rasa', 'Harga', 'Porsi', 'Pelayanan', 'Suasana', 'Overall'].map((l, i) => `
          <div class="row" style="margin:6px 0">
            <span style="width:82px;font-size:13px">${l}</span>
            <div class="bar"><i style="width:${sk.skor[i]}%"></i></div>
            <b style="width:28px;text-align:right">${sk.skor[i]}</b>
          </div>`).join('')}
        <div class="mut" style="margin-top:10px">Distribusi rating</div>
        ${[5, 4, 3, 2, 1].map(b => `
          <div class="row" style="margin:3px 0"><span style="width:26px;font-size:12px">${b}★</span>
            <div class="bar"><i style="width:${sk.dist[b]}%"></i></div><span class="mut" style="width:34px;text-align:right">${sk.dist[b]}%</span></div>`).join('')}
      </div>

      <!-- 5. MENU & HARGA -->
      <h2>Menu & Harga</h2>
      ${tipe.length > 1 ? barisChip([['semua', 'Semua'], ...tipe.map(t => [t, NAMA_TIPE[t]])], S.menuTab, 'setMenuTab') : ''}
      <div class="daftar-menu">
        ${p.menu.map((m, i) => ({ m, i })).filter(x => S.menuTab === 'semua' || x.m.tipe === S.menuTab).map(x => kartuMenu(p, x.m, x.i)).join('')}
      </div>
      <div class="mut" style="margin-top:8px">
        ${p.link.katalog ? 'Ini menu pilihan. Menu lainnya ada di katalog resto.' : `Menampilkan ${p.menu.length} menu pilihan.`}
        ${p.menu.some(m => m.estimasi) ? ' Harga bertanda ± masih perkiraan.' : ''}
      </div>
      ${p.link.katalog ? `<a class="btn b w" style="margin-top:10px;text-align:center;display:block" href="${p.link.katalog}" target="_blank" rel="noopener">📖 Lihat menu lengkap</a>` : ''}

      <!-- FOTO DARI PENGUNJUNG -->
      ${p.fotoPengguna.length ? `
        <h2>Foto dari pengunjung</h2>
        <div class="foto-grid">${p.fotoPengguna.map(f => `<img src="${urlFoto(p, f)}" alt="Foto pengunjung" loading="lazy" onclick="bukaFoto(this.src)" onerror="this.remove()">`).join('')}</div>` : ''}

      <!-- 6. ULASAN + BALASAN MERCHANT -->
      <h2>Ulasan <button class="chip" onclick="bukaForm('${p.id}')">✍️ Tulis ulasan</button></h2>
      ${S.formUlasan ? formUlasan(p) : ''}
      ${daftarUlasan.map((u, idx) => kartuUlasan(u, balasanMap[idx])).join('') || '<div class="mut">Belum ada ulasan. Jadi yang pertama!</div>'}

      <!-- 7. TEMPAT SERUPA -->
      <h2>Tempat serupa</h2>
      ${deretKartu(semuaTempat().filter(x => x.id !== p.id && x.jenis === p.jenis).slice(0, 4), true)}
    </div>
  </div>`;
}

function tambahCepatBucket(id) {
  if (!punyaAkses('standard')) {
    toast('Food Bucket List khusus member Standard & Premium 👑');
    return go('membership');
  }
  if (S.bucketList.some(b => b.tempatId === id)) return toast('Sudah ada di Food Bucket List 📝');
  S.bucketList.unshift({ id: 'bk-' + Date.now(), tempatId: id, kategori: 'Hidden Gems', catatan: 'Disimpan dari detail tempat', dikunjungi: false });
  tulisLokal('vybite-bucket', S.bucketList);
  toast('Ditambahkan ke Food Bucket List 📝');
}

function tambahCepatTrail(id) {
  if (!punyaAkses('premium')) {
    toast('Menambah rute Food Trail penuh tersedia di paket Premium 👑');
    return go('membership');
  }
  if (S.foodTrail.stops.includes(id)) return toast('Sudah ada di rute Food Trail 🗺️');
  S.foodTrail.stops.push(id);
  tulisLokal('vybite-trail', S.foodTrail);
  toast('Ditambahkan ke Food Trail! 🗺️');
}

function bukaReservasiTempat(id) {
  if (!punyaAkses('premium')) {
    toast('Reservasi & Surprise Request tersedia untuk member Premium 👑');
    return go('membership');
  }
  S.reservasiDraft = S.reservasiDraft && S.reservasiDraft.id === id ? null : { id, tanggal: '2026-12-12', jam: '19:00', orang: 2, kejutan: 'Kejutan Ulang Tahun Sederhana' };
  R();
}

function formReservasiVIP(p) {
  const d = S.reservasiDraft;
  return `
  <div class="card" style="padding:14px;margin:8px 0;border:2px solid var(--p)">
    <b>👑 Reservasi & Request Kejutan — ${p.nama}</b>
    <div class="row wrap" style="margin-top:8px;gap:8px">
      <input class="in" type="date" value="${d.tanggal}" style="flex:1;min-width:130px" onchange="S.reservasiDraft.tanggal=this.value">
      <input class="in" type="time" value="${d.jam}" style="width:120px" onchange="S.reservasiDraft.jam=this.value">
      <input class="in" type="number" min="1" max="20" value="${d.orang}" style="width:90px" placeholder="Org" onchange="S.reservasiDraft.orang=+this.value">
    </div>
    <input class="in" style="margin-top:8px" value="${d.kejutan}" placeholder="Request khusus (mis. Meja pojok tenang / tulisan dessert ulang tahun)" oninput="S.reservasiDraft.kejutan=this.value">
    <div class="row" style="margin-top:10px;gap:8px">
      <button class="btn p" onclick="kirimReservasiVIP('${p.id}')">Kirim Permintaan</button>
      <button class="btn s" onclick="S.reservasiDraft=null;R()">Batal</button>
    </div>
  </div>`;
}

function kirimReservasiVIP(id) {
  const p = dapatTempat(id);
  const d = S.reservasiDraft;
  S.agenda.push([Number(d.tanggal.split('-')[2]) || 12, `Reservasi VIP: ${p.nama} (${d.jam})`]);
  tulisLokal('vybite-agenda', S.agenda);
  if (!Array.isArray(S.merchantReservations)) S.merchantReservations = [];
  S.merchantReservations.unshift({
    id: 'rsv-' + Date.now(),
    merchantId: id,
    namaPemesan: S.nama || 'Pengguna Vybite',
    tanggal: d.tanggal || '2026-12-12',
    jam: d.jam || '19:00',
    orang: Math.max(1, Number(d.orang) || 2),
    catatan: d.kejutan || '',
    status: 'menunggu',
    dibuatPada: 'Baru saja',
  });
  tulisLokal('vybite-m-reservasi', S.merchantReservations);
  S.reservasiDraft = null;
  toast('Permintaan reservasi & kejutan dikirim ke merchant! 🎉');
  R();
}

/* ---------- Galeri & Sosmed ---------- */
function tandaiGaleri(el) {
  const i = Math.round(el.scrollLeft / el.clientWidth);
  document.querySelectorAll('.gal-thumb button').forEach((b, j) => b.classList.toggle('on', j === i));
  const info = $('#gal-info');
  if (info) info.textContent = `📷 ${i + 1} / ${el.children.length}`;
}
function geserGaleri(i) {
  const g = $('.gal-scroll');
  g.scrollTo({ left: i * g.clientWidth, behavior: 'smooth' });
}

function linkSosmed(p) {
  const tombol = Object.keys(INFO_LINK).filter(k => p.link[k]).map(k =>
    `<a class="chip" href="${p.link[k]}" target="_blank" rel="noopener">${INFO_LINK[k][0]} ${INFO_LINK[k][1]}</a>`).join('');
  return tombol ? `<div class="chips wr">${tombol}</div>` : '';
}

function kartuMenu(p, m, i) {
  const r = ratingMenu(p, m.nama);
  return `
  <div class="kartu-menu">
    <div class="foto-menu">${fotoMenu(p, m)}</div>
    <div class="isi">
      <b>${m.nama}</b>
      ${m.deskripsi ? `<div class="mut" style="font-size:11.5px;margin:2px 0 4px;line-height:1.35">${m.deskripsi}</div>` : ''}
      <div class="mut">${r ? `⭐ ${r.rata} (${r.n} rating)` : 'Belum ada rating'}</div>
      <div class="row sp">
        <b class="harga-menu">${teksHarga(m)}</b>
        <button class="chip kecil" onclick="rateMenu('${p.id}',${i})">Rate</button>
      </div>
    </div>
  </div>`;
}
const setMenuTab = t => { S.menuTab = t; R(); };

function kartuUlasan(u, balasanMerchant) {
  return `
  <div class="card" style="padding:12px;margin-bottom:8px">
    <div class="row">
      <div class="av" style="width:32px;height:32px">${u.user[0]}</div>
      <b>${u.user}</b> ${u.user === 'Kamu' ? '<span class="tag y">Ulasanmu</span>' : ''}
      <span>${'⭐'.repeat(u.bintang)}</span>
    </div>
    ${u.teks ? `<div style="margin-top:6px">${u.teks}</div>` : ''}
    ${(u.pesan || []).length ? `<div style="margin-top:6px">${u.pesan.map(x => `<span class="tag">🍽️ ${x.menu} · ${'⭐'.repeat(x.bintang)}</span>`).join('')}</div>` : ''}
    ${balasanMerchant ? `<div class="glass" style="padding:8px 12px;margin-top:8px;font-size:12.5px"><b>🏪 Balasan Merchant:</b> ${balasanMerchant}</div>` : ''}
  </div>`;
}

/* ---------- Form Ulasan ---------- */
function draftBaru() { return { menu: {}, aspek: [0, 0, 0, 0, 0], bintang: 0, teks: '' }; }

function bukaForm(id) {
  if (S.view !== 'place') return;
  S.formUlasan = true;
  if (!S.draft) S.draft = draftBaru();
  R();
}
function rateMenu(id, i) {
  S.formUlasan = true;
  if (!S.draft) S.draft = draftBaru();
  if (!(i in S.draft.menu)) S.draft.menu[i] = 0;
  R();
  setTimeout(() => { const f = $('#form-ulasan'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50);
}
function tutupForm() { S.formUlasan = false; S.draft = null; R(); }

function inputBintang(aksi, arg, nilai) {
  return `<span class="stars">${[1, 2, 3, 4, 5].map(n =>
    `<button class="${n <= nilai ? 'on' : ''}" onclick="${aksi}(${arg}${n})">⭐</button>`).join('')}</span>`;
}
function togglePesan(i) { const m = S.draft.menu; (i in m) ? delete m[i] : m[i] = 0; R(); }
const nilaiMenu  = (i, n) => { S.draft.menu[i] = n; R(); };
const nilaiAspek = (j, n) => { S.draft.aspek[j] = n; R(); };
const nilaiAll   = n => { S.draft.bintang = n; R(); };

function formUlasan(p) {
  const d = S.draft;
  return `
  <div class="card form-ulasan" id="form-ulasan">
    <b>1. Kamu pesan apa? (boleh lebih dari satu)</b>
    <div class="chips wr" style="margin:8px 0">
      ${p.menu.map((m, i) => `<button class="chip ${i in d.menu ? 'on' : ''}" onclick="togglePesan(${i})">${m.nama}</button>`).join('')}
    </div>
    ${Object.keys(d.menu).map(i => `
      <div class="row sp" style="margin:4px 0"><span>${p.menu[i].nama}</span>${inputBintang('nilaiMenu', i + ',', d.menu[i])}</div>`).join('')}

    <b style="display:block;margin-top:14px">2. Nilai tempatnya</b>
    ${NAMA_ASPEK.map((a, j) => `
      <div class="row sp" style="margin:4px 0"><span>${a}</span>${inputBintang('nilaiAspek', j + ',', d.aspek[j])}</div>`).join('')}

    <b style="display:block;margin-top:14px">3. Rating keseluruhan</b>
    <div style="margin:4px 0">${inputBintang('nilaiAll', '', d.bintang)}</div>

    <textarea class="in area" placeholder="Ceritain pengalamanmu… (opsional)" oninput="S.draft.teks=this.value">${d.teks}</textarea>
    <div class="row" style="margin-top:10px">
      <button class="btn" onclick="kirimUlasan('${p.id}')">Kirim ulasan</button>
      <button class="btn s" onclick="tutupForm()">Batal</button>
    </div>
  </div>`;
}

function kirimUlasan(id) {
  const p = dapatTempat(id), d = S.draft;
  if (!d.bintang) return toast('Isi rating keseluruhan dulu ya ⭐');
  const idxMenu = Object.keys(d.menu);
  if (idxMenu.some(i => !d.menu[i])) return toast('Beri bintang untuk setiap menu yang kamu pilih');

  simpanUlasan(id, {
    user: 'Kamu',
    bintang: d.bintang,
    teks: d.teks.trim(),
    aspek: d.aspek.map(v => v || d.bintang),
    pesan: idxMenu.map(i => ({ menu: p.menu[i].nama, bintang: d.menu[i] })),
  });
  S.formUlasan = false; S.draft = null;
  toast('Ulasan terkirim, makasih! 🎉');
  R();
}
