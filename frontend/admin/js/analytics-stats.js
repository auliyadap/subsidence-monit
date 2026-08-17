// ==========================
// TREND VELOCITY PER TAHUN
// ==========================
let velocityChart = null;
let cumulativeChart = null;
let histogramChart = null;

async function loadTrendVelocity() {
  try {
    const data = await api.request("/admin/trend/velocity");;

    const ctx = document.getElementById("velocityChart").getContext("2d");
    if (velocityChart) velocityChart.destroy();

velocityChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: data.years,
    datasets: [{
      label: "Velocity Tahunan (cm/tahun)",
      data: data.velocity,
      // Stylizing Line
      borderColor: "#3b82f6", // Biru modern (Tailwind blue-500)
      backgroundColor: "rgba(59, 130, 246, 0.1)", // Background tipis transparan
      borderWidth: 3,
      fill: true, // Mengaktifkan area chart di bawah garis
      tension: 0.4, // Garis lebih smooth (curvy)
      pointRadius: 4,
      pointBackgroundColor: "#ffffff",
      pointBorderColor: "#3b82f6",
      pointHoverRadius: 6,
      pointHoverBackgroundColor: "#3b82f6",
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false // Sembunyikan legenda jika judul sudah jelas
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        padding: 10,
        callbacks: {
          label: (context) => ` ${context.parsed.y.toFixed(3)} cm/tahun`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false, // Biarkan fokus pada fluktuasi data
        grid: {
          drawBorder: false,
          color: "rgba(0, 0, 0, 0.05)" // Garis grid sangat tipis
        },
        ticks: {
          padding: 10,
          callback: (value) => value.toFixed(2)
        }
      },
      x: {
        grid: {
          display: false // Hilangkan grid vertikal agar lebih bersih
        },
        ticks: {
          padding: 10
        }
      }
    }
  }
});

  } catch (err) {
    console.error("Trend Velocity Error:", err);
  }
}

// =============================
// TREND CUMULATIVE PER TAHUN
// =============================
let scatterChart = null;

async function loadScatterVelocityCumulative() {
  try {
    const rows = await api.request("/admin/scatter/velocity-cumulative");

    const points = rows.map(r => ({
      x: r.velocity,
      y: r.cumulative
    }));

    const ctx = document.getElementById("scatterVelCum").getContext("2d");
    if (scatterChart) scatterChart.destroy();

scatterChart = new Chart(ctx, {
  type: "scatter",
  data: {
    datasets: [{
      label: "Titik InSAR",
      data: points,
      pointRadius: 2,
      pointStyle: 'circle',
      // backgroundColor: "rgba(59, 130, 246, 0.7)",
    }]
  },
  options: {
    // 1. Plugins (Legend & Tooltip)
    plugins: {
      legend: {
        display: true,
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 15
        }
      },
      tooltip: {
        callbacks: {
          label: ctx =>
            `Vel: ${ctx.parsed.x.toFixed(2)} cm/th, Cum: ${ctx.parsed.y.toFixed(2)} cm`
        }
      }
    },
    // 2. Scales (X dan Y) - Sejajar dengan plugins, bukan di dalamnya
    scales: {
      x: {
        title: {
          display: true,
          text: "Velocity (cm/tahun)"
        }
      },
      y: {
        title: {
          display: true,
          text: "Displacement Kumulatif (cm)"
        }
      }
    }
  }
});

  } catch (err) {
    console.error("Scatter Velocity–Cumulative Error:", err);
  }
}


// ==============================
// HITUNG STATISTIK
// ==============================
function calculateStats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = values.length;

  const mean = values.reduce((a, b) => a + b, 0) / n;
  const median = sorted[Math.floor(n / 2)];
  const min = sorted[0];
  const max = sorted[n - 1];

  const stdDev = Math.sqrt(
    values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n
  );

  return { mean, median, min, max, stdDev, count: n };
}

// ======================================================
// HISTOGRAM + STATISTIK VELOCITY
// ======================================================
async function loadHistogramVelocity() {
  try {
    // endpoint kamu balikin raw velocity per titik
    const rows = await api.request("/admin/histogram/velocity");

    const values = rows.map(r => r.velocity);
    if (values.length === 0) return;

    // ===== BIN HISTOGRAM =====
    const binCount = 20;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binSize = (max - min) / binCount;

    const bins = new Array(binCount).fill(0);

    values.forEach(v => {
      let idx = Math.floor((v - min) / binSize);
      if (idx >= binCount) idx = binCount - 1;
      if (idx < 0) idx = 0;
      bins[idx]++;
    });

    const labels = [];
    for (let i = 0; i < binCount; i++) {
      const a = (min + i * binSize).toFixed(2);
      const b = (min + (i + 1) * binSize).toFixed(2);
      labels.push(`${a} – ${b}`);
    }

    // ===== DRAW HISTOGRAM =====
const ctx = document.getElementById("histVelocityChart").getContext("2d");
    if (histogramChart) histogramChart.destroy();

    histogramChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Jumlah Titik",
          data: bins,
          backgroundColor: "rgba(59, 130, 246, 0.6)", // Tambahkan warna agar lebih segar
          borderColor: "rgba(59, 130, 246, 1)",
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }, 
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              maxRotation: 45,
              minRotation: 45,
              font: { size: 10 }
            }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.05)' }
          }
        }
      }
    });

    // ===== ISI RINGKASAN STATISTIK =====
    const stats = calculateStats(values);

    document.getElementById("velMean").innerText  = stats.mean.toFixed(2);
    document.getElementById("velMedian").innerText = stats.median.toFixed(2);
    document.getElementById("velMin").innerText   = stats.min.toFixed(2);
    document.getElementById("velMax").innerText   = stats.max.toFixed(2);
    document.getElementById("velStd").innerText   = stats.stdDev.toFixed(2);
    document.getElementById("velCount").innerText = stats.count;

  } catch (err) {
    console.error("Histogram Error:", err);
  }
}

// ==============================
// INIT
// ==============================
async function initAnalytics() {
  await loadTrendVelocity();
  await loadHistogramVelocity();
   loadScatterVelocityCumulative();
}

document.addEventListener("DOMContentLoaded", initAnalytics);
