// src/Components/Home/DELIVERY/delivery.js
import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { CSVLink } from "react-csv";
import { fetchDeliveries, deleteDelivery } from "../../../api";
import { FaEdit, FaTrash, FaMapMarkerAlt, FaUserCheck } from "react-icons/fa";
import "./delivery.css";

export default function DeliveryTable() {
  const [allDeliveries, setAllDeliveries] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const location = useLocation(); // 👈 get state from navigate
  const reportRef = useRef(null);

  // 👇 prefill if coming from ViewDelivery
  const orderPrefill = location.state?.order;

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const { data } = await fetchDeliveries();
        const list = Array.isArray(data) ? data : data.deliveries || [];
        setAllDeliveries(list);
        setDeliveries(list);
        setError("");
      } catch (err) {
        setError(err?.response?.data?.message || err.message || "Failed to fetch deliveries");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const runSearch = () => {
    const query = q.trim().toLowerCase();
    if (!query) return setDeliveries(allDeliveries);
    const filtered = allDeliveries.filter((d) =>
      JSON.stringify(d).toLowerCase().includes(query)
    );
    setDeliveries(filtered);
  };

  const downloadPdf = async () => {
    if (!reportRef.current || !deliveries.length) return;
    const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("l", "mm", "a4");
    const imgW = pdf.internal.pageSize.getWidth();
    const imgH = (canvas.height * imgW) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, imgW, imgH);
    pdf.save("Delivery_Report.pdf");
  };

  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : "-");

  const statusBadge = (status) => {
    const map = {
      Pending: "badge yellow",
      Dispatched: "badge gray",
      "In Transit": "badge blue",
      Delivered: "badge green",
      Cancelled: "badge red",
    };
    return <span className={map[status] || "badge gray"}>{status}</span>;
  };

  const paymentBadge = (status) => (
    <span className={status === "Paid" ? "badge green" : "badge red"}>
      {status || "Unpaid"}
    </span>
  );

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this delivery?")) return;
    try {
      await deleteDelivery(id);
      setDeliveries((prev) => prev.filter((d) => d._id !== id && d.deliveryId !== id));
      setAllDeliveries((prev) => prev.filter((d) => d._id !== id && d.deliveryId !== id));
    } catch (err) {
      alert(err?.response?.data?.error || err.message || "Failed to delete delivery");
    }
  };

  return (
    <div className="page-container">
      <h1>📦 Deliveries</h1>

      {/* Prefill info from ViewDelivery */}
      {orderPrefill && (
        <div className="prefill-box">
          <h3>Prefilled Order for New Delivery</h3>
          <p><b>Order ID:</b> {orderPrefill.orderId}</p>
          <p><b>Receiver:</b> {orderPrefill.receiverName}</p>
          <p><b>Address:</b> {orderPrefill.receiverAddress}</p>
          <p><b>Items:</b> {orderPrefill.itemDescription}</p>
        </div>
      )}

      <div className="controls">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by Delivery ID, Receiver..."
          onKeyDown={(e) => e.key === "Enter" && runSearch()}
        />
        <button className="btn-green" onClick={runSearch}>Search</button>
        {q && <button className="btn-light" onClick={() => { setQ(""); setDeliveries(allDeliveries); }}>Clear</button>}
        <button className="btn-blue" onClick={() => navigate("/delivery/add", { state: { order: orderPrefill } })}>
          + Add Delivery
        </button>
        <button className="btn-dark" onClick={downloadPdf} disabled={!deliveries.length}>Export PDF</button>
        <CSVLink data={deliveries} filename="Deliveries.csv" className="btn-dark" target="_blank">Export CSV</CSVLink>
      </div>

      <div ref={reportRef} className="deliv-table-wrapper">
        <table className="deliv-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Delivery ID</th>
              <th>Order ID</th>
              <th>Receiver</th>
              <th>Address</th>
              <th>Item Description</th>
              <th>Qty</th>
              <th>Weight</th>
              <th>Date</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {deliveries.length ? (
              deliveries.map((d, i) => (
                <tr key={d._id || i}>
                  <td>{i + 1}</td>
                  <td>{d.deliveryId || "-"}</td>
                  <td>{d.orderId || "-"}</td>
                  <td>{d.receiverName || "-"}</td>
                  <td>{d.receiverAddress || "-"}</td>
                  <td>{d.itemDescription || "-"}</td>
                  <td>{d.quantity ?? "-"}</td>
                  <td>{d.weight ?? "-"}</td>
                  <td>{fmtDate(d.deliveryDate)}</td>
                  <td>{statusBadge(d.status)}</td>
                  <td>{paymentBadge(d.paymentStatus)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-orange"
                        onClick={() => navigate("/drivers/add", { state: { deliveryId: d.deliveryId } })}
                      >
                        <FaUserCheck /> Assign
                      </button>
                      <button className="btn-blue" onClick={() => navigate(`/delivery/${d._id}/edit`)}>
                        <FaEdit /> Edit
                      </button>
                      <button className="btn-red" onClick={() => handleDelete(d._id || d.deliveryId)}>
                        <FaTrash /> Delete
                      </button>
                      <button className="btn-green" onClick={() => navigate(`/delivery/${d._id}/tracking`)}>
                        <FaMapMarkerAlt /> Track
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="12" style={{ textAlign: "center" }}>No deliveries found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
