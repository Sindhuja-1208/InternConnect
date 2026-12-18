import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../styles/components/Navbar.css";

function Navbar() {
  const location = useLocation();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark fixed-top">
      <div className="container-fluid d-flex justify-content-between align-items-center">
        
        {/* Left Logo */}
        <Link to="/" className="navbar-brand d-flex align-items-center">
          <span className="logo-circle">IC</span>
          <span className="ms-2 fw-bold fs-4 brand-text">InternConnect</span>
        </Link>

        {/* Center Links */}
        <ul className="navbar-nav mx-auto d-flex flex-row gap-4">
          <li className="nav-item">
            <Link 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} 
              to="/"
            >
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link 
              className={`nav-link ${location.pathname === '/features' ? 'active' : ''}`} 
              to="/features"
            >
              Features
            </Link>
          </li>
          <li className="nav-item">
            <Link 
              className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`} 
              to="/about"
            >
              About
            </Link>
          </li>
          <li className="nav-item">
            <Link 
              className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`} 
              to="/contact"
            >
              Contact
            </Link>
          </li>
        </ul>

        {/* Right Buttons */}
        <div className="d-flex gap-3">
          <Link to="/login" className="btn btn-outline-light">Login</Link>
          <Link to="/register" className="btn btn-primary">Sign Up</Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;