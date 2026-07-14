import pool from "../config/database.js";

// User submits feedback or complaint
export const createFeedback = async (req, res) => {
  try {
    const userId = req.user?.user_id;
    const { category, subject, message } = req.body;

    if (!userId) {
      return res.status(401).json({
        error: "Authentication required",
      });
    }

    if (!category || !subject || !message) {
      return res.status(400).json({
        error:
          "Category, subject and message are required",
      });
    }

    const allowedCategories = [
      "complaint",
      "suggestion",
      "feature_request",
      "book_request",
      "payment_issue",
      "account_issue",
      "technical_issue",
      "other",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        error: "Invalid feedback category",
      });
    }

    const result = await pool.query(
      `
      INSERT INTO feedback
        (user_id, category, subject, message)
      VALUES
        ($1, $2, $3, $4)
      RETURNING *
      `,
      [
        userId,
        category,
        subject.trim(),
        message.trim(),
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback: result.rows[0],
    });
  } catch (error) {
    console.error("Create feedback error:", error);

    return res.status(500).json({
      error: "Could not submit feedback",
    });
  }
};

// User views their own feedback
export const getMyFeedback = async (req, res) => {
  try {
    const userId = req.user?.user_id;

    const result = await pool.query(
      `
      SELECT
        feedback_id,
        category,
        subject,
        message,
        status,
        admin_response,
        created_at,
        updated_at
      FROM feedback
      WHERE user_id = $1
      ORDER BY created_at DESC
      `,
      [userId]
    );

    return res.status(200).json({
      success: true,
      feedback: result.rows,
    });
  } catch (error) {
    console.error("Get my feedback error:", error);

    return res.status(500).json({
      error: "Could not retrieve feedback",
    });
  }
};

// Admin views all feedback
export const getAllFeedback = async (req, res) => {
  try {
    const { status, category } = req.query;

    const conditions = [];
    const values = [];

    if (status) {
      values.push(status);
      conditions.push(`f.status = $${values.length}`);
    }

    if (category) {
      values.push(category);
      conditions.push(`f.category = $${values.length}`);
    }

    let query = `
      SELECT
        f.feedback_id,
        f.category,
        f.subject,
        f.message,
        f.status,
        f.admin_response,
        f.created_at,
        f.updated_at,
        u.user_id,
        u.full_name,
        u.email
      FROM feedback f
      JOIN users u
        ON f.user_id = u.user_id
    `;

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(" AND ")}`;
    }

    query += ` ORDER BY f.created_at DESC`;

    const result = await pool.query(query, values);

    return res.status(200).json({
      success: true,
      total: result.rows.length,
      feedback: result.rows,
    });
  } catch (error) {
    console.error("Get all feedback error:", error);

    return res.status(500).json({
      error: "Could not retrieve feedback",
    });
  }
};

// Admin updates status and response
export const updateFeedback = async (req, res) => {
  try {
    const feedbackId = Number(req.params.feedbackId);
    const { status, admin_response } = req.body;

    const allowedStatuses = [
      "pending",
      "in_progress",
      "resolved",
      "rejected",
    ];

    if (!feedbackId) {
      return res.status(400).json({
        error: "Valid feedback ID is required",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid feedback status",
      });
    }

    const result = await pool.query(
      `
      UPDATE feedback
      SET
        status = $1,
        admin_response = $2,
        updated_at = CURRENT_TIMESTAMP
      WHERE feedback_id = $3
      RETURNING *
      `,
      [
        status,
        admin_response?.trim() || null,
        feedbackId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Feedback not found",
      });
    }

    const updatedFeedback = result.rows[0];

    await pool.query(
      `
      INSERT INTO notifications
        (user_id, type, title, message)
      VALUES
        ($1, $2, $3, $4)
      `,
      [
        updatedFeedback.user_id,
        "feedback_update",
        "Feedback status updated",
        `Your feedback "${updatedFeedback.subject}" is now ${status.replace(
          "_",
          " "
        )}.`,
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Feedback updated successfully",
      feedback: updatedFeedback,
    });
  } catch (error) {
    console.error("Update feedback error:", error);

    return res.status(500).json({
      error: "Could not update feedback",
    });
  }
};