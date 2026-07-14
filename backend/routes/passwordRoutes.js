import express from "express";
import {
  sendResetOtp,
  resetPasswordWithOtp,
} from "../controllers/passwordController.js";

const router = express.Router();

router.post("/send-otp", sendResetOtp);
router.post("/reset", resetPasswordWithOtp);

export default router;