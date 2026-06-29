const ManageFines = () => {
  const fines = [
    { user: "Alex Henderson", book: "Power of Focus", fine: "Rs. 25", status: "Unpaid" },
    { user: "Priya Bhusal", book: "Atomic Habits", fine: "Rs. 0", status: "Paid" },
  ];

  return (
    <div className="admin-page">
      <h1>Transactions & Fines</h1>
      <p>Track payments, rental fees, and overdue fines.</p>

      <section className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Book</th>
              <th>Fine</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {fines.map((fine, index) => (
              <tr key={index}>
                <td>{fine.user}</td>
                <td>{fine.book}</td>
                <td>{fine.fine}</td>
                <td>
                  <span className={fine.status === "Paid" ? "status-pill green-pill" : "status-pill red-pill"}>
                    {fine.status}
                  </span>
                </td>
                <td><button className="edit-btn">Mark Paid</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default ManageFines;