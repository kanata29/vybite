/* =========================================================
   VYBITE - halaman/support.js
   Hybrid Customer Service (Help Center):
   1. Asisten FAQ Lokal Vibi (Rule-based / Offline FAQ Matcher)
   2. Sistem Tiket Human CS (Buat Tiket, Status & Balasan Admin/CS)
   3. Daftar FAQ Interaktif & Replay Panduan
   ========================================================= */

const PROMPT_CEPATA_CS = [
  'Cara pakai QR voucher',
  'Promo pelajar & mahasiswa',
  'Beda Basic, Standard & Premium',
  'Request Reservasi & Surprise',
  'Cara pakai peta Near Me',
  'Hubungi Human CS',
];

const STATUS_TIKET_META = {
  'Menunggu Balasan': { tag: 'p', ikon: '⏳' },
  'Diproses':         { tag: 'y', ikon: '🛠️' },
  'Selesai':          { tag: 'b', ikon: '✅' },
};

function jawabAsistenLokal(pertanyaan) {
  const q = String(pertanyaan || '').toLowerCase();

  if (q.includes('human') || q.includes('cs') || q.includes('admin') || q.includes('keluhan') || q.includes('lapor')) {
    return {
      teks: 'Untuk bantuan tim manusia (Human CS), kamu bisa langsung membuat tiket di tab "🎧 Tiket Human CS". Tim Admin Dashboard kami bisa membalas langsung di riwayat tiketmu!',
      aksi: { label: 'Buat Tiket Human CS →', fn: "S.csTab='tiket';R()" },
    };
  }
  if (q.includes('qr') || q.includes('voucher') || q.includes('redeem') || q.includes('deals')) {
    return {
      teks: 'Cara pakai voucher Vybite Deals: (1) Pilih voucher di menu Deals → klik Beli / Klaim Gratis → (2) Buka Profile → My Vouchers → Lihat QR Code → (3) Tunjukkan QR standar ISO ke kasir merchant untuk dikonfirmasi.',
      aksi: { label: 'Buka My Vouchers 🎫', fn: "go('myVouchers')" },
    };
  }
  if (q.includes('pelajar') || q.includes('mahasiswa') || q.includes('ktm') || q.includes('gratis')) {
    return {
      teks: 'Voucher khusus Pelajar & Mahasiswa bisa diklaim Rp0 jika kategori akunmu sesuai (ubah di Profile atau Onboarding). Saat di kasir, cukup tunjukkan QR Code My Vouchers bersama kartu pelajar / KTM aktif.',
      aksi: { label: 'Lihat Voucher Pelajar 🎓', fn: "S.dealTab='pelajar';go('deals')" },
    };
  }
  if (q.includes('basic') || q.includes('standard') || q.includes('premium') || q.includes('paket') || q.includes('membership') || q.includes('harga')) {
    return {
      teks: 'Vybite punya 3 paket: Basic (Gratis, maks. 10 favorit), Standard (Rp50rb/bln — Unlimited favorit, Calendar penuh, Squad Bites, Bucket List), dan Premium (Rp100rb/bln — Request Reservasi & Surprise, Food Trail Planner, Rekomendasi Kontekstual). Kamu juga bisa klik "Uji Coba Demo Gratis" untuk tes semua fitur tanpa biaya!',
      aksi: { label: 'Buka Halaman Membership 👑', fn: "go('membership')" },
    };
  }
  if (q.includes('reservasi') || q.includes('surprise') || q.includes('ulang tahun') || q.includes('anniversary') || q.includes('kejutan')) {
    return {
      teks: 'Fitur Request Reservasi & Surprise ada di menu navigasi utama! Pengguna Basic/Standard bisa melihat info layanan, sementara member Premium bisa memilih restoran, jenis kejutan, tanggal/waktu, preferensi meja, dan memantau status konfirmasi dari restoran.',
      aksi: { label: 'Buka Request Reservasi 🎁', fn: "go('request')" },
    };
  }
  if (q.includes('peta') || q.includes('near') || q.includes('lokasi') || q.includes('gps') || q.includes('jarak')) {
    return {
      teks: 'Di menu Explore, aktifkan tab "📍 Peta" atau chip "📍 Near Me". Vybite memakai OpenStreetMap (Leaflet) gratis tanpa API berbayar untuk menampilkan jarak Haversine & rute Google Maps ke restoran Semarang!',
      aksi: { label: 'Buka Peta Explore 📍', fn: "S.f.peta=true;go('explore')" },
    };
  }
  if (q.includes('merchant') || q.includes('toko') || q.includes('bisnis') || q.includes('menu')) {
    return {
      teks: 'Pemilik usaha kuliner bisa masuk ke Merchant Dashboard lewat Profile → Mode Merchant. Kelola profil, jam operasional, dan edit/tambah menu gratis selamanya di Merchant Basic!',
      aksi: { label: 'Lihat Cara di Profile 🏪', fn: "go('profile')" },
    };
  }
  return {
    teks: 'Pertanyaanmu sudah kucatat! Untuk topik spesifik di luar FAQ otomatis (mis. kendala akun, salah redeem, atau kerja sama merchant), silakan buat tiket di tab "🎧 Tiket Human CS" agar dibalas oleh Admin.',
    aksi: { label: 'Eskalasi ke Human CS 🎧', fn: "S.csTab='tiket';R()" },
  };
}

function kirimPesanAsistenCS(teksOpsi = null) {
  const input = $('#cs-chat-input');
  const teks = (teksOpsi != null ? teksOpsi : (input ? input.value : '')).trim();
  if (!teks) return toast('Tulis pertanyaanmu dulu ya');

  if (!Array.isArray(S.csChat)) S.csChat = [];
  const jam = waktuSekarang();
  S.csChat.push({ id: 'u-' + Date.now(), dari: 'user', waktu: jam, teks });

  const jawab = jawabAsistenLokal(teks);
  S.csChat.push({
    id: 'v-' + (Date.now() + 1),
    dari: 'vibi',
    waktu: jam,
    teks: jawab.teks,
    aksi: jawab.aksi || null,
  });
  if (input && teksOpsi == null) input.value = '';
  tulisLokal('vybite-cs-chat', S.csChat);
  R();
}

function kirimTiketCS() {
  const kat = ($('#cs-tk-kat') && $('#cs-tk-kat').value) || 'Lainnya';
  const subjek = ($('#cs-tk-subjek') && $('#cs-tk-subjek').value || '').trim();
  const desk = ($('#cs-tk-desk') && $('#cs-tk-desk').value || '').trim();
  const kontak = ($('#cs-tk-kontak') && $('#cs-tk-kontak').value || '').trim() || (S.auth && S.auth.email) || 'Mode Tamu';

  if (!subjek) return toast('Isi judul / subjek keluhan terlebih dahulu.');
  if (!desk) return toast('Jelaskan detail pertanyaan atau kendalamu.');

  const id = 'CS-' + Math.floor(2100 + Math.random() * 7800);
  const baru = {
    id,
    kategori: kat,
    subjek,
    deskripsi: desk,
    namaPengirim: S.nama || 'Tamu Vybite',
    kontak,
    status: 'Menunggu Balasan',
    dibuatPada: `${tanggalIdSekarang()}, ${waktuSekarang()}`,
    balasan: [],
  };
  if (!Array.isArray(S.supportTickets)) S.supportTickets = [];
  S.supportTickets.unshift(baru);
  S.csActiveTicketId = id;
  tulisLokal('vybite-cs-tickets', S.supportTickets);
  toast(`Tiket ${id} dikirim! Status: Menunggu Balasan 🎧`);
  R();
}

function balasTiketDariUser(ticketId) {
  const el = $('#cs-user-reply-' + ticketId);
  const teks = (el && el.value || '').trim();
  if (!teks) return toast('Tulis pesan balasan dulu.');
  const t = (S.supportTickets || []).find(x => x.id === ticketId);
  if (!t) return;
  if (!Array.isArray(t.balasan)) t.balasan = [];
  t.balasan.push({
    dari: S.nama || 'Pengguna',
    waktu: `${tanggalIdSekarang()}, ${waktuSekarang()}`,
    pesan: teks,
  });
  if (t.status === 'Selesai') t.status = 'Menunggu Balasan';
  tulisLokal('vybite-cs-tickets', S.supportTickets);
  toast('Pesan lanjutan terkirim ✅');
  R();
}

