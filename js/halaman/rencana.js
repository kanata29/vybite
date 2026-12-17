/* =========================================================
   VYBITE - halaman/rencana.js
   1. cal()         = Vybite Calendar (Kalender Event Kuliner)
   2. eventDetail() = Halaman Detail Event + Peta + Reservasi/Reminder
   3. plan()        = Menu Perencanaan (Agenda, Split Bills, Food Trail, Squad)
   4. split()       = Split Bills (fitur lama tetap utuh)
   ========================================================= */

const NAMA_BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function formatTanggalId(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${NAMA_BULAN_ID[(m - 1) % 12]} ${y}`;
}

function cal() {
  const c = S.cal;
  const isStandard = punyaAkses('standard');
  const isPremium = punyaAkses('premium');
  const semuaEv = semuaEvent();

  // Hitung kalender bulanan
  const hariPertama = new Date(c.tahun, c.bulan - 1, 1).getDay(); // 0=Min
  const jumlahHari = new Date(c.tahun, c.bulan, 0).getDate();
  const bulanPrefix = `${c.tahun}-${String(c.bulan).padStart(2, '0')}-`;

  // Tanggal yang punya event di bulan ini
  const tglBerEvent = new Set(
    semuaEv.filter(e => e.tanggal.startsWith(bulanPrefix)).map(e => Number(e.tanggal.split('-')[2]))
  );
  const tglAgenda = new Set(S.agenda.map(a => a[0]));

  // Filter daftar event
  let daftar = semuaEv.filter(e => {
    if (c.tab === 'saved' && !S.savedEvents.has(e.id)) return false;
    if (c.pilihTgl && e.tanggal !== c.pilihTgl) return false;
    if (c.kategori !== 'Semua' && e.kategori !== c.kategori) return false;
    if (c.budgetMaks === 1 && e.hargaTiket > 0) return false;
    if (c.budgetMaks > 1 && e.hargaTiket > c.budgetMaks) return false;
    if (c.lokasi === 'Dekat Saya') {
      const m = dapatTempat(e.merchantId);
      if (m && jarakAngka(m) > 5) return false;
    } else if (c.lokasi !== 'Semua') {
      if (!e.lokasi.toLowerCase().includes(c.lokasi.toLowerCase())) return false;
    }
    return true;
  }).sort((a, b) => a.tanggal.localeCompare(b.tanggal));

  const terbatasBasic = !isStandard && c.tab === 'semua';
  const totalSebelumLimit = daftar.length;
  if (terbatasBasic) daftar = daftar.slice(0, 4);

  return `
  ${judulVibi('Vybite Calendar 📅', 'acc-tote', UCAPAN_VIBI.plan)}

  <!-- PINTASAN PLAN & SPLIT BILLS -->
  <div class="chips" style="margin:8px 0">
    <button class="chip ${c.tab === 'semua' ? 'on' : ''}" onclick="S.cal.tab='semua';R()">🗓️ Semua Event</button>
    <button class="chip ${c.tab === 'saved' ? 'on' : ''}" onclick="S.cal.tab='saved';R()">❤️ Saved Events (${S.savedEvents.size})</button>
    <button class="chip ${c.tab === 'agenda' ? 'on' : ''}" onclick="S.cal.tab='agenda';R()">📌 Agenda Pribadi</button>
    <button class="chip" onclick="go('split')">🧾 Split Bills</button>
  </div>

  ${!isStandard ? bannerKunciMembership('standard', 'Paket Basic hanya menampilkan pratinjau event terbatas. Upgrade ke Standard untuk akses penuh kalender, Simpan Event & Pengingat.') : ''}

  ${c.tab === 'agenda' ? renderAgendaPribadi(c, tglAgenda) : `
    <!-- KALENDER BULANAN INTERAKTIF -->
    <div class="card" style="padding:16px;margin:10px 0 14px">
      <div class="row sp" style="margin-bottom:10px">
        <button class="back glass" onclick="gantiBulanCal(-1)" aria-label="Bulan sebelumnya">‹</button>
        <div style="text-align:center">
          <b style="font-size:17px">${NAMA_BULAN_ID[c.bulan - 1]} ${c.tahun}</b>
          <div class="mut">${c.pilihTgl ? 'Filter tanggal: ' + formatTanggalId(c.pilihTgl) + ' · <a style="text-decoration:underline;cursor:pointer" onclick="S.cal.pilihTgl=null;R()">Reset</a>' : 'Klik tanggal bertanda pink untuk lihat event'}</div>
        </div>
        <button class="back glass" onclick="gantiBulanCal(1)" aria-label="Bulan berikutnya">›</button>
      </div>

      <div class="cal">
        ${['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => `<b class="mut">${d}</b>`).join('')}
        ${Array.from({ length: hariPertama }).map(() => `<span></span>`).join('')}
        ${Array.from({ length: jumlahHari }, (_, i) => i + 1).map(tgl => {
          const iso = `${bulanPrefix}${String(tgl).padStart(2, '0')}`;
          const adaEv = tglBerEvent.has(tgl);
          const dipilih = c.pilihTgl === iso;
          const skrg = new Date();
          const hariIni = c.tahun === skrg.getFullYear() && c.bulan === (skrg.getMonth() + 1) && tgl === skrg.getDate();
          const cls = dipilih ? 'td' : adaEv ? 'ev' : hariIni ? 'today-ring' : '';
          return `<div class="${cls}" style="cursor:pointer" onclick="pilihTanggalCal('${iso}')">${tgl}${adaEv ? '<span class="cal-dot">•</span>' : ''}</div>`;
        }).join('')}
      </div>
    </div>

    <!-- FILTER EVENT (KATEGORI, LOKASI, BUDGET) -->
    <div class="chips">
      ${KATEGORI_EVENT.slice(0, 7).map(k => `<button class="chip ${c.kategori === k ? 'on' : ''}" onclick="S.cal.kategori='${k}';R()">${k}</button>`).join('')}
    </div>
    <div class="row wrap" style="gap:8px;margin:6px 0 14px">
      <select class="in" style="flex:1;min-width:130px;padding:8px 12px" onchange="S.cal.kategori=this.value;R()">
        ${KATEGORI_EVENT.map(k => `<option value="${k}" ${c.kategori === k ? 'selected' : ''}>Kategori: ${k}</option>`).join('')}
      </select>
      <select class="in" style="flex:1;min-width:130px;padding:8px 12px" onchange="S.cal.lokasi=this.value;R()">
        <option value="Semua" ${c.lokasi === 'Semua' ? 'selected' : ''}>📍 Semua Lokasi</option>
        <option value="Dekat Saya" ${c.lokasi === 'Dekat Saya' ? 'selected' : ''}>📍 Dekat Saya (≤ 5 km)</option>
        <option value="Kota Lama" ${c.lokasi === 'Kota Lama' ? 'selected' : ''}>Kota Lama</option>
        <option value="Pleburan" ${c.lokasi === 'Pleburan' ? 'selected' : ''}>Pleburan</option>
        <option value="Pemuda" ${c.lokasi === 'Pemuda' ? 'selected' : ''}>Pemuda / Tengah</option>
        <option value="Gajah Mada" ${c.lokasi === 'Gajah Mada' ? 'selected' : ''}>Gajah Mada</option>
        <option value="Sultan Agung" ${c.lokasi === 'Sultan Agung' ? 'selected' : ''}>Sultan Agung / Candisari</option>
        <option value="Tembalang" ${c.lokasi === 'Tembalang' ? 'selected' : ''}>Tembalang</option>
        <option value="Dr. Cipto" ${c.lokasi === 'Dr. Cipto' ? 'selected' : ''}>Dr. Cipto</option>
        <option value="Puri Maerokoco" ${c.lokasi === 'Puri Maerokoco' ? 'selected' : ''}>Puri Maerokoco / Barat</option>
      </select>
      <select class="in" style="flex:1;min-width:120px;padding:8px 12px" onchange="S.cal.budgetMaks=+this.value;R()">
        <option value="0" ${c.budgetMaks === 0 ? 'selected' : ''}>💸 Semua Harga</option>
        <option value="1" ${c.budgetMaks === 1 ? 'selected' : ''}>Gratis</option>
        <option value="60000" ${c.budgetMaks === 60000 ? 'selected' : ''}>≤ Rp60.000</option>
        <option value="100000" ${c.budgetMaks === 100000 ? 'selected' : ''}>≤ Rp100.000</option>
      </select>
    </div>

    <h2>
      <span>${c.tab === 'saved' ? 'Event Tersimpan' : 'Upcoming Culinary Events'} (${daftar.length}${terbatasBasic && totalSebelumLimit > 4 ? ' dari ' + totalSebelumLimit : ''})</span>
      ${isPremium ? '<span class="tag p">Early Access Aktif 👑</span>' : ''}
    </h2>

    <div class="event-grid">
      ${daftar.map(e => kartuEvent(e)).join('') || `
        <div class="card" style="padding:24px;text-align:center;grid-column:1/-1">
          ${vibi('expr-curious', 110, 'tengah')}
          <b>Belum ada event yang cocok</b>
          <div class="mut" style="margin:6px 0 12px">Coba reset filter tanggal atau kategori untuk melihat event lainnya.</div>
          <button class="btn s" onclick="resetFilterCal()">Lihat Semua Event</button>
        </div>`}
    </div>
  `}`;
}

function kartuEvent(e) {
  const m = dapatTempat(e.merchantId);
  const disimpan = S.savedEvents.has(e.id);
  const terjualHabis = e.terdaftar >= e.kuota;

  return `
  <div class="card pcard event-card" onclick="go('eventDetail','${e.id}')">
    <div class="event-banner">
      <img src="${FOTO}${e.foto || (m && m.foto[0] ? m.id + '/' + m.foto[0] : '')}" alt="${e.judul}" onerror="this.style.display='none'">
      <span class="tag y event-kat">${e.kategori}</span>
      ${e.label ? `<span class="tag p event-lbl">${e.label}</span>` : ''}
      ${e.eksklusifPremium ? `<span class="tag event-vip">👑 Premium</span>` : ''}
    </div>
    <div class="event-body">
      <div class="mut" style="font-size:11.5px">📅 ${formatTanggalId(e.tanggal)} · 🕒 ${e.jamMulai}–${e.jamSelesai}</div>
      <b style="font-size:15.5px;display:block;margin:3px 0">${e.judul}</b>
      <div class="mut">🏪 ${m ? m.nama : 'Merchant Vybite'}${m ? ' · ' + teksJarak(m) : ''}</div>
      <div class="mut" style="font-size:11.5px;margin-top:2px">📍 ${e.lokasi}</div>
      <div class="row sp" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line)">
        <b style="font-size:14px">${e.hargaTiket ? Rp(e.hargaTiket) : 'Gratis'}</b>
        <span class="mut">${disimpan ? '❤️ Tersimpan' : terjualHabis ? 'Kuota Penuh' : `Sisa ${Math.max(0, e.kuota - e.terdaftar)} slot`}</span>
      </div>
    </div>
  </div>`;
}

function gantiBulanCal(delta) {
  let b = S.cal.bulan + delta;
  let t = S.cal.tahun;
  if (b < 1) { b = 12; t -= 1; }
  if (b > 12) { b = 1; t += 1; }
  S.cal.bulan = b;
  S.cal.tahun = t;
  S.cal.pilihTgl = null;
  R();
}

function pilihTanggalCal(iso) {
  S.cal.pilihTgl = S.cal.pilihTgl === iso ? null : iso;
  R();
}

function resetFilterCal() {
  S.cal.pilihTgl = null;
  S.cal.kategori = 'Semua';
  S.cal.lokasi = 'Semua';
  S.cal.budgetMaks = 0;
  S.cal.tab = 'semua';
  R();
}

/* ---------- EVENT DETAIL PAGE ---------- */
function eventDetail() {
  const e = semuaEvent(true).find(x => x.id === S.arg);
  if (!e) return `${headerHalaman('Detail Event', 'cal')}<div class="card" style="padding:20px">Event tidak ditemukan.</div>`;
  const m = dapatTempat(e.merchantId);
  const disimpan = S.savedEvents.has(e.id);
  const diingatkan = S.eventReminders.has(e.id);
  const terdaftar = S.eventRegistrations.has(e.id);
  const isStandard = punyaAkses('standard');
  const isPremium = punyaAkses('premium');
  const sisaKuota = Math.max(0, e.kuota - e.terdaftar);

  return `
  ${headerHalaman('Detail Event 🎉', 'cal')}

  <div class="card" style="overflow:hidden;margin-bottom:14px">
    <div style="height:220px;position:relative;background:var(--surface-soft)">
      <img src="${FOTO}${e.foto || (m && m.foto[0] ? m.id + '/' + m.foto[0] : '')}" alt="${e.judul}"
           style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none'">
      <div style="position:absolute;left:12px;bottom:12px;display:flex;gap:6px;flex-wrap:wrap">
        <span class="tag y">${e.kategori}</span>
        ${e.label ? `<span class="tag p">${e.label}</span>` : ''}
        ${e.earlyAccess ? `<span class="tag">⚡ Early Access</span>` : ''}
      </div>
    </div>

    <div style="padding:18px">
      <h1 style="font-size:22px">${e.judul}</h1>
      <div class="mut" style="margin:8px 0">
        📅 <b>${formatTanggalId(e.tanggal)}</b> · 🕒 ${e.jamMulai} – ${e.jamSelesai} WIB<br>
        📍 ${e.lokasi}<br>
        🎟️ Harga Tiket: <b>${e.hargaTiket ? Rp(e.hargaTiket) : 'Gratis'}</b> · 👥 Kuota: <b>${sisaKuota} / ${e.kuota} tersisa</b>
      </div>
      <p style="margin-top:8px">${e.deskripsi}</p>

      <!-- 4 TOMBOL AKSI UTAMA -->
      <div class="g2" style="margin-top:14px">
        <button class="btn ${diingatkan ? 'b' : 's'}" onclick="toggleReminderEvent('${escHtml(e.id)}')">
          ${diingatkan ? '🔔 Pengingat Aktif' : '🔔 Ingatkan Saya'}
        </button>
        <button class="btn ${disimpan ? 'p' : 's'}" onclick="toggleSimpanEvent('${escHtml(e.id)}')">
          ${disimpan ? '❤️ Event Tersimpan' : '🤍 Simpan Event'}
        </button>
        <a class="btn s" style="text-align:center" href="${m ? urlRute(m) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.lokasi)}" target="_blank" rel="noopener">
          🧭 Lihat Lokasi
        </a>
        <button class="btn s" onclick="bagikanLink('${escHtml(e.judul)}','Event kuliner Vybite','eventDetail/${escHtml(e.id)}')">
          🔗 Bagikan Event
        </button>
        ${e.reservasiTersedia || e.hargaTiket > 0 ? `
          <button class="btn ${terdaftar ? 's' : ''}" style="grid-column:1/-1" onclick="daftarEvent('${escHtml(e.id)}')">
            ${terdaftar ? '✅ Terdaftar / Tiket Aktif' : e.eksklusifPremium ? (isPremium ? '👑 Daftar Prioritas' : '🔒 Khusus Premium') : e.hargaTiket > 0 ? '🎟️ Beli Tiket / Reservasi' : '📝 Reservasi Tempat'}
          </button>` : ''}
      </div>
    </div>
  </div>

  <!-- PROFIL MERCHANT PENYELENGGARA -->
  ${m ? `
    <h2>Penyelenggara Event</h2>
    <div class="card pcard row sp" style="padding:14px;margin-bottom:14px" onclick="go('place','${m.id}')">
      <div class="row">
        <div style="width:56px;height:56px;border-radius:16px;overflow:hidden;flex:none">${fotoTempat(m, 0)}</div>
        <div>
          <b>${m.nama}</b>
          <div class="mut">⭐ ${hitungSkor(m).rating} · ${m.jenis} · 📍 ${teksJarak(m)}</div>
          <div class="mut" style="font-size:11.5px">📞 ${e.kontak || 'Kontak via profil merchant'}</div>
        </div>
      </div>
      <span class="chip">Lihat Merchant →</span>
    </div>` : ''}

  <!-- LOKASI PADA PETA -->
  <h2>Lokasi di Peta</h2>
  ${m ? renderKomponenPeta([m], { id: 'event-map' }) : ''}

  <!-- SYARAT & KETENTUAN -->
  <h2>Syarat & Ketentuan</h2>
  <div class="card" style="padding:14px">
    <p>${e.syarat}</p>
    ${!isStandard ? `<div class="mut" style="margin-top:8px">💡 Upgrade ke Standard untuk menyimpan event & mengaktifkan pengingat otomatis.</div>` : ''}
  </div>`;
}

function toggleSimpanEvent(id) {
  if (!punyaAkses('standard')) {
    toast('Simpan Event tersedia mulai paket Standard 👑');
    return go('membership');
  }
  S.savedEvents.has(id) ? S.savedEvents.delete(id) : S.savedEvents.add(id);
  tulisLokal('vybite-saved-events', [...S.savedEvents]);
  toast(S.savedEvents.has(id) ? 'Event disimpan ke Saved Events ❤️' : 'Dihapus dari Saved Events');
  R();
}

function toggleReminderEvent(id) {
  if (!punyaAkses('standard')) {
    toast('Pengingat Event tersedia mulai paket Standard 🔔');
    return go('membership');
  }
  S.eventReminders.has(id) ? S.eventReminders.delete(id) : S.eventReminders.add(id);
  tulisLokal('vybite-event-reminders', [...S.eventReminders]);
  toast(S.eventReminders.has(id) ? 'Pengingat event diaktifkan! Kami akan ingatkan H-1 🔔' : 'Pengingat dinonaktifkan');
  R();
}

function daftarEvent(id) {
  const e = semuaEvent(true).find(x => x.id === id);
  if (!e) return;
  if (e.eksklusifPremium && !punyaAkses('premium')) {
    toast('Event prioritas ini khusus member Premium 👑');
    return go('membership');
  }
  if (S.eventRegistrations.has(id)) {
    return toast('Kamu sudah terdaftar di event ini! ✅');
  }
  if (e.terdaftar >= e.kuota) {
    return toast('Maaf, kuota peserta sudah penuh.');
  }
  catatDaftarEvent(id);
  S.eventRegistrations.add(id);
  tulisLokal('vybite-event-regs', [...S.eventRegistrations]);
  toast('Berhasil reservasi / mendaftar event! 🎉');
  R();
}

/* ---------- AGENDA PRIBADI (dalam Calendar) ---------- */
function renderAgendaPribadi(c, adaTgl) {
  const blnNama = `${NAMA_BULAN_ID[(c.bulan - 1) % 12]} ${c.tahun}`;
  const blnSingkat = NAMA_BULAN_ID[(c.bulan - 1) % 12].slice(0, 3);
  return `
  <div class="card" style="padding:14px;margin-top:10px">
    <b>Agenda Kuliner Pribadi (${blnNama})</b>
    <div class="row" style="margin-top:10px;gap:8px">
      <input class="in grow" id="ag" placeholder="Mis. Brunch di People’s Cafe">
      <button class="btn" onclick="tambahAgenda()">+ Tambah</button>
    </div>
    <div style="margin-top:12px">
      ${S.agenda.map(a => `
        <div class="row sp" style="padding:8px 0;border-bottom:1px solid var(--line)">
          <div class="row"><div class="av" style="width:34px;height:34px;background:var(--p)">${escHtml(a[0])}</div><b>${escHtml(a[1])}</b></div>
          <span class="mut">${escHtml(a[0])} ${blnSingkat} ${c.tahun}</span>
        </div>`).join('')}
    </div>
  </div>`;
}

function plan() {
  return `
  ${judulVibi('Plan 📅', 'acc-tote', UCAPAN_VIBI.plan)}
  <div class="g2" style="margin-top:12px">
    <div class="card pcard" style="padding:16px" onclick="go('cal')"><div style="font-size:30px">🗓️</div><b>Vybite Calendar</b><div class="mut">Event & agenda kuliner</div></div>
    <div class="card pcard" style="padding:16px" onclick="go('split')"><div style="font-size:30px">🧾</div><b>Split Bills</b><div class="mut">Hitung patungan</div></div>
    <div class="card pcard" style="padding:16px" onclick="go('trail')"><div style="font-size:30px">🗺️</div><b>Food Trail</b><div class="mut">Rute wisata kuliner</div></div>
    <div class="card pcard" style="padding:16px" onclick="go('squad')"><div style="font-size:30px">🗳️</div><b>Squad Bites</b><div class="mut">Voting bareng teman</div></div>
  </div>`;
}

function tambahAgenda() {
  const judul = $('#ag').value.trim();
  if (!judul) return toast('Isi judul dulu');
  const tgl = [5, 8, 12, 16, 18, 21, 24, 25, 28].find(t => !S.agenda.some(a => a[0] === t)) || 29;
  S.agenda.push([tgl, judul]);
  tulisLokal('vybite-agenda', S.agenda);
  toast('Agenda ditambahkan ✅');
  R();
}

/* ---------- SPLIT BILLS (fitur existing tetap berfungsi penuh) ---------- */
function split() {
  const { orang, item } = S.patungan;
  const total = item.reduce((s, i) => s + i[1], 0);
  const perOrang = orang.map((_, o) => item.reduce((s, i) => s + (i[2].includes(o) ? i[1] / i[2].length : 0), 0));
  return `
  ${headerHalaman('Split Bills 🧾', 'cal')}
  ${item.map((it, i) => `
    <div class="card" style="padding:12px;margin-bottom:8px">
      <div class="row sp"><b>${escHtml(it[0])}</b><span>${Rp(it[1])}</span></div>
      <div class="chips">${orang.map((o, j) => `<button class="chip ${it[2].includes(j) ? 'on' : ''}" onclick="gantiPeserta(${i},${j})">${escHtml(o)}</button>`).join('')}</div>
    </div>`).join('')}
  <div class="row">
    <input class="in" id="in1" placeholder="Item">
    <input class="in" id="in2" type="number" placeholder="Harga" style="width:110px">
    <button class="btn" onclick="tambahItem()">+</button>
  </div>
  <div class="hero" style="margin-top:16px">
    <b>Total ${Rp(total)}</b>
    ${orang.map((o, j) => `<div class="row sp"><span>${escHtml(o)}</span><b>${Rp(Math.round(perOrang[j]))}</b></div>`).join('')}
  </div>`;
}

function gantiPeserta(i, j) {
  const siapa = S.patungan.item[i][2], k = siapa.indexOf(j);
  if (k < 0) siapa.push(j); else if (siapa.length > 1) siapa.splice(k, 1);
  R();
}
function tambahItem() {
  const nama = $('#in1').value.trim(), harga = +$('#in2').value;
  if (!nama || !harga) return toast('Isi item & harga');
  S.patungan.item.push([nama, harga, S.patungan.orang.map((_, i) => i)]);
  R();
}
