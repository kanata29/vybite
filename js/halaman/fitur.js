/* =========================================================
   VYBITE - halaman/fitur.js
   1. Food Bucket List (Standard+)
   2. Squad Bites — Voting makan bareng teman (Standard+)
   3. Food Trail & Itinerary Planner (Preview Standard, Full Premium)
   4. Rekomendasi Kontekstual: Waktu, Cuaca, Lokasi, Aktivitas (Premium)
   ========================================================= */

/* ---------- 1. FOOD BUCKET LIST ---------- */
const KATEGORI_BUCKET = ['Semua', 'Coffee Date', 'Makan Hemat', 'Special Occasion', 'Hidden Gems', 'Nugas / WFH'];

function bucket() {
  const terkunci = !punyaAkses('standard');
  const filterKat = S.arg || 'Semua';
  const daftar = (S.bucketList || []).filter(b => filterKat === 'Semua' || b.kategori === filterKat);
  const tempatList = semuaTempat();

  return `
  ${headerHalaman('Food Bucket List 📝', 'profile')}
  <div class="judul-vibi">
    <p class="mut">Catat tempat kuliner impianmu berdasarkan kategori dan tandai yang sudah dikunjungi.</p>
    ${vibi('acc-backpack', 86)}
  </div>

  ${terkunci ? bannerKunciMembership('standard', 'Food Bucket List tersedia mulai paket Standard (Rp50.000/bln). Kamu tetap bisa melihat pratinjau daftar.') : ''}

  ${!terkunci ? `
    <div class="card" style="padding:14px;margin:12px 0">
      <b>Tambah ke Bucket List</b>
      <div class="row wrap" style="margin-top:8px;gap:8px">
        <select class="in" id="bk-tempat" style="flex:1;min-width:160px">
          ${tempatList.map(p => `<option value="${p.id}">${p.nama}</option>`).join('')}
        </select>
        <select class="in" id="bk-kat" style="flex:1;min-width:140px">
          ${KATEGORI_BUCKET.filter(k => k !== 'Semua').map(k => `<option value="${k}">${k}</option>`).join('')}
        </select>
      </div>
      <div class="row" style="margin-top:8px;gap:8px">
        <input class="in grow" id="bk-cat" placeholder="Catatan (mis. Cobain Katsu Mentai sore hari)">
        <button class="btn" onclick="tambahBucket()">+ Tambah</button>
      </div>
    </div>` : ''}

  <div class="chips">
    ${KATEGORI_BUCKET.map(k => `<button class="chip ${filterKat === k ? 'on' : ''}" onclick="go('bucket','${k}')">${k}</button>`).join('')}
  </div>

  <div style="margin-top:10px">
    ${daftar.map(b => {
      const p = dapatTempat(b.tempatId);
      if (!p) return '';
      return `
      <div class="card row sp wrap" style="padding:12px;margin-bottom:8px;gap:10px;opacity:${b.dikunjungi ? 0.78 : 1}">
        <div class="row" style="gap:10px;flex:1;min-width:200px" onclick="go('place','${p.id}')">
          <div style="width:54px;height:54px;border-radius:14px;overflow:hidden;flex:none">${fotoTempat(p, 0)}</div>
          <div>
            <b style="${b.dikunjungi ? 'text-decoration:line-through' : ''}">${escHtml(p.nama)}</b>
            <div class="mut">${escHtml(b.kategori)} · 📍 ${teksJarak(p)}</div>
            ${b.catatan ? `<div class="mut" style="font-size:11.5px">“${escHtml(b.catatan)}”</div>` : ''}
          </div>
        </div>
        <div class="row" style="gap:6px">
          <button class="chip ${b.dikunjungi ? 'on' : ''}" onclick="toggleBucket('${b.id}')">
            ${b.dikunjungi ? '✓ Dikunjungi' : 'Tandai Dikunjungi'}
          </button>
          ${!terkunci ? `<button class="chip" onclick="hapusBucket('${b.id}')">🗑️</button>` : ''}
        </div>
      </div>`;
    }).join('') || '<div class="card" style="padding:20px;text-align:center">Belum ada tempat di kategori ini.</div>'}
  </div>`;
}

function tambahBucket() {
  if (!punyaAkses('standard')) return go('membership');
  const tempatId = $('#bk-tempat').value;
  const kategori = $('#bk-kat').value;
  const catatan = $('#bk-cat').value.trim();
  S.bucketList.unshift({ id: 'bk-' + Date.now(), tempatId, kategori, catatan, dikunjungi: false });
  tulisLokal('vybite-bucket', S.bucketList);
  toast('Ditambahkan ke Food Bucket List 📝');
  R();
}

