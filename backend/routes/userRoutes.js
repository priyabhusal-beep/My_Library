import express from "express";
import {
  getAllUsers,
  getMyProfile,
  updateMyProfile,
} from "../controllers/userController.js";
import authMiddleware from "../Middleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/", getAllUsers);
router.get("/me", authMiddleware, getMyProfile);
router.put("/me", authMiddleware, upload.single("profile_image"), updateMyProfile);

export default router;