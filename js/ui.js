/* =========================================================
   VYBITE - ui.js
   Komponen tampilan bersama:
   helper kecil, kartu tempat, navigasi bawah/samping (User & Merchant),
   spotlight highlight tutorial, dan maskot Vibi.
   ========================================================= */

/* ---------- 1. HELPER KECIL ---------- */
const $ = s => document.querySelector(s);
const Rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const HALAMAN_UTAMA = ['home', 'explore', 'request', 'cal', 'deals', 'profile'];
const cariTempat = id => dapatTempat(id);
const namaLokasi = () => S.lokasi.replace(/^\S+\s/, '');

function escHtml(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function bagikanLink(judul, teks, hashPath) {
  const cleanHash = String(hashPath || '').replace(/^#?/, '#');
  const origin = (typeof location !== 'undefined' && location.hostname && !location.hostname.includes('localhost'))
    ? location.origin + '/'
    : 'https://vybite.click/';
  const url = origin + cleanHash;
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(
      () => toast('Link disalin: ' + url + ' 🔗'),
      () => toast('Link siap dibagikan: ' + url + ' 🔗')
    );
  } else {
    toast('Link siap dibagikan: ' + url + ' 🔗');
  }
}

function toast(pesan) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = pesan;
  document.body.append(t);
  setTimeout(() => t.remove(), 2400);
}

// Pindah halaman. Contoh: go('place', 'katsu')
function go(halaman, arg) {
  const ruteRequest = ['request', 'requestForm', 'requestReview', 'requestStatus'];
  if (ruteRequest.includes(halaman)) {
    halaman = 'request';
    if (!punyaAkses('premium')) {
      S.req.modeTab = 'buat';
      S.req.tahap = 1;
      S.req.merchantId = null;
      S.req.jenis = null;
    }
  }
  S.view = halaman;
  S.arg = arg;
  if (HALAMAN_UTAMA.includes(halaman)) S.tab = halaman;
  if (typeof location !== 'undefined') {
    const targetHash = '#' + halaman + (arg ? '/' + encodeURIComponent(arg) : '');
    if (location.hash !== targetHash) {
      try { history.replaceState(null, '', targetHash); } catch (e) {}
    }
  }
  R();
  scrollTo(0, 0);
  const pg = $('.pg');
  if (pg) pg.classList.add('baru');
}

// Simpan / hapus dari Saved Places (mematuhi batas Basic maks 10)
function simpan(id) {
  if (!S.saved.has(id)) {
    const batas = maksFavorit();
    if (S.saved.size >= batas) {
      toast('Batas 10 favorit paket Basic tercapai! Upgrade ke Standard untuk Unlimited 👑');
      return go('membership');
    }
    S.saved.add(id);
    toast('Disimpan ke Saved Places ❤️');
  } else {
    S.saved.delete(id);
    toast('Dihapus dari Saved');
  }
  tulisLokal('vybite-simpan', [...S.saved]);
  R();
}

/* ---------- 2. FOTO (cadangan emoji kalau foto belum ada / gagal dimuat) ---------- */
const urlFoto = (p, nama) => FOTO + (nama.includes('/') ? nama : p.id + '/' + nama);

function fotoRusak(img) {
  const kotak = document.createElement('div');
  kotak.className = 'ph-emoji ' + (img.dataset.kelas || '');
  kotak.textContent = img.dataset.emoji || '🍽️';
  img.replaceWith(kotak);
}
function fotoTempat(p, i = 0, kelas = '') {
  const f = p.foto[i];
  return f ? `<img class="${kelas}" src="${urlFoto(p, f)}" alt="${escHtml(p.nama)}" loading="lazy" data-kelas="${kelas}" data-emoji="${escHtml(p.emoji)}" onerror="fotoRusak(this)">`
           : `<div class="ph-emoji ${kelas}">${escHtml(p.emoji)}</div>`;
}
function fotoMenu(p, m) {
  return m.foto ? `<img src="${urlFoto(p, m.foto)}" alt="${escHtml(m.nama)}" loading="lazy" data-emoji="${escHtml(m.emoji || '🍴')}" onerror="fotoRusak(this)">`
                : `<div class="ph-emoji">${escHtml(m.emoji || '🍴')}</div>`;
}
const teksHarga = m => m.harga == null ? 'Cek harga' : (m.estimasi ? '±' : '') + Rp(m.harga);

function bukaFoto(src) {
  const kotak = document.createElement('div');
  kotak.className = 'lightbox';
  kotak.onclick = () => kotak.remove();
  const img = document.createElement('img');
  img.src = src;
  img.alt = 'Foto pengunjung';
  kotak.appendChild(img);
  document.body.append(kotak);
}

