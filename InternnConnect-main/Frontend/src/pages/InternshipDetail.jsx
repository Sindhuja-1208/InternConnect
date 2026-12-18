import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/pages/InternshipDetail.css";

function InternshipDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    const fetchInternship = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`http://localhost:5000/api/internships/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInternship(res.data);
        
        // Check if user already applied to this internship
        checkIfApplied();
      } catch (error) {
        console.error("Error fetching internship:", error);
        if (error.response?.status === 404) {
          alert("Internship not found");
          navigate("/student-dashboard");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchInternship();
  }, [id, navigate]);

  const checkIfApplied = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/applications/my-applications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const hasApplied = res.data.some(app => app.internship?._id === id);
      setAlreadyApplied(hasApplied);
    } catch (error) {
      console.error("Error checking application status:", error);
    }
  };

  const handleApply = async () => {
    if (alreadyApplied) {
      alert("You have already applied to this internship!");
      return;
    }

    try {
      setApplying(true);
      const token = localStorage.getItem("token");
      
      // First check if user has a resume
      const profileRes = await axios.get("http://localhost:5000/api/profile/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!profileRes.data.user?.resume) {
        if (confirm("You need to upload a resume before applying. Would you like to update your profile now?")) {
          navigate("/edit-profile");
          return;
        } else {
          return;
        }
      }

      await axios.post(
        `http://localhost:5000/api/internships/${id}/apply`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert("✅ Successfully applied for this internship!");
      setAlreadyApplied(true);
      navigate("/applications");
    } catch (error) {
      console.error("Application error:", error);
      const errorMessage = error.response?.data?.message || "Failed to apply. Please try again.";
      
      if (error.response?.status === 400 && errorMessage.includes("already applied")) {
        setAlreadyApplied(true);
        alert("You have already applied to this internship!");
      } else {
        alert(errorMessage);
      }
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <p className="loading">Loading internship...</p>;
  if (!internship) return <p className="error">Internship not found.</p>;

  return (
    <div className="internship-detail-page">
      <div className="container py-5">
        <button 
          className="btn btn-back mb-3"
          onClick={() => navigate("/student-dashboard")}
        >
          ← Back to Dashboard
        </button>
        
        <div className="card internship-detail-card shadow-lg p-4">
          <h2 className="text-cyan">{internship.title}</h2>
          <h5 className="company">{internship.company}</h5>
          <p className="location">📍 {internship.location}</p>

          {internship.stipend && <p><strong>💰 Stipend:</strong> {internship.stipend}</p>}
          {internship.duration && <p><strong>⏱ Duration:</strong> {internship.duration}</p>}
          {internship.type && <p><strong>📊 Type:</strong> {internship.type}</p>}

          <h5 className="mt-4">📝 Description</h5>
          <p className="description">{internship.description}</p>

          {internship.skillsRequired?.length > 0 && (
            <>
              <h5>🧠 Required Skills</h5>
              <ul className="skills-list">
                {internship.skillsRequired.map((skill, idx) => (
                  <li key={idx}>{skill}</li>
                ))}
              </ul>
            </>
          )}

          {internship.skills && internship.skills.length > 0 && (
            <>
              <h5>🧠 Required Skills</h5>
              <ul className="skills-list">
                {internship.skills.map((skill, idx) => (
                  <li key={idx}>{skill}</li>
                ))}
              </ul>
            </>
          )}

          <div className="text-center mt-4">
            <button 
              className={`btn ${alreadyApplied ? "btn-applied" : "btn-apply-now"}`} 
              onClick={handleApply}
              disabled={applying || alreadyApplied}
            >
              {applying ? "Applying..." : alreadyApplied ? "✅ Applied" : "🚀 Apply Now"}
            </button>
            
            {alreadyApplied && (
              <p className="text-success mt-2">
                You have successfully applied to this internship!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default InternshipDetail;