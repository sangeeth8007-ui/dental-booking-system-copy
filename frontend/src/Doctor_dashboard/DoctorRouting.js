import React from "react";
import { Routes, Route } from "react-router-dom";

import TransferredPatients from "./Appointments/pages/TransferredPatients";
import DoctorHome from "./pages/DoctorHome";
import PatientManagement from "./pages/PatientManagement";
import CaseSheetManagement from "./casesheet_management/CaseSheetManagement";
import MyAppointments from "./Appointments/pages/MyAppointments";
import MyPerformance from "./pages/MyPerformance";
import Reports from "./pages/Reports";

function DoctorRouting() {
  return (
    <Routes>
      <Route path="/" element={<DoctorHome />} />
      <Route path="/patient-management" element={<PatientManagement />} />
      <Route path="/casesheet-management" element={<CaseSheetManagement />} />
      <Route path="/my-appointments" element={<MyAppointments />} />
      <Route
        path="/transferred-patients"
        element={<TransferredPatients />}
      />
      <Route path="/my-performance" element={<MyPerformance />} />
      <Route path="/reports" element={<Reports />} />
    </Routes>
  );
}

export default DoctorRouting;