const mongoose = require("mongoose");

const STATUS = ["Available", "On Duty", "On Leave", "Inactive"];
const VEHICLES = ["Bike", "Tuk", "Car", "Van", "Truck", "Other"];

const DriverSchema = new mongoose.Schema(
  {
    driverId: { type: String, unique: true, trim: true }, // auto-generated
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    vehicleType: { type: String, enum: VEHICLES, default: "Bike" },
    vehiclePlate: { type: String, trim: true },
    licenseNumber: { type: String, required: true, unique: true, trim: true },
    status: { type: String, enum: STATUS, default: "Available" },

    // linked delivery
    assignedDeliveryId: { type: String, sparse: true },
  },
  { timestamps: true }
);

// helper to parse last number
function parseNum(id = "") {
  const m = id.match(/\d+$/);
  return m ? parseInt(m[0], 10) : 0;
}

// auto-generate driverId
DriverSchema.pre("save", async function (next) {
  if (this.driverId) return next();

  try {
    const last = await this.constructor
      .findOne({ driverId: { $exists: true } })
      .sort({ createdAt: -1, _id: -1 })
      .select("driverId")
      .lean();

    const nextNum = (last ? parseNum(last.driverId) : 0) + 1;
    this.driverId = `DRV-${String(nextNum).padStart(3, "0")}`;
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("Driver", DriverSchema);
