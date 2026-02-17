import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import "./AddDelivery.css";


export default function AddDelivery() {
  const location = useLocation();
  const prefillOrder = location.state?.order; // 👈 order passed from ViewDelivery

  const [form, setForm] = useState({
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

  const [assignedId, setAssignedId] = useState(null);
  const [message, setMessage] = useState("");

  // Prefill data from order (if available)
  useEffect(() => {
    if (prefillOrder) {
      setForm({
        orderId: prefillOrder.orderId || prefillOrder.order_id || "",
        receiverName: prefillOrder.receiverName || prefillOrder.customer_Name || "",
        receiverAddress:
          prefillOrder.receiverAddress ||
          (prefillOrder.delivery_Address
            ? `${prefillOrder.delivery_Address.street}, ${prefillOrder.delivery_Address.city}, ${prefillOrder.delivery_Address.district}`
            : ""),
        receiverPhone: prefillOrder.receiverPhone || prefillOrder.contact_No || "",
        itemDescription:
          prefillOrder.itemDescription ||
          (prefillOrder.order_Items
            ? prefillOrder.order_Items.map((i) => `${i.product_Name} (${i.quantity})`).join(", ")
            : ""),
        quantity:
          prefillOrder.quantity ||
          (prefillOrder.order_Items
            ? prefillOrder.order_Items.reduce((sum, i) => sum + i.quantity, 0)
            : 1),
        weight: "",
        deliveryDate: "",
        status: "Pending",
        paymentStatus: "Unpaid",
      });
    }
  }, [prefillOrder]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        deliveryDate: form.deliveryDate ? new Date(form.deliveryDate) : new Date(),
      };

      // ✅ correct endpoint
      const res = await axios.post("http://localhost:5000/api/deliveries", payload);

      if (res.data?.delivery?.deliveryId) {
        setAssignedId(res.data.delivery.deliveryId);
      }

      setMessage("✅ Delivery created successfully");

      setForm({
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
    } catch (err) {
      console.error("Error creating delivery:", err.response?.data || err.message);
      setMessage("❌ Failed to create delivery");
    }
  };

  return (
    <div className="add-delivery-form">
 
      <h2>Add Delivery</h2>
      <form onSubmit={handleSubmit}>
        {assignedId && (
          <div>
            <label>Delivery ID</label>
            <input type="text" value={assignedId} readOnly />
          </div>
        )}

        <div>
          <label>Order ID</label>
          <input
            name="orderId"
            value={form.orderId}
            onChange={handleChange}
            required
            readOnly // 👈 prevent editing
          />
        </div>

        <div>
          <label>Receiver Name</label>
          <input
            name="receiverName"
            value={form.receiverName}
            onChange={handleChange}
            required
            readOnly
          />
        </div>

        <div>
          <label>Receiver Address</label>
          <input
            name="receiverAddress"
            value={form.receiverAddress}
            onChange={handleChange}
            required
            readOnly
          />
        </div>

        <div>
          <label>Receiver Phone</label>
          <input
            name="receiverPhone"
            value={form.receiverPhone}
            onChange={handleChange}
            required
            readOnly
          />
        </div>

        <div>
          <label>Item Description</label>
          <input
            name="itemDescription"
            value={form.itemDescription}
            onChange={handleChange}
            readOnly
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
            readOnly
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

        <button type="submit">Add Delivery</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}