function toggleBucket(id) {
  if (!punyaAkses('standard')) return toast('Upgrade ke Standard untuk edit Bucket List');
  const item = S.bucketList.find(b => b.id === id);
  if (item) {
    item.dikunjungi = !item.dikunjungi;
    tulisLokal('vybite-bucket', S.bucketList);
    toast(item.dikunjungi ? 'Yeay! Ditandai sudah dikunjungi ✅' : 'Dipindah ke belum dikunjungi');
    R();
  }
}

function hapusBucket(id) {
  S.bucketList = S.bucketList.filter(b => b.id !== id);
  tulisLokal('vybite-bucket', S.bucketList);
  R();
}

/* ---------- 2. SQUAD BITES (VOTING TEMPAT MAKAN BARENG TEMAN) ---------- */
function squad() {
  const terkunci = !punyaAkses('standard');

  return `
  ${headerHalaman('Squad Bites 🗳️', 'home')}
  <div class="judul-vibi">
    <p class="mut">Susah nentuin tempat makan bareng teman? Buat sesi voting dan bagikan daftar pilihannya!</p>
    ${vibi('sticker-yuk', 90)}
  </div>

  ${terkunci ? bannerKunciMembership('standard', 'Squad Bites tersedia pada paket Standard & Premium. Upgrade untuk membuat sesi voting baru.') : ''}

  ${!terkunci ? `
    <div class="card" style="padding:14px;margin:12px 0">
      <b>Buat Sesi Voting Baru</b>
      <div class="row wrap" style="margin-top:8px;gap:8px">
        <input class="in grow" id="sq-judul" placeholder="Judul (mis. Bukber / Nongkrong Sabtu)">
        <select class="in" id="sq-kat" style="width:auto">
          <option value="Semua">Semua Kategori</option>
          ${JENIS_TEMPAT.map(j => `<option value="${j}">${j}</option>`).join('')}
        </select>
        <select class="in" id="sq-budget" style="width:auto">
          <option value="0">Semua Budget</option>
          <option value="25000">≤ Rp25.000</option>
          <option value="45000">≤ Rp45.000</option>
          <option value="80000">≤ Rp80.000</option>
        </select>
      </div>
      <div class="row" style="margin-top:8px;gap:8px">
        <input class="in grow" id="sq-lok" placeholder="Area (mis. Sekitar Kampus / Simpang Lima)" value="${S.geo.label}">
        <button class="btn" onclick="buatSesiSquad()">Buat Voting</button>
      </div>
    </div>` : ''}

  ${S.squadSessions.map(sesi => {
    const totalSuara = sesi.kandidat.reduce((s, k) => s + k.suara, 0) || 1;
    const pemenang = [...sesi.kandidat].sort((a, b) => b.suara - a.suara)[0];
    return `
    <div class="card" style="padding:16px;margin-bottom:14px">
      <div class="row sp wrap" style="gap:8px">
        <div>
          <b style="font-size:17px">${escHtml(sesi.judul)}</b>
          <div class="mut">${escHtml(sesi.kategori)} · ${sesi.budgetMaks ? '≤ ' + Rp(sesi.budgetMaks) : 'Bebas Budget'} · 📍 ${escHtml(sesi.lokasi)}</div>
        </div>
        <button class="chip" onclick="bagikanLink('${escHtml(sesi.judul)}','Voting makan bareng di Vybite','squad/${escHtml(sesi.id)}')">🔗 Bagikan</button>
      </div>

      <div style="margin-top:12px">
        ${sesi.kandidat.map(k => {
          const p = dapatTempat(k.tempatId);
          if (!p) return '';
          const persen = Math.round(k.suara / totalSuara * 100);
          const unggul = pemenang && pemenang.tempatId === k.tempatId;
          return `
          <div class="squad-row ${unggul ? 'unggul' : ''}">
            <div class="row sp" style="margin-bottom:6px">
              <div class="row" style="gap:8px;cursor:pointer" onclick="go('place','${p.id}')">
                <b>${p.nama}</b>
                ${unggul ? '<span class="tag y">👑 Teratas</span>' : ''}
              </div>
              <div class="row" style="gap:8px">
                <b>${k.suara} suara (${persen}%)</b>
                <button class="btn ${sesi.sudahVote ? 's' : ''}" style="padding:6px 12px;font-size:12px" onclick="voteSquad('${sesi.id}','${k.tempatId}')">Vote 👍</button>
              </div>
            </div>
            <div class="bar"><i style="width:${persen}%"></i></div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }).join('')}`;
}

function buatSesiSquad() {
  if (!punyaAkses('standard')) return go('membership');
  const judul = $('#sq-judul').value.trim() || 'Makan Bareng Squad';
  const kat = $('#sq-kat').value;
  const budgetMaks = +$('#sq-budget').value;
  const lokasi = $('#sq-lok').value.trim() || S.geo.label;

  let kandidat = semuaTempat()
    .filter(p => kat === 'Semua' || p.jenis === kat)
    .filter(p => !budgetMaks || p.harga[0] <= budgetMaks)
    .slice(0, 4);
  if (!kandidat.length) kandidat = semuaTempat().slice(0, 3);

  S.squadSessions.unshift({
    id: 'sq-' + Date.now(),
    judul,
    budgetMaks,
    kategori: kat,
    lokasi,
    kandidat: kandidat.map(p => ({ tempatId: p.id, suara: 0 })),
    sudahVote: false,
  });
  tulisLokal('vybite-squad', S.squadSessions);
  toast('Sesi Squad Bites dibuat! Bagikan ke temanmu 🗳️');
  R();
}

function voteSquad(sesiId, tempatId) {
  if (!punyaAkses('standard')) return toast('Upgrade ke Standard untuk ikut voting Squad Bites');
  const sesi = S.squadSessions.find(s => s.id === sesiId);
  if (!sesi) return;
  const k = sesi.kandidat.find(x => x.tempatId === tempatId);
  if (k) k.suara += 1;
  sesi.sudahVote = true;
  tulisLokal('vybite-squad', S.squadSessions);
  toast('Suaramu tercatat! 🗳️');
  R();
}

/* ---------- 3. FOOD TRAIL & ITINERARY PLANNER ---------- */
function trail() {
  const isPremium = punyaAkses('premium');
  const stops = (S.foodTrail.stops || []).map(dapatTempat).filter(Boolean);
  let totalKm = 0;
  const jarakSegmen = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const d = Math.round(hitungJarakKm(stops[i].koordinat.lat, stops[i].koordinat.lng, stops[i + 1].koordinat.lat, stops[i + 1].koordinat.lng) * 10) / 10;
    jarakSegmen.push(d);
    totalKm += d;
  }
  totalKm = Math.round(totalKm * 10) / 10;

  return `
  ${headerHalaman('Food Trail & Itinerary 🗺️', 'home')}
  <div class="judul-vibi">
    <p class="mut">Susun rute wisata kuliner, lihat jarak antar tempat di peta, dan atur urutan kunjungan terbaik.</p>
    ${vibi('acc-map', 88)}
  </div>

  ${!isPremium ? bannerKunciMembership('premium', 'Food Trail & Itinerary Planner penuh adalah fitur eksklusif Premium (Rp100.000/bln). Kamu bisa melihat pratinjau rute di bawah.') : ''}

  <!-- PETA RUTE FOOD TRAIL -->
  ${stops.length ? renderKomponenPeta(stops, { id: 'trail-map', modeRute: true }) : ''}

  <div class="glass row sp wrap" style="padding:12px 16px;margin:12px 0;gap:8px">
    <div>
      <b>Rute: ${stops.length} Pemberhentian · Total ±${totalKm} km</b>
      <div class="mut">Titik awal: ${S.geo.label}</div>
    </div>
    <button class="btn b" style="padding:9px 14px;font-size:12.5px" onclick="optimalkanUrutanTrail()">✨ Rekomendasi Urutan Terdekat</button>
  </div>

  ${isPremium ? `
    <div class="card" style="padding:14px;margin-bottom:12px">
      <b>Itinerary Planner (Premium)</b>
      <div class="row wrap" style="margin-top:8px;gap:8px">
        <input class="in grow" value="${escHtml(S.foodTrail.nama)}" placeholder="Nama Food Trail" oninput="S.foodTrail.nama=this.value;tulisLokal('vybite-trail',S.foodTrail)">
        <input class="in" type="time" value="${S.foodTrail.jamMulai || '10:00'}" style="width:130px" onchange="S.foodTrail.jamMulai=this.value;tulisLokal('vybite-trail',S.foodTrail);R()">
      </div>
      <div class="row" style="margin-top:8px;gap:8px">
        <select class="in grow" id="trail-add">
          ${semuaTempat().filter(p => !S.foodTrail.stops.includes(p.id)).map(p => `<option value="${p.id}">${p.nama} (${p.jenis})</option>`).join('')}
        </select>
        <button class="btn" onclick="tambahStopTrail()">+ Tambah Stop</button>
      </div>
    </div>` : ''}

  <h2>Urutan Kunjungan</h2>
  ${stops.map((p, idx) => {
    const mulaiMenit = (() => {
      const [j, m] = (S.foodTrail.jamMulai || '10:00').split(':').map(Number);
      const tot = j * 60 + m + idx * 75;
      return `${String(Math.floor(tot / 60) % 24).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}`;
    })();
    return `
    <div class="card" style="padding:12px;margin-bottom:8px">
      <div class="row sp wrap" style="gap:8px">
        <div class="row" style="gap:10px;flex:1" onclick="go('place','${p.id}')">
          <div class="av" style="background:var(--y)">${idx + 1}</div>
          <div>
            <b>${p.nama}</b>
            <div class="mut">🕒 Estimasi tiba ${mulaiMenit} · ${p.jenis} · ${p.alamat}</div>
          </div>
        </div>
        <div class="row" style="gap:6px">
          <a class="chip" href="${urlRute(p)}" target="_blank" rel="noopener">🧭 Rute</a>
          ${isPremium && idx > 0 ? `<button class="chip" onclick="geserStopTrail(${idx},-1)">↑</button>` : ''}
          ${isPremium && stops.length > 1 ? `<button class="chip" onclick="hapusStopTrail('${p.id}')">✕</button>` : ''}
        </div>
      </div>
      ${idx < stops.length - 1 ? `<div class="mut" style="margin-top:8px;padding-top:6px;border-top:1px dashed var(--line)">↓ Lanjut ke pemberhentian ${idx + 2}: jarak ±<b>${jarakSegmen[idx]} km</b></div>` : ''}
    </div>`;
  }).join('')}`;
}

function tambahStopTrail() {
  if (!punyaAkses('premium')) return go('membership');
  const sel = $('#trail-add');
  if (!sel || !sel.value) return;
  S.foodTrail.stops.push(sel.value);
  tulisLokal('vybite-trail', S.foodTrail);
  R();
}

function hapusStopTrail(id) {
  S.foodTrail.stops = S.foodTrail.stops.filter(x => x !== id);
  tulisLokal('vybite-trail', S.foodTrail);
  R();
}

function geserStopTrail(idx, arah) {
  const arr = S.foodTrail.stops;
  const target = idx + arah;
  if (target < 0 || target >= arr.length) return;
  [arr[idx], arr[target]] = [arr[target], arr[idx]];
  tulisLokal('vybite-trail', S.foodTrail);
  R();
}

function optimalkanUrutanTrail() {
  if (!punyaAkses('premium')) return toast('Urutan rute otomatis penuh tersedia di paket Premium 👑');
  const sisa = S.foodTrail.stops.map(dapatTempat).filter(Boolean);
  const hasil = [];
  let curLat = S.geo.lat, curLng = S.geo.lng;
  while (sisa.length) {
    sisa.sort((a, b) => hitungJarakKm(curLat, curLng, a.koordinat.lat, a.koordinat.lng) - hitungJarakKm(curLat, curLng, b.koordinat.lat, b.koordinat.lng));
    const next = sisa.shift();
    hasil.push(next.id);
    curLat = next.koordinat.lat;
    curLng = next.koordinat.lng;
  }
  S.foodTrail.stops = hasil;
  tulisLokal('vybite-trail', S.foodTrail);
  toast('Urutan rute dioptimalkan berdasarkan jarak terdekat! 🗺️');
  R();
}

/* ---------- 4. REKOMENDASI KONTEKSTUAL PREMIUM (WAKTU, CUACA, AKTIVITAS) ---------- */
function setKonteksFaktor(kunci, nilai) {
  S.konteks[kunci] = nilai;
  simpanKonteksPintar();
  R();
}

function kontekstual() {
  const isPremium = punyaAkses('premium');
  const k = S.konteks || {};
  const profil = analisisProfilSeleraUser();
  const hasil = rekomendasiKontekstual(k);

  return `
  ${headerHalaman('Rekomendasi Pintar Premium ✨', 'home')}
  <div class="judul-vibi">
    <p class="mut">Asisten makan pribadi yang belajar dari histori rating, pembelian voucher &amp; favoritmu — dipadukan dengan kondisi sekarang.</p>
    ${vibi('expr-cool', 88)}
  </div>

  ${!isPremium ? bannerKunciMembership('premium', 'Rekomendasi Pintar Premium (Profil Histori + 7 Faktor Keputusan Makan) khusus untuk member Premium.') : ''}

  <!-- KARTU PROFIL SELERA OTOMATIS DARI HISTORI -->
  <div class="card" style="padding:16px;margin:12px 0;background:var(--surface-soft)">
    <div class="row sp wrap" style="gap:10px;margin-bottom:8px">
      <div>
        <div class="row wrap" style="gap:6px">
          <span class="tag p">🧠 Profil Selera Vybite</span>
          <span class="tag y">${escHtml(profil.labelPersona)}</span>
        </div>
        <div class="mut" style="margin-top:6px">${escHtml(profil.ringkasan)}</div>
      </div>
      <div class="row wrap" style="gap:6px">
        <button class="chip ${k.pakaiHistori !== false ? 'on' : ''}" onclick="setKonteksFaktor('pakaiHistori', ${k.pakaiHistori === false ? 'true' : 'false'})">
          ${k.pakaiHistori !== false ? '✓ Gunakan Histori' : 'Histori Nonaktif'}
        </button>
        <button class="chip" onclick="toast('Profil selera diperbarui dari histori terbaru 🔄');R()">🔄 Refresh</button>
      </div>
    </div>

    <div class="chips wr" style="margin-top:6px">
      <span class="tag">⭐ ${profil.sumberHistori.rating} Ulasan</span>
      <span class="tag">🎟️ ${profil.sumberHistori.voucher} Voucher</span>
      <span class="tag">❤️ ${profil.sumberHistori.saved} Saved</span>
      <span class="tag">📝 ${profil.sumberHistori.bucket} Bucket List</span>
      <span class="tag">💸 Rata-rata ${Rp(profil.avgHarga)}</span>
      ${profil.topArea[0] ? `<span class="tag">📍 Favorit ${escHtml(profil.topArea[0])}</span>` : ''}
    </div>
  </div>

  <!-- PRESET CEPAT & 7 FAKTOR KEPUTUSAN MAKAN -->
  <div class="card" style="padding:16px;margin:12px 0">
    <div class="row sp wrap" style="gap:8px;margin-bottom:8px">
      <b>⚡ Preset Situasi Kilat</b>
      <span class="mut" style="font-size:12px">Atau atur manual faktor di bawah</span>
    </div>
    <div class="chips wr" style="margin-bottom:14px">
      ${(typeof PRESET_KONTEKS !== 'undefined' ? PRESET_KONTEKS : []).map(pr => `
        <button class="chip" onclick="terapkanPresetKonteks('${pr.id}')">${pr.label}</button>`).join('')}
    </div>

    <b>1. Waktu &amp; Momen Makan</b>
    <div class="chips wr" style="margin:6px 0 12px">
      ${KONTEKS_REKOMENDASI.waktu.map(w => `<button class="chip ${k.waktu === w[0] ? 'on' : ''}" onclick="setKonteksFaktor('waktu','${w[0]}')">${w[1]}</button>`).join('')}
    </div>

    <b>2. Cuaca &amp; Suasana Tempat</b>
    <div class="chips wr" style="margin:6px 0 12px">
      ${KONTEKS_REKOMENDASI.cuaca.map(c => `<button class="chip ${k.cuaca === c[0] ? 'on' : ''}" onclick="setKonteksFaktor('cuaca','${c[0]}')">${c[1]}</button>`).join('')}
    </div>

    <b>3. Lagi Bareng Siapa / Agenda</b>
    <div class="chips wr" style="margin:6px 0 12px">
      ${KONTEKS_REKOMENDASI.aktivitas.map(a => `<button class="chip ${k.aktivitas === a[0] ? 'on' : ''}" onclick="setKonteksFaktor('aktivitas','${a[0]}')">${a[1]}</button>`).join('')}
    </div>

    <b>4. Seberapa Lapar &amp; Pengen Jenis Apa</b>
    <div class="chips wr" style="margin:6px 0 12px">
      ${KONTEKS_REKOMENDASI.lapar.map(l => `<button class="chip ${k.lapar === l[0] ? 'on' : ''}" onclick="setKonteksFaktor('lapar','${l[0]}')">${l[1]}</button>`).join('')}
    </div>

    <b>5. Arah Rasa yang Dicari</b>
    <div class="chips wr" style="margin:6px 0 12px">
      ${KONTEKS_REKOMENDASI.rasa.map(r => `<button class="chip ${k.rasa === r[0] ? 'on' : ''}" onclick="setKonteksFaktor('rasa','${r[0]}')">${r[1]}</button>`).join('')}
    </div>

    <b>6. Budget Per Orang</b>
    <div class="chips wr" style="margin:6px 0 12px">
      ${KONTEKS_REKOMENDASI.budget.map(b => `<button class="chip ${Number(k.budget) === Number(b[0]) ? 'on' : ''}" onclick="setKonteksFaktor('budget',${b[0]})">${b[1]}</button>`).join('')}
    </div>

    <b>7. Prioritas Tambahan</b>
    <div class="chips wr" style="margin-top:6px">
      ${KONTEKS_REKOMENDASI.fasilitas.map(f => `<button class="chip ${k.fasilitas === f[0] ? 'on' : ''}" onclick="setKonteksFaktor('fasilitas','${f[0]}')">${f[1]}</button>`).join('')}
    </div>
  </div>

  <h2>
    <span>Rekomendasi Terbaik Untukmu (${hasil.length})</span>
    ${k.pakaiHistori !== false ? '<span class="tag y">Disinkronkan dengan Histori ✓</span>' : ''}
  </h2>
  ${isPremium ? `
    <div class="g2">
      ${hasil.map(h => `
        <div class="card" style="padding:12px">
          ${kartuTempat(h.p)}
          <div style="margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--surface-soft)">
            <div class="row sp wrap" style="gap:6px">
              <span class="tag y">🎯 ${h.kecocokan}% Cocok</span>
              ${h.menuTerpilih ? `<span style="font-size:12px">Saran menu: <b>${escHtml(h.menuTerpilih.nama)}</b> (${teksHarga(h.menuTerpilih)})</span>` : ''}
            </div>
            <div class="chips wr" style="margin-top:6px">
              ${h.alasanHistori.map(a => `<span class="tag p">🧠 ${escHtml(a)}</span>`).join('')}
              ${h.alasanKonteks.map(a => `<span class="tag b">${escHtml(a)}</span>`).join('')}
            </div>
            ${h.voucherPromo ? `
              <div class="row sp wrap" style="gap:8px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)">
                <span style="font-size:12px">🎟️ <b>${escHtml(h.voucherPromo.judul)}</b> (${h.voucherPromo.hargaVoucher ? Rp(h.voucherPromo.hargaVoucher) : 'GRATIS'})</span>
                <button class="chip on" onclick="go('voucherDetail','${h.voucherPromo.id}')">Lihat Voucher →</button>
              </div>` : ''}
          </div>
        </div>`).join('')}
    </div>` : `
    <div class="card" style="padding:20px;text-align:center">
      <b>🔒 Fitur Khusus Member Premium</b>
      <div class="mut" style="margin:6px 0 12px">Aktifkan Demo Gratis di atas atau Upgrade ke Premium untuk membuka rekomendasi berbasis profil histori &amp; 7 faktor lengkap.</div>
      <div class="row c wrap" style="gap:8px">
        <button class="btn s" onclick="ujiCobaPaketDemo('premium')">🧪 Uji Coba Demo Gratis</button>
        <button class="btn p" onclick="go('membership')">Upgrade ke Premium 👑</button>
      </div>
    </div>`}`;
}

/* ---------- HELPER BANNER KUNCI MEMBERSHIP ---------- */
function bannerKunciMembership(tierButuh, pesan) {
  return `
  <div class="hero" style="padding:14px 16px;margin:10px 0">
    <div class="row sp wrap" style="gap:10px">
      <div class="grow">
        <b>🔒 Butuh Paket ${namaTier(tierButuh)}</b>
        <div class="mut-dark">${pesan}</div>
      </div>
      <div class="row wrap" style="gap:6px">
        <button class="btn s" style="padding:9px 14px;font-size:12.5px;background:rgba(255,255,255,.92);color:#1F1D18" onclick="ujiCobaPaketDemo('${tierButuh}')">🧪 Uji Coba Demo Gratis</button>
        <button class="btn ${tierButuh === 'premium' ? 'p' : ''}" style="padding:9px 16px;font-size:12.5px" onclick="go('membership')">Upgrade Sekarang</button>
      </div>
    </div>
  </div>`;
}
