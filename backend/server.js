import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import pool from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import passwordRoutes from "./routes/passwordRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import fineRoutes from "./routes/fineRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

/*
  Create an absolute uploads-folder path.
  This prevents image-loading problems when the server
  is started from a different terminal directory.
*/
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDirectory = path.join(__dirname, "uploads");

/* =========================
   GLOBAL MIDDLEWARE
========================= */

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));

app.use(
  express.urlencoded({
    limit: "50mb",
    extended: true,
  })
);

/* =========================
   STATIC FILES
========================= */

app.use(
  "/uploads",
  express.static(uploadsDirectory)
);

/* =========================
   TEST DATABASE CONNECTION
========================= */

app.get("/api/test-connection", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT NOW() AS current_time"
    );

    return res.status(200).json({
      success: true,
      message: "Connected to PostgreSQL",
      timestamp: result.rows[0].current_time,
    });
  } catch (error) {
    console.error(
      "Database connection error:",
      error
    );

    return res.status(500).json({
      success: false,
      error: "Database connection failed",
      details: error.message,
    });
  }
});

/* =========================
   API ROUTES
========================= */

app.use("/api/auth", authRoutes);

app.use("/api/books", bookRoutes);

app.use(
  "/api/transactions",
  transactionRoutes
);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/reviews", reviewRoutes);

app.use("/api/analytics", analyticsRoutes);

app.use(
  "/api/notifications",
  notificationRoutes
);

app.use("/api/users", userRoutes);

app.use("/api/password", passwordRoutes);

app.use("/api/payments", paymentRoutes);

app.use("/api/feedback", feedbackRoutes);

app.use("/api/fines", fineRoutes);

/* =========================
   ROOT ROUTE
========================= */

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "MyLibrary Backend is running!",
    version: "1.0.0",

    endpoints: {
      auth: "/api/auth",
      books: "/api/books",
      transactions: "/api/transactions",
      fines: "/api/fines",
      wishlist: "/api/wishlist",
      reviews: "/api/reviews",
      analytics: "/api/analytics",
      users: "/api/users",
      payments: "/api/payments",
      notifications: "/api/notifications",
      password: "/api/password",
      feedback: "/api/feedback",
      uploads: "/uploads",
      databaseTest: "/api/test-connection",
    },
  });
});

/* =========================
   UNKNOWN API ROUTE
========================= */

app.use("/api", (req, res) => {
  return res.status(404).json({
    success: false,
    error: "API route not found",
  });
});

/* =========================
   GLOBAL ERROR HANDLER
========================= */

app.use((error, req, res, next) => {
  console.error("Server error:", error);

  return res.status(
    error.status || 500
  ).json({
    success: false,
    error:
      error.message ||
      "Internal server error",
  });
});

/* =========================
   START SERVER
========================= */

app.listen(PORT, () => {
  console.log(
    `\n🚀 MyLibrary Backend running on http://localhost:${PORT}`
  );

  console.log(
    `📊 Database test: http://localhost:${PORT}/api/test-connection`
  );
});