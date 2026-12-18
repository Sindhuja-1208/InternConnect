// src/components/ProfileSidebar.jsx
import React from "react";
import { Link } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import "./ProfileSidebar.css"; // Optional CSS file for additional styling

export default function ProfileSidebar({ user, onClose, onLogout }) {
  return (
    <div className="profile-sidebar">
      {/* Close Button for Mobile */}
      <button className="sidebar-close-btn" onClick={onClose}>
        ×
      </button>
      
      <div className="profile-header">
        <div className="avatar-container">
          {user?.photo ? (
            <img 
              src={`http://localhost:5000/${user.photo}`} 
              className="profile-avatar-img" 
              alt={user?.name || "User"} 
            />
          ) : (
            <FaUserCircle className="profile-avatar" />
          )}
        </div>
        <h5 className="user-name">{user?.name || "User"}</h5>
        <p className="user-email">{user?.email}</p>
      </div>
      
      <div className="profile-links">
        <Link to="/applications" className="profile-link" onClick={onClose}>
          <span className="link-icon">📄</span>
          <span className="link-text">Applications</span>
        </Link>
        
        <Link to="/my-internships" className="profile-link" onClick={onClose}>
          <span className="link-icon">💼</span>
          <span className="link-text">My Internships</span>
        </Link>
        
        <Link to="/view-profile" className="profile-link" onClick={onClose}>
          <span className="link-icon">👤</span>
          <span className="link-text">View Profile</span>
        </Link>
        
        <Link to="/edit-profile" className="profile-link" onClick={onClose}>
          <span className="link-icon">✏️</span>
          <span className="link-text">Edit Profile</span>
        </Link>
        
        <Link to="/notifications" className="profile-link" onClick={onClose}>
          <span className="link-icon">🔔</span>
          <span className="link-text">Notifications</span>
          <span className="notification-badge">3</span> {/* Optional badge */}
        </Link>
        
        <button 
          className="profile-link logout-btn" 
          onClick={() => { onClose(); onLogout(); }}
        >
          <span className="link-icon">🚪</span>
          <span className="link-text">Logout</span>
        </button>
      </div>
    </div>
  );
}