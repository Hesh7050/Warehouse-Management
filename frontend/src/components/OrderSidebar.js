import { NavLink } from "react-router-dom";
import { FaBox, FaTshirt, FaPlus } from "react-icons/fa";
import "./OrderSidebar.css";

export default function OrderSidebar() {
  return (
    <aside className="sidebar">
      <h2>MAStock900</h2>
      <ul className="sidebar-nav">
        <li>
          <NavLink
            to="/orders"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FaBox /> Orders
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/clothing-items"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FaTshirt /> Clothing Items
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/orders/create"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FaPlus /> New Order
          </NavLink>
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
