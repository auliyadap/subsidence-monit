// ======================================================
// LAYER TOGGLE – FINAL CLEAN
// Sinkron dengan popup.js (setActiveLayer)
// ======================================================

// ==========================
// MAP CHECKBOX → LAYER OBJECT
// ==========================
const layerMap = {
  // ADMIN
  chkAdminKota: batas_kotakab,
  chkAdminKec: batas_kecamatan,
  chkAdminKel: batas_kelurahan,

  // INSAR
  chkInSAR: insar_all,
  chkInSAR2018: insar_2018,
  chkInSAR2019: insar_2019,
  chkInSAR2020: insar_2020,
  chkInSAR2021: insar_2021,
  chkInSAR2022: insar_2022,
  chkInSAR2023: insar_2023,
  chkInSAR2024: insar_2024,
  chkInSAR2025: insar_2025,

  // TEMATIK PL
  chkKereta: [jalan_kereta_titik, jalan_kereta],
  chkNasional: [jalan_nasional_titik, jalan_nasional],
  chkTol: [jalan_tol_titik, jalan_tol],
  chkPelabuhan: [pelabuhan_bandara_titik, bandara, pelabuhan],
  chkIndustri: [industri_titik, industri],
  chkPermukiman: [permukiman_titik, permukiman]
};

// ==========================
// CHECKBOX 
// ==========================
const activeLayerKeyMap = {
  chkInSAR: "insar_all",
  chkInSAR2018: "insar_2018",
  chkInSAR2019: "insar_2019",
  chkInSAR2020: "insar_2020",
  chkInSAR2021: "insar_2021",
  chkInSAR2022: "insar_2022",
  chkInSAR2023: "insar_2023",
  chkInSAR2024: "insar_2024",
  chkInSAR2025: "insar_2025",

  chkKereta: "jalan_kereta_titik",
  chkNasional: "jalan_nasional_titik",
  chkTol: "jalan_tol_titik",
  chkPelabuhan: "pelabuhan_bandara_titik",
  chkIndustri: "industri_titik",
  chkPermukiman: "permukiman_titik"
};

// ==========================
// HELPERS
// ==========================
function clearActiveLayer() {
  window.setActiveLayer?.(null);
}


// ==========================
// APPLY LISTENER
// ==========================
Object.keys(layerMap).forEach(id => {
  const checkbox = document.getElementById(id);
  const layer = layerMap[id];

  if (!checkbox) return;

checkbox.addEventListener("change", e => {
  const checked = e.target.checked;

  // ===== ADD / REMOVE LAYER =====
  if (Array.isArray(layer)) {
    layer.forEach(l => checked ? map.addLayer(l) : map.removeLayer(l));
  } else {
    checked ? map.addLayer(layer) : map.removeLayer(layer);
  }

  // ===== INSAR / TEMATIK AKTIF =====
if (checked && activeLayerKeyMap[id]) {
  window.setActiveLayer?.(activeLayerKeyMap[id]);

  window.activeLayerKeyForWfs = activeLayerKeyMap[id];

  if (window.loadWfsForKey) {
    window.loadWfsForKey(activeLayerKeyMap[id]);
  }
}

  // ===== JIKA DIMATIKAN =====
  if (!checked && activeLayerKeyMap[id]) {
    if (window.activeLayerKeyForWfs === activeLayerKeyMap[id]) {
      window.activeLayerKeyForWfs = null;
    }

    if (window.loadWfsForKey) {
      loadWfsForKey(null);
    }

    clearActiveLayer();
  }

  updateCursor();
});

});

// ==========================
// CURSOR LOGIC
// ==========================
function anyLayerActive() {
  return Object.keys(layerMap).some(id => {
    const cb = document.getElementById(id);
    return cb?.checked;
  });
}

function updateCursor() {
  const mapDiv = document.getElementById("mapdiv");

  if (map._isDragging || map.dragging?._draggable?._moving) {
    mapDiv.style.cursor = "grabbing";
    return;
  }

  mapDiv.style.cursor = anyLayerActive() ? "crosshair" : "default";
}

// ==========================
// CLEANUP CHART JIKA INSAR ALL OFF
// ==========================
const insarAllCb = document.getElementById("chkInSAR");
if (insarAllCb) {
  insarAllCb.addEventListener("change", e => {
    if (!e.target.checked) {
      const panel = document.getElementById("chartPanel");
      if (panel) panel.style.display = "none";
    }
  });
}
