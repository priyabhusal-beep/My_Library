import express from "express";
import {
  borrowBook,
  returnBook,
  getUserTransactions,
  getTransactionById,
  getAllTransactionsAdmin,
  confirmStripeBorrow,
} from "../controllers/transactionController.js";
import authMiddleware from "../Middleware.js";

const router = express.Router();

router.post("/borrow", authMiddleware, borrowBook);
router.post("/return", authMiddleware, returnBook);

router.get("/admin/all", getAllTransactionsAdmin);

router.get("/", authMiddleware, getUserTransactions);
router.get("/:transaction_id", authMiddleware, getTransactionById);
router.post("/confirm-stripe", authMiddleware, confirmStripeBorrow);
export default router;