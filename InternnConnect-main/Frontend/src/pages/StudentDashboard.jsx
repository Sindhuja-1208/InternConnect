import React, { useState, useEffect } from "react";
import { FaSearch, FaUserCircle, FaSignOutAlt, FaBell, FaTimes, FaBriefcase, FaMapMarkerAlt, FaMoneyBillWave } from "react-icons/fa";
import axios from "axios";
import "../styles/pages/StudentDashboard.css";

// Import CSS files from previous components
import "../styles/components/Navbar.css";
import "../styles/components/ProfileSidebar.css";

// Import pages/components
import Applications from "./Applications";
import MyInternships from "./MyInternships";
import ViewProfile from "./ViewProfile";
import EditProfile from "./EditProfile";
import Notifications from "./Notifications";

function StudentDashboard() {
  const [internships, setInternships] = useState([]);
  const [user, setUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [error, setError] = useState("");

  // State to control which page is open
  const [activePage, setActivePage] = useState("dashboard");

  const token = localStorage.getItem("token");

  // Redirect if no token
  useEffect(() => {
    if (!token) {
      window.location.href = "/login";
      return;
    }
  }, [token]);

  // Function to fetch internships
  const fetchInternships = async () => {
    try {
      setLoading(true);
      setError("");
      
      const res = await axios.get("http://localhost:5000/api/internships", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      console.log("Internships data:", res.data);
      
      // FIX: Correctly access the internships array from res.data.data
      const internshipsData = res.data.data || (Array.isArray(res.data) ? res.data : []);
      setInternships(internshipsData);
      
    } catch (err) {
      console.error("Failed to fetch internships:", err);
      setError("Failed to load internships. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch user data and internships on initial load
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data.data); // Correctly access user data from the 'data' property
      } catch (err) {
        console.error("Failed to fetch user:", err);
        // Fallback to localStorage if API fails
        const storedUser = localStorage.getItem("user");
        if (storedUser) setUser(JSON.parse(storedUser));
      }
    };
    if (token) {
      fetchUserData();
      fetchInternships();
    }
  }, [token]);

  // Apply Internship
  const applyToInternship = async (id) => {
    try {
      setApplyingId(id);
      
      const res = await axios.post(
        `http://localhost:5000/api/internships/${id}/apply`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log("Application response:", res.data);
      
      const successMessage = res.data.message || "Application submitted successfully!";
      alert(successMessage);
      
      setInternships((prev) =>
        prev.map((intern) =>
          intern._id === id ? { 
            ...intern, 
            applied: true, 
            applicationId: res.data.application?._id || res.data.applicationId 
          } : intern
        )
      );
      
    } catch (err) {
      console.error("Application failed:", err);
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          "Error applying to internship. Please try again.";
      alert(`Application Failed: ${errorMessage}`);
    } finally {
      setApplyingId(null);
    }
  };

  // Filter internships
  const filteredInternships = internships.filter((intern) => {
    if (!intern) return false;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      (intern.title && intern.title.toLowerCase().includes(searchLower)) ||
      (intern.company && intern.company.toLowerCase().includes(searchLower)) ||
      (intern.location && intern.location.toLowerCase().includes(searchLower)) ||
      (intern.description && intern.description.toLowerCase().includes(searchLower))
    );
  });

  // Handle page navigation
  const handlePageChange = (page) => {
    setActivePage(page);
    setShowProfile(false);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  // Close sidebar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showProfile && !event.target.closest('.profile-sidebar') && !event.target.closest('.profile-icon')) {
        setShowProfile(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfile]);

  // Handle image error
  const handleImageError = (e) => {
    e.target.style.display = 'none';
    const nextSibling = e.target.nextSibling;
    if (nextSibling && nextSibling.classList.contains('profile-avatar')) {
      nextSibling.style.display = 'block';
    }
  };

  return (
    <div className="student-dashboard">
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light fixed-top dashboard-navbar">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          {/* Left Logo */}
          <span className="navbar-brand d-flex align-items-center">
            <span className="logo-circle">IC</span>
            <span className="ms-2 fw-bold fs-4 brand-text">InternConnect</span>
          </span>

          {/* Center Search - Only show on dashboard */}
          {activePage === "dashboard" && (
            <form className="d-flex search-bar" onSubmit={(e) => e.preventDefault()}>
              <FaSearch className="search-icon" />
              <input
                type="search"
                className="form-control"
                placeholder="Search internships by title, company, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>
          )}

          {/* Right Side */}
          <div className="d-flex align-items-center gap-3">
            <span className="welcome-text d-none d-md-block">
              {user ? `Welcome, ${user.name}` : "Welcome, Student"}
            </span>
            <div className="position-relative">
              <FaBell
                className="notif-icon"
                onClick={() => handlePageChange("notifications")}
                title="Notifications"
              />
            </div>
            <FaUserCircle
              className="profile-icon"
              onClick={() => setShowProfile(!showProfile)}
              title="Profile Menu"
            />
            <button 
              className="btn btn-outline-secondary btn-logout d-none d-md-block" 
              onClick={() => setShowLogoutModal(true)}
            >
              <FaSignOutAlt /> Logout
            </button>
            <button 
              className="btn btn-outline-secondary btn-logout d-md-none" 
              onClick={() => setShowLogoutModal(true)}
              title="Logout"
            >
              <FaSignOutAlt />
            </button>
          </div>
        </div>
      </nav>

      {/* Profile Sidebar */}
      {showProfile && (
        <div className="profile-sidebar-container">
          <div className="sidebar-backdrop" onClick={() => setShowProfile(false)} />
          <div className="profile-sidebar open">
            <button
              className="sidebar-close-btn"
              onClick={() => setShowProfile(false)}
              title="Close sidebar"
            >
              <FaTimes />
            </button>
            
            <div className="profile-header">
              <div className="avatar-container">
                {user?.photo ? (
                  <img 
                    src={`http://localhost:5000${user.photo}`} 
                    alt="Profile" 
                    className="profile-avatar-img" 
                    onError={handleImageError}
                  />
                ) : (
                  <FaUserCircle className="profile-avatar" />
                )}
              </div>
              <h5 className="user-name">{user?.name || "User"}</h5>
              <p className="user-email">{user?.email || ""}</p>
              <div className="user-education">
                {user?.education && <span className="badge bg-primary">{user.education}</span>}
              </div>
            </div>
            
            <div className="profile-links">
              <button 
                className={`profile-link ${activePage === "dashboard" ? "active" : ""}`} 
                onClick={() => handlePageChange("dashboard")}
              >
                <span className="link-icon">🏠</span>
                <span className="link-text">Dashboard</span>
              </button>
              
              <button 
                className={`profile-link ${activePage === "applications" ? "active" : ""}`} 
                onClick={() => handlePageChange("applications")}
              >
                <span className="link-icon">📄</span>
                <span className="link-text">Applications</span>
              </button>
              
              <button 
                className={`profile-link ${activePage === "my-internships" ? "active" : ""}`} 
                onClick={() => handlePageChange("my-internships")}
              >
                <span className="link-icon">💼</span>
                <span className="link-text">My Internships</span>
              </button>
              
              <button 
                className={`profile-link ${activePage === "view-profile" ? "active" : ""}`} 
                onClick={() => handlePageChange("view-profile")}
              >
                <span className="link-icon">👤</span>
                <span className="link-text">View Profile</span>
              </button>
              
              <button 
                className={`profile-link ${activePage === "edit-profile" ? "active" : ""}`} 
                onClick={() => handlePageChange("edit-profile")}
              >
                <span className="link-icon">✏️</span>
                <span className="link-text">Edit Profile</span>
              </button>
              
              <button 
                className={`profile-link ${activePage === "notifications" ? "active" : ""}`} 
                onClick={() => handlePageChange("notifications")}
              >
                <span className="link-icon">🔔</span>
                <span className="link-text">Notifications</span>
              </button>
              
              <button className="profile-link logout-btn" onClick={() => setShowLogoutModal(true)}>
                <span className="link-icon">🚪</span>
                <span className="link-text">Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="dashboard-content container mt-4" style={{ paddingTop: '80px' }}>
        {(() => {
          switch (activePage) {
            case "applications":
              return <Applications token={token} />;
            case "my-internships":
              return <MyInternships token={token} />;
            case "view-profile":
              return <ViewProfile />;
            case "edit-profile":
              return <EditProfile onProfileUpdate={() => handlePageChange("view-profile")} />;
            case "notifications":
              return <Notifications token={token} onBack={() => handlePageChange("dashboard")} />;
            case "dashboard":
            default:
              return (
                <>
                  <div className="dashboard-header mb-4">
                    <h2 className="dashboard-title">Find Your Dream Internship</h2>
                    <p className="dashboard-subtitle">Discover opportunities that match your skills and interests</p>
                    <div className="search-info">
                      <span className="search-count">
                        {filteredInternships.length} of {internships.length} internships
                      </span>
                    </div>
                  </div>
                  
                  {error && (
                    <div className="alert alert-warning alert-dismissible fade show" role="alert">
                      {error}
                      <button type="button" className="btn-close" onClick={() => setError("")}></button>
                    </div>
                  )}
                  
                  {loading ? (
                    <div className="loading-section text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading internships...</span>
                      </div>
                      <p className="mt-3 text-muted">Loading internships...</p>
                    </div>
                  ) : filteredInternships.length > 0 ? (
                    <div className="internships-grid">
                      {filteredInternships.map((intern) => (
                        <div className="internship-card-wrapper" key={intern._id}>
                          <div className="internship-card">
                            <div className="card-header">
                              <div className="company-info">
                                <div className="company-avatar">
                                  {intern.company ? intern.company.charAt(0).toUpperCase() : 'C'}
                                </div>
                                <div className="company-details">
                                  <h5 className="internship-title">{intern.title || "Untitled Internship"}</h5>
                                  <p className="company-name">{intern.company || "Unknown Company"}</p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="card-body">
                              <div className="internship-meta">
                                {intern.location && (
                                  <div className="meta-item">
                                    <FaMapMarkerAlt className="meta-icon" />
                                    <span>{intern.location}</span>
                                  </div>
                                )}
                                {intern.duration && (
                                  <div className="meta-item">
                                    <FaBriefcase className="meta-icon" />
                                    <span>{intern.duration}</span>
                                  </div>
                                )}
                                {intern.stipend && (
                                  <div className="meta-item">
                                    <FaMoneyBillWave className="meta-icon" />
                                    <span>{intern.stipend}</span>
                                  </div>
                                )}
                              </div>
                              
                              <p className="internship-description">
                                {intern.description ? 
                                  (intern.description.length > 120 ? 
                                    `${intern.description.substring(0, 120)}...` : 
                                    intern.description
                                  ) : 
                                  "No description available."
                                }
                              </p>
                              
                              {intern.skills && intern.skills.length > 0 && (
                                <div className="skills-section">
                                  <div className="skills-tags">
                                    {intern.skills.slice(0, 4).map((skill, index) => (
                                      <span key={index} className="skill-tag">{skill}</span>
                                    ))}
                                    {intern.skills.length > 4 && (
                                      <span className="skill-tag more-tags">+{intern.skills.length - 4} more</span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            <div className="card-footer">
                              <button
                                className={`apply-btn ${intern.applied ? "applied" : ""}`}
                                onClick={() => applyToInternship(intern._id)}
                                disabled={intern.applied || applyingId === intern._id}
                              >
                                {applyingId === intern._id ? (
                                  <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    Applying...
                                  </>
                                ) : intern.applied ? (
                                  <>
                                    <span className="applied-icon">✓</span>
                                    Applied
                                  </>
                                ) : (
                                  "Apply Now"
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-internships text-center py-5">
                      <div className="no-results-icon">🔍</div>
                      <h5>No internships found</h5>
                      <p className="text-muted mb-4">
                        {searchTerm ? 'Try adjusting your search terms' : 'Check back later for new opportunities'}
                      </p>
                      {!loading && internships.length === 0 && (
                        <button 
                          className="btn btn-primary"
                          onClick={fetchInternships}
                        >
                          Refresh Internships
                        </button>
                      )}
                    </div>
                  )}
                </>
              );
          }
        })()}
      </div>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="logout-modal">
          <div className="logout-box">
            <h5>Confirm Logout</h5>
            <p className="text-muted">Are you sure you want to logout?</p>
            <div className="modal-actions">
              <button 
                className="btn btn-outline-secondary" 
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleLogout}
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;