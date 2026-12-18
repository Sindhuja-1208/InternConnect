import Internship from "../models/Internship.js";

// @desc    Create a new internship (Recruiter only)
// @route   POST /api/recruiter/internships
// @access  Private (Recruiter)
export const createInternship = async (req, res) => {
  try {
    // Authorization check
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: "Access denied. Recruiter role required.", success: false });
    }

    const { title, company, location, description, stipend, duration, skills } = req.body;

    // Enhanced validation
    if (!title || !company || !description) {
      return res.status(400).json({ 
        message: "Please provide title, company, and description",
        required: ["title", "company", "description"],
        success: false
      });
    }

    // Check for duplicate internship
    const existingInternship = await Internship.findOne({ 
      title, 
      company, 
      recruiter: req.user.id 
    });
    
    if (existingInternship) {
      return res.status(409).json({ message: "You have already posted an internship with this title and company", success: false });
    }

    const internship = new Internship({
      title,
      company,
      location: location || "Remote",
      description,
      stipend,
      duration,
      skills: skills || [],
      recruiter: req.user.id,
    });

    const createdInternship = await internship.save();

    // Populate recruiter info for response
    await createdInternship.populate('recruiter', 'name email');

    console.log("Internship created:", createdInternship._id);

    res.status(201).json({
      message: "Internship created successfully",
      internship: createdInternship,
      success: true
    });
  } catch (err) {
    console.error("Create internship error:", err);

    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        message: "Validation error", 
        errors: Object.values(err.errors).map(e => e.message),
        success: false
      });
    }

    res.status(500).json({ message: "Server error", success: false });
  }
};

// @desc    Get internships posted by the logged-in recruiter
// @route   GET /api/recruiter/internships
// @access  Private (Recruiter)
export const getRecruiterInternships = async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: "Access denied. Recruiter role required.", success: false });
    }

    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const internships = await Internship.find({ recruiter: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip(skip)
      .populate('recruiter', 'name email');

    const total = await Internship.countDocuments({ recruiter: req.user.id });

    res.json({
      internships,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      success: true
    });
  } catch (error) {
    console.error("Error fetching recruiter internships:", error);
    res.status(500).json({ message: "Server Error", success: false });
  }
};
