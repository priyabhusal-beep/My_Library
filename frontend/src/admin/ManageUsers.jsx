import { useEffect, useState } from "react";
import { adminAPI } from "../api/api";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getUsers();
      setUsers(res.data?.users || []);
    } catch (error) {
      console.error("Fetch users error:", error.response?.data || error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="admin-page">
      <h1>Manage Users</h1>
      <p>View students and manage their access.</p>

      <section className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.user_id}>
                <td>{user.full_name}</td>
                <td>{user.email}</td>
                <td>{user.phone || "N/A"}</td>
                <td>{user.role}</td>
                <td>
                  <span
                    className={
                      user.is_active
                        ? "status-pill green-pill"
                        : "status-pill red-pill"
                    }
                  >
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className="admin-empty">No users found.</div>
        )}
      </section>
    </div>
  );
};

export default ManageUsers;