function helpCenter() {
  const tab = S.csTab || 'asisten';
  const tickets = S.supportTickets || [];
  const terbuka = tickets.filter(t => t.status !== 'Selesai').length;
  const activeTicket = tickets.find(t => t.id === S.csActiveTicketId) || tickets[0] || null;

  return `
  ${headerHalaman('Pusat Bantuan & Hybrid CS 🎧', 'profile')}

  <div class="judul-vibi">
    <div>
      <span class="tag y">Hybrid CS · FAQ Lokal + Tiket Human CS</span>
      <p class="mut" style="margin-top:6px">Tanya cepat lewat Asisten Vibi (mode aturan lokal/offline) atau kirim tiket ke Human CS untuk penanganan manual.</p>
    </div>
    ${vibi('expr-curious', 88)}
  </div>

  <div class="row sp wrap" style="margin:10px 0 14px;gap:8px">
    <div class="segmented">
      <button class="${tab === 'asisten' ? 'on' : ''}" onclick="S.csTab='asisten';R()">🤖 Asisten Vibi (FAQ)</button>
      <button class="${tab === 'tiket' ? 'on' : ''}" onclick="S.csTab='tiket';R()">🎧 Tiket Human CS (${tickets.length}${terbuka ? ` · ${terbuka} Aktif` : ''})</button>
    </div>
    <button class="chip" onclick="mulaiTourPanduan()">📖 Putar Ulang Panduan</button>
  </div>

  ${tab === 'asisten' ? `
    <div class="card" style="padding:14px;margin-bottom:14px">
      <div class="row sp wrap" style="gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--line)">
        <div>
          <b>Asisten FAQ Vibi (Otomatis Lokal)</b>
          <div class="mut" style="font-size:11.5px">Berbasis kata kunci FAQ lokal · Bukan layanan AI berbayar / agen live real-time</div>
        </div>
        <button class="chip" onclick="S.csTab='tiket';R()">Hubungi Human CS →</button>
      </div>

      <div class="cs-chat-box">
        ${(S.csChat || []).map(msg => `
          <div class="cs-msg ${msg.dari === 'user' ? 'user' : 'vibi'}">
            <div class="cs-msg-bubble">
              <div>${escHtml(msg.teks)}</div>
              ${msg.aksi ? `<button class="chip on" style="margin-top:8px;font-size:11.5px" onclick="${msg.aksi.fn}">${escHtml(msg.aksi.label)}</button>` : ''}
            </div>
            <div class="mut" style="font-size:10.5px;margin-top:3px">${msg.dari === 'user' ? escHtml(S.nama || 'Kamu') : 'Vibi FAQ'} · ${escHtml(msg.waktu)}</div>
          </div>`).join('')}
      </div>

      <div class="chips wr" style="margin:10px 0">
        ${PROMPT_CEPATA_CS.map(p => `<button class="chip" onclick="kirimPesanAsistenCS('${escHtml(p)}')">${escHtml(p)}</button>`).join('')}
      </div>

      <div class="row" style="gap:8px">
        <input class="in grow" id="cs-chat-input" placeholder="Ketik pertanyaan (mis. cara redeem voucher QR, near me…)"
               onkeydown="if(event.key==='Enter') kirimPesanAsistenCS()">
        <button class="btn" onclick="kirimPesanAsistenCS()">Kirim</button>
      </div>
    </div>
  ` : `
    <div class="card" style="padding:16px;margin-bottom:14px">
      <b>📩 Buat Tiket Bantuan Human CS</b>
      <div class="mut" style="margin:3px 0 10px">Simulasi alur eskalasi keluhan: tiket masuk ke antrean Admin Dashboard dan balasannya tampil di riwayat bawah.</div>
      <div class="g2" style="gap:8px">
        <div>
          <label class="req-lbl" for="cs-tk-kat">Kategori Masalah</label>
          <select class="in" id="cs-tk-kat">
            <option value="Voucher & QR">Voucher &amp; QR</option>
            <option value="Akun & Login">Akun &amp; Login</option>
            <option value="Membership">Membership</option>
            <option value="Reservasi & Event">Reservasi &amp; Event</option>
            <option value="Laporan Merchant">Laporan Merchant</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>
        <div>
          <label class="req-lbl" for="cs-tk-kontak">Email / WhatsApp Balasan</label>
          <input class="in" id="cs-tk-kontak" placeholder="email@contoh.com / 0812..." value="${escHtml((S.auth && S.auth.email) || '')}">
        </div>
      </div>
      <div style="margin-top:8px">
        <label class="req-lbl" for="cs-tk-subjek">Subjek Keluhan *</label>
        <input class="in" id="cs-tk-subjek" placeholder="Ringkasan kendalamu (mis. QR voucher belum berubah status)">
      </div>
      <div style="margin-top:8px">
        <label class="req-lbl" for="cs-tk-desk">Detail Pertanyaan / Kronologi *</label>
        <textarea class="in area" id="cs-tk-desk" style="min-height:74px" placeholder="Jelaskan kendala atau pertanyaan agar tim CS mudah membantu…"></textarea>
      </div>
      <button class="btn w" style="margin-top:10px" onclick="kirimTiketCS()">Kirim Tiket ke Human CS 🎧</button>
    </div>

    <h2>Riwayat Tiket Saya (${tickets.length})</h2>
    <div class="chips wr" style="margin-bottom:10px">
      ${tickets.map(t => {
        const meta = STATUS_TIKET_META[t.status] || { tag: '', ikon: '•' };
        return `<button class="chip ${activeTicket && activeTicket.id === t.id ? 'on' : ''}" onclick="S.csActiveTicketId='${escHtml(t.id)}';R()">${meta.ikon} ${escHtml(t.id)} · ${escHtml(t.status)}</button>`;
      }).join('')}
    </div>

    ${activeTicket ? (() => {
      const meta = STATUS_TIKET_META[activeTicket.status] || { tag: '', ikon: '•' };
      return `
      <div class="card" style="padding:16px;margin-bottom:14px">
        <div class="row sp wrap" style="gap:8px">
          <div>
            <div class="row wrap" style="gap:6px">
              <b>${escHtml(activeTicket.id)} — ${escHtml(activeTicket.subjek)}</b>
              <span class="tag">${escHtml(activeTicket.kategori)}</span>
            </div>
            <div class="mut" style="font-size:12px;margin-top:2px">Dikirim oleh ${escHtml(activeTicket.namaPengirim)} · ${escHtml(activeTicket.dibuatPada)}</div>
          </div>
          <span class="tag ${meta.tag}">${meta.ikon} ${escHtml(activeTicket.status)}</span>
        </div>

        <div class="glass" style="padding:12px;margin-top:10px;font-size:13px">${escHtml(activeTicket.deskripsi)}</div>

        <div style="margin-top:12px">
          <div class="mut" style="font-weight:700;margin-bottom:6px">Percakapan Tiket (${(activeTicket.balasan || []).length})</div>
          ${(activeTicket.balasan || []).map(b => `
            <div style="padding:9px 12px;border-radius:12px;margin-bottom:6px;background:${b.dari.includes('Admin') ? 'rgba(255,216,77,.18)' : 'var(--surface-soft)'}">
              <div class="row sp"><b style="font-size:12.5px">${escHtml(b.dari)}</b><span class="mut" style="font-size:11px">${escHtml(b.waktu)}</span></div>
              <div style="font-size:13px;margin-top:3px">${escHtml(b.pesan)}</div>
            </div>`).join('') || '<div class="mut" style="font-size:12.5px">Belum ada balasan dari Human CS. Kamu bisa membalas dari Admin Dashboard → Tiket CS untuk menguji alur ini.</div>'}
        </div>

        <div class="row" style="gap:8px;margin-top:10px">
          <input class="in grow" id="cs-user-reply-${escHtml(activeTicket.id)}" placeholder="Tulis pesan lanjutan…">
          <button class="btn s" onclick="balasTiketDariUser('${escHtml(activeTicket.id)}')">Kirim Balasan</button>
        </div>
      </div>`;
    })() : ''}
  `}

  <h2>Pertanyaan Umum (FAQ)</h2>
  <div style="margin-top:8px">
    ${FAQ_VYBITE.map(f => `
      <div class="card" style="padding:14px;margin-bottom:10px">
        <b style="display:block;margin-bottom:4px">${f[0]}</b>
        <div class="mut" style="font-size:13px">${f[1]}</div>
      </div>`).join('')}
  </div>`;
}
