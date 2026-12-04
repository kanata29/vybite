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

function profile() {
  const nama = S.nama || 'Alya';
  const jumlahUlasan = semuaTempat().reduce((s, p) => s + ulasanUser(p.id).length, 0);
  const paket = namaTier(tierUser());
  const voucherAktif = S.myVouchers.filter(v => v.status === 'active').length;

  return `
  <div style="text-align:center;margin-top:8px">
    <div class="av" style="width:76px;height:76px;margin:auto;font-size:30px">${nama[0]}</div>
    <h1 style="margin-top:10px">${nama}</h1>
    <div class="mut" style="margin-top:2px">@${nama.toLowerCase().replace(/\s+/g, '')}.vybes · ${NAMA_AKUN[S.kat] || 'Umum'} · ${namaLokasi()}</div>
    <div class="mut" style="margin-top:6px">
      <span>${S.verif ? '✅ Terverifikasi' : 'Belum terverifikasi'}</span>
      <span aria-hidden="true"> · </span>
      <a style="font-weight:700;color:var(--ink);cursor:pointer;text-decoration:underline;text-underline-offset:2px" onclick="go('membership')">👑 Member ${paket}</a>
    </div>
  </div>

  <div class="card profile-stats">
    <div style="cursor:pointer" onclick="go('saved')"><b>${S.saved.size}${tierUser() === 'basic' ? '/10' : ''}</b><div class="mut">Saved</div></div>
    <div style="cursor:pointer" onclick="go('myVouchers')"><b>${voucherAktif}</b><div class="mut">Voucher</div></div>
    <div><b>${jumlahUlasan}</b><div class="mut">Ulasan</div></div>
    <div><b>1.240</b><div class="mut">Jajan Score</div></div>
  </div>

  ${S.verif ? '' : `<button class="btn w" style="margin-bottom:12px" onclick="S.verif=true;simpanProfilUser();toast('Akun terverifikasi (simulasi) ✅');R()">Verifikasi akun (simulasi)</button>`}

  <!-- KARTU MEMBERSHIP -->
  <div class="hero" style="padding:18px 20px;margin-bottom:12px" onclick="go('membership')">
    <div class="row sp wrap" style="gap:12px">
      <div class="grow">
        <div class="mut-dark">Status Langganan</div>
        <b style="font-size:18px;display:block;margin-top:2px">Vybite ${paket}</b>
        <div class="mut-dark" style="font-weight:500">Aktif s.d. ${S.membership.aktifSampai}</div>
      </div>
      <button class="btn s" style="background:rgba(255,255,255,.92);color:#1F1D18" onclick="event.stopPropagation();go('membership')">
        ${tierUser() === 'premium' ? 'Kelola Paket' : 'Upgrade Membership 👑'}
      </button>
    </div>
  </div>

  <!-- MODE MERCHANT SWITCHER -->
  <div class="card pcard row sp wrap" style="padding:14px 16px;margin-bottom:12px;gap:12px" onclick="bukaModeMerchant()">
    <div class="row" style="gap:12px;min-width:0;flex:1">
      <div class="av" style="background:var(--y)">🏪</div>
      <div style="min-width:0">
        <b>Punya Bisnis Kuliner?</b>
        <div class="mut">Buka Merchant Dashboard (Menu, Event & Voucher QR)</div>
      </div>
    </div>
    <button class="btn" style="padding:8px 14px;min-height:36px;font-size:12.5px">Mode Merchant →</button>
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
    <button class="menu-tile" onclick="go('helpCenter')">
      <span class="menu-tile-ico">❓</span>
      <span class="menu-tile-txt"><b>Help Center</b><span>FAQ & bantuan</span></span>
    </button>
  </div>

  <h2>Badges</h2>
  <div class="chips wr">${BADGES.map(b => `<span class="tag y" style="font-size:12px;padding:6px 12px">${b}</span>`).join('')}</div>

  <h2>Pengaturan Tampilan</h2>
  ${barisChip(PILIHAN_TEMA, getTema(), 'setTema')}

  <button class="btn s w" style="margin-top:16px" onclick="S.langkah=0;S.kat=null;S.verif=false;simpanProfilUser();R()">Keluar / Ganti Profil</button>`;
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

function helpCenter() {
  return `
  ${headerHalaman('Help Center ❓', 'profile')}
  <div class="judul-vibi">
    <p class="mut">Pusat bantuan dan panduan singkat seputar ekosistem Vybite.</p>
    ${vibi('expr-curious', 88)}
  </div>
  <div style="margin-top:10px">
    ${FAQ_VYBITE.map(f => `
      <div class="card" style="padding:14px;margin-bottom:10px">
        <b style="display:block;margin-bottom:4px">${f[0]}</b>
        <div class="mut" style="font-size:13px">${f[1]}</div>
      </div>`).join('')}
  </div>
  <button class="btn w" style="margin-top:8px" onclick="mulaiTourPanduan()">Putar Ulang Panduan Interaktif 📖</button>`;
}
