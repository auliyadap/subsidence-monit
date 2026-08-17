const pool = require("../db");

// =========================
// DATASET INSAR (TABLE / EXPORT)
// =========================
exports.getDatasetInsar = async (req, res, next) => {
  try {
    const q = `
      SELECT *
      FROM public.insar_all
      ORDER BY gid
      LIMIT 1000;
    `;
    const r = await pool.query(q);
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
};

/* =========================
   DASHBOARD SUMMARY
   ========================= */
exports.getSummary = async (req, res, next) => {
  try {
    const q = `
WITH base AS (
  SELECT
    gid,
    wadmkk,
    wadmkc,
    vel::float / 10 AS vel_cmth,
    cumul_disp::float / 10 AS cumul_cm
  FROM public.insar_all
  WHERE vel IS NOT NULL
),
amblas AS (
  SELECT *
  FROM base
  WHERE vel_cmth < 0
),
stats AS (
  SELECT
    (SELECT COUNT(*) FROM base) AS total_titik,
    (SELECT COUNT(*) FROM amblas) * 100.0
      / NULLIF((SELECT COUNT(*) FROM base), 0) AS persen_amblas,
    PERCENTILE_CONT(0.5)
      WITHIN GROUP (ORDER BY vel_cmth) AS median_vel,
    PERCENTILE_CONT(0.5)
      WITHIN GROUP (ORDER BY cumul_cm) AS median_cum
  FROM amblas
),
worst AS (
  SELECT
    gid,
    wadmkk,
    wadmkc,
    vel_cmth
  FROM base
  ORDER BY vel_cmth ASC
  LIMIT 1
)
SELECT
  s.total_titik,
  s.persen_amblas,
  s.median_vel,
  s.median_cum,
  w.gid AS worst_gid,
  w.wadmkk AS worst_kota,
  w.wadmkc AS worst_kecamatan,
  w.vel_cmth AS worst_vel
FROM stats s
CROSS JOIN worst w;
`;
    const r = await pool.query(q);
    const row = r.rows[0];

    res.json({
      total_titik: row.total_titik,
      persen_amblas: row.persen_amblas,
      median_vel: row.median_vel,
      median_cum: row.median_cum,
      worst_point: {
        gid: row.worst_gid,
        wadmkk: row.worst_kota,
        wadmkc: row.worst_kecamatan,
        vel_cmth: row.worst_vel
      }
    });
  } catch (err) {
    next(err);
  }
};


/* =========================
   TOP 5 TITIK TERPARAH
   ========================= */
exports.getTop5Titik = async (req, res, next) => {
  try {
    const q = `
      SELECT gid, wadmkk, wadmkc, vel::float / 10 AS vel_cmth
      FROM public.insar_all
      WHERE vel IS NOT NULL
      ORDER BY vel ASC
      LIMIT 5;
    `;
    const r = await pool.query(q);
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
};

/* =========================
   TOP 5 KECAMATAN (MEDIAN)
   ========================= */
exports.getTop5Kecamatan = async (req, res, next) => {
  try {
    const q = `
      SELECT
        wadmkk,
        wadmkc,
        PERCENTILE_CONT(0.5)
          WITHIN GROUP (ORDER BY vel)::float / 10 AS median_vel
      FROM public.insar_all
      WHERE vel IS NOT NULL
      GROUP BY wadmkk, wadmkc
      ORDER BY median_vel ASC
      LIMIT 5;
    `;
    const r = await pool.query(q);
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
};

/* =========================
   TREND VELOCITY
   ========================= */
exports.getTrendVelocity = async (req, res, next) => {
  try {
    const q = `
      SELECT
        AVG(f2018)::float / 10 AS y2018,
        AVG(f2019)::float / 10 AS y2019,
        AVG(f2020)::float / 10 AS y2020,
        AVG(f2021)::float / 10 AS y2021,
        AVG(f2022)::float / 10 AS y2022,
        AVG(f2023)::float / 10 AS y2023,
        AVG(f2024)::float / 10 AS y2024,
        AVG(f2025)::float / 10 AS y2025
      FROM public.insar_all;
    `;

    const r = await pool.query(q);
    const d = r.rows[0];

    res.json({
      years: [2018,2019,2020,2021,2022,2023,2024,2025],
      velocity: [
        d.y2018, d.y2019, d.y2020, d.y2021,
        d.y2022, d.y2023, d.y2024, d.y2025
      ]
    });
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
      LIMIT 20000;
    `;

    const r = await pool.query(q);
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
};

/* =========================
   HISTOGRAM VELOCITY
   ========================= */
exports.getVelocityHistogram = async (req, res, next) => {
  try {
    const q = `
      SELECT vel::float / 10 AS velocity
      FROM public.insar_all
      WHERE vel IS NOT NULL;
    `;
    const r = await pool.query(q);
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
};

