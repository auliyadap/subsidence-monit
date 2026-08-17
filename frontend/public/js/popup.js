// ======================================================
// POPUP.JS – FIXED & CLEAN
// ======================================================

let activeLayerKey = null;

// ================= HELPER =================
/**
 * Mengambil nilai dari objek properti tanpa peduli case-sensitivity
 */
function getVal(props, key) {
  if (!props) return null;
  return props[key] ??
         props[key?.toUpperCase()] ??
         props[key?.toLowerCase()] ??
         null;
}

/**
 * Format nilai dari mm ke cm
 * @param {number} val - Nilai dalam mm
 * @param {string} unit - Satuan output (cm)
 * @param {boolean} perYear - Tambahkan suffix /tahun
 */
function fmtCm(val, unit, perYear = false) {
  if (val === null || val === undefined || isNaN(val)) return "-";
  const cm = Number(val) / 10;
  // Menggunakan format Indonesia (koma untuk desimal)
  const n = cm.toFixed(2).replace(".", ",");
  return perYear ? `${n} ${unit}/tahun` : `${n} ${unit}`;
}

// ================= ACTIVE LAYER API =================
function setActiveLayer(key) {
  activeLayerKey = key;
  console.log("✅ Active Layer Set To:", key);
}
window.setActiveLayer = setActiveLayer;

// ================= LAYER CONFIG =================
const layerInfo = {
  // ===== INSAR SEMUA TAHUN =====
  insar_all: {
    wms: "land_subsidence:insar_all",
    type: "tahunan",
    title: "Informasi Penurunan Muka Tanah 2018–2025",
    fields: [
      ["Kota", "wadmkk"],
      ["Kecamatan", "wadmkc"],
      ["Kelurahan", "wadmkd"],
      ["Lintang", "lat"],
      ["Bujur", "lon"],
      ["Total Penurunan", "cumul_disp"],
      ["Rata-rata Penurunan", "vel"],
      ["Klasifikasi", "klasifikas"]
    ]
  },

  // ===== INSAR PER TAHUN (Auto-generated 2018-2025) =====
  ...Object.fromEntries(
    ["2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025"]
      .map(y => [`insar_${y}`, {
        wms: `land_subsidence:insar_${y}`,
        type: "bulanan",
        year: y,
        title: `Informasi Penurunan Muka Tanah Tahun ${y}`,
        fields: [
          ["Kota", "wadmkk"],
          ["Kecamatan", "wadmkc"],
          ["Kelurahan", "wadmkd"],
                ["Lintang", "lat"],
      ["Bujur", "lon"],
          ["Laju Penurunan <br> Tahunan", `F${y}`],
          ["Klasifikasi", "klasifikas"]
        ]
      }])
  ),

  // ===== LAYER TEMATIK =====
  jalan_kereta_titik: {
    wms: "land_subsidence:jalur_kereta_titik",
    type: "tahunan",
    title: "Penurunan Muka Tanah Jalur Kereta",
    fields: [
      ["Kota", "wadmkk"], ["Kecamatan", "wadmkc"], ["Kelurahan", "wadmkd"], ["Lintang", "lat"], ["Bujur", "lon"],
      ["Total Penurunan", "cumul_disp"], ["Rata-rata", "vel"],
      ["Nama Objek", "remark"], ["Klasifikasi", "klasifikas"]
    ]
  },
    jalan_nasional_titik: {
    wms: "land_subsidence:jalan_nasional_titik",
    type: "tahunan",
    title: "Penurunan Muka Tanah Jalan Nasional",
    fields: [
      ["Kota", "wadmkk"], ["Kecamatan", "wadmkc"], ["Kelurahan", "wadmkd"], ["Lintang", "lat"], ["Bujur", "lon"],
      ["Total Penurunan", "cumul_disp"], ["Rata-rata", "vel"],
      ["Nama Objek", "remark"], ["Klasifikasi", "klasifikas"]
    ]
  },
    jalan_tol_titik: {
    wms: "land_subsidence:jalan_tol_titik",
    type: "tahunan",
    title: "Penurunan Muka Tanah Jalan Tol",
    fields: [
      ["Kota", "wadmkk"], ["Kecamatan", "wadmkc"], ["Kelurahan", "wadmkd"], ["Lintang", "lat"], ["Bujur", "lon"],
      ["Total Penurunan", "cumul_disp"], ["Rata-rata", "vel"],
      ["Nama Objek", "remark"], ["Klasifikasi", "klasifikas"]
    ]
  },

  pelabuhan_bandara_titik: {
  wms: "land_subsidence:pelabuhan_bandara_titik",
  type: "tahunan",
  title: "Penurunan Muka Tanah Bandara & Pelabuhan",
  fields: [
    ["Kota", "wadmkk"], ["Kecamatan", "wadmkc"], ["Kelurahan", "wadmkd"],
    ["Lintang", "lat"], ["Bujur", "lon"],
    ["Total Penurunan", "cumul_disp"], ["Rata-rata", "vel"],
    ["Nama Objek", "remark"], ["Klasifikasi", "klasifikas"]
  ]
},
  industri_titik: {
    wms: "land_subsidence:industri_titik",
    type: "tahunan",
    title: "Penurunan Muka Tanah Kawasan Industri",
    fields: [
      ["Kota", "wadmkk"], ["Kecamatan", "wadmkc"], ["Kelurahan", "wadmkd"], ["Lintang", "lat"], ["Bujur", "lon"],
      ["Total Penurunan", "cumul_disp"], ["Rata-rata", "vel"],
      ["Nama Objek", "remark"], ["Klasifikasi", "klasifikas"]
    ]
  },
  permukiman_titik: {
    wms: "land_subsidence:permukiman_titik",
    type: "tahunan",
    title: "Penurunan Muka Tanah Permukiman",
    fields: [
      ["Kota", "wadmkk"], ["Kecamatan", "wadmkc"], ["Kelurahan", "wadmkd"], ["Lintang", "lat"], ["Bujur", "lon"],
      ["Total Penurunan", "cumul_disp"], ["Rata-rata", "vel"],
      ["Nama Objek", "remark"], ["Klasifikasi", "klasifikas"]
    ]
  }
};


