import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  booksAPI,
  wishlistAPI,
} from "../api/api";

import {
  getImageUrl,
  FALLBACK_IMAGE,
} from "../utils/imageUrl";

const Dashboard = () => {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [wishlistMessage, setWishlistMessage] = useState("");
  const [wishlistError, setWishlistError] = useState("");
  const [wishlistLoadingId, setWishlistLoadingId] = useState(null);

  const toastTimerRef = useRef(null);
  const navigate = useNavigate();

  

  const fetchBooks = async () => {
    try {
      const response = await booksAPI.getAll();

      setBooks(response.data?.books || []);
    } catch (error) {
      console.error(
        "Books error:",
        error.response?.data || error
      );

      setBooks([]);
    }
  };
  useEffect(() => {
    fetchBooks();

    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const clearToastTimer = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
  };

  const showWishlistSuccess = (message) => {
    clearToastTimer();

    setWishlistError("");
    setWishlistMessage(message);

    toastTimerRef.current = setTimeout(() => {
      setWishlistMessage("");
    }, 3000);
  };

  const showWishlistError = (message) => {
    clearToastTimer();

    setWishlistMessage("");
    setWishlistError(
      message || "Could not add the book to your wishlist."
    );

    toastTimerRef.current = setTimeout(() => {
      setWishlistError("");
    }, 3000);
  };

  const openBookDetails = (book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedBook(null);
  };

  const addBookToWishlist = async (bookId) => {
    if (!bookId || wishlistLoadingId === bookId) {
      return;
    }

    try {
      setWishlistLoadingId(bookId);

      await wishlistAPI.add(bookId);

      showWishlistSuccess(
        "Book added to your wishlist."
      );
    } catch (error) {
      console.error(
        "Wishlist error:",
        error.response?.data || error
      );

      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Could not add the book to your wishlist.";

      showWishlistError(message);
    } finally {
      setWishlistLoadingId(null);
    }
  };

  const addSelectedBookToWishlist = async () => {
    if (!selectedBook?.book_id) {
      return;
    }

    await addBookToWishlist(selectedBook.book_id);
  };

  const rentBook = () => {
    if (!selectedBook?.book_id) {
      return;
    }

    navigate(`/rental/${selectedBook.book_id}`);
  };

  return (
    <>
      {wishlistMessage && (
        <div
          className="wishlist-toast success"
          role="status"
          aria-live="polite"
        >
          <span className="wishlist-toast-icon">
            ✓
          </span>

          <span>{wishlistMessage}</span>
        </div>
      )}

      {wishlistError && (
        <div
          className="wishlist-toast error"
          role="alert"
          aria-live="assertive"
        >
          <span className="wishlist-toast-icon">
            !
          </span>

          <span>{wishlistError}</span>
        </div>
      )}

      <div className="page-title">
        <h1>Browse Books</h1>

        <p>
          Showing {books.length} results
        </p>
      </div>

      <div className="book-grid">
        {books.map((book) => {
          const isAddingToWishlist =
            wishlistLoadingId === book.book_id;

          return (
            <article
              className="book-card-ui"
              key={book.book_id}
            >
              <div className="book-image">
                <img
                  src={getImageUrl(book.book_cover)}
                  alt={book.title || "Book"}
                  onError={(event) => {
                    event.currentTarget.src =
                      FALLBACK_IMAGE;
                  }}
                />

                <span
                  className={
                    Number(book.available_copies) > 0
                      ? "status available"
                      : "status borrowed"
                  }
                >
                  {Number(book.available_copies) > 0
                    ? "Available"
                    : "Borrowed"}
                </span>

                <button
                  type="button"
                  className="wish-btn"
                  onClick={() =>
                    addBookToWishlist(book.book_id)
                  }
                  disabled={isAddingToWishlist}
                  aria-label={`Add ${
                    book.title || "book"
                  } to wishlist`}
                  title="Add to wishlist"
                >
                  {isAddingToWishlist ? "…" : "♡"}
                </button>
              </div>

              <div className="book-info">
                <span className="category">
                  {book.category_name || "Book"}
                </span>

                <h3>
                  {book.title || "Untitled Book"}
                </h3>

                <p>
                  {book.author || "Unknown Author"}
                </p>

                <div className="rating">
                  ⭐{" "}
                  {Number(book.rating || 0).toFixed(1)}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openBookDetails(book)
                  }
                >
                  View Details
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {modalOpen && selectedBook && (
        <div
          className="book-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="book-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <button
              type="button"
              className="modal-back"
              onClick={closeModal}
            >
              ←
            </button>

            <button
              type="button"
              className="modal-close"
              onClick={closeModal}
            >
              ×
            </button>

            <div className="modal-header">
              <h3>📚 Book Details</h3>

              <p>
                Preview this book before borrowing
              </p>
            </div>

            <div className="modal-content">
              <div className="modal-left">
                <img
                  src={getImageUrl(
                    selectedBook.book_cover
                  )}
                  alt={
                    selectedBook.title || "Book"
                  }
                  onError={(event) => {
                    event.currentTarget.src =
                      FALLBACK_IMAGE;
                  }}
                />

                <div className="modal-tags">
                  <span>
                    {selectedBook.category_name ||
                      "Book"}
                  </span>

                  <span>
                    ⭐{" "}
                    {Number(
                      selectedBook.rating || 0
                    ).toFixed(1)}
                  </span>

                  <span className="green-tag">
                    {Number(
                      selectedBook.available_copies
                    ) > 0
                      ? "Available"
                      : "Borrowed"}
                  </span>
                </div>
              </div>

              <div className="modal-right">
                <h2>
                  {selectedBook.title ||
                    "Untitled Book"}
                </h2>

                <p className="modal-author">
                  {selectedBook.author ||
                    "Unknown Author"}
                </p>

                <hr />

                <h4>Summary</h4>

                <p className="modal-summary">
                  {selectedBook.summary ||
                    selectedBook.description ||
                    "No summary available for this book."}
                </p>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="rent-btn"
                    onClick={rentBook}
                    disabled={
                      Number(
                        selectedBook.available_copies
                      ) <= 0
                    }
                  >
                    📖 Rent Book
                  </button>

                  <button
                    type="button"
                    className="wishlist-btn"
                    onClick={
                      addSelectedBookToWishlist
                    }
                    disabled={
                      wishlistLoadingId ===
                      selectedBook.book_id
                    }
                  >
                    {wishlistLoadingId ===
                    selectedBook.book_id
                      ? "Adding..."
                      : "♡ Add to Wishlist"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;