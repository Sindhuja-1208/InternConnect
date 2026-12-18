import React, { useState } from "react";
import "./ProfileForm.css"; // Optional CSS file for additional styling

function ProfileForm({ student, setStudent }) {
  const [formData, setFormData] = useState(student);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = e => {
    setFormData({ ...formData, resume: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setStudent(formData);
    setIsSubmitting(false);
    alert("Profile updated successfully!");
  };

  return (
    <div className="profile-form-container">
      <div className="form-header">
        <h3>Update Your Profile</h3>
        <p className="text-muted">Complete your profile to get better internship matches</p>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">
        <div className="row">
          {/* Education */}
          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold">Education Level</label>
            <select 
              className="form-select" 
              name="education" 
              value={formData.education} 
              onChange={handleChange}
            >
              <option value="">Select Education Level</option>
              <option value="High School">High School</option>
              <option value="Associate Degree">Associate Degree</option>
              <option value="Bachelor's Degree">Bachelor's Degree</option>
              <option value="Master's Degree">Master's Degree</option>
              <option value="PhD">PhD</option>
            </select>
          </div>

          {/* Passing Year */}
          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold">Expected Graduation Year</label>
            <input 
              type="number" 
              className="form-control" 
              name="passedYear" 
              value={formData.passedYear} 
              onChange={handleChange}
              min="2024"
              max="2030"
              placeholder="e.g., 2025"
            />
          </div>
        </div>

        {/* Resume Upload */}
        <div className="mb-4">
          <label className="form-label fw-semibold">Resume Upload</label>
          <div className="file-upload-area">
            <input 
              type="file" 
              className="form-control" 
              name="resume" 
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx"
            />
            <small className="form-text text-muted">
              Supported formats: PDF, DOC, DOCX (Max 5MB)
            </small>
            {formData.resume && (
              <div className="file-preview mt-2 p-2 bg-light rounded">
                <i className="bi bi-file-earmark-text me-2"></i>
                Selected: {formData.resume.name}
              </div>
            )}
          </div>
        </div>

        {/* Interested Domains */}
        <div className="mb-4">
          <label className="form-label fw-semibold">Interested Domains</label>
          <input 
            type="text" 
            className="form-control" 
            name="domains" 
            value={formData.domains.join(", ")} 
            onChange={e => setFormData({ ...formData, domains: e.target.value.split(",").map(d => d.trim()) })}
            placeholder="e.g., Web Development, Data Science, Marketing, Design"
          />
          <small className="form-text text-muted">
            Separate multiple domains with commas
          </small>
        </div>

        {/* Skills */}
        <div className="mb-4">
          <label className="form-label fw-semibold">Skills</label>
          <input 
            type="text" 
            className="form-control" 
            name="skills" 
            value={formData.skills.join(", ")} 
            onChange={e => setFormData({ ...formData, skills: e.target.value.split(",").map(s => s.trim()) })}
            placeholder="e.g., JavaScript, Python, React, UI/UX Design"
          />
          <small className="form-text text-muted">
            Separate multiple skills with commas
          </small>
        </div>

        {/* Additional Fields You Might Want to Add */}
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold">Phone Number</label>
            <input 
              type="tel" 
              className="form-control" 
              name="phone" 
              value={formData.phone || ''} 
              onChange={handleChange}
              placeholder="+1 (555) 123-4567"
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold">Location</label>
            <input 
              type="text" 
              className="form-control" 
              name="location" 
              value={formData.location || ''} 
              onChange={handleChange}
              placeholder="City, State"
            />
          </div>
        </div>

        {/* Portfolio/Github */}
        <div className="mb-4">
          <label className="form-label fw-semibold">Portfolio or GitHub URL</label>
          <input 
            type="url" 
            className="form-control" 
            name="portfolio" 
            value={formData.portfolio || ''} 
            onChange={handleChange}
            placeholder="https://github.com/yourusername"
          />
        </div>

        <div className="form-actions">
          <button 
            type="submit" 
            className="btn btn-primary btn-lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Updating...
              </>
            ) : (
              'Update Profile'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProfileForm;