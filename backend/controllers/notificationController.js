import pool from "../config/database.js";

export const sendNotification = async (req, res) => {
  try {
    const { user_id, title, message, type } = req.body;

    if (!title || !message) {
      return res.status(400).json({ error: "Title and message are required" });
    }

    const result = await pool.query(
      `
      INSERT INTO notifications (user_id, title, message, type)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [user_id || null, title, message, type || "general"]
    );

    res.status(201).json({
      success: true,
      message: "Notification sent successfully",
      notification: result.rows[0],
    });
  } catch (error) {
    console.error("Send notification error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const getMyNotifications = async (req, res) => {
  try {
    const user_id = req.user.user_id;

    const result = await pool.query(
      `
      SELECT *
      FROM notifications
      WHERE user_id = $1 OR user_id IS NULL
      ORDER BY created_at DESC
      `,
      [user_id]
    );

    res.json({
      success: true,
      notifications: result.rows,
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { notification_id } = req.params;

    await pool.query(
      `
      UPDATE notifications
      SET is_read = true
      WHERE notification_id = $1
      `,
      [notification_id]
    );

    res.json({ success: true, message: "Marked as read" });
  } catch (error) {
    console.error("Mark notification error:", error);
    res.status(500).json({ error: error.message });
  }
};