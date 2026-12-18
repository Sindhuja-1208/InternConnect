import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/auth/verify-email/${token}`);

        if (res.ok) {
          // Backend redirects to login page - we'll handle success case
          setMessage("✅ Email verified successfully! Redirecting to login...");
          setTimeout(() => {
            navigate("/login?verified=true");
          }, 2000);
        } else {
          // If verification fails, backend returns HTML error page
          setMessage("❌ Verification failed or link expired.");
          setTimeout(() => {
            navigate("/register");
          }, 3000);
        }
      } catch (err) {
        console.error(err);
        setMessage("⚠️ Network error. Please check your connection.");
        setTimeout(() => {
          navigate("/register");
        }, 3000);
      }
    };

    verifyEmail();
  }, [token, navigate]);

  return (
    <div style={{ textAlign: "center", marginTop: "50px", fontFamily: "Arial" }}>
      <h2>{message}</h2>
      <p>Please wait while we process your verification...</p>
    </div>
  );
}

export default VerifyEmail;