const pool = require("../db");
const exportCSV = require("../utils/exportCSV");

const LANDUSE_TABLE_MAP = {
  "Pelabuhan & Bandara": "pelabuhan_bandara_titik",
  "Jalur Kereta": "jalur_kereta_titik",
  "Jalan Nasional": "jalan_nasional_titik",
  "Jalan Tol": "jalan_tol_titik",
  "Industri": "industri_titik",
  "Permukiman": "permukiman_titik"
};



// =============================================================
// GET SEMUA DATA INSAR
// =============================================================
exports.getAllInsar = async (req, res, next) => {
  try {
    const q = `SELECT * FROM public.insar_all LIMIT 5000`;
    const result = await pool.query(q);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// =============================================================
// GET DATA BBOX UNTUK PETA
// =============================================================
exports.getInsarBBox = async (req, res, next) => {
  try {
    const q = `
      SELECT gid, lat, lon, vel, cumul_disp
      FROM public.insar_all
    `;
    const result = await pool.query(q);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

// =============================================================
// FILTER DATA INSAR (MAP MONITORING ONLY)
// =============================================================
exports.filterInsar = async (req, res, next) => {
  const { kota, kecamatan, kelurahan, tahun, landuse } = req.query;
  const tableName = LANDUSE_TABLE_MAP[landuse] || "insar_all";

  try {
    const conditions = [];
    const params = [];

    if (kota) {
      params.push(kota);
      conditions.push(`UPPER(wadmkk) = UPPER($${params.length})`);
    }

    if (kecamatan) {
      params.push(kecamatan);
      conditions.push(`UPPER(wadmkc) = UPPER($${params.length})`);
    }

    if (kelurahan) {
      params.push(kelurahan);
      conditions.push(`UPPER(wadmkd) = UPPER($${params.length})`);
    }

    if (tahun && tahun !== "all") {
      conditions.push(`f${tahun} IS NOT NULL`);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const q = `
      SELECT
        gid,
        lat,
        lon,
        vel,
        cumul_disp,
        wadmkk,
        wadmkc,
        wadmkd,
        f2018,
        f2019,
        f2020,
        f2021,
        f2022,
        f2023,
        f2024,
        f2025
      FROM public.${tableName}
      ${whereClause}
      LIMIT 5000;
    `;

    const result = await pool.query(q, params);
    res.json(result.rows);

  } catch (err) {
    next(err);
  }
};


// =============================================================
// LIST KECAMATAN
// =============================================================
exports.listKecamatanByKota = async (req, res, next) => {
  try {
    const q = `
      SELECT DISTINCT wadmkc AS kecamatan
      FROM public.insar_all
      WHERE UPPER(wadmkk) = UPPER($1)
      ORDER BY wadmkc
    `;
    const result = await pool.query(q, [req.query.kota]);
    res.json(result.rows.map(r => r.kecamatan));
  } catch (err) {
    next(err);
  }
};

// =============================================================
// LIST KELURAHAN
// =============================================================
exports.listKelurahan = async (req, res, next) => {
  try {
    const q = `
      SELECT DISTINCT wadmkd AS kelurahan
      FROM public.insar_all
      WHERE UPPER(wadmkc) = UPPER($1)
      ORDER BY wadmkd
    `;
    const result = await pool.query(q, [req.query.kecamatan]);
    res.json(result.rows.map(r => r.kelurahan));
  } catch (err) {
    next(err);
  }
};

// =============================================================
// EXPORT CSV
// =============================================================
// =============================================================
// EXPORT CSV (SAMA DENGAN DATA TABEL)
// =============================================================
exports.export = async (req, res) => {
  try {
    const { kota, kecamatan, kelurahan, tahun, landuse } = req.query;
    const tableName = LANDUSE_TABLE_MAP[landuse] || "insar_all";

    const conditions = [];
    const params = [];

    if (kota) {
      params.push(kota);
      conditions.push(`UPPER(wadmkk) = UPPER($${params.length})`);
    }
    if (kecamatan) {
      params.push(kecamatan);
      conditions.push(`UPPER(wadmkc) = UPPER($${params.length})`);
    }
    if (kelurahan) {
      params.push(kelurahan);
      conditions.push(`UPPER(wadmkd) = UPPER($${params.length})`);
    }
    if (tahun && tahun !== "all") {
      conditions.push(`f${tahun} IS NOT NULL`);
    }

    const where = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const sql = `
      SELECT
        gid,
        wadmkk,
        wadmkc,
        wadmkd,
        lat,
        lon,
        vel,
        cumul_disp
      FROM public.${tableName}
      ${where}
      LIMIT 5000
    `;

    const result = await pool.query(sql, params);

    const rows = result.rows.map(r => ({
      id: r.gid,
      kota: r.wadmkk,
      kecamatan: r.wadmkc,
      kelurahan: r.wadmkd,
      vel_cm_tahun: (r.vel / 10).toFixed(2),
      cumul_cm: (r.cumul_disp / 10).toFixed(2),
      klasifikasi: r.vel > 0 ? "Tanah Naik" : "Tanah Amblas"
    }));

    return exportCSV(rows, "insar-monitoring.csv", res);

  } catch (err) {
    console.error("❌ Export CSV Error:", err);
    res.status(500).json({ error: "Gagal export CSV" });
  }
};



exports.getBBoxByFilter = async (req, res, next) => {
  try {
    const { kota, kecamatan, kelurahan } = req.query;

    const conditions = [];
    const params = [];

    if (kota) {
      params.push(kota);
      conditions.push(`UPPER(wadmkk) = UPPER($${params.length})`);
    }
    if (kecamatan) {
      params.push(kecamatan);
      conditions.push(`UPPER(wadmkc) = UPPER($${params.length})`);
    }
    if (kelurahan) {
      params.push(kelurahan);
      conditions.push(`UPPER(wadmkd) = UPPER($${params.length})`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const q = `
      SELECT
        MIN(lat) AS minlat,
        MAX(lat) AS maxlat,
        MIN(lon) AS minlon,
        MAX(lon) AS maxlon
      FROM public.insar_all
      ${where}
    `;

    const { rows } = await pool.query(q, params);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

/* =========================
   SCATTER VELOCITY vs CUMULATIVE
   ========================= */
exports.scatterVelocityCumulative = async (req, res, next) => {
  try {
    const q = `
      SELECT
        vel::float / 10 AS velocity,
        cumul_disp::float / 10 AS cumulative
      FROM public.insar_all
      WHERE vel IS NOT NULL
        AND cumul_disp IS NOT NULL
      LIMIT 20000
    `;

    const r = await pool.query(q);
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
};

