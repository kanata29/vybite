/* =========================================================
   VYBITE - peta.js
   Komponen Peta Interaktif Vybite:
   1. Google Maps JS API (jika GOOGLE_MAPS_API_KEY tersedia dari /api/config)
   2. Fallback Peta Demo Kuliner Semarang (zoom, pilih pin, jarak Haversine,
      penanda lokasi pengguna, dan garis rute Food Trail)
   3. Browser Geolocation API dengan persetujuan eksplisit pengguna
   ========================================================= */

let statusLoaderMaps = 'idle'; // idle | loading | ready | unavailable
let petaGoogleAktif = null;

// Ambil konfigurasi aman dari server Express (tanpa hardcode API key di frontend)
async function muatKonfigPeta() {
  if (typeof location !== 'undefined' && (location.protocol === 'file:' || location.hostname.endsWith('.github.io'))) {
    S.mapsApiKey = '';
    return;
  }
  try {
    const res = await fetch('/api/config');
    if (res.ok) {
      const cfg = await res.json();
      S.mapsApiKey = cfg.googleMapsApiKey || '';
    }
  } catch (e) {
    S.mapsApiKey = '';
  }
}

function mintaIzinLokasi() {
  if (!navigator.geolocation) {
    S.geo.status = 'denied';
    toast('Browser tidak mendukung Geolocation. Gunakan pencarian manual.');
    R();
    return;
  }
  S.geo.status = 'asking';
  R();
  navigator.geolocation.getCurrentPosition(
    pos => {
      S.geo.status = 'granted';
      S.geo.lat = pos.coords.latitude;
      S.geo.lng = pos.coords.longitude;
      S.geo.akurat = true;
      S.geo.label = `Koordinat (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`;
      S.lokasi = '📍 Lokasi saat ini (GPS)';
      simpanProfilUser();
      toast('Lokasi berhasil terdeteksi 📍');
      R();
    },
    err => {
      S.geo.status = 'denied';
      S.geo.akurat = false;
      toast(err.code === 1 ? 'Izin lokasi ditolak. Kamu tetap bisa cari area secara manual.' : 'Gagal mendeteksi lokasi. Gunakan pencarian manual.');
      R();
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
  );
}

const AREA_MANUAL_SEMARANG = [
  ['pusat', 'Pusat Semarang / Sadewa', -6.9825, 110.4095],
  ['simpang5', 'Simpang Lima & Gajah Mada', -6.9896, 110.4229],
  ['candisari', 'Candisari & Sultan Agung', -7.0153, 110.4181],
  ['majapahit', 'Majapahit & Pedurungan', -7.0030, 110.4500],
  ['tembalang', 'Tembalang (Area Kampus)', -7.0535, 110.4350],
  ['ungaran', 'Ungaran & Semarang Selatan', -7.1185, 110.4052],
];

function pilihAreaManual(kode) {
  const area = AREA_MANUAL_SEMARANG.find(a => a[0] === kode);
  if (!area) return;
  S.geo.lat = area[2];
  S.geo.lng = area[3];
  S.geo.label = area[1];
  S.geo.akurat = false;
  S.lokasi = '📍 ' + area[1];
  toast('Area diatur ke ' + area[1]);
  R();
}

// State zoom untuk Peta Demo Semarang
const PETA_DEMO = {
  zoom: 1,
  fokusLat: -6.995,
  fokusLng: 110.420,
};

function ubahZoomPeta(delta) {
  PETA_DEMO.zoom = Math.max(0.85, Math.min(2.2, Math.round((PETA_DEMO.zoom + delta) * 10) / 10));
  const el = $('#vybite-map-canvas');
  if (el) el.innerHTML = renderPetaDemoIsi(window._daftarPetaTerakhir || semuaTempat(), window._rutePetaTerakhir || false);
}

function resetPetaDemo() {
  PETA_DEMO.zoom = 1;
  S.selectedPinId = null;
  R();
}

// Proyeksi koordinat Semarang ke posisi % pada kanvas peta demo
function proyeksiSemarang(lat, lng) {
  // Rentang Semarang: lat [-7.125 .. -6.970], lng [110.385 .. 110.460]
  const minLat = -7.080, maxLat = -6.972;
  const minLng = 110.388, maxLng = 110.458;
  const normX = (lng - minLng) / (maxLng - minLng);
  const normY = (maxLat - lat) / (maxLat - minLat);
  const cx = 50 + (normX * 82 + 9 - 50) * PETA_DEMO.zoom;
  const cy = 50 + (normY * 78 + 11 - 50) * PETA_DEMO.zoom;
  return {
    x: Math.max(7, Math.min(93, cx)),
    y: Math.max(10, Math.min(88, cy)),
  };
}

function renderPetaDemoIsi(daftar, modeRute = false) {
  const userPos = proyeksiSemarang(S.geo.lat, S.geo.lng);
  const titikRute = modeRute ? daftar.map(p => proyeksiSemarang(p.koordinat.lat, p.koordinat.lng)) : [];
  const polylinePoints = titikRute.map(pt => `${pt.x},${pt.y}`).join(' ');
  const terpilih = S.selectedPinId ? daftar.find(p => p.id === S.selectedPinId) : null;

  return `
  <div class="map-demo-bg">
    <svg class="map-roads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,25 Q35,28 65,20 T100,28" stroke="rgba(255,255,255,0.85)" stroke-width="1.6" fill="none"/>
      <path d="M12,0 Q20,45 18,100" stroke="rgba(255,255,255,0.85)" stroke-width="1.4" fill="none"/>
      <path d="M52,0 Q56,48 54,100" stroke="rgba(255,216,77,0.75)" stroke-width="2" fill="none"/>
      <path d="M0,58 Q48,54 100,64" stroke="rgba(255,255,255,0.85)" stroke-width="1.4" fill="none"/>
      <path d="M78,10 L92,85" stroke="rgba(255,255,255,0.7)" stroke-width="1.2" fill="none"/>
      ${modeRute && titikRute.length > 1 ? `<polyline points="${polylinePoints}" stroke="#e0527f" stroke-width="1.6" stroke-dasharray="2.5 1.8" fill="none"/>` : ''}
    </svg>

    <div class="map-district" style="left:28%;top:18%">Tugu Muda / Sadewa</div>
    <div class="map-district" style="left:58%;top:22%">Simpang Lima</div>
    <div class="map-district" style="left:82%;top:36%">Majapahit</div>
    <div class="map-district" style="left:52%;top:52%">Candisari</div>
    <div class="map-district" style="left:66%;top:76%">Tembalang</div>

    <div class="map-user-pin" style="left:${userPos.x}%;top:${userPos.y}%" title="${S.geo.label}">
      <span class="pulse"></span>
      <span class="dot"></span>
      <span class="lbl">${S.geo.status === 'granted' ? 'Posisi Kamu' : 'Titik Referensi'}</span>
    </div>

    ${daftar.map((p, idx) => {
      const pos = proyeksiSemarang(p.koordinat.lat, p.koordinat.lng);
      const aktif = S.selectedPinId === p.id;
      return `
      <button type="button" class="pin ${aktif ? 'aktif' : ''}" style="left:${pos.x}%;top:${pos.y}%"
              onclick="pilihPinPeta('${p.id}')">
        ${modeRute ? `<span class="pin-num">${idx + 1}</span>` : IKON_JENIS[p.jenis] || '📍'}
        <span>${p.nama.split(' ').slice(0, 2).join(' ')}</span>
        <b>⭐${hitungSkor(p).rating}</b>
      </button>`;
    }).join('')}

    <div class="map-controls">
      <button type="button" class="back glass" onclick="ubahZoomPeta(0.25)" title="Zoom In">+</button>
      <button type="button" class="back glass" onclick="ubahZoomPeta(-0.25)" title="Zoom Out">−</button>
      <button type="button" class="back glass" onclick="resetPetaDemo()" title="Reset Peta">⌖</button>
    </div>

    <div class="map-badge-mode glass">
      ${S.mapsApiKey ? 'Google Maps Siap' : 'Peta Demo Semarang (Fallback)'} · Zoom ${PETA_DEMO.zoom}x
    </div>
  </div>
  ${terpilih ? kartuPopupPin(terpilih) : ''}`;
}

function kartuPopupPin(p) {
  const sk = hitungSkor(p);
  const buka = apakahBukaSekarang(p);
  return `
  <div class="card map-popup">
    <div class="row">
      <div class="map-popup-img">${fotoTempat(p, 0)}</div>
      <div class="grow">
        <div class="row sp">
          <b style="font-size:15px">${p.nama}</b>
          <span class="tag ${buka ? 'y' : ''}">${buka ? 'Buka' : 'Tutup'}</span>
        </div>
        <div class="mut">${p.jenis} · ⭐ ${sk.rating} · 📍 ${teksJarak(p)}</div>
        <div class="mut" style="font-size:11.5px;margin-top:2px">${p.alamat}</div>
        <div class="row" style="margin-top:8px;gap:6px">
          <button class="btn" style="padding:7px 14px;font-size:12px" onclick="go('place','${p.id}')">Lihat Detail</button>
          <a class="btn b" style="padding:7px 14px;font-size:12px" href="${urlRute(p)}" target="_blank" rel="noopener">🧭 Rute</a>
          <button class="btn s" style="padding:7px 10px;font-size:12px" onclick="S.selectedPinId=null;R()">✕</button>
        </div>
      </div>
    </div>
  </div>`;
}

function pilihPinPeta(id) {
  S.selectedPinId = S.selectedPinId === id ? null : id;
  const el = $('#vybite-map-canvas');
  if (el && !S.mapsApiKey) {
    el.innerHTML = renderPetaDemoIsi(window._daftarPetaTerakhir || semuaTempat(), window._rutePetaTerakhir || false);
  } else {
    R();
  }
}

// Render kontainer peta (Google Maps jika key tersedia, atau Peta Demo Semarang)
function renderKomponenPeta(daftar, opsi = {}) {
  window._daftarPetaTerakhir = daftar;
  window._rutePetaTerakhir = !!opsi.modeRute;
  const idKontainer = opsi.id || 'vybite-map-canvas';

  if (S.mapsApiKey && statusLoaderMaps !== 'unavailable') {
    setTimeout(() => inisialisasiGoogleMaps(idKontainer, daftar, opsi), 30);
    return `<div id="${idKontainer}" class="map-wrap"><div class="map" style="display:flex;align-items:center;justify-content:center"><b>Memuat Google Maps…</b></div></div>`;
  }

  return `<div id="${idKontainer}" class="map-wrap">${renderPetaDemoIsi(daftar, !!opsi.modeRute)}</div>`;
}

function inisialisasiGoogleMaps(idKontainer, daftar, opsi) {
  const el = document.getElementById(idKontainer);
  if (!el || !S.mapsApiKey) return;

  if (!window.google || !window.google.maps) {
    if (statusLoaderMaps === 'loading') return;
    statusLoaderMaps = 'loading';
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(S.mapsApiKey)}&libraries=maps,marker&v=weekly`;
    script.async = true;
    script.onload = () => {
      statusLoaderMaps = 'ready';
      inisialisasiGoogleMaps(idKontainer, daftar, opsi);
    };
    script.onerror = () => {
      statusLoaderMaps = 'unavailable';
      el.innerHTML = renderPetaDemoIsi(daftar, !!opsi.modeRute);
    };
    document.head.appendChild(script);
    return;
  }

  try {
    const center = { lat: S.geo.lat, lng: S.geo.lng };
    const mapBox = document.createElement('div');
    mapBox.className = 'map';
    el.innerHTML = '';
    el.appendChild(mapBox);

    const map = new google.maps.Map(mapBox, {
      center,
      zoom: 13,
      mapId: 'DEMO_MAP_ID',
    });
    petaGoogleAktif = map;

    daftar.forEach(p => {
      if (!p.koordinat) return;
      const pinEl = document.createElement('div');
      pinEl.className = 'pin';
      pinEl.style.position = 'static';
      pinEl.style.transform = 'none';
      pinEl.textContent = `${IKON_JENIS[p.jenis] || '📍'} ${p.nama.split(' ')[0]} ⭐${hitungSkor(p).rating}`;

      const MarkerCls = google.maps.marker && google.maps.marker.AdvancedMarkerElement;
      if (MarkerCls) {
        const marker = new MarkerCls({ map, position: p.koordinat, content: pinEl, title: p.nama });
        marker.addListener('click', () => {
          S.selectedPinId = p.id;
          el.insertAdjacentHTML('beforeend', kartuPopupPin(p));
        });
      }
    });
  } catch (e) {
    statusLoaderMaps = 'unavailable';
    el.innerHTML = renderPetaDemoIsi(daftar, !!opsi.modeRute);
  }
}

muatKonfigPeta();
