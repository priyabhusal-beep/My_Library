import { useEffect, useState } from "react";
import { booksAPI } from "../api/api";

const emptyForm = {
  title: "",
  author: "",
  category_name: "",
  summary: "",
  total_copies: "",
  available_copies: "",
  language: "English",
  image: null,
  old_cover: "",
};

const getCoverUrl = (cover) => {
  if (!cover) return "/default-book.png";
  if (cover.startsWith("http")) return cover;
  if (cover.startsWith("/uploads")) return `http://localhost:5000${cover}`;
  return `http://localhost:5000/uploads/${cover}`;
};

const ManageBooks = () => {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const fetchBooks = async () => {
    try {
      const res = await booksAPI.getAll();
      setBooks(res.data?.books || []);
    } catch (error) {
      console.error("Fetch books error:", error.response?.data || error);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setForm({ ...form, image: e.target.files[0] || null });
  };

  const saveBook = async () => {
    if (!form.title || !form.author || !form.category_name) {
      alert("Please fill title, author, and category.");
      return;
    }

    const data = new FormData();
    data.append("title", form.title);
    data.append("author", form.author);
    data.append("category_name", form.category_name);
    data.append("summary", form.summary || "");
    data.append("total_copies", form.total_copies || 0);
    data.append(
      "available_copies",
      form.available_copies || form.total_copies || 0
    );
    data.append("language", form.language || "English");
    data.append("old_cover", form.old_cover || "");

    if (form.image) {
      data.append("book_cover", form.image);
    }

    try {
      if (editingId) {
        await booksAPI.update(editingId, data);
      } else {
        await booksAPI.add(data);
      }

      setForm(emptyForm);
      setEditingId(null);
      fetchBooks();
      alert(editingId ? "Book updated successfully!" : "Book added successfully!");
    } catch (error) {
      const realError = error.response?.data?.error || error.message;
      console.log("SAVE BOOK ERROR:", error.response?.data || error);
      alert(realError);
    }
  };

  const editBook = (book) => {
    setEditingId(book.book_id);

    setForm({
      title: book.title || "",
      author: book.author || "",
      category_name: book.category_name || "",
      summary: book.summary || book.description || "",
      total_copies: book.total_copies || "",
      available_copies: book.available_copies || "",
      language: book.language || "English",
      image: null,
      old_cover: book.book_cover || "",
    });
  };

  const deleteBook = async (id) => {
    if (!confirm("Delete this book?")) return;

    try {
      await booksAPI.delete(id);
      fetchBooks();
    } catch (error) {
      alert(error.response?.data?.error || "Could not delete book.");
    }
  };

  return (
    <div className="admin-page">
      <h1>Manage Books</h1>
      <p>Add books that will appear in the user dashboard.</p>

      <section className="admin-card admin-book-form">
        <div className="form-grid">
          <input
            name="title"
            placeholder="Book Title"
            value={form.title}
            onChange={handleChange}
          />

          <input
            name="author"
            placeholder="Author"
            value={form.author}
            onChange={handleChange}
          />

          <select
            name="category_name"
            value={form.category_name}
            onChange={handleChange}
          >
            <option value="">Select Category</option>
            <option value="Self Growth">Self Growth</option>
            <option value="Science">Science</option>
            <option value="Romance">Romance</option>
            <option value="Technical">Technical</option>
            <option value="Novel">Novel</option>
            <option value="Adventure">Adventure</option>
            <option value="Serial Killer">Serial Killer</option>
          </select>

          <input
            name="language"
            placeholder="Language"
            value={form.language}
            onChange={handleChange}
          />

          <input
            name="total_copies"
            type="number"
            placeholder="Total Copies"
            value={form.total_copies}
            onChange={handleChange}
          />

          <input
            name="available_copies"
            type="number"
            placeholder="Available Copies"
            value={form.available_copies}
            onChange={handleChange}
          />

          <input type="file" accept="image/*" onChange={handleImageChange} />

          <textarea
            name="summary"
            placeholder="Book Summary"
            value={form.summary}
            onChange={handleChange}
          />
        </div>

        <div className="form-actions">
          <button type="button" onClick={saveBook}>
            {editingId ? "Update Book" : "+ Add Book"}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </section>

      <section className="admin-card table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Cover</th>
              <th>Book Details</th>
              <th>Category</th>
              <th>Language</th>
              <th>Copies</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {books.map((book) => (
              <tr key={book.book_id}>
                <td>
                  <img
                    className="admin-book-cover"
                    src={getCoverUrl(book.book_cover)}
                    alt={book.title}
                    onError={(e) => {
                      e.currentTarget.src = "/default-book.png";
                    }}
                  />
                </td>

                <td>
                  <strong>{book.title}</strong>
                  <span>{book.author}</span>
                  <small>
                    {book.summary || book.description || "No summary added."}
                  </small>
                </td>

                <td>
                  <span className="status-pill blue-pill">
                    {book.category_name || "Book"}
                  </span>
                </td>

                <td>{book.language || "English"}</td>

                <td>
                  {book.available_copies || 0}/{book.total_copies || 0}
                </td>

                <td>
                  <button className="edit-btn" onClick={() => editBook(book)}>
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteBook(book.book_id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {books.length === 0 && <div className="admin-empty">No books found.</div>}
      </section>
    </div>
  );
};

export default ManageBooks;