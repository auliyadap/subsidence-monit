// ==========================
// TREND VELOCITY PER TAHUN
// ==========================
async function loadTrendVelocity() {
  try {
    const data = await api.request("/admin/stats/trend/velocity");

    new Chart(document.getElementById("chartVelocity"), {
      type: "line",
      data: {
        labels: data.years,
        datasets: [{
          label: "Velocity (cm/th)",
          data: data.velocity,
          borderColor: "#4c7dff",
          borderWidth: 2,
          tension: 0.3
        }]
      }
    });

  } catch (err) {
    console.error("Trend Velocity Error:", err);
  }
}

// =============================
// TREND CUMULATIVE PER TAHUN
// =============================
async function loadTrendCumulative() {
  try {
    const data = await api.request("/admin/stats/trend/cumulative");

    new Chart(document.getElementById("chartCumulative"), {
      type: "line",
      data: {
        labels: data.years,
        datasets: [{
          label: "Cumulative (cm)",
          data: data.cumulative,
          borderColor: "#66aaff",
          borderWidth: 2,
          tension: 0.3
        }]
      }
    });

  } catch (err) {
    console.error("Trend Cumulative Error:", err);
  }
}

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
    const rows = await api.request("/admin/stats/histogram/velocity");

    const values = rows.map(r => r.velocity);

    // ————— RUMUS BIN HISTOGRAM —————
    const binCount = 20;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binSize = (max - min) / binCount;

    const bins = new Array(binCount).fill(0);

    values.forEach(v => {
      let index = Math.floor((v - min) / binSize);
      if (index >= binCount) index = binCount - 1;
      if (index < 0) index = 0;
      bins[index]++;
    });

    const labels = [];
    for (let i = 0; i < binCount; i++) {
      const start = (min + i * binSize).toFixed(2);
      const end = (min + (i + 1) * binSize).toFixed(2);
      labels.push(`${start} – ${end}`);
    }

    // ————— DRAW CHART —————
    new Chart(document.getElementById("chartHistogram"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Jumlah Titik",
            data: bins,
            backgroundColor: "#4c7dff",
            borderRadius: 4
          }
        ]
      },
      options: {
        scales: {
          y: { beginAtZero: true },
          x: { ticks: { maxRotation: 90, minRotation: 90 } }
        }
      }
    });

    // ————— HITUNG STATISTIK —————
    const stats = calculateStats(values);

    document.getElementById("velMean").innerText    = stats.mean.toFixed(2);
    document.getElementById("velMedian").innerText  = stats.median.toFixed(2);
    document.getElementById("velMin").innerText     = stats.min.toFixed(2);
    document.getElementById("velMax").innerText     = stats.max.toFixed(2);
    document.getElementById("velStd").innerText     = stats.stdDev.toFixed(2);
    document.getElementById("velCount").innerText   = stats.count;

  } catch (err) {
    console.error("Histogram Error:", err);
  }
}

// ==============================
// INIT SEMUA CHART
// ==============================
async function initAnalytics() {
  await loadTrendVelocity();
  await loadTrendCumulative();
  await loadHistogramVelocity();
}


initAnalytics();
