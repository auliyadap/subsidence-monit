const express = require("express");
const router = express.Router();

const insar = require("../controllers/insar.controller");

// DATA UTAMA
router.get("/insar", insar.getAllInsar);
router.get("/insar/bbox", insar.getInsarBBox);
router.get("/insar/filter", insar.filterInsar);

// DROPDOWN
router.get("/insar/kecamatan", insar.listKecamatanByKota);
router.get("/insar/kelurahan", insar.listKelurahan);

// EXPORT CSV
router.get("/insar/export", insar.export);
router.get("/insar/bbox-filter", insar.getBBoxByFilter);

module.exports = router;
