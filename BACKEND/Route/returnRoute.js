const express = require("express");
const router = express.Router();
const returnControllers = require("../Controllers/returnControllers");

// Basic CRUD routes
router.get("/", returnControllers.getAllReturns);
router.post("/", returnControllers.addReturns);
router.get("/:id", returnControllers.getById);
router.put("/:id", returnControllers.updateReturns);
router.delete("/:id", returnControllers.deleteReturns);

// Report routes
router.get("/reports/financial-loss", returnControllers.getFinancialLossReport);
router.get("/reports/supplier-performance", returnControllers.getSupplierPerformanceReport);

module.exports = router;
