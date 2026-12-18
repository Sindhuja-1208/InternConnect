import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { getProfile, updateProfile, getUsers } from "../controllers/profileController.js";
import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

const router = express.Router();

const profileUpload = upload.fields([
  { name: 'photo', maxCount: 1 }, 
  { name: 'resume', maxCount: 1 }
]);

router.get("/me", protect, getProfile);
router.put("/update", protect, profileUpload, updateProfile);
router.get("/users", protect, authorize("admin"), getUsers); // ADMIN ONLY

export default router;