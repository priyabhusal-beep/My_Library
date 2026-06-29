import { useEffect, useState } from "react";
import { adminAPI } from "../api/api";

const ManageBorrows = () => {
  const [requests, setRequests] = useState([]);

  const fetchBorrows = async () => {
    try {
      const res = await adminAPI.getBorrows();
      setRequests(res.data?.transactions || []);
    } catch (error) {
      console.error("Fetch borrow requests error:", error.response?.data || error);
    }
  };

  useEffect(() => {
    fetchBorrows();
  }, []);

  return (
    <div className="admin-page">
      <h1>Borrow Requests</h1>
      <p>Approve, issue, and track borrowed books.</p>

      <section className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Book</th>
              <th>User</th>
              <th>Email</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {requests.map((item) => (
              <tr key={item.transaction_id}>
                <td>{item.title}</td>
                <td>{item.full_name}</td>
                <td>{item.email}</td>
                <td>{new Date(item.issue_date).toLocaleDateString()}</td>
                <td>{new Date(item.due_date).toLocaleDateString()}</td>
                <td>
                  <span className="status-pill yellow-pill">
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {requests.length === 0 && (
          <div className="admin-empty">No borrow records found.</div>
        )}
      </section>
    </div>
  );
};

export default ManageBorrows;