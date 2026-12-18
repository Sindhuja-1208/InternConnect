import express from "express";
import { 
  getInternshipById, 
  getInternships,
  getPublicInternships,
  createInternship,
} from "../controllers/internshipController.js";
import { applyToInternship } from "../controllers/applicationController.js"; // Import from applicationController
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public access to view internships (for landing page)
router.get("/public", getPublicInternships);

// Protected access for students to view internships with application status
router.get("/", protect, authorize("student"), getInternships);

// Protected access to single internship
router.get("/:id", protect, getInternshipById);

// Recruiter route to create internship (if needed)
router.post("/", protect, authorize("recruiter"), createInternship);

// Student applies to an internship
router.post("/:internshipId/apply", protect, authorize("student"), applyToInternship);

export default router;