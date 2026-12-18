import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { FaEdit, FaDownload, FaGraduationCap, FaCode, FaHeart, FaUser, FaEnvelope, FaCalendarAlt } from "react-icons/fa";
import "../styles/pages/Profile.css";
import { Outlet, useNavigate } from "react-router-dom";

function ViewProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("No authentication token found");
          setLoading(false);
          return;
        }

        const res = await axios.get("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (res.data.user) {
          setUser(res.data.user);
        } else {
          setError("No user data received");
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError(err.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="profile-error">
        <div className="error-icon">⚠️</div>
        <h3>Profile Not Available</h3>
        <p>{error || "Unable to load your profile information"}</p>
        <Link to="/edit-profile" className="btn btn-primary">
          Complete Your Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="view-profile-container">
      <div className="profile-header">
        <div className="header-content">
          <div className="profile-main-info">
            <div className="avatar-section">
              {user.photo ? (
                <img 
                  src={`http://localhost:5000${user.photo}`} 
                  alt="Profile" 
                  className="profile-avatar" 
                />
              ) : (
                <div className="avatar-placeholder">
                  <FaUser />
                </div>
              )}
            </div>
            <div className="profile-info">
              <h1 className="profile-name">{user.name || "No Name"}</h1>
              <p className="profile-email">
                <FaEnvelope className="icon" />
                {user.email}
              </p>
              <div className="profile-badges">
                <span className="role-badge">{user.role || "Student"}</span>
                {user.education && (
                  <span className="education-badge">
                    <FaGraduationCap className="icon" />
                    {user.education}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="profile-actions">
            <Link to="/edit-profile" className="edit-profile-btn">
              <FaEdit className="icon" />
              Edit Profile
            </Link>
            {user.resume && (
              <a 
                href={`http://localhost:5000${user.resume}`} 
                className="resume-btn"
                target="_blank" 
                rel="noopener noreferrer"
              >
                <FaDownload className="icon" />
                View Resume
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="profile-content">
        <div className="profile-grid">
          {/* Bio Section */}
          <div className="profile-card">
            <div className="card-header">
              <h3>About Me</h3>
            </div>
            <div className="card-content">
              {user.bio ? (
                <p className="bio-text">{user.bio}</p>
              ) : (
                <div className="empty-state">
                  <p>No bio provided yet</p>
                  <Link to="/edit-profile" className="text-link">Add a bio</Link>
                </div>
              )}
            </div>
          </div>

          {/* Education Section */}
          <div className="profile-card">
            <div className="card-header">
              <FaGraduationCap className="card-icon" />
              <h3>Education</h3>
            </div>
            <div className="card-content">
              <div className="education-info">
                <div className="info-item">
                  <strong>Level</strong>
                  <span>{user.education || "Not specified"}</span>
                </div>
                <div className="info-item">
                  <strong>Year of Passing</strong>
                  <span>{user.yearOfPassing || "Not specified"}</span>
                </div>
              </div>
              {!user.education && !user.yearOfPassing && (
                <div className="empty-state">
                  <p>No education information added</p>
                  <Link to="/edit-profile" className="text-link">Add education</Link>
                </div>
              )}
            </div>
          </div>

          {/* Skills Section */}
          <div className="profile-card">
            <div className="card-header">
              <FaCode className="card-icon" />
              <h3>Skills</h3>
            </div>
            <div className="card-content">
              {user.skills && user.skills.length > 0 ? (
                <div className="skills-grid">
                  {user.skills.map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>No skills added yet</p>
                  <Link to="/edit-profile" className="text-link">Add your skills</Link>
                </div>
              )}
            </div>
          </div>

          {/* Interests Section */}
          <div className="profile-card">
            <div className="card-header">
              <FaHeart className="card-icon" />
              <h3>Interests</h3>
            </div>
            <div className="card-content">
              {user.interests && user.interests.length > 0 ? (
                <div className="interests-grid">
                  {user.interests.map((interest, index) => (
                    <span key={index} className="interest-tag">
                      {interest}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>No interests added yet</p>
                  <Link to="/edit-profile" className="text-link">Add your interests</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewProfile;