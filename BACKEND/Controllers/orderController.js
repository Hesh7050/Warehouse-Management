const mongoose = require("mongoose");
const Order = require("../Model/orderModel.js");

// GET all
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ _id: -1 });
    return res.status(200).json({ orders });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

// POST new
const addOrder = async (req, res) => {
  try {
    const lastOrder = await Order.findOne().sort({ order_id: -1 });
    let newOrderId = "ORD-1000";

    if (lastOrder) {
      const lastOrderIdNum = parseInt(lastOrder.order_id.split("-")[1]);
      newOrderId = `ORD-${lastOrderIdNum + 1}`;
    }

    const orderData = { ...req.body, order_id: newOrderId };

    // ✅ fallback if frontend forgot
    if (!orderData.order_type) {
      orderData.order_type = "sales_Order";
    }

    const newOrder = await Order.create(orderData);
    console.log("✅ New order created:", newOrder);

    return res.status(201).json({ newOrder });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: "Unable to add order", error: err.message });
  }
};

// GET by ID
const getById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Invalid _id format" });
  }
  try {
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ success: false, message: "No order found" });
    return res.status(200).json({ success: true, data: order });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// UPDATE
const updateOrder = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid _id format" });
  }
  try {
    const updated = await Order.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: "Unable To Update order Details" });
    return res.status(200).json({ order: updated });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: "Update failed", error: err.message });
  }
};

// DELETE
const deleteOrder = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid _id format" });
  }
  try {
    const removed = await Order.findByIdAndDelete(id);
    if (!removed) return res.status(404).json({ message: "Order not found" });
    return res.json({ message: "Order deleted", _id: removed._id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getAllOrders,
  addOrder,
  getById,
  updateOrder,
  deleteOrder,
};
