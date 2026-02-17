import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createDriver } from "../../api"; // ✅ only createDriver now
import "./drivers.css";
//import "./AddDriver.css";

export default function AddDriver() {
  const navigate = useNavigate();
  const location = useLocation();
  const deliveryId = location.state?.deliveryId; // passed from Assign button

  const [form, setForm] = useState({
    name: "",
    phone: "",
    vehicleType: "Bike",
    vehiclePlate: "",
    licenseNumber: "",
    status: deliveryId ? "On Duty" : "Available",
    assignedDeliveryId: deliveryId || "",
  });

  const [message, setMessage] = useState("");

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await createDriver(form);
      setMessage("✅ Driver added successfully!");
      setTimeout(() => navigate("/drivers"), 1500); // auto redirect after 1.5s
    } catch (ex) {
      setMessage(`❌ ${ex?.response?.data?.error || ex.message}`);
    }
  };

  return (
    <div className="page">
      <h1>➕ Add Driver</h1>
      {message && <p style={{ color: message.startsWith("✅") ? "green" : "red" }}>{message}</p>}

      <form onSubmit={onSubmit} className="form-card">
        <div className="form-grid">
          <input
            name="name"
            placeholder="Driver Name"
            value={form.name}
            onChange={onChange}
            required
          />
          <input
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={onChange}
            required
          />
          <input
            name="vehiclePlate"
            placeholder="Vehicle Plate"
            value={form.vehiclePlate}
            onChange={onChange}
          />
          <input
            name="licenseNumber"
            placeholder="License Number"
            value={form.licenseNumber}
            onChange={onChange}
            required
          />

          <select name="vehicleType" value={form.vehicleType} onChange={onChange}>
            <option>Bike</option>
            <option>Tuk</option>
            <option>Car</option>
            <option>Van</option>
            <option>Truck</option>
            <option>Other</option>
          </select>

          <select name="status" value={form.status} onChange={onChange}>
            <option>Available</option>
            <option>On Duty</option>
            <option>On Leave</option>
            <option>Inactive</option>
          </select>

          {deliveryId && (
            <input
              name="assignedDeliveryId"
              value={form.assignedDeliveryId}
              readOnly
            />
          )}
        </div>

        <div className="form-actions">
          <button className="btn-blue" type="submit">
            💾 Save Driver
          </button>
          <button
            className="btn-light"
            type="button"
            onClick={() => navigate("/drivers")}
          >
            ✖ Cancel
          </button>
        </div>
      </form>
    </div>
  );
}