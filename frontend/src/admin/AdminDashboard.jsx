import { useEffect, useState } from "react";
import { analyticsAPI } from "../api/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    booksIssued: 0,
    overdue: 0,
    fineCollected: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await analyticsAPI.getAdminStats();
      setStats(res.data.stats);
    } catch (error) {
      console.error("Analytics error:", error);
    }
  };

  const chartData = [
    { month: "Jan", borrowed: 2, returned: 1 },
    { month: "Feb", borrowed: 4, returned: 2 },
    { month: "Mar", borrowed: 6, returned: 4 },
    { month: "Apr", borrowed: 5, returned: 3 },
    { month: "May", borrowed: 8, returned: 5 },
    { month: "Jun", borrowed: stats.booksIssued, returned: 3 },
    { month: "Jul", borrowed: stats.booksIssued + 2, returned: 2 },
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
              <option>Monthly Trend</option>
            </select>
          </div>

          <div className="real-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="borrowed"
                  name="Borrowed Books"
                  stroke="#a64040"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="returned"
                  name="Returned Books"
                  stroke="#d8a94c"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="admin-card">
          <h3>Active Alerts</h3>
          <div className="alert-box danger">🚨 {stats.overdue} Overdue Books</div>
          <div className="alert-box warning">⏰ 0 Due Tomorrow</div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;