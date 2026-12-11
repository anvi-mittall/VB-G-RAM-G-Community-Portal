document.addEventListener('DOMContentLoaded', () => {
  const mapElement = document.getElementById('my-work-map');
  const dataElement = document.getElementById('work-map-data');
  if (!mapElement || !dataElement) return;

  if (!window.L) {
    mapElement.innerHTML = '<div class="map-load-error">The map library could not be loaded. Check your internet connection and refresh this page.</div>';
    return;
  }

  let rows = [];
  try {
    rows = JSON.parse(dataElement.textContent || '[]');
  } catch (error) {
    console.error('Work map data is invalid:', error);
    mapElement.innerHTML = '<div class="map-load-error">Work location data could not be read. Please refresh the page.</div>';
    return;
  }

  const validRows = rows.filter(row => {
    const lat = Number(row.location_lat);
    const lng = Number(row.location_lng);
    return row.location_lat !== null && row.location_lng !== null &&
      row.location_lat !== '' && row.location_lng !== '' &&
      Number.isFinite(lat) && Number.isFinite(lng) &&
      lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  });

  const map = L.map(mapElement, { scrollWheelZoom: true }).setView([22.9734, 78.6569], 5);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
    maxZoom: 19,
    detectRetina: true
  }).addTo(map);

  tiles.on('tileerror', () => {
    mapElement.classList.add('map-has-tile-error');
  });

  const markers = [];
  validRows.forEach(row => {
    const point = [Number(row.location_lat), Number(row.location_lng)];
    const marker = L.marker(point).addTo(map);
    const popup = document.createElement('div');
    popup.className = 'map-popup';
    const title = document.createElement('strong');
    title.textContent = `Work request #${row.id}`;
    const work = document.createElement('p');
    work.textContent = row.work_type || 'Work request';
    const location = document.createElement('p');
    location.textContent = [row.panchayat, row.district].filter(Boolean).join(', ');
    const status = document.createElement('span');
    status.textContent = `Status: ${row.status || 'Pending'}`;
    popup.append(title, work, location, status);
    marker.bindPopup(popup);
    markers.push(marker);
  });

  if (markers.length === 1) {
    map.setView(markers[0].getLatLng(), 13);
    markers[0].openPopup();
  } else if (markers.length > 1) {
    const group = L.featureGroup(markers);
    map.fitBounds(group.getBounds().pad(0.18), { maxZoom: 13 });
  }

  // Leaflet sometimes initializes before the page's final layout is painted.
  requestAnimationFrame(() => map.invalidateSize());
  window.addEventListener('resize', () => map.invalidateSize());
});
