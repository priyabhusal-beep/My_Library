import pool from "../config/database.js";
import moment from "moment";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const borrowBook = async (req, res) => {
  const { book_id } = req.body;
  const user_id = req.user.user_id;
  const maxDays = parseInt(process.env.MAX_BORROW_DAYS) || 14;

  const client = await pool.connect();

  try {
    const bookCheck = await client.query(
      "SELECT book_id, available_copies, title FROM books WHERE book_id = $1",
      [book_id]
    );

    if (bookCheck.rows.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    const book = bookCheck.rows[0];

    if (book.available_copies <= 0) {
      return res.status(400).json({
        error: "Book not available",
        message: `${book.title} is currently not available.`,
      });
    }

    const alreadyBorrowed = await client.query(
      "SELECT transaction_id FROM transactions WHERE user_id = $1 AND book_id = $2 AND status = $3",
      [user_id, book_id, "borrowed"]
    );

    if (alreadyBorrowed.rows.length > 0) {
      return res.status(400).json({
        error: "You already have this book borrowed",
      });
    }

    const issueDate = moment().format("YYYY-MM-DD");
    const dueDate = moment().add(maxDays, "days").format("YYYY-MM-DD");

    await client.query("BEGIN");

    const transactionResult = await client.query(
      `
      INSERT INTO transactions 
      (user_id, book_id, issue_date, due_date, status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING transaction_id, issue_date, due_date
      `,
      [user_id, book_id, issueDate, dueDate, "borrowed"]
    );

    await client.query(
      "UPDATE books SET available_copies = available_copies - 1 WHERE book_id = $1",
      [book_id]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Book borrowed successfully!",
      transaction: {
        transaction_id: transactionResult.rows[0].transaction_id,
        book_id,
        issue_date: transactionResult.rows[0].issue_date,
        due_date: transactionResult.rows[0].due_date,
        status: "borrowed",
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Borrow book error:", error);
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
};

export const returnBook = async (req, res) => {
  const { transaction_id } = req.body;
  const user_id = req.user.user_id;

  const client = await pool.connect();

  try {
    const transResult = await client.query(
      `
      SELECT transaction_id, user_id, book_id, due_date, status 
      FROM transactions 
      WHERE transaction_id = $1
      `,
      [transaction_id]
    );

    if (transResult.rows.length === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    const transaction = transResult.rows[0];

    if (transaction.user_id !== user_id) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    if (transaction.status !== "borrowed") {
      return res.status(400).json({
        error: "This book has already been returned.",
      });
    }

    const returnDate = moment().format("YYYY-MM-DD");
    let fineAmount = 0;
    let isOverdue = false;

    if (moment(returnDate).isAfter(transaction.due_date)) {
      const daysLate = moment(returnDate).diff(
        moment(transaction.due_date),
        "days"
      );
      fineAmount = daysLate * parseFloat(process.env.FINE_AMOUNT_PER_DAY || 5);
      isOverdue = true;
    }

    await client.query("BEGIN");

    const newStatus = isOverdue ? "returned_overdue" : "returned";

    await client.query(
      `
      UPDATE transactions 
      SET return_date = $1, status = $2
      WHERE transaction_id = $3
      `,
      [returnDate, newStatus, transaction_id]
    );

    await client.query(
      "UPDATE books SET available_copies = available_copies + 1 WHERE book_id = $1",
      [transaction.book_id]
    );

    if (fineAmount > 0) {
      await client.query(
        `
        INSERT INTO fines 
        (transaction_id, user_id, fine_amount, is_paid)
        VALUES ($1, $2, $3, false)
        `,
        [transaction_id, user_id, fineAmount]
      );
    }

    await client.query("COMMIT");

    res.json({
      message: isOverdue
        ? "Book returned with fine"
        : "Book returned successfully",
      returnData: {
        transaction_id,
        return_date: returnDate,
        status: newStatus,
        fine_amount: fineAmount,
        is_overdue: isOverdue,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Return book error:", error);
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
};

export const getUserTransactions = async (req, res) => {
  const user_id = req.user.user_id;

  try {
    const result = await pool.query(
      `
      SELECT 
        t.transaction_id,
        t.user_id,
        t.book_id,
        t.issue_date,
        t.due_date,
        t.return_date,
        t.status,
        b.title,
        b.author,
        b.book_cover,
        b.isbn,
        c.name AS category_name
      FROM transactions t
      JOIN books b ON t.book_id = b.book_id
      LEFT JOIN categories c ON b.category_id = c.category_id
      WHERE t.user_id = $1
      ORDER BY t.issue_date DESC
      `,
      [user_id]
    );

    res.json({
      total: result.rows.length,
      transactions: result.rows,
    });
  } catch (error) {
    console.error("Get transactions error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const getTransactionById = async (req, res) => {
  const { transaction_id } = req.params;
  const user_id = req.user.user_id;

  try {
    const result = await pool.query(
      `
      SELECT 
        t.transaction_id,
        t.user_id,
        t.book_id,
        t.issue_date,
        t.due_date,
        t.return_date,
        t.status,
        t.remarks,
        b.title,
        b.author,
        b.book_cover,
        b.isbn,
        b.description,
        c.name AS category_name
      FROM transactions t
      JOIN books b ON t.book_id = b.book_id
      LEFT JOIN categories c ON b.category_id = c.category_id
      WHERE t.transaction_id = $1 AND t.user_id = $2
      `,
      [transaction_id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get transaction error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const getAllTransactionsAdmin = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.transaction_id,
        t.user_id,
        t.book_id,
        t.issue_date,
        t.due_date,
        t.return_date,
        t.status,
        u.full_name,
        u.email,
        b.title,
        b.author
      FROM transactions t
      JOIN users u ON t.user_id = u.user_id
      JOIN books b ON t.book_id = b.book_id
      ORDER BY t.issue_date DESC
    `);

    res.json({
      success: true,
      total: result.rows.length,
      transactions: result.rows,
    });
  } catch (error) {
    console.error("Admin get transactions error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const confirmStripeBorrow = async (req, res) => {
  const { session_id } = req.body;
  const user_id = req.user.user_id;

  if (!session_id) {
    return res.status(400).json({ error: "Session ID is required" });
  }

  const client = await pool.connect();

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status !== "paid") {
      return res.status(400).json({ error: "Payment not completed" });
    }

    const book_id = Number(session.metadata.bookId);
    const duration = Number(session.metadata.duration || 14);

    const existing = await client.query(
      "SELECT transaction_id FROM transactions WHERE remarks = $1",
      [`stripe_session:${session_id}`]
    );

    if (existing.rows.length > 0) {
      return res.json({
        message: "Borrow already saved",
        transaction_id: existing.rows[0].transaction_id,
      });
    }

    const bookCheck = await client.query(
      "SELECT book_id, available_copies FROM books WHERE book_id = $1",
      [book_id]
    );

    if (bookCheck.rows.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }

    if (bookCheck.rows[0].available_copies <= 0) {
      return res.status(400).json({ error: "Book not available" });
    }

    const issueDate = moment().format("YYYY-MM-DD");
    const dueDate = moment().add(duration, "days").format("YYYY-MM-DD");

    await client.query("BEGIN");

    const result = await client.query(
      `
      INSERT INTO transactions
      (user_id, book_id, issue_date, due_date, status, remarks)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      `,
      [
        user_id,
        book_id,
        issueDate,
        dueDate,
        "borrowed",
        `stripe_session:${session_id}`,
      ]
    );

    await client.query(
      "UPDATE books SET available_copies = available_copies - 1 WHERE book_id = $1",
      [book_id]
    );

    await client.query("COMMIT");

    res.json({
      message: "Borrow saved successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Confirm Stripe borrow error:", error);
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
};