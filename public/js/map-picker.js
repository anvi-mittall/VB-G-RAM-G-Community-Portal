document.addEventListener('DOMContentLoaded',()=>{
  const el=document.getElementById('work-picker-map');
  if(!el)return;
  if(!window.L){el.innerHTML='<div class=\"map-load-error\">Map could not load. Check your internet connection and refresh.</div>';return;}
  const map=L.map(el,{scrollWheelZoom:true}).setView([22.9734,78.6569],5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:18}).addTo(map);
  let marker;
  requestAnimationFrame(()=>map.invalidateSize());
  window.addEventListener('resize',()=>map.invalidateSize());
  map.on('click',event=>{
    const {lat,lng}=event.latlng;
    document.getElementById('location_lat').value=lat.toFixed(7);
    document.getElementById('location_lng').value=lng.toFixed(7);
    if(marker)marker.setLatLng(event.latlng);else marker=L.marker(event.latlng).addTo(map);
  });
});
