import pool from "../config/database.js";

const getOrCreateCategoryId = async (categoryName) => {
  if (!categoryName) return null;

  const existing = await pool.query(
    "SELECT category_id FROM categories WHERE LOWER(name) = LOWER($1)",
    [categoryName]
  );

  if (existing.rows.length > 0) {
    return existing.rows[0].category_id;
  }

  const created = await pool.query(
    "INSERT INTO categories (name) VALUES ($1) RETURNING category_id",
    [categoryName]
  );

  return created.rows[0].category_id;
};

export const getAllBooks = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        b.book_id,
        b.title,
        b.author,
        b.description,
        b.description AS summary,
        b.total_copies,
        b.available_copies,
        b.book_cover,
        b.rating,
        b.language,
        b.created_at,
        c.name AS category_name
      FROM books b
      LEFT JOIN categories c ON b.category_id = c.category_id
      WHERE b.is_active = TRUE
      ORDER BY b.book_id DESC
    `);

    res.json({ books: result.rows });
  } catch (error) {
    console.error("Get books error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const createBook = async (req, res) => {
  try {
    const {
      title,
      author,
      category_name,
      summary,
      total_copies,
      available_copies,
      language,
    } = req.body;

    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    const categoryId = await getOrCreateCategoryId(category_name);

    const result = await pool.query(
      `
      INSERT INTO books
      (
        title,
        author,
        category_id,
        description,
        total_copies,
        available_copies,
        book_cover,
        language
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *
      `,
      [
        title,
        author,
        categoryId,
        summary,
        Number(total_copies || 0),
        Number(available_copies || total_copies || 0),
        imagePath,
        language || "English",
      ]
    );

    res.status(201).json({ book: result.rows[0] });
  } catch (error) {
    console.error("Create book error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const updateBook = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      author,
      category_name,
      summary,
      total_copies,
      available_copies,
      language,
      old_cover,
    } = req.body;

    const imagePath = req.file
      ? `/uploads/${req.file.filename}`
      : old_cover || null;

    const categoryId = await getOrCreateCategoryId(category_name);

    const result = await pool.query(
      `
      UPDATE books
      SET
        title = $1,
        author = $2,
        category_id = $3,
        description = $4,
        total_copies = $5,
        available_copies = $6,
        book_cover = $7,
        language = $8,
        updated_at = CURRENT_TIMESTAMP
      WHERE book_id = $9
      RETURNING *
      `,
      [
        title,
        author,
        categoryId,
        summary,
        Number(total_copies || 0),
        Number(available_copies || total_copies || 0),
        imagePath,
        language || "English",
        id,
      ]
    );

    res.json({ book: result.rows[0] });
  } catch (error) {
    console.error("Update book error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("UPDATE books SET is_active = FALSE WHERE book_id = $1", [
      id,
    ]);

    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Delete book error:", error);
    res.status(500).json({ error: error.message });
  }
};