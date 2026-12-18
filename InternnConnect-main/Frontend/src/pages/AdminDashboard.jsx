import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaUsers, FaBriefcase, FaFileAlt, FaSync, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import "../styles/pages/AdminDashboard.css";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [internships, setInternships] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalInternships: 0,
    totalApplications: 0,
    activeRecruiters: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      
      if (!token) {
        setError("Authentication required");
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      // Fetch users
      const usersRes = await axios.get("http://localhost:5000/api/profile/users", { headers });
      console.log("Users response:", usersRes.data); // Debug log
      
      let usersData = [];
      if (Array.isArray(usersRes.data)) {
        usersData = usersRes.data;
      } else if (usersRes.data.users) {
        usersData = usersRes.data.users;
      } else {
        usersData = [];
      }
      setUsers(usersData);

      // Fetch internships
      const internshipsRes = await axios.get("http://localhost:5000/api/internships", { headers });
      let internshipsData = [];
      if (Array.isArray(internshipsRes.data)) {
        internshipsData = internshipsRes.data;
      } else if (internshipsRes.data.internships) {
        internshipsData = internshipsRes.data.internships;
      }
      setInternships(internshipsData);

      // Calculate stats
      const totalUsers = usersData.length;
      const totalInternships = internshipsData.length;
      const activeRecruiters = usersData.filter(user => user.role === 'recruiter').length;
      
      // Note: You might need to fetch applications separately if needed
      const totalApplications = 0; // Placeholder - would need applications endpoint

      setStats({
        totalUsers,
        totalInternships,
        totalApplications,
        activeRecruiters
      });

    } catch (err) {
      console.error("Admin data fetch error:", err);
      if (err.response?.status === 401) {
        setError("Access denied: Admin privileges required");
      } else if (err.response?.status === 403) {
        setError("You don't have permission to access admin features");
      } else {
        setError("Failed to load admin data: " + (err.response?.data?.message || "Please try again"));
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    fetchAdminData();
  };

  const handleUserAction = async (userId, action) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      switch (action) {
        case 'view':
          // Navigate to user profile or show details
          alert(`View user ${userId}`);
          break;
        case 'edit':
          // Edit user functionality
          alert(`Edit user ${userId}`);
          break;
        case 'delete':
          if (window.confirm("Are you sure you want to delete this user?")) {
            // await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, { headers });
            alert(`User ${userId} deleted (demo)`);
            refreshData();
          }
          break;
        default:
          break;
      }
    } catch (err) {
      console.error("User action error:", err);
      alert("Action failed: " + (err.response?.data?.message || "Please try again"));
    }
  };

  const handleInternshipAction = async (internshipId, action) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      switch (action) {
        case 'view':
          window.location.href = `/internships/${internshipId}`;
          break;
        case 'edit':
          alert(`Edit internship ${internshipId}`);
          break;
        case 'delete':
          if (window.confirm("Are you sure you want to delete this internship?")) {
            // await axios.delete(`http://localhost:5000/api/admin/internships/${internshipId}`, { headers });
            alert(`Internship ${internshipId} deleted (demo)`);
            refreshData();
          }
          break;
        default:
          break;
      }
    } catch (err) {
      console.error("Internship action error:", err);
      alert("Action failed: " + (err.response?.data?.message || "Please try again"));
    }
  };

  if (loading) {
    return (
      <div className="admin-container">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-container">
        <div className="alert alert-danger">
          <h4>Admin Access Error</h4>
          <p>{error}</p>
          <button className="btn btn-primary mt-2" onClick={refreshData}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Admin Dashboard</h2>
          <p className="text-muted mb-0">Manage users, internships, and platform activity</p>
        </div>
        <button className="btn btn-outline-primary" onClick={refreshData}>
          <FaSync className="me-1" />
          Refresh Data
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="stat-card bg-primary text-white">
            <div className="stat-icon">
              <FaUsers />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalUsers}</div>
              <div className="stat-label">Total Users</div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stat-card bg-success text-white">
            <div className="stat-icon">
              <FaBriefcase />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalInternships}</div>
              <div className="stat-label">Internships</div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stat-card bg-info text-white">
            <div className="stat-icon">
              <FaFileAlt />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalApplications}</div>
              <div className="stat-label">Applications</div>
            </div>
          </div>
        </div>
        <div className="col-md-3 mb-3">
          <div className="stat-card bg-warning text-dark">
            <div className="stat-icon">
              <FaUsers />
            </div>
            <div className="stat-content">
              <div className="stat-number">{stats.activeRecruiters}</div>
              <div className="stat-label">Recruiters</div>
            </div>
          </div>
        </div>
      </div>

      {/* Users Management */}
      <div className="card mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">User Management</h5>
          <span className="badge bg-primary">{users.length} users</span>
        </div>
        <div className="card-body">
          {users.length === 0 ? (
            <p className="text-muted text-center py-3">No users found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Education</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <strong>{user.name}</strong>
                        {user.photo && (
                          <img 
                            src={`http://localhost:5000${user.photo}`} 
                            alt={user.name}
                            className="user-avatar ms-2"
                          />
                        )}
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`badge ${
                          user.role === 'admin' ? 'bg-danger' :
                          user.role === 'recruiter' ? 'bg-warning text-dark' : 'bg-info'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{user.education || 'N/A'}</td>
                      <td>
                        <span className={`badge ${
                          user.emailVerified ? 'bg-success' : 'bg-secondary'
                        }`}>
                          {user.emailVerified ? 'Verified' : 'Unverified'}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => handleUserAction(user._id, 'view')}
                            title="View User"
                          >
                            <FaEye />
                          </button>
                          <button
                            className="btn btn-outline-warning"
                            onClick={() => handleUserAction(user._id, 'edit')}
                            title="Edit User"
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => handleUserAction(user._id, 'delete')}
                            title="Delete User"
                            disabled={user.role === 'admin'} // Prevent deleting admins
                          >
                            <FaTrash />
                          </button>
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

      {/* Internships Management */}
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Internship Management</h5>
          <span className="badge bg-success">{internships.length} internships</span>
        </div>
        <div className="card-body">
          {internships.length === 0 ? (
            <p className="text-muted text-center py-3">No internships found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Recruiter</th>
                    <th>Posted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {internships.map((internship) => (
                    <tr key={internship._id}>
                      <td>
                        <strong>{internship.title}</strong>
                      </td>
                      <td>{internship.company}</td>
                      <td>{internship.location}</td>
                      <td>
                        {internship.recruiter?.name || 'Unknown'}
                        {internship.recruiter?.email && (
                          <div className="small text-muted">{internship.recruiter.email}</div>
                        )}
                      </td>
                      <td>
                        {new Date(internship.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => handleInternshipAction(internship._id, 'view')}
                            title="View Internship"
                          >
                            <FaEye />
                          </button>
                          <button
                            className="btn btn-outline-warning"
                            onClick={() => handleInternshipAction(internship._id, 'edit')}
                            title="Edit Internship"
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => handleInternshipAction(internship._id, 'delete')}
                            title="Delete Internship"
                          >
                            <FaTrash />
                          </button>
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
    </div>
  );
}

export default AdminDashboard;