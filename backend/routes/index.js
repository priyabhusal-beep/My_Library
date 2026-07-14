import express from "express";

import feedbackRoutes from "./feedbackRoutes.js";

import {
  authMiddleware,
  adminMiddleware,
} from "../Middleware.js";

// Authentication controllers
import {
  register,
  login,
  getCurrentUser,
  logout,
} from "../controllers/authController.js";

// Book controllers
import {
  getAllBooks,
  getBookById,
  searchBooks,
  getCategories,
  createBook,
  updateBook,
  deleteBook,
} from "../controllers/bookController.js";

// Transaction controllers
import {
  issueBook,
  returnBook,
  getMyBooks,
  getBorrowingHistory,
  getOverdueBooks,
} from "../controllers/transactionController.js";

// Fine controllers
import {
  getMyFines,
  getAllFines,
  payFine,
  calculateFine,
} from "../controllers/fineController.js";

// Wishlist and review controllers
import {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
  addReview,
  getReviews,
  deleteReview,
} from "../controllers/wishlistReviewController.js";

const router = express.Router();

/* =========================
   AUTHENTICATION ROUTES
========================= */

router.post("/auth/register", register);

router.post("/auth/login", login);

router.get(
  "/auth/me",
  authMiddleware,
  getCurrentUser
);

router.post(
  "/auth/logout",
  authMiddleware,
  logout
);

/* =========================
   BOOK ROUTES
========================= */

router.get("/books", getAllBooks);

router.get(
  "/books/search/:query",
  searchBooks
);

router.get(
  "/books/:id",
  getBookById
);

router.post(
  "/books",
  authMiddleware,
  adminMiddleware,
  createBook
);

router.put(
  "/books/:id",
  authMiddleware,
  adminMiddleware,
  updateBook
);

router.delete(
  "/books/:id",
  authMiddleware,
  adminMiddleware,
  deleteBook
);

/* =========================
   CATEGORY ROUTES
========================= */

router.get(
  "/categories",
  getCategories
);

/* =========================
   TRANSACTION ROUTES
========================= */

router.post(
  "/transactions/issue",
  authMiddleware,
  issueBook
);

router.post(
  "/transactions/return",
  authMiddleware,
  returnBook
);

router.get(
  "/transactions/my-books",
  authMiddleware,
  getMyBooks
);

router.get(
  "/transactions/history",
  authMiddleware,
  getBorrowingHistory
);

router.get(
  "/transactions/overdue",
  authMiddleware,
  adminMiddleware,
  getOverdueBooks
);

/* =========================
   FINE ROUTES
========================= */

router.get(
  "/fines/my-fines",
  authMiddleware,
  getMyFines
);

router.get(
  "/fines",
  authMiddleware,
  adminMiddleware,
  getAllFines
);

router.post(
  "/fines/:fineId/pay",
  authMiddleware,
  payFine
);

router.get(
  "/fines/calculate/:transactionId",
  authMiddleware,
  calculateFine
);

/* =========================
   WISHLIST ROUTES
========================= */

router.post(
  "/wishlist",
  authMiddleware,
  addToWishlist
);

router.get(
  "/wishlist",
  authMiddleware,
  getWishlist
);

router.delete(
  "/wishlist/:bookId",
  authMiddleware,
  removeFromWishlist
);

/* =========================
   REVIEW ROUTES
========================= */

router.post(
  "/reviews",
  authMiddleware,
  addReview
);

router.get(
  "/reviews/:bookId",
  getReviews
);

router.delete(
  "/reviews/:reviewId",
  authMiddleware,
  deleteReview
);

/* =========================
   FEEDBACK ROUTES
========================= */

/*
  These become:

  POST /api/feedback
  GET  /api/feedback/my
  GET  /api/feedback/admin/all
  PUT  /api/feedback/admin/:feedbackId
*/
router.use(
  "/feedback",
  feedbackRoutes
);

export default router;