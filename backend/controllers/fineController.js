import { pool } from '../server.js'

// Get user's fines
export const getMyFines = async (req, res) => {
  try {
    const userId = req.user.userId

    const result = await pool.query(
      `SELECT 
        f.fine_id, f.fine_amount, f.is_paid, f.paid_date, f.created_at,
        t.transaction_id, b.title, b.author
      FROM fines f
      JOIN transactions t ON f.transaction_id = t.transaction_id
      JOIN books b ON t.book_id = b.book_id
      WHERE f.user_id = $1
      ORDER BY f.created_at DESC`,
      [userId]
    )

    // Calculate total outstanding fines
    const totalResult = await pool.query(
      'SELECT SUM(fine_amount) as total FROM fines WHERE user_id = $1 AND is_paid = false',
      [userId]
    )

    const totalFines = totalResult.rows[0].total || 0

    res.json({
      success: true,
      fines: result.rows,
      totalFines
    })
  } catch (error) {
    console.error('Get my fines error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

// Get all fines (Admin)
export const getAllFines = async (req, res) => {
  try {
    const { page = 1, limit = 20, isPaid } = req.query
    const offset = (page - 1) * limit

    let query = `
      SELECT 
        f.fine_id, f.fine_amount, f.is_paid, f.paid_date, f.created_at,
        u.user_id, u.full_name, u.email,
        b.title
      FROM fines f
      JOIN users u ON f.user_id = u.user_id
      JOIN transactions t ON f.transaction_id = t.transaction_id
      JOIN books b ON t.book_id = b.book_id
    `

    const params = []

    if (isPaid !== undefined) {
      query += ' WHERE f.is_paid = $1'
      params.push(isPaid === 'true')
    }

    query += ' ORDER BY f.created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2)
    params.push(limit, offset)

    const result = await pool.query(query, params)

    // Get total
    let countQuery = 'SELECT COUNT(*) as total FROM fines'
    const countParams = []

    if (isPaid !== undefined) {
      countQuery += ' WHERE is_paid = $1'
      countParams.push(isPaid === 'true')
    }

    const countResult = await pool.query(countQuery, countParams)

    res.json({
      success: true,
      fines: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].total),
        page: parseInt(page),
        limit: parseInt(limit)
      }
    })
  } catch (error) {
    console.error('Get all fines error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

// Pay fine
export const payFine = async (req, res) => {
  try {
    const { fineId } = req.params
    const userId = req.user.userId

    // Verify fine belongs to user
    const fineResult = await pool.query(
      'SELECT * FROM fines WHERE fine_id = $1 AND user_id = $2',
      [fineId, userId]
    )

    if (fineResult.rows.length === 0) {
      return res.status(404).json({ message: 'Fine not found' })
    }

    const fine = fineResult.rows[0]

    if (fine.is_paid) {
      return res.status(400).json({ message: 'Fine already paid' })
    }

    // Update fine
    const result = await pool.query(
      'UPDATE fines SET is_paid = true, paid_date = NOW() WHERE fine_id = $1 RETURNING *',
      [fineId]
    )

    // Create notification
    await pool.query(
      `INSERT INTO notifications (user_id, type, title, message)
      VALUES ($1, $2, $3, $4)`,
      [userId, 'payment_confirmation', 'Fine Paid', `Fine of ₹${fine.fine_amount} has been paid successfully.`]
    )

    res.json({
      success: true,
      message: 'Fine paid successfully',
      fine: result.rows[0]
    })
  } catch (error) {
    console.error('Pay fine error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}

// Calculate fine for a transaction
export const calculateFine = async (req, res) => {
  try {
    const { transactionId } = req.params

    const result = await pool.query(
      'SELECT due_date FROM transactions WHERE transaction_id = $1',
      [transactionId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    const dueDate = new Date(result.rows[0].due_date)
    const returnDate = new Date()
    let fineAmount = 0

    if (returnDate > dueDate) {
      const daysOverdue = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24))
      fineAmount = daysOverdue * parseInt(process.env.FINE_AMOUNT_PER_DAY || 5)
    }

    res.json({
      success: true,
      fineAmount,
      daysOverdue: fineAmount > 0 ? Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24)) : 0
    })
  } catch (error) {
    console.error('Calculate fine error:', error)
    res.status(500).json({ message: 'Server error', error: error.message })
  }
}