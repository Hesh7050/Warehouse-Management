import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listDrivers, deleteDriver } from "../../api";
import { FaEdit, FaTrash, FaEye } from "react-icons/fa";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./drivers.css";

export default function Drivers() {
  const [all, setAll] = useState([]);
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();
  const reportRef = useRef(null); // ✅ for PDF export

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data } = await listDrivers();
      const list = Array.isArray(data?.drivers) ? data.drivers : [];
      setAll(list);
      setRows(list);
      setErr("");
    } catch (e) {
      setErr(e?.response?.data?.error || e.message || "Failed to load drivers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // KPIs
  const total = rows.length;
  const available = rows.filter((d) => d.status === "Available").length;
  const onDuty = rows.filter((d) => d.status === "On Duty").length;
  const onLeave = rows.filter((d) => d.status === "On Leave").length;

  const onSearch = () => {
    const query = q.trim().toLowerCase();
    if (!query) {
      setRows(all);
      return;
    }
    setRows(
      all.filter((d) => {
        const hay = [
          d.driverId,
          d.name,
          d.phone,
          d.vehicleType,
          d.vehiclePlate,
          d.status,
          d.licenseNo,
        ]
          .map((v) => (v ? String(v).toLowerCase() : ""))
          .join(" ");
        return hay.includes(query);
      })
    );
  };

  const onDelete = async (row) => {
    const id = row.driverId || row._id;
    if (!window.confirm("Delete this driver?")) return;
    try {
      await deleteDriver(id);
      setAll((prev) => prev.filter((d) => (d.driverId || d._id) !== id));
      setRows((prev) => prev.filter((d) => (d.driverId || d._id) !== id));
    } catch (e) {
      alert(e?.response?.data?.error || e.message || "Delete failed");
    }
  };

  // ✅ Export PDF
  const exportPdf = async () => {
    if (!reportRef.current || !rows.length) return;
    const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("l", "mm", "a4");
    const imgW = pdf.internal.pageSize.getWidth();
    const imgH = (canvas.height * imgW) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, imgW, imgH);
    pdf.save("Drivers_Report.pdf");
  };

  // Table JSX
  const table = useMemo(
    () => (
      <div ref={reportRef} className="tablewrap">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Driver ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Vehicle</th>
              <th>Plate</th>
              <th>Status</th>
              <th>Done</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d, i) => (
              <tr key={d._id || d.driverId}>
                <td>{i + 1}</td>
                <td>{d.driverId}</td>
                <td>{d.name}</td>
                <td>{d.phone}</td>
                <td>{d.vehicleType || "-"}</td>
                <td>{d.vehiclePlate || "-"}</td>
                <td>{d.status}</td>
                <td>{d.completedDeliveries ?? 0}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="row-btn edit"
                      onClick={() => navigate(`/drivers/${d.driverId || d._id}/edit`)}
                    >
                      <FaEdit /> Edit
                    </button>
                    <button className="row-btn del" onClick={() => onDelete(d)}>
                      <FaTrash /> Delete
                    </button>
                    <button
                      className="row-btn view"
                      onClick={() => alert(JSON.stringify(d, null, 2))}
                    >
                      <FaEye /> View
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", padding: 14 }}>
                  No drivers.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    ),
    [rows, navigate]
  );

  return (
    <div className="page">
      <h1>🚛 Drivers</h1>

      {/* KPI Cards */}
      <div className="kpis">
        <div className="kpi total">
          <span className="icon">👥</span>
          <h3>Total Drivers</h3>
          <div className="num">{total}</div>
        </div>
        <div className="kpi available">
          <span className="icon">✅</span>
          <h3>Available</h3>
          <div className="num">{available}</div>
        </div>
        <div className="kpi duty">
          <span className="icon">🚚</span>
          <h3>On Duty</h3>
          <div className="num">{onDuty}</div>
        </div>
        <div className="kpi leave">
          <span className="icon">🛑</span>
          <h3>On Leave</h3>
          <div className="num">{onLeave}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="controls">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by ID, name, phone, vehicle, plate, status…"
          onKeyDown={(e) => e.key === "Enter" && onSearch()}
        />
        <button className="btn-green" onClick={onSearch}>
          Search
        </button>
        
        <button className="btn-blue" onClick={() => navigate("/drivers/add")}>
          + Add Driver
        </button>
        {/* ✅ Export PDF button */}
        <button className="btn-dark" onClick={exportPdf} disabled={!rows.length}>
          Export PDF
        </button>
      </div>

      {loading && <p>Loading…</p>}
      {err && <p style={{ color: "red" }}>{err}</p>}

      {table}
    </div>
  );
}
