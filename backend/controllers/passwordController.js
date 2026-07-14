import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";
import pool from "../config/database.js";

const sendOtpMail = async (email, otp) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("EMAIL_USER or EMAIL_PASS missing in .env");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS.replace(/\s/g, ""),
    },
  });

  await transporter.verify();

  await transporter.sendMail({
    from: `"MyLibrary" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "MyLibrary Password Reset OTP",
    html: `
      <h2>MyLibrary Password Reset</h2>
      <p>Your OTP is:</p>
      <h1>${otp}</h1>
      <p>This OTP will expire in 10 minutes.</p>
    `,
  });
};

export const sendResetOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const userResult = await pool.query(
      "SELECT * FROM users WHERE LOWER(email) = LOWER($1)",
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "Email not found in users table" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expireMinutes = Number(process.env.OTP_EXPIRE_MINUTES) || 10;
    const expiresAt = new Date(Date.now() + expireMinutes * 60 * 1000);

    await pool.query("DELETE FROM password_reset_otps WHERE LOWER(email) = LOWER($1)", [email]);

    await pool.query(
      `INSERT INTO password_reset_otps (email, otp, expires_at)
       VALUES ($1, $2, $3)`,
      [email, otp, expiresAt]
    );

    await sendOtpMail(email, otp);

    return res.json({ message: "OTP sent to your email" });
  } catch (error) {
    console.error("SEND OTP FULL ERROR:", error);
    return res.status(500).json({
      message: error.message || "Failed to send OTP",
    });
  }
};

export const resetPasswordWithOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: "Email, OTP and new password are required",
      });
    }

    const otpResult = await pool.query(
      `SELECT * FROM password_reset_otps
       WHERE LOWER(email) = LOWER($1) AND otp = $2`,
      [email, otp]
    );

    if (otpResult.rows.length === 0) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const savedOtp = otpResult.rows[0];

    if (new Date(savedOtp.expires_at) < new Date()) {
      await pool.query("DELETE FROM password_reset_otps WHERE LOWER(email) = LOWER($1)", [email]);
      return res.status(400).json({ message: "OTP expired" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      "UPDATE users SET password_hash = $1 WHERE LOWER(email) = LOWER($2)",
      [hashedPassword, email]
    );

    await pool.query("DELETE FROM password_reset_otps WHERE LOWER(email) = LOWER($1)", [email]);

    return res.json({ message: "Password reset successfully. Please login." });
  } catch (error) {
    console.error("RESET PASSWORD FULL ERROR:", error);
    return res.status(500).json({
      message: error.message || "Failed to reset password",
    });
  }
};