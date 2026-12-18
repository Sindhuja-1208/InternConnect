import express from "express";
import { getMyNotifications } from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getMyNotifications); // Changed from "/my" to "/"

export default router;