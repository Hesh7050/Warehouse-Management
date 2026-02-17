const mongoose = require("mongoose");
const Counter = require("./Counter"); // import counter model
const Schema = mongoose.Schema;

const DeliverSchema = new Schema(
  {
    deliveryId: {
      type: String,
      unique: true,
    },
    // 👇 Store ORD-XXXX instead of Mongo _id
    orderId: { type: String, required: true },

    receiverName: { type: String, required: true },
    receiverAddress: { type: String, required: true },
    receiverPhone: { type: String, required: true },

    // ❌ Removed courierName and courierPhone
    itemDescription: { type: String },
    quantity: { type: Number, default: 1 },
    weight: { type: Number },

    deliveryDate: { type: Date, required: true },

    status: {
      type: String,
      enum: ["Pending", "Dispatched", "In Transit", "Delivered", "Cancelled"],
      default: "Pending",
    },
    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Paid", "Refunded"],
      default: "Unpaid",
    },
    currentLocation: { lat: Number, lng: Number },
    lastUpdateAt: { type: Date },
  },
  { timestamps: true }
);

// 🔹 Auto-generate unique sequential deliveryId
DeliverSchema.pre("save", async function (next) {
  if (this.deliveryId) return next(); // skip if already set

  try {
    const counter = await Counter.findByIdAndUpdate(
      { _id: "deliveryId" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    const nextNum = counter.seq;
    this.deliveryId = `DEL-${String(nextNum).padStart(3, "0")}`;
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("DeliverModel", DeliverSchema);
