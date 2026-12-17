/* =========================================================
   VYBITE - state.js
   Semua data yang berubah saat aplikasi dipakai disimpan di objek S.
   Disimpan permanen di localStorage agar seluruh interaksi prototipe
   (membership, voucher QR, event, merchant, onboarding, ulasan) persisten.
   ========================================================= */

/* ---------- 1. PENYIMPANAN BROWSER (aman kalau diblokir) ---------- */
function bacaLokal(kunci, awal) {
  try { const v = localStorage.getItem(kunci); return v ? JSON.parse(v) : awal; } catch (e) { return awal; }
}
function tulisLokal(kunci, nilai) {
  try { localStorage.setItem(kunci, JSON.stringify(nilai)); } catch (e) {}
}

const BULAN_SINGKAT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function isoHariIni(tambahHari = 0) {
  const d = new Date();
  if (tambahHari) d.setDate(d.getDate() + tambahHari);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function tanggalIdSekarang(tambahBulan = 0) {
  const d = new Date();
  if (tambahBulan) d.setMonth(d.getMonth() + tambahBulan);
  return `${String(d.getDate()).padStart(2, '0')} ${BULAN_SINGKAT_ID[d.getMonth()]} ${d.getFullYear()}`;
}
function waktuSekarang() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/* ---------- 2. STATE UTAMA ---------- */
const S = {
  // mode aplikasi: 'user' | 'merchant'
  mode: bacaLokal('vybite-mode', 'user'),

  // onboarding & profil user (langsung masuk Home tanpa login paksa; onboarding bisa dibuka kapan saja)
  langkah: bacaLokal('vybite-langkah', 3),   // 0 = onboarding awal, 3 = sudah masuk aplikasi
  kat: bacaLokal('vybite-kat', 'mhs'),       // plj | mhs | pkj | um
  nama: bacaLokal('vybite-nama', 'Tamu Vybite'),
  username: bacaLokal('vybite-username', ''),
  telepon: bacaLokal('vybite-telepon', ''),
  detail: bacaLokal('vybite-detail', ''),
  lokasi: bacaLokal('vybite-lokasi', LOKASI[0]),

  // autentikasi demo lokal (tab Profile membuka layar Masuk / Buat Akun / Guest saat belum memilih sesi)
  auth: bacaLokal('vybite-auth', {
    loggedIn: false,
    mode: 'guest', // guest | user | merchant | admin
    role: 'user',  // user | merchant | admin
    username: '',
    telepon: '',
    email: '',
    nama: 'Tamu Vybite',
    kategori: 'mhs',
    sessionChosen: false,
  }),
  profileAuthTab: 'login', // login | register
  usersRegistered: (() => {
    const defaultDemo = [
      { id: 'u-alya', nama: 'Alya Putri', username: 'alya', telepon: '0812-2800-1122', email: 'alya@vybite.demo', kat: 'mhs', role: 'user', tier: 'standard', detail: 'UNDIP · Informatika' },
      { id: 'u-dimas', nama: 'Dimas Pratama', username: 'dimas', telepon: '0813-2290-4455', email: 'dimas@vybite.demo', kat: 'pkj', role: 'user', tier: 'premium', detail: 'Product Designer' },
      { id: 'u-merchant', nama: 'Owner Kopitagram', username: 'merchant', telepon: '0811-2777-3300', email: 'merchant@vybite.demo', kat: 'pkj', role: 'merchant', tier: 'premium', merchantId: 'kopitagram', detail: 'Partner Kuliner Semarang' },
      { id: 'u-admin', nama: 'Admin Vybite', username: 'admin', telepon: '0812-9000-0001', email: 'admin@vybite.demo', kat: 'um', role: 'admin', tier: 'premium', detail: 'Platform Curator & CS' },
    ];
    const tersimpan = bacaLokal('vybite-users', defaultDemo);
    const petaDefault = new Map(defaultDemo.map(d => [d.id, d]));
    return (Array.isArray(tersimpan) ? tersimpan : defaultDemo).map(u => {
      const def = petaDefault.get(u.id) || {};
      const fallbackUser = (u.email ? u.email.split('@')[0] : u.nama || 'user').toLowerCase().replace(/[^a-z0-9._]/g, '');
      return {
        ...def,
        ...u,
        username: u.username || def.username || fallbackUser,
        telepon: u.telepon != null ? u.telepon : (def.telepon || ''),
      };
    });
  })(),

  // navigasi
  tab: 'home',           // user: home | explore | request | cal | deals | profile
  view: 'home',          // halaman aktif
  arg: null,

  // merchant dashboard navigasi
  mTab: 'overview',      // overview | profile | menu | reservasi | events | vouchers | analytics | subscription

  // admin dashboard navigasi & kurasi lokal
  adminTab: 'overview',  // overview | places | vouchers | users | reviews | tickets
  adminCari: '',
  adminEditingPlaceId: null,
  customPlaces: bacaLokal('vybite-admin-places', []),
  deletedPlaceIds: bacaLokal('vybite-admin-place-del', []),
  moderatedReviews: bacaLokal('vybite-admin-rev-hide', {}),
  promoBanner: bacaLokal('vybite-promo-banner', {
    aktif: true,
    judul: 'Buka Unlimited Favorit, Kalender Penuh, Squad Bites & Food Trail',
    sub: 'Nikmati voucher eksklusif dan akses prioritas event kuliner Semarang.',
  }),

  // data pengguna
  saved: new Set(bacaLokal('vybite-simpan', ['katsu', 'kopitagram'])),
  verif: bacaLokal('vybite-verif', false),
  klaim: new Set(bacaLokal('vybite-klaim', [])),

  // membership pengguna
  membership: bacaLokal('vybite-membership', {
    tier: 'basic',       // basic | standard | premium
    aktifSampai: 'Selamanya',
    riwayat: [
      { id: 'SUB-001', paket: 'Basic', harga: 0, tanggal: '01 Des 2026', periode: 'Selamanya', metode: 'Gratis', status: 'Aktif' },
    ],
  }),

  // voucher yang sudah dibeli/diklaim (My Vouchers)
  myVouchers: bacaLokal('vybite-my-vouchers', [
    {
      kodeUnik: 'VYB-8492-KTS',
      voucherId: 'vc-katsu-nasi',
      merchantId: 'katsu',
      menuNama: 'Chicken Katsu Nasi',
      judul: 'Paket Duo Hemat Chicken Katsu Nasi',
      foto: 'katsu/chicken-katsu-nasi.jpg',
      hargaBayar: 29000,
      hargaNormal: 44000,
      tanggalBeli: '02 Des 2026',
      berlakuSampai: '2027-01-15',
      caraRedeem: 'Tunjukkan QR Code voucher ke kasir Warung Katsu J2pan sebelum memesan.',
      status: 'active',
      waktuRedeem: null,
    },
    {
      kodeUnik: 'VYB-3310-KPK',
      voucherId: 'vc-kopken-aren',
      merchantId: 'kopken',
      menuNama: 'Kopi Susu Aren',
      judul: 'Kopi Susu Aren + Cashback Poin',
      foto: 'minuman/es-kopi-susu-aren.jpg',
      hargaBayar: 12000,
      hargaNormal: 18000,
      tanggalBeli: '15 Nov 2026',
      berlakuSampai: '2026-12-20',
      caraRedeem: 'Verifikasi QR Code di kasir Kopken Anjasmoro.',
      status: 'used',
      waktuRedeem: '20 Nov 2026, 14:22',
    },
    {
      kodeUnik: 'VYB-1104-STK',
      voucherId: 'vc-steak-chicken',
      merchantId: 'steak',
      menuNama: 'Beef Steak',
      judul: 'Chicken & Beef Steak Hemat',
      foto: 'steak/depan.jpg',
      hargaBayar: 32000,
      hargaNormal: 45000,
      tanggalBeli: '01 Okt 2026',
      berlakuSampai: '2026-11-15',
      caraRedeem: 'Scan/verifikasi QR Code di kasir Waroeng Steak.',
      status: 'expired',
      waktuRedeem: null,
    },
  ]),
  myVoucherTab: 'active',
  qrModalKode: null,

  // checkout simulasi sementara
  checkout: null,        // { tipe: 'voucher'|'membership'|'merchantSub', item: ..., metode: 'QRIS' }
  checkoutSukses: null,

  // lokasi & Google Maps
  geo: {
    status: 'idle',      // idle | asking | granted | denied
    lat: -6.9825,        // fallback titik tengah Semarang (Tugu Muda / Sadewa)
    lng: 110.4095,
    label: 'Pusat Semarang (Default)',
    akurat: false,
    promptTutup: false,
  },
  mapsApiKey: '',
  mapsEngine: 'leaflet',   // 'leaflet' | 'demo' | 'google'
  selectedPinId: null,

  // explore & Near Me
  q: '',
  f: {
    jenis: 'Semua',      // Semua | Street Food | Cafe | Restoran | Dessert | Coffee Shop
    hargaMaks: 0,
    urut: 'pop',         // pop | rat | pri | near
    peta: false,
    nearMe: false,
    radiusKm: 5,         // 1 | 3 | 5 | 10
    ratingMin: 0,        // 0 | 4 | 4.5
    openNow: false,
    hanyaVoucher: false,
    area: 'Semua',
    suasana: 'Semua',
    fasilitas: 'Semua',
  },
  riwayatCari: bacaLokal('vybite-riwayat-cari', ['Katsu Mentai', 'Kopitagram', 'Cafe 24 jam']),

  // halaman tempat & fitur Request Reservasi & Surprise
  menuTab: 'semua',
  formUlasan: false,
  draft: null,
  req: {
    modeTab: 'buat',     // buat | status
    tahap: 1,            // 1 = pilih resto | 2 = pilih jenis | 3 = isi form | 4 = review
    filterStatus: 'semua',
    merchantId: null,
    jenis: null,
    form: {
      namaPemesan: '',
      tanggal: isoHariIni(2),
      waktu: '19:00',
      orang: 2,
      preferensiMeja: '',
      detailKhusus: '',
      catatan: '',
      kontak: '',
      namaUltah: '',
      gayaUltah: 'Lagu & Lilin di Dessert',
      momenAnniv: '',
      suasanaAnniv: 'Romantis & Hangat',
      namaAcara: '',
      topikLainnya: '',
      keperluanMeja: 'Makan Santai',
    },
  },

  // calendar & event
  cal: {
    tahun: 2026,
    bulan: 12,           // 1..12
    pilihTgl: null,      // '2026-12-14'
    kategori: 'Semua',
    lokasi: 'Semua',
    budgetMaks: 0,       // 0 = semua | 1 = gratis | 60000 | 100000
    tab: 'semua',        // semua | saved | agenda
  },
  savedEvents: new Set(bacaLokal('vybite-saved-events', ['ev-kopitagram-acoustic', 'ev-people-bazaar'])),
  eventReminders: new Set(bacaLokal('vybite-event-reminders', [])),
  eventRegistrations: new Set(bacaLokal('vybite-event-regs', [])),

  // deals marketplace
  dealTab: 'all',        // all | makanan | minuman | dessert | paket | b1g1 | diskon | pelajar | member | exclusive
  dealCari: '',
  dealMerchant: 'Semua',

  // fitur premium & sosial (Bucket List, Squad Bites, Food Trail, Kontekstual)
  bucketList: bacaLokal('vybite-bucket', [
    { id: 'bk-1', tempatId: 'kopitagram', kategori: 'Coffee Date', catatan: 'Cobain taman outdoor sore hari', dikunjungi: false },
    { id: 'bk-2', tempatId: 'chowyumfat', kategori: 'Special Occasion', catatan: 'Pesen Bebek Panggang bareng keluarga', dikunjungi: false },
    { id: 'bk-3', tempatId: 'katsu', kategori: 'Makan Hemat', catatan: 'Katsu Mentai wajib!', dikunjungi: true },
  ]),
  squadSessions: bacaLokal('vybite-squad', [
    {
      id: 'sq-1',
      judul: 'Makan Siang Kelompok Jumat',
      budgetMaks: 35000,
      kategori: 'Semua',
      lokasi: 'Pusat Semarang',
      kandidat: [
        { tempatId: 'katsu', suara: 3 },
        { tempatId: 'hokben', suara: 2 },
        { tempatId: 'people', suara: 1 },
      ],
      sudahVote: false,
    },
  ]),
  foodTrail: bacaLokal('vybite-trail', {
    nama: 'Tur Kuliner Semarang Akhir Pekan',
    jamMulai: '10:00',
    catatan: 'Mulai dari sarapan ringan sampai ngopi sore.',
    stops: ['mieayam', 'people', 'kopitagram'],
  }),
  konteks: bacaLokal('vybite-konteks', {
    waktu: 'sore',
    cuaca: 'sejuk',
    aktivitas: 'nongkrong',
    lapar: 'ringan',
    rasa: 'apa_aja',
    budget: 50000,
    fasilitas: 'bebas',
    pakaiHistori: true,
  }),

  // interactive onboarding / spotlight tour
  tour: {
    aktif: false,
    tahap: 'welcome',    // welcome | steps | done
    step: 0,
    selesai: bacaLokal('vybite-tour-done', false),
  },

  // merchant state
  merchantAktifId: bacaLokal('vybite-m-id', 'kopitagram'),
  merchantSub: bacaLokal('vybite-m-sub', {
    tier: 'basic',       // basic | pro
    aktifSampai: 'Selamanya',
    riwayat: [
      { id: 'MSUB-001', paket: 'Merchant Basic', harga: 0, tanggal: '01 Des 2026', periode: 'Selamanya', status: 'Aktif' },
    ],
  }),
  merchantProfilCustom: bacaLokal('vybite-m-profil', {}),
  merchantMenuCustom: bacaLokal('vybite-m-menu', {}),
  merchantBalasan: bacaLokal('vybite-m-balas', {
    katsu: { 0: 'Terima kasih banyak kak Rani! Ditunggu kedatangannya lagi ya 😊' },
  }),
  merchantReservations: bacaLokal('vybite-m-reservasi', RESERVASI_AWAL),
  merchantBoost: bacaLokal('vybite-m-boost', {}),
  editingMenuIndex: null,
  menuFilterMerchant: 'semua',
  reservasiTabMerchant: 'semua',
  customEvents: bacaLokal('vybite-m-events', []),
  deletedEventIds: bacaLokal('vybite-m-ev-del', []),
  eventStats: bacaLokal('vybite-ev-stats', {}),
  editingEventId: null,
  customVouchers: bacaLokal('vybite-m-vouchers', []),
  deletedVoucherIds: bacaLokal('vybite-m-vc-del', []),
  voucherStats: bacaLokal('vybite-vc-stats', {}),
  editingVoucherId: null,

  // feedback prototipe & smart recommender
  fb: null,
  fbSelesai: false,
  smartPick: { budget: 35000, mood: 'semua', area: 'Semua' },

  // hybrid customer service (Asisten FAQ Lokal + Tiket Human CS)
  csTab: 'asisten', // asisten | tiket
  csActiveTicketId: 'CS-2041',
  csChat: bacaLokal('vybite-cs-chat', [
    {
      id: 'm1',
      dari: 'vibi',
      waktu: 'Hari ini',
      teks: 'Halo! Aku Vibi Asisten FAQ Lokal (mode offline berbasis aturan). Tanya soal QR voucher, paket membership, Request Reservasi, peta Near Me, atau klik "Hubungi Human CS" kalau butuh bantuan tim kami! 🦆',
    },
  ]),
  supportTickets: bacaLokal('vybite-cs-tickets', [
    {
      id: 'CS-2041',
      kategori: 'Voucher & QR',
      subjek: 'Tanya cara redeem voucher mahasiswa di kasir',
      deskripsi: 'Kalau sudah klaim voucher Es Kopi Susu Gula Aren Rp0, apakah tinggal tunjukkan QR ke kasir?',
      namaPengirim: 'Alya Putri',
      kontak: 'alya@vybite.demo',
      status: 'Selesai',
      dibuatPada: '03 Des 2026, 14:10',
      balasan: [
        {
          dari: 'Admin / Human CS',
          waktu: '03 Des 2026, 14:25',
          pesan: 'Betul kak Alya! Buka Profile → My Vouchers → Lihat QR Code, lalu tunjukkan QR beserta KTM aktif saat pembayaran di kasir ya.',
        },
      ],
    },
    {
      id: 'CS-2042',
      kategori: 'Reservasi & Event',
      subjek: 'Konfirmasi ketersediaan meja taman Kopitagram',
      deskripsi: 'Apakah meja taman outdoor tetap bisa dipakai jika hujan gerimis sore hari?',
      namaPengirim: 'Dimas Pratama',
      kontak: '0813-2290-1122',
      status: 'Diproses',
      dibuatPada: '04 Des 2026, 11:05',
      balasan: [],
    },
  ]),

  // fitur existing lain (Terserah?, VibeMatch, Agenda Pribadi, Split Bills)
  tz: [],
  vm: { mood: null, budget: null },
  agenda: bacaLokal('vybite-agenda', AGENDA_AWAL.map(a => a.slice())),
  patungan: {
    orang: ['Kamu', 'Rani', 'Dimas'],
    item: [['Nasi Katsu', 22000, [0, 1]], ['Es Jeruk', 8000, [1]], ['Kopi Susu', 24000, [0, 2]]],
  },
};

function simpanProfilUser() {
  tulisLokal('vybite-mode', S.mode);
  tulisLokal('vybite-langkah', S.langkah);
  tulisLokal('vybite-kat', S.kat);
  tulisLokal('vybite-nama', S.nama);
  tulisLokal('vybite-username', S.username || '');
  tulisLokal('vybite-telepon', S.telepon || '');
  tulisLokal('vybite-detail', S.detail);
  tulisLokal('vybite-lokasi', S.lokasi);
  tulisLokal('vybite-verif', S.verif);
  tulisLokal('vybite-auth', S.auth);
}

/* ---------- 3. TEMA: default Terang, user bisa ganti ---------- */
const KUNCI_TEMA = 'vybite-tema';
function getTema() {
  let t = 'light';
  try { t = localStorage.getItem(KUNCI_TEMA) || 'light'; } catch (e) {}
  return t;
}
function terapkanTema() {
  const t = getTema();
  const gelap = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = gelap ? 'dark' : 'light';
}
function setTema(t) {
  try { localStorage.setItem(KUNCI_TEMA, t); } catch (e) {}
  terapkanTema();
  R();
}
