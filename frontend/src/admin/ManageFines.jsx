import { useEffect, useState } from "react";
import { transactionsAPI } from "../api/api";

const ManageFines = () => {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const res = await transactionsAPI.getAllAdmin();
      console.log("ADMIN TRANSACTIONS:", res.data);
      setTransactions(res.data.transactions || []);
    } catch (error) {
      console.error("Admin transaction error:", error.response?.data || error);
    }
  };

  return (
    <div className="admin-page">
      <h1>Transactions & Payments</h1>
      <p>Track payments, rental fees, and overdue fines.</p>

      <section className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Book</th>
              <th>Rental Fee</th>
              <th>Method</th>
              <th>Payment</th>
              <th>Borrow Status</th>
            </tr>
          </thead>

          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan="7">No transactions found.</td>
              </tr>
            ) : (
              transactions.map((item) => (
                <tr key={item.transaction_id}>
                  <td>{item.full_name}</td>
                  <td>{item.email}</td>
                  <td>{item.title}</td>
                  <td>Rs. {item.rental_fee || 0}</td>
                  <td>{item.payment_method || "cash"}</td>
                  <td>{item.payment_status || "pending"}</td>
                  <td>{item.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default ManageFines;