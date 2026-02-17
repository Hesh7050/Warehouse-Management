import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./updateDelivery.css";

export default function UpdateDelivery() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    deliveryId: "",   // read-only
    orderId: "",
    receiverName: "",
    receiverAddress: "",
    receiverPhone: "",
    itemDescription: "",
    quantity: 1,
    weight: "",
    deliveryDate: "",
    status: "Pending",
    paymentStatus: "Unpaid",
  });

  const [message, setMessage] = useState("");

  // ✅ Load delivery by ID when component mounts
  useEffect(() => {
    const fetchDelivery = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/Deliveries/${id}`);
        if (res.data) {
          // Convert deliveryDate to yyyy-mm-dd for <input type="date" />
          const date = res.data.deliveryDate
            ? new Date(res.data.deliveryDate).toISOString().split("T")[0]
            : "";
          setForm({ ...res.data, deliveryDate: date });
        }
      } catch (err) {
        console.error("Error fetching delivery:", err);
        setMessage("❌ Failed to load delivery");
      }
    };
    fetchDelivery();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Update delivery (excluding deliveryId)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        orderId: form.orderId,
        receiverName: form.receiverName,
        receiverAddress: form.receiverAddress,
        receiverPhone: form.receiverPhone,
        itemDescription: form.itemDescription,
        quantity: form.quantity,
        weight: form.weight,
        deliveryDate: form.deliveryDate ? new Date(form.deliveryDate) : null,
        status: form.status,
        paymentStatus: form.paymentStatus,
      };

      await axios.put(`http://localhost:5000/Deliveries/${id}`, payload);

      setMessage("✅ Delivery updated successfully");
      navigate("/delivery"); // go back to list after update
    } catch (err) {
      console.error("Error updating delivery:", err.response?.data || err.message);
      setMessage("❌ Failed to update delivery");
    }
  };

  return (
    <div className="update-delivery-form">
      <h2> Update Delivery</h2>
      <form onSubmit={handleSubmit}>
        {/* Delivery ID (read-only) */}
        <div>
          <label>Delivery ID</label>
          <input type="text" name="deliveryId" value={form.deliveryId} readOnly />
        </div>

        <div>
          <label>Order ID</label>
          <input
            name="orderId"
            value={form.orderId}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Receiver Name</label>
          <input
            name="receiverName"
            value={form.receiverName}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Receiver Address</label>
          <input
            name="receiverAddress"
            value={form.receiverAddress}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Receiver Phone</label>
          <input
            name="receiverPhone"
            value={form.receiverPhone}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Item Description</label>
          <input
            name="itemDescription"
            value={form.itemDescription}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Quantity</label>
          <input
            type="number"
            name="quantity"
            value={form.quantity}
            onChange={handleChange}
            min="1"
          />
        </div>

        <div>
          <label>Weight</label>
          <input
            type="number"
            name="weight"
            value={form.weight}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Delivery Date</label>
          <input
            type="date"
            name="deliveryDate"
            value={form.deliveryDate}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Status</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="Pending">Pending</option>
            <option value="Dispatched">Dispatched</option>
            <option value="In Transit">In Transit</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <label>Payment Status</label>
          <select
            name="paymentStatus"
            value={form.paymentStatus}
            onChange={handleChange}
          >
            <option value="Unpaid">Unpaid</option>
            <option value="Paid">Paid</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>

        <button type="submit">Update</button>
        <button type="button" onClick={() => navigate("/delivery")}>
          Cancel
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}
