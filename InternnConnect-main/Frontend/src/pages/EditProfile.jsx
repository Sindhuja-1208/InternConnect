import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/pages/Editprofile.css";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaUpload, FaCheck, FaUser, FaGraduationCap, FaCode, FaHeart, FaFilePdf } from "react-icons/fa";

function EditProfile({ onProfileUpdate }) {
  const [form, setForm] = useState({
    name: "",
    education: "",
    yearOfPassing: "",
    skills: "",
    interests: "",
    bio: "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [errors, setErrors] = useState({});
  const [currentPhoto, setCurrentPhoto] = useState("");
  const [currentResume, setCurrentResume] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const navigate = useNavigate();

  const educations = ["High School", "Diploma", "Bachelors", "Masters", "PhD", "Other"];

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        const u = res.data.user;
        console.log("Fetched user data:", u);
        
        setForm({
          name: u.name || "",
          education: u.education || "",
          yearOfPassing: u.yearOfPassing || "",
          skills: Array.isArray(u.skills) ? u.skills.join(", ") : (u.skills || ""),
          interests: Array.isArray(u.interests) ? u.interests.join(", ") : (u.interests || ""),
          bio: u.bio || "",
        });
        
        setCurrentPhoto(u.photo ? `http://localhost:5000${u.photo}` : "");
        setCurrentResume(u.resume ? `http://localhost:5000${u.resume}` : "");
        
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        alert("Failed to load profile data. Please try again.");
      } finally {
        setFetching(false);
      }
    };
    fetchProfile();
  }, []);

  const handleFile = (e, setter, type) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({...prev, [type]: "File size must be less than 5MB"}));
        e.target.value = "";
        return;
      }
      
      if (type === 'photo' && !file.type.startsWith('image/')) {
        setErrors(prev => ({...prev, photo: "Please select a valid image file (JPEG, PNG)"}));
        e.target.value = "";
        return;
      }
      
      if (type === 'resume' && file.type !== 'application/pdf') {
        setErrors(prev => ({...prev, resume: "Please select a PDF file"}));
        e.target.value = "";
        return;
      }
      
      setter(file);
      setErrors(prev => ({...prev, [type]: ""}));

      // Create preview for photo
      if (type === 'photo') {
        const reader = new FileReader();
        reader.onload = (e) => setPhotoPreview(e.target.result);
        reader.readAsDataURL(file);
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    } else if (form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters long";
    }

    if (form.yearOfPassing && form.yearOfPassing.trim() !== "") {
      const currentYear = new Date().getFullYear();
      const year = parseInt(form.yearOfPassing);
      if (isNaN(year) || year < 1900 || year > currentYear + 5) {
        newErrors.yearOfPassing = `Please enter a valid year between 1900 and ${currentYear + 5}`;
      }
    }

    if (form.bio && form.bio.length > 500) {
      newErrors.bio = "Bio must be less than 500 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      
      const fd = new FormData();
      fd.append("name", form.name.trim());
      if (form.education) fd.append("education", form.education);
      if (form.yearOfPassing) fd.append("yearOfPassing", form.yearOfPassing);
      
      if (form.skills) {
        const skillsArray = form.skills.split(",").map(skill => skill.trim()).filter(skill => skill !== "");
        fd.append("skills", JSON.stringify(skillsArray));
      }
      
      if (form.interests) {
        const interestsArray = form.interests.split(",").map(interest => interest.trim()).filter(interest => interest !== "");
        fd.append("interests", JSON.stringify(interestsArray));
      }
      
      if (form.bio) fd.append("bio", form.bio.trim());
      
      if (photoFile) fd.append("photo", photoFile);
      if (resumeFile) fd.append("resume", resumeFile);

      // Using auth/me endpoint for now - we'll need to create profile routes
      const res = await axios.put("http://localhost:5000/api/profile/update", fd, {
        headers: { 
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Profile updated successfully!");
      if (onProfileUpdate) {
        onProfileUpdate();
      } else {
        navigate("/student-dashboard"); // Fallback to dashboard
      }
      
    } catch (err) {
      console.error("Update failed:", err);
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          "Update failed. Please try again.";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  if (fetching) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="edit-profile-container">
      <div className="edit-profile-header">
        <button 
          className="back-button"
          onClick={onProfileUpdate || (() => navigate(-1))}
        >
          <FaArrowLeft className="icon" />
          Back to Profile
        </button>
        <h1>Edit Profile</h1>
        <p>Update your personal and professional information</p>
      </div>

      <form onSubmit={handleSubmit} className="edit-profile-form">
        <div className="form-grid">
          {/* Personal Information */}
          <div className="form-section">
            <h3 className="section-title">
              <FaUser className="icon" />
              Personal Information
            </h3>
            
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input 
                className={`form-input ${errors.name ? 'error' : ''}`} 
                value={form.name} 
                onChange={e => handleChange('name', e.target.value)} 
                required 
                disabled={loading}
                placeholder="Enter your full name"
              />
              {errors.name && <div className="error-message">{errors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea 
                className={`form-textarea ${errors.bio ? 'error' : ''}`} 
                rows="4" 
                value={form.bio} 
                onChange={e => handleChange('bio', e.target.value)}
                placeholder="Tell us about yourself, your career goals, and what you're passionate about..."
                disabled={loading}
              ></textarea>
              <div className="character-count">
                {form.bio.length}/500 characters
              </div>
              {errors.bio && <div className="error-message">{errors.bio}</div>}
            </div>
          </div>

          {/* Education & Career */}
          <div className="form-section">
            <h3 className="section-title">
              <FaGraduationCap className="icon" />
              Education & Career
            </h3>
            
            <div className="form-group">
              <label className="form-label">Education Level</label>
              <select 
                className="form-select" 
                value={form.education} 
                onChange={e => handleChange('education', e.target.value)}
                disabled={loading}
              >
                <option value="">Select your education level</option>
                {educations.map((ed) => (
                  <option key={ed} value={ed}>{ed}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Year of Passing</label>
              <input 
                className={`form-input ${errors.yearOfPassing ? 'error' : ''}`} 
                type="number"
                min="1900"
                max={new Date().getFullYear() + 5}
                value={form.yearOfPassing} 
                onChange={e => handleChange('yearOfPassing', e.target.value)} 
                placeholder="e.g., 2023"
                disabled={loading}
              />
              {errors.yearOfPassing && <div className="error-message">{errors.yearOfPassing}</div>}
            </div>
          </div>

          {/* Skills & Interests */}
          <div className="form-section">
            <h3 className="section-title">
              <FaCode className="icon" />
              Skills & Interests
            </h3>
            
            <div className="form-group">
              <label className="form-label">Skills</label>
              <input 
                className="form-input" 
                value={form.skills} 
                onChange={e => handleChange('skills', e.target.value)} 
                placeholder="JavaScript, React, Node.js, Python..."
                disabled={loading}
              />
              <div className="form-hint">Separate multiple skills with commas</div>
            </div>

            <div className="form-group">
              <label className="form-label">Interests</label>
              <input 
                className="form-input" 
                value={form.interests} 
                onChange={e => handleChange('interests', e.target.value)} 
                placeholder="Web Development, Data Science, UI/UX Design..."
                disabled={loading}
              />
              <div className="form-hint">Separate multiple interests with commas</div>
            </div>
          </div>

          {/* Files & Documents */}
          <div className="form-section">
            <h3 className="section-title">
              <FaUpload className="icon" />
              Files & Documents
            </h3>
            
            <div className="file-upload-group">
              <label className="form-label">Profile Photo</label>
              <div className="file-upload-area">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={e => handleFile(e, setPhotoFile, 'photo')} 
                  className="file-input" 
                  disabled={loading}
                />
                <div className="upload-content">
                  <FaUpload className="upload-icon" />
                  <p>Click to upload profile photo</p>
                  <span>JPEG, PNG (Max 5MB)</span>
                </div>
              </div>
              {errors.photo && <div className="error-message">{errors.photo}</div>}
              
              {(currentPhoto || photoPreview) && (
                <div className="file-preview">
                  <img 
                    src={photoPreview || currentPhoto} 
                    alt="Profile preview" 
                    className="preview-image" 
                  />
                  <span className="preview-label">Current Photo</span>
                </div>
              )}
            </div>

            <div className="file-upload-group">
              <label className="form-label">Resume</label>
              <div className="file-upload-area">
                <input 
                  type="file" 
                  accept=".pdf" 
                  onChange={e => handleFile(e, setResumeFile, 'resume')} 
                  className="file-input" 
                  disabled={loading}
                />
                <div className="upload-content">
                  <FaFilePdf className="upload-icon" />
                  <p>Click to upload resume</p>
                  <span>PDF only (Max 5MB)</span>
                </div>
              </div>
              {errors.resume && <div className="error-message">{errors.resume}</div>}
              
              {currentResume && !resumeFile && (
                <div className="file-status">
                  <FaCheck className="status-icon" />
                  <span>Resume already uploaded</span>
                </div>
              )}
              {resumeFile && (
                <div className="file-status">
                  <span className="file-name">{resumeFile.name}</span>
                  <span>Ready to upload</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn-secondary"
            onClick={onProfileUpdate || (() => navigate(-1))}
            disabled={loading}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn-primary" 
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="button-spinner"></div>
                Saving Changes...
              </>
            ) : (
              <>
                <FaCheck className="icon" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditProfile;