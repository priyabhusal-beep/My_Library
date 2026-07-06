import { useState, useEffect } from 'react'
import { api } from '../api/api'

export default function LibraryHub() {
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState(['All'])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const token = localStorage.getItem('token')

  useEffect(() => {
    loadCategories()
    loadBooks()
  }, [selectedCategory, search])

  const loadCategories = async () => {
    try {
      const result = await api.getCategories()
      setCategories(result.categories || ['All'])
    } catch (error) {
      console.error('Failed to load categories:', error)
    }
  }

  const loadBooks = async () => {
    setLoading(true)
    try {
      const params = { page: 1, limit: 20 }
      if (selectedCategory !== 'All') params.category = selectedCategory
      if (search) params.search = search

      const result = await api.getBooks(params)
      setBooks(result.books || [])
    } catch (error) {
      console.error('Failed to load books:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="libraryhub">
      <div className="libraryhub-header">
        <h1>📚 Library Hub</h1>
      </div>

      <div className="libraryhub-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search books, authors, genres..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-box">
          <label>Filter by Category:</label>
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading books...</div>
      ) : (
        <table className="books-table">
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
            {books.map(book => (
              <tr key={book.book_id}>
                <td>
                  <img src={book.book_cover} alt={book.title} className="table-cover" />
                </td>
                <td><strong>{book.title}</strong></td>
                <td>{book.author}</td>
                <td>⭐ 4.8</td>
                <td>
                  <span className={`badge badge-${book.category?.toLowerCase() || 'novel'}`}>
                    {book.category}
                  </span>
                </td>
                <td>
                  <span className={`badge ${book.available_copies > 0 ? 'badge-available' : 'badge-unavailable'}`}>
                    {book.available_copies > 0 ? 'In Library' : 'Out of Stock'}
                  </span>
                </td>
                <td>
                  <button className="btn-action" disabled={book.available_copies <= 0}>
                    Borrow
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}