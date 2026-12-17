/* =========================================================
   VYBITE - halaman/request.js
   Fitur: Request Reservasi & Surprise
   - Basic & Standard: Halaman Informasi & Benefit Premium + CTA Upgrade
   - Premium: Alur lengkap 5 Tahap:
     1. Pilih Restoran/Cafe (hanya yang menyediakan layanan)
     2. Pilih Jenis Request (Reservasi Meja, Birthday, Anniversary, Special Occasion, Other)
     3. Isi Formulir Request (10 komponen + kolom dinamis sesuai jenis request)
     4. Review & Kirim Request (ke restoran terpilih saja)
     5. Status Request (Menunggu Konfirmasi, Diterima, Ditolak, Selesai)
   ========================================================= */

const JENIS_REQUEST_OPSI = [
  {
    id: 'Reservasi Meja',
    ikon: '🪑',
    judul: 'Reservasi Meja',
    ringkas: 'Pesan meja untuk tanggal, jam, jumlah tamu, dan area tempat duduk pilihanmu.',
    tag: 'Meja & Waktu',
  },
  {
    id: 'Birthday Surprise',
    ikon: '🎂',
    judul: 'Birthday Surprise',
    ringkas: 'Siapkan kejutan ulang tahun sederhana seperti lilin di dessert, lagu ucapan, atau kartu meja.',
    tag: 'Ulang Tahun',
  },
  {
    id: 'Anniversary Surprise',
    ikon: '💐',
    judul: 'Anniversary Surprise',
    ringkas: 'Atur suasana meja romantis atau kejutan manis untuk perayaan anniversary bersama pasangan.',
    tag: 'Anniversary',
  },
  {
    id: 'Special Occasion',
    ikon: '🎉',
    judul: 'Special Occasion',
    ringkas: 'Rayakan momen kelulusan, dinner keluarga, arisan, atau pencapaian spesial lainnya.',
    tag: 'Acara Khusus',
  },
  {
    id: 'Other Request',
    ikon: '✨',
    judul: 'Other Request',
    ringkas: 'Permintaan khusus lainnya sesuai kebutuhan acaramu (alergi, tata meja, atau catatan unik).',
    tag: 'Permintaan Khusus',
  },
];

const STATUS_REQUEST_MAP = {
  menunggu:     { label: 'Menunggu Konfirmasi', ikon: '⏳', tag: 'y' },
  dikonfirmasi: { label: 'Diterima',            ikon: '✅', tag: 'b' },
  ditolak:      { label: 'Ditolak',             ikon: '✕',  tag: '' },
  selesai:      { label: 'Selesai',             ikon: '🎉', tag: 'p' },
};

/* ---------- HELPER AKSES & DATA ---------- */
function restoranDenganLayananRequest() {
  return semuaTempat().filter(p => p.reservasiTersedia);
}

function pastikanAksesPremiumRequest() {
  if (!punyaAkses('premium')) {
    S.req.modeTab = 'buat';
    S.req.tahap = 1;
    S.req.merchantId = null;
    S.req.jenis = null;
    toast('Layanan Request Reservasi & Surprise eksklusif untuk member Premium 👑');
    S.view = 'request';
    S.tab = 'request';
    R();
    return false;
  }
  return true;
}

/* ---------- ENTRY POINT HALAMAN ---------- */
function requestPage() {
  // Pengecekan sistem: pengguna Basic & Standard hanya dapat melihat halaman informasi & upgrade
  if (!punyaAkses('premium')) {
    return renderInfoRequestReservasi();
  }
  return renderHalamanRequestPremium();
}

/* ---------- A. HALAMAN INFORMASI UNTUK BASIC & STANDARD ---------- */
function renderInfoRequestReservasi() {
  const paketKini = namaTier(tierUser());
  const jumlahResto = restoranDenganLayananRequest().length;
  const contohResto = restoranDenganLayananRequest().slice(0, 4);

  return `
  ${judulVibi('Request Reservasi & Surprise 🎁', 'pose-wink', 'Atur meja favorit hingga kejutan spesial langsung ke restoran pilihanmu')}

  <!-- HERO EKSKLUSIF PREMIUM -->
  <div class="hero req-info-hero" style="margin-top:8px">
    <div class="row sp wrap" style="gap:16px">
      <div class="grow" style="min-width:240px">
        <span class="tag p" style="background:rgba(255,255,255,.88);color:#2D1520">👑 Layanan Eksklusif Member Premium</span>
        <h1 style="margin-top:10px;font-size:26px">Bikin Momen Makan Jadi Lebih Berkesan</h1>
        <p style="margin-top:8px;font-size:14px;line-height:1.55;max-width:600px">
          Dengan <b>Request Reservasi &amp; Surprise</b>, kamu tidak perlu bingung antre atau menelepon tempat makan satu per satu. Pilih restoran partner, tentukan meja, dan ajukan kejutan ulang tahun, anniversary, atau acara spesial langsung dari Vybite.
        </p>
        <div class="row wrap" style="margin-top:14px;gap:10px">
          <button class="btn s" style="background:#1F1D18;color:#fff;border-color:transparent" onclick="go('membership')">👑 Upgrade ke Premium</button>
          <button class="btn s" style="background:rgba(255,255,255,.92);color:#1F1D18" onclick="go('membership')">Lihat Paket Premium →</button>
        </div>
      </div>
      <div style="flex:none;text-align:center">
        ${vibi('sticker-best', 135, 'tengah')}
      </div>
    </div>
  </div>

  <!-- MANFAAT & LAYANAN YANG TERSEDIA -->
  <h2><span>✨ Manfaat & Layanan Tersedia</span></h2>
  <div class="g2">
    <div class="card" style="padding:16px">
      <div style="font-size:24px;margin-bottom:6px">🪑</div>
      <b style="font-size:15px">Reservasi Meja Prioritas</b>
      <div class="mut" style="margin-top:4px">Amankan meja sesuai tanggal, jam, jumlah tamu, serta preferensi area seperti taman outdoor, sudut tenang, atau ruang AC.</div>
    </div>
    <div class="card" style="padding:16px">
      <div style="font-size:24px;margin-bottom:6px">🎂</div>
      <b style="font-size:15px">Birthday Surprise</b>
      <div class="mut" style="margin-top:4px">Minta tim restoran menyiapkan kejutan ulang tahun sederhana seperti lilin di dessert, tulisan ucapan, atau lagu ulang tahun.</div>
    </div>
    <div class="card" style="padding:16px">
      <div style="font-size:24px;margin-bottom:6px">💐</div>
      <b style="font-size:15px">Anniversary Surprise</b>
      <div class="mut" style="margin-top:4px">Ciptakan suasana makan malam yang lebih hangat untuk perayaan anniversary dengan penataan meja dan catatan khusus.</div>
    </div>
    <div class="card" style="padding:16px">
      <div style="font-size:24px;margin-bottom:6px">🎉</div>
      <b style="font-size:15px">Special Occasion & Additional Request</b>
      <div class="mut" style="margin-top:4px">Cocok untuk dinner pasangan, perayaan kelulusan, reuni kecil, maupun permintaan tambahan sesuai kebutuhan acaramu.</div>
    </div>
  </div>

  <!-- CONTOH PENGGUNAAN FITUR -->
  <h2><span>💡 Contoh Penggunaan Fitur</span></h2>
  <div class="req-example-grid">
    <div class="card" style="padding:15px">
      <div class="mut" style="font-weight:700;color:var(--ink)">🎂 Contoh 1 · Birthday Surprise</div>
      <p style="margin-top:6px;font-size:13.5px">“Pesan meja taman outdoor untuk 4 orang pukul 17.30, minta tim cafe membawakan croffle dengan lilin dan ucapan ulang tahun untuk Nisa.”</p>
    </div>
    <div class="card" style="padding:15px">
      <div class="mut" style="font-weight:700;color:var(--ink)">💐 Contoh 2 · Anniversary Dinner</div>
      <p style="margin-top:6px;font-size:13.5px">“Booking meja sudut tenang untuk 2 orang pukul 19.00 dengan kartu ucapan meja dan hidangan penutup manis untuk perayaan ke-2 tahun.”</p>
    </div>
    <div class="card" style="padding:15px">
      <div class="mut" style="font-weight:700;color:var(--ink)">🪑 Contoh 3 · Reservasi Meja & Kelulusan</div>
      <p style="margin-top:6px;font-size:13.5px">“Amankan meja grup ber-AC untuk 6 orang setelah sidang skripsi agar langsung duduk nyaman tanpa menunggu antrean.”</p>
    </div>
  </div>

  <!-- RESTORAN PARTNER (PRATINJAU SAJA) -->
  <h2><span>🏪 ${jumlahResto} Restoran & Cafe Mendukung</span></h2>
  <div class="card" style="padding:14px 16px">
    <div class="row wrap" style="gap:10px">
      ${contohResto.map(p => `
        <div class="row" style="gap:8px;padding:6px 10px;border-radius:12px;background:var(--surface-soft)">
          <span style="font-size:18px">${p.emoji}</span>
          <div>
            <b style="font-size:13px">${p.nama}</b>
            <div class="mut" style="font-size:11px">${p.jenis} · ${teksJarak(p)}</div>
          </div>
        </div>`).join('')}
      <span class="mut" style="font-size:12.5px">dan ${Math.max(0, jumlahResto - contohResto.length)} tempat kuliner pilihan lainnya.</span>
    </div>
  </div>

  <!-- CTA UPGRADE PREMIUM -->
  <div class="card" style="padding:20px;margin-top:18px;border:1.5px solid var(--p);background:linear-gradient(135deg, rgba(255, 184, 208, .18), rgba(255, 216, 77, .12))">
    <div class="row sp wrap" style="gap:14px">
      <div class="grow">
        <div class="mut" style="font-weight:700;color:var(--ink)">Paket kamu saat ini: ${paketKini}</div>
        <b style="font-size:18px;display:block;margin-top:4px">Fitur Request Reservasi &amp; Surprise khusus pelanggan Premium</b>
        <div class="mut" style="margin-top:4px">
          Upgrade ke Vybite Premium (Rp100.000/bulan) untuk langsung memilih restoran, mengirim formulir request reservasi &amp; kejutan, serta memantau status konfirmasi secara real-time.
        </div>
      </div>
      <div class="row wrap" style="gap:8px">
        <button class="btn s" style="background:rgba(255,255,255,.92);color:#1F1D18" onclick="ujiCobaPaketDemo('premium')">🧪 Uji Coba Demo Premium</button>
        <button class="btn p" onclick="go('membership')">Upgrade ke Premium 👑</button>
      </div>
    </div>
  </div>`;
}

