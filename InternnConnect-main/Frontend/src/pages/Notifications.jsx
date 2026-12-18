// src/pages/Notifications.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaBell, FaCheck, FaCheckDouble, FaInfoCircle, FaExclamationTriangle, FaArrowLeft } from "react-icons/fa";

function Notifications({ token, onBack, onNotificationUpdate }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    setUser(userData);
    
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        setError("");
        
        // Get token from localStorage if not provided as prop
        const authToken = token || localStorage.getItem("token");
        if (!authToken) {
          setError("Authentication required");
          setLoading(false);
          return;
        }

        console.log("Fetching notifications...");
        
        // Try to fetch from API
        const res = await axios.get("http://localhost:5000/api/notifications", {
          headers: { Authorization: `Bearer ${authToken}` },
        });

        console.log("Notifications API response:", res.data);
        
        // Handle different response structures
        let notificationsData = [];
        
        if (Array.isArray(res.data)) {
          notificationsData = res.data;
        } else if (res.data.notifications) {
          notificationsData = res.data.notifications;
        } else if (res.data.data) {
          notificationsData = res.data.data;
        } else {
          notificationsData = [];
        }
        
        setNotes(notificationsData);
        
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
        
        // Better error handling
        if (err.response?.status === 401) {
          setError("Session expired. Please login again.");
        } else if (err.response?.status === 404) {
          // If endpoint doesn't exist, use mock data for demo
          console.log("Using mock notifications data");
          const mockNotifications = [
            {
              _id: "1",
              title: "Welcome to InternHub!",
              message: "Your account has been successfully created.",
              type: "info",
              read: false,
              createdAt: new Date().toISOString()
            },
            {
              _id: "2", 
              title: "Application Submitted",
              message: "Your application for Web Developer Intern has been submitted.",
              type: "success",
              read: true,
              createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
            },
            {
              _id: "3",
              title: "Profile Update Required",
              message: "Please complete your profile to get better internship matches.",
              type: "warning",
              read: false,
              createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
            }
          ];
          setNotes(mockNotifications);
        } else {
          setError(err.response?.data?.message || "Failed to load notifications. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };
    
    fetchNotifications();
  }, [token]);

  // Function to redirect to appropriate dashboard
  const redirectToDashboard = () => {
    if (onBack) {
      onBack();
      return;
    }
    const currentUser = user || JSON.parse(localStorage.getItem("user") || "{}"); // Fallback
    if (currentUser.role === 'admin') {
      navigate('/admin-dashboard');
    } else if (currentUser.role === 'recruiter' && window.location.pathname.includes('dashboard')) {
      navigate('/recruiter-dashboard');
    } else {
      navigate('/student-dashboard');
    }
  };

  // Mark as read functionality
  const markAsRead = async (notificationId) => {
    try {
      const authToken = token || localStorage.getItem("token");
      
      // Try the mark as read endpoint, but handle if it doesn't exist
      try {
        await axios.patch(
          `http://localhost:5000/api/notifications/${notificationId}/read`,
          {},
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
      } catch (endpointErr) {
        console.log("Mark as read endpoint not available, updating locally only");
      }
      
      // Update local state regardless
      setNotes(prev => prev.map(n => 
        n._id === notificationId ? { ...n, read: true } : n
      ));

      if (onNotificationUpdate) {
        onNotificationUpdate();
      }
      
    } catch (err) {
      console.error("Failed to mark as read:", err);
      // Still update locally for better UX
      setNotes(prev => prev.map(n => 
        n._id === notificationId ? { ...n, read: true } : n
      ));
      
      if (onNotificationUpdate) {
        onNotificationUpdate();
      }
    }
  };

  // Mark all as read functionality
  const markAllAsRead = async () => {
    try {
      const authToken = token || localStorage.getItem("token");
      
      // Try the mark all as read endpoint, but handle if it doesn't exist
      try {
        await axios.patch(
          "http://localhost:5000/api/notifications/mark-all-read",
          {},
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
      } catch (endpointErr) {
        console.log("Mark all as read endpoint not available, updating locally only");
      }
      
      // Update local state regardless
      setNotes(prev => prev.map(n => ({ ...n, read: true })));

      if (onNotificationUpdate) {
        onNotificationUpdate();
      }
      
    } catch (err) {
      console.error("Failed to mark all as read:", err);
      // Still update locally for better UX
      setNotes(prev => prev.map(n => ({ ...n, read: true })));

      if (onNotificationUpdate) {
        onNotificationUpdate();
      }
    }
  };

  const getNotificationIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'success':
      case 'accepted':
        return <FaCheck className="text-success" />;
      case 'warning':
      case 'pending':
        return <FaExclamationTriangle className="text-warning" />;
      case 'error':
      case 'rejected':
        return <FaExclamationTriangle className="text-danger" />;
      case 'info':
      default:
        return <FaInfoCircle className="text-info" />;
    }
  };

  const getNotificationDate = (note) => {
    if (note.createdAt) return new Date(note.createdAt);
    if (note.date) return new Date(note.date);
    return new Date();
  };

  // Get role-specific header
  const getRoleSpecificHeader = () => {
    if (user?.role === 'admin') {
      return "System Notifications";
    } else if (user?.role === 'recruiter') {
      return "Application Updates";
    } else {
      return "My Notifications";
    }
  };

  if (loading) {
    return (
      <div className="container p-4">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-dark">Loading notifications...</p>
        </div>
      </div>
    );
  }

  if (error && !notes.length) {
    return (
      <div className="container p-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <button 
            className="btn btn-outline-primary"
            onClick={redirectToDashboard}
          >
            <FaArrowLeft className="me-2" />
            Back to Dashboard
          </button>
        </div>
        
        <div className="alert alert-warning text-center">
          <FaBell className="me-2" />
          <strong>Notifications</strong>
          <p className="mb-0 mt-2">{error}</p>
          <button 
            className="btn btn-sm btn-primary mt-2"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const unreadCount = notes.filter(n => !n.read).length;
  const sortedNotes = [...notes].sort((a, b) => 
    new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)
  );

  return (
    <div className="container p-4">
      {/* Header with Back Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <button 
            className="btn btn-outline-primary me-3"
            onClick={redirectToDashboard}
            title="Back to Dashboard"
          >
            <FaArrowLeft className="me-2" />
            Back to Dashboard
          </button>
          <div>
            <h3 className="mb-1">
              <FaBell className="me-2 text-primary" />
              {getRoleSpecificHeader()}
            </h3>
            {notes.length > 0 && (
              <p className="text-muted mb-0">
                {unreadCount} unread of {notes.length} total
              </p>
            )}
          </div>
        </div>
        {unreadCount > 0 && notes.length > 0 && (
          <button 
            className="btn btn-outline-primary btn-sm"
            onClick={markAllAsRead}
          >
            <FaCheckDouble className="me-1" />
            Mark all as read
          </button>
        )}
      </div>

      {sortedNotes.length === 0 ? (
        <div className="text-center py-5">
          <FaBell size={48} className="text-muted mb-3" />
          <h5 className="text-muted">No notifications yet</h5>
          <p className="text-muted">You'll see important updates here.</p>
          <button 
            className="btn btn-primary mt-2"
            onClick={redirectToDashboard}
          >
            Return to Dashboard
          </button>
        </div>
      ) : (
        <div className="list-group">
          {sortedNotes.map(note => (
            <div 
              key={note._id || note.id} 
              className={`list-group-item border-0 mb-2 shadow-sm ${
                !note.read ? 'border-start border-3 border-primary' : ''
              }`}
              style={{ 
                backgroundColor: note.read ? '#f8f9fa' : 'white',
                borderLeft: note.read ? '3px solid #dee2e6' : '3px solid #007bff'
              }}
            >
              <div className="d-flex justify-content-between align-items-start">
                <div className="flex-grow-1 me-3">
                  <div className="d-flex align-items-center mb-1">
                    {getNotificationIcon(note.type)}
                    <strong className="ms-2">
                      {note.title || "Notification"}
                    </strong>
                  </div>
                  <div className="text-muted mb-2">
                    {note.message || note.content || "No message content"}
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                      {getNotificationDate(note).toLocaleString()}
                    </small>
                    {note.type && (
                      <span className="badge bg-secondary ms-2">
                        {note.type}
                      </span>
                    )}
                  </div>
                </div>
                {!note.read && (
                  <button 
                    className="btn btn-sm btn-outline-success"
                    onClick={() => markAsRead(note._id || note.id)}
                    title="Mark as read"
                  >
                    <FaCheck />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notification Statistics */}
      {sortedNotes.length > 0 && (
        <div className="row mt-4">
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <h6 className="card-title mb-3">Notification Summary</h6>
                <div className="row text-center">
                  <div className="col">
                    <div className="stat-item">
                      <span className="stat-number text-primary">{unreadCount}</span>
                      <span className="stat-label">Unread</span>
                    </div>
                  </div>
                  <div className="col">
                    <div className="stat-item">
                      <span className="stat-number text-success">
                        {notes.filter(n => n.read).length}
                      </span>
                      <span className="stat-label">Read</span>
                    </div>
                  </div>
                  <div className="col">
                    <div className="stat-item">
                      <span className="stat-number text-info">
                        {notes.filter(n => n.type === 'info').length}
                      </span>
                      <span className="stat-label">Info</span>
                    </div>
                  </div>
                  <div className="col">
                    <div className="stat-item">
                      <span className="stat-number text-warning">
                        {notes.filter(n => n.type === 'warning').length}
                      </span>
                      <span className="stat-label">Alerts</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notifications;