import { useEffect, useState } from "react";
import { wishlistAPI } from "../api/api";
import { getImageUrl, FALLBACK_IMAGE } from "../utils/imageUrl";

const Wishlist = () => {
  const [items, setItems] = useState([]);

  const fetchWishlist = async () => {
    try {
      const res = await wishlistAPI.getAll();
      setItems(res.data?.wishlist || []);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeItem = async (bookId) => {
    try {
      await wishlistAPI.remove(bookId);
      fetchWishlist();
    } catch {
      alert("Could not remove book.");
    }
  };

  return (
    <>
      <div className="page-title">
        <h1>Your Wishlist</h1>
        <p>Manage and organize your saved books.</p>
      </div>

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
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {items.map((book) => (
              <tr key={book.book_id}>
                <td>
                  <img
                    className="table-cover"
                    src={getImageUrl(book.book_cover)}
                    alt={book.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </td>

                <td><strong>{book.title}</strong></td>
                <td>{book.author}</td>
                <td>⭐ {Number(book.rating || 0).toFixed(1)}</td>

                <td>
                  <span className="pill blue">{book.category_name || "Book"}</span>
                </td>

                <td>
                  <span className="pill green">In Library</span>
                </td>

                <td>
                  <button className="icon-action">❤️</button>
                  <button
                    className="icon-action delete"
                    onClick={() => removeItem(book.book_id)}
                  >
                    🗑
                  </button>
                </td>

                
              </tr>
            ))}
          </tbody>
        </table>

        {items.length === 0 && <div className="empty-state">No wishlist books yet.</div>}
      </div>
    </>
  );
};

export default Wishlist;