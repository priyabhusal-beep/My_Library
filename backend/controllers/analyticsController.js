import pool from "../config/database.js";

export const getAdminStats = async (req, res) => {
  try {
    const totalBooksResult = await pool.query(`
      SELECT COUNT(*)::int AS count FROM books
    `);

    const totalUsersResult = await pool.query(`
      SELECT COUNT(*)::int AS count 
      FROM users 
      WHERE role = 'student'
    `);

    const booksIssuedResult = await pool.query(`
      SELECT COUNT(*)::int AS count 
      FROM transactions 
      WHERE status = 'borrowed'
    `);

    const overdueResult = await pool.query(`
      SELECT COUNT(*)::int AS count 
      FROM transactions 
      WHERE status = 'borrowed'
      AND due_date < CURRENT_DATE
    `);

    const fineResult = await pool.query(`
      SELECT COALESCE(SUM(fine_amount), 0)::numeric AS total
      FROM fines
      WHERE is_paid = true
    `);

    res.json({
      success: true,
      stats: {
        totalBooks: totalBooksResult.rows[0].count,
        totalUsers: totalUsersResult.rows[0].count,
        booksIssued: booksIssuedResult.rows[0].count,
        overdue: overdueResult.rows[0].count,
        fineCollected: Number(fineResult.rows[0].total),
      },
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ error: error.message });
  }
};