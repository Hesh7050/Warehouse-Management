import React from "react";
import { NavLink } from "react-router-dom";
import "./ReturnsNav.css";

export default function ReturnsNav() {
  return (
    <aside className="returns-sidebar">
      <div className="logo">MAStock900</div>
      <ul>
        <li>
          <NavLink
            to="/returns"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Returns Dashboard
          </NavLink>
        </li>
        
        <li className="nav-section">
          <span className="section-title">Create Returns</span>
        </li>
        <li>
          <NavLink
            to="/returns/inbound/add"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Inbound Return
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/returns/storage/add"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Storage Damage
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/returns/outbound/add"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Customer Return
          </NavLink>
        </li>
        
        <li className="nav-section">
          <span className="section-title">Reports</span>
        </li>
        <li>
          <NavLink
            to="/returns/reports"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Financial Reports
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/returns/suppliers"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Supplier Performance
          </NavLink>
        </li>
        
        <li className="nav-section">
          <span className="section-title">Legacy</span>
        </li>
        
        <li>
          <NavLink
            to="/system-home"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Back to Main Dashboard
          </NavLink>
        </li>
      </ul>
    </aside>
  );
}
