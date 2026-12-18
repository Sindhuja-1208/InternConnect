import React, { useEffect, useState } from "react";
import axios from "axios";

function MyInternships() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/applications/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Simple array handling
        setApplications(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to load applications:", err);
        setApplications([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchApplications();
  }, []);

  if (loading) {
    return (
      <div className="container p-4">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading your internships...</p>
      </div>
    );
  }

  return (
    <div className="container p-4">
      <h3>My Internship Applications</h3>
      
      {applications.length === 0 ? (
        <div className="alert alert-info">
          <p>No internship applications yet.</p>
          <button 
            className="btn btn-primary"
            onClick={() => window.location.href = "/student-dashboard"}
          >
            Browse Internships
          </button>
        </div>
      ) : (
        <div className="list-group">
          {applications.map((app) => (
            <div key={app._id} className="list-group-item">
              <h6>{app.internship?.title || "Internship"}</h6>
              <p className="mb-1">
                <strong>Company:</strong> {app.internship?.company || "N/A"}
              </p>
              <p className="mb-1">
                <strong>Status:</strong> 
                <span className={`badge ${
                  app.status === 'accepted' ? 'bg-success' : 
                  app.status === 'rejected' ? 'bg-danger' : 'bg-warning'
                } ms-2`}>
                  {app.status || 'pending'}
                </span>
              </p>
              <small className="text-muted">
                Applied: {new Date(app.appliedAt || app.createdAt).toLocaleDateString()}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyInternships;