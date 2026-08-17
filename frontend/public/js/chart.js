let currentChart = null;

function getVal(props, key) {
  if (!props) return null;
  return props[key] ??
         props[key.toUpperCase()] ??
         props[key.toLowerCase()] ??
         null;
}

// reset chart
function resetChart(ctx) {
  if (currentChart) {
    currentChart.destroy();
    currentChart = null;
  }
  return ctx;
}

function parseInSAR(val) {
  if (val === null || val === undefined || val === "") return 0;
  let s = String(val).trim();
  if (s.includes(",")) s = s.replace(",", ".");
  if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, "");
  let n = parseFloat(s);
  if (Math.abs(n) > 2000) {
    while (Math.abs(n) > 2000) n = n / 10;
  }
  return isNaN(n) ? 0 : n;
}

function hexToRgba(hex, a = 0.12) {
  const h = hex.replace("#", "").trim();
  if (h.length !== 6) return `rgba(0,0,0,${a})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

// ======================================================
// RENDER CHART TAHUNAN (2018–2025) 
// ======================================================
function showChartTahunan(props) {
  const panel = document.getElementById("chartPanel");
  const canvas = document.getElementById("subsidenceChart");
  if (!panel || !canvas) return;

  panel.style.display = "block";
  const css = getComputedStyle(document.documentElement);
  const accent = (css.getPropertyValue("--accent-blue") || "").trim() || "#2f5d3a";

  setTimeout(() => {
    const ctx = resetChart(canvas.getContext("2d"));
    
    // Tambahkan gradien agar seragam dengan bulanan
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, hexToRgba(accent, 0.2));
    gradient.addColorStop(1, hexToRgba(accent, 0));

    const years = ["2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025"];
    const data = years.map(y => {
      const raw = getVal(props, `F${y}`);
      const DATA_UNIT = "mm"; 
      const val = parseInSAR(raw);
      return (DATA_UNIT === "mm") ? (val / 10) : val;
    });

    const valid = data.filter(v => v !== null && !Number.isNaN(v));
    const minY = Math.min(...valid);
    const maxY = Math.max(...valid);

    currentChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: years,
        datasets: [{
          label: "  Laju Penurunan Per Tahun", 
          data,
          borderColor: accent,
          backgroundColor: gradient, 
          borderWidth: 2,
          tension: 0.4,
          pointRadius: 3,             
          pointHoverRadius: 6,
          pointBackgroundColor: "#ffffff",
          pointBorderColor: accent,
          pointBorderWidth: 1.5,
          fill: true                 
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { 
          padding: { left: 5, right: 20, top: 2, bottom: 20 } 
        },
        plugins: {
          legend: {
            display: true,
            labels: {
              usePointStyle: true,
              pointStyle: 'line', 
              boxWidth: 15,          
              padding: 25,         
              font: { 
                size: 13,           
                weight: '600' 
              }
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
            // Skala otomatis yang rapi
            min: Math.floor(minY * 5) / 5 - 0.2,
            max: Math.ceil(maxY * 5) / 5 + 0.2,
            title: { 
              display: true, 
              text: 'cm', 
              font: { size: 12, style: 'italic' },
              padding: { bottom: 10 }
            },
            ticks: {
              stepSize: 0.2,
              font: { size: 9 },
              callback: (v) => v.toFixed(1).replace(".", ",")
            },
            grid: { color: "rgba(0,0,0,0.05)", drawBorder: false }
          }
        }
      }
    });
  }, 80);
}

// ======================================================
// RENDER CHART BULANAN
// ======================================================
function showChartBulanan(props, year) {
  const panel = document.getElementById("chartPanel");
  const canvas = document.getElementById("subsidenceChart");
  if (!panel || !canvas) return;

  panel.style.display = "block";
  const css = getComputedStyle(document.documentElement);
  const accent = (css.getPropertyValue("--accent-blue") || "").trim() || "#2f5d3a";

  setTimeout(() => {
    const ctx = resetChart(canvas.getContext("2d"));

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, hexToRgba(accent, 0.2));
    gradient.addColorStop(1, hexToRgba(accent, 0));

    const labels = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
    const fields = ["jan","feb","mar","apr","mei","juni","juli","agst","sep","okt","nov","des"];
    const DATA_UNIT = "mm"; 

    const data = fields.map(f => {
      const raw = getVal(props, f);
      if (raw === null || raw === undefined || raw === "") return null;
      const val = parseInSAR(raw);
      return (DATA_UNIT === "mm") ? (val / 10) : val;
    });

    const valid = data.filter(v => v !== null && !Number.isNaN(v));
    const minY = Math.min(...valid);
    const maxY = Math.max(...valid);

    currentChart = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: `  Laju Penurunan Tahun ${year}`, 
          data,
          borderColor: accent,
          backgroundColor: gradient,
          borderWidth: 2,
          tension: 0.4,
          pointRadius: 3,        
          pointHoverRadius: 6,
          pointBackgroundColor: "#ffffff",
          pointBorderColor: accent,
          pointBorderWidth: 1.5,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { 
          padding: { left: 5, right: 20, top: 20, bottom: 20 } 
        },
        plugins: {
          legend: {
            display: true,
            labels: {
              usePointStyle: true,
              pointStyle: 'line', // Ganti ke lingkaran kecil
              boxWidth: 1,          // Ukuran lingkaran di judul dikecilkan drastis
              padding: 5,          // Jarak judul ke grafik
              font: { 
                size: 13,           // Ukuran font judul dikecilkan (sebelumnya 13)
                weight: '600' 
              }
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y.toFixed(2).replace(".", ",")} cm`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 12 }, maxRotation: 45, minRotation: 45 }
          },
          y: {
            min: Math.floor(minY * 5) / 5 - 0.2,
            max: Math.ceil(maxY * 5) / 5 + 0.2,
            title: { 
              display: true, 
              text: 'cm', 
              font: { size: 12, style: 'italic' },
              padding: { bottom: 10 }
            },
            ticks: {
              stepSize: 0.2,
              font: { size: 9 },
              callback: (v) => v.toFixed(1).replace(".", ",")
            },
            grid: { color: "rgba(0,0,0,0.05)", drawBorder: false }
          }
        }
      }
    });
  }, 80);
}