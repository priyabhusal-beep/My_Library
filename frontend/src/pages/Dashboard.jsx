import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { booksAPI, wishlistAPI } from "../api/api";
import { getImageUrl, FALLBACK_IMAGE } from "../utils/imageUrl";

const Dashboard = () => {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await booksAPI.getAll();
      setBooks(res.data?.books || []);
    } catch (error) {
      console.error("Books error:", error);
      setBooks([]);
    }
  };

  const openBookDetails = (book) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedBook(null);
  };

  const addToWishlist = async () => {
    if (!selectedBook?.book_id) return;

    try {
      await wishlistAPI.add(selectedBook.book_id);
      alert("Book added to wishlist!");
    } catch (error) {
      alert(error.response?.data?.error || "Could not add to wishlist.");
    }
  };

  const rentBook = () => {
    if (!selectedBook?.book_id) return;
    navigate(`/rental/${selectedBook.book_id}`);
  };

  return (
    <>
      <div className="page-title">
        <h1>Browse Books</h1>
        <p>Showing {books.length} results</p>
      </div>

      <div className="book-grid">
        {books.map((book) => (
          <div className="book-card-ui" key={book.book_id}>
            <div className="book-image">
              <img
                src={getImageUrl(book.book_cover)}
                alt={book.title || "Book"}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />

              <span
                className={
                  Number(book.available_copies) > 0
                    ? "status available"
                    : "status borrowed"
                }
              >
                {Number(book.available_copies) > 0 ? "Available" : "Borrowed"}
              </span>

              <button
                className="wish-btn"
                onClick={() => openBookDetails(book)}
              >
                ♡
              </button>
            </div>

            <div className="book-info">
              <span className="category">
                {book.category_name || "Book"}
              </span>

              <h3>{book.title || "Untitled Book"}</h3>
              <p>{book.author || "Unknown Author"}</p>

              <div className="rating">
                ⭐ {Number(book.rating || 0).toFixed(1)}
              </div>

              <button onClick={() => openBookDetails(book)}>
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && selectedBook && (
        <div className="book-modal-overlay" onClick={closeModal}>
          <div className="book-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-back" onClick={closeModal}>
              ←
            </button>

            <button className="modal-close" onClick={closeModal}>
              ×
            </button>

            <div className="modal-header">
              <h3>📚 Book Details</h3>
              <p>Preview this book before borrowing</p>
            </div>

            <div className="modal-content">
              <div className="modal-left">
                <img
                  src={getImageUrl(selectedBook.book_cover)}
                  alt={selectedBook.title || "Book"}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />

                <div className="modal-tags">
                  <span>
                    {selectedBook.category_name || "Book"}
                  </span>

                  <span>
                    ⭐ {Number(selectedBook.rating || 0).toFixed(1)}
                  </span>

                  <span className="green-tag">
                    {Number(selectedBook.available_copies) > 0
                      ? "Available"
                      : "Borrowed"}
                  </span>
                </div>
              </div>

              <div className="modal-right">
                <h2>{selectedBook.title || "Untitled Book"}</h2>
                <p className="modal-author">
                  {selectedBook.author || "Unknown Author"}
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
                    className="rent-btn"
                    onClick={rentBook}
                    disabled={Number(selectedBook.available_copies) <= 0}
                  >
                    📖 Rent Book
                  </button>

                  <button
                    className="wishlist-btn"
                    onClick={addToWishlist}
                  >
                    ♡ Add to Wishlist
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