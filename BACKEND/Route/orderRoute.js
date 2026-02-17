const express = require("express");
const {
  getAllOrders,
  addOrder,
  getById,
  updateOrder,
  deleteOrder,
} = require("../Controllers/orderController.js");

const router = express.Router();

router.get("/", getAllOrders);
router.post("/", addOrder);
router.get("/:id", getById);
router.put("/:id", updateOrder);
router.delete("/:id", deleteOrder);

module.exports = router;
