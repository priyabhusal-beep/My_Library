import pool from '../config/database.js';

export const addReview = async (req, res) => {
  const { book_id, rating, review_text } = req.body;
  const user_id = req.user.user_id;

  try {
    // Validation
    if (!book_id || !rating) {
      return res.status(400).json({ error: 'Book ID and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if book exists
    const bookCheck = await pool.query('SELECT book_id FROM books WHERE book_id = $1', [book_id]);
    if (bookCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Insert or update review
    const result = await pool.query(
      `INSERT INTO reviews (book_id, user_id, rating, review_text) 
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (book_id, user_id) 
       DO UPDATE SET rating = $3, review_text = $4, created_at = CURRENT_TIMESTAMP
       RETURNING review_id, rating, review_text, created_at`,
      [book_id, user_id, rating, review_text || null]
    );

    // Update book rating
    await updateBookRating(book_id);

    res.status(201).json({
      message: 'Review added successfully',
      review: result.rows[0]
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getReviews = async (req, res) => {
  const { book_id } = req.params;

  try {
    const result = await pool.query(
      `SELECT 
        r.review_id, r.book_id, r.user_id, r.rating, r.review_text, r.created_at,
        u.full_name, u.profile_image
       FROM reviews r
       JOIN users u ON r.user_id = u.user_id
       WHERE r.book_id = $1
       ORDER BY r.created_at DESC`,
      [book_id]
    );

    res.json({
      total: result.rows.length,
      reviews: result.rows
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteReview = async (req, res) => {
  const { review_id } = req.params;
  const user_id = req.user.user_id;

  try {
    // Check ownership
    const reviewCheck = await pool.query(
      'SELECT book_id FROM reviews WHERE review_id = $1 AND user_id = $2',
      [review_id, user_id]
    );

    if (reviewCheck.rows.length === 0) {
      return res.status(403).json({ error: 'You can only delete your own reviews' });
    }

    const bookId = reviewCheck.rows[0].book_id;

    await pool.query('DELETE FROM reviews WHERE review_id = $1', [review_id]);

    // Update book rating
    await updateBookRating(bookId);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Helper function to update book rating
async function updateBookRating(bookId) {
  try {
    const result = await pool.query(
      'SELECT AVG(rating) as avg_rating FROM reviews WHERE book_id = $1',
      [bookId]
    );

    const avgRating = result.rows[0].avg_rating || 0;

    await pool.query(
      'UPDATE books SET rating = $1 WHERE book_id = $2',
      [parseFloat(avgRating).toFixed(2), bookId]
    );
  } catch (error) {
    console.error('Update rating error:', error);
  }
}