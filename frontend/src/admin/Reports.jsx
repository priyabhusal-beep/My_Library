const Reports = () => {
  return (
    <div className="admin-page">
      <h1>Reports</h1>
      <p>Overview of books, users, borrowing, and revenue.</p>

      <div className="stats-grid">
        <div className="stat-card red">
          <p>Total Borrowed</p>
          <h2>420</h2>
        </div>

        <div className="stat-card green">
          <p>Total Revenue</p>
          <h2>Rs. 15.4k</h2>
        </div>

        <div className="stat-card orange">
          <p>Overdue Books</p>
          <h2>12</h2>
        </div>
      </div>

      <section className="admin-card chart-card">
        <h3>Monthly Borrowing Report</h3>
        <div className="fake-chart">
          <div></div>
        </div>
      </section>
    </div>
  );
};

export default Reports;