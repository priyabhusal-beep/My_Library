import express from "express";
import {
  sendNotification,
  getMyNotifications,
  markAsRead,
} from "../controllers/notificationController.js";
import authMiddleware from "../Middleware.js";

const router = express.Router();

router.post("/send", sendNotification);
router.get("/my", authMiddleware, getMyNotifications);
router.put("/read/:notification_id", authMiddleware, markAsRead);

export default router;