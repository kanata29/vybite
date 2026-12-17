/* =========================================================
   VYBITE - halaman/explore.js
   Discovery Kuliner + Near Me + Google Maps / Peta Demo +
   Filter terstruktur (Kategori, Radius, Budget, Rating, Open Now,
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
const FILTER_RATING = [[0, 'Semua Rating'], [4, '≥ 4.0 ⭐'], [4.5, '≥ 4.5 ⭐']];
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
  const daftarArea = ['Semua', ...new Set(daftarTempat.map(p => p.area).filter(Boolean))];
  const daftarFasilitas = ['Semua', 'Wi-Fi', 'Colokan', 'AC', 'Parkir', 'Buka 24 Jam', 'Outdoor Taman', 'Halal'];

  return `
  ${judulVibi('Explore 🔎', 'acc-map', UCAPAN_VIBI.explore)}

  <!-- BANNER IZIN LOKASI -->
  ${renderBannerLokasi()}

  <!-- SEARCH BAR + TOMBOL NEAR ME + TOGGLE LIST/MAP -->
  <div class="row wrap" style="margin:12px 0 8px;gap:8px">
    <input class="in grow" style="min-width:200px" id="explore-search" placeholder="Cari katsu, kopi, cafe, area Semarang…"
           value="${escHtml(S.q)}" oninput="ubahCariExplore(this.value)"
           onkeydown="if(event.key==='Enter')simpanRiwayatCari(this.value)">
    <div class="row" style="gap:8px">
      <button class="btn ${f.nearMe ? 'b' : 's'}" onclick="toggleNearMe()">📍 Near Me</button>
      <div class="segmented" role="tablist" aria-label="Tampilan">
        <button class="${!f.peta ? 'on' : ''}" onclick="S.f.peta=false;R()">📋 List</button>
        <button class="${f.peta ? 'on' : ''}" onclick="S.f.peta=true;R()">🗺️ Map</button>
      </div>
    </div>
  </div>

  ${punyaAkses('standard') && S.riwayatCari.length ? `
    <div class="chips" style="margin-bottom:6px">
      <span class="mut" style="align-self:center;white-space:nowrap">Terakhir:</span>
      ${S.riwayatCari.slice(0, 5).map((r, i) => `<button class="chip kecil" onclick="pilihRiwayatCari(${i})">🕒 ${escHtml(r)}</button>`).join('')}
    </div>` : ''}

  <!-- FILTER KATEGORI UTAMA -->
  ${barisChip(FILTER_JENIS, f.jenis, 'setJenis')}

  <!-- PANEL FILTER TERSTRUKTUR -->
  <div class="card filter-panel">
    ${f.nearMe ? `
      <div class="row sp wrap" style="gap:8px;padding-bottom:8px;border-bottom:1px solid var(--line)">
        <div class="row wrap" style="gap:8px">
          <b style="font-size:13px">Radius dari ${escHtml(S.geo.label)}:</b>
          ${barisChip(FILTER_RADIUS, f.radiusKm, 'setRadius')}
        </div>
        <button class="chip kecil" onclick="mintaIzinLokasi()">↻ Refresh Lokasi</button>
      </div>` : ''}

    <div class="chips wr">
      ${FILTER_HARGA.map(c => `<button class="chip ${c[0] == f.hargaMaks ? 'on' : ''}" onclick="setHarga(${c[0]})">${c[1]}</button>`).join('')}
      <button class="chip ${f.openNow ? 'on' : ''}" onclick="S.f.openNow=!S.f.openNow;R()">🕒 Buka Sekarang</button>
      <button class="chip ${f.hanyaVoucher ? 'on' : ''}" onclick="S.f.hanyaVoucher=!S.f.hanyaVoucher;R()">🎟️ Ada Voucher</button>
      ${FILTER_RATING.map(c => `<button class="chip ${c[0] == f.ratingMin ? 'on' : ''}" onclick="setRatingMin(${c[0]})">${c[1]}</button>`).join('')}
    </div>

    <div class="filter-selects" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr))">
      <select class="in" style="min-height:38px;padding:7px 12px;font-size:13px" onchange="S.f.area=this.value;isiDaftarExplore()">
        <option value="Semua">Area: Semua Semarang</option>
        ${daftarArea.filter(x => x !== 'Semua').map(x => `<option value="${escHtml(x)}" ${f.area === x ? 'selected' : ''}>Area: ${escHtml(x)}</option>`).join('')}
      </select>
      <select class="in" style="min-height:38px;padding:7px 12px;font-size:13px" onchange="S.f.suasana=this.value;isiDaftarExplore()">
        <option value="Semua">Suasana: Semua</option>
        ${daftarSuasana.filter(x => x !== 'Semua').map(x => `<option value="${escHtml(x)}" ${f.suasana === x ? 'selected' : ''}>Suasana: ${escHtml(x)}</option>`).join('')}
      </select>
      <select class="in" style="min-height:38px;padding:7px 12px;font-size:13px" onchange="S.f.fasilitas=this.value;isiDaftarExplore()">
        <option value="Semua">Fasilitas: Semua</option>
        ${daftarFasilitas.filter(x => x !== 'Semua').map(x => `<option value="${escHtml(x)}" ${f.fasilitas === x ? 'selected' : ''}>Fasilitas: ${escHtml(x)}</option>`).join('')}
      </select>
    </div>

    <div class="row sp wrap" style="gap:8px;padding-top:6px;border-top:1px solid var(--line)">
      ${barisChip(FILTER_URUT, f.urut, 'setUrut')}
      <div class="row wrap" style="gap:6px">
        <button class="chip kecil" onclick="S.tz=[];go('terserah')">🎲 Terserah?</button>
        <button class="chip kecil" onclick="go('vibe')">✨ VibeMatch</button>
        <button class="chip kecil" onclick="go('trail')">🗺️ Food Trail</button>
      </div>
    </div>
  </div>

  <div id="lst"></div>`;
}

function renderBannerLokasi() {
  if (S.geo.status === 'granted') {
    return `
    <div class="card row sp wrap" style="padding:10px 14px;margin-top:8px;gap:8px">
      <div class="row" style="gap:8px">
        <span>📍</span>
        <div><b style="font-size:13.5px">Lokasi terdeteksi</b> <span class="mut">· ${S.geo.label}</span></div>
      </div>
      <button class="chip kecil" onclick="mintaIzinLokasi()">↻ Refresh</button>
    </div>`;
  }
  if (S.geo.status === 'asking') {
    return `<div class="card" style="padding:12px 14px;margin-top:8px"><b>📡 Meminta izin akses lokasi browser…</b></div>`;
  }
  if (S.geo.status === 'denied') {
    return `
    <div class="card" style="padding:14px;margin-top:8px">
      <div class="row sp wrap" style="gap:8px">
        <div>
          <b>📍 Izin lokasi tidak aktif</b>
          <div class="mut">Pilih area Semarang secara manual atau coba izinkan ulang.</div>
        </div>
        <button class="btn s" style="padding:7px 14px;min-height:34px;font-size:12.5px" onclick="mintaIzinLokasi()">Coba Lagi</button>
      </div>
      <div class="chips wr" style="margin-top:8px">
        ${AREA_MANUAL_SEMARANG.map(a => `<button class="chip ${S.geo.label === a[1] ? 'on' : ''}" onclick="pilihAreaManual('${a[0]}')">${a[1]}</button>`).join('')}
      </div>
    </div>`;
  }
  if (S.geo.promptTutup) {
    return `
    <div class="card row sp wrap" style="padding:10px 14px;margin-top:8px;gap:8px">
      <span class="mut">📍 Area aktif: <b style="color:var(--ink)">${S.geo.label}</b></span>
      <div class="row wrap" style="gap:6px">
        <button class="chip kecil" onclick="mintaIzinLokasi()">Gunakan GPS</button>
        <select class="in" style="width:auto;min-height:32px;padding:4px 10px;font-size:12px" onchange="pilihAreaManual(this.value)">
          <option value="">Ganti Area Manual…</option>
          ${AREA_MANUAL_SEMARANG.map(a => `<option value="${a[0]}">${a[1]}</option>`).join('')}
        </select>
      </div>
    </div>`;
  }
  return `
  <div class="hero" style="padding:14px 16px;margin-top:8px">
    <div class="row sp wrap" style="gap:10px">
      <div class="grow">
        <b>📍 Aktifkan lokasi untuk fitur Near Me</b>
        <div class="mut-dark">Temukan cafe & restoran terdekat serta hitung jarak akurat ke tujuanmu.</div>
      </div>
      <div class="row" style="gap:8px">
        <button class="btn s" style="padding:8px 14px;min-height:36px;font-size:12.5px" onclick="S.geo.promptTutup=true;R()">Pilih Manual</button>
        <button class="btn b" style="padding:8px 14px;min-height:36px;font-size:12.5px" onclick="mintaIzinLokasi()">Izinkan Lokasi</button>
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

function pilihRiwayatCari(idx) {
  const q = S.riwayatCari[idx];
  if (q != null) {
    S.q = q;
    R();
  }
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
      if (f.jenis === 'Coffee Shop') return p.jenis === 'Coffee Shop' || p.subJenis === 'Coffee Shop' || p.rasa.includes('kopi');
      return p.jenis === f.jenis;
    })
    .filter(p => !f.hargaMaks || p.harga[0] <= f.hargaMaks)
    .filter(p => !f.ratingMin || hitungSkor(p).rating >= f.ratingMin)
    .filter(p => !f.openNow || apakahBukaSekarang(p))
    .filter(p => !f.hanyaVoucher || voucherMerchant(p.id).length > 0)
    .filter(p => !f.area || f.area === 'Semua' || p.area === f.area)
    .filter(p => f.suasana === 'Semua' || p.suasana === f.suasana)
    .filter(p => f.fasilitas === 'Semua' || (p.fasilitas || []).includes(f.fasilitas))
    .filter(p => !f.nearMe || jarakAngka(p) <= f.radiusKm)
    .filter(p => !q || (p.nama + ' ' + p.alamat + ' ' + (p.area || '') + ' ' + p.jenis + ' ' + p.suasana + ' ' + p.kategori.join(' ') + ' ' + p.rasa.join(' ') + ' ' + p.menu.map(m => m.nama).join(' ')).toLowerCase().includes(q))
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
    <div class="card" style="padding:28px 20px;text-align:center">
      ${vibi('expr-cry', 110, 'tengah')}
      <b style="display:block;margin-top:8px">Belum ketemu 🥲</b>
      <div class="mut" style="margin:6px 0 14px">${UCAPAN_VIBI.kosong}</div>
      <button class="btn s" onclick="resetFilterExplore()">Reset Semua Filter</button>
    </div>`;
    return;
  }

  if (f.peta) {
    kotak.innerHTML = `
      <div class="mut" style="margin-bottom:8px">Menampilkan <b>${hasil.length}</b> tempat di peta Semarang · Klik pin untuk detail singkat</div>
      ${renderKomponenPeta(hasil)}
      <h2 style="margin-top:20px">Daftar Singkat (${hasil.length})</h2>
      <div class="list-explore">${hasil.map(kartuListExplore).join('')}</div>`;
  } else {
    kotak.innerHTML = `
      <div class="mut" style="margin-bottom:10px">Menampilkan <b>${hasil.length}</b> tempat kuliner Semarang${f.nearMe ? ` dalam radius ${f.radiusKm} km` : ''}</div>
      <div class="list-explore">${hasil.map(kartuListExplore).join('')}</div>`;
  }
}

function kartuListExplore(p) {
  const sk = hitungSkor(p);
  const buka = apakahBukaSekarang(p);
  const vcCount = voucherMerchant(p.id).length;
  const fasText = (p.fasilitas || []).slice(0, 3).join(' · ');
  return `
  <div class="card list-item-explore" onclick="go('place','${escHtml(p.id)}')">
    <div class="list-thumb">${fotoTempat(p, 0)}</div>
    <div class="grow" style="min-width:0;display:flex;flex-direction:column;justify-content:space-between">
      <div>
        <div class="row sp" style="gap:8px">
          <b style="font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(p.nama)}</b>
          <span class="tag ${buka ? 'y' : ''}" style="flex:none">${buka ? 'Buka' : 'Tutup'}</span>
        </div>
        <div class="mut" style="margin:3px 0">⭐ ${sk.rating} (${sk.jumlah}) · ${escHtml(p.jenis)} · <b style="color:var(--ink)">${teksJarak(p)}</b></div>
        <div class="mut">${Rp(p.harga[0])} – ${Rp(p.harga[1])} · ${escHtml(p.area || 'Semarang')}${vcCount ? ` · <b style="color:#d97706">🎟️ ${vcCount} Voucher</b>` : ''}</div>
      </div>
      <div class="row sp" style="margin-top:8px;gap:8px">
        <span class="mut" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
          ${p.sourceType === 'partner_verified' ? '✓ Mitra · ' : '🧪 Demo · '}${p.boostAktif ? '✨ Promosi · ' : ''}${escHtml(fasText || p.alamat)}
        </span>
        <button class="btn" style="padding:6px 12px;min-height:32px;font-size:12px;flex:none" onclick="event.stopPropagation();go('place','${escHtml(p.id)}')">Detail</button>
      </div>
    </div>
  </div>`;
}

function resetFilterExplore() {
  S.q = '';
  S.f = { jenis: 'Semua', hargaMaks: 0, urut: 'pop', peta: S.f.peta, nearMe: false, radiusKm: 5, ratingMin: 0, openNow: false, hanyaVoucher: false, area: 'Semua', suasana: 'Semua', fasilitas: 'Semua' };
  R();
}