/* ---------- 3. MASKOT VIBI (the sassy duck) & DEKORASI ---------- */
const VIBI = 'assets/vibi/';
const vibi = (nama, ukuran = 100, kelas = '') =>
  `<img class="vibi ${kelas}" src="${VIBI}${nama}.webp" style="width:${ukuran}px" alt="Vibi" onerror="this.style.display='none'">`;
const bubbleVibi = teks => `<div class="bubble">${teks}</div>`;
const judulVibi = (judul, gambar, kata) => `
  <div class="judul-vibi">
    <div><h1>${judul}</h1>${kata ? `<p class="mut" style="margin-top:4px">${kata}</p>` : ''}</div>
    ${vibi(gambar, 88)}
  </div>`;
const BLOBS = `
  <div class="blob" style="width:240px;height:240px;background:#ffd84d;top:-70px;right:-60px"></div>
  <div class="blob" style="width:200px;height:200px;background:#ffe27a;top:380px;left:-90px"></div>`;

/* ---------- 4. KARTU TEMPAT (foto besar + info di atasnya) ---------- */
function kartuTempat(p) {
  const sk = hitungSkor(p);
  const sorot = p.boostAktif ? '✨ Promosi' : (p.label && p.label[0]) || '';
  return `
  <div class="kartu" onclick="go('place','${escHtml(p.id)}')">
    ${fotoTempat(p)}
    <button class="simpan" aria-label="Simpan ${escHtml(p.nama)}" onclick="event.stopPropagation();simpan('${escHtml(p.id)}')">${S.saved.has(p.id) ? '❤️' : '🤍'}</button>
    <span class="skor glass">⭐ ${sk.rating} · ${sk.worth}%</span>
    <div class="info">
      ${sorot ? `<span class="info-kicker">${escHtml(sorot)}</span>` : ''}
      <b>${escHtml(p.nama)}</b>
      <small>${escHtml(p.jenis)} · ${teksJarak(p)}</small>
      <small>${Rp(p.harga[0])} – ${Rp(p.harga[1])}</small>
    </div>
  </div>`;
}
const deretKartu = (daftar, semua = false) => `<div class="hs ${semua ? 'semua' : ''}">${daftar.map(kartuTempat).join('')}</div>`;

/* ---------- 5. KOMPONEN KECIL ---------- */
const headerHalaman = (judul, kembali = 'home') => `
  <div class="top">
    <button class="back glass" onclick="go('${kembali}')">←</button>
    <h1 style="font-size:20px">${judul}</h1>
  </div>`;

const barisChip = (daftar, aktif, fn) => `
  <div class="chips">${daftar.map(c => `<button class="chip ${c[0] == aktif ? 'on' : ''}" onclick="${fn}('${c[0]}')">${c[1]}</button>`).join('')}</div>`;

/* ---------- 6. NAVIGASI (USER & MERCHANT) ---------- */
function navigasi() {
  if (S.mode === 'merchant') {
    const mMenu = [
      ['overview', '📊', 'Overview'],
      ['profile', '🏪', 'Profil'],
      ['menu', '🍽️', 'Menu'],
      ['reservasi', '📋', 'Reservasi'],
      ['events', '📅', 'Event'],
      ['vouchers', '🎟️', 'Voucher'],
      ['analytics', '📈', 'Analitik'],
      ['subscription', '👑', 'Pro'],
    ];
    return `
    <div class="nav nav-merchant glass">
      ${vibi('ui-duckhead', 42, 'nav-vibi')}
      ${mMenu.map(m => `
        <button class="${S.mTab === m[0] ? 'on' : ''}" onclick="S.mTab='${m[0]}';go('merchant')">
          <b>${m[1]}</b>${m[2]}
        </button>`).join('')}
    </div>`;
  }

  const menu = [
    ['home', '🏠', 'Home'],
    ['explore', '🔎', 'Explore'],
    ['request', '🎁', 'Request Reservasi'],
    ['cal', '📅', 'Calendar'],
    ['deals', '🎟️', 'Deals'],
    ['profile', '🙂', 'Profile'],
  ];
  const tourSedangJalan = S.tour && S.tour.aktif && S.tour.tahap === 'steps';
  const targetTour = tourSedangJalan && TOUR_STEPS[S.tour.step] ? TOUR_STEPS[S.tour.step].view : null;

  return `
  <div class="nav glass ${tourSedangJalan ? 'nav-tour-top' : ''}">
    ${vibi('ui-duckhead', 46, 'nav-vibi')}
    ${menu.map(m => `
      <button id="nav-${m[0]}" title="${m[2]}" class="${S.tab === m[0] ? 'on' : ''} ${targetTour === m[0] ? 'tour-highlight' : ''}" onclick="go('${m[0]}')">
        <b>${m[1]}</b><span>${m[2]}</span>
      </button>`).join('')}
  </div>`;
}
