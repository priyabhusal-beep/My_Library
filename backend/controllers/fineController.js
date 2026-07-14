import pool from "../config/database.js";

// Get the logged-in user's fines
export const getMyFines = async (req, res) => {
  try {
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    const result = await pool.query(
      `
      SELECT
        f.fine_id,
        f.transaction_id,
        f.fine_amount,
        f.is_paid,
        f.paid_date,
        f.created_at,
        t.issue_date,
        t.due_date,
        t.return_date,
        b.book_id,
        b.title,
        b.author,
        b.book_cover
      FROM fines f
      JOIN transactions t
        ON f.transaction_id = t.transaction_id
      JOIN books b
        ON t.book_id = b.book_id
      WHERE f.user_id = $1
      ORDER BY f.created_at DESC
      `,
      [userId]
    );

    const totalResult = await pool.query(
      `
      SELECT
        COALESCE(
          SUM(fine_amount) FILTER (WHERE is_paid = FALSE),
          0
        ) AS outstanding_total,

        COALESCE(
          SUM(fine_amount) FILTER (WHERE is_paid = TRUE),
          0
        ) AS paid_total
      FROM fines
      WHERE user_id = $1
      `,
      [userId]
    );

    return res.status(200).json({
      success: true,
      fines: result.rows,
      summary: {
        outstandingTotal: Number(
          totalResult.rows[0].outstanding_total
        ),
        paidTotal: Number(totalResult.rows[0].paid_total),
        totalRecords: result.rows.length,
      },
    });
  } catch (error) {
    console.error("Get my fines error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not retrieve fines",
    });
  }
};

// Get all fines for admin
export const getAllFines = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 20, 1),
      100
    );

    const offset = (page - 1) * limit;
    const isPaid = req.query.isPaid;

    const values = [];
    const conditions = [];

    if (isPaid === "true" || isPaid === "false") {
      values.push(isPaid === "true");
      conditions.push(`f.is_paid = $${values.length}`);
    }

    let query = `
      SELECT
        f.fine_id,
        f.transaction_id,
        f.fine_amount,
        f.is_paid,
        f.paid_date,
        f.created_at,
        u.user_id,
        u.full_name,
        u.email,
        b.book_id,
        b.title,
        b.author
      FROM fines f
      JOIN users u
        ON f.user_id = u.user_id
      JOIN transactions t
        ON f.transaction_id = t.transaction_id
      JOIN books b
        ON t.book_id = b.book_id
    `;

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }

    values.push(limit);
    const limitIndex = values.length;

    values.push(offset);
    const offsetIndex = values.length;

    query += `
      ORDER BY f.created_at DESC
      LIMIT $${limitIndex}
      OFFSET $${offsetIndex}
    `;

    const result = await pool.query(query, values);

    const countValues = [];
    let countQuery = `
      SELECT COUNT(*)::int AS total
      FROM fines f
    `;

    if (isPaid === "true" || isPaid === "false") {
      countValues.push(isPaid === "true");
      countQuery += ` WHERE f.is_paid = $1`;
    }

    const countResult = await pool.query(
      countQuery,
      countValues
    );

    return res.status(200).json({
      success: true,
      fines: result.rows,
      pagination: {
        total: countResult.rows[0].total,
        page,
        limit,
        totalPages: Math.ceil(
          countResult.rows[0].total / limit
        ),
      },
    });
  } catch (error) {
    console.error("Get all fines error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not retrieve fines",
    });
  }
};

// Mark a user's fine as paid
export const payFine = async (req, res) => {
  const client = await pool.connect();

  try {
    const fineId = Number(req.params.fineId);
    const userId = req.user?.user_id;

    if (!fineId) {
      return res.status(400).json({
        success: false,
        error: "Valid fine ID is required",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    await client.query("BEGIN");

    const fineResult = await client.query(
      `
      SELECT fine_id, fine_amount, is_paid
      FROM fines
      WHERE fine_id = $1
        AND user_id = $2
      FOR UPDATE
      `,
      [fineId, userId]
    );

    if (fineResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        error: "Fine not found",
      });
    }

    const fine = fineResult.rows[0];

    if (fine.is_paid) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        error: "Fine is already paid",
      });
    }

    const updatedResult = await client.query(
      `
      UPDATE fines
      SET
        is_paid = TRUE,
        paid_date = CURRENT_DATE
      WHERE fine_id = $1
      RETURNING *
      `,
      [fineId]
    );

    await client.query(
      `
      INSERT INTO notifications
        (user_id, type, title, message)
      VALUES
        ($1, $2, $3, $4)
      `,
      [
        userId,
        "payment_confirmation",
        "Fine paid",
        `Your fine of Rs. ${Number(
          fine.fine_amount
        ).toFixed(2)} was paid successfully.`,
      ]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Fine paid successfully",
      fine: updatedResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Pay fine error:", error);

    return res.status(500).json({
      success: false,
      error: "Fine payment failed",
    });
  } finally {
    client.release();
  }
};

// Calculate a possible fine before returning a book
export const calculateFine = async (req, res) => {
  try {
    const transactionId = Number(
      req.params.transactionId
    );

    if (!transactionId) {
      return res.status(400).json({
        success: false,
        error: "Valid transaction ID is required",
      });
    }

    const result = await pool.query(
      `
      SELECT due_date, return_date
      FROM transactions
      WHERE transaction_id = $1
      `,
      [transactionId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Transaction not found",
      });
    }

    const transaction = result.rows[0];
    const dueDate = new Date(transaction.due_date);
    const comparisonDate = transaction.return_date
      ? new Date(transaction.return_date)
      : new Date();

    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    const daysOverdue =
      comparisonDate > dueDate
        ? Math.ceil(
            (comparisonDate - dueDate) /
              millisecondsPerDay
          )
        : 0;

    const ratePerDay = Number(
      process.env.FINE_AMOUNT_PER_DAY || 5
    );

    return res.status(200).json({
      success: true,
      daysOverdue,
      ratePerDay,
      fineAmount: daysOverdue * ratePerDay,
    });
  } catch (error) {
    console.error("Calculate fine error:", error);

    return res.status(500).json({
      success: false,
      error: "Could not calculate fine",
    });
  }
};