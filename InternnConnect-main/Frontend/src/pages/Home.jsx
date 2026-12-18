import React from "react";
import { Link } from "react-router-dom";
import "../styles/pages/Home.css";

function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section 
        className="hero-section" 
        role="banner" // Accessibility improvement
        aria-label="Welcome to Internship Platform"
      >
        <div className="hero-content text-white">
          <h1>
            Connect. <span className="highlight">Apply.</span>{" "}
            <span className="highlight-2">Succeed.</span>
          </h1>
          <p className="hero-text mt-3">
            The complete internship management platform that connects students
            with opportunities, empowers recruiters to find talent, and gives
            administrators full control.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-lg">
              Start Your Journey →
            </Link>
            <Link to="/login" className="btn btn-outline-light btn-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
