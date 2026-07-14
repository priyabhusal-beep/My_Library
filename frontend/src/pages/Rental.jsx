import "../styles/rental.css";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  booksAPI,
  paymentAPI,
  transactionsAPI,
} from "../api/api";

import {
  getImageUrl,
  FALLBACK_IMAGE,
} from "../utils/imageUrl";

const Rental = ({ user }) => {
  const { bookId } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [format, setFormat] = useState("physical");
  const [duration, setDuration] = useState(14);
  const [payment, setPayment] = useState("stripe");
  const [submitting, setSubmitting] = useState(false);

  const [borrower, setBorrower] = useState({
    name: user?.full_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  useEffect(() => {
    setBorrower({
      name: user?.full_name || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });
  }, [user]);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await booksAPI.getAll();
        const books = response.data?.books || [];

        const selectedBook = books.find(
          (item) =>
            String(item.book_id) === String(bookId)
        );

        setBook(selectedBook || null);
      } catch (error) {
        console.error(
          "Rental book error:",
          error.response?.data || error
        );

        setBook(null);
      }
    };

    fetchBook();
  }, [bookId]);

  const today = new Date();

  const dueDate = new Date();
  dueDate.setDate(today.getDate() + duration);

  const rentalFee =
    duration === 7
      ? 50
      : duration === 14
        ? 75
        : 100;

  const formatDate = (date) =>
    date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const confirmBorrow = async () => {
    if (!book?.book_id) {
      alert("Book information is missing.");
      return;
    }

    if (Number(book.available_copies) <= 0) {
      alert("This book is currently unavailable.");
      return;
    }

    if (!borrower.name.trim()) {
      alert("Borrower name is required.");
      return;
    }

    if (!borrower.email.trim()) {
      alert("Borrower email is required.");
      return;
    }

    try {
      setSubmitting(true);

      /*
        CASH:
        Create the transaction immediately before opening
        the receipt page.
      */
      if (payment === "cash") {
        const borrowResponse =
          await transactionsAPI.borrow(
            book.book_id
          );

        const transaction =
          borrowResponse.data?.transaction;

        const receipt = {
          transactionId:
            transaction?.transaction_id || null,
          bookTitle: book.title,
          author: book.author,
          rentalFee,
          duration,
          borrowerName:
            user?.full_name || borrower.name,
          borrowerEmail:
            user?.email || borrower.email,
          paymentMethod: "Cash at Counter",
          paymentStatus: "Pending",
        };

        localStorage.setItem(
          "cash_receipt",
          JSON.stringify(receipt)
        );

        navigate("/receipt?cash=true");
        return;
      }

      /*
        STRIPE:
        Stripe returns to the receipt page.
        Receipt.jsx then calls confirmStripeBorrow().
      */
      const response =
        await paymentAPI.createCheckoutSession({
          bookId: book.book_id,
          bookTitle: book.title,
          author: book.author,
          rentalFee,
          duration,
          borrowerName:
            user?.full_name || borrower.name,
          borrowerEmail:
            user?.email || borrower.email,
          paymentMethod: "stripe",
        });

      const checkoutUrl = response.data?.url;

      if (!checkoutUrl) {
        throw new Error(
          "Stripe checkout URL was not returned."
        );
      }

      window.location.assign(checkoutUrl);
    } catch (error) {
      console.error(
        "Borrow/payment error:",
        error.response?.data || error
      );

      alert(
        error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          "Borrowing failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!book) {
    return (
      <div className="rental-loading">
        Loading book details...
      </div>
    );
  }

  return (
    <div className="rental-page">
      <div className="rental-left">
        <section className="rental-card">
          <div className="card-heading">
            <div className="step-number">1</div>

            <div>
              <h3>Select Format</h3>

              <p>
                Choose how you want to access this book
              </p>
            </div>
          </div>

          <div className="format-grid">
            <button
              type="button"
              className={
                format === "physical"
                  ? "select-box active"
                  : "select-box"
              }
              onClick={() =>
                setFormat("physical")
              }
            >
              <div className="select-icon">📕</div>

              <div>
                <h4>Physical Book</h4>

                <p>
                  Borrow a physical copy from the library
                </p>
              </div>

              <span className="radio-dot" />
            </button>

            <button
              type="button"
              className={
                format === "ebook"
                  ? "select-box active"
                  : "select-box"
              }
              onClick={() =>
                setFormat("ebook")
              }
            >
              <div className="select-icon">💻</div>

              <div>
                <h4>Online / E-Book</h4>

                <p>
                  Read digitally on any device
                </p>
              </div>

              <span className="radio-dot" />
            </button>
          </div>
        </section>

        <section className="rental-card">
          <div className="card-heading">
            <div className="step-number">2</div>

            <div>
              <h3>Select Borrow Duration</h3>

              <p>
                Choose the duration for borrowing this
                book
              </p>
            </div>
          </div>

          <div className="duration-grid">
            {[7, 14, 21].map((days) => {
              const fee =
                days === 7
                  ? 50
                  : days === 14
                    ? 75
                    : 100;

              return (
                <button
                  type="button"
                  key={days}
                  className={
                    duration === days
                      ? "duration-box active"
                      : "duration-box"
                  }
                  onClick={() =>
                    setDuration(days)
                  }
                >
                  <span className="duration-radio" />

                  <p>
                    {days === 7
                      ? "Short Term"
                      : days === 14
                        ? "Standard"
                        : "Extended"}
                  </p>

                  <h4>{days} Days</h4>

                  <small>Rs. {fee}</small>
                </button>
              );
            })}
          </div>

          <div className="return-date">
            <span>
              ℹ️ Estimated Return Date:
            </span>

            <strong>
              {formatDate(dueDate)}
            </strong>
          </div>
        </section>

        <section className="rental-card">
          <div className="card-heading">
            <div className="step-number">3</div>

            <div>
              <h3>Borrower Information</h3>

              <p>
                This book will be assigned to your
                logged-in account.
              </p>
            </div>
          </div>

          <div className="borrower-grid">
            <label>
              Student Name

              <input
                value={borrower.name}
                readOnly
              />
            </label>

            <label>
              Email Address

              <input
                type="email"
                value={borrower.email}
                readOnly
              />
            </label>

            <label>
              Phone Number

              <input
                type="text"
                value={borrower.phone}
                placeholder="Enter phone number"
                onChange={(event) =>
                  setBorrower((previous) => ({
                    ...previous,
                    phone: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <div className="payment-section">
            <h4>Payment Method</h4>

            <div className="payment-grid">
              <button
                type="button"
                className={
                  payment === "stripe"
                    ? "payment-box active"
                    : "payment-box"
                }
                onClick={() =>
                  setPayment("stripe")
                }
              >
                <div className="payment-icon esewa-icon">
                  💳
                </div>

                <div>
                  <strong>Pay Online</strong>

                  <p>
                    Pay securely using Stripe
                  </p>
                </div>

                <span className="radio-dot" />
              </button>

              <button
                type="button"
                className={
                  payment === "cash"
                    ? "payment-box active"
                    : "payment-box"
                }
                onClick={() =>
                  setPayment("cash")
                }
              >
                <div className="payment-icon cash-icon">
                  💵
                </div>

                <div>
                  <strong>
                    Pay Cash at Counter
                  </strong>

                  <p>
                    Pay at circulation desk
                  </p>
                </div>

                <span className="radio-dot" />
              </button>
            </div>
          </div>
        </section>
      </div>

      <aside className="rental-right">
        <section className="book-summary-card">
          <img
            src={getImageUrl(book.book_cover)}
            alt={book.title || "Book"}
            onError={(event) => {
              event.currentTarget.src =
                FALLBACK_IMAGE;
            }}
          />

          <div>
            <span className="best-seller">
              Best Seller
            </span>

            <h2>
              {book.title || "Untitled Book"}
            </h2>

            <p>
              by{" "}
              {book.author ||
                "Unknown Author"}
            </p>

            <div className="stars">
              ⭐⭐⭐⭐⭐{" "}

              <span>
                {Number(
                  book.rating || 0
                ).toFixed(1)}
              </span>
            </div>

            <div className="summary-tags">
              <span className="available-tag">
                {Number(book.available_copies) > 0
                  ? "● Available"
                  : "● Out of Stock"}
              </span>

              <span>
                {book.language || "English"}
              </span>
            </div>
          </div>
        </section>

        <section className="breakdown-card">
          <h3>Borrowing Breakdown</h3>

          <div className="breakdown-row">
            <span>Issue Date</span>

            <strong>
              {formatDate(today)} (Today)
            </strong>
          </div>

          <div className="breakdown-row">
            <span>Due Date</span>

            <strong>
              {formatDate(dueDate)}
            </strong>
          </div>

          <div className="breakdown-row">
            <span>Borrow Duration</span>

            <strong>
              {duration} Days
            </strong>
          </div>

          <hr />

          <div className="breakdown-row">
            <span>Rental Fee</span>

            <strong className="fee">
              Rs. {rentalFee}.00
            </strong>
          </div>

          <div className="breakdown-row">
            <span>Overdue Fine</span>

            <strong className="fee">
              Rs. 5.00 / day
            </strong>
          </div>
        </section>

        <button
          type="button"
          className="confirm-borrow-btn"
          onClick={confirmBorrow}
          disabled={
            submitting ||
            Number(book.available_copies) <= 0
          }
        >
          {submitting
            ? "Processing..."
            : "📖 Confirm Borrow"}
        </button>

        <button
          type="button"
          className="wishlist-back-btn"
          onClick={() =>
            navigate("/wishlist")
          }
          disabled={submitting}
        >
          ← Back to Wishlist
        </button>

        <section className="reader-tip-card">
          <h4>💡 Reader’s Tip</h4>

          <p>
            This book is highly requested. Choose the
            duration carefully to avoid overdue fines.
          </p>
        </section>
      </aside>
    </div>
  );
};

export default Rental;