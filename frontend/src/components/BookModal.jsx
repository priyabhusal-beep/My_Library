import { useState } from 'react';
import { wishlistAPI } from '../api/api';
import { useNavigate } from 'react-router-dom';
import '../styles/bookcard.css';

const BookCard = ({ book }) => {
  const [isInWishlist, setIsInWishlist] = useState(false);
  const navigate = useNavigate();

  // Safe rating value
  const safeRating = book?.rating ? parseFloat(book.rating) : 0;
  const roundedRating = Math.round(safeRating);

  const handleAddToWishlist = async (e) => {
    e.preventDefault();
    try {
      await wishlistAPI.add(book.book_id);
      setIsInWishlist(true);
    } catch (error) {
      console.error('Error adding to wishlist:', error);
    }
  };

  const handleBorrow = () => {
    navigate(`/rental/${book.book_id}`);
  };

  // Default values if data is missing
  const title = book?.title || 'Untitled';
  const author = book?.author || 'Unknown Author';
  const category = book?.category_name || 'Uncategorized';
  const cover = book?.book_cover || '/default-book.png';
  const availableCopies = book?.available_copies || 0;
  const totalCopies = book?.total_copies || 1;

  return (
    <div className="book-card">
      <div className="book-card-header">
        <div className="book-cover">
          <img
            src={cover}
            alt={title}
            onError={(e) => { e.target.src = '/default-book.png'; }}
          />
          <div className="book-overlay">
            <button
              className="btn-wishlist"
              onClick={handleAddToWishlist}
              title="Add to wishlist"
            >
              {isInWishlist ? '❤️' : '🤍'}
            </button>
          </div>
        </div>

        {availableCopies === 0 && (
          <div className="unavailable-badge">Not Available</div>
        )}
      </div>

      <div className="book-card-body">
        <h3 className="book-title" title={title}>
          {title}
        </h3>

        <p className="book-author">{author}</p>

        <div className="book-rating">
          <span className="stars">
            {roundedRating > 0 ? '⭐'.repeat(Math.min(roundedRating, 5)) : '☆☆☆☆☆'}
          </span>
          <span className="rating-value">
            ({safeRating > 0 ? safeRating.toFixed(1) : '0.0'})
          </span>
        </div>

        <p className="book-category">
          <span className="category-badge">{category}</span>
        </p>

        <div className="book-availability">
          <span className={`availability-badge ${availableCopies > 0 ? 'in-stock' : 'out-of-stock'}`}>
            {availableCopies > 0 
              ? `${availableCopies}/${totalCopies} Available` 
              : 'Out of Stock'}
          </span>
        </div>
      </div>

      <div className="book-card-footer">
        <button
          className="btn-borrow"
          onClick={handleBorrow}
          disabled={availableCopies === 0}
        >
          📚 Borrow Now
        </button>
      </div>
    </div>
  );
};

export default BookCard;