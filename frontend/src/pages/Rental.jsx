import "../styles/rental.css";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { booksAPI, paymentAPI } from "../api/api";
import { getImageUrl, FALLBACK_IMAGE } from "../utils/imageUrl";

const Rental = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [format, setFormat] = useState("physical");
  const [duration, setDuration] = useState(14);
  const [payment, setPayment] = useState("stripe");

  const [borrower, setBorrower] = useState({
  name: "",
  email: "",
  phone: "",
});

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await booksAPI.getAll();
        const books = res.data?.books || [];

        const selectedBook = books.find(
          (item) => String(item.book_id) === String(bookId)
        );

        setBook(selectedBook || null);
      } catch (error) {
        console.error("Rental book error:", error);
      }
    };

    fetchBook();
  }, [bookId]);

  const today = new Date();
  const dueDate = new Date();
  dueDate.setDate(today.getDate() + duration);

  const rentalFee = duration === 7 ? 50 : duration === 14 ? 75 : 100;

  const formatDate = (date) =>
    date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const confirmBorrow = async () => {
    try {
      if (payment === "cash") {
        const receipt = {
          bookTitle: book.title,
          author: book.author,
          rentalFee,
          duration,
          borrowerName: borrower.name,
          borrowerEmail: borrower.email,
          paymentMethod: "Cash at Counter",
          paymentStatus: "Pending",
        };

        localStorage.setItem("cash_receipt", JSON.stringify(receipt));
        navigate("/receipt?cash=true");
        return;
      }

      const res = await paymentAPI.createCheckoutSession({
        bookId: book.book_id,
        bookTitle: book.title,
        author: book.author,
        rentalFee,
        duration,
        borrowerName: borrower.name,
        borrowerEmail: borrower.email,
        paymentMethod: "stripe",
      });

      window.location.href = res.data.url;
    } catch (error) {
      console.error("Payment error:", error);
      alert(error.response?.data?.error || "Payment failed.");
    }
  };

  if (!book) {
    return <div className="rental-loading">Loading book details...</div>;
  }

  return (
    <div className="rental-page">
      <div className="rental-left">
        <section className="rental-card">
          <div className="card-heading">
            <div className="step-number">1</div>
            <div>
              <h3>Select Format</h3>
              <p>Choose how you want to access this book</p>
            </div>
          </div>

          <div className="format-grid">
            <button
              type="button"
              className={format === "physical" ? "select-box active" : "select-box"}
              onClick={() => setFormat("physical")}
            >
              <div className="select-icon">📕</div>
              <div>
                <h4>Physical Book</h4>
                <p>Borrow a physical copy from the library</p>
              </div>
              <span className="radio-dot"></span>
            </button>

            <button
              type="button"
              className={format === "ebook" ? "select-box active" : "select-box"}
              onClick={() => setFormat("ebook")}
            >
              <div className="select-icon">💻</div>
              <div>
                <h4>Online / E-Book</h4>
                <p>Read digitally on any device</p>
              </div>
              <span className="radio-dot"></span>
            </button>
          </div>
        </section>

        <section className="rental-card">
          <div className="card-heading">
            <div className="step-number">2</div>
            <div>
              <h3>Select Borrow Duration</h3>
              <p>Choose the duration for borrowing this book</p>
            </div>
          </div>

          <div className="duration-grid">
            {[7, 14, 21].map((days) => {
              const fee = days === 7 ? 50 : days === 14 ? 75 : 100;

              return (
                <button
                  type="button"
                  key={days}
                  className={duration === days ? "duration-box active" : "duration-box"}
                  onClick={() => setDuration(days)}
                >
                  <span className="duration-radio"></span>
                  <p>{days === 7 ? "Short Term" : days === 14 ? "Standard" : "Extended"}</p>
                  <h4>{days} Days</h4>
                  <small>Rs. {fee}</small>
                </button>
              );
            })}
          </div>

          <div className="return-date">
            <span>ℹ️ Estimated Return Date:</span>
            <strong>{formatDate(dueDate)}</strong>
          </div>
        </section>

        <section className="rental-card">
          <div className="card-heading">
            <div className="step-number">3</div>
            <div>
              <h3>Borrower Information</h3>
              <p>Please provide your details to borrow this book</p>
            </div>
          </div>

          <div className="borrower-grid">
            <label>
              Student Name
              <input
                value={borrower.name}
                onChange={(e) =>
                  setBorrower({ ...borrower, name: e.target.value })
                }
              />
            </label>

            

            <label>
              Email Address
              <input
                value={borrower.email}
                onChange={(e) =>
                  setBorrower({ ...borrower, email: e.target.value })
                }
              />
            </label>

            <label>
              Phone Number
              <input
                value={borrower.phone}
                onChange={(e) =>
                  setBorrower({ ...borrower, phone: e.target.value })
                }
              />
            </label>
          </div>

          <div className="payment-section">
            <h4>Payment Method</h4>

            <div className="payment-grid">
              <button
                type="button"
                className={payment === "stripe" ? "payment-box active" : "payment-box"}
                onClick={() => setPayment("stripe")}
              >
                <div className="payment-icon esewa-icon">💳</div>
                <div>
                  <strong>Pay Online</strong>
                  <p>Pay securely using Stripe</p>
                </div>
                <span className="radio-dot"></span>
              </button>

              <button
                type="button"
                className={payment === "cash" ? "payment-box active" : "payment-box"}
                onClick={() => setPayment("cash")}
              >
                <div className="payment-icon cash-icon">💵</div>
                <div>
                  <strong>Pay Cash at Counter</strong>
                  <p>Pay at circulation desk</p>
                </div>
                <span className="radio-dot"></span>
              </button>
            </div>
          </div>
        </section>
      </div>

      <aside className="rental-right">
        <section className="book-summary-card">
          <img
            src={getImageUrl(book.book_cover)}
            alt={book.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />

          <div>
            <span className="best-seller">Best Seller</span>
            <h2>{book.title || "Untitled Book"}</h2>
            <p>by {book.author || "Unknown Author"}</p>

            <div className="stars">
              ⭐⭐⭐⭐⭐ <span>{Number(book.rating || 0).toFixed(1)}</span>
            </div>

            <div className="summary-tags">
              <span className="available-tag">● Available</span>
              <span>{book.language || "English"}</span>
            </div>
          </div>
        </section>

        <section className="breakdown-card">
          <h3>Borrowing Breakdown</h3>

          <div className="breakdown-row">
            <span>Issue Date</span>
            <strong>{formatDate(today)} (Today)</strong>
          </div>

          <div className="breakdown-row">
            <span>Due Date</span>
            <strong>{formatDate(dueDate)}</strong>
          </div>

          <div className="breakdown-row">
            <span>Borrow Duration</span>
            <strong>{duration} Days</strong>
          </div>

          <hr />

          <div className="breakdown-row">
            <span>Rental Fee</span>
            <strong className="fee">Rs. {rentalFee}.00</strong>
          </div>

          <div className="breakdown-row">
            <span>Overdue Fine</span>
            <strong className="fee">Rs. 5.00 / day</strong>
          </div>
        </section>

        <button type="button" className="confirm-borrow-btn" onClick={confirmBorrow}>
          📖 Confirm Borrow
        </button>

        <button
          type="button"
          className="wishlist-back-btn"
          onClick={() => navigate("/wishlist")}
        >
          ← Back to Wishlist
        </button>

        <section className="reader-tip-card">
          <h4>💡 Reader’s Tip</h4>
          <p>
            This book is highly requested. Choose the duration carefully to avoid
            overdue fine.
          </p>
        </section>
      </aside>
    </div>
  );
};

export default Rental;