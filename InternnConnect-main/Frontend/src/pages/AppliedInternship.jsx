import React, { useEffect, useState } from "react";
import axios from "axios";

function AppliedInternships() {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/applications/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setApplications(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error:", err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="container p-4">
      <h4>My Applications</h4>
      {applications.length === 0 ? (
        <p>No applications yet.</p>
      ) : (
        <div>
          {applications.map((app) => (
            <div key={app._id} className="card mb-2">
              <div className="card-body">
                <h6>{app.internship?.title}</h6>
                <p>{app.internship?.company}</p>
                <span className={`badge bg-${
                  app.status === 'accepted' ? 'success' : 
                  app.status === 'rejected' ? 'danger' : 'warning'
                }`}>
                  {app.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AppliedInternships;