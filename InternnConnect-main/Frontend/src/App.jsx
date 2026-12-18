import React from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Features from "./pages/Features"; // Fixed typo only
import About from "./pages/About";
import Contact from "./pages/Contact";
import "./styles/global.css";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import ViewProfile from "./pages/ViewProfile";
import EditProfile from "./pages/EditProfile";
import Applications from "./pages/Applications";
import MyInternships from "./pages/MyInternships";
import Notifications from "./pages/Notifications";
import InternshipDetail from "./pages/InternshipDetail";

// Route Protection - Essential for workflow
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
};

const StudentRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return token && user.role === "student" ? children : <Navigate to="/login" replace />;
};

const RecruiterRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  return token && user.role === "recruiter" ? children : <Navigate to="/login" replace />;
};

function App() {
  const location = useLocation();

  const hideNavFooter = [
    "/student-dashboard",
    "/recruiter-dashboard",
    "/admin-dashboard",
  ];

  return (
    <div className="app-container d-flex flex-column min-vh-100">
      {!hideNavFooter.includes(location.pathname) && <Navbar />}

      <main className="flex-grow-1">
        <Routes>
          {/* Public Routes - unchanged structure */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/features" element={<Features />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/internships/:id" element={<InternshipDetail />} />

          {/* Protected Routes - Added essential protection */}
          <Route path="/student-dashboard" element={
            <StudentRoute>
              <StudentDashboard />
            </StudentRoute>
          } />
          <Route path="/recruiter-dashboard" element={
            <RecruiterRoute>
              <RecruiterDashboard />
            </RecruiterRoute>
          } />
          <Route path="/admin-dashboard" element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/view-profile" element={
            <ProtectedRoute>
              <ViewProfile />
            </ProtectedRoute>
          } />
          <Route path="/edit-profile" element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          } />
          <Route path="/applications" element={
            <StudentRoute>
              <Applications />
            </StudentRoute>
          } />
          <Route path="/my-internships" element={
            <StudentRoute>
              <MyInternships />
            </StudentRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          } />

          {/* 404 Fallback - Essential for routing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!hideNavFooter.includes(location.pathname) && <Footer />}
    </div>
  );
}

export default App;