/* =========================================================
   VYBITE - halaman/explore.js
   Discovery Kuliner + Near Me + Google Maps / Peta Demo +
   Filter lengkap (Kategori, Radius, Budget, Rating, Open Now,
   Suasana, Fasilitas) + Map View & List View.
   ========================================================= */

const FILTER_JENIS = [
  ['Semua', 'Semua'],
  ['Cafe', '☕ Cafe'],
  ['Restoran', '🍛 Restoran'],
  ['Coffee Shop', '🧋 Coffee Shop'],
  ['Street Food', '🍢 Street Food'],
  ['Dessert', '🍧 Dessert'],
];
const FILTER_HARGA = [[0, 'Semua Harga'], [15000, '≤ Rp15rb'], [25000, '≤ Rp25rb'], [35000, '≤ Rp35rb'], [50000, '≤ Rp50rb']];
const FILTER_RADIUS = [[1, '1 km'], [3, '3 km'], [5, '5 km'], [10, '10 km']];
const FILTER_RATING = [[0, 'Semua ⭐'], [4, '≥ 4.0 ⭐'], [4.5, '≥ 4.5 ⭐']];
const FILTER_URUT = [
  ['near', '📍 Terdekat'],
  ['rat', '⭐ Rating Tertinggi'],
  ['pri', '💸 Harga Termurah'],
  ['pop', '✨ Rekomendasi Vybite'],
];

