import pool from "../config/database.js";

export const sendNotification = async (req, res) => {
  const { user_id, title, message, type } = req.body;

  if (!title?.trim() || !message?.trim()) {
    return res.status(400).json({
      error: "Title and message are required.",
    });
  }

  const notificationType = type || "general";

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    /*
      If a specific student was selected,
      create one notification for that student.
    */
    if (user_id) {
      const userResult = await client.query(
        `
        SELECT user_id
        FROM users
        WHERE user_id = $1
          AND role = 'student'
          AND is_active = TRUE
        `,
        [user_id]
      );

      if (userResult.rows.length === 0) {
        await client.query("ROLLBACK");

        return res.status(404).json({
          error: "Selected student was not found.",
        });
      }

      const result = await client.query(
        `
        INSERT INTO notifications
        (
          user_id,
          title,
          message,
          type
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [
          user_id,
          title.trim(),
          message.trim(),
          notificationType,
        ]
      );

      await client.query("COMMIT");

      return res.status(201).json({
        success: true,
        message: "Notification sent successfully.",
        totalSent: 1,
        notification: result.rows[0],
      });
    }

    /*
      If All Students was selected,
      create one notification for every active student.
    */
    const studentsResult = await client.query(
      `
      SELECT user_id
      FROM users
      WHERE role = 'student'
        AND is_active = TRUE
      ORDER BY user_id
      `
    );

    if (studentsResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        error: "No active students were found.",
      });
    }

    const insertedNotifications = [];

    for (const student of studentsResult.rows) {
      const result = await client.query(
        `
        INSERT INTO notifications
        (
          user_id,
          title,
          message,
          type
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [
          student.user_id,
          title.trim(),
          message.trim(),
          notificationType,
        ]
      );

      insertedNotifications.push(result.rows[0]);
    }

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: `Notification sent to ${insertedNotifications.length} students.`,
      totalSent: insertedNotifications.length,
      notifications: insertedNotifications,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Send notification error:", error);

    return res.status(500).json({
      error: "Failed to send notification.",
      details: error.message,
    });
  } finally {
    client.release();
  }
};

export const getMyNotifications = async (req, res) => {
  const user_id = req.user.user_id;

  try {
    const result = await pool.query(
      `
      SELECT
        notification_id,
        user_id,
        title,
        message,
        type,
        is_read,
        created_at
      FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      `,
      [user_id]
    );

    return res.status(200).json({
      success: true,
      notifications: result.rows,
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      error: "Could not load notifications.",
      details: error.message,
    });
  }
};

export const markAsRead = async (req, res) => {
  const { notification_id } = req.params;
  const user_id = req.user.user_id;

  try {
    const result = await pool.query(
      `
      UPDATE notifications
      SET is_read = TRUE
      WHERE notification_id = $1
        AND user_id = $2
      RETURNING *
      `,
      [notification_id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      notification: result.rows[0],
    });
  } catch (error) {
    console.error("Mark notification error:", error);

    return res.status(500).json({
      error: "Could not mark notification as read.",
      details: error.message,
    });
  }
};