const express = require("express");
const router = express.Router();

const statsController = require("../controllers/stats.controller");

// ===== DASHBOARD =====
router.get("/summary", statsController.getSummary);
router.get("/ranking/titik", statsController.getTop5Titik);
router.get("/ranking/kecamatan", statsController.getTop5Kecamatan);

// ===== ANALYTICS =====
router.get("/trend/velocity", statsController.getTrendVelocity);
router.get("/scatter/velocity-cumulative", statsController.scatterVelocityCumulative);
router.get("/histogram/velocity", statsController.getVelocityHistogram);

// ===== DATASET =====
router.get("/insar", statsController.getDatasetInsar);

module.exports = router;
