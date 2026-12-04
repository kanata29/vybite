/* =========================================================
   VYBITE - main.js
   R() menggambar ulang layar sesuai S.view dan S.mode.
   ========================================================= */

const ROUTER = {
  home,
  explore,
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
  feedback,
};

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
R();

// Periksa data tempat saat startup
const peringatanData = periksaData();
if (peringatanData.length) {
  console.warn('[Vybite] ' + peringatanData.length + ' peringatan data tempat:\n- ' + peringatanData.join('\n- '));
}
