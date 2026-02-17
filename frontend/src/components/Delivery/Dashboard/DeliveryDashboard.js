import React, { useEffect, useMemo, useState } from "react";
import { fetchDeliveries } from "../../../api";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { FaTruck, FaClock, FaShippingFast, FaCheckCircle } from "react-icons/fa";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Link } from "react-router-dom";
import L from "leaflet";
import DISTRICT_COORDS from "../../../districtCoords";
import DeliveryNav from "../../DeliveryNav/DeliveryNav";
import "./deliveryDashboard.css";

const ICONS = {
  Delivered: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  "In Transit": "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  Pending: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png",
  default: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png",
};
const SHADOW = "https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png";

function iconForStatus(status) {
  const url = ICONS[status] || ICONS.default;
  return L.icon({
    iconUrl: url,
    iconRetinaUrl: url,
    shadowUrl: SHADOW,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });
}

function MapFocus({ delivery }) {
  const map = useMap();
  if (delivery?.receiverAddress) {
    const key =
      delivery.receiverAddress.charAt(0).toUpperCase() +
      delivery.receiverAddress.slice(1).toLowerCase();
    const coords = DISTRICT_COORDS[key];
    if (coords) map.setView([coords.lat, coords.lng], 10);
  }
  return null;
}

export default function DeliveryDashboard() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);

  // Load deliveries
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const { data } = await fetchDeliveries();
        setDeliveries(Array.isArray(data?.deliveries) ? data.deliveries : []);
      } catch (e) {
        console.error("Failed to fetch deliveries:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // KPI counts
  const total = deliveries.length;
  const pending = deliveries.filter((d) => d.status === "Pending").length;
  const inTransit = deliveries.filter((d) => d.status === "In Transit").length;
  const delivered = deliveries.filter((d) => d.status === "Delivered").length;

  // Pie chart
  const pieData = [
    { name: "Pending", value: pending },
    { name: "In Transit", value: inTransit },
    { name: "Delivered", value: delivered },
  ];
  const COLORS = ["#f59e0b", "#3b82f6", "#10b981"];

  // Line chart (deliveries per date)
  const lineData = useMemo(() => {
    const counts = deliveries.reduce((acc, d) => {
      if (!d.deliveryDate) return acc;
      const key = new Date(d.deliveryDate).toLocaleDateString();
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [deliveries]);

  const recent = [...deliveries].slice(-5).reverse();
  const mapCenter = [6.9271, 79.8612];

  return (
    <div className="ddash">
      <DeliveryNav />
      <h1>Delivery Details Dashboard</h1>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-blue">
          <div className="kpi-icon"><FaTruck /></div>
          <div className="kpi-meta"><span>Total Deliveries</span><strong>{total}</strong></div>
        </div>
        <div className="kpi-card kpi-yellow">
          <div className="kpi-icon"><FaClock /></div>
          <div className="kpi-meta"><span>Pending</span><strong>{pending}</strong></div>
        </div>
        <div className="kpi-card kpi-orange">
          <div className="kpi-icon"><FaShippingFast /></div>
          <div className="kpi-meta"><span>In Transit</span><strong>{inTransit}</strong></div>
        </div>
        <div className="kpi-card kpi-green">
          <div className="kpi-icon"><FaCheckCircle /></div>
          <div className="kpi-meta"><span>Delivered</span><strong>{delivered}</strong></div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-box">
          <h3>Status Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-box">
          <h3>Deliveries Over Time</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2563EB" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Report wrapper */}
      <div id="dashboard-report">
        {/* Map */}
        <div className="map-box">
          <h3>Delivery Map</h3>
          <MapContainer center={mapCenter} zoom={8} style={{ height: 420, width: "100%" }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            {deliveries.map((d) => {
              const key =
                d.receiverAddress?.charAt(0).toUpperCase() +
                d.receiverAddress?.slice(1).toLowerCase();
              const coords = DISTRICT_COORDS[key];
              if (!coords) return null;
              return (
                <Marker
                  key={d._id || d.orderId}
                  position={[coords.lat, coords.lng]}
                  icon={iconForStatus(d.status)}
                >
                  <Popup>
                    <b>Order:</b> {d.orderId}<br />
                    Receiver: {d.receiverName}<br />
                    District: {key}<br />
                    Courier: {d.courierName}<br />
                    Status: <span style={{ fontWeight: "bold" }}>{d.status || "Pending"}</span>
                  </Popup>
                </Marker>
              );
            })}
            {selectedDelivery && <MapFocus delivery={selectedDelivery} />}
          </MapContainer>

          <div className="map-legend">
            <span><img src={ICONS.Delivered} alt="Delivered" /> Delivered</span>
            <span><img src={ICONS["In Transit"]} alt="In Transit" /> In Transit</span>
            <span><img src={ICONS.Pending} alt="Pending" /> Pending</span>
          </div>
        </div>

        {/* Recent table */}
        <div className="table-box">
          <h3>Recent Deliveries</h3>
          {loading ? (
            <p>Loading…</p>
          ) : (
            <table className="ddash-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Receiver</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Items</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((d) => (
                  <tr key={d._id || d.orderId}>
                    <td>{d.orderId}</td>
                    <td>{d.receiverName}</td>
                    <td>{d.receiverPhone}</td>
                    <td>{d.receiverAddress}</td>
                    <td>{d.itemDescription}</td>
                    <td>{d.quantity}</td>
                    <td>
                      <span className={`badge ${String(d.status || "Pending").replace(" ", "").toLowerCase()}`}>
                        {d.status || "Pending"}
                      </span>
                    </td>
                    <td>{d.deliveryDate ? new Date(d.deliveryDate).toLocaleDateString() : "-"}</td>
                    <td>
                      <Link to={`/deliveries/view/${d._id}`} className="btn-view">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
                {!recent.length && (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center" }}>
                      No data
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
