import React from "react";
import { NavLink } from "react-router-dom";
import "./SupplierNav.css";

export default function SupplierNav() {
  return (
    <aside className="supplier-sidebar">
  <div className="logo">MAStock900</div>
  <ul>
    <li>
      <NavLink to="/Suppliers" className={({ isActive }) => (isActive ? "active" : "")}>
        Dashboard
      </NavLink>
    </li>
    <li>
      <NavLink to="/getAll" className={({ isActive }) => (isActive ? "active" : "")}>
        Get All Suppliers
      </NavLink>
    </li>
    <li>
      <NavLink to="/add" className={({ isActive }) => (isActive ? "active" : "")}>
        Add Supplier
      </NavLink>
    </li>
    <li>
      <NavLink to="/system-home" className={({ isActive }) => (isActive ? "active" : "")}>
        Back to Main Dashboard
      </NavLink>
    </li>
  </ul>
</aside>

  );
}
