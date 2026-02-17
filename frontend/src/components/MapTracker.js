import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import marker2x from "leaflet/dist/images/marker-icon-2x.png";
import marker1x from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";

import { fetchTrackingHistory, postLocation } from "../api";
import districtCoords from "../districtCoords"; // 👈 import full list

const DefaultIcon = L.icon({
  iconUrl: marker1x,
  iconRetinaUrl: marker2x,
  shadowUrl: shadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function MapTracker() {
  const { deliveryId } = useParams();
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const pathRef = useRef(null);
  const containerRef = useRef(null);

  const [lastUpdate, setLastUpdate] = useState(null);
  const [lastCoord, setLastCoord] = useState(null);
  const [district, setDistrict] = useState("");
  const [sending, setSending] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const simInterval = useRef(null);

  async function loadData() {
    if (!deliveryId) return;
    try {
      const { data } = await fetchTrackingHistory(deliveryId);
      if (!data || data.length === 0) return;

      const coords = data.map((e) => [e.location.lat, e.location.lng]);
      if (pathRef.current) pathRef.current.setLatLngs(coords);
      if (markerRef.current) markerRef.current.setLatLng(coords[coords.length - 1]);

      if (coords.length > 1) {
        mapRef.current.fitBounds(pathRef.current.getBounds(), { padding: [30, 30] });
      } else {
        mapRef.current.setView(coords[0], 14);
      }

      setLastCoord(coords[coords.length - 1]);
      setLastUpdate(new Date(data[data.length - 1].at).toLocaleString());
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  }

  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map(containerRef.current).setView([6.9271, 79.8612], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const path = L.polyline([], { color: "blue", weight: 4 }).addTo(map);
    const marker = L.marker([6.9271, 79.8612]).addTo(map);

    mapRef.current = map;
    markerRef.current = marker;
    pathRef.current = path;
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, [deliveryId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!district) return alert("Please select a district");

    const coords = districtCoords[district];
    try {
      setSending(true);
      await postLocation(deliveryId, coords);
      setDistrict("");
      loadData();
    } catch (err) {
      console.error("Failed to post location", err);
      alert("Failed to update location");
    } finally {
      setSending(false);
    }
  }

  function startSimulation() {
    if (simulating) return;
    setSimulating(true);

    simInterval.current = setInterval(async () => {
      try {
        const base = lastCoord || [6.9271, 79.8612];
        const offsetLat = (Math.random() - 0.5) * 0.02;
        const offsetLng = (Math.random() - 0.5) * 0.02;

        const newLat = base[0] + offsetLat;
        const newLng = base[1] + offsetLng;

        await postLocation(deliveryId, { lat: newLat, lng: newLng });
        loadData();
      } catch (err) {
        console.error("Simulation failed", err);
      }
    }, 4000);
  }

  function stopSimulation() {
    setSimulating(false);
    if (simInterval.current) clearInterval(simInterval.current);
  }

  return (
    <div>
      <h3>Tracking Map {deliveryId && `(${deliveryId})`}</h3>
      <div ref={containerRef} style={{ height: "400px", width: "100%", marginBottom: "16px" }} />
      {lastUpdate && <p>Last update: {lastUpdate}</p>}

      {/* District-based location update */}
      <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
        <h4>Update Location by District</h4>
        <select
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          style={{ padding: "6px", border: "1px solid #ccc", borderRadius: "4px", marginRight: "8px" }}
        >
          <option value="">-- Select District --</option>
          {Object.keys(districtCoords).map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={sending}
          style={{
            padding: "6px 12px",
            background: sending ? "#aaa" : "#2563EB",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: sending ? "not-allowed" : "pointer",
          }}
        >
          {sending ? "Updating…" : "Set Location"}
        </button>
      </form>

      {/* Simulation controls */}
      <div style={{ marginTop: 20 }}>
        <h4>Simulate Movement</h4>
        {!simulating ? (
          <button
            onClick={startSimulation}
            style={{ padding: "8px 12px", background: "#16A34A", color: "#fff", border: "none", borderRadius: "4px" }}
          >
            ▶ Start Simulation
          </button>
        ) : (
          <button
            onClick={stopSimulation}
            style={{ padding: "8px 12px", background: "#DC2626", color: "#fff", border: "none", borderRadius: "4px" }}
          >
            ■ Stop Simulation
          </button>
        )}
      </div>
    </div>
  );
}
