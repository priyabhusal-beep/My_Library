import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/database.js";
import paymentRoutes from "./routes/paymentRoutes.js";

import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import userRoutes from "./routes/userRoutes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/uploads", express.static("uploads"));

app.get("/api/test-connection", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      message: "✅ Connected to PostgreSQL",
      timestamp: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      error: "❌ Database connection failed",
      details: error.message,
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "✅ MyLibrary Backend is running!",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      books: "/api/books",
      transactions: "/api/transactions",
      wishlist: "/api/wishlist",
      reviews: "/api/reviews",
      analytics: "/api/analytics/admin-stats",
      uploads: "/uploads",
    },
  });
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n🚀 MyLibrary Backend running on http://localhost:${PORT}`);
  console.log(`📊 Test connection: http://localhost:${PORT}/api/test-connection`);
});