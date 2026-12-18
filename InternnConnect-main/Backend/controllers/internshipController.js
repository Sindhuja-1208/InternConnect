import Internship from "../models/Internship.js";
import Application from "../models/Application.js";

// ✅ Create internship
export const createInternship = async (req, res) => {
  try {
    const { title, company, location, stipend, duration, description, skills } = req.body;

    if (!title || !company || !description) {
      return res.status(400).json({ message: "Please provide title, company, and description" });
    }

    const internship = new Internship({
      title,
      company,
      location,
      stipend,
      duration,
      description,
      skills,
      recruiter: req.user?._id || null,
    });

    const createdInternship = await internship.save();
    res.status(201).json({ success: true, data: createdInternship });
  } catch (err) {
    console.error("Error creating internship:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all internships with application status for current user
export const getInternships = async (req, res) => {
  try {
    const internships = await Internship.find({})
      .populate("recruiter", "name email")
      .sort({ createdAt: -1 });

    // If user is logged in, check if they've applied to each internship
    if (req.user && req.user.role === 'student') {
      const applicationStatuses = await Application.find({
        student: req.user._id,
        internship: { $in: internships.map(intern => intern._id) }
      });

      const applicationMap = {};
      applicationStatuses.forEach(app => {
        applicationMap[app.internship.toString()] = {
          applied: true,
          status: app.status,
          applicationId: app._id
        };
      });

      // Add applied field to each internship
      const internshipsWithStatus = internships.map(internship => ({
        ...internship.toObject(),
        applied: !!applicationMap[internship._id.toString()]?.applied,
        applicationStatus: applicationMap[internship._id.toString()]?.status || 'not_applied',
        applicationId: applicationMap[internship._id.toString()]?.applicationId || null
      }));

      return res.json({ success: true, data: internshipsWithStatus });
    }

    // For non-authenticated or non-student users, return without application status
    res.json({ success: true, data: internships });
  } catch (err) {
    console.error("Error fetching internships:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Get public internships (no auth required)
export const getPublicInternships = async (req, res) => {
  try {
    const internships = await Internship.find({})
      .populate("recruiter", "name email")
      .sort({ createdAt: -1 })
      .limit(20); // Limit for public view

    res.json({ success: true, data: internships });
  } catch (err) {
    console.error("Error fetching public internships:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ✅ Get internship by ID
export const getInternshipById = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id).populate("recruiter", "name email");
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // If user is student, check if they've applied
    if (req.user && req.user.role === 'student') {
      const application = await Application.findOne({
        internship: internship._id,
        student: req.user._id
      });

      const internshipWithStatus = {
        ...internship.toObject(),
        applied: !!application,
        applicationStatus: application?.status || 'not_applied',
        applicationId: application?._id || null
      };

      return res.json({ success: true, data: internshipWithStatus });
    }

    res.json({ success: true, data: internship });
  } catch (err) {
    console.error("Error fetching internship by ID:", err);
    res.status(500).json({ message: "Server Error" });
  }
};