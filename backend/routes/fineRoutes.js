import express from "express";

import authMiddleware from "../Middleware.js";

import {
  getMyFines,
  getAllFines,
  payFine,
  calculateFine,
} from "../controllers/fineController.js";

const router = express.Router();

// Logged-in user's fines
router.get("/my", authMiddleware, getMyFines);

// Calculate fine for a transaction
router.get(
  "/calculate/:transactionId",
  authMiddleware,
  calculateFine
);

// Pay a fine
router.put(
  "/pay/:fineId",
  authMiddleware,
  payFine
);

// Admin: all fines
router.get("/", authMiddleware, getAllFines);

export default router;