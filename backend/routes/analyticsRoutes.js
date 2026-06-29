import express from "express";
import { getAdminStats } from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/admin-stats", getAdminStats);

export default router;