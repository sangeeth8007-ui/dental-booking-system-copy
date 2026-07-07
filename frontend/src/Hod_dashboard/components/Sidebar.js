import React, { useEffect, useState } from "react";
import "../styles/Sidebar.css";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "../../Assets/home_images/logo2.png";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);
  const [showAppointments, setShowAppointments] = useState(false);

  useEffect(() => {
    const fetchPendingCount = async () => {
      try {
        const res = await fetch('http://localhost:3001/casesheets');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        const pending = Array.isArray(data)
          ? data.filter(item => (item.status || "Pending") === "Pending").length
          : 0;
        setPendingCount(pending);
      } catch (err) {
        console.error('Error fetching pending count:', err);
        setPendingCount(0);
      }
    };

    fetchPendingCount();
    const interval = setInterval(fetchPendingCount, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith("/hod-dashboard/appointments")) {
      setShowAppointments(true);
    }
  }, [location.pathname]);

  const isActive = (path) => {
    if (path === "/hod-dashboard") {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("patientId");
    localStorage.removeItem("userRole");
    alert("Logged out successfully");
    window.location.replace("/login");
  };

  return (
    <div className="sidebar">
      <img src={logo} alt="logo" className="logo-image" />

      <h2
        className="sidebar-title"
        onClick={() => navigate("/hod-dashboard")}
      >
        Dashboard
      </h2>

      <div className="sidebar-profile">
        <div>
          <h3>HOD</h3>
          <p>HOD - Oral Surgery</p>
        </div>
      </div>

      <ul className="sidebar-menu">

        <li
          className={`menu-item ${
            isActive("/hod-dashboard/patient-management") ? "active" : ""
          }`}
          onClick={() => navigate("/hod-dashboard/patient-management")}
        >
          Patient Management
        </li>

        <li
          className={`menu-item ${
            isActive("/hod-dashboard/casesheet-management") ? "active" : ""
          }`}
          onClick={() => navigate("/hod-dashboard/casesheet-management")}
        >
          <div className="menu-left">
            <span className="menu-label">Casesheet Management</span>
          </div>
          {pendingCount > 0 && (
            <span className="casesheet-count">
              {pendingCount}
            </span>
          )}
        </li>

        <li
          className="menu-item menu-parent"
          onClick={() => setShowAppointments(!showAppointments)}
        >
          <div className="menu-left">
            <span className="menu-label">Appointments</span>
          </div>
          <span className="menu-arrow">{showAppointments ? "▼" : "▶"}</span>
        </li>

        {showAppointments && (
          <>
            <li
              className={`menu-item menu-submenu ${
                isActive("/hod-dashboard/appointments/my") ? "active" : ""
              }`}
              onClick={() => navigate("/hod-dashboard/appointments/my")}
            >
              My Appointments
            </li>
            <li
              className={`menu-item menu-submenu ${
                isActive("/hod-dashboard/appointments/doctor") ? "active" : ""
              }`}
              onClick={() => navigate("/hod-dashboard/appointments/doctor")}
            >
              Doctor Appointments
            </li>
            <li
              className={`menu-item menu-submenu ${
                isActive("/hod-dashboard/appointments/transfer") ? "active" : ""
              }`}
              onClick={() => navigate("/hod-dashboard/appointments/transfer")}
            >
              Appointment Transfer
            </li>
          </>
        )}

        <li
          className={`menu-item ${
            isActive("/hod-dashboard/doctor-analysis") ? "active" : ""
          }`}
          onClick={() => navigate("/hod-dashboard/doctor-analysis")}
        >
          Doctor Analysis
        </li>

        <li
          className={`menu-item ${
            isActive("/hod-dashboard/reports") ? "active" : ""
          }`}
          onClick={() => navigate("/hod-dashboard/reports")}
        >
          Reports
        </li>

        <li
          className={`menu-item ${
            isActive("/hod-dashboard/assign-doctor") ? "active" : ""
          }`}
          onClick={() => navigate("/hod-dashboard/assign-doctor")}
        >
          Assign a Doctor
        </li>

      </ul>

      <button className="sidebar-title" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};

export default Sidebar;