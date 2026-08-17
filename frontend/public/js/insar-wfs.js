window.activeLayerKeyForWfs = null;

let __wfsLayer = null;
let __wfsCache = {};

const WFS_BASE =
  "http://localhost:8080/geoserver/land_subsidence/ows" +
  "?service=WFS&version=2.0.0&request=GetFeature" +
  "&outputFormat=application/json&srsName=EPSG:4326";
async function fetchGeoJSON(url) {
  const res = await fetch(url, { headers: { "Accept": "application/json" } });
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  const text = await res.text();

  // coba ambil ExceptionText kalau ini XML
  const exText =
    (text.match(/<ows:ExceptionText>([\s\S]*?)<\/ows:ExceptionText>/i)?.[1] ||
     text.match(/<ExceptionText>([\s\S]*?)<\/ExceptionText>/i)?.[1] ||
     "").trim();

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} | ${exText || text.slice(0, 300)}`);
  }

  if (!ct.includes("application/json")) {
    throw new Error(
      `Bukan JSON (content-type=${ct}). ${exText || text.slice(0, 300)}`
    );
  }

  return JSON.parse(text);
}


const WFS_TYPE = {
  insar_all: "land_subsidence:insar_all",
  insar_2018: "land_subsidence:insar_2018",
  insar_2019: "land_subsidence:insar_2019",
  insar_2020: "land_subsidence:insar_2020",
  insar_2021: "land_subsidence:insar_2021",
  insar_2022: "land_subsidence:insar_2022",
  insar_2023: "land_subsidence:insar_2023",
  insar_2024: "land_subsidence:insar_2024",
  insar_2025: "land_subsidence:insar_2025",
  jalan_kereta_titik: "land_subsidence:jalur_kereta_titik",
  jalan_nasional_titik: "land_subsidence:jalan_nasional_titik",
  jalan_tol_titik: "land_subsidence:jalan_tol_titik",
  pelabuhan_bandara_titik: "land_subsidence:pelabuhan_bandara_titik",
  industri_titik: "land_subsidence:industri_titik",
  permukiman_titik: "land_subsidence:permukiman_titik"
};

function clearWfs() {
  if (__wfsLayer) {
    map.removeLayer(__wfsLayer);
    __wfsLayer = null;
  }
}

async function loadWfsForKey(key) {
  clearWfs();
  if (!key || !WFS_TYPE[key]) return;

  // Update global key agar sinkron dengan moveend
  window.activeLayerKeyForWfs = key;

  // ZOOM GUARD (Pastikan zoom cukup dekat agar tidak berat)
  if (map.getZoom() < 12) {
    console.log("Zoom >= 12 untuk memuat data klik WFS");
    return;
  }

  const b = map.getBounds();
  const bbox = [
    b.getWest(),
    b.getSouth(),
    b.getEast(),
    b.getNorth(),
    "EPSG:4326",
  ].join(",");

  const cacheKey = `${key}|z${map.getZoom()}|${bbox}`;

  if (__wfsCache[cacheKey]) {
    __wfsLayer = __wfsCache[cacheKey];
    map.addLayer(__wfsLayer);
    return;
  }

try {
  const url = `${WFS_BASE}&typeNames=${encodeURIComponent(WFS_TYPE[key])}&bbox=${bbox}`;

  const gj = await fetchGeoJSON(url);

  const layer = L.geoJSON(gj, {
    pointToLayer: (feature, latlng) =>
      L.circleMarker(latlng, {
        radius: 10,
        opacity: 0.0,
        fillOpacity: 0.0,
        weight: 6,
        className: "wfs-hit",
      }),
    onEachFeature: (feature, leafletLayer) => {
      leafletLayer.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        window.renderSidebarFromProps?.(key, feature.properties || {});
      });
    },
  });

  __wfsCache[cacheKey] = layer;
  __wfsLayer = layer;
  map.addLayer(layer);
} catch (err) {
  console.error("Gagal load WFS:", err);
}

}

// Event Listener untuk pergerakan peta
map.on("moveend", () => {
  if (window.activeLayerKeyForWfs) {
    loadWfsForKey(window.activeLayerKeyForWfs);
  }
});

window.loadWfsForKey = loadWfsForKey;
window.clearWfs = clearWfs;