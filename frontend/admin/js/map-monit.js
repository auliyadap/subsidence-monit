(() => {

/* ======================================================
   CONFIG
====================================================== */
const API_BASE = "http://localhost:3000/api/admin";
const GS_BASE  = "http://localhost:8080/geoserver/land_subsidence";
const OWS_URL  = `${GS_BASE}/ows`;

const INSAR_LAYER = "land_subsidence:insar_all";

const WFS_LAYER_MAP = {
  "Pelabuhan & Bandara": "land_subsidence:pelabuhan_bandara_titik",
  "Jalur Kereta": "land_subsidence:jalur_kereta_titik",
  "Jalan Nasional": "land_subsidence:jalan_nasional_titik",
  "Jalan Tol": "land_subsidence:jalan_tol_titik",
  "Industri": "land_subsidence:industri_titik",
  "Permukiman": "land_subsidence:permukiman_titik"
};

const JKT_BOUNDS = [
  [-6.372469, 106.68787],
  [-6.0953482, 106.97309],
];

/* ======================================================
   AUTH
====================================================== */
const token = localStorage.getItem("token");
const authHeaders = token ? { Authorization: "Bearer " + token } : {};

/* ======================================================
   DOM
====================================================== */
const kotaSelect = document.getElementById("filter-kota");
const kecSelect  = document.getElementById("filter-kecamatan");
const kelSelect  = document.getElementById("filter-kelurahan");
const yearSelect = document.getElementById("filter-year");

const btnFilter = document.getElementById("btn-filter");
const btnReset  = document.getElementById("btn-reset");
const btnExport = document.getElementById("btn-export");

const tbody    = document.querySelector("#insar-table tbody");
const pageInfo = document.getElementById("pageInfo");
const prevBtn  = document.getElementById("prevPage");
const nextBtn  = document.getElementById("nextPage");
const rowsSel  = document.getElementById("rowsPerPage");

const stTotal  = document.getElementById("st-total");
const stAvgVel = document.getElementById("st-avgvel");
const stWorst  = document.getElementById("st-worst");
const stCumul  = document.getElementById("st-cumul");

const chartPanel  = document.getElementById("chartPanel");
const chartCanvas = document.getElementById("subsidenceChart");

const landuseEls = [...document.querySelectorAll("[data-landuse], .chip[data-value]")];

/* ======================================================
   STATE
====================================================== */
let activeLanduse = "";
let allPoints = [];
let filteredPoints = [];

let currentPage = 1;
let rowsPerPage = Number(rowsSel?.value || 50);

let chartInstance = null;
let wfsLayer = null;

/* ======================================================
   UTIL
====================================================== */
function toCm(val, d = 2) {
  if (val === null || val === undefined) return null;
  const n = Number(val);
  return Number.isNaN(n) ? null : Number((n / 10).toFixed(d));
}

function fmt(v, d = 2) {
  return v === null || v === undefined ? "-" : Number(v).toFixed(d);
}

function median(arr) {
  const a = arr.filter(v => typeof v === "number").sort((x,y)=>x-y);
  if (!a.length) return null;
  const m = Math.floor(a.length/2);
  return a.length % 2 ? a[m] : (a[m-1] + a[m]) / 2;
}

function destroyChart() {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
}

function setEmptyStats() {
  [stTotal, stAvgVel, stWorst, stCumul].forEach(el => el && (el.textContent = "-"));
}

function encodeQS(p) {
  return Object.entries(p)
    .filter(([,v]) => v !== undefined && v !== null && v !== "")
    .map(([k,v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
}

function getActiveWfsLayer() {
  return activeLanduse
    ? WFS_LAYER_MAP[activeLanduse] || INSAR_LAYER
    : INSAR_LAYER;
}

function getValueByYear(props, year) {
  if (!year || year === "all") return props.vel;
  return props[`f${year}`];
}

/* ======================================================
   MAP INIT
====================================================== */
const map = L.map("map").fitBounds(JKT_BOUNDS);
L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 19 }
).addTo(map);

/* ======================================================
   FILTER UI – DROPDOWN
====================================================== */
["JAKARTA BARAT","JAKARTA PUSAT","JAKARTA SELATAN","JAKARTA TIMUR","JAKARTA UTARA"]
.forEach(k=>{
  const o=document.createElement("option");
  o.value=o.textContent=k;
  kotaSelect.appendChild(o);
});

kotaSelect.addEventListener("change", async ()=>{
  kecSelect.innerHTML="<option value=''>Pilih Kecamatan</option>";
  kelSelect.innerHTML="<option value=''>Pilih Kelurahan</option>";
  if (!kotaSelect.value) return;

  const res = await fetch(`${API_BASE}/insar/kecamatan?kota=${kotaSelect.value}`, {headers:authHeaders});
  const json = await res.json();
  json.forEach(v=>{
    const o=document.createElement("option");
    o.value=o.textContent=v;
    kecSelect.appendChild(o);
  });
});

kecSelect.addEventListener("change", async ()=>{
  kelSelect.innerHTML="<option value=''>Pilih Kelurahan</option>";
  if (!kecSelect.value) return;

  const res = await fetch(`${API_BASE}/insar/kelurahan?kecamatan=${kecSelect.value}`, {headers:authHeaders});
  const json = await res.json();
  json.forEach(v=>{
    const o=document.createElement("option");
    o.value=o.textContent=v;
    kelSelect.appendChild(o);
  });
});

/* ======================================================
   LANDUSE CHIPS
====================================================== */
landuseEls.forEach(el=>{
  el.addEventListener("click",()=>{
    const v = el.dataset.landuse || el.dataset.value || "";
    activeLanduse = activeLanduse === v ? "" : v;

    landuseEls.forEach(x=>x.classList.remove("active"));
    if (activeLanduse) el.classList.add("active");

    applyFilter();
  });
});

/* ======================================================
   ZOOM TO FILTER
====================================================== */
async function zoomToFilter() {
  const qs = encodeQS({
    kota:kotaSelect.value,
    kecamatan:kecSelect.value,
    kelurahan:kelSelect.value
  });

const res = await fetch(`${API_BASE}/insar/bbox-filter?${qs}`, { headers: authHeaders });
const ct = res.headers.get("content-type") || "";

if (!res.ok || !ct.includes("application/json")) {
  const text = await res.text();
  console.error("BBOX ERROR:", text);
  return;
}

const b = await res.json();

  if (!b?.minlat) return;
  map.fitBounds([[b.minlat,b.minlon],[b.maxlat,b.maxlon]],{padding:[40,40]});
}

/* ======================================================
   WFS
====================================================== */
async function loadWfsByYear() {
  const year = yearSelect.value;
  if (wfsLayer) map.removeLayer(wfsLayer);

  const parts=[];
  if (kotaSelect.value) parts.push(`wadmkk='${kotaSelect.value}'`);
  if (kecSelect.value)  parts.push(`wadmkc='${kecSelect.value}'`);
  if (kelSelect.value)  parts.push(`wadmkd='${kelSelect.value}'`);

  if (!activeLanduse && year && year!=="all") {
    parts.push(`f${year} IS NOT NULL`);
  }

const b = map.getBounds();
const bboxCql =
  `BBOX(geom, ${b.getWest()}, ${b.getSouth()}, ${b.getEast()}, ${b.getNorth()})`;

parts.push(bboxCql);

  const cql = parts.join(" AND ");

  const url =
    `${OWS_URL}?service=WFS&version=1.0.0&request=GetFeature` +
    `&typeName=${encodeURIComponent(getActiveWfsLayer())}` +
    `&outputFormat=application/json&srsName=EPSG:4326` +
    (cql ? `&CQL_FILTER=${encodeURIComponent(cql)}` : "");

const res = await fetch(url);
const geo = await res.json();

if (!geo?.features?.length) return;

wfsLayer = L.geoJSON(geo, {
  pointToLayer: (f, latlng) => {
    const cm = toCm(getValueByYear(f.properties, year));
    return L.circleMarker(latlng, {
      radius: 3,
      fillColor: cm !== null && cm < 0 ? "#e53935" : "#fdd835",
      fillOpacity: 1,
      stroke: false
    });
  },
  onEachFeature: (f, layer) => {
    layer.on("click", () => showPointChart(f.properties));
  }
}).addTo(map);

}

/* ======================================================
   BACKEND FILTER
====================================================== */
async function applyFilter() {
  destroyChart();
  currentPage=1;

  const qs = encodeQS({
    kota:kotaSelect.value,
    kecamatan:kecSelect.value,
    kelurahan:kelSelect.value,
    tahun:yearSelect.value,
    landuse:activeLanduse
  });

const res = await fetch(`${API_BASE}/insar/filter?${qs}`, { headers: authHeaders });
const ct = res.headers.get("content-type") || "";

if (!res.ok || !ct.includes("application/json")) {
  const text = await res.text();
  console.error("FILTER ERROR:", text);
  return;
}

const json = await res.json();


  allPoints = Array.isArray(json)?json:[];
  filteredPoints = allPoints;

  updateStats(filteredPoints);
  renderTable(filteredPoints);
  await zoomToFilter();
  await loadWfsByYear();
}

/* ======================================================
   STATS
====================================================== */
function updateStats(points){
  if (!points.length) return setEmptyStats();

  const vel = points.map(p=>toCm(p.vel)).filter(v=>v!==null);
  const cum = points.map(p=>toCm(p.cumul_disp)).filter(v=>v!==null);

  stTotal.textContent = points.length;
  stAvgVel.textContent = fmt(median(vel),3);
  stWorst.textContent = fmt(Math.min(...vel),3);
  stCumul.textContent = fmt(median(cum),2);
}

/* ======================================================
   TABLE + PAGINATION
====================================================== */
function renderTable(points){
  tbody.innerHTML="";
  const start=(currentPage-1)*rowsPerPage;
  points.slice(start,start+rowsPerPage).forEach(p=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`
      <td>${p.gid}</td>
      <td>${p.wadmkk}</td>
      <td>${p.wadmkc}</td>
      <td>${p.wadmkd}</td>
      <td>${fmt(toCm(p.vel))}</td>
      <td>${fmt(toCm(p.cumul_disp))}</td>
      <td>${p.vel>0?"Tanah Naik":"Tanah Amblas"}</td>
    `;
    tbody.appendChild(tr);
  });
  if (pageInfo) {
    const maxPage = Math.ceil(points.length / rowsPerPage) || 1;
    pageInfo.textContent = `${currentPage} / ${maxPage}`;
  }
}

prevBtn?.addEventListener("click",()=>{
  if (currentPage>1){currentPage--;renderTable(filteredPoints);}
});
nextBtn?.addEventListener("click",()=>{
  const maxPage=Math.ceil(filteredPoints.length/rowsPerPage);
  if (currentPage<maxPage){currentPage++;renderTable(filteredPoints);}
});
rowsSel?.addEventListener("change",()=>{
  rowsPerPage=Number(rowsSel.value||50);
  currentPage=1;
  renderTable(filteredPoints);
});

/* ======================================================
   CHART
====================================================== */
function showPointChart(props) {
  chartPanel.style.display = "block";
  destroyChart();

  const ctx = chartCanvas.getContext("2d");
  const accent = "#2f5d3a";

  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, "rgba(47, 93, 58, 0.2)"); 
  gradient.addColorStop(1, "rgba(47, 93, 58, 0)"); 

  const labels = ["2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025"];
  
  const data = labels.map(y => toCm(props[`f${y}`]));

  chartInstance = new Chart(chartCanvas, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Laju Penurunan (cm)", 
        data,
        borderColor: accent,
        backgroundColor: gradient,
        borderWidth: 2,
        tension: 0.4,          
        fill: true,           
        pointRadius: 4,
        pointBackgroundColor: "#fff",
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false, 
      plugins: {
        legend: {
          display: true,
          labels: {
            usePointStyle: true,
            pointStyle: 'line',
            font: { size: 12, weight: '600' }
          }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => ` Penurunan: ${ctx.parsed.y.toFixed(2).replace(".", ",")} cm`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 11 } }
        },
        y: {
          beginAtZero: false,
          grid: { color: "rgba(0,0,0,0.05)" },
          ticks: {
            font: { size: 10 },
            
            callback: (v) => v.toFixed(1).replace(".", ",")
          }
        }
      }
    }
  });
}

/* ======================================================
   EXPORT CSV (DATA SESUAI TABEL)
====================================================== */
btnExport?.addEventListener("click", async () => {
  if (!filteredPoints.length) return alert("Tidak ada data untuk diexport");

  const qs = encodeQS({
    kota: kotaSelect.value,
    kecamatan: kecSelect.value,
    kelurahan: kelSelect.value,
    tahun: yearSelect.value,
    landuse: activeLanduse
  });

  const url = `${API_BASE}/insar/export?${qs}`;

  const res = await fetch(url, { headers: authHeaders });
  if (!res.ok) {
    const text = await res.text();
    console.error("EXPORT ERROR:", text);
    alert("Gagal export CSV (cek console)");
    return;
  }

  const blob = await res.blob();

  // coba ambil nama file dari header, fallback
  const cd = res.headers.get("content-disposition") || "";
  const m = cd.match(/filename="?([^"]+)"?/i);
  const filename = (m && m[1]) ? m[1] : "insar-monitoring.csv";

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
});



/* ======================================================
   EVENTS
====================================================== */
btnFilter?.addEventListener("click", applyFilter);
btnReset?.addEventListener("click", ()=>location.reload());
yearSelect?.addEventListener("change", applyFilter);

console.log("map-monit loaded");
})();
