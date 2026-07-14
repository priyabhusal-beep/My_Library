import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminProfile from "./AdminProfile";
import "./admin.css";

const AdminLayout = ({ logout }) => {
  const [showAdminProfile, setShowAdminProfile] = useState(false);
  const location = useLocation();

  const isDashboard = location.pathname === "/admin/dashboard";

  const adminImage =
    localStorage.getItem("admin_profile_image") ||
    "http://localhost:5000/uploads/power.png";

  return (
    <div className="admin-layout">
      <AdminSidebar logout={logout} />

      <main className="admin-main">
        <div className="admin-topbar">
          {isDashboard ? (
            <div>
              <p className="small-title">Admin Dashboard</p>
              <h1>Welcome Back 👋</h1>
              <p>Manage books, users, borrowing, and reports.</p>
            </div>
          ) : (
            <div></div>
          )}

          <div className="admin-top-actions">
            <input placeholder="Search resources..." />
            <button className="notification-btn">🔔</button>

            <button
              className="admin-profile-circle"
              type="button"
              onClick={() => setShowAdminProfile(true)}
            >
              <img src={adminImage} alt="Admin Profile" />
            </button>
          </div>
        </div>

        <Outlet />
      </main>

      {showAdminProfile && (
        <AdminProfile onClose={() => setShowAdminProfile(false)} />
      )}
    </div>
  );
};

export default AdminLayout;