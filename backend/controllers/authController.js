import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";

export const register = async (req, res) => {
  const { full_name, email, password, confirm_password, phone, address, city } =
    req.body;

  try {
    if (!full_name || !email || !password || !confirm_password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (password !== confirm_password) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const emailCheck = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `
      INSERT INTO users 
      (full_name, email, password_hash, phone, address, city, role)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING user_id, full_name, email, phone, address, city, profile_image, role
      `,
      [
        full_name,
        email.toLowerCase(),
        hashedPassword,
        phone || null,
        address || null,
        city || null,
        "student",
      ]
    );

    res.status(201).json({
      message: "User registered successfully! Please login.",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Registration failed." });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      `
      SELECT 
        user_id, full_name, email, phone, address, city,
        profile_image, password_hash, role, is_active
      FROM users
      WHERE email = $1
      `,
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return res.status(401).json({ error: "Your account has been deactivated" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || "7d" }
    );

    delete user.password_hash;
    delete user.is_active;

    res.json({
      message: "Login successful",
      token,
      user,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed." });
  }
};

export const verifyToken = async (req, res) => {
  res.json({
    message: "Token is valid",
    user: req.user,
  });
};


export const forgotPassword = async (req, res) => {
  try {
    const { emailOrPhone, newPassword } = req.body;

    if (!emailOrPhone || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email/phone and new password are required",
      });
    }

    const userResult = await pool.query(
      "SELECT * FROM users WHERE email = $1 OR phone = $1",
      [emailOrPhone]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      "UPDATE users SET password = $1 WHERE email = $2 OR phone = $2",
      [hashedPassword, emailOrPhone]
    );

    res.json({
      success: true,
      message: "Password reset successfully. Please login.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const adminEmail =
      process.env.ADMIN_EMAIL || "admin@mylibrary.com";

    const adminPassword =
      process.env.ADMIN_PASSWORD || "admin123";

    const normalizedEmail = email?.trim().toLowerCase();

    if (
      normalizedEmail !== adminEmail.toLowerCase() ||
      password !== adminPassword
    ) {
      return res.status(401).json({
        error: "Invalid admin email or password",
      });
    }

    const adminUser = {
      user_id: -1,
      full_name: "Admin User",
      email: adminEmail,
      role: "admin",
    };

    const token = jwt.sign(
      adminUser,
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRE || "7d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      user: adminUser,
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      error: "Admin login failed",
    });
  }
};