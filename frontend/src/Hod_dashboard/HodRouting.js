import React from 'react'
import { Routes, Route } from 'react-router-dom'
import HodHome from './pages/HodHome'
import AssignDoctor from './pages/AssignDoctor'
import Prescription from '../Doctor_module/Prescription.js'
import Casesheet_Management from './casesheet_management/Casesheet_Management.js'
import PatientApp from './Patient_Management/PatientApp'
import DoctorAppointments from './Appointments/pages/DoctorAppointments'
import AppointmentTransfer from './Appointments/pages/AppointmentTransfer'
import MyAppointments from './Appointments/pages/MyAppointments'
import DoctorAnalysis from "./pages/DoctorAnalysis"
import Reports from './Reports/Reports'

function HodRouting() {
  return (
    <Routes>
      <Route path="/" element={<HodHome />} />
      <Route path="/assign-doctor" element={<AssignDoctor />} />
      <Route path="/casesheet-management" element={<Casesheet_Management />} />
      <Route path="/patient-management/*" element={<PatientApp />} />
      <Route path='/prescription' element={<Prescription/>} />
      <Route path='/appointments/doctor' element={<DoctorAppointments />} />
      <Route path='/appointments/transfer' element={<AppointmentTransfer />} />
      <Route path='/appointments/my' element={<MyAppointments />} />
      <Route path="/doctor-analysis" element={<DoctorAnalysis />} />
      <Route path="/reports" element={<Reports />} />
    </Routes>
  )
}

export default HodRouting