import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft, FaUser, FaBriefcase } from "react-icons/fa";
import "../styles/pages/Register.css";

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student", // Default role
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const { name, email, password, role } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleChange = (newRole) => {
    setFormData({ ...formData, role: newRole });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", formData);
      alert(res.data.message || "Registration successful! Please check your email to verify your account.");
      navigate("/login");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Registration failed. Please try again.";
      setError(errorMessage);
      console.error("Registration error:", err.response || err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="back-home">
        <Link to="/" className="btn-home">
          <FaArrowLeft /> Back to Home
        </Link>
      </div>

      <div className="register-card">
        <div className="card-header">
          <h2>Create Your Account</h2>
          <small>Find your next opportunity with InternConnect</small>
        </div>

        <form onSubmit={handleSubmit} className="p-3">
          {/* Role Selection */}
          <div className="role-options">
            <div
              className={`role-option ${role === "student" ? "active" : ""}`}
              onClick={() => handleRoleChange("student")}
            >
              <FaUser size={24} />
              <span>Student</span>
            </div>
            <div
              className={`role-option ${role === "recruiter" ? "active" : ""}`}
              onClick={() => handleRoleChange("recruiter")}
            >
              <FaBriefcase size={24} />
              <span>Recruiter</span>
            </div>
          </div>

          {/* Form Inputs */}
          <div className="form-group">
            <input
              type="text"
              className="form-control"
              name="name"
              value={name}
              onChange={handleChange}
              placeholder="Full Name"
              required
            />
          </div>
          <div className="form-group">
            <input
              type="email"
              className="form-control"
              name="email"
              value={email}
              onChange={handleChange}
              placeholder="Email Address"
              required
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              className="form-control"
              name="password"
              value={password}
              onChange={handleChange}
              placeholder="Password"
              minLength="6"
              required
            />
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <button type="submit" className="btn-signup w-100 mt-3" disabled={loading}>
            {loading ? "Signing Up..." : "Sign Up"}
          </button>
        </form>

        <div className="card-footer mt-3">
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;