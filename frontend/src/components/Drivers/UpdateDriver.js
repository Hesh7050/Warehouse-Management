import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getDriver, updateDriver } from "../../api";
import "./drivers.css";

const VEHICLES = ["Bike", "Tuk", "Car", "Van", "Truck", "Other"];
const STATUSES = ["Available", "On Duty", "On Leave", "Inactive"];

export default function UpdateDriver() {
  const { id } = useParams(); // accepts driverId or _id
  const [form, setForm] = useState(null);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getDriver(id);
        setForm(data?.driver || null);
      } catch (ex) {
        setErr(ex?.response?.data?.error || ex.message);
      }
    })();
  }, [id]);

  if (!form) return <div className="page"><h1>Edit Driver</h1>{err ? <p style={{color:"red"}}>{err}</p> : <p>Loading…</p>}</div>;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await updateDriver(id, {
        driverId: form.driverId,
        name: form.name,
        phone: form.phone,
        vehicleType: form.vehicleType,
        vehiclePlate: form.vehiclePlate,
        licenseNumber: form.licenseNumber,
        status: form.status,
      });
      navigate("/drivers");
    } catch (ex) {
      setErr(ex?.response?.data?.error || ex.message);
    }
  };

  return (
    <div className="page">
      <h1>Edit Driver</h1>
      {err && <p style={{color:"red"}}>{err}</p>}
      <form onSubmit={submit} className="form-card">
        <div className="form-grid">
          <input name="driverId" value={form.driverId || ""} onChange={onChange} required />
          <input name="name" value={form.name || ""} onChange={onChange} required />
          <input name="phone" value={form.phone || ""} onChange={onChange} required />
          <select name="vehicleType" value={form.vehicleType || "Bike"} onChange={onChange}>
            {VEHICLES.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
          <input name="vehiclePlate" value={form.vehiclePlate || ""} onChange={onChange} />
          <input name="licenseNumber" value={form.licenseNumber || ""} onChange={onChange} required />
          <select name="status" value={form.status || "Available"} onChange={onChange} required>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-actions">
          <button className="btn-blue" type="submit">Update</button>
          <button className="btn-light" type="button" onClick={() => navigate("/drivers")}>Cancel</button>
        </div>
      </form>
    </div>
  );
}