/* ---------- B. HALAMAN UTAMA PENGGUNA PREMIUM ---------- */
function renderHalamanRequestPremium() {
  const req = S.req;
  const daftarSaya = ambilDaftarRequestUser();
  const menungguCount = daftarSaya.filter(r => r.status === 'menunggu').length;

  return `
  <div class="judul-vibi">
    <div>
      <div class="mut" style="font-weight:700;color:var(--ink)">👑 Akses Member Premium Aktif</div>
      <h1>Request Reservasi &amp; Surprise</h1>
      <p class="mut" style="margin-top:4px">Ajukan reservasi meja atau kejutan spesial langsung ke restoran tujuanmu.</p>
    </div>
    ${vibi('sticker-best', 88)}
  </div>

  <!-- NAVIGASI MODE: BUAT REQUEST vs STATUS REQUEST -->
  <div class="row sp wrap" style="margin:12px 0 16px;gap:10px">
    <div class="segmented">
      <button class="${req.modeTab === 'buat' ? 'on' : ''}" onclick="bukaTabRequest('buat')">✨ Buat Request</button>
      <button class="${req.modeTab === 'status' ? 'on' : ''}" onclick="bukaTabRequest('status')">
        📋 Status Request (${daftarSaya.length})${menungguCount ? ` · ${menungguCount} Menunggu` : ''}
      </button>
    </div>
    ${req.modeTab === 'buat' && req.tahap > 1 ? `
      <button class="chip" onclick="resetAlurRequest()">↺ Mulai Ulang</button>` : ''}
  </div>

  ${req.modeTab === 'status'
    ? renderTahapStatusRequest(daftarSaya)
    : renderAlurBuatRequest()}`;
}

function renderStepperRequest(tahap) {
  const langkah = [
    [1, 'Pilih Restoran'],
    [2, 'Jenis Request'],
    [3, 'Isi Formulir'],
    [4, 'Review & Kirim'],
  ];
  return `
  <div class="req-stepper card" style="padding:12px 14px;margin-bottom:16px">
    <div class="req-step-row">
      ${langkah.map(([no, lbl]) => `
        <div class="req-step ${tahap === no ? 'aktif' : tahap > no ? 'selesai' : ''}">
          <span class="req-step-num">${tahap > no ? '✓' : no}</span>
          <span class="req-step-lbl">${lbl}</span>
        </div>`).join('')}
    </div>
  </div>`;
}

function renderAlurBuatRequest() {
  const req = S.req;
  return `
  ${renderStepperRequest(req.tahap)}
  ${req.tahap === 1 ? renderTahap1Restoran() :
    req.tahap === 2 ? renderTahap2Jenis() :
    req.tahap === 3 ? renderTahap3Form() :
    renderTahap4Review()}`;
}

