import express from "express";

import {
  authMiddleware,
  adminMiddleware,
} from "../Middleware.js";

import {
  createFeedback,
  getMyFeedback,
  getAllFeedback,
  updateFeedback,
} from "../controllers/feedbackController.js";

const router = express.Router();

// Student/user routes
router.post("/", authMiddleware, createFeedback);
router.get("/my", authMiddleware, getMyFeedback);

// Admin routes
router.get(
  "/admin/all",
  authMiddleware,
  adminMiddleware,
  getAllFeedback
);

router.put(
  "/admin/:feedbackId",
  authMiddleware,
  adminMiddleware,
  updateFeedback
);

export default router;