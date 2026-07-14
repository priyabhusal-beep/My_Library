import express from "express";

import {
  register,
  login,
  adminLogin,
  verifyToken,
} from "../controllers/authController.js";

import authMiddleware from "../Middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/admin-login", adminLogin);
router.get("/verify", authMiddleware, verifyToken);

export default router;