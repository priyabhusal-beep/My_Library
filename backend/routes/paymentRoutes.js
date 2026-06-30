import express from "express";
import {
  createCheckoutSession,
  getCheckoutSession,
} from "../controllers/paymentController.js";

const router = express.Router();

router.post("/create-checkout-session", createCheckoutSession);
router.get("/checkout-session/:session_id", getCheckoutSession);

export default router;