/* ---------- TAHAP 1: PILIH RESTORAN / CAFE ---------- */
function renderTahap1Restoran() {
  const daftar = restoranDenganLayananRequest();

  return `
  <div style="margin-bottom:12px">
    <h2 style="margin:0 0 4px">Tahap 1 — Pilih Restoran atau Cafe</h2>
    <p class="mut">Menampilkan ${daftar.length} restoran &amp; cafe partner yang menyediakan layanan Request Reservasi &amp; Surprise.</p>
  </div>

  <div class="req-resto-grid">
    ${daftar.map(p => {
      const sk = hitungSkor(p);
      const buka = apakahBukaSekarang(p);
      return `
      <div class="card req-resto-card">
        <div class="req-resto-img">
          ${fotoTempat(p, 0)}
          <span class="skor glass">⭐ ${sk.rating} (${sk.jumlah})</span>
        </div>
        <div class="req-resto-body">
          <div class="row sp" style="gap:8px">
            <b style="font-size:16px;line-height:1.25">${p.nama}</b>
            <span class="tag ${buka ? 'y' : ''}">${buka ? 'Buka' : 'Tutup'}</span>
          </div>
          <div class="mut" style="margin-top:4px">📍 ${p.alamat} · <b style="color:var(--ink)">${teksJarak(p)}</b></div>
          <p style="font-size:13px;margin-top:8px;line-height:1.45">${p.deskripsi}</p>
          <div class="mut" style="font-size:12px;margin-top:6px">✨ Konsep: <b style="color:var(--ink)">${p.suasana}</b> · 🕒 ${p.jam}</div>

          <div style="margin-top:10px">
            <div class="mut" style="font-size:11.5px;font-weight:700;margin-bottom:4px">Layanan Tersedia:</div>
            <div class="chips wr">
              ${(p.layananReservasi || []).map(l => `<span class="tag y">${l}</span>`).join('')}
            </div>
          </div>

          <div style="margin-top:auto;padding-top:12px">
            <button class="btn w" onclick="pilihRestoranRequest('${p.id}')">Pilih Restoran →</button>
          </div>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

/* ---------- TAHAP 2: PILIH JENIS REQUEST ---------- */
function renderTahap2Jenis() {
  const p = dapatTempat(S.req.merchantId);
  if (!p || !p.reservasiTersedia) {
    S.req.tahap = 1;
    return renderTahap1Restoran();
  }
  const tersedia = new Set(p.layananReservasi || []);

  return `
  ${renderRestoTerpilihBar(p, true)}

  <div style="margin-bottom:12px">
    <h2 style="margin:0 0 4px">Tahap 2 — Pilih Jenis Request</h2>
    <p class="mut">Pilih jenis layanan yang ingin kamu ajukan kepada pihak <b>${p.nama}</b>.</p>
  </div>

  <div class="req-jenis-grid">
    ${JENIS_REQUEST_OPSI.map(op => {
      const didukung = tersedia.has(op.id) || op.id === 'Other Request';
      const aktif = S.req.jenis === op.id;
      return `
      <button type="button" class="card pcard req-jenis-card ${aktif ? 'aktif' : ''} ${didukung ? '' : 'nonaktif'}"
              onclick="${didukung ? `pilihJenisRequest('${op.id}')` : `toast('${p.nama} belum mendukung layanan ${op.judul}')`}">
        <div class="row sp" style="width:100%">
          <span style="font-size:28px">${op.ikon}</span>
          <span class="tag ${didukung ? 'y' : ''}">${didukung ? op.tag : 'Tidak Tersedia'}</span>
        </div>
        <b style="font-size:15.5px;margin-top:8px;display:block">${op.judul}</b>
        <span class="mut" style="margin-top:4px;display:block">${op.ringkas}</span>
      </button>`;
    }).join('')}
  </div>

  <div class="row" style="margin-top:16px">
    <button class="btn s" onclick="S.req.tahap=1;R()">← Kembali ke Daftar Restoran</button>
  </div>`;
}

/* ---------- TAHAP 3: ISI FORMULIR REQUEST ---------- */
function renderTahap3Form() {
  const p = dapatTempat(S.req.merchantId);
  if (!p || !p.reservasiTersedia) {
    S.req.tahap = 1;
    return renderTahap1Restoran();
  }
  const jenis = S.req.jenis || 'Reservasi Meja';
  const f = S.req.form;
  if (!f.namaPemesan) f.namaPemesan = S.nama || '';
  const opsiMeja = [...(p.preferensiMeja || []), 'Bebas / Rekomendasi Restoran'];
  if (!f.preferensiMeja || !opsiMeja.includes(f.preferensiMeja)) {
    f.preferensiMeja = opsiMeja[0];
  }

  return `
  ${renderRestoTerpilihBar(p, true)}

  <div class="card" style="padding:18px">
    <div class="row sp wrap" style="gap:8px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--line)">
      <div>
        <h2 style="margin:0">Tahap 3 — Isi Formulir Request</h2>
        <div class="mut" style="margin-top:2px">Lengkapi detail reservasi dan permintaan khususmu di bawah ini.</div>
      </div>
      <button class="chip" onclick="S.req.tahap=2;R()">Ubah Jenis (${jenis})</button>
    </div>

    <div class="req-form-grid">
      <!-- 1. Nama pemesan -->
      <div>
        <label class="req-lbl" for="req-nama">1. Nama Pemesan *</label>
        <input class="in" id="req-nama" placeholder="Nama lengkap pemesan" value="${escReqHtml(f.namaPemesan)}"
               oninput="S.req.form.namaPemesan=this.value">
      </div>

      <!-- 10. Nomor telepon atau kontak pengguna -->
      <div>
        <label class="req-lbl" for="req-kontak">2. Nomor Telepon / WhatsApp *</label>
        <input class="in" id="req-kontak" type="tel" placeholder="Contoh: 0812-3456-7890" value="${escReqHtml(f.kontak)}"
               oninput="S.req.form.kontak=this.value">
      </div>

      <!-- 2. Restoran/cafe yang dipilih (otomatis) -->
      <div>
        <label class="req-lbl">3. Restoran / Cafe Tujuan</label>
        <input class="in" value="${escReqHtml(p.nama)} (${escReqHtml(p.alamat)})" readonly style="background:var(--surface-soft);font-weight:600">
      </div>

      <!-- 3. Jenis request -->
      <div>
        <label class="req-lbl" for="req-jenis">4. Jenis Request</label>
        <select class="in" id="req-jenis" onchange="S.req.jenis=this.value;R()">
          ${JENIS_REQUEST_OPSI.filter(op => (p.layananReservasi || []).includes(op.id) || op.id === 'Other Request').map(op =>
            `<option value="${op.id}" ${jenis === op.id ? 'selected' : ''}>${op.ikon} ${op.judul}</option>`).join('')}
        </select>
      </div>

      <!-- 4. Tanggal reservasi atau acara -->
      <div>
        <label class="req-lbl" for="req-tgl">5. Tanggal Reservasi / Acara *</label>
        <input class="in" id="req-tgl" type="date" value="${escReqHtml(f.tanggal)}"
               onchange="S.req.form.tanggal=this.value">
      </div>

      <!-- 5. Waktu yang diinginkan -->
      <div>
        <label class="req-lbl" for="req-waktu">6. Waktu yang Diinginkan *</label>
        <input class="in" id="req-waktu" type="time" value="${escReqHtml(f.waktu)}"
               onchange="S.req.form.waktu=this.value">
      </div>

      <!-- 6. Jumlah orang -->
      <div>
        <label class="req-lbl" for="req-orang">7. Jumlah Orang *</label>
        <input class="in" id="req-orang" type="number" min="1" max="40" value="${Number(f.orang) || 2}"
               oninput="S.req.form.orang=Math.max(1, Number(this.value)||1)">
      </div>

      <!-- 7. Preferensi meja atau tempat -->
      <div>
        <label class="req-lbl" for="req-meja">8. Preferensi Meja / Tempat</label>
        <select class="in" id="req-meja" onchange="S.req.form.preferensiMeja=this.value">
          ${opsiMeja.map(m => `<option value="${escReqHtml(m)}" ${f.preferensiMeja === m ? 'selected' : ''}>${escReqHtml(m)}</option>`).join('')}
        </select>
      </div>
    </div>

    <!-- KOMPONEN DINAMIS SESUAI JENIS REQUEST -->
    ${renderKolomDinamisJenis(jenis, f)}

    <!-- 8. Detail kejutan atau permintaan khusus -->
    <div style="margin-top:12px">
      <label class="req-lbl" for="req-detail">9. Detail Kejutan / Permintaan Khusus</label>
      <textarea class="in area" id="req-detail" style="margin-top:6px"
                placeholder="${placeholderDetailRequest(jenis)}"
                oninput="S.req.form.detailKhusus=this.value">${escReqHtml(f.detailKhusus)}</textarea>
    </div>

    <!-- 9. Catatan tambahan -->
    <div style="margin-top:12px">
      <label class="req-lbl" for="req-catatan">10. Catatan Tambahan (opsional)</label>
      <textarea class="in area" id="req-catatan" style="margin-top:6px;min-height:68px"
                placeholder="Mis. Tolong siapkan kursi bayi, alergi kacang, atau datang 10 menit lebih awal untuk menaruh kado."
                oninput="S.req.form.catatan=this.value">${escReqHtml(f.catatan)}</textarea>
    </div>

    <div class="row sp wrap" style="margin-top:18px;gap:10px">
      <button class="btn s" onclick="S.req.tahap=2;R()">← Kembali</button>
      <button class="btn" onclick="keReviewRequest()">Lanjut ke Review →</button>
    </div>
  </div>`;
}

function renderKolomDinamisJenis(jenis, f) {
  if (jenis === 'Birthday Surprise') {
    return `
    <div class="req-dyn-box">
      <b style="font-size:13.5px;display:block;margin-bottom:8px">🎂 Detail Khusus Birthday Surprise</b>
      <div class="req-form-grid">
        <div>
          <label class="req-lbl" for="req-nama-ultah">Nama Orang yang Berulang Tahun *</label>
          <input class="in" id="req-nama-ultah" placeholder="Mis. Nisa / Kak Rani" value="${escReqHtml(f.namaUltah)}"
                 oninput="S.req.form.namaUltah=this.value">
        </div>
        <div>
          <label class="req-lbl" for="req-gaya-ultah">Bentuk Kejutan Sederhana</label>
          <select class="in" id="req-gaya-ultah" onchange="S.req.form.gayaUltah=this.value">
            ${['Lagu & Lilin di Dessert', 'Tulisan Ucapan di Piring Dessert', 'Kartu Ucapan & Lilin Meja', 'Hanya Siapkan Meja untuk Kado'].map(g =>
              `<option value="${g}" ${f.gayaUltah === g ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>`;
  }
  if (jenis === 'Anniversary Surprise') {
    return `
    <div class="req-dyn-box">
      <b style="font-size:13.5px;display:block;margin-bottom:8px">💐 Detail Khusus Anniversary Surprise</b>
      <div class="req-form-grid">
        <div>
          <label class="req-lbl" for="req-momen-anniv">Perayaan Ke-Berapa / Momen *</label>
          <input class="in" id="req-momen-anniv" placeholder="Mis. Anniversary ke-2 Tahun" value="${escReqHtml(f.momenAnniv)}"
                 oninput="S.req.form.momenAnniv=this.value">
        </div>
        <div>
          <label class="req-lbl" for="req-suasana-anniv">Suasana yang Diinginkan</label>
          <select class="in" id="req-suasana-anniv" onchange="S.req.form.suasanaAnniv=this.value">
            ${['Romantis & Hangat', 'Sudut Tenang & Privat', 'Outdoor Senja / Taman', 'Meja dengan Kartu Ucapan'].map(s =>
              `<option value="${s}" ${f.suasanaAnniv === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>`;
  }
  if (jenis === 'Special Occasion') {
    return `
    <div class="req-dyn-box">
      <b style="font-size:13.5px;display:block;margin-bottom:8px">🎉 Detail Khusus Special Occasion</b>
      <div>
        <label class="req-lbl" for="req-nama-acara">Jenis / Nama Acara *</label>
        <input class="in" id="req-nama-acara" placeholder="Mis. Perayaan Wisuda, Dinner Pasangan, Reuni Kecil, Syukuran" value="${escReqHtml(f.namaAcara)}"
               oninput="S.req.form.namaAcara=this.value">
      </div>
    </div>`;
  }
  if (jenis === 'Other Request') {
    return `
    <div class="req-dyn-box">
      <b style="font-size:13.5px;display:block;margin-bottom:8px">✨ Detail Topik Permintaan Khusus</b>
      <div>
        <label class="req-lbl" for="req-topik-lain">Topik Permintaan *</label>
        <input class="in" id="req-topik-lain" placeholder="Mis. Penataan Meja Presentasi, Menu Bebas Alergi, Kejutan Sahabat" value="${escReqHtml(f.topikLainnya)}"
               oninput="S.req.form.topikLainnya=this.value">
      </div>
    </div>`;
  }
  return `
  <div class="req-dyn-box">
    <b style="font-size:13.5px;display:block;margin-bottom:8px">🪑 Detail Tambahan Reservasi Meja</b>
    <div>
      <label class="req-lbl" for="req-keperluan">Keperluan Kunjungan</label>
      <select class="in" id="req-keperluan" onchange="S.req.form.keperluanMeja=this.value">
        ${['Makan Santai', 'Makan Keluarga', 'Nugas / Meeting', 'Nongkrong Rame-rame'].map(k =>
          `<option value="${k}" ${f.keperluanMeja === k ? 'selected' : ''}>${k}</option>`).join('')}
      </select>
    </div>
  </div>`;
}

function placeholderDetailRequest(jenis) {
  if (jenis === 'Birthday Surprise') return 'Contoh: Tolong bawakan dessert yang saya pesan bersama lilin sekitar pukul 19.30 saat kami selesai makan.';
  if (jenis === 'Anniversary Surprise') return 'Contoh: Mohon pilihkan meja sudut yang tenang dan siapkan tulisan "Happy Anniversary" di piring dessert.';
  if (jenis === 'Special Occasion') return 'Contoh: Kami merayakan kelulusan teman, mohon disiapkan meja yang nyaman untuk foto bersama.';
  if (jenis === 'Other Request') return 'Jelaskan permintaan khususmu secara rinci agar tim restoran mudah menyiapkannya.';
  return 'Contoh: Mohon meja agak jauh dari speaker, atau siapkan 1 kursi tambahan jika ada teman menyusul.';
}

/* ---------- TAHAP 4: REVIEW & KIRIM REQUEST ---------- */
function renderTahap4Review() {
  const p = dapatTempat(S.req.merchantId);
  if (!p) {
    S.req.tahap = 1;
    return renderTahap1Restoran();
  }
  const f = S.req.form;
  const jenis = S.req.jenis || 'Reservasi Meja';
  const ringkasanKhusus = susunRingkasanKhusus(jenis, f);

  return `
  ${renderRestoTerpilihBar(p, false)}

  <div class="card" style="padding:18px">
    <h2 style="margin:0 0 4px">Tahap 4 — Review &amp; Kirim Request</h2>
    <p class="mut" style="margin-bottom:14px">Periksa kembali seluruh informasi sebelum mengirim ke pihak <b>${p.nama}</b>.</p>

    <div class="req-review-list">
      <div class="req-review-row"><span>Restoran / Cafe Tujuan</span><b>${escReqHtml(p.nama)}</b></div>
      <div class="req-review-row"><span>Alamat Restoran</span><span>${escReqHtml(p.alamat)}</span></div>
      <div class="req-review-row"><span>Jenis Request</span><span class="tag y">${escReqHtml(jenis)}</span></div>
      <div class="req-review-row"><span>Nama Pemesan</span><b>${escReqHtml(f.namaPemesan)}</b></div>
      <div class="req-review-row"><span>Nomor Kontak</span><b>${escReqHtml(f.kontak)}</b></div>
      <div class="req-review-row"><span>Tanggal &amp; Waktu</span><b>${formatTanggalId(f.tanggal)} · ${escReqHtml(f.waktu)} WIB</b></div>
      <div class="req-review-row"><span>Jumlah Orang</span><b>${Number(f.orang) || 2} orang</b></div>
      <div class="req-review-row"><span>Preferensi Meja / Tempat</span><b>${escReqHtml(f.preferensiMeja)}</b></div>
      ${ringkasanKhusus ? `<div class="req-review-row"><span>Detail Spesifik (${escReqHtml(jenis)})</span><b>${escReqHtml(ringkasanKhusus)}</b></div>` : ''}
      ${f.detailKhusus ? `<div class="req-review-row"><span>Detail Kejutan / Permintaan</span><span>${escReqHtml(f.detailKhusus)}</span></div>` : ''}
      ${f.catatan ? `<div class="req-review-row"><span>Catatan Tambahan</span><span>${escReqHtml(f.catatan)}</span></div>` : ''}
    </div>

    <div class="glass" style="padding:12px 14px;margin-top:14px;font-size:12.5px">
      🔒 <b>Privasi &amp; Tujuan Request:</b> Permintaan ini hanya dikirimkan dan dikelola oleh <b>${escReqHtml(p.nama)}</b>. Status dapat kamu pantau di tab <b>Status Request</b>.
    </div>

    <div class="row sp wrap" style="margin-top:18px;gap:10px">
      <button class="btn s" onclick="S.req.tahap=3;R()">← Ubah Formulir</button>
      <button class="btn" onclick="kirimRequestReservasi()">🚀 Kirim Request</button>
    </div>
  </div>`;
}

/* ---------- TAHAP 5: STATUS REQUEST ---------- */
function renderTahapStatusRequest(daftarSaya) {
  const filter = S.req.filterStatus || 'semua';
  const hitung = st => daftarSaya.filter(r => r.status === st).length;
  const tampil = filter === 'semua' ? daftarSaya : daftarSaya.filter(r => r.status === filter);

  return `
  <div class="row sp wrap" style="gap:10px;margin-bottom:12px">
    <div>
      <h2 style="margin:0 0 2px">Status &amp; Riwayat Request</h2>
      <p class="mut">Pantau konfirmasi dari restoran/cafe yang kamu pilih.</p>
    </div>
    <button class="btn" style="padding:8px 14px;min-height:36px;font-size:12.5px" onclick="resetAlurRequest()">+ Buat Request Baru</button>
  </div>

  <div class="kpi-grid-4" style="margin-bottom:12px">
    <div class="card stat-card"><div class="mut">Menunggu Konfirmasi</div><b>${hitung('menunggu')}</b></div>
    <div class="card stat-card"><div class="mut">Diterima</div><b>${hitung('dikonfirmasi')}</b></div>
    <div class="card stat-card"><div class="mut">Ditolak</div><b>${hitung('ditolak')}</b></div>
    <div class="card stat-card"><div class="mut">Selesai</div><b>${hitung('selesai')}</b></div>
  </div>

  <div class="chips" style="margin-bottom:14px">
    ${[
      ['semua', `Semua (${daftarSaya.length})`],
      ['menunggu', `⏳ Menunggu Konfirmasi (${hitung('menunggu')})`],
      ['dikonfirmasi', `✅ Diterima (${hitung('dikonfirmasi')})`],
      ['ditolak', `✕ Ditolak (${hitung('ditolak')})`],
      ['selesai', `🎉 Selesai (${hitung('selesai')})`],
    ].map(c => `<button class="chip ${filter === c[0] ? 'on' : ''}" onclick="S.req.filterStatus='${c[0]}';R()">${c[1]}</button>`).join('')}
  </div>

  ${tampil.map(r => {
    const p = dapatTempat(r.merchantId);
    const st = STATUS_REQUEST_MAP[r.status] || { label: r.status, ikon: '•', tag: '' };
    return `
    <div class="card" style="padding:14px 16px;margin-bottom:10px">
      <div class="row sp wrap" style="gap:10px">
        <div class="row" style="gap:12px;min-width:210px;flex:1;cursor:pointer" onclick="${p ? `go('place','${p.id}')` : ''}">
          <div style="width:58px;height:58px;border-radius:14px;overflow:hidden;flex:none;background:var(--surface-soft)">
            ${p ? fotoTempat(p, 0) : '<div class="ph-emoji">🍽️</div>'}
          </div>
          <div style="min-width:0">
            <div class="row wrap" style="gap:6px">
              <b style="font-size:15.5px">${p ? escReqHtml(p.nama) : escReqHtml(r.merchantId)}</b>
              ${r.kodeRequest ? `<span class="mut" style="font-size:11.5px">· ${escReqHtml(r.kodeRequest)}</span>` : ''}
            </div>
            <div class="mut" style="margin-top:2px">
              ${escReqHtml(r.jenisRequest || 'Reservasi Meja')} · ${formatTanggalId(r.tanggal)} · ${escReqHtml(r.jam)} WIB · ${r.orang} orang
            </div>
            ${r.preferensiMeja ? `<div class="mut" style="font-size:12px">🪑 Meja: ${escReqHtml(r.preferensiMeja)} · Pemesan: ${escReqHtml(r.namaPemesan)}</div>` : ''}
          </div>
        </div>
        <span class="tag ${st.tag}">${st.ikon} ${st.label}</span>
      </div>

      ${(r.detailKhusus || r.catatan) ? `
        <div style="margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--surface-soft);font-size:12.5px">
          ${r.detailKhusus ? `<div><b>Detail Request:</b> ${escReqHtml(r.detailKhusus)}</div>` : ''}
          ${r.catatan ? `<div class="mut" style="margin-top:${r.detailKhusus ? '3px' : '0'}"><b>Catatan:</b> ${escReqHtml(r.catatan)}</div>` : ''}
        </div>` : ''}

      <div class="row sp wrap mut" style="margin-top:8px;font-size:11.5px">
        <span>Dikirim ${escReqHtml(r.dibuatPada || 'Baru saja')}</span>
        ${r.kontak ? `<span>Kontak: ${escReqHtml(r.kontak)}</span>` : ''}
      </div>
    </div>`;
  }).join('') || `
    <div class="card" style="padding:26px 20px;text-align:center">
      ${vibi('expr-curious', 110, 'tengah')}
      <b style="display:block;margin-top:8px">Belum ada request pada status ini</b>
      <div class="mut" style="margin:6px 0 14px">Kamu bisa mengajukan reservasi meja atau kejutan spesial ke restoran partner Vybite.</div>
      <button class="btn" onclick="resetAlurRequest()">+ Buat Request Baru</button>
    </div>`}`;
}

/* ---------- HELPER KOMPONEN & AKSI ---------- */
function renderRestoTerpilihBar(p, bisaGanti) {
  const sk = hitungSkor(p);
  return `
  <div class="card row sp wrap" style="padding:12px 14px;margin-bottom:14px;gap:12px">
    <div class="row" style="gap:10px;min-width:0;flex:1">
      <div style="width:50px;height:50px;border-radius:12px;overflow:hidden;flex:none;background:var(--surface-soft)">${fotoTempat(p, 0)}</div>
      <div style="min-width:0">
        <div class="mut" style="font-size:11.5px">Restoran Terpilih</div>
        <b style="font-size:15px">${p.nama}</b>
        <div class="mut" style="font-size:12px">⭐ ${sk.rating} · 📍 ${p.alamat}</div>
      </div>
    </div>
    ${bisaGanti ? `<button class="chip" onclick="S.req.tahap=1;R()">Ganti Restoran</button>` : ''}
  </div>`;
}

function ambilDaftarRequestUser() {
  const namaAktif = (S.nama || 'Alya').trim().toLowerCase();
  return (S.merchantReservations || []).filter(r =>
    r.milikUser || (r.namaPemesan || '').trim().toLowerCase() === namaAktif
  );
}

function susunRingkasanKhusus(jenis, f) {
  if (jenis === 'Birthday Surprise') {
    return [f.namaUltah ? `Yang berulang tahun: ${f.namaUltah}` : '', f.gayaUltah || ''].filter(Boolean).join(' · ');
  }
  if (jenis === 'Anniversary Surprise') {
    return [f.momenAnniv || '', f.suasanaAnniv ? `Suasana: ${f.suasanaAnniv}` : ''].filter(Boolean).join(' · ');
  }
  if (jenis === 'Special Occasion') {
    return f.namaAcara ? `Acara: ${f.namaAcara}` : '';
  }
  if (jenis === 'Other Request') {
    return f.topikLainnya ? `Topik: ${f.topikLainnya}` : '';
  }
  return f.keperluanMeja ? `Keperluan: ${f.keperluanMeja}` : '';
}

function escReqHtml(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function bukaTabRequest(tab) {
  if (!pastikanAksesPremiumRequest()) return;
  S.req.modeTab = tab;
  R();
}

function resetAlurRequest() {
  if (!pastikanAksesPremiumRequest()) return;
  S.req.modeTab = 'buat';
  S.req.tahap = 1;
  S.req.merchantId = null;
  S.req.jenis = null;
  R();
}

function pilihRestoranRequest(merchantId) {
  if (!pastikanAksesPremiumRequest()) return;
  const p = dapatTempat(merchantId);
  if (!p || !p.reservasiTersedia) {
    return toast('Restoran ini belum menyediakan layanan Request Reservasi & Surprise.');
  }
  S.req.modeTab = 'buat';
  S.req.merchantId = merchantId;
  S.req.jenis = null;
  S.req.form.preferensiMeja = (p.preferensiMeja && p.preferensiMeja[0]) || 'Bebas / Rekomendasi Restoran';
  S.req.tahap = 2;
  R();
  scrollTo(0, 0);
}

function mulaiRequestDariTempat(merchantId) {
  if (!punyaAkses('premium')) {
    go('request');
    return;
  }
  const p = dapatTempat(merchantId);
  if (!p || !p.reservasiTersedia) {
    return toast('Restoran ini belum membuka layanan Request Reservasi & Surprise.');
  }
  S.view = 'request';
  S.tab = 'request';
  S.req.modeTab = 'buat';
  S.req.merchantId = merchantId;
  S.req.jenis = null;
  S.req.form.preferensiMeja = (p.preferensiMeja && p.preferensiMeja[0]) || 'Bebas / Rekomendasi Restoran';
  S.req.tahap = 2;
  R();
  scrollTo(0, 0);
}

function pilihJenisRequest(jenis) {
  if (!pastikanAksesPremiumRequest()) return;
  S.req.jenis = jenis;
  S.req.tahap = 3;
  R();
  scrollTo(0, 0);
}

function keReviewRequest() {
  if (!pastikanAksesPremiumRequest()) return;
  const f = S.req.form;
  const jenis = S.req.jenis || 'Reservasi Meja';

  if (!(f.namaPemesan || '').trim()) return toast('Isi nama pemesan dulu ya.');
  if (!(f.kontak || '').trim()) return toast('Isi nomor telepon atau WhatsApp agar restoran bisa menghubungi kamu.');
  if (!f.tanggal) return toast('Pilih tanggal reservasi atau acara.');
  if (!f.waktu) return toast('Pilih waktu yang diinginkan.');
  if (!f.orang || Number(f.orang) < 1) return toast('Jumlah orang minimal 1.');

  if (jenis === 'Birthday Surprise' && !(f.namaUltah || '').trim()) {
    return toast('Isi nama orang yang berulang tahun untuk Birthday Surprise 🎂');
  }
  if (jenis === 'Anniversary Surprise' && !(f.momenAnniv || '').trim()) {
    return toast('Isi momen / perayaan anniversary ke-berapa 💐');
  }
  if (jenis === 'Special Occasion' && !(f.namaAcara || '').trim()) {
    return toast('Isi jenis atau nama acara spesialmu 🎉');
  }
  if (jenis === 'Other Request' && !(f.topikLainnya || '').trim()) {
    return toast('Isi topik permintaan khususmu ✨');
  }

  S.req.tahap = 4;
  R();
  scrollTo(0, 0);
}

function kirimRequestReservasi() {
  if (!pastikanAksesPremiumRequest()) return;
  const p = dapatTempat(S.req.merchantId);
  if (!p || !p.reservasiTersedia) return toast('Restoran tujuan tidak valid.');

  const f = S.req.form;
  const jenis = S.req.jenis || 'Reservasi Meja';
  const ringkasanKhusus = susunRingkasanKhusus(jenis, f);
  const gabungDetail = [ringkasanKhusus, (f.detailKhusus || '').trim()].filter(Boolean).join(' · ');

  const kodeRequest = 'REQ-' + Math.floor(105 + Math.random() * 890);

  if (!Array.isArray(S.merchantReservations)) S.merchantReservations = [];
  S.merchantReservations.unshift({
    id: 'rsv-' + Date.now(),
    kodeRequest,
    merchantId: p.id,
    namaPemesan: f.namaPemesan.trim(),
    kontak: f.kontak.trim(),
    jenisRequest: jenis,
    tanggal: f.tanggal,
    jam: f.waktu,
    orang: Math.max(1, Number(f.orang) || 2),
    preferensiMeja: f.preferensiMeja || 'Bebas / Rekomendasi Restoran',
    detailKhusus: gabungDetail || jenis,
    catatan: (f.catatan || '').trim(),
    status: 'menunggu',
    dibuatPada: `${tanggalIdSekarang()}, ${waktuSekarang()}`,
    milikUser: true,
  });
  tulisLokal('vybite-m-reservasi', S.merchantReservations);

  // Tambahkan ke agenda pribadi kalender juga agar terintegrasi
  const tglAngka = Number((f.tanggal || '').split('-')[2]) || 12;
  S.agenda.push([tglAngka, `${jenis}: ${p.nama} (${f.waktu})`]);
  tulisLokal('vybite-agenda', S.agenda);

  // Reset form sebagian & arahkan ke Status Request
  S.req.form.detailKhusus = '';
  S.req.form.catatan = '';
  S.req.form.namaUltah = '';
  S.req.form.momenAnniv = '';
  S.req.form.namaAcara = '';
  S.req.form.topikLainnya = '';
  S.req.tahap = 1;
  S.req.merchantId = null;
  S.req.jenis = null;
  S.req.modeTab = 'status';
  S.req.filterStatus = 'semua';

  toast(`Request ${kodeRequest} berhasil dikirim dan menunggu konfirmasi ${p.nama}! 🎉`);
  R();
  scrollTo(0, 0);
}
