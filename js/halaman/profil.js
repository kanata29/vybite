/* =========================================================
   VYBITE - halaman/profil.js
   profile()     = Profil Pengguna, Membership, My Vouchers, Saved,
                   Bucket List, Mode Merchant, Panduan Penggunaan,
                   Settings Tema & Help Center.
   saved()       = Saved Places (maks 10 untuk Basic, Unlimited Standard+)
   savedEvents() = Event Tersimpan
   helpCenter()  = Pusat Bantuan & FAQ
   ========================================================= */

const PILIHAN_TEMA = [['light', '☀️ Terang'], ['dark', '🌙 Gelap'], ['auto', '🖥️ Otomatis']];
const BADGES = ['🔥 Streak 7', '🍜 Noodle Hunter', '☕ Kopi Addict', '💎 Gem Finder'];

function setProfileAuthTab(tab) {
  S.profileAuthTab = tab === 'register' ? 'register' : 'login';
  R();
}

function renderProfileAuthGate() {
  const tab = S.profileAuthTab === 'register' ? 'register' : 'login';
  return `
  <div style="max-width:520px;margin:8px auto 0">
    <div class="card" style="padding:22px 20px">
      <div style="text-align:center;margin-bottom:16px">
        ${vibi('expr-happy', 80, 'tengah')}
        <h1 style="margin-top:8px">Masuk ke Vybite</h1>
        <div class="mut" style="margin-top:4px;font-size:13px">
          Masuk atau buat akun singkat untuk menyimpan favorit, voucher QR, &amp; reservasi — atau lanjut langsung sebagai Guest.
        </div>
      </div>

      <div class="chips" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px">
        <button class="chip ${tab === 'login' ? 'on' : ''}" style="justify-content:center;padding:10px" onclick="setProfileAuthTab('login')">Masuk</button>
        <button class="chip ${tab === 'register' ? 'on' : ''}" style="justify-content:center;padding:10px" onclick="setProfileAuthTab('register')">Buat Akun</button>
      </div>

      ${tab === 'login' ? `
        <form onsubmit="event.preventDefault();masukSederhana()" style="display:grid;gap:10px">
          <div>
            <label class="mut" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px" for="login-username">Username</label>
            <input class="in" id="login-username" placeholder="Contoh: alya atau @raka_kuliner" autocomplete="username">
          </div>
          <div>
            <label class="mut" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px" for="login-sandi">Kata Sandi <span style="font-weight:400">(opsional untuk demo)</span></label>
            <input class="in" id="login-sandi" type="password" placeholder="Boleh dikosongkan" autocomplete="current-password">
          </div>
          <button type="submit" class="btn w" style="margin-top:4px">Masuk Sekarang →</button>
        </form>
      ` : `
        <form onsubmit="event.preventDefault();buatAkunSederhana()" style="display:grid;gap:10px">
          <div class="g2" style="gap:10px">
            <div>
              <label class="mut" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px" for="reg-nama">Nama Panggilan / Lengkap</label>
              <input class="in" id="reg-nama" placeholder="Contoh: Raka Pratama" autocomplete="name">
            </div>
            <div>
              <label class="mut" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px" for="reg-username">Username</label>
              <input class="in" id="reg-username" placeholder="Contoh: raka_kuliner" autocomplete="username">
            </div>
          </div>
          <div class="g2" style="gap:10px">
            <div>
              <label class="mut" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px" for="reg-telepon">Nomor Telepon / WhatsApp</label>
              <input class="in" id="reg-telepon" type="tel" placeholder="Contoh: 0812-3456-7890" autocomplete="tel">
            </div>
            <div>
              <label class="mut" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px" for="reg-kat">Kategori</label>
              <select class="in" id="reg-kat">
                ${KATEGORI_AKUN.map(k => `<option value="${k[0]}" ${k[0] === 'mhs' ? 'selected' : ''}>${k[1]} ${k[2]}</option>`).join('')}
              </select>
            </div>
          </div>
          <div>
            <label class="mut" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px" for="reg-email">Email <span style="font-weight:400">(opsional)</span></label>
            <input class="in" id="reg-email" type="email" placeholder="nama@email.com" autocomplete="email">
          </div>
          <button type="submit" class="btn w" style="margin-top:4px">Buat Akun &amp; Masuk →</button>
        </form>
      `}

      <div class="row" style="gap:10px;margin:14px 0">
        <div style="flex:1;height:1px;background:var(--line)"></div>
        <span class="mut" style="font-size:12px">atau</span>
        <div style="flex:1;height:1px;background:var(--line)"></div>
      </div>

      <button class="btn s w" onclick="masukSebagaiGuest()">👤 Masuk sebagai Guest (Tanpa Akun)</button>

      <div style="margin-top:16px;padding-top:12px;border-top:1px dashed var(--line)">
        <div class="mut" style="font-size:11.5px;font-weight:700;margin-bottom:6px">Atau coba cepat 1-klik akun demo (atau ketik username-nya):</div>
        <div class="chips wr">
          ${(S.usersRegistered || []).map(u => {
            const uname = u.username || (u.email ? u.email.split('@')[0] : 'user');
            return `
            <button class="chip" onclick="masukSebagaiAkunDemo('${escHtml(u.id)}')">
              ${u.role === 'admin' ? '🛠️' : u.role === 'merchant' ? '🏪' : u.tier === 'premium' ? '👑' : '🎓'} @${escHtml(uname)} · ${escHtml(u.nama)}
            </button>`;
          }).join('')}
        </div>
      </div>
    </div>
  </div>`;
}

function profile() {
  const auth = S.auth || { loggedIn: false, mode: 'guest', role: 'user', username: '', telepon: '', email: '', sessionChosen: false };
  if (!auth.loggedIn && !auth.sessionChosen) {
    return renderProfileAuthGate();
  }

  const namaRaw = S.nama || 'Tamu Vybite';
  const nama = escHtml(namaRaw);
  const usernameRaw = (auth.username || S.username || namaRaw.toLowerCase().replace(/[^a-z0-9._]/g, '') || 'tamuvybite').replace(/^@+/, '');
  const handle = escHtml(usernameRaw);
  const teleponRaw = auth.telepon || S.telepon || '';
  const jumlahUlasan = semuaTempat().reduce((s, p) => s + ulasanUser(p.id).length, 0);
  const paket = namaTier(tierUser());
  const voucherAktif = S.myVouchers.filter(v => v.status === 'active').length;
  const labelModeAuth = auth.loggedIn
    ? `🔐 Akun Aktif (@${handle}${teleponRaw ? ' · 📞 ' + escHtml(teleponRaw) : ''}) · Role ${escHtml((auth.role || 'user').toUpperCase())}`
    : '👤 Mode Guest (Tanpa Akun)';

  return `
  <div style="text-align:center;margin-top:8px">
    <div class="av" style="width:76px;height:76px;margin:auto;font-size:30px">${nama[0]}</div>
    <h1 style="margin-top:10px">${nama}</h1>
    <div class="mut" style="margin-top:2px">@${handle} · ${NAMA_AKUN[S.kat] || 'Umum'} · ${namaLokasi()}</div>
    <div class="mut" style="margin-top:4px;font-size:12px">${labelModeAuth}</div>
    <div class="row c wrap" style="gap:8px;margin-top:8px">
      <span class="mut">${S.verif ? '✅ Terverifikasi' : 'Belum terverifikasi'}</span>
      <span class="mut" aria-hidden="true">·</span>
      <a style="font-weight:700;color:var(--ink);cursor:pointer;text-decoration:underline;text-underline-offset:2px" onclick="go('membership')">👑 Member ${paket}</a>
      <span class="mut" aria-hidden="true">·</span>
      <button class="chip" style="min-height:28px;padding:3px 10px;font-size:12px" onclick="keluarKeLayarLogin()">
        ${auth.loggedIn ? '🚪 Keluar Akun' : '🔐 Masuk / Buat Akun'}
      </button>
    </div>
  </div>

  <div class="card profile-stats">
    <div style="cursor:pointer" onclick="go('saved')"><b>${S.saved.size}${tierUser() === 'basic' ? '/10' : ''}</b><div class="mut">Saved</div></div>
    <div style="cursor:pointer" onclick="go('myVouchers')"><b>${voucherAktif}</b><div class="mut">Voucher</div></div>
    <div><b>${jumlahUlasan}</b><div class="mut">Ulasan</div></div>
    <div><b>1.240</b><div class="mut">Jajan Score</div></div>
  </div>

  ${S.verif ? '' : `<button class="btn w" style="margin-bottom:12px" onclick="S.verif=true;simpanProfilUser();toast('Akun terverifikasi (simulasi) ✅');R()">Verifikasi akun (simulasi)</button>`}

  <!-- SWITCH AKUN CEPAT & DEMO PERSONA -->
  <div class="card" style="padding:16px;margin-bottom:12px">
    <div class="row sp wrap" style="gap:8px;margin-bottom:10px">
      <div>
        <b>🔐 Sesi Akun &amp; Uji Paket</b>
        <div class="mut" style="font-size:12px">${auth.loggedIn ? `Masuk sebagai @${handle} (${nama})` : 'Sedang menggunakan Mode Guest — bisa masuk atau buat akun kapan saja.'}</div>
      </div>
      <div class="row wrap" style="gap:6px">
        ${auth.loggedIn
          ? `<button class="chip" onclick="keluarKeLayarLogin()">Keluar Akun</button>`
          : `<button class="chip on" onclick="keluarKeLayarLogin()">Masuk / Buat Akun</button>`}
      </div>
    </div>

    <div class="mut" style="font-size:11.5px;font-weight:700;margin-bottom:6px">1-Klik Demo Persona (Uji Role &amp; Paket):</div>
    <div class="chips wr">
      ${(S.usersRegistered || []).map(u => {
        const uname = u.username || (u.email ? u.email.split('@')[0] : 'user');
        return `
        <button class="chip ${auth.loggedIn && auth.username === uname ? 'on' : ''}" onclick="masukSebagaiAkunDemo('${escHtml(u.id)}')">
          ${u.role === 'admin' ? '🛠️' : u.role === 'merchant' ? '🏪' : u.tier === 'premium' ? '👑' : '🎓'} @${escHtml(uname)} · ${escHtml(u.role === 'user' ? namaTier(u.tier) : u.role)}
        </button>`;
      }).join('')}
    </div>
  </div>

  <!-- KARTU MEMBERSHIP -->
  <div class="hero" style="padding:18px 20px;margin-bottom:12px" onclick="go('membership')">
    <div class="row sp wrap" style="gap:12px">
      <div class="grow">
        <div class="mut-dark">Status Langganan</div>
        <b style="font-size:18px;display:block;margin-top:2px">Vybite ${paket}</b>
        <div class="mut-dark" style="font-weight:500">Aktif s.d. ${S.membership.aktifSampai}</div>
      </div>
      <div class="row wrap" style="gap:6px">
        ${tierUser() !== 'premium' ? `<button class="btn s" style="background:rgba(255,255,255,.92);color:#1F1D18" onclick="event.stopPropagation();ujiCobaPaketDemo('premium')">🧪 Demo Premium</button>` : ''}
        <button class="btn s" style="background:rgba(255,255,255,.92);color:#1F1D18" onclick="event.stopPropagation();go('membership')">
          ${tierUser() === 'premium' ? 'Kelola Paket' : 'Upgrade Membership 👑'}
        </button>
      </div>
    </div>
  </div>

  <!-- MODE MERCHANT & ADMIN SWITCHER -->
  <div class="g2" style="margin-bottom:12px">
    <div class="card pcard row sp wrap" style="padding:14px 16px;gap:10px" onclick="bukaModeMerchant()">
      <div class="row" style="gap:10px;min-width:0;flex:1">
        <div class="av" style="background:var(--y)">🏪</div>
        <div style="min-width:0">
          <b>Merchant Dashboard</b>
          <div class="mut">Menu, Reservasi, Event &amp; QR</div>
        </div>
      </div>
      <button class="btn" style="padding:8px 12px;min-height:34px;font-size:12px">Buka →</button>
    </div>

    <div class="card pcard row sp wrap" style="padding:14px 16px;gap:10px" onclick="bukaModeAdmin()">
      <div class="row" style="gap:10px;min-width:0;flex:1">
        <div class="av" style="background:var(--b)">🛠️</div>
        <div style="min-width:0">
          <b>Admin Dashboard</b>
          <div class="mut">Kurasi Resto, Moderasi &amp; CS</div>
        </div>
      </div>
      <button class="btn b" style="padding:8px 12px;min-height:34px;font-size:12px">Buka →</button>
    </div>
  </div>

  <div class="card row" style="padding:12px 14px;margin-bottom:14px;gap:12px">
    ${vibi('expr-happy', 64)}
    <div><b>Kata Vibi</b><div class="mut">${UCAPAN_VIBI.profil}</div></div>
  </div>

  <h2>Menu Akun & Kuliner</h2>
  <div class="menu-tiles">
    <button class="menu-tile highlight" onclick="go('myVouchers')">
      <span class="menu-tile-ico">🎫</span>
      <span class="menu-tile-txt"><b>My Vouchers</b><span>${voucherAktif} voucher aktif</span></span>
    </button>
    <button class="menu-tile highlight" onclick="go('membership')">
      <span class="menu-tile-ico">👑</span>
      <span class="menu-tile-txt"><b>Membership</b><span>Paket ${paket}</span></span>
    </button>
    <button class="menu-tile" onclick="go('saved')">
      <span class="menu-tile-ico">❤️</span>
      <span class="menu-tile-txt"><b>Saved Places</b><span>${S.saved.size} tempat</span></span>
    </button>
    <button class="menu-tile" onclick="go('savedEvents')">
      <span class="menu-tile-ico">📅</span>
      <span class="menu-tile-txt"><b>Saved Events</b><span>${S.savedEvents.size} event</span></span>
    </button>
    <button class="menu-tile" onclick="go('bucket')">
      <span class="menu-tile-ico">📝</span>
      <span class="menu-tile-txt"><b>Food Bucket List</b><span>Daftar kuliner</span></span>
    </button>
    <button class="menu-tile" onclick="go('trail')">
      <span class="menu-tile-ico">🗺️</span>
      <span class="menu-tile-txt"><b>Food Trail</b><span>Rute wisata</span></span>
    </button>
    <button class="menu-tile" onclick="go('squad')">
      <span class="menu-tile-ico">🗳️</span>
      <span class="menu-tile-txt"><b>Squad Bites</b><span>Voting teman</span></span>
    </button>
    <button class="menu-tile" onclick="go('community')">
      <span class="menu-tile-ico">👥</span>
      <span class="menu-tile-txt"><b>Community</b><span>Circle & mutual</span></span>
    </button>
    <button class="menu-tile" onclick="mulaiTourPanduan()">
      <span class="menu-tile-ico">📖</span>
      <span class="menu-tile-txt"><b>Panduan</b><span>Tur interaktif</span></span>
    </button>
    <button class="menu-tile highlight" onclick="go('helpCenter')">
      <span class="menu-tile-ico">🎧</span>
      <span class="menu-tile-txt"><b>Help Center &amp; CS</b><span>FAQ + Tiket CS</span></span>
    </button>
  </div>

  <h2>Badges</h2>
  <div class="chips wr">${BADGES.map(b => `<span class="tag y" style="font-size:12px;padding:6px 12px">${b}</span>`).join('')}</div>

  <h2>Pengaturan Tampilan</h2>
  ${barisChip(PILIHAN_TEMA, getTema(), 'setTema')}

  <button class="btn s w" style="margin-top:16px" onclick="S.langkah=0;simpanProfilUser();R()">Atur Profil Awal (Onboarding)</button>`;
}

function masukSederhana() {
  const input = ($('#login-username') && $('#login-username').value || '').trim();
  if (!input) return toast('Masukkan username dulu ya.');
  const username = input.replace(/^@+/, '').toLowerCase().replace(/\s+/g, '_');
  const daftar = S.usersRegistered || [];
  let u = daftar.find(x =>
    (x.username && x.username.toLowerCase() === username) ||
    x.nama.toLowerCase() === input.toLowerCase()
  );

  if (u) {
    return masukSebagaiAkunDemo(u.id);
  }

  const nama = input.replace(/^@+/, '').replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const email = `${username.replace(/[^a-z0-9._]/g, '') || 'user'}@vybite.demo`;
  u = {
    id: 'u-' + Date.now(),
    nama,
    username,
    telepon: '',
    email,
    kat: S.kat || 'mhs',
    role: 'user',
    tier: tierUser(),
    detail: S.detail || 'Pengguna Vybite',
  };
  daftar.push(u);
  tulisLokal('vybite-users', daftar);

  S.nama = u.nama;
  S.username = u.username;
  S.telepon = u.telepon;
  S.kat = u.kat;
  S.langkah = 3;
  S.mode = 'user';
  S.auth = {
    loggedIn: true,
    mode: 'user',
    role: 'user',
    username: u.username,
    telepon: u.telepon,
    email: u.email,
    nama: u.nama,
    kategori: u.kat,
    sessionChosen: true,
  };
  simpanProfilUser();
  toast(`Selamat datang, @${u.username}! ✅`);
  R();
}

function buatAkunSederhana() {
  const nama = ($('#reg-nama') && $('#reg-nama').value || '').trim();
  const usernameRaw = ($('#reg-username') && $('#reg-username').value || '').trim();
  const telepon = ($('#reg-telepon') && $('#reg-telepon').value || '').trim();
  if (!nama) return toast('Masukkan nama panggilan dulu ya.');
  if (!usernameRaw) return toast('Masukkan username dulu ya.');
  if (!telepon) return toast('Masukkan nomor telepon / WhatsApp dulu ya.');

  const username = usernameRaw.replace(/^@+/, '').toLowerCase().replace(/[^a-z0-9._]/g, '') || 'user';
  const emailRaw = ($('#reg-email') && $('#reg-email').value || '').trim().toLowerCase();
  const kat = ($('#reg-kat') && $('#reg-kat').value) || 'mhs';
  const email = emailRaw || `${username}@vybite.demo`;

  const daftar = S.usersRegistered || [];
  let u = daftar.find(x => (x.username && x.username.toLowerCase() === username));
  if (!u) {
    u = { id: 'u-' + Date.now(), nama, username, telepon, email, kat, role: 'user', tier: 'basic', detail: 'Akun Baru' };
    daftar.push(u);
  } else {
    u.nama = nama;
    u.username = username;
    u.telepon = telepon;
    u.email = email;
    u.kat = kat;
  }
  tulisLokal('vybite-users', daftar);

  S.nama = u.nama;
  S.username = u.username;
  S.telepon = u.telepon;
  S.kat = u.kat;
  S.langkah = 3;
  S.mode = 'user';
  if (S.req && S.req.form) S.req.form.kontak = u.telepon;
  S.auth = {
    loggedIn: true,
    mode: 'user',
    role: 'user',
    username: u.username,
    telepon: u.telepon,
    email: u.email,
    nama: u.nama,
    kategori: u.kat,
    sessionChosen: true,
  };
  simpanProfilUser();
  toast(`Akun @${u.username} berhasil dibuat! 🎉`);
  R();
}

function masukSebagaiGuest() {
  S.nama = 'Tamu Vybite';
  S.username = 'guest';
  S.telepon = '';
  S.kat = 'mhs';
  S.verif = false;
  S.mode = 'user';
  S.auth = { loggedIn: false, mode: 'guest', role: 'user', username: '', telepon: '', email: '', nama: 'Tamu Vybite', kategori: 'mhs', sessionChosen: true };
  simpanProfilUser();
  toast('Masuk sebagai Guest 👤');
  R();
}

function keluarKeLayarLogin() {
  S.nama = 'Tamu Vybite';
  S.username = '';
  S.telepon = '';
  S.kat = 'mhs';
  S.verif = false;
  S.mode = 'user';
  S.profileAuthTab = 'login';
  S.auth = { loggedIn: false, mode: 'guest', role: 'user', username: '', telepon: '', email: '', nama: 'Tamu Vybite', kategori: 'mhs', sessionChosen: false };
  simpanProfilUser();
  toast('Silakan masuk pakai username, buat akun, atau lanjut sebagai Guest.');
  R();
}

function masukSebagaiAkunDemo(userId) {
  const u = (S.usersRegistered || []).find(x => x.id === userId);
  if (!u) return;
  const username = u.username || (u.email ? u.email.split('@')[0] : 'user');
  const telepon = u.telepon || '';
  S.nama = u.nama;
  S.username = username;
  S.telepon = telepon;
  S.kat = u.kat || 'um';
  S.detail = u.detail || '';
  S.verif = true;
  S.langkah = 3;
  if (S.req && S.req.form && telepon) S.req.form.kontak = telepon;
  S.auth = { loggedIn: true, mode: u.role, role: u.role, username, telepon, email: u.email, nama: u.nama, kategori: S.kat, sessionChosen: true };

  const tier = u.tier || 'basic';
  S.membership.tier = tier;
  S.membership.aktifSampai = tier === 'basic' ? 'Selamanya' : tanggalIdSekarang(1);
  tulisLokal('vybite-membership', S.membership);

  if (u.role === 'merchant') {
    if (u.merchantId) { S.merchantAktifId = u.merchantId; tulisLokal('vybite-m-id', u.merchantId); }
    S.mode = 'merchant';
    S.mTab = 'overview';
    simpanProfilUser();
    toast(`Masuk sebagai @${username} (Merchant Demo) 🏪`);
    return go('merchant');
  }
  if (u.role === 'admin') {
    S.mode = 'user';
    simpanProfilUser();
    toast(`Masuk sebagai @${username} (Admin Demo) 🛠️`);
    return go('admin');
  }
  S.mode = 'user';
  simpanProfilUser();
  toast(`Masuk sebagai @${username} (${namaTier(tier)}) ✅`);
  R();
}

function keluarKeModeTamu() {
  masukSebagaiGuest();
}

function saved() {
  const daftar = semuaTempat().filter(p => S.saved.has(p.id));
  const batas = maksFavorit();
  return `
  ${headerHalaman('Saved Places ❤️', 'profile')}
  <div class="glass row sp" style="padding:10px 14px;margin-bottom:12px">
    <span class="mut">Tersimpan: <b>${daftar.length}</b> ${batas === Infinity ? '(Unlimited)' : '/ ' + batas + ' (Paket Basic)'}</span>
    ${batas !== Infinity ? `<button class="chip on" onclick="go('membership')">Upgrade Unlimited</button>` : ''}
  </div>
  ${daftar.length ? `<div class="g2">${daftar.map(kartuTempat).join('')}</div>`
                  : `<div class="card" style="padding:24px;text-align:center">${vibi('pose-sleep', 150, 'tengah')}<div>${UCAPAN_VIBI.simpan}</div></div>`}`;
}

function savedEvents() {
  const daftar = semuaEvent().filter(e => S.savedEvents.has(e.id));
  return `
  ${headerHalaman('Saved Events 📅', 'profile')}
  ${!punyaAkses('standard') ? bannerKunciMembership('standard', 'Simpan & kelola daftar event favoritmu dengan paket Standard.') : ''}
  <div class="event-grid">
    ${daftar.map(kartuEvent).join('') || `<div class="card" style="padding:24px;text-align:center;grid-column:1/-1"><b>Belum ada event tersimpan</b><div class="mut" style="margin:6px 0 12px">Jelajahi Vybite Calendar untuk menemukan event seru!</div><button class="btn" onclick="go('cal')">Buka Calendar</button></div>`}
  </div>`;
}
