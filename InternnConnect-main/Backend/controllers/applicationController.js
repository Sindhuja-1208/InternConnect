import Application from "../models/Application.js";
import Internship from "../models/Internship.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

export const applyToInternship = async (req, res) => {
  try {
    const { internshipId } = req.params;

    // Validate internship exists and is active
    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }

    // Check if user has required role
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: "Only students can apply to internships" });
    }

    // Check for existing application
    const existingApplication = await Application.findOne({
      internship: internshipId,
      student: req.user._id,
    });

    if (existingApplication) {
      return res.status(409).json({ message: "You have already applied to this internship" });
    }

    const student = await User.findById(req.user._id);
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    // Check if student has resume
    if (!student.resume) {
      return res.status(400).json({ message: "Please upload your resume before applying" });
    }
  const newApplication = await Application.create({
    internship: internshipId,
    student: req.user._id,
    resume: student.resume,
    skills: student.skills || [],
  });

  // **ADD THIS**: Increment applicant count
  internship.applicationCount = (internship.applicationCount || 0) + 1;
  await internship.save(); // Save the updated count

    // Create notification for recruiter
    await Notification.create({
      user: internship.recruiter,
      title: "New Application",
      message: `A new candidate, ${student.name}, has applied for your internship: ${internship.title}.`,
      type: "application",
      relatedId: newApplication._id
    });

    // Populate for response
    await newApplication.populate('internship', 'title company location');

    res.status(201).json({
      message: "Application submitted successfully",
      application: newApplication,
      applicationId: newApplication._id,
      success: true
    });
  } catch (error) {
    console.error("Application error:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid internship ID" });
    }
    
    res.status(500).json({ 
      message: "Failed to apply",
      error: error.message 
    });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    let { page = 1, limit = 10, status } = req.query;
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;
    const skip = (page - 1) * limit;
    
    const filter = { student: req.user._id };
    
    if (status && ['pending', 'accepted', 'rejected'].includes(status.trim().toLowerCase())) {
      filter.status = status.trim().toLowerCase();
    }

    const applications = await Application.find(filter)
      .populate({
        path: "internship",
        select: "title company location description duration stipend skills recruiter",
        populate: {
          path: "recruiter",
          select: "name email company"
        }
      })
      .sort({ appliedAt: -1 }) // ensure latest applications first
      .limit(limit)
      .skip(skip);

    const total = await Application.countDocuments(filter);

    // Return a simple array to match frontend expectations
    res.json(applications);
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({ 
      message: "Server error",
      error: error.message 
    });
  }
};

export const getApplicantsForInternship = async (req, res) => {
  try {
    let { page = 1, limit = 10, status } = req.query;
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;
    const skip = (page - 1) * limit;

    const { internshipId } = req.params;

    // Verify internship exists and belongs to recruiter
    const internship = await Internship.findOne({ 
      _id: internshipId, 
      recruiter: req.user._id 
    });
    
    if (!internship) {
      return res.status(404).json({ message: "Internship not found or access denied" });
    }

    const filter = { internship: internshipId };
    
    if (status && ['pending', 'accepted', 'rejected'].includes(status.trim().toLowerCase())) {
      filter.status = status.trim().toLowerCase();
    }

    const applications = await Application.find(filter)
      .populate("student", "name email phone resume skills education yearOfPassing")
      .sort({ appliedAt: -1 }) // latest first
      .limit(limit)
      .skip(skip);

    const total = await Application.countDocuments(filter);

    // Return a simple array of applications to match frontend expectations
    res.json(applications);
  } catch (error) {
    console.error("Error fetching applicants:", error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ message: "Invalid internship ID" });
    }
    
    res.status(500).json({ 
      message: "Error fetching applicants",
      error: error.message 
    });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    let { status } = req.body;
    status = status?.trim().toLowerCase();

    if (!['accepted', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const application = await Application.findById(applicationId)
      .populate('internship')
      .populate('student');

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Verify the internship belongs to this recruiter
    const internship = await Internship.findOne({
      _id: application.internship._id,
      recruiter: req.user._id
    });

    if (!internship) {
      return res.status(403).json({ message: "Access denied" });
    }

    application.status = status;
    await application.save();

    // Notification
    let notificationTitle = "Application Status Updated";
    let notificationMessage = `Your application for ${internship.title} at ${internship.company} has been updated to '${status}'.`;
    let notificationType = "info";

    if (status === 'accepted') {
      notificationTitle = "Congratulations! You're Shortlisted!";
      notificationMessage = `Great news! Your application for the ${internship.title} role at ${internship.company} has been accepted. The recruiter will be in touch with the next steps.`;
      notificationType = "success";
    } else if (status === 'rejected') {
      notificationTitle = "Update on your Internship Application";
      notificationMessage = `Regarding your application for ${internship.title}, the recruiter has decided not to move forward at this time. We encourage you to apply for other opportunities. All the best!`;
      notificationType = "warning";
    }

    await Notification.create({
      user: application.student._id,
      title: notificationTitle,
      message: notificationMessage,
      type: notificationType,
      relatedId: application._id
    });

    res.json({
      message: `Application ${status} successfully`,
      application,
      success: true
    });
  } catch (error) {
    console.error("Update application status error:", error);
    res.status(500).json({ 
      message: "Failed to update application status",
      error: error.message 
    });
  }
};
