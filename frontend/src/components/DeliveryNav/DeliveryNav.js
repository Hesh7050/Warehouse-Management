import React from "react";
import { NavLink } from "react-router-dom";
import "./DeliveryNav.css";

export default function Nav() {
  return (
    <aside className="delivery-sidebar">
  <div className="logo">MAStock900</div>
  <ul>
    <li>
      <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>
        Dashboard
      </NavLink>
    </li>
    <li>
      <NavLink to="/delivery" className={({ isActive }) => (isActive ? "active" : "")}>
        Deliveries
      </NavLink>
    </li>
    <li>
      <NavLink to="/drivers" className={({ isActive }) => (isActive ? "active" : "")}>
        Drivers
      </NavLink>
    </li>
    <li>
      <NavLink to="/orders" className={({ isActive }) => (isActive ? "active" : "")}>
        Orders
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
