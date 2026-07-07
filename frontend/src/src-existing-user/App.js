import React, { useReducer, useCallback, useState, useRef, useEffect } from 'react';
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Navbar from "./components/Navbar";
import ResetPassword from "./components/ResetPassword";
import BookAppointment from "./components/reschedule/BookAppointment";
import "./App.css";


function App() {
  const [view, setView] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [patientName, setPatientName] = useState("");
  const [patientId, setPatientId] = useState("");

  const [resetEmail, setResetEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const handleLogout = () => {
    setView("login");
    setEmail("");
    setPassword("");
    setPatientName("");
    setPatientId("");
    setSelectedAppointment(null);
  };

  const handleOpenReschedule = (appointment) => {
    setSelectedAppointment(appointment);
    setView("reschedule");
  };

  const handleBackToDashboard = () => {
    setView("dashboard");
  };

  return (
    <>
 <Navbar
  patientName={view !== "login" ? patientName : ""}
  patientId={view !== "login" ? patientId : ""}
  onLogout={view !== "login" ? handleLogout : null}
  onBack={view === "reschedule" ? handleBackToDashboard : null}
/>

      {view === "login" && (
        <Login
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          setView={(v) => {
            if (v === "dashboard") {
              setPatientId("P001");
              setPatientName("Ramesh Kumar");
            }
            setView(v);
          }}
        />
      )}

      {view === "reset" && (
        <ResetPassword
          resetEmail={resetEmail}
          setResetEmail={setResetEmail}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmNewPassword={confirmNewPassword}
          setConfirmNewPassword={setConfirmNewPassword}
          setView={setView}
        />
      )}

      {view === "dashboard" && (
        <Dashboard
          patientName={patientName}
          patientId={patientId}
          onLogout={handleLogout}
          onReschedule={handleOpenReschedule}
        />
      )}

      {view === "reschedule" && (
        <div style={{ padding: "20px" }}>
          

          {selectedAppointment && (
            <div
              style={{
                background: "#f8fafc",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                padding: "15px",
                marginBottom: "20px"
              }}
            >
              <h3>Reschedule Appointment</h3>
              <p>
                <strong>Date:</strong> {selectedAppointment.date}
              </p>
              <p>
                <strong>Time:</strong> {selectedAppointment.time}{" "}
                {selectedAppointment.meridian}
              </p>
              <p>
                <strong>Complaint:</strong> {selectedAppointment.complaint}
              </p>
            </div>
          )}

          <BookAppointment
  user={{
    id: patientId,
    name: patientName
  }}
/>
        </div>
      )}
    </>
  );
}

export default App;