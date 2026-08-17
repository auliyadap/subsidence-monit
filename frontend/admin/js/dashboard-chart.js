let chartTrend=null, chartAvg=null;

export function renderTrendChart(feature){
  document.getElementById("chart-container").style.display="block";
  const ctx = document.getElementById("trendChart").getContext("2d");
  const p = feature.properties;

  const tahun=[2019,2020,2021,2022,2023,2024,2025];
  const nilai=tahun.map(t=>+p[`f${t}`]||0);

  if(chartTrend){
    chartTrend.data.datasets[0].data=nilai;
    chartTrend.update(); return;
  }

  chartTrend=new Chart(ctx,{
    type:"line",
    data:{labels:tahun,datasets:[{data:nilai,borderColor:"#00e1ff"}]},
  });
}

export function renderAvgYearChart(features) {
  const tahun = [2019, 2020, 2021, 2022, 2023, 2024, 2025];

  const avg = tahun.map(y => {
    const vals = features
      .map(f => +f.properties[`f${y}`])
      .filter(x => !isNaN(x));
    if (!vals.length) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  });

  // ⬇️ pakai ID yang benar
  const canvas = document.getElementById("avgChart");
  if (!canvas) {
    console.warn("avgChart canvas not found");
    return;
  }

  const ctx = canvas.getContext("2d");

  // pastikan box-nya kelihatan
  const box = document.getElementById("avg-chart-container");
  if (box) box.style.display = "block";

  if (chartAvg) {
    chartAvg.data.datasets[0].data = avg;
    chartAvg.update();
    return;
  }

  chartAvg = new Chart(ctx, {
    type: "bar",
    data: {
      labels: tahun,
      datasets: [
        {
          data: avg,
          // bebas mau ganti style nanti
          backgroundColor: "#42a5f5"
        }
      ]
    }
  });
}
