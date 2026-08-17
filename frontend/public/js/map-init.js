//// ==========================
// MAP DASAR
// ==========================
const map = L.map("mapdiv").setView([ -6.212128, 106.844070], 11);
const esriSat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
  attribution: "Tiles © Esri"
}).addTo(map);

// map.addControl(new L.Control.Fullscreen());
// map.addControl(L.control.locate({ locateOptions: { enableHighAccuracy: true } }));
// L.easyButton('fa-home', () => map.setView([-6.2, 106.816666], 11), 'Zoom To Home').addTo(map);
