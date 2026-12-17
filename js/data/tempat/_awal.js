/* =========================================================
   VYBITE - data/tempat/_awal.js
   Menyiapkan daftar TEMPAT, koordinat geografis Semarang, fasilitas,
   dan fungsi buatTempat().
   File ini harus dimuat SEBELUM file tempat lain (lihat index.html).
   ========================================================= */

const FOTO = 'assets/img/';          // folder dasar semua foto
const TEMPAT = [];                   // diisi oleh file tempat di folder ini

// Koordinat default tiap tempat di area Semarang & sekitarnya
const KOORDINAT_TEMPAT = {
  katsu:      { lat: -6.9822, lng: 110.4091 },
  mieayam:    { lat: -6.9818, lng: 110.4085 },
  people:     { lat: -6.9793, lng: 110.4152 },
  starbucks:  { lat: -6.9788, lng: 110.4161 },
  steak:      { lat: -6.9811, lng: 110.4126 },
  kopken:     { lat: -6.9862, lng: 110.3915 },
  hokben:     { lat: -7.0038, lng: 110.4512 },
  sei:        { lat: -7.0021, lng: 110.4485 },
  kopitagram: { lat: -6.9854, lng: 110.4316 },
  chowyumfat: { lat: -7.0156, lng: 110.4184 },
  kovkoffie:  { lat: -7.0151, lng: 110.4178 },
  burjo:      { lat: -7.0522, lng: 110.4368 },
  batterhub:  { lat: -7.0561, lng: 110.4312 },
  kebab:      { lat: -7.1185, lng: 110.4052 },
  dessert:    { lat: -6.9905, lng: 110.4228 },
};

// Metadata tambahan (fasilitas, suasana, coffee shop tag, hidden gem, area, sumber data, layanan reservasi & surprise)
const META_TEMPAT = {
  katsu:      { subJenis: 'Street Food', kota: 'Semarang', area: 'Tugu Muda & Pemuda', sourceType: 'partner_verified', fasilitas: ['Wi-Fi', 'Takeaway', 'Halal'], suasana: 'Santai & Cepat', populer: true },
  hokben:     { subJenis: 'Restaurant',  kota: 'Semarang', area: 'Majapahit & Pedurungan', sourceType: 'partner_verified', fasilitas: ['AC', 'Parkir', 'Halal', 'Takeaway'], suasana: 'Keluarga & Rapi', populer: true,
                reservasiTersedia: true, layananReservasi: ['Reservasi Meja', 'Birthday Surprise', 'Special Occasion'], preferensiMeja: ['Indoor AC Keluarga', 'Area Meja Grup', 'Dekat Jendela'] },
  burjo:      { subJenis: 'Street Food', kota: 'Semarang', area: 'Tembalang & Undip', sourceType: 'demo_sample', fasilitas: ['Wi-Fi', 'Buka Malam', 'Halal'], suasana: 'Mahasiswa & Hemat', hiddenGem: true },
  people:     { subJenis: 'Coffee Shop', kota: 'Semarang', area: 'Tugu Muda & Pemuda', sourceType: 'partner_verified', fasilitas: ['Wi-Fi', 'Colokan', 'AC', 'Indoor/Outdoor'], suasana: 'Cozy & Produktif', populer: true,
                reservasiTersedia: true, layananReservasi: ['Reservasi Meja', 'Birthday Surprise', 'Anniversary Surprise', 'Special Occasion', 'Other Request'], preferensiMeja: ['Indoor AC Nyaman', 'Semi-Outdoor', 'Area Sofa / Grup'] },
  starbucks:  { subJenis: 'Coffee Shop', kota: 'Semarang', area: 'Tugu Muda & Pemuda', sourceType: 'demo_sample', fasilitas: ['Wi-Fi', 'Colokan', 'AC', 'Parkir'], suasana: 'Kerja & Meeting', populer: true,
                reservasiTersedia: true, layananReservasi: ['Reservasi Meja', 'Special Occasion', 'Other Request'], preferensiMeja: ['Meja Meeting / Colokan', 'Sofa Santai', 'Area Jendela'] },
  kopken:     { subJenis: 'Coffee Shop', kota: 'Semarang', area: 'Ngaliyan & Semarang Barat', sourceType: 'demo_sample', fasilitas: ['Takeaway', 'Cashless', 'Halal'], suasana: 'Grab & Go' },
  sei:        { subJenis: 'Restaurant',  kota: 'Semarang', area: 'Majapahit & Pedurungan', sourceType: 'demo_sample', fasilitas: ['AC', 'Parkir', 'Meja Grup', 'Halal'], suasana: 'Makan Rame-Rame', populer: true,
                reservasiTersedia: true, layananReservasi: ['Reservasi Meja', 'Birthday Surprise', 'Special Occasion', 'Other Request'], preferensiMeja: ['Meja Grup (4–8 Org)', 'Indoor AC Tengah', 'Area Tenang'] },
  steak:      { subJenis: 'Restaurant',  kota: 'Semarang', area: 'Tugu Muda & Pemuda', sourceType: 'demo_sample', fasilitas: ['Parkir', 'Meja Grup', 'Halal'], suasana: 'Hangout Kasual',
                reservasiTersedia: true, layananReservasi: ['Reservasi Meja', 'Birthday Surprise', 'Anniversary Surprise', 'Special Occasion', 'Other Request'], preferensiMeja: ['Meja Pasangan (2 Org)', 'Meja Keluarga / Grup', 'Area Indoor'] },
  kebab:      { subJenis: 'Street Food', kota: 'Semarang', area: 'Ungaran & Selatan', sourceType: 'demo_sample', fasilitas: ['Takeaway', 'Buka Malam', 'Halal'], suasana: 'Jajan Cepat', hiddenGem: true },
  mieayam:    { subJenis: 'Street Food', kota: 'Semarang', area: 'Tugu Muda & Pemuda', sourceType: 'demo_sample', fasilitas: ['Halal', 'Takeaway'], suasana: 'Hidden Gem Siang', hiddenGem: true },
  chowyumfat: { subJenis: 'Restaurant',  kota: 'Semarang', area: 'Candisari & Gajahmungkur', sourceType: 'partner_verified', fasilitas: ['AC', 'Parkir', 'Meja Grup', 'Aesthetic'], suasana: 'Dining & Foto', eksklusif: true,
                reservasiTersedia: true, layananReservasi: ['Reservasi Meja', 'Birthday Surprise', 'Anniversary Surprise', 'Special Occasion', 'Other Request'], preferensiMeja: ['Private / Sudut Tenang', 'Meja Bundar Keluarga', 'Area Aesthetic Dekat Dapur Terbuka'] },
  kovkoffie:  { subJenis: 'Coffee Shop', kota: 'Semarang', area: 'Candisari & Gajahmungkur', sourceType: 'partner_verified', fasilitas: ['Wi-Fi', 'Colokan', 'Buka 24 Jam', 'Outdoor'], suasana: 'Nugas Tengah Malam', hiddenGem: true, eksklusif: true,
                reservasiTersedia: true, layananReservasi: ['Reservasi Meja', 'Birthday Surprise', 'Special Occasion', 'Other Request'], preferensiMeja: ['Indoor Colokan', 'Outdoor Malam', 'Meja Grup Tengah'] },
  kopitagram: { subJenis: 'Coffee Shop', kota: 'Semarang', area: 'Simpang Lima & Pleburan', sourceType: 'partner_verified', fasilitas: ['Wi-Fi', 'Colokan', 'Outdoor Taman', 'Pet Friendly'], suasana: 'Aesthetic Garden', populer: true, eksklusif: true,
                reservasiTersedia: true, layananReservasi: ['Reservasi Meja', 'Birthday Surprise', 'Anniversary Surprise', 'Special Occasion', 'Other Request'], preferensiMeja: ['Taman Outdoor', 'Dekat Panggung Akustik', 'Indoor AC Tenang', 'Meja Grup Taman'] },
  batterhub:  { subJenis: 'Street Food', kota: 'Semarang', area: 'Tembalang & Undip', sourceType: 'demo_sample', fasilitas: ['Takeaway', 'Buka Malam', 'Halal'], suasana: 'Kampus Tembalang' },
  dessert:    { subJenis: 'Dessert',     kota: 'Semarang', area: 'Simpang Lima & Pleburan', sourceType: 'demo_sample', fasilitas: ['Takeaway', 'Cashless', 'Halal'], suasana: 'Segar & Manis' },
};

const DASAR_TEMPAT = {
  contoh: false,
  kota: 'Semarang',
  area: 'Pusat Semarang',
  sourceType: 'demo_sample',
  emoji: '🍽️',
  foto: [], fotoPengguna: [],
  label: [], mood: [], kategori: [], rasa: [], asal: [],
  menu: [], ulasan: [],
  fasilitas: ['Halal', 'Takeaway'],
  suasana: 'Nyaman',
  subJenis: '',
  hiddenGem: false,
  eksklusif: false,
  populer: false,
  reservasiTersedia: false,
  layananReservasi: [],
  preferensiMeja: ['Bebas / Rekomendasi Resto'],
};

function buatTempat(data) {
  const meta = META_TEMPAT[data.id] || {};
  const t = { ...DASAR_TEMPAT, ...meta, ...data };
  t.koordinat = data.koordinat || KOORDINAT_TEMPAT[data.id] || { lat: -6.9904, lng: 110.4229 };
  t.link = {};
  KUNCI_LINK.forEach(k => { t.link[k] = String((data.link || {})[k] || '').trim(); });
  t.menu = t.menu.map(m => ({ tipe: 'makanan', harga: null, estimasi: false, ...m }));
  return t;
}
