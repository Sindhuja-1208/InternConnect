import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaClock, FaCheck, FaTimes, FaEye, FaDownload, FaExclamationTriangle } from "react-icons/fa";
import "../styles/pages/Applications.css";

function Applications({ token }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem("token");
        
        // FIX: Use correct API endpoint from your backend
        const res = await axios.get("http://localhost:5000/api/applications/my", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("Applications API response:", res.data); // Debug log
        
        // FIX: Handle different response structures
        let applicationsData = [];
        
        if (Array.isArray(res.data)) {
          applicationsData = res.data;
        } else if (res.data.applications) {
          applicationsData = res.data.applications;
        } else if (res.data.data) {
          applicationsData = res.data.data;
        } else {
          applicationsData = [];
        }
        
        setApps(applicationsData);
        
      } catch (err) {
        console.error("Error fetching applications:", err);
        
        // FIX: Better error handling
        if (err.response?.status === 401) {
          setError("Session expired. Please login again.");
        } else if (err.response?.status === 404) {
          setError("Applications endpoint not found. Please check backend configuration.");
        } else {
          setError(err.response?.data?.message || "Failed to load applications. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchApplications();
  }, [token]);

  const getStatusIcon = (status) => {
    if (!status) return <FaClock className="text-secondary" />;
    
    switch (status.toLowerCase()) {
      case 'pending':
      case 'applied':
        return <FaClock className="text-warning" />;
      case 'accepted':
      case 'approved':
        return <FaCheck className="text-success" />;
      case 'rejected':
      case 'declined':
        return <FaTimes className="text-danger" />;
      case 'under review':
      case 'review':
        return <FaEye className="text-info" />;
      case 'shortlisted':
        return <FaCheck className="text-primary" />;
      default:
        return <FaExclamationTriangle className="text-secondary" />;
    }
  };

  const getStatusText = (status) => {
    if (!status) return "Unknown";
    
    const statusMap = {
      'pending': 'Pending',
      'applied': 'Applied', 
      'accepted': 'Accepted',
      'approved': 'Approved',
      'rejected': 'Rejected',
      'declined': 'Declined',
      'under review': 'Under Review',
      'review': 'Under Review',
      'shortlisted': 'Shortlisted'
    };
    
    return statusMap[status.toLowerCase()] || status.charAt(0).toUpperCase() + status.slice(1);
  };

  const downloadResume = () => {
    // This would download the user's resume
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (user.resume) {
      window.open(`http://localhost:5000${user.resume}`, '_blank');
    } else {
      alert("No resume uploaded yet. Please update your profile.");
    }
  };

  const viewInternshipDetails = (internshipId) => {
    if (internshipId) {
      window.location.href = `/internships/${internshipId}`;
    } else {
      alert("Internship details not available.");
    }
  };

  const getApplicationDate = (app) => {
    if (app.appliedAt) return new Date(app.appliedAt);
    if (app.createdAt) return new Date(app.createdAt);
    return new Date();
  };

  if (loading) {
    return (
      <div className="applications-page">
        <div className="container py-5">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-dark mt-2">Loading your applications...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="applications-page">
        <div className="container py-5">
          <div className="alert alert-danger text-center">
            <h5>Unable to Load Applications</h5>
            <p>{error}</p>
            <button 
              className="btn btn-primary mt-2"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="applications-page">
      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">📄 My Applications</h2>
          
        </div>
        
        <div className="mb-4">
          <p className="text-muted mb-0">
            Total Applications: <strong>{apps.length}</strong>
          </p>
        </div>

        {apps.length === 0 ? (
          <div className="text-center py-5">
            <div className="empty-state">
              <FaExclamationTriangle size={48} className="text-muted mb-3" />
              <h5 className="text-muted">No applications yet</h5>
              <p className="text-muted">Start applying to internships to see them here!</p>
              <button 
                className="btn btn-primary mt-2"
                onClick={() => window.location.href = "/student-dashboard"}
              >
                Browse Internships
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="row">
              {apps.map((app) => (
                <div key={app._id} className="col-md-6 col-lg-4 mb-4">
                  <div className="card application-card shadow-sm h-100">
                    <div className="card-body d-flex flex-column">
                      {/* Internship Title */}
                      <h6 className="card-title text-primary">
                        {app.internship?.title || "Internship Position"}
                      </h6>
                      
                      {/* Company Info */}
                      <p className="card-text mb-2">
                        <strong>{app.internship?.company || "Company"}</strong>
                        {app.internship?.location && (
                          <span className="text-muted"> • {app.internship.location}</span>
                        )}
                      </p>
                      
                      {/* Internship Type */}
                      {app.internship?.type && (
                        <p className="card-text">
                          <small className="text-muted">{app.internship.type}</small>
                        </p>
                      )}
                      
                      {/* Spacer to push footer to bottom */}
                      <div className="mt-auto">
                        
                        {/* Status and Actions */}
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className={`status-badge status-${app.status?.toLowerCase() || 'pending'}`}>
                            {getStatusIcon(app.status)}
                            <span className="ms-1">
                              {getStatusText(app.status)}
                            </span>
                          </span>
                          
                          {app.internship?._id && (
                            <button
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => viewInternshipDetails(app.internship._id)}
                              title="View Internship Details"
                            >
                              <FaEye />
                            </button>
                          )}
                        </div>
                        
                        {/* Application Date */}
                        <div className="application-meta">
                          <small className="text-muted">
                            Applied on {getApplicationDate(app).toLocaleDateString()}
                          </small>
                          {app.updatedAt && app.updatedAt !== app.appliedAt && (
                            <small className="text-muted d-block">
                              Updated on {new Date(app.updatedAt).toLocaleDateString()}
                            </small>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Application Statistics */}
            <div className="row mt-5">
              <div className="col-12">
                <div className="card stats-card border-0 shadow-sm">
                  <div className="card-body">
                    <h6 className="card-title mb-3">Application Overview</h6>
                    <div className="row text-center">
                      <div className="col">
                        <div className="stat-item">
                          <span className="stat-number text-warning">
                            {apps.filter(a => 
                              a.status && ['pending', 'applied'].includes(a.status.toLowerCase())
                            ).length}
                          </span>
                          <span className="stat-label">Pending/Applied</span>
                        </div>
                      </div>
                      <div className="col">
                        <div className="stat-item">
                          <span className="stat-number text-success">
                            {apps.filter(a => 
                              a.status && ['accepted', 'approved'].includes(a.status.toLowerCase())
                            ).length}
                          </span>
                          <span className="stat-label">Accepted</span>
                        </div>
                      </div>
                      <div className="col">
                        <div className="stat-item">
                          <span className="stat-number text-danger">
                            {apps.filter(a => 
                              a.status && ['rejected', 'declined'].includes(a.status.toLowerCase())
                            ).length}
                          </span>
                          <span className="stat-label">Rejected</span>
                        </div>
                      </div>
                      <div className="col">
                        <div className="stat-item">
                          <span className="stat-number text-info">
                            {apps.filter(a =>
                              a.status && ['under review', 'review'].includes(a.status?.toLowerCase())
                            ).length}
                          </span>
                          <span className="stat-label">Under Review</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Applications;