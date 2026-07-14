import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  transactionsAPI,
} from "../api/api";

import "../styles/mybooks.css";

const API_URL = "http://localhost:5000";

const getImageUrl = (imagePath) => {
  if (!imagePath) {
    return "/default-book.png";
  }

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return `${API_URL}${imagePath}`;
};

const MyBooks = () => {
  const navigate = useNavigate();

  const [transactions, setTransactions] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const fetchUserBooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await transactionsAPI.getAll();

      console.log(
        "My Books API response:",
        response.data
      );

      setTransactions(
        response.data?.transactions || []
      );
    } catch (requestError) {
      console.error(
        "Error fetching borrowed books:",
        requestError.response?.data ||
          requestError
      );

      setError(
        requestError.response?.data?.error ||
          requestError.response?.data?.message ||
          "Could not load your borrowed books."
      );

      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserBooks();
  }, []);

  const handleReturnBook = async (
    transactionId
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to return this book?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await transactionsAPI.return(
        transactionId
      );

      alert("Book returned successfully!");

      await fetchUserBooks();
    } catch (requestError) {
      console.error(
        "Return book error:",
        requestError.response?.data ||
          requestError
      );

      alert(
        requestError.response?.data?.error ||
          requestError.response?.data?.message ||
          "Error returning book."
      );
    }
  };

  const getStatus = (transaction) => {
    if (
      transaction.status === "returned" ||
      transaction.status ===
        "returned_overdue"
    ) {
      return "Returned";
    }

    const today = new Date();
    const dueDate = new Date(
      transaction.due_date
    );

    return today > dueDate
      ? "Overdue"
      : "Active";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Overdue":
        return "overdue";

      case "Returned":
        return "returned";

      default:
        return "active";
    }
  };

  const calculateDaysRemaining = (
    dueDateValue
  ) => {
    const today = new Date();
    const dueDate = new Date(dueDateValue);

    const difference =
      dueDate.getTime() -
      today.getTime();

    return Math.ceil(
      difference /
        (1000 * 60 * 60 * 24)
    );
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "N/A";
    }

    return new Date(
      dateValue
    ).toLocaleDateString();
  };

  return (
    <div className="mybooks-container">
      <div className="mybooks-content">
        <div className="mybooks-header">
          <h1>📖 My Books</h1>

          <p>
            Your borrowed books and reading history
          </p>
        </div>

        {error && (
          <div className="mybooks-error">
            {error}

            <button
              type="button"
              onClick={fetchUserBooks}
            >
              Try Again
            </button>
          </div>
        )}

        {loading ? (
          <div className="loading">
            Loading your books...
          </div>
        ) : transactions.length > 0 ? (
          <div className="mybooks-grid">
            {transactions.map(
              (transaction) => {
                const status =
                  getStatus(transaction);

                const daysRemaining =
                  calculateDaysRemaining(
                    transaction.due_date
                  );

                return (
                  <article
                    key={
                      transaction.transaction_id
                    }
                    className="mybook-card"
                  >
                    <div className="mybook-cover">
                      <img
                        src={getImageUrl(
                          transaction.book_cover
                        )}
                        alt={
                          transaction.title ||
                          "Book"
                        }
                        onError={(event) => {
                          event.currentTarget.src =
                            "/default-book.png";
                        }}
                      />

                      <span
                        className={`status-badge ${getStatusColor(
                          status
                        )}`}
                      >
                        {status}
                      </span>
                    </div>

                    <div className="mybook-info">
                      <h3>
                        {transaction.title ||
                          "Untitled Book"}
                      </h3>

                      <p className="author">
                        {transaction.author ||
                          "Unknown Author"}
                      </p>

                      <div className="book-dates">
                        <div className="date-item">
                          <span className="label">
                            Issued:
                          </span>

                          <span className="value">
                            {formatDate(
                              transaction.issue_date
                            )}
                          </span>
                        </div>

                        <div className="date-item">
                          <span className="label">
                            Due:
                          </span>

                          <span className="value">
                            {formatDate(
                              transaction.due_date
                            )}
                          </span>
                        </div>
                      </div>

                      {status !== "Returned" && (
                        <div
                          className={`days-remaining ${
                            daysRemaining <= 3
                              ? "urgent"
                              : ""
                          }`}
                        >
                          {daysRemaining > 0 ? (
                            <span>
                              📅 {daysRemaining}{" "}
                              {daysRemaining === 1
                                ? "day"
                                : "days"}{" "}
                              remaining
                            </span>
                          ) : daysRemaining ===
                            0 ? (
                            <span>
                              ⚠️ Due today
                            </span>
                          ) : (
                            <span>
                              ⚠️ Overdue by{" "}
                              {Math.abs(
                                daysRemaining
                              )}{" "}
                              {Math.abs(
                                daysRemaining
                              ) === 1
                                ? "day"
                                : "days"}
                            </span>
                          )}
                        </div>
                      )}

                      {transaction.return_date && (
                        <div className="return-date">
                          <span>
                            Returned:{" "}
                            {formatDate(
                              transaction.return_date
                            )}
                          </span>
                        </div>
                      )}

                      <div className="mybook-actions">
                        {status !== "Returned" && (
                          <button
                            type="button"
                            className="btn-return"
                            onClick={() =>
                              handleReturnBook(
                                transaction.transaction_id
                              )
                            }
                          >
                            ✓ Return Book
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        ) : (
          <div className="empty-books">
            <div className="empty-icon">
              📚
            </div>

            <h2>No books borrowed yet</h2>

            <p>
              Start exploring and borrow your first
              book!
            </p>

            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                navigate("/dashboard")
              }
            >
              Browse Books
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBooks;