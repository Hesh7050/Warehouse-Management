// src/Components/DisplayDelivery/DisplayDelivery.js
import React from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:5000/Deliveries";

function DisplayDelivery({ delivery, onDeleted }) {
  if (!delivery) return null;

  // use deliveryId for display, fallback to _id
  const delId = delivery.deliveryId || delivery._id;

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this delivery?")) return;
    try {
      await axios.delete(`${BASE}/${delId}`);
      alert("Delivery deleted");
      if (onDeleted) onDeleted(delId);
    } catch (err) {
      console.error("Delete failed:", err.response?.data || err.message);
      alert(err.response?.data?.error || "Failed to delete delivery");
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
      <h3>Delivery ID: {delivery.deliveryId}</h3>
      <p>System ID: {delivery._id}</p> {/* 👈 shown the same as other details */}

      <p>Order ID: {delivery.orderId}</p>
      <p>Receiver Name: {delivery.receiverName}</p>
      <p>Receiver Address: {delivery.receiverAddress}</p>
      <p>Receiver Phone: {delivery.receiverPhone}</p>
      <p>Courier Name: {delivery.courierName}</p>
      <p>Courier Phone: {delivery.courierPhone}</p>
      <p>Item Description: {delivery.itemDescription}</p>
      <p>Quantity: {delivery.quantity}</p>
      <p>Weight: {delivery.weight}</p>
      <p>
        Delivery Date:{" "}
        {delivery.deliveryDate
          ? new Date(delivery.deliveryDate).toLocaleDateString()
          : "N/A"}
      </p>
      <p>Payment Status: {delivery.paymentStatus}</p>
      <p>Status: {delivery.status}</p>

      {/* Update button */}
      <Link to={`/delivery/${delId}/edit`}>
        <button>Update</button>
      </Link>

      {/* Delete button */}
      <button
        onClick={handleDelete}
        style={{ marginLeft: 8, background: "red", color: "white" }}
      >
        Delete
      </button>
    </div>
  );
}

export default DisplayDelivery;
