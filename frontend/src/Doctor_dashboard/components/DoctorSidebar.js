import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../Hod_dashboard/styles/Sidebar.css";
import logo from "../../Assets/home_images/logo2.png";

const DoctorSidebar = () => {
  const navigate = useNavigate();
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [redoCount, setRedoCount] = useState(0);

  useEffect(() => {
    const fetchRedoCount = async () => {
      try {
        const doctorName = localStorage.getItem("doctorName");
        if (!doctorName) return;

        const response = await fetch("http://localhost:3001/DoctorCasesheets");

        if (response.ok) {
          const data = await response.json();

          const count = Array.isArray(data)
            ? data.filter((item) => {
                const dbName = item.doctorName
                  ? String(item.doctorName).trim().toLowerCase()
                  : "";

                const localName = doctorName
                  ? String(doctorName).trim().toLowerCase()
                  : "";

                const status = item.status
                  ? String(item.status).trim().toLowerCase()
                  : "";

                return (
                  dbName === localName &&
                  status.startsWith("redo")
                );
              }).length
            : 0;

          setRedoCount(count);
        }
      } catch (error) {
        console.error("Error fetching redo count:", error);
        setRedoCount(0);
      }
    };

    fetchRedoCount();

    const interval = setInterval(fetchRedoCount, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("doctorId");
    localStorage.removeItem("userRole");
    window.location.replace("/login");
  };

  return (
  <div className="sidebar">
    <img src={logo} alt="logo" className="logo-image" />

    <h2
      className="sidebar-title"
      onClick={() => navigate("/doctor-dashboard")}
    >
      Dashboard
    </h2>

    <div className="sidebar-profile">
      <div>
        <h3>Doctor</h3>
        <p>Doctor Portal</p>
      </div>
    </div>

    <ul className="sidebar-menu">

      <li
        className="menu-item"
        onClick={() => navigate("/doctor-dashboard/patient-management")}
      >
        Patient Management
      </li>

      <li
        className="menu-item"
        onClick={() => navigate("/doctor-dashboard/casesheet-management")}
      >
        <div className="menu-left">
          <span className="menu-text">Case Sheet Management</span>
        </div>
        {redoCount > 0 && (
          <span className="casesheet-count-redo">
            {redoCount}
          </span>
        )}
      </li>

      <li
        className="menu-item"
        onClick={() => setAppointmentOpen(!appointmentOpen)}
      >
        Appointments {appointmentOpen ? "▲" : "▼"}
      </li>

      {appointmentOpen && (
        <>
          <li
            className="menu-item"
            onClick={() => navigate("/doctor-dashboard/my-appointments")}
            style={{ paddingLeft: "40px", fontSize: "15px" }}
          >
            My Appointments
          </li>

          <li
            className="menu-item"
            onClick={() => navigate("/doctor-dashboard/transferred-patients")}
            style={{ paddingLeft: "40px", fontSize: "15px" }}
          >
            Transferred Patients
          </li>
        </>
      )}

      <li
        className="menu-item"
        onClick={() => navigate("/doctor-dashboard/my-performance")}
      >
        My Performance
      </li>

      <li
        className="menu-item"
        onClick={() => navigate("/doctor-dashboard/reports")}
      >
        Reports
      </li>

    </ul>

    <button className="sidebar-title" onClick={handleLogout}>
      Logout
    </button>
  </div>
);
};

export default DoctorSidebar;