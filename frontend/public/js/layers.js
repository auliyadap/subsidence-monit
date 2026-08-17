// ==========================
// VEKTOR: ADMIN KOTA & KECAMATAN DARI GEOSERVER (WMS)
// ==========================
const batas_kelurahan = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:wadmkd",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const batas_kecamatan = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:wadmkc",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const batas_kotakab = L.tileLayer
  .wms("http://localhost:8080/geoserver/land_subsidence/wms?", {
    layers: "land_subsidence:wadmkk",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  })
  .addTo(map);

// ==========================
// VEKTOR: LULC DARI GEOSERVER (WMS)
// ==========================
const lulc_vector = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:lulc_2025",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
    attribution: "&copy; LULC vector",
  }
);
let lulcActive = false;

// ==========================
// VEKTOR: DATA INSAR 2019 - 2025 (WMS)
// ==========================
const insar_all = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_all",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2018 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_2018",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2019 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_2019",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2020 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_2020",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2021 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_2021",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2022 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_2022",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2023 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_2023",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2024 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_2024",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2025 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:insar_2025",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

// ==========================
// VEKTOR: DATA OVERLAY PENGGUNAAN LAHAN & INSAR 2019 - 2025 (WMS)
// ==========================
const jalan_kereta = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:jalan_kereta",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_kereta_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:jalur_kereta_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_nasional = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:jalan_nasional",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_nasional_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:jalan_nasional_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_tol = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:jalan_tol",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_tol_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:jalan_tol_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const bandara = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:bandara_ar",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const pelabuhan = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:pelabuhan",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const pelabuhan_bandara_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:pelabuhan_bandara_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const industri = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:industri",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const industri_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:industri_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const permukiman = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:permukiman",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const permukiman_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/land_subsidence/wms?",
  {
    layers: "land_subsidence:permukiman_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);
