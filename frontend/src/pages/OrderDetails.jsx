import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getOrderById } from "../services/orderService";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./OrderDetails.css";

function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await getOrderById(id);
        setOrder(response.data || response);
        setError(null);
      } catch (err) {
        console.error("Error fetching order:", err);
        setError("Failed to load order details.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const handleExportPDF = () => {
    if (!order) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Order Details", 14, 20);

    const orderInfo = [
      ["Order ID", order.order_id],
      ["Customer", order.customer_Name],
      ["Email", order.email],
      ["Contact No", order.contact_No],
      ["Date", formatDate(order.order_Date)],
      ["Type", order.order_type],
      ["Status", order.order_Status],
      ["Subtotal", `$${order.sub_Total?.toFixed(2) || "0.00"}`],
      ["Grand Total", `$${order.grand_Total?.toFixed(2) || "0.00"}`],
    ];

    autoTable(doc, { startY: 30, head: [["Field", "Value"]], body: orderInfo });

    if (order.order_Items?.length > 0) {
      const itemRows = order.order_Items.map((item) => [
        item.product_Name,
        item.size,
        item.color,
        item.quantity,
        `$${item.price.toFixed(2)}`,
      ]);
      doc.text("Order Items", 14, doc.lastAutoTable?.finalY + 10 || 120);
      autoTable(doc, {
        startY: doc.lastAutoTable?.finalY + 15 || 130,
        head: [["Product", "Size", "Color", "Qty", "Price"]],
        body: itemRows,
      });
    }

    doc.save(`Order_${order.order_id}.pdf`);
  };

  if (loading) return <div className="details-loading">Loading order details...</div>;
  if (error) return <div className="details-error">{error}</div>;
  if (!order) return <div className="details-empty">Order not found.</div>;

  return (
    <div className="details-wrapper">
      <div className="details-header">
        <h1 className="details-title">Order Details</h1>
        <div className="details-actions">
          <Link to="/orders" className="details-back-button">
            ← Back to Orders
          </Link>
          <button onClick={handleExportPDF} className="details-export-button">
            Export PDF
          </button>
          <Link to="/orders/create" className="details-create-button">
            ➕ Create New Order
          </Link>
        </div>
      </div>

      <div className="details-card">
        <div className="details-row">
          <span className="details-label">Order ID:</span>
          <span className="details-value">{order.order_id}</span>
        </div>
        <div className="details-row">
          <span className="details-label">Customer:</span>
          <span className="details-value">
            {order.source === "inventory" ? (
              <span className="readonly-field">{order.customer_Name}</span>
            ) : (
              order.customer_Name
            )}
          </span>
        </div>
        <div className="details-row">
          <span className="details-label">Email:</span>
          <span className="details-value">{order.email}</span>
        </div>
        <div className="details-row">
          <span className="details-label">Contact No:</span>
          <span className="details-value">{order.contact_No}</span>
        </div>
        <div className="details-row">
          <span className="details-label">Date:</span>
          <span className="details-value">{formatDate(order.order_Date)}</span>
        </div>
        <div className="details-row">
          <span className="details-label">Type:</span>
          <span className={`details-badge ${order.order_type === "sales_Order" ? "badge-green" : "badge-blue"}`}>
            {order.order_type === "sales_Order" ? "Sales" : "Purchase"}
          </span>
        </div>
        <div className="details-row">
          <span className="details-label">Status:</span>
          <span className={`details-badge ${order.order_Status}`}>
            {order.order_Status}
          </span>
        </div>

        <div className="details-section">
          <h2 className="details-subtitle">Delivery Address</h2>
          <p className="details-address">
            {order.delivery_Address?.street}, {order.delivery_Address?.city},{" "}
            {order.delivery_Address?.district}
          </p>
        </div>

        <div className="details-section">
          <h2 className="details-subtitle">Order Items</h2>
          {order.order_Items?.length > 0 ? (
            <table className="details-items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Size</th>
                  <th>Color</th>
                  <th>Qty</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {order.order_Items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.product_Name}</td>
                    <td>{item.size}</td>
                    <td>{item.color}</td>
                    <td>{item.quantity}</td>
                    <td>${item.price.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No items in this order.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderDetails;
