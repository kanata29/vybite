/* =========================================================
   VYBITE - halaman/onboarding.js
   1. Layar Profil Awal (Pelajar / Mahasiswa / Pekerja / Umum + Mode Merchant)
   2. Interactive Onboarding — Vybite Guide:
      - Welcome Screen ("Welcome to Vybite!")
      - 5-Step Spotlight Guided Tour (Home, Explore, Calendar, Deals, Profile)
      - Completion Screen ("You're Ready to Explore!")
   ========================================================= */

const PLACEHOLDER_DETAIL = { mhs: 'Universitas & prodi', plj: 'Nama sekolah', pkj: 'Bidang pekerjaan', um: 'Hobi kulinermu' };

const TOUR_STEPS = [
  {
    view: 'home',
    selector: '#nav-home',
    judul: 'STEP 1 — HOME',
    isi: 'Ini adalah halaman utama Vybite. Temukan rekomendasi kuliner, Near Me, event, dan voucher unggulan di sini.',
  },
  {
    view: 'explore',
    selector: '#nav-explore',
    judul: 'STEP 2 — EXPLORE',
    isi: 'Jelajahi berbagai tempat makan sesuai selera, budget, lokasi GPS, radius Near Me, dan suasana yang kamu inginkan.',
  },
  {
    view: 'cal',
    selector: '#nav-cal',
    judul: 'STEP 3 — CALENDAR',
    isi: 'Jangan lewatkan event kuliner seru! Temukan live music, food festival, workshop, dan event menarik lainnya.',
  },
  {
    view: 'deals',
    selector: '#nav-deals',
    judul: 'STEP 4 — DEALS',
    isi: 'Temukan voucher makanan dan minuman favoritmu. Pilih menu, beli voucher, dan nikmati langsung dengan QR Code di merchant.',
  },
  {
    view: 'profile',
    selector: '#nav-profile',
    judul: 'STEP 5 — PROFILE',
    isi: 'Kelola akun, membership, wishlist, Food Bucket List, Mode Merchant, dan voucher yang sudah kamu beli melalui halaman Profile.',
  },
];

function onboarding() {
  return `
  <div class="pg onb-satu">

    <div class="onb-kiri">
      ${vibi('vibi-main', 250, 'tengah')}
      ${bubbleVibi(UCAPAN_VIBI.onboarding)}
      <h1 class="onb-judul">VYBITE</h1>
      <p class="onb-tagline">Discover Places, Find Your Vibe.</p>
      <p class="mut">Find your vibe, take a bite 🍴</p>
    </div>

    <div class="onb-kanan">
      <h2 class="onb-tanya">Kamu siapa nih?</h2>
      <p class="mut" style="margin-bottom:12px">Dipakai buat nyocokin voucher pelajar/mahasiswa & rekomendasi.</p>

      <div class="g2">
        ${KATEGORI_AKUN.map(c => `
          <div class="card pcard akun ${S.kat === c[0] ? 'pilih' : ''}" onclick="pilihAkun('${c[0]}')">
            <div style="font-size:32px">${c[1]}</div><b>${c[2]}</b><div class="mut">${c[3]}</div>
          </div>`).join('')}
      </div>

      <input class="in" placeholder="Nama panggilanmu" value="${escHtml(S.nama)}" oninput="S.nama=this.value" style="margin-top:14px">
      ${S.kat ? `<input class="in" placeholder="${PLACEHOLDER_DETAIL[S.kat]}" value="${escHtml(S.detail)}" oninput="S.detail=this.value" style="margin-top:10px">` : ''}

      <h2 style="margin:18px 0 8px;font-size:15px">Lokasi utamamu</h2>
      <div class="chips wr">
        ${LOKASI.map(l => `<button class="chip ${S.lokasi === l ? 'on' : ''}" onclick="S.lokasi='${l}';R()">${l}</button>`).join('')}
      </div>

      <button class="btn w" style="margin-top:20px;opacity:${S.kat ? 1 : .55}" onclick="mulaiVybing()">Start Vybing 🍴</button>
      <button class="btn s w" style="margin-top:10px" onclick="masukSebagaiTamuDariOnboarding()">👤 Lanjut Tanpa Profil (Mode Tamu)</button>
      <button class="btn s w" style="margin-top:8px" onclick="masukSebagaiMerchantDariOnboarding()">🏪 Masuk sebagai Merchant</button>
    </div>
  </div>`;
}

function pilihAkun(kode) { S.kat = kode; R(); }

function masukSebagaiTamuDariOnboarding() {
  S.kat = S.kat || 'mhs';
  S.nama = 'Tamu Vybite';
  S.langkah = 3;
  S.mode = 'user';
  S.view = 'home';
  S.tab = 'home';
  simpanProfilUser();
  R();
  scrollTo(0, 0);
}

function mulaiVybing() {
  if (!S.kat) return toast('Pilih kategori akunmu dulu ya 👆');
  S.nama = S.nama.trim() || 'Tamu Vybite';
  S.langkah = 3;
  S.mode = 'user';
  S.view = 'home';
  S.tab = 'home';
  simpanProfilUser();

  if (!S.tour.selesai) {
    S.tour.aktif = true;
    S.tour.tahap = 'welcome';
    S.tour.step = 0;
  }
  R();
  scrollTo(0, 0);
}

function masukSebagaiMerchantDariOnboarding() {
  S.kat = S.kat || 'pkj';
  S.nama = S.nama.trim() || 'Owner Merchant';
  S.langkah = 3;
  S.mode = 'merchant';
  S.mTab = 'overview';
  S.view = 'merchant';
  S.tour.aktif = false;
  simpanProfilUser();
  R();
  scrollTo(0, 0);
}

/* ---------- INTERACTIVE ONBOARDING — VYBITE GUIDE ---------- */
function mulaiTourPanduan() {
  S.mode = 'user';
  S.langkah = 3;
  S.tour.aktif = true;
  S.tour.tahap = 'welcome';
  S.tour.step = 0;
  go('home');
}

function renderOverlayTour() {
  if (!S.tour.aktif || S.mode !== 'user' || S.langkah < 3) return '';

  if (S.tour.tahap === 'welcome') {
    return `
    <div class="tour-backdrop">
      <div class="card tour-modal" style="text-align:center">
        ${vibi('vibi-main', 160, 'tengah')}
        <h1 style="margin-top:10px;font-size:24px">Welcome to Vybite! 🎉</h1>
        <p class="mut" style="margin:8px 0 18px;font-size:14px">
          Temukan tempat makan favorit, event seru, dan promo kuliner menarik bersama Vybite!
        </p>
        <button class="btn w" onclick="mulaiStepTour()">Let's Explore ✨</button>
        <button class="btn s w" style="margin-top:8px" onclick="lewatiTour()">Skip Tutorial</button>
      </div>
    </div>`;
  }

  if (S.tour.tahap === 'done') {
    return `
    <div class="tour-backdrop">
      <div class="card tour-modal" style="text-align:center">
        ${vibi('sticker-nice', 150, 'tengah')}
        <h1 style="margin-top:10px;font-size:24px">You're Ready to Explore! 🚀</h1>
        <p class="mut" style="margin:8px 0 18px;font-size:14px">
          Selamat menjelajahi dunia kuliner bersama Vybite! Kamu bisa memutar ulang panduan ini kapan saja di Profile.
        </p>
        <button class="btn w" onclick="selesaiTourKeExplore()">Mulai Explore 🔎</button>
      </div>
    </div>`;
  }

  const st = TOUR_STEPS[S.tour.step] || TOUR_STEPS[0];
  return `
  <div class="tour-backdrop">
    <div class="card tour-tooltip">
      <div class="row sp" style="margin-bottom:8px">
        <span class="tag y">${st.judul}</span>
        <span class="mut"><b>${S.tour.step + 1} / ${TOUR_STEPS.length}</b></span>
      </div>
      <div class="row" style="gap:12px;margin-bottom:12px">
        ${vibi('pose-wink', 64)}
        <p style="font-size:13.5px">${st.isi}</p>
      </div>
      <div class="bar" style="margin-bottom:12px"><i style="width:${((S.tour.step + 1) / TOUR_STEPS.length) * 100}%"></i></div>
      <div class="row sp" style="gap:8px">
        <button class="btn s" style="padding:8px 14px;font-size:12.5px" onclick="lewatiTour()">Skip</button>
        <div class="row" style="gap:6px">
          ${S.tour.step > 0 ? `<button class="btn s" style="padding:8px 14px;font-size:12.5px" onclick="mundurStepTour()">Back</button>` : ''}
          <button class="btn" style="padding:8px 18px;font-size:12.5px" onclick="lanjutStepTour()">
            ${S.tour.step === TOUR_STEPS.length - 1 ? 'Finish ✓' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  </div>`;
}

function mulaiStepTour() {
  S.tour.tahap = 'steps';
  S.tour.step = 0;
  const st = TOUR_STEPS[0];
  S.view = st.view;
  S.tab = st.view;
  R();
}

function lanjutStepTour() {
  if (S.tour.step >= TOUR_STEPS.length - 1) {
    S.tour.tahap = 'done';
    R();
    return;
  }
  S.tour.step += 1;
  const st = TOUR_STEPS[S.tour.step];
  S.view = st.view;
  S.tab = st.view;
  R();
}

function mundurStepTour() {
  if (S.tour.step <= 0) return;
  S.tour.step -= 1;
  const st = TOUR_STEPS[S.tour.step];
  S.view = st.view;
  S.tab = st.view;
  R();
}

function lewatiTour() {
  S.tour.aktif = false;
  S.tour.selesai = true;
  tulisLokal('vybite-tour-done', true);
  go('home');
}

function selesaiTourKeExplore() {
  S.tour.aktif = false;
  S.tour.selesai = true;
  tulisLokal('vybite-tour-done', true);
  go('explore');
}
