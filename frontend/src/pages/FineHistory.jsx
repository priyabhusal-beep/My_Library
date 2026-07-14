import { useEffect, useState } from "react";
import { finesAPI } from "../api/api";
import "../styles/fines.css";

const FineHistory = () => {
  const [fines, setFines] = useState([]);

  const [summary, setSummary] = useState({
    outstandingTotal: 0,
    paidTotal: 0,
    totalRecords: 0,
  });

  const [loading, setLoading] = useState(true);
  const [payingFineId, setPayingFineId] = useState(null);
  const [error, setError] = useState("");

  const fetchFines = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await finesAPI.getMy();

      setFines(response.data?.fines || []);

      setSummary(
        response.data?.summary || {
          outstandingTotal: 0,
          paidTotal: 0,
          totalRecords: 0,
        }
      );
    } catch (requestError) {
      console.error("Fine history error:", requestError);

      setError(
        requestError.response?.data?.error ||
          "Could not load your fine history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFines();
  }, []);

  const handlePayFine = async (fineId) => {
    const confirmed = window.confirm(
      "Are you sure you want to mark this fine as paid?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setPayingFineId(fineId);
      setError("");

      await finesAPI.pay(fineId);
      await fetchFines();
    } catch (requestError) {
      console.error("Fine payment error:", requestError);

      setError(
        requestError.response?.data?.error ||
          "Fine payment failed."
      );
    } finally {
      setPayingFineId(null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "N/A";
    }

    return new Date(dateValue).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="fine-page">
        <div className="fine-loading">
          Loading fine history...
        </div>
      </div>
    );
  }

  return (
    <div className="fine-page">
      <div className="fine-page-header">
        <div>
          <h1>My Fines</h1>
          <p>
            View your overdue charges and payment history.
          </p>
        </div>
      </div>

      {error && (
        <div className="fine-error">{error}</div>
      )}

      <div className="fine-summary-grid">
        <div className="fine-summary-card outstanding">
          <span>Outstanding Fine</span>

          <strong>
            Rs.{" "}
            {Number(
              summary.outstandingTotal || 0
            ).toFixed(2)}
          </strong>
        </div>

        <div className="fine-summary-card paid">
          <span>Total Paid</span>

          <strong>
            Rs.{" "}
            {Number(summary.paidTotal || 0).toFixed(2)}
          </strong>
        </div>

        <div className="fine-summary-card records">
          <span>Fine Records</span>

          <strong>{summary.totalRecords || 0}</strong>
        </div>
      </div>

      {fines.length === 0 ? (
        <div className="fine-empty">
          <div>✅</div>
          <h2>No fines found</h2>
          <p>
            You currently have no overdue fine records.
          </p>
        </div>
      ) : (
        <div className="fine-list">
          {fines.map((fine) => (
            <article
              className="fine-card"
              key={fine.fine_id}
            >
              <div className="fine-card-main">
                <div>
                  <h3>{fine.title || "Unknown Book"}</h3>
                  <p>{fine.author || "Unknown Author"}</p>
                </div>

                <span
                  className={
                    fine.is_paid
                      ? "fine-status paid"
                      : "fine-status unpaid"
                  }
                >
                  {fine.is_paid ? "Paid" : "Unpaid"}
                </span>
              </div>

              <div className="fine-details">
                <div>
                  <span>Due date</span>
                  <strong>
                    {formatDate(fine.due_date)}
                  </strong>
                </div>

                <div>
                  <span>Returned date</span>
                  <strong>
                    {formatDate(fine.return_date)}
                  </strong>
                </div>

                <div>
                  <span>Fine amount</span>
                  <strong>
                    Rs.{" "}
                    {Number(
                      fine.fine_amount || 0
                    ).toFixed(2)}
                  </strong>
                </div>

                <div>
                  <span>Paid date</span>
                  <strong>
                    {formatDate(fine.paid_date)}
                  </strong>
                </div>
              </div>

              {!fine.is_paid && (
                <button
                  type="button"
                  className="fine-pay-button"
                  onClick={() =>
                    handlePayFine(fine.fine_id)
                  }
                  disabled={payingFineId === fine.fine_id}
                >
                  {payingFineId === fine.fine_id
                    ? "Processing..."
                    : "Pay Fine"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default FineHistory;