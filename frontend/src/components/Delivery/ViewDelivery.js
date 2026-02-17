// src/components/Delivery/ViewDelivery.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";


export default function ViewDelivery() {
  const { id } = useParams(); // delivery/order _id from route
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDelivery = async () => {
      try {
        const res = await axios.get(`/api/deliveries/${id}`);
        setDelivery(res.data);
      } catch (err) {
        console.error("Error fetching delivery:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDelivery();
  }, [id]);

  if (loading) return <p>Loading delivery details...</p>;
  if (!delivery) return <p>No delivery found.</p>;

  return (
    <div className="ddash">
      <h1>Order Delivery Details</h1>

      <div className="table-box">
        <p><b>Order ID:</b> {delivery.orderId}</p>
        <p><b>Receiver:</b> {delivery.receiverName}</p>
        <p><b>Phone:</b> {delivery.receiverPhone}</p>
        <p><b>Address:</b> {delivery.receiverAddress}</p>
        <p><b>Items:</b> {delivery.itemDescription}</p>
        <p><b>Quantity:</b> {delivery.quantity}</p>
        <p><b>Status:</b> {delivery.status}</p>
        <p><b>Date:</b> {delivery.deliveryDate ? new Date(delivery.deliveryDate).toLocaleDateString() : "-"}</p>

        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
          {/* Back to dashboard */}
          <Link to="/dashboard" className="btn-close">
            ← Back to Dashboard
          </Link>

          {/* Add Delivery → pass order data via navigate state */}
          <button
            className="btn-green"
            onClick={() =>
              navigate("/delivery/add", { state: { order: delivery } })
            }
          >
            + Add Delivery
          </button>
        </div>
      </div>
    </div>
  );
}
