import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaEnvelope, FaLock } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/pages/Login.css";
import axios from "axios";

function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const togglePassword = () => setShowPassword(!showPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        formData,
        { headers: { "Content-Type": "application/json" } }
      );

      // Handle backend response structure
      const { token, user, success, message } = res.data;

      if (!success || !token || !user) {
        setErrorMsg(message || "Invalid response from server");
        setIsLoading(false);
        return;
      }

      // Save token & user info
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Redirect according to role
      if (user.role === "student") {
        navigate("/student-dashboard");
      } else if (user.role === "recruiter") {
        navigate("/recruiter-dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("Login Error:", err);
      if (err.response) {
        setErrorMsg(err.response.data.message || "Invalid credentials");
      } else {
        setErrorMsg("Server not responding. Please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page d-flex align-items-center justify-content-center">
      <div className="back-home">
        <Link to="/" className="btn btn-light shadow-sm">
          ← Back to Home 🏠
        </Link>
      </div>

      <div className="card login-card shadow-lg">
        <div className="card-header login-header text-center">
          <h2 className="login-name">IC</h2>
          <h2 className="login-title mb-2">Welcome Back</h2>
          <p className="login-subtitle mb-0">
            Sign in to access your dashboard
          </p>
        </div>

        <div className="card-body">
          {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3 position-relative">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                name="email"
                placeholder="Email"
                className="form-control ps-5"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="mb-3 position-relative">
              <FaLock className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                className="form-control ps-5"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
              <button
                type="button"
                className="btn-show-hide"
                onClick={togglePassword}
                disabled={isLoading}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="mb-3 text-end">
              <Link to="/forgot-password" className="text-decoration-none">
                Forgot Password?
              </Link>
            </div>

            <div className="d-grid mt-3">
              <button 
                type="submit" 
                className="btn btn-login"
                disabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Login"}
              </button>
            </div>
          </form>
        </div>

        <div className="card-footer text-center">
          <small>
            Don't have an account?{" "}
            <Link to="/register" className="create-youraccount">
              Create your account
            </Link>
          </small>
        </div>
      </div>
    </div>
  );
}

export default Login;