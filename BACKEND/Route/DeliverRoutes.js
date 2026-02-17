const express = require("express");
const router = express.Router();
const {
  sendOrderToDelivery,
  addDelivery,
  getAllDeliveries,
  getById,
  updateDelivery,
  deleteDelivery
} = require("../controllers/DeliverController");

// NEW: Send order to delivery
router.post("/sendFromOrder", sendOrderToDelivery);

// Other routes
router.post("/", addDelivery);
router.get("/", getAllDeliveries);
router.get("/:id", getById);
router.put("/:id", updateDelivery);
router.delete("/:id", deleteDelivery);

module.exports = router;
