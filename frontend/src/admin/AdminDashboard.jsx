import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyticsAPI } from "../api/api";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    booksIssued: 0,
    overdue: 0,
    fineCollected: 0,
  });

  useEffect(() => {
  const fetchStats = async () => {
    try {
      const res = await analyticsAPI.getAdminStats();

      console.log("Analytics Response:", res.data);

      setStats(res.data.stats);
    } catch (error) {
      console.error(error);
    }
  };

  fetchStats();
}, []);

  const books = [
    "The Pragmatic Programmer",
    "Sapiens",
    "Thinking, Fast and Slow",
    "Design of Everyday Things",
  ];

  return (
    <div className="admin-page">
      <div className="stats-grid">
        <div className="stat-card red">
          <span>📚</span>
          <p>Total Books</p>
          <h2>{stats.totalBooks}</h2>
        </div>

        <div className="stat-card blue">
          <span>👥</span>
          <p>Students</p>
          <h2>{stats.totalUsers}</h2>
        </div>

        <div className="stat-card purple">
          <span>📖</span>
          <p>Books Issued</p>
          <h2>{stats.booksIssued}</h2>
        </div>

        <div className="stat-card orange">
          <span>⚠️</span>
          <p>Overdue</p>
          <h2>{stats.overdue}</h2>
        </div>

        <div className="stat-card green">
          <span>💰</span>
          <p>Fine Collected</p>
          <h2>Rs. {stats.fineCollected}</h2>
        </div>
      </div>

      <div className="admin-grid">
        <section className="admin-card chart-card">
          <div className="section-head">
            <h3>Borrowing Analytics</h3>
            <select>
              <option>Yearly Trend 2026</option>
            </select>
          </div>

          <div className="fake-chart">
            <div></div>
          </div>
        </section>

        <section className="admin-card">
          <h3>Active Alerts</h3>
          <div className="alert-box danger">🚨 {stats.overdue} Overdue Books</div>
          <div className="alert-box warning">⏰ 0 Due Tomorrow</div>
        </section>
      </div>

      <section className="admin-card">
        <div className="section-head">
          <h3>Most Borrowed Books</h3>
          <button onClick={() => navigate("/admin/books")}>View All</button>
        </div>

        <div className="book-row">
          {books.map((book) => (
            <div className="mini-book" key={book}>
              <div className="mini-cover">📘</div>
              <strong>{book}</strong>
              <p>Available</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;