// ================= RENDER SIDEBAR & CHART =================
window.renderSidebarFromProps = function (activeKey, props) {
  if (!activeKey || !layerInfo[activeKey]) {
    console.warn("⚠️ Layer key tidak valid atau tidak ditemukan:", activeKey);
    return;
  }

  const info = layerInfo[activeKey];

const rows = info.fields.map(([label, field]) => {
  let v = getVal(props, field);
  
  if (v !== null && v !== undefined && typeof v === "number") {
    const fieldUpper = field.toUpperCase();
    // Jika field adalah Velocity (Laju) atau kolom tahunan F2018, dst
    if (fieldUpper.startsWith("F") || fieldUpper === "VEL") {
      v = fmtCm(v, "cm", true);
    } 
    // Jika field adalah Cumulative (Total)
    else if (fieldUpper.startsWith("CUMUL")) {
      v = fmtCm(v, "cm");
    }
  }

  return `<tr><td><b>${label}</b></td><td>${v ?? "-"}</td></tr>`;
}).join("");


  // Update DOM Sidebar
  const headerElem = document.querySelector("#sidebar-right .header span");
  const contentElem = document.getElementById("infoContent");

  if (headerElem) headerElem.innerText = info.title;
  if (contentElem) contentElem.innerHTML = `<table class="popup-table">${rows}</table>`;

  // Panggil Fungsi Grafik dengan Validasi (Mencegah ReferenceError)
  if (info.type === "tahunan") {
    if (typeof showChartTahunan === "function") {
      showChartTahunan(props);
    } else {
      console.error("!!! Fungsi showChartTahunan belum didefinisikan !!!");
    }
  } else if (info.type === "bulanan") {
    if (typeof showChartBulanan === "function") {
      showChartBulanan(props, info.year);
    } else {
      console.error("!!! Fungsi showChartBulanan belum didefinisikan !!!");
    }
  }
};