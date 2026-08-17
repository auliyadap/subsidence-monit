//// ==========================
// MAP DASAR
// ==========================
const map = L.map("mapdiv").setView([-6.2, 106.816666], 11);
const esriSat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
  attribution: "Tiles © Esri"
}).addTo(map);

map.addControl(new L.Control.Fullscreen());
map.addControl(L.control.locate({ locateOptions: { enableHighAccuracy: true } }));
L.easyButton('fa-home', () => map.setView([-6.2, 106.816666], 11), 'Zoom To Home').addTo(map);

// ==========================
// VEKTOR: ADMIN KOTA & KECAMATAN DARI GEOSERVER (WMS)
// ==========================
const batas_kelurahan = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:batas_kelurahan_ln",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const batas_kecamatan = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:batas_kecamatan_ln",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const batas_kotakab = L.tileLayer
  .wms("http://localhost:8080/geoserver/landsub/wms?", {
    layers: "landsub:batas_kotakab_ln",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  })
  .addTo(map);

// ==========================
// VEKTOR: LULC DARI GEOSERVER (WMS)
// ==========================
const lulc_vector = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:lulc_2025",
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
const insar_2019_2025 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:insar_2019_2025",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2019 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:insar_2019",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2020 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:insar_2020",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2021 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:insar_2021",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2022 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:insar_2022",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2023 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:insar_2023",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2024 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:insar_2024",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const insar_2025 = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:insar_2025",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

// ==========================
// VEKTOR: DATA OVERLAY PENGGUNAAN LAHAN & INSAR 2019 - 2025 (WMS)
// ==========================
const jalan_kereta = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:jalan_kereta",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_kereta_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:jalan_kereta_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_nasional = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:jalan_nasional",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_nasional_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:jalan_nasional_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_tol = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:jalan_tol",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const jalan_tol_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:jalan_tol_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const bandara = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:bandara_ar",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const pelabuhan = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:pelabuhan",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const bandara_pelabuhan_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:bandara_pelabuhan_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const industri = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:industri",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const industri_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:industri_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const permukiman = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:permukiman",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

const permukiman_titik = L.tileLayer.wms(
  "http://localhost:8080/geoserver/landsub/wms?",
  {
    layers: "landsub:permukiman_titik",
    format: "image/png",
    transparent: true,
    version: "1.1.1",
  }
);

    // ==========================
    // PANEL LAYER
    // ==========================
    const panel = document.getElementById("layerControl");
    L.easyButton("fa-layer-group", () => {
    panel.style.display = panel.style.display === "none" ? "block" : "none";
    }, "Layer").addTo(map);

    document.getElementById("tutupBtn").onclick = () => (panel.style.display = "none");
    document.getElementById("closeLayerBtn").onclick = () => (panel.style.display = "none");

    // ==========================
    // TOGGLE FUNGSI CHECKBOX
    // ==========================
    const chkAdminKota = document.getElementById("chkAdminKota");
    const chkAdminKec  = document.getElementById("chkAdminKec");
    const chkAdminKel  = document.getElementById("chkAdminKel");
    const chkInSAR     = document.getElementById("chkInSAR");
    const chkInSAR2019 = document.getElementById("chkInSAR2019");
    const chkInSAR2020 = document.getElementById("chkInSAR2020");
    const chkInSAR2021 = document.getElementById("chkInSAR2021");
    const chkInSAR2022 = document.getElementById("chkInSAR2022");
    const chkInSAR2023 = document.getElementById("chkInSAR2023");
    const chkInSAR2024 = document.getElementById("chkInSAR2024");
    const chkInSAR2025 = document.getElementById("chkInSAR2025");
    const chkKereta    = document.getElementById("chkKereta");
    const chkNasional  = document.getElementById("chkNasional");
    const chkTol       = document.getElementById("chkTol");
    const chkPelabuhan = document.getElementById("chkPelabuhan");
    const chkIndustri = document.getElementById("chkIndustri");
    const chkPermukiman = document.getElementById("chkPermukiman");

    chkAdminKota.addEventListener("change", e => {
    if (e.target.checked) {
        map.addLayer(batas_kotakab);
    } else {
        map.removeLayer(batas_kotakab);
    }
    });

    chkAdminKec.addEventListener("change", e => {
    if (e.target.checked) {
        map.addLayer(batas_kecamatan);
    } else {
        map.removeLayer(batas_kecamatan);
    }
    });

    chkAdminKel.addEventListener("change", e => {
    if (e.target.checked) {
        map.addLayer(batas_kelurahan);
    } else {
        map.removeLayer(batas_kelurahan);
    }
    });

    chkInSAR.addEventListener("change", e => {
    if (e.target.checked) {
        map.addLayer(insar);
    } else {
        map.removeLayer(insar);
    }
    });

    function toggleLayer(checkbox, layer) {
    checkbox.addEventListener("change", e => {
        if (e.target.checked) {
        map.addLayer(layer);
        } else {
        map.removeLayer(layer);
        }
    });
    }

    toggleLayer(chkInSAR, insar_2019_2025);
    toggleLayer(chkInSAR2019, insar_2019);
    toggleLayer(chkInSAR2020, insar_2020);
    toggleLayer(chkInSAR2021, insar_2021);
    toggleLayer(chkInSAR2022, insar_2022);
    toggleLayer(chkInSAR2023, insar_2023);
    toggleLayer(chkInSAR2024, insar_2024);
    toggleLayer(chkInSAR2025, insar_2025);

    // Helper function untuk toggle group layer
    function toggleGroup(checkbox, layers) {
    checkbox.addEventListener("change", e => {
        if (e.target.checked) {
        layers.forEach(l => map.addLayer(l));
        } else {
        layers.forEach(l => map.removeLayer(l));
        }
    });
    }

    // Jalur Kereta = Line + Buffer + Titik
    toggleGroup(chkKereta, [
    jalan_kereta_titik,
    jalan_kereta
    ]);

    // Jalan Nasional = Line + Buffer + Titik
    toggleGroup(chkNasional, [
    jalan_nasional_titik,
    jalan_nasional
    ]);

    // Jalan Tol = Line + Buffer + Titik
    toggleGroup(chkTol, [
    jalan_tol_titik,
    jalan_tol
    ]);

    // Pelabuhan & Bandara
    toggleGroup(chkPelabuhan, [
    bandara_pelabuhan_titik,
    bandara,
    pelabuhan
    ]);

    toggleGroup(chkIndustri, [
    industri_titik,
    industri
    ]);

    toggleGroup(chkPermukiman, [
    permukiman_titik,
    permukiman
    ]);

