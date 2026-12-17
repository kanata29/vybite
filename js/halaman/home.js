/* =========================================================
   VYBITE - halaman/home.js
   Susunan Home terintegrasi:
   Header → Hero Kuning → Kategori Bulat → Pintasan Fitur →
   Near Me → Popular Places → Trending → Recommended for You →
   Upcoming Events → Featured Vouchers → Promo Membership → Mutual
   ========================================================= */

function home() {
  const nama = escHtml(S.nama || 'Alya');
  const daftarTempat = semuaTempat();
  const nearMe = [...daftarTempat].sort((a, b) => jarakAngka(a) - jarakAngka(b)).slice(0, 6);
  const populer = [...daftarTempat]
    .filter(p => p.populer || p.worth >= 85 || p.boostAktif)
    .sort((a, b) => ((b.boostAktif ? 100 : 0) + hitungSkor(b).worth) - ((a.boostAktif ? 100 : 0) + hitungSkor(a).worth))
    .slice(0, 6);
  const trending = [...daftarTempat].sort((a, b) => hitungSkor(b).rating - hitungSkor(a).rating).slice(0, 6);
  const rekomen = [...daftarTempat].sort((a, b) => (hitungSkor(b).worth + (b.boostAktif ? 15 : 0)) - (hitungSkor(a).worth + (a.boostAktif ? 15 : 0))).slice(0, 6);
  const upcomingEvents = semuaEvent().slice(0, 4);
  const featuredVouchers = semuaVoucher().slice(0, 4);
  const reminderCount = S.eventReminders.size;

  return `
  <!-- 1. HEADER -->
  <div class="row sp home-header">
    <div class="row" style="gap:12px;min-width:0">
      <div class="av" onclick="go('profile')">${nama[0]}</div>
      <div style="min-width:0">
        <div class="mut">Hey, ${nama} 👋 · <a style="font-weight:700;color:var(--ink);cursor:pointer;text-decoration:underline;text-underline-offset:2px" onclick="go('membership')">${namaTier(tierUser())}</a></div>
        <b style="display:block;font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Lagi pengen jajan apa hari ini?</b>
      </div>
    </div>
    <div class="row" style="gap:8px;flex:none">
      <button class="back glass" onclick="setTema(document.documentElement.dataset.theme==='dark'?'light':'dark')" title="Ganti Tema" aria-label="Ganti Tema">🌓</button>
      <button class="back glass" onclick="toast(reminderCount ? 'Kamu punya ' + reminderCount + ' pengingat event aktif 🔔' : 'Belum ada notifikasi baru 🔔')" title="Notifikasi" aria-label="Notifikasi">🔔</button>
    </div>
  </div>

  <!-- 2. HERO KUNING -->
  <div class="hero hero-home" id="tour-home-hero">
    <div class="hero-home-top">
      <div class="hero-home-copy">
        <div class="mut-dark">📍 ${S.geo.status === 'granted' ? S.geo.label : namaLokasi()} · <a style="text-decoration:underline;text-underline-offset:2px;cursor:pointer" onclick="go('explore')">Atur lokasi</a></div>
        <h1 class="hero-judul">Let’s find your next bite!</h1>
        <div class="vibi-kata">“${UCAPAN_VIBI.home}” — Vibi</div>
      </div>
      <div class="hero-maskot">${vibi('pose-phone', 160)}</div>
    </div>

    <div class="cari-pill" onclick="go('explore')" role="button" tabindex="0">
      <span>🔎</span>
      <span class="mut" style="font-size:13.5px">Cari makanan, cafe, atau Near Me…</span>
    </div>

    <div class="hero-actions">
      <button class="btn s" onclick="S.tz=[];go('terserah')">🎲 Terserah?</button>
      <button class="btn b" onclick="go('vibe')">✨ VibeMatch</button>
      <button class="btn p" onclick="S.f.nearMe=true;S.f.urut='near';go('explore')">📍 Near Me</button>
    </div>
  </div>

  <!-- 3. KATEGORI BULAT -->
  <div class="kategori">
    ${KATEGORI_HOME.map(k => `
      <button onclick="S.f.jenis='${k.jenis}';go('explore')">
        <span class="bulat">${k.foto ? `<img src="${FOTO}${k.foto}" alt="">` : k.emoji}</span>${k.label}
      </button>`).join('')}
  </div>

  <!-- PINTASAN FITUR EKOSISTEM -->
  <div class="chips" style="margin-top:12px">
    <button class="chip" onclick="go('kontekstual')">🌦️ Rekomendasi Pintar</button>
    <button class="chip" onclick="go('trail')">🗺️ Food Trail</button>
    <button class="chip" onclick="go('squad')">🗳️ Squad Bites</button>
    <button class="chip" onclick="go('bucket')">📝 Bucket List</button>
    <button class="chip" onclick="go('community')">👥 Community</button>
    <button class="chip" onclick="go('split')">🧾 Split Bills</button>
  </div>

  <!-- REKOMENDASI CEPAT: LAGI BINGUNG MAU MAKAN APA? -->
  ${renderSmartRecommenderHome()}

  <!-- 4. NEAR ME -->
  <h2><span>📍 Near Me</span> <a onclick="S.f.nearMe=true;S.f.urut='near';go('explore')">Buka Peta →</a></h2>
  ${deretKartu(nearMe)}

  <!-- 5. POPULAR PLACES -->
  <h2><span>🌟 Popular Places</span> <a onclick="go('explore')">Lihat semua →</a></h2>
  ${deretKartu(populer)}

  <!-- 6. TRENDING RESTAURANTS -->
  <h2><span>🔥 Trending Restaurants</span> <a onclick="S.f.urut='rat';go('explore')">Lihat semua →</a></h2>
  ${deretKartu(trending)}

  <!-- 7. RECOMMENDED FOR YOU -->
  <h2><span>✨ Recommended for You</span> <a onclick="go('kontekstual')">Atur Cuaca & Aktivitas →</a></h2>
  ${deretKartu(rekomen)}

  <!-- 8. UPCOMING EVENTS -->
  <h2><span>📅 Upcoming Events</span> <a onclick="go('cal')">Lihat Kalender →</a></h2>
  <div class="hs">
    ${upcomingEvents.map(e => `<div style="flex:none;width:270px">${kartuEvent(e)}</div>`).join('')}
  </div>

  <!-- 9. FEATURED VOUCHERS -->
  <h2><span>🎟️ Featured Vouchers</span> <a onclick="go('deals')">Vybite Deals →</a></h2>
  <div class="hs">
    ${featuredVouchers.map(v => kartuVoucherMarket(v, true)).join('')}
  </div>

  <!-- 10. PROMO MEMBERSHIP -->
  ${(S.promoBanner && S.promoBanner.aktif === false) ? '' : `
  <h2><span>👑 Vybite Membership</span> <a onclick="go('membership')">Bandingkan Paket →</a></h2>
  <div class="hero promo-banner" onclick="go('membership')">
    <div class="row sp wrap" style="gap:14px">
      <div class="grow">
        <div class="mut-dark" style="font-size:12px;text-transform:none">${tierUser() === 'basic' ? 'Upgrade Mulai Rp50rb/bln · Tersedia Uji Coba Demo Gratis' : 'Paket Aktif: ' + namaTier(tierUser())}</div>
        <b style="display:block;font-size:17.5px;margin-top:4px;line-height:1.3">${escHtml((S.promoBanner && S.promoBanner.judul) || 'Buka Unlimited Favorit, Kalender Penuh, Squad Bites & Food Trail')}</b>
        <div class="mut-dark" style="margin-top:4px;font-weight:500">${escHtml((S.promoBanner && S.promoBanner.sub) || 'Nikmati voucher eksklusif dan akses prioritas event kuliner Semarang.')}</div>
      </div>
      <button class="btn s" style="background:rgba(255,255,255,.92);color:#1F1D18" onclick="event.stopPropagation();go('membership')">Lihat Paket</button>
    </div>
  </div>`}

  <!-- 11. REKOMENDASI MUTUAL -->
  <h2><span>👯 Rekomendasi dari mutual</span></h2>
  <div class="card pcard" style="padding:14px 16px" onclick="go('soon','mutual')">
    <div class="row" style="gap:12px">
      <div class="av">R</div>
      <div class="grow">
        <div><b>Rani</b> <span class="mut">merekomendasikan</span> <b>Warung Katsu J2pan</b></div>
        <div class="mut" style="margin-top:2px">“Porsi gede, harga aman!” · ⭐ 4.5</div>
      </div>
    </div>
  </div>`;
}

function renderSmartRecommenderHome() {
  const sp = S.smartPick || { budget: 35000, mood: 'semua', area: 'Semua' };
  const areaList = ['Semua', ...new Set(semuaTempat().map(p => p.area).filter(Boolean))];
  const hasil = rekomendasiMenuPintar(sp);

  return `
  <div class="card smart-pick-box" style="padding:16px;margin-top:14px">
    <div class="row sp wrap" style="gap:8px;margin-bottom:10px">
      <div>
        <b style="font-size:16.5px">🤔 Lagi bingung mau makan apa?</b>
        <div class="mut">Pilih budget, selera &amp; area — langsung dapat rekomendasi tempat + menu spesifiknya!</div>
      </div>
      <button class="chip" onclick="S.tz=[];go('terserah')">🎲 Mode Acak</button>
    </div>

    <div class="row wrap" style="gap:6px;margin-bottom:8px">
      ${[
        [25000, '💸 ≤ Rp25rb'],
        [35000, '💸 ≤ Rp35rb'],
        [50000, '💸 ≤ Rp50rb'],
        [0, '💸 Bebas Budget'],
      ].map(([val, lbl]) => `<button class="chip ${sp.budget === val ? 'on' : ''}" onclick="S.smartPick.budget=${val};R()">${lbl}</button>`).join('')}
      <select class="in" style="width:auto;padding:7px 12px;font-size:12px;min-width:140px" onchange="S.smartPick.area=this.value;R()">
        ${areaList.map(ar => `<option value="${escHtml(ar)}" ${sp.area === ar ? 'selected' : ''}>${ar === 'Semua' ? '📍 Semua Area' : '📍 ' + escHtml(ar)}</option>`).join('')}
      </select>
    </div>

    <div class="chips wr" style="margin-bottom:10px">
      ${[
        ['semua', '✨ Semua Selera'],
        ['gurih', '🍖 Gurih / Kenyang'],
        ['pedas', '🌶️ Pedas'],
        ['ngopi', '☕ Ngopi'],
        ['manis', '🍰 Manis'],
        ['nugas', '💻 Nugas'],
      ].map(([val, lbl]) => `<button class="chip ${sp.mood === val ? 'on' : ''}" onclick="S.smartPick.mood='${val}';R()">${lbl}</button>`).join('')}
    </div>

    <div class="smart-pick-grid">
      ${hasil.map(({ p, menuTerpilih, hargaMenu, alasan }) => `
        <div class="card pcard smart-pick-item" onclick="go('place','${escHtml(p.id)}')">
          <div class="row" style="gap:10px">
            <div style="width:58px;height:58px;border-radius:14px;overflow:hidden;flex:none;background:var(--surface-soft)">
              ${menuTerpilih.foto ? `<img src="${urlFoto(p, menuTerpilih.foto)}" alt="${escHtml(menuTerpilih.nama)}" style="width:100%;height:100%;object-fit:cover" onerror="fotoRusak(this)" data-emoji="${escHtml(menuTerpilih.emoji || p.emoji)}">` : fotoTempat(p, 0)}
            </div>
            <div style="min-width:0;flex:1">
              <div class="row sp" style="gap:6px">
                <b style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(p.nama)}</b>
                <span class="tag y" style="flex:none">⭐ ${hitungSkor(p).rating}</span>
              </div>
              <div style="font-size:12.5px;margin-top:2px">Menu: <b>${escHtml(menuTerpilih.nama)}</b> · <b style="color:#d97706">${Rp(hargaMenu)}</b></div>
              <div class="mut" style="font-size:11px;margin-top:2px">${alasan.slice(0, 2).join(' · ') || escHtml(p.area || 'Semarang')}</div>
            </div>
          </div>
        </div>`).join('')}
    </div>
  </div>`;
}
