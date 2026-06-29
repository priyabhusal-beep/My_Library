import express from "express";
import upload from "../middleware/upload.js";

import {
  getAllBooks,
  createBook,
  updateBook,
  deleteBook,
} from "../controllers/bookController.js";

const router = express.Router();

router.get("/", getAllBooks);

router.post("/", upload.single("book_cover"), createBook);

router.put("/:id", upload.single("book_cover"), updateBook);

router.delete("/:id", deleteBook);

export default router;