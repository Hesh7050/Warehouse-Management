import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAllOrders, deleteOrder } from "../services/orderService";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import "./OrderManagement.css";
import OrderSidebar from "../components/OrderSidebar"; // 👈 new sidebar

function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  // Fetch orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getAllOrders();
      setOrders(response.orders || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Delete order
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    try {
      await deleteOrder(id);
      fetchOrders();
    } catch (err) {
      console.error("Error deleting order:", err);
      setError("Failed to delete order. Please try again.");
    }
  };

  // Send to Delivery
  const handleSendToDelivery = async (order) => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/deliveries/sendFromOrder",
        { orderId: order._id }
      );
      alert(`✅ Delivery created! ID: ${res.data.delivery.deliveryId}`);
      fetchOrders();
    } catch (err) {
      console.error("Send to Delivery failed:", err.response?.data || err.message);
      alert("❌ Failed to send order to Delivery");
    }
  };

  // Format date
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  // Filters & Counts
  const filteredOrders = orders
    .filter((order) => {
      if (filter === "inventory") return order.order_type === "inventory_Order";
      if (filter === "all") return order.order_type !== "inventory_Order";
      return true;
    })
    .filter(
      (order) =>
        order.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.order_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.order_Status.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const totalOrders = orders.length;
  const salesOrders = orders.filter((o) => o.order_type === "sales_Order").length;
  const purchaseOrders = orders.filter((o) => o.order_type === "purchase_Order").length;
  const deliveredOrders = orders.filter((o) => o.order_Status === "DELIVERED").length;
  const pendingOrders = orders.filter((o) => o.order_Status === "PENDING").length;

  // Charts
  const pieData = [
    { name: "Delivered", value: deliveredOrders },
    { name: "Pending", value: pendingOrders },
  ];
  const pieColors = ["#16a34a", "#f59e0b"];

  const lineData = orders.map((o) => ({
    date: new Date(o.order_Date).toLocaleString("default", { month: "short" }),
    total: o.sub_Total,
  }));

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="order-layout">
      {/* Sidebar */}
      <OrderSidebar />

      {/* Dashboard Content */}
      <main className="order-content">
        {/* Header */}
        <div className="order-header">
          <div>
            <h1 className="order-title">Order Management</h1>
            <p className="order-subtitle">
              Monitor, track, and manage all orders in one place
            </p>
          </div>
          <Link to="/orders/create" className="btn-create">
            ➕ Create New Order
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="kpi-grid">
          <div className="kpi-card card-blue">
            <p className="kpi-label">Total Orders</p>
            <h2 className="kpi-value">{totalOrders}</h2>
          </div>
          <div className="kpi-card card-green">
            <p className="kpi-label">Sales Orders</p>
            <h2 className="kpi-value">{salesOrders}</h2>
          </div>
          <div className="kpi-card card-indigo">
            <p className="kpi-label">Purchase Orders</p>
            <h2 className="kpi-value">{purchaseOrders}</h2>
          </div>
          <div className="kpi-card card-yellow">
            <p className="kpi-label">Pending</p>
            <h2 className="kpi-value">{pendingOrders}</h2>
          </div>
          <div className="kpi-card card-purple">
            <p className="kpi-label">Delivered</p>
            <h2 className="kpi-value">{deliveredOrders}</h2>
          </div>
        </div>

        {/* Charts */}
        <div className="chart-grid">
          <div className="chart-card">
            <h3 className="chart-title">Order Status Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3 className="chart-title">Orders Over Time</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-buttons">
          <button
            className={filter === "all" ? "btn-filter active all" : "btn-filter"}
            onClick={() => setFilter("all")}
          >
            All Orders
          </button>
          <button
            className={filter === "inventory" ? "btn-filter active inventory" : "btn-filter"}
            onClick={() => setFilter("inventory")}
          >
            Inventory Orders
          </button>
        </div>

        {/* Search */}
        <div className="search-bar">
          <input
            type="text"
            placeholder="🔍 Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        {error && <div className="error-box">{error}</div>}

        {/* Orders Table */}
        {filteredOrders.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-title">No Orders Found</h3>
            <Link to="/orders/create" className="btn-create-small">
              ➕ Create First Order
            </Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="order-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td>{order.order_id}</td>
                    <td>{order.customer_Name}</td>
                    <td>{formatDate(order.order_Date)}</td>
                    <td>
                      <span
                        className={`badge ${
                          order.order_type === "inventory_Order"
                            ? "badge-orange"
                            : "badge-green"
                        }`}
                      >
                        {order.order_type === "inventory_Order"
                          ? "Inventory"
                          : "Regular"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          order.order_Status === "CONFIRMED"
                            ? "badge-yellow"
                            : order.order_Status === "PROCESSING"
                            ? "badge-blue"
                            : order.order_Status === "SUCCESSFUL"
                            ? "badge-green"
                            : "badge-purple"
                        }`}
                      >
                        {order.order_Status}
                      </span>
                    </td>
                    <td>${order.sub_Total.toFixed(2)}</td>
                    <td>
                      <div className="action-buttons">
                        <Link to={`/orders/${order._id}`} className="btn-view">
                          View
                        </Link>
                        {order.order_type !== "inventory_Order" && (
                          <>
                            <Link to={`/orders/edit/${order._id}`} className="btn-edit">
                              Edit
                            </Link>
                            <button
                              onClick={() => handleDelete(order._id)}
                              className="btn-delete"
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {order.order_Status === "SUCCESSFUL" && (
                          <button
                            className="btn-send"
                            onClick={() => handleSendToDelivery(order)}
                          >
                            Send to Delivery
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default OrderManagement;
