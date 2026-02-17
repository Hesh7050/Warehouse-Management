const Deliver = require("../Model/DeliverModel");
const Order = require("../Model/orderModel");

// Send an Order to Delivery
const sendOrderToDelivery = async (req, res) => {
  try {
    const { orderId } = req.body; // Mongo _id coming from frontend
    if (!orderId) {
      return res.status(400).json({ error: "orderId is required" });
    }

    // 1. Find order in DB
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // 2. Map order fields → delivery fields
    const deliveryData = {
      orderId: order.order_id, // 👈 store human-friendly ID
      receiverName: order.customer_Name,
      receiverAddress: `${order.delivery_Address.street}, ${order.delivery_Address.city}, ${order.delivery_Address.district}`,
      receiverPhone: order.contact_No,
      courierName: "Not Assigned", // you can update later
      courierPhone: "N/A",
      itemDescription: order.order_Items
        .map((i) => `${i.product_Name} (${i.quantity})`)
        .join(", "),
      quantity: order.order_Items.reduce((sum, i) => sum + i.quantity, 0),
      deliveryDate: new Date(),
      status: "Pending",
      paymentStatus: "Unpaid",
    };

    // 3. Create delivery record
    const delivery = await Deliver.create(deliveryData);

    // 4. Update order status
    order.order_Status = "DELIVERED";
    await order.save();

    return res.status(201).json({ message: "Order sent to delivery", delivery });
  } catch (err) {
    console.error("Error sending order to delivery:", err);
    return res.status(500).json({ error: "Failed to send order to delivery" });
  }
};

// Create Delivery manually
const addDelivery = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: "Body is empty" });
    }

    const delivery = await Deliver.create(req.body);
    return res.status(201).json({ message: "Delivery created", delivery });
  } catch (err) {
    console.error("Error creating delivery:", err);
    return res.status(500).json({ error: "Failed to create delivery" });
  }
};

// Get all deliveries
const getAllDeliveries = async (req, res) => {
  try {
    const deliveries = await Deliver.find().lean();
    res.status(200).json({ deliveries });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch deliveries" });
  }
};

// Get by ID
const getById = async (req, res) => {
  try {
    const delivery = await Deliver.findById(req.params.id);
    if (!delivery) return res.status(404).json({ error: "Delivery not found" });
    res.status(200).json(delivery);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch delivery" });
  }
};

// Update
const updateDelivery = async (req, res) => {
  try {
    const delivery = await Deliver.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!delivery) return res.status(404).json({ error: "Delivery not found" });
    res.status(200).json({ message: "Delivery updated", delivery });
  } catch (err) {
    res.status(500).json({ error: "Failed to update delivery" });
  }
};

// Delete
const deleteDelivery = async (req, res) => {
  try {
    const delivery = await Deliver.findByIdAndDelete(req.params.id);
    if (!delivery) return res.status(404).json({ error: "Delivery not found" });
    res.status(200).json({ message: "Delivery deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete delivery" });
  }
};

module.exports = {
  sendOrderToDelivery,
  addDelivery,
  getAllDeliveries,
  getById,
  updateDelivery,
  deleteDelivery,
};
