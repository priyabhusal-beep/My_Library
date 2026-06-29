import { useState, useEffect } from 'react';
import { transactionsAPI } from '../api/api';

import '../styles/mybooks.css';

const API_URL = 'http://localhost:5000';

const getImageUrl = (imagePath) => {
  if (!imagePath) return '/default-book.png';
  if (imagePath.startsWith('http')) return imagePath;
  return `${API_URL}${imagePath}`;
};

const MyBooks = ({ user, logout }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserBooks();
  }, []);

  const fetchUserBooks = async () => {
    try {
      const response = await transactionsAPI.getAll();
      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReturnBook = async (transactionId) => {
    try {
      await transactionsAPI.return(transactionId);
      alert('Book returned successfully!');
      fetchUserBooks();
    } catch (error) {
      alert(error.response?.data?.error || 'Error returning book');
    }
  };

  const getStatus = (transaction) => {
    if (transaction.status === 'returned' || transaction.status === 'returned_overdue') {
      return 'Returned';
    }

    const today = new Date();
    const dueDate = new Date(transaction.due_date);

    return today > dueDate ? 'Overdue' : 'Active';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Overdue':
        return 'overdue';
      case 'Returned':
        return 'returned';
      default:
        return 'active';
    }
  };

  return (
    <div className="mybooks-container">
      <Sidebar user={user} logout={logout} />
      <Navbar user={user} logout={logout} />

      <div className="mybooks-content">
        <div className="mybooks-header">
          <h1>📖 My Books</h1>
          <p>Your borrowed books and reading history</p>
        </div>

        {loading ? (
          <div className="loading">Loading your books...</div>
        ) : transactions.length > 0 ? (
          <div className="mybooks-grid">
            {transactions.map((transaction) => {
              const status = getStatus(transaction);

              const daysRemaining = Math.ceil(
                (new Date(transaction.due_date) - new Date()) /
                  (1000 * 60 * 60 * 24)
              );

              return (
                <div key={transaction.transaction_id} className="mybook-card">
                  <div className="mybook-cover">
                    <img
                      src={getImageUrl(transaction.book_cover)}
                      alt={transaction.title || 'Book'}
                      onError={(e) => {
                        e.currentTarget.src = '/default-book.png';
                      }}
                    />

                    <span className={`status-badge ${getStatusColor(status)}`}>
                      {status}
                    </span>
                  </div>

                  <div className="mybook-info">
                    <h3>{transaction.title}</h3>
                    <p className="author">{transaction.author}</p>

                    <div className="book-dates">
                      <div className="date-item">
                        <span className="label">Issued:</span>
                        <span className="value">
                          {new Date(transaction.issue_date).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="date-item">
                        <span className="label">Due:</span>
                        <span className="value">
                          {new Date(transaction.due_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {status !== 'Returned' && (
                      <div className={`days-remaining ${daysRemaining <= 3 ? 'urgent' : ''}`}>
                        {daysRemaining > 0 ? (
                          <span>📅 {daysRemaining} days remaining</span>
                        ) : (
                          <span>⚠️ Overdue by {Math.abs(daysRemaining)} days</span>
                        )}
                      </div>
                    )}

                    {transaction.return_date && (
                      <div className="return-date">
                        <span>
                          Returned:{' '}
                          {new Date(transaction.return_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {status !== 'Returned' && (
                      <button
                        className="btn-return"
                        onClick={() => handleReturnBook(transaction.transaction_id)}
                      >
                        ✓ Return Book
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-books">
            <div className="empty-icon">📚</div>
            <h2>No books borrowed yet</h2>
            <p>Start exploring and borrow your first book!</p>
            <a href="/dashboard" className="btn-primary">
              Browse Books
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBooks;