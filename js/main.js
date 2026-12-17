/* =========================================================
   VYBITE - main.js
   Router R(), proteksi akses URL/hash & start aplikasi.
   ========================================================= */

const ROUTER = {
  home,
  explore,
  request: requestPage,
  place,
  vibe,
  terserah,
  community,
  soon,
  plan,
  cal,
  eventDetail,
  split,
  deals,
  voucherDetail,
  myVouchers,
  membership,
  checkout,
  bucket,
  squad,
  trail,
  kontekstual,
  saved,
  savedEvents,
  helpCenter,
  profile,
  merchant,
  admin: adminDashboard,
  feedback,
};

function terapkanRouteDariUrl() {
  if (typeof location === 'undefined') return;
  const raw = (location.hash || '').replace(/^#\/?/, '');
  if (!raw) return;
  const [halamanRaw, argRaw] = raw.split('/');
  const arg = argRaw ? decodeURIComponent(argRaw) : null;
  const ruteRequest = ['request', 'requestForm', 'requestReview', 'requestStatus'];

  if (ruteRequest.includes(halamanRaw)) {
    S.view = 'request';
    S.tab = 'request';
    S.arg = arg;
    // Sistem proteksi akses: Basic & Standard selalu diarahkan ke info/upgrade, form & status diblokir
    if (!punyaAkses('premium')) {
      S.req.modeTab = 'buat';
      S.req.tahap = 1;
      S.req.merchantId = null;
      S.req.jenis = null;
    } else if (halamanRaw === 'requestStatus' || arg === 'status') {
      S.req.modeTab = 'status';
    }
    return;
  }

  if (ROUTER[halamanRaw]) {
    S.view = halamanRaw;
    S.arg = arg;
    if (halamanRaw === 'myVouchers' && arg) S.qrModalKode = arg;
    if (HALAMAN_UTAMA.includes(halamanRaw)) S.tab = halamanRaw;
  }
}

function R() {
  const app = $('#app');
  app.className = S.langkah < 3 ? 'tanpa-nav' : '';
  if (S.langkah < 3) {
    app.innerHTML = BLOBS + onboarding();
    return;
  }

  if (S.mode === 'merchant' && !['merchant', 'checkout', 'feedback', 'place'].includes(S.view)) {
    S.view = 'merchant';
  }

  // Proteksi sistem untuk fitur eksklusif Premium (Request Reservasi & Surprise)
  if (['request', 'requestForm', 'requestReview', 'requestStatus'].includes(S.view)) {
    S.view = 'request';
    S.tab = 'request';
    if (!punyaAkses('premium')) {
      S.req.modeTab = 'buat';
      S.req.tahap = 1;
      S.req.merchantId = null;
      S.req.jenis = null;
    }
  }

  const halaman = ROUTER[S.view] || (S.mode === 'merchant' ? merchant : home);
  const tombolFeedback = (S.view === 'feedback' || S.mode === 'merchant')
    ? ''
    : `<button class="fab-fb" onclick="go('feedback')">💬 Feedback</button>`;

  app.innerHTML = BLOBS
    + `<div class="pg v-${S.view}">${halaman()}</div>`
    + tombolFeedback
    + navigasi()
    + renderOverlayTour();

  if (S.view === 'explore') isiDaftarExplore();
}

terapkanTema();
terapkanRouteDariUrl();
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    terapkanRouteDariUrl();
    R();
  });
}
R();

// Periksa data tempat saat startup
const peringatanData = periksaData();
if (peringatanData.length) {
  console.warn('[Vybite] ' + peringatanData.length + ' peringatan data tempat:\n- ' + peringatanData.join('\n- '));
}
