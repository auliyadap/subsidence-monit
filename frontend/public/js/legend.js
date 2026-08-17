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
let legend = L.control({ position: "bottomleft" });

legend.onAdd = function () {
  let div = L.DomUtil.create("div", "legend");
  div.innerHTML =
    '<p style="font-size:18px;font-weight:bold;margin-bottom:5px;margin-top:10px">Legenda</p>';
  return div;
};

// fungsi buat update isi legend sesuai layer aktif
function updateLegend() {
let content = '';
let showLegend = false;

  // === LULC aktif ===
  // if (map.hasLayer(lulc_vector)) {
  //   showLegend = true;
  //   content +=
  //     '<p style="font-size:12px;font-weight:bold;margin-bottom:5px;margin-top:10px">Tutupan Lahan</p>' +
  //     '<div style="background-color:#169a0a;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Vegetasi/Situ<br>' +
  //     '<div style="background-color:#061a9c;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Badan Air<br>' +
  //     '<div style="background-color:#f1d819;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Lahan Terbangun<br>' +
  //     '<div style="background-color:#d40000;width:25px;height:12px;display:inline-block;margin-right:5px;"></div>Lahan Terbuka<br>';
  // }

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
      '<p style="font-size:11px;font-weight:bold;margin-bottom:5px;margin-top:10px">Batas Administrasi</p>';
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
    content += `<p style="font-size:11px;font-weight:bold;margin-bottom:5px;margin-top:10px">
                Jaringan Jalan
              </p>`;

    // cuma nampilin yg aktif doang, dan ga dobel
    activeJalan.forEach((j) => {
      content += `
      <div style="display:flex;align-items:center;gap:5px;margin-bottom:3px;">
        ${j.svg}
        <span style="font-size:10px;">${j.name}</span>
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
    <p style="font-size:11px;font-weight:bold;margin-bottom:5px;margin-top:10px">
      Penggunaan Lahan
    </p>
  `;

  // isi item legend — hanya yang aktif
  activeLahan.forEach((l) => {
    content += `
      <div style="display:flex;align-items:center;gap:5px;margin-bottom:3px;">
        ${l.box}
        <span style="font-size:10px;">${l.name}</span>
      </div>
    `;
  });
}


  const insarLayers = [
    insar_all,
    insar_2018,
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
    pelabuhan_bandara_titik,
    industri_titik,
    permukiman_titik,
  ];

  const anyInsarActive = insarLayers.some((l) => map.hasLayer(l));
  if (anyInsarActive) {
    showLegend = true;
    content += `
      <p style="font-size:11px;font-weight:bold;margin-bottom:5px;margin-top:10px">
        Klasifikasi Penurunan Muka Tanah
      </p>
      <div style="background-color:#ff0012;width:25px;height:11px;display:inline-block;margin-right:5px;"></div>Tanah Amblas<br>
      <div style="background-color:#fff900;width:25px;height:11px;display:inline-block;margin-right:5px;"></div>Tanah Naik<br>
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
