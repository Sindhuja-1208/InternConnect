import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../styles/pages/Contact.css";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate sending contact message
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would send this to your backend
      console.log("Contact form submitted:", form);
      
      setSubmitted(true);
      setForm({ name: "", email: "", subject: "", message: "" });
      
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-wrapper">
      {/* Back to Home Button */}
      <Link to="/" className="btn btn-home">
        🏠 Back to Home
      </Link>

      <div className="container py-5">
        <h2 className="text-center mb-5 fw-bold text-light">📞 Contact InternConnect</h2>

        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card contact-card p-4 shadow-lg">
              <div className="row">
                {/* Contact Information */}
                <div className="col-md-6">
                  <div className="contact-info">
                    <div className="contact-item mb-4">
                      <div className="contact-icon mb-2">
                        <i className="bi bi-envelope-fill"></i>
                      </div>
                      <h5>Email</h5>
                      <p>InternConnect2025@gmail.com</p>
                    </div>

                    <div className="contact-item mb-4">
                      <div className="contact-icon mb-2">
                        <i className="bi bi-telephone-fill"></i>
                      </div>
                      <h5>Phone</h5>
                      <p>+91 9347040601</p>
                    </div>

                    <div className="contact-item">
                      <div className="contact-icon mb-2">
                        <i className="bi bi-clock-fill"></i>
                      </div>
                      <h5>Response Time</h5>
                      <p>Within 24 hours</p>
                    </div>
                  </div>
                </div>

                {/* Contact Form */}
                <div className="col-md-6">
                  <h5 className="text-center mb-4">Send us a Message</h5>
                  
                  {submitted && (
                    <div className="alert alert-success alert-dismissible fade show" role="alert">
                      ✅ Thank you for your message! We'll get back to you soon.
                      <button type="button" className="btn-close" onClick={() => setSubmitted(false)}></button>
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        placeholder="Your Name"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="mb-3">
                      <input
                        type="email"
                        name="email"
                        className="form-control"
                        placeholder="Your Email"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="mb-3">
                      <input
                        type="text"
                        name="subject"
                        className="form-control"
                        placeholder="Subject"
                        value={form.subject}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    
                    <div className="mb-3">
                      <textarea
                        name="message"
                        className="form-control"
                        rows="4"
                        placeholder="Your Message"
                        value={form.message}
                        onChange={handleChange}
                        required
                      ></textarea>
                    </div>
                    
                    <button 
                      type="submit" 
                      className="btn btn-primary w-100"
                      disabled={loading}
                    >
                      {loading ? "Sending..." : "Send Message"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Contact;