import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { paymentAPI, transactionsAPI } from "../api/api";
import "../styles/receipt.css";

const Receipt = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReceipt = async () => {
      try {
        const isCash = params.get("cash");
        const sessionId = params.get("session_id");

        if (isCash) {
          const cashReceipt = JSON.parse(
            localStorage.getItem("cash_receipt") || "{}"
          );
          setReceipt(cashReceipt);
          return;
        }

        if (sessionId) {
          await transactionsAPI.confirmStripeBorrow(sessionId);

          const res = await paymentAPI.getCheckoutSession(sessionId);

          setReceipt({
            ...res.data.receipt,
            paymentStatus: res.data.paymentStatus,
          });
        }
      } catch (err) {
        console.error("Receipt save error:", err.response?.data || err);
        setError(err.response?.data?.error || "Could not save borrow record.");
      }
    };

    loadReceipt();
  }, [params]);

  if (error) {
    return (
      <div className="receipt-page">
        <div className="receipt-card">
          <h2>Borrow save failed</h2>
          <p>{error}</p>
          <button onClick={() => navigate("/dashboard")}>Go Back</button>
        </div>
      </div>
    );
  }

  if (!receipt) {
    return <div className="receipt-page">Loading receipt...</div>;
  }

  return (
    <div className="receipt-page">
      <div className="receipt-card">
        <h1>Payment Receipt</h1>
        <p className="success-text">✅ Borrow request completed</p>

        <div className="receipt-row">
          <span>Book</span>
          <strong>{receipt.bookTitle}</strong>
        </div>

        <div className="receipt-row">
          <span>Author</span>
          <strong>{receipt.author}</strong>
        </div>

        <div className="receipt-row">
          <span>Borrower</span>
          <strong>{receipt.borrowerName}</strong>
        </div>

        <div className="receipt-row">
          <span>Email</span>
          <strong>{receipt.borrowerEmail}</strong>
        </div>

        <div className="receipt-row">
          <span>Duration</span>
          <strong>{receipt.duration} Days</strong>
        </div>

        <div className="receipt-row">
          <span>Rental Fee</span>
          <strong>Rs. {receipt.rentalFee}</strong>
        </div>

        <div className="receipt-row">
          <span>Payment Status</span>
          <strong>{receipt.paymentStatus}</strong>
        </div>

        <button onClick={() => navigate("/my-books")}>Go to My Books</button>
      </div>
    </div>
  );
};

export default Receipt;