import React from 'react'
import Home from '../Home/Home.js'
import Navbar from '../Componants/Navbar'
import Footer from '../Componants/Footer'
import Main_BookAppoinments from '../Appoinment_booking/Main_BookAppoinments.js'
import Login from '../Login_Signup/Login.js'
import Signup from '../Login_Signup/Signup.js'
import ResetPassword from '../Login_Signup/ResetPassword.js'
import PersonalInfo from '../Login_Signup/PersonalInfo.js'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import HodRouting from '../Hod_dashboard/HodRouting.js'
import DoctorRouting from "../Doctor_dashboard/DoctorRouting";

// Decode JWT payload without a library (just reads the base64 middle part)
const getTokenPayload = () => {
  const token = localStorage.getItem("authToken");
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // Check expiry (exp is in seconds)
    if (payload.exp * 1000 < Date.now()) {
      localStorage.clear();
      return null;
    }
    return payload;
  } catch {
    localStorage.clear();
    return null;
  }
};

function AppRouter() {
  const payload = getTokenPayload();
  const userRole = payload ? localStorage.getItem("userRole") : null;

  const isHod = userRole === "hod";
  const isDoctor = userRole === "doctor";
  const isPatient = userRole === "patient";

  return (
    <BrowserRouter>
      {!isHod && !isDoctor && <Navbar />}
      <Routes>
        <Route
          path="/"
          element={
            isHod ? <Navigate to="/hod-dashboard" replace /> :
            isDoctor ? <Navigate to="/doctor-dashboard" replace /> :
            <Home />
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/personal-info" element={isPatient ? <PersonalInfo /> : <Navigate to="/login" />} />
        <Route path="/book-appointment" element={isHod ? <Navigate to="/" replace /> : <Main_BookAppoinments />} />
        <Route path="/hod-dashboard/*" element={isHod ? <HodRouting /> : <Navigate to="/login" />} />
        <Route path="/doctor-dashboard/*" element={isDoctor ? <DoctorRouting /> : <Navigate to="/login" />} />
      </Routes>
      {!isHod && !isDoctor && <Footer />}
    </BrowserRouter>
  );
}

export default AppRouter;
