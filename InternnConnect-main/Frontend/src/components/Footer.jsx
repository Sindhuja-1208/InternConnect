import React from "react";
import "../styles/components/Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="logo-circle">IC</span>
              <span className="brand-name">InternConnect</span>
            </div>
            <p className="footer-description">
              Connecting students with amazing internship opportunities.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            © {new Date().getFullYear()} InternConnect. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
