import pool from "../config/database.js";

export const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        user_id, full_name, email, phone, address, city,
        profile_image, role, is_active, created_at
      FROM users
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      total: result.rows.length,
      users: result.rows,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMyProfile = async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT 
        user_id, full_name, email, phone, address, city,
        profile_image, role
      FROM users
      WHERE user_id = $1
      `,
      [req.user.user_id]
    );

    res.json({ user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    const { full_name, phone, address, city } = req.body;

    const profileImage = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await pool.query(
      `
      UPDATE users
      SET
        full_name = COALESCE($1, full_name),
        phone = COALESCE($2, phone),
        address = COALESCE($3, address),
        city = COALESCE($4, city),
        profile_image = COALESCE($5, profile_image),
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $6
      RETURNING 
        user_id, full_name, email, phone, address, city,
        profile_image, role
      `,
      [full_name, phone, address, city, profileImage, req.user.user_id]
    );

    res.json({
      message: "Profile updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};