// ==========================
// POPUP GETFEATUREINFO DARI GEOSERVER (VEKTOR)
// ==========================
map.on("click", function (e) {
  const pos = e.latlng;
  const pt = map.latLngToContainerPoint(pos);
  const size = map.getSize();
  const bounds = map.getBounds();
  const bbox = [
    bounds.getWest(),
    bounds.getSouth(),
    bounds.getEast(),
    bounds.getNorth(),
  ].join(",");

  let layerName = "";
  let title = "";
  let attrList = [];

  // ===== CEK LAYER AKTIF =====
  // if (map.hasLayer(lulc_vector)) {
  //   layerName = "landsub:lulc_2025";
  //   title = "Informasi Tutupan Lahan";
  //   attrList = [
  //     ["Kota", "wadmkk"],
  //     ["Kecamatan", "wadmkc"],
  //     ["Kelas Tutupan Lahan", "remark"],
  //     ["Luas", "luas_ar"],
  //   ];
  // } 
  if (map.hasLayer(insar_2019_2025)) {
    layerName = "landsub:insar_2019_2025";
    title = "Informasi Penurunan<br>Muka Tanah Tahun 2019-2025";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Total Penurunan", "cumul_di_1"],
      ["Rata-rata Penurunan", "vel"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(insar_2019)) {
    layerName = "landsub:insar_2019";
    title = "Informasi Penurunan<br>Muka Tanah Tahun 2019";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Laju Penurunan", "f2019"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(insar_2020)) {
    layerName = "landsub:insar_2020";
    title = "Informasi Penurunan<br>Muka Tanah Tahun 2020";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Laju Penurunan", "f2020"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(insar_2021)) {
    layerName = "landsub:insar_2021";
    title = "Informasi Penurunan<br>Muka Tanah Tahun 2021";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Laju Penurunan", "f2021"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(insar_2022)) {
    layerName = "landsub:insar_2022";
    title = "Informasi Penurunan<br>Muka Tanah Tahun 2022";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Laju Penurunan", "f2022"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(insar_2023)) {
    layerName = "landsub:insar_2023";
    title = "Informasi Penurunan<br>Muka Tanah Tahun 2023";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Laju Penurunan", "f2023"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(insar_2024)) {
    layerName = "landsub:insar_2024";
    title = "Informasi Penurunan<br>Muka Tanah Tahun 2024";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Laju Penurunan", "f2024"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(insar_2025)) {
    layerName = "landsub:insar_2025";
    title = "Informasi Penurunan<br>Muka Tanah Tahun 2025";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Laju Penurunan", "f2025"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(jalan_kereta_titik)) {
    layerName = "landsub:jalan_kereta_titik";
    title = "Informasi Penurunan Muka Tanah<br>Pada Jalur Kereta";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Total Penurunan", "cumul_di_1"],
      ["Rata-rata Penurunan", "vel"],
      ["Nama Objek", "remark"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(jalan_nasional_titik)) {
    layerName = "landsub:jalan_nasional_titik";
    title = "Informasi Penurunan Muka Tanah<br>Pada Jalan Nasional";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Total Penurunan", "cumul_di_1"],
      ["Rata-rata Penurunan", "vel"],
      ["Nama Objek", "remark"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(jalan_tol_titik)) {
    layerName = "landsub:jalan_tol_titik";
    title = "Informasi Penurunan Muka Tanah<br>Pada Jalan Tol";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Total Penurunan", "cumul_di_1"],
      ["Rata-rata Penurunan", "vel"],
      ["Nama Objek", "namobj"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(industri_titik)) {
    layerName = "landsub:industri_titik";
    title = "Informasi Penurunan Muka Tanah<br>Pada Kawasan Industri";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Total Penurunan", "cumul_di_1"],
      ["Rata-rata Penurunan", "vel"],
      ["Nama Objek", "remark"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(permukiman_titik)) {
    layerName = "landsub:permukiman_titik";
    title = "Informasi Penurunan Muka Tanah<br>Pada Kawasan Permukiman";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Total Penurunan", "cumul_di_1"],
      ["Rata-rata Penurunan", "vel"],
      ["Nama Objek", "remark"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else if (map.hasLayer(bandara_pelabuhan_titik)) {
    layerName = "landsub:bandara_pelabuhan_titik";
    title = "Informasi Penurunan Muka Tanah<br>Pada Bandara & Pelabuhan";
    attrList = [
      ["Kota/Kabupaten", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Total Penurunan", "cumul_di_1"],
      ["Rata-rata Penurunan", "vel"],
      ["Nama Objek", "remark"],
      ["Klasifikasi", "klasifikas"],
    ];
  } else {
    console.log("⚠️ Tidak ada layer aktif untuk popup.");
    return;
  }

  // ===== REQUEST GetFeatureInfo =====
  $.ajax({
    url: "http://localhost:8080/geoserver/landsub/wms",
    data: {
      service: "WMS",
      version: "1.1.1",
      request: "GetFeatureInfo",
      info_format: "application/json",
      layers: layerName,
      query_layers: layerName,
      width: size.x,
      height: size.y,
      x: parseInt(pt.x),
      y: parseInt(pt.y),
      bbox: bbox,
    },
    success: function (result) {
      if (result.features && result.features.length > 0) {
        const props = result.features[0].properties;

        let rows = attrList
          .map(([label, field]) => {
            let val = props[field];
            if (val === null || val === undefined || val === "") val = "-";

            if (typeof val === "number" && (field.startsWith("f") || field === "vel" || field.startsWith("cumul"))) {
  val = (val / 10).toFixed(2).replace(".", ",") + " cm/tahun";

}
            if (typeof val === "number" && field === "luas_ar") {
              val = val.toFixed(3) + " km²";
            }

            if (field === "klasifikas") {
              const warna = val.toLowerCase().includes("amblas")
                ? "#ff3b30"
                : val.toLowerCase().includes("naik")
                ? "#28a745"
                : "#333";
              val = `<span style="color:${warna};font-weight:bold;">${val}</span>`;
            }

            return `<tr><td>${label}</td><td>${val}</td></tr>`;
          })
          .join("");

        const popupContent = `
          <h4 style="margin:4px 0;text-align:center;">${title}</h4>
          <table>
            <tr><th>Atribut</th><th>Nilai</th></tr>
            ${rows}
          </table>
        `;

        L.popup().setLatLng(pos).setContent(popupContent).openOn(map);
      } else {
        console.warn("⚠️ Tidak ada fitur ditemukan di lokasi ini.");
      }
    },
    error: function (xhr, status, err) {
      console.error("❌ Error GetFeatureInfo:", err);
      alert("Gagal mengambil data dari GeoServer");
    },
  });
});


// ==========================
// LEGENDA
// ==========================
map.on("layeradd", function (e) {
  if (e.layer && e.layer.options && e.layer.options.layers) {
    const layerId = e.layer.options.layers.replace(":", "_");
    $("#" + layerId).show();
  }
});

map.on("layerremove", function (e) {
  if (e.layer && e.layer.options && e.layer.options.layers) {
    const layerId = e.layer.options.layers.replace(":", "_");
    $("#" + layerId).hide();
  }
});

map.on("layerremove", function (e) {
  const layerId = e.layer.options.layers
    ? e.layer.options.layers.replace(":", "_")
    : null;
  if (layerId) {
    $("#" + layerId).hide();
  }

  const hasThematicLayers = Object.values(map._layers).some(
    (layer) => layer.options && layer.options.layers
  );

  if (!hasThematicLayers) {
    $("#legenddiv").hide();
  }
});

// === LEGENDA DINAMIS BERDASARKAN LAYER AKTIF ===
let legend = L.control({ position: "topright" });

legend.onAdd = function () {
  let div = L.DomUtil.create("div", "legend");
  div.innerHTML =
    '<p style="font-size:18px;font-weight:bold;margin-bottom:5px;margin-top:10px">Legenda</p>';
  return div;
};

// fungsi buat update isi legend sesuai layer aktif
function updateLegend() {
  let content =
    '<p style="font-size:15px;font-weight:bold;margin-bottom:5px;margin-top:10px">Keterangan</p>';
  let showLegend = false;

  // === LULC aktif ===
  if (map.hasLayer(lulc_vector)) {
    showLegend = true;
    content +=
      '<p style="font-size:12px;font-weight:bold;margin-bottom:5px;margin-top:10px">Tutupan Lahan</p>' +
      '<div style="background-color:#169a0a;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Vegetasi/Situ<br>' +
      '<div style="background-color:#061a9c;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Badan Air<br>' +
      '<div style="background-color:#f1d819;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Lahan Terbangun<br>' +
      '<div style="background-color:#d40000;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Lahan Terbuka<br>';
  }

  // === Batas Administrasi aktif ===
  const batasLayers = [
    {
      layer: batas_kotakab,
      name: "Batas Kota/Kabupaten",
      svg: `
      <svg width="25" height="10">
        <rect width="25" height="10" fill="#ffffff" />
        <line x1="0" y1="5" x2="25" y2="5"
          style="stroke:#000000;stroke-width:1;stroke-dasharray:10 4 3 4" />
      </svg>`,
    },
    {
      layer: batas_kecamatan,
      name: "Batas Kecamatan",
      svg: `
       <svg width="25" height="10">
        <rect width="25" height="10" fill="#ffffff" />
        <line x1="0" y1="5" x2="25" y2="5"
          style="stroke:#000000;stroke-width:1;stroke-dasharray:5 2 2 2" />
      </svg>`,
    },
    {
      layer: batas_kelurahan,
      name: "Batas Kelurahan",
      svg: `
      <svg width="25" height="10">
        <rect width="25" height="10" fill="#ffffff" />
        <line x1="0" y1="5" x2="25" y2="5"
          style="stroke:#000000;stroke-width:1;stroke-dasharray:0.8 2 0.2 2" />
      </svg>`,
    },
  ];

  const activeBatas = batasLayers.filter((b) => map.hasLayer(b.layer));

  if (activeBatas.length > 0) {
    showLegend = true;
    content +=
      '<p style="font-size:12px;font-weight:bold;margin-bottom:5px;margin-top:10px">Batas Administrasi</p>';
    activeBatas.forEach((b) => {
      content += `${b.svg} ${b.name}<br>`;
    });
  }

  // === TRANSPORTASI (JALAN) ===
  const jalanLayers = [
    {
      layer: jalan_kereta,
      name: "Jalur Kereta",
      svg: `
      <svg xmlns="http://www.w3.org/2000/svg" width="25" height="8">
        <rect x="0"  y="3" width="5" height="2" fill="#000"/>
        <rect x="5"  y="3" width="5" height="2" fill="#ffffff"/>
        <rect x="10" y="3" width="5" height="2" fill="#000"/>
        <rect x="15" y="3" width="5" height="2" fill="#ffffff"/>
        <rect x="20" y="3" width="5" height="2" fill="#000"/>
      </svg>`,
    },
    {
      layer: jalan_nasional,
      name: "Jalan Nasional",
      svg: `
      <svg xmlns="http://www.w3.org/2000/svg" width="25" height="10">
        <rect x="0" y="4" width="30" height="1" fill="#555"/>
        <rect x="0" y="5" width="30" height="4" fill="#f7a6d9"/>
        <rect x="0" y="9" width="30" height="1" fill="#555"/>
      </svg>`,
    },
    {
      layer: jalan_tol,
      name: "Jalan Tol",
      svg: `
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="12">
        <rect x="0" y="1" width="60" height="1" fill="#000"/>
        <rect x="0" y="2" width="60" height="7" fill="#f7e547"/>
        <rect x="0" y="9" width="60" height="1" fill="#000"/>
      </svg>`,
    },
  ];

  const activeJalan = jalanLayers.filter((j) => map.hasLayer(j.layer));

  if (activeJalan.length > 0) {
    showLegend = true;
    content += `<p style="font-size:12px;font-weight:bold;margin-bottom:5px;margin-top:10px">
                Jaringan Jalan
              </p>`;

    // cuma nampilin yg aktif doang, dan ga dobel
    activeJalan.forEach((j) => {
      content += `
      <div style="display:flex;align-items:center;gap:5px;margin-bottom:3px;">
        ${j.svg}
        <span style="font-size:12px;">${j.name}</span>
      </div>
    `;
    });
  }

const lahanLayers = [
  {
    layer: pelabuhan,
    name: "Pelabuhan",
    box: `
      <div style="
        width:15px;
        height:15px;
        display:inline-flex;
        justify-content:flex-end;
        align-items:center;
        border:1px solid #ffffff;
        box-sizing:border-box;
        background-color:#0055aa;
        clip-path: polygon(
          50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%
        );
        padding-right:8px;
      "></div>
    `,
  },
  {
    layer: bandara,
    name: "Bandara",
    box: `
      <div style="width:25px;height:15px;display:inline-block;border:1px solid #6699cc;
      box-sizing:border-box;padding:1px;background:repeating-linear-gradient(135deg,#6699cc 0,
      #6699cc 1px,transparent 1px,transparent 4px);background-clip:content-box;"></div>
    `,
  },
  {
    layer: industri,
    name: "Bangunan Industri",
    box: `
      <div style="width:25px;height:15px;display:inline-block;border:1px solid #004d4d;
      box-sizing:border-box;padding:1px;background:repeating-linear-gradient(135deg,#004d4d 0,
      #004d4d 1px,transparent 1px,transparent 4px);background-clip:content-box;"></div>
    `,
  },
  {
    layer: permukiman,
    name: "Permukiman",
    box: `
      <div style="width:25px;height:15px;display:inline-block;border:1px solid #682fda;
      box-sizing:border-box;padding:1px;background:repeating-linear-gradient(135deg,#682fda 0,
      #682fda 1px,transparent 1px,transparent 4px);background-clip:content-box;"></div>
    `,
  },
  
  // tambah lainnya tinggal copy-paste format ini
];

const activeLahan = lahanLayers.filter((l) => map.hasLayer(l.layer));

if (activeLahan.length > 0) {
  showLegend = true;

  // judul cuma sekali
  content += `
    <p style="font-size:12px;font-weight:bold;margin-bottom:5px;margin-top:10px">
      Penggunaan Lahan
    </p>
  `;

  // isi item legend — hanya yang aktif
  activeLahan.forEach((l) => {
    content += `
      <div style="display:flex;align-items:center;gap:5px;margin-bottom:3px;">
        ${l.box}
        <span style="font-size:12px;">${l.name}</span>
      </div>
    `;
  });
}


  const insarLayers = [
    insar_2019_2025,
    insar_2019,
    insar_2020,
    insar_2021,
    insar_2022,
    insar_2023,
    insar_2024,
    insar_2025,

    jalan_kereta_titik,
    jalan_nasional_titik,
    jalan_tol_titik,
    bandara_pelabuhan_titik,
    industri_titik,
    permukiman_titik,
  ];

  const anyInsarActive = insarLayers.some((l) => map.hasLayer(l));
  if (anyInsarActive) {
    showLegend = true;
    content += `
      <p style="font-size:12px;font-weight:bold;margin-bottom:5px;margin-top:10px">
        Klasifikasi Penurunan Muka Tanah
      </p>
      <div style="background-color:#ff0012;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Tanah Amblas<br>
      <div style="background-color:#fff900;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Tanah Naik<br>
    `;
  }

  // tampilkan legend di map
  if (showLegend) {
    legend.addTo(map);
    legend.getContainer().innerHTML = content;
  } else {
    map.removeControl(legend);
  }
}

// trigger update legend setiap kali layer nyala/mati
map.on("layeradd", updateLegend);
map.on("layerremove", updateLegend);

// panggil pertama kali
updateLegend();






