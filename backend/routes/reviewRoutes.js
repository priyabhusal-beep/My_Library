import express from "express";
import {
  addReview,
  getReviews,
  deleteReview,
} from "../controllers/reviewController.js";
import authMiddleware from "../Middleware.js";

const router = express.Router();

router.post("/", authMiddleware, addReview);
router.get("/:book_id", getReviews);
router.delete("/:review_id", authMiddleware, deleteReview);

export default router;