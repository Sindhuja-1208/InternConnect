import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaPlusCircle,
  FaSignOutAlt,
  FaUserCircle,
  FaBell,
  FaChevronLeft,
  FaTimes,
  FaEye,
  FaDownload,
  FaEnvelope
} from "react-icons/fa";
import Notifications from "./Notifications";
import "../styles/pages/RecruiterDashboard.css";

function RecruiterDashboard() {
  const [recruiter, setRecruiter] = useState(null);
  const [internships, setInternships] = useState([]);
  const [form, setForm] = useState({ 
    title: "", 
    company: "", 
    location: "", 
    description: "",
    type: "Full-time",
    duration: "",
    stipend: ""
  });
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [fetchingApplicants, setFetchingApplicants] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.role !== "recruiter") {
        alert("Access Denied: You are not authorized to view this page.");
        navigate(user.role === "student" ? "/student-dashboard" : "/login");
        return;
      }
    }

    fetchRecruiterAndInternships();
  }, [token, navigate]);

  const handleApiError = (err) => {
    console.error(err);
    if (err.response && err.response.status === 403) {
      alert("Access Denied: You are not authorized to view this page.");
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        navigate(user.role === "student" ? "/student-dashboard" : "/login");
      } else {
        navigate("/login");
      }
      return true;
    }
    return false;
  };

  const fetchRecruiterAndInternships = async () => {
    try {
      setLoading(true);
      const me = await axios.get("http://localhost:5000/api/auth/me", { headers });
      setRecruiter(me.data.data); // FIX: Correctly access user data from the 'data' property

      const res = await axios.get("http://localhost:5000/api/recruiter/internships", { headers });
      console.log("Recruiter internships response:", res.data); // Debug log
      
      // Handle both array and object responses
      const internshipsData = Array.isArray(res.data) ? res.data : (res.data.internships || []);
      setInternships(internshipsData);
    } catch (err) {
      if (!handleApiError(err)) {
        alert("Failed to load dashboard data.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePost = async (e) => {
    e.preventDefault();
    try {
      setPosting(true);
      const res = await axios.post("http://localhost:5000/api/recruiter/internships", form, { headers });
      
      // FIX: Handle different response structures
      const newInternship = res.data.internship || res.data;
      setInternships((prev) => [newInternship, ...prev]);
      
      setForm({ 
        title: "", 
        company: "", 
        location: "", 
        description: "",
        type: "Full-time",
        duration: "",
        stipend: ""
      });
      alert("Internship posted successfully!");
    } catch (err) {
      if (!handleApiError(err)) {
        alert("Failed to post internship: " + (err.response?.data?.message || "Please try again"));
      }
    } finally {
      setPosting(false);
    }
  };

  const viewApplicants = async (internship) => {
    try {
      setFetchingApplicants(true);
      setSelectedInternship(internship);
      
      const res = await axios.get(
        `http://localhost:5000/api/applications/${internship._id}/applicants`, 
        { headers }
      );
      const applicantsData = Array.isArray(res.data) ? res.data : (res.data.applications || []); // FIX: Handle raw array response
      setApplicants(applicantsData);
      
      // FIX: Update applicant count in local state instead of re-fetching
      setInternships(prev => prev.map(i => 
        i._id === internship._id ? { ...i, applicationCount: applicantsData.length, applications: applicantsData } : i
      ));

    } catch (err) {
      if (!handleApiError(err)) {
        alert("Failed to load applicants: " + (err.response?.data?.message || "Please try again"));
      }
    } finally {
      setFetchingApplicants(false);
    }
  };

  const updateApplicationStatus = async (applicationId, newStatus) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/applications/status/${applicationId}`,
        { status: newStatus },
        { headers }
      );

      setApplicants(prev => prev.map(app => 
        app._id === applicationId ? { ...app, status: newStatus } : app
      ));
      
      alert(`Application status updated to '${newStatus}'. The student has been notified.`);
    } catch (err) {
      console.error("Failed to update status:", err);      
      alert("Failed to update status: " + (err.response?.data?.message || "Please try again"));
    }
  };

  const closeApplicants = () => {
    setSelectedInternship(null);
    setApplicants([]);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setShowLogoutModal(false);
    window.location.href = "/login";
  };

  const totalApplicants = internships.reduce((total, intern) => total + (intern.applicationCount || 0), 0);

  return (
    <div className="recruiter-dashboard">
      {/* Top Navbar */}
      <header className="recruiter-navbar">
        <div className="brand">
          <h3>InternConnect</h3>
        </div>
        <div className="search-and-user">
          <div className="welcome">
            <FaUserCircle className="user-icon" />
            <div className="welcome-text">
              <div className="small">Welcome,</div>
              <div className="name">{recruiter ? recruiter.name : "Recruiter"}</div>
            </div>
          </div>
          <FaBell 
            className="notif" 
            onClick={() => setActivePage("notifications")}
            style={{ cursor: 'pointer' }}
          />
          <button className="btn-logout" onClick={() => setShowLogoutModal(true)}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </header>

      {/* Main content */}
      {activePage === "notifications" ? (
        <div className="recruiter-main" style={{ padding: '20px' }}>
          <Notifications onBack={() => setActivePage("dashboard")} />
        </div>
      ) : (
        <main className="recruiter-main">
          <div className="left-col">
            <div className="card post-card">
              <h4><FaPlusCircle /> Post a New Internship</h4>
              <form onSubmit={handlePost}>
                <input name="title" value={form.title} onChange={handleChange} placeholder="Internship Title" required />
                <input name="company" value={form.company} onChange={handleChange} placeholder="Company Name" required />
                <input name="location" value={form.location} onChange={handleChange} placeholder="Location" required />
                <select name="type" value={form.type} onChange={handleChange} className="form-select">
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
                <input name="duration" value={form.duration} onChange={handleChange} placeholder="Duration (e.g., 3 months)" />
                <input name="stipend" value={form.stipend} onChange={handleChange} placeholder="Stipend (optional)" />
                <textarea name="description" value={form.description} onChange={handleChange} placeholder="Job description, requirements, benefits..." rows="6" required />
                <div className="form-actions">
                  <button type="submit" className="btn btn-post" disabled={posting}>
                    {posting ? "Posting..." : "Post Internship"}
                  </button>
                </div>
              </form>
            </div>

            <div className="card posted-list">
              <h4>Your Posted Internships ({internships.length})</h4>
              {loading ? (
                <div className="text-center py-3">
                  <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p>Loading internships...</p>
                </div>
              ) : internships.length === 0 ? (
                <p className="text-muted text-center py-3">No internships posted yet.</p>
              ) : (
                <ul className="internship-list">
                  {internships.map((intern) => (
                    <li key={intern._id} className="internship-item">
                      <div className="internship-info">
                        <div className="title">{intern.title}</div>
                        <div className="meta">{intern.company} • {intern.location}</div>
                      </div>
                      <div className="item-actions">
                        <button 
                          className="btn small btn-view-applicants" 
                          onClick={() => viewApplicants(intern)}
                        >
                          View Applicants
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="right-col">
            {!selectedInternship ? (
              <div className="card summary-card">
                <h4>Dashboard Summary</h4>
                <div className="summary-grid">
                  <div className="stat">
                    <div className="num">{internships.length}</div>
                    <div className="label">Total Internships</div>
                  </div>
                  <div className="stat">
                    <div className="num">{totalApplicants}</div>
                    <div className="label">Total Applicants</div>
                  </div>
                </div>
                <div className="recent-activity">
                  <h5>Recent Posts</h5>
                  {internships.slice(0, 5).map((intern) => (
                    <div key={intern._id} className="recent-item">
                      <div className="recent-title">{intern.title}</div>
                      <div className="muted">{new Date(intern.createdAt).toLocaleDateString()}</div>
                      <div className="applicant-badge">{intern.applicationCount || 0}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="card applicants-card">
                <div className="applicants-header">
                  <button className="icon-btn" onClick={closeApplicants}>
                    <FaChevronLeft />
                  </button>
                  <h4>
                    Applicants for: <span className="muted">{selectedInternship.title}</span>
                    <small className="applicant-count-badge">{applicants.length} applicant(s)</small>
                  </h4>
                </div>

                <div className="applicants-list">
                  {fetchingApplicants ? (
                    <div className="text-center py-3">
                      <div className="spinner-border spinner-border-sm" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <p>Loading applicants...</p>
                    </div>
                  ) : applicants.length === 0 ? (
                    <p className="text-muted text-center py-3">No applicants yet.</p>
                  ) : (
                    <div className="table-container">
                      <table className="table table-hover table-applicants">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Education</th>
                            <th>Resume</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {applicants.map((app) => (
                            <tr key={app._id} className={app.status === 'accepted' ? 'table-success' : app.status === 'rejected' ? 'table-danger' : ''}>
                              <td><strong>{app.student?.name || "N/A"}</strong></td>
                              <td><a href={`mailto:${app.student?.email}`} className="email-link">{app.student?.email || "N/A"}</a></td>
                              <td>{app.student?.education || 'N/A'}</td>
                              <td>
                                {app.resume ? (
                                  <a href={`http://localhost:5000${app.resume}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                                    <FaDownload /> Resume
                                  </a>
                                ) : "—"}
                              </td>
                              <td><span className={`status-badge status-${app.status}`}>{app.status || 'pending'}</span></td>
                              <td>
                                <div className="action-buttons">
                                  {app.status !== 'accepted' && (
                                    <button className="btn btn-success btn-sm" onClick={() => updateApplicationStatus(app._id, 'accepted')} title="Accept Application">✓</button>
                                  )}
                                  {app.status !== 'rejected' && (
                                    <button className="btn btn-danger btn-sm" onClick={() => updateApplicationStatus(app._id, 'rejected')} title="Reject Application">✕</button>
                                  )}
                                  <a href={`mailto:${app.student?.email}`} className="btn btn-info btn-sm" title="Send Email"><FaEnvelope /></a>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="logout-modal">
          <div className="logout-box shadow-lg">
            <h5>Confirm Logout</h5>
            <p>Are you sure you want to logout?</p>
            <div className="d-flex justify-content-between mt-3">
              <button
                className="btn btn-secondary"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecruiterDashboard;