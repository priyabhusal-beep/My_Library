import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { booksAPI } from "../api/api";
import { getImageUrl } from "../utils/imageUrl";

const Browse = () => {
  const [books, setBooks] = useState([]);
  const [filtered, setFiltered] = useState([]);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    booksAPI.getAll().then((res) => {
      const data = res.data.books || [];
      setBooks(data);
      setFiltered(data);
    });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get("search") || "";
    const genre = params.get("genre") || "All Genres";

    let result = books;

    if (search) {
      result = result.filter((book) =>
        `${book.title} ${book.author} ${book.category_name} ${book.description}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (genre !== "All Genres") {
      result = result.filter((book) =>
        `${book.category_name} ${book.description}`
          .toLowerCase()
          .includes(genre.toLowerCase())
      );
    }

    setFiltered(result);
  }, [location.search, books]);

  return (
    <div className="search-page">
      <div className="table-card">
        <table className="book-table">
          <thead>
            <tr>
              <th>Cover</th>
              <th>Title</th>
              <th>Author</th>
              <th>Rating</th>
              <th>Category</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((book) => (
              <tr key={book.book_id}>
                <td>
                  <img
                    className="table-cover"
                    src={getImageUrl(book.book_cover)}
                    alt={book.title}
                    onError={(e) => {
                      e.currentTarget.src = "/default-book.png";
                    }}
                  />
                </td>

                <td>
                  <strong>{book.title}</strong>
                  <small>{book.author}</small>
                </td>

                <td>{book.author}</td>

                <td>
                  <span className="rating-star">⭐</span>{" "}
                  {Number(book.rating || 0).toFixed(1)}
                </td>

                <td>
                  <span className="pill blue">
                    {book.category_name || "Book"}
                  </span>
                </td>

                <td>
                  <span className="pill green">
                    {book.available_copies > 0 ? "In Library" : "Out of Stock"}
                  </span>
                </td>

                <td>
                  <button
                    className="small-btn"
                    onClick={() => navigate(`/rental/${book.book_id}`)}
                  >
                    Borrow
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="empty-state">No books found.</div>
        )}
      </div>
    </div>
  );
};

export default Browse;