function explore() {
  const f = S.f;
  const daftarTempat = semuaTempat();
  const daftarSuasana = ['Semua', ...new Set(daftarTempat.map(p => p.suasana).filter(Boolean))];
  const daftarFasilitas = ['Semua', 'Wi-Fi', 'Colokan', 'AC', 'Parkir', 'Buka 24 Jam', 'Outdoor Taman', 'Halal'];

  return `
  ${judulVibi('Explore 🔎', 'acc-map', UCAPAN_VIBI.explore)}

  <!-- BANNER IZIN LOKASI (Geolocation API dengan persetujuan eksplisit) -->
  ${renderBannerLokasi()}

  <!-- SEARCH BAR + TOMBOL NEAR ME + TOGGLE MAP/LIST VIEW -->
  <div class="row" style="margin:12px 0 8px;gap:8px">
    <input class="in grow" id="explore-search" placeholder="Cari katsu, kopi, cafe, alamat…"
           value="${S.q}" oninput="ubahCariExplore(this.value)"
           onkeydown="if(event.key==='Enter')simpanRiwayatCari(this.value)">
    <button class="btn ${f.nearMe ? 'b' : 's'}" style="padding:11px 16px;white-space:nowrap" onclick="toggleNearMe()">
      📍 Near Me
    </button>
  </div>

  ${punyaAkses('standard') && S.riwayatCari.length ? `
    <div class="chips" style="margin-bottom:6px">
      <span class="mut" style="align-self:center;white-space:nowrap">Terakhir dicari:</span>
      ${S.riwayatCari.slice(0, 5).map(r => `<button class="chip kecil" onclick="S.q='${r.replace(/'/g, '')}';R()">🕒 ${r}</button>`).join('')}
    </div>` : ''}

  <!-- PINTASAN FITUR DISCOVERY & PERENCANAAN -->
  <div class="chips" style="margin-bottom:8px">
    <button class="chip" onclick="S.tz=[];go('terserah')">🎲 Terserah?</button>
    <button class="chip" onclick="go('vibe')">✨ VibeMatch</button>
    <button class="chip" onclick="go('trail')">🗺️ Food Trail</button>
    <button class="chip" onclick="go('squad')">🗳️ Squad Bites</button>
  </div>

  <!-- FILTER KATEGORI -->
  ${barisChip(FILTER_JENIS, f.jenis, 'setJenis')}

  <!-- FILTER RADIUS (AKTIF SAAT NEAR ME) + BUDGET + OPEN NOW + RATING -->
  ${f.nearMe ? `
    <div class="card" style="padding:12px 14px;margin:6px 0 10px">
      <div class="row sp" style="margin-bottom:6px">
        <b>📍 Radius Near Me dari ${S.geo.label}</b>
        <button class="chip kecil" onclick="mintaIzinLokasi()">↻ Refresh Lokasi</button>
      </div>
      ${barisChip(FILTER_RADIUS, f.radiusKm, 'setRadius')}
    </div>` : ''}

  <div class="chips wr" style="margin-bottom:6px">
    ${FILTER_HARGA.map(c => `<button class="chip ${c[0] == f.hargaMaks ? 'on' : ''}" onclick="setHarga(${c[0]})">${c[1]}</button>`).join('')}
    <button class="chip ${f.openNow ? 'on' : ''}" onclick="S.f.openNow=!S.f.openNow;R()">🕒 Open Now</button>
    ${FILTER_RATING.map(c => `<button class="chip ${c[0] == f.ratingMin ? 'on' : ''}" onclick="setRatingMin(${c[0]})">${c[1]}</button>`).join('')}
  </div>

  <!-- FILTER SUASANA & FASILITAS -->
  <div class="row wrap" style="gap:8px;margin-bottom:10px">
    <select class="in" style="width:auto;flex:1;min-width:140px;padding:9px 14px" onchange="S.f.suasana=this.value;isiDaftarExplore()">
      <option value="Semua">✨ Semua Suasana</option>
      ${daftarSuasana.filter(x => x !== 'Semua').map(x => `<option value="${x}" ${f.suasana === x ? 'selected' : ''}>${x}</option>`).join('')}
    </select>
    <select class="in" style="width:auto;flex:1;min-width:140px;padding:9px 14px" onchange="S.f.fasilitas=this.value;isiDaftarExplore()">
      <option value="Semua">🛋️ Semua Fasilitas</option>
      ${daftarFasilitas.filter(x => x !== 'Semua').map(x => `<option value="${x}" ${f.fasilitas === x ? 'selected' : ''}>${x}</option>`).join('')}
    </select>
  </div>

  <!-- BARIS URUTKAN & TOGGLE MAP VIEW / LIST VIEW -->
  <div class="row sp wrap" style="margin:6px 0 12px;gap:8px">
    ${barisChip(FILTER_URUT, f.urut, 'setUrut')}
    <div class="row" style="gap:6px">
      <button class="chip ${!f.peta ? 'on' : ''}" onclick="S.f.peta=false;R()">📋 List View</button>
      <button class="chip ${f.peta ? 'on' : ''}" onclick="S.f.peta=true;R()">🗺️ Map View</button>
    </div>
  </div>

  <div id="lst"></div>`;
}

function renderBannerLokasi() {
  if (S.geo.status === 'granted') {
    return `
    <div class="glass row sp wrap" style="padding:10px 14px;margin-top:10px;gap:8px">
      <div class="row" style="gap:8px">
        <span>✅</span>
        <div><b>Lokasi berhasil terdeteksi</b><div class="mut">${S.geo.label}</div></div>
      </div>
      <button class="chip" onclick="mintaIzinLokasi()">↻ Refresh Lokasi</button>
    </div>`;
  }
  if (S.geo.status === 'asking') {
    return `<div class="glass" style="padding:12px 14px;margin-top:10px"><b>📡 Meminta izin akses lokasi browser…</b></div>`;
  }
  if (S.geo.status === 'denied') {
    return `
    <div class="card" style="padding:14px;margin-top:10px">
      <div class="row sp wrap" style="gap:8px">
        <div>
          <b>📍 Izin lokasi tidak aktif</b>
          <div class="mut">Kamu tetap bisa memakai Explore! Pilih area Semarang secara manual di bawah ini atau coba izinkan ulang.</div>
        </div>
        <button class="btn s" style="padding:8px 14px;font-size:12px" onclick="mintaIzinLokasi()">Coba Lagi</button>
      </div>
      <div class="chips wr" style="margin-top:8px">
        ${AREA_MANUAL_SEMARANG.map(a => `<button class="chip ${S.geo.label === a[1] ? 'on' : ''}" onclick="pilihAreaManual('${a[0]}')">${a[1]}</button>`).join('')}
      </div>
    </div>`;
  }
  if (S.geo.promptTutup) {
    return `
    <div class="glass row sp wrap" style="padding:10px 14px;margin-top:10px;gap:8px">
      <span class="mut">📍 Area saat ini: <b>${S.geo.label}</b></span>
      <div class="row" style="gap:6px">
        <button class="chip" onclick="mintaIzinLokasi()">Izinkan Lokasi</button>
        <select class="in" style="width:auto;padding:6px 12px;font-size:12px" onchange="pilihAreaManual(this.value)">
          <option value="">Pilih Area Manual…</option>
          ${AREA_MANUAL_SEMARANG.map(a => `<option value="${a[0]}">${a[1]}</option>`).join('')}
        </select>
      </div>
    </div>`;
  }
  return `
  <div class="hero" style="padding:14px 16px;margin-top:10px">
    <div class="row sp wrap" style="gap:10px">
      <div class="grow">
        <b>📍 Aktifkan lokasi untuk fitur Near Me</b>
        <div class="mut-dark">Temukan cafe & restoran terdekat serta hitung jarak akurat ke tujuanmu.</div>
      </div>
      <div class="row" style="gap:8px">
        <button class="btn s" style="padding:8px 14px;font-size:12px" onclick="S.geo.promptTutup=true;R()">Pilih Manual</button>
        <button class="btn b" style="padding:8px 14px;font-size:12px" onclick="mintaIzinLokasi()">Izinkan Lokasi</button>
      </div>
    </div>
  </div>`;
}

function ubahCariExplore(val) {
  S.q = val;
  isiDaftarExplore();
}

function simpanRiwayatCari(val) {
  const bersih = (val || '').trim();
  if (!bersih) return;
  S.riwayatCari = [bersih, ...S.riwayatCari.filter(x => x.toLowerCase() !== bersih.toLowerCase())].slice(0, 8);
  tulisLokal('vybite-riwayat-cari', S.riwayatCari);
}

function toggleNearMe() {
  S.f.nearMe = !S.f.nearMe;
  if (S.f.nearMe) {
    S.f.urut = 'near';
    if (S.geo.status === 'idle') {
      toast('Mode Near Me aktif. Klik "Izinkan Lokasi" untuk koordinat GPS akurat.');
    }
  }
  R();
}

const setJenis     = v => { S.f.jenis = v; R(); };
const setHarga     = v => { S.f.hargaMaks = +v; R(); };
const setRadius    = v => { S.f.radiusKm = +v; R(); };
const setRatingMin = v => { S.f.ratingMin = +v; R(); };
const setUrut      = v => { S.f.urut = v; R(); };

function hasilFilterExplore() {
  const f = S.f;
  const q = S.q.trim().toLowerCase();

  return semuaTempat()
    .filter(p => {
      if (f.jenis === 'Semua') return true;
      if (f.jenis === 'Coffee Shop') return p.subJenis === 'Coffee Shop' || p.rasa.includes('kopi');
      return p.jenis === f.jenis;
    })
    .filter(p => !f.hargaMaks || p.harga[0] <= f.hargaMaks)
    .filter(p => !f.ratingMin || hitungSkor(p).rating >= f.ratingMin)
    .filter(p => !f.openNow || apakahBukaSekarang(p))
    .filter(p => f.suasana === 'Semua' || p.suasana === f.suasana)
    .filter(p => f.fasilitas === 'Semua' || (p.fasilitas || []).includes(f.fasilitas))
    .filter(p => !f.nearMe || jarakAngka(p) <= f.radiusKm)
    .filter(p => !q || (p.nama + ' ' + p.alamat + ' ' + p.jenis + ' ' + p.suasana + ' ' + p.kategori.join(' ') + ' ' + p.rasa.join(' ') + ' ' + p.menu.map(m => m.nama).join(' ')).toLowerCase().includes(q))
    .sort((a, b) => {
      if (f.urut === 'near') return jarakAngka(a) - jarakAngka(b);
      if (f.urut === 'rat') return hitungSkor(b).rating - hitungSkor(a).rating;
      if (f.urut === 'pri') return a.harga[0] - b.harga[0];
      return (hitungSkor(b).worth + (b.boostAktif ? 12 : 0)) - (hitungSkor(a).worth + (a.boostAktif ? 12 : 0));
    });
}

function isiDaftarExplore() {
  const f = S.f, kotak = $('#lst');
  if (!kotak) return;

  const hasil = hasilFilterExplore();

  if (!hasil.length) {
    kotak.innerHTML = `
    <div class="card" style="padding:24px;text-align:center">
      ${vibi('expr-cry', 120, 'tengah')}
      <b>Belum ketemu 🥲</b>
      <div class="mut" style="margin:6px 0 12px">${UCAPAN_VIBI.kosong}</div>
      <button class="btn s" onclick="resetFilterExplore()">Reset Semua Filter</button>
    </div>`;
    return;
  }

  if (f.peta) {
    kotak.innerHTML = `
      <div class="mut" style="margin-bottom:8px">Menampilkan <b>${hasil.length}</b> tempat di peta · Klik pin untuk info singkat</div>
      ${renderKomponenPeta(hasil)}
      <h2 style="margin-top:18px">Daftar Singkat (${hasil.length})</h2>
      <div class="list-explore">${hasil.map(kartuListExplore).join('')}</div>`;
  } else {
    kotak.innerHTML = `
      <div class="mut" style="margin-bottom:8px">Menampilkan <b>${hasil.length}</b> tempat kuliner${f.nearMe ? ` dalam radius ${f.radiusKm} km` : ''}</div>
      <div class="list-explore">${hasil.map(kartuListExplore).join('')}</div>`;
  }
}

function kartuListExplore(p) {
  const sk = hitungSkor(p);
  const buka = apakahBukaSekarang(p);
  return `
  <div class="card list-item-explore" onclick="go('place','${p.id}')">
    <div class="list-thumb">${fotoTempat(p, 0)}</div>
    <div class="grow" style="min-width:0">
      <div class="row sp" style="gap:6px">
        <b style="font-size:15px">${p.nama}</b>
        <div class="row" style="gap:4px;flex:none">
          ${p.boostAktif ? '<span class="tag p">✨ Promosi</span>' : ''}
          <span class="tag ${buka ? 'y' : ''}">${buka ? 'Buka' : 'Tutup'}</span>
        </div>
      </div>
      <div class="mut" style="margin:2px 0">⭐ ${sk.rating} (${sk.jumlah}) · ${p.jenis} · <b>📍 ${teksJarak(p)}</b></div>
      <div class="mut">💸 ${Rp(p.harga[0])} – ${Rp(p.harga[1])} · 🕒 ${p.jam}</div>
      <div class="mut" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.alamat}</div>
      <div class="row sp" style="margin-top:8px">
        <div class="row" style="gap:4px;flex-wrap:wrap">
          ${(p.fasilitas || []).slice(0, 3).map(fs => `<span class="tag">${fs}</span>`).join('')}
        </div>
        <button class="btn" style="padding:7px 14px;font-size:12px;flex:none" onclick="event.stopPropagation();go('place','${p.id}')">Lihat Detail</button>
      </div>
    </div>
  </div>`;
}

function resetFilterExplore() {
  S.q = '';
  S.f = { jenis: 'Semua', hargaMaks: 0, urut: 'pop', peta: S.f.peta, nearMe: false, radiusKm: 5, ratingMin: 0, openNow: false, suasana: 'Semua', fasilitas: 'Semua' };
  R();
}
