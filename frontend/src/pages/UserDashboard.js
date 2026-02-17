import { logout, getCurrentUser } from "../services/authService";
import { useNavigate } from "react-router-dom";

export default function UserDashboard() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    logout();
    navigate("/system-home");
  };

  return (
    <div>
      <h1>User Dashboard</h1>
      <p>Welcome {user?.role}</p>
      <nav>
        <a href="/returns">Return & Damage Handling</a>
      </nav>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
