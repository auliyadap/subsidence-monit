// DASHBOARD STATS ONLY

function $(id) {
  return document.getElementById(id);
}

function fmt(v) {
  if (v === null || v === undefined || isNaN(v)) return "-";
  return Number(v).toFixed(2);
}

// ================= SUMMARY =================
async function loadSummary() {
  try {
    const d = await api.request("/admin/summary");

    $("totalInsar").innerText = d.total_titik ?? "-";
    $("avgVelocity").innerText = `${fmt(d.median_vel)} cm/th`;
    $("avgCumulative").innerText = `${fmt(d.median_cum)} cm`;

    if ($("percentSubsidence")) {
      $("percentSubsidence").innerText =
        d.persen_amblas !== undefined
          ? `${fmt(d.persen_amblas)} %`
          : "-";
    }
    
    if (d.worst_point) {
      $("worstLocation").innerText = `GID ${d.worst_point.gid}`;
      $("worstDetail").innerText =
        `${d.worst_point.wadmkk} – ${d.worst_point.wadmkc}`;
    }
  } catch (e) {
    console.error("Summary error:", e);
  }
}

// ================= TOP 5 =================
async function loadTop5Titik() {
  try {
    const data = await api.request("/admin/ranking/titik");
    const tbody = $("top5TitikBody");
    tbody.innerHTML = "";

    data.forEach((r, i) => {
      tbody.innerHTML += `
        <tr>
          <td>${i + 1}</td>
          <td>${r.gid}</td>
          <td>${r.wadmkk}</td>
          <td>${r.wadmkc}</td>
          <td>${fmt(r.vel_cmth)}</td>
        </tr>`;
    });
  } catch (e) {
    console.error(e);
  }
}

async function loadTop5Kecamatan() {
  try {
    const data = await api.request("/admin/ranking/kecamatan");
    const tbody = $("top5KecamatanBody");
    tbody.innerHTML = "";

    data.forEach((r, i) => {
      tbody.innerHTML += `
        <tr>
          <td>${i + 1}</td>
          <td>${r.wadmkk}</td>
          <td>${r.wadmkc}</td>
          <td>${fmt(r.median_vel)}</td>
        </tr>`;
    });
  } catch (e) {
    console.error(e);
  }
}

// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
  loadSummary();
  loadTop5Titik();
  loadTop5Kecamatan();
});
