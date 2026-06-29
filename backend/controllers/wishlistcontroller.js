import pool from '../config/database.js';

export const addToWishlist = async (req, res) => {
  const { book_id } = req.body;
  const user_id = req.user.user_id;

  try {
    if (!book_id) {
      return res.status(400).json({ error: 'Book ID is required' });
    }

    // Check if book exists
    const bookCheck = await pool.query('SELECT book_id FROM books WHERE book_id = $1', [book_id]);
    if (bookCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Add to wishlist (ignore if already exists)
    const result = await pool.query(
      `INSERT INTO wishlist (user_id, book_id) VALUES ($1, $2) 
       ON CONFLICT DO NOTHING
       RETURNING wishlist_id`,
      [user_id, book_id]
    );

    if (result.rows.length === 0) {
      return res.status(200).json({ message: 'Already in wishlist' });
    }

    res.status(201).json({
      message: 'Book added to wishlist successfully',
      wishlist_id: result.rows[0].wishlist_id
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getWishlist = async (req, res) => {
  const user_id = req.user.user_id;

  try {
    const result = await pool.query(
      `SELECT 
        w.wishlist_id, w.added_at,
        b.book_id, b.title, b.author, b.isbn, b.description, 
        b.publication_year, b.total_copies, b.available_copies, 
        b.book_cover, b.rating,
        c.name as category_name
       FROM wishlist w
       JOIN books b ON w.book_id = b.book_id
       LEFT JOIN categories c ON b.category_id = c.category_id
       WHERE w.user_id = $1 AND b.is_active = true
       ORDER BY w.added_at DESC`,
      [user_id]
    );

    res.json({
      total: result.rows.length,
      wishlist: result.rows
    });
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const removeFromWishlist = async (req, res) => {
  const { book_id } = req.params;
  const user_id = req.user.user_id;

  try {
    const result = await pool.query(
      'DELETE FROM wishlist WHERE user_id = $1 AND book_id = $2 RETURNING wishlist_id',
      [user_id, book_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found in wishlist' });
    }

    res.json({ message: 'Removed from wishlist successfully' });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const checkWishlist = async (req, res) => {
  const { book_id } = req.params;
  const user_id = req.user.user_id;

  try {
    const result = await pool.query(
      'SELECT wishlist_id FROM wishlist WHERE user_id = $1 AND book_id = $2',
      [user_id, book_id]
    );

    res.json({
      inWishlist: result.rows.length > 0
    });
  } catch (error) {
    console.error('Check wishlist error:', error);
    res.status(500).json({ error: error.message });
  }
};