import User from "../models/User.js";
import path from "path";
import fs from "fs";

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ user });
  } catch (err) {
    console.error("Get profile error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      name,
      education,
      yearOfPassing,
      skills,
      interests,
      bio
    } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Construct update object
    const updateData = {
      name: name.trim(),
      education,
      yearOfPassing,
      skills: Array.isArray(skills) ? skills : (skills || "").split(',').map(s => s.trim()).filter(s => s),
      interests: Array.isArray(interests) ? interests : (interests || "").split(',').map(i => i.trim()).filter(i => i),
      bio: (bio || "").substring(0, 500), // Limit bio length
    };

    // Handle uploaded files with validation
    if (req.files) {
      // Photo validation
      if (req.files.photo && req.files.photo[0]) {
        const photo = req.files.photo[0];
        const allowedImageTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        
        if (!allowedImageTypes.includes(photo.mimetype)) {
          return res.status(400).json({ message: "Only JPG, JPEG, PNG images are allowed" });
        }
        
        if (photo.size > 5 * 1024 * 1024) { // 5MB limit
          return res.status(400).json({ message: "Image size must be less than 5MB" });
        }

        // Delete old photo
        if (user.photo && user.photo.startsWith('/uploads/')) {
          const oldPath = path.join(process.cwd(), user.photo);
          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
          }
        }
        updateData.photo = `/uploads/${photo.filename}`;
      }

      // Resume validation
      if (req.files.resume && req.files.resume[0]) {
        const resume = req.files.resume[0];
        
        if (resume.mimetype !== 'application/pdf') {
          return res.status(400).json({ message: "Only PDF files are allowed for resume" });
        }
        
        if (resume.size > 10 * 1024 * 1024) { // 10MB limit
          return res.status(400).json({ message: "Resume size must be less than 10MB" });
        }

        // Delete old resume
        if (user.resume && user.resume.startsWith('/uploads/')) {
          const oldPath = path.join(process.cwd(), user.resume);
          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
          }
        }
        updateData.resume = `/uploads/${resume.filename}`;
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId, 
      updateData, 
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.error("Update profile error:", err);
    
    if (err.name === 'ValidationError') {
      return res.status(400).json({ 
        message: "Validation error", 
        errors: Object.values(err.errors).map(e => e.message) 
      });
    }
    
    res.status(500).json({ message: "Server error" });
  }
};

export const getUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 10, search } = req.query;
    const filter = {};
    const skip = (page - 1) * limit;

    if (role && ['student', 'recruiter', 'admin'].includes(role)) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .limit(limit * 1)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.json({ 
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ message: "Server error" });
  }
};