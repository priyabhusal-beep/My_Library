import { NavLink, useNavigate } from "react-router-dom";

const AdminSidebar = ({ logout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmLogout) return;

    logout();
    navigate("/login");
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-logo" onClick={() => navigate("/admin")}>
        📚 <span>MyLibrary</span>
      </div>

      <nav className="admin-nav">
        <NavLink to="/admin" end>
          📊 Dashboard
        </NavLink>

        <NavLink to="/admin/books">
          📚 Books
        </NavLink>

        <NavLink to="/admin/users">
          👥 Users
        </NavLink>

        <NavLink to="/admin/borrows">
          🔁 Borrow Requests
        </NavLink>

        <NavLink to="/admin/fines">
          💰 Transactions
        </NavLink>

        <NavLink to="/admin/reports">
          📈 Reports
        </NavLink>
      </nav>

      <div className="admin-bottom">
        <button type="button">
          ⚙️ Settings
        </button>

        <button type="button" onClick={handleLogout}>
          ↩ Logout
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;