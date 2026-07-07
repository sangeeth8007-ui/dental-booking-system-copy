import React, { useState, useEffect } from "react";
import "./Reports.css";
import Sidebar from "../components/Sidebar";
import axios from "axios";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function Reports() {
  const [patients, setPatients] = useState([]);
  const [casesheets, setCasesheets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState("All Doctors");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    axios  
      .get("http://localhost:3001/patients_details")  
      .then((res) => setPatients(res.data))  
      .catch((err) => console.log("Error fetching patients_details:", err));  

    axios  
      .get("http://localhost:3001/casesheets")  
      .then((res) => setCasesheets(res.data))  
      .catch((err) => console.log("Error fetching casesheets:", err));  

    axios  
      .get("http://localhost:3001/appointments")  
      .then((res) => setAppointments(res.data))  
      .catch((err) => console.log("Error fetching appointments:", err));  

    axios  
      .get("http://localhost:3001/doctors")  
      .then((res) => setDoctors(res.data))  
      .catch((err) => console.log("Error fetching doctors:", err));
  }, []);

  // Helper logic to dynamically calculate patientStatus (New vs Old)
  // based on the count of casesheets in the database
  const getPatientStatus = (patientId) => {
    const patientCases = casesheets.filter((c) => c.patientId === patientId);
    return patientCases.length <= 1 ? "New" : "Old";
  };

  const totalPatients = patients.length;

  const newPatients = patients.filter(
    (p) => getPatientStatus(p.id) === "New"
  ).length;

  const oldPatients = patients.filter(
    (p) => getPatientStatus(p.id) === "Old"
  ).length;

  const maleCount = patients.filter(
    (p) => p.gender === "Male"
  ).length;

  const femaleCount = patients.filter(
    (p) => p.gender === "Female"
  ).length;

  const others = patients.filter(
    (p) => p.gender === "Others"
  ).length;

  const genderData = {
    labels: ["Male", "Female", "Others"],
    datasets: [
      {
        data: [maleCount, femaleCount, others],
        backgroundColor: [
          "#3B82F6", // Blue
          "#EC4899", // Pink
          "#8B5CF6"  // Purple
        ]
      }
    ]
  };

  // Updated to use doc.doctorName instead of doc.name
  const doctorSummary = doctors.map((doc) => {
    const doctorCases = casesheets.filter(
      (c) => c.doctorName === doc.doctorName
    );

    const total = doctorCases.length;

    const newCount = doctorCases.filter((c) => {
      return getPatientStatus(c.patientId) === "New";
    }).length;

    const oldCount = doctorCases.filter((c) => {
      return getPatientStatus(c.patientId) === "Old";
    }).length;

    return {
      doctor: doc.doctorName,
      total,
      newCount,
      oldCount
    };
  });

  const patientChartData = {
    labels: ["Total Patients"],
    datasets: [
      {
        label: "Patients",
        data: [totalPatients],
        backgroundColor: "#2f8f83", // Project Teal Accent
        borderColor: "#20675e",
        borderWidth: 1
      }
    ]
  };

  const oldNewData = {
    labels: ["Old Patients", "New Patients"],
    datasets: [
      {
        data: [oldPatients, newPatients],
        backgroundColor: [
          "#F59E0B", // Orange
          "#10B981"  // Green
        ]
      }
    ]
  };

  const referralData = {
    labels: ["Referral In", "OP", "Direct Walking"],
    datasets: [
      {
        data: [5, 8, 12],
        backgroundColor: [
          "#06B6D4", // Cyan
          "#10B981", // Green
          "#F97316"  // Orange
        ]
      }
    ]
  };

  const mlcData = {
    labels: ["MLC", "CGHS"],
    datasets: [
      {
        data: [2, 2],
        backgroundColor: [
          "#EF4444", // Red
          "#22C55E"  // Green
        ]
      }
    ]
  };

  const kidsData = {
    labels: ["Kids"],
    datasets: [
      {
        data: [10, 20],
        backgroundColor: ["#36A2EB", "#FF6384"]
      }
    ]
  };

  const downloadExcel = () => {
    const reportData = patients.map((patient) => ({
      PatientID: patient.id,
      Name: `${patient.firstName} ${patient.lastName || ""}`.trim(),
      Gender: patient.gender || "Unknown",
      Status: getPatientStatus(patient.id)
    }));

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Patients");
    XLSX.writeFile(workbook, "Dental_Report.xlsx");
  };

  const downloadPDF = () => {
    const doc = new jsPDF();

    doc.text(`Total Patients : ${totalPatients}`, 20, 20);
    doc.text(`New Patients : ${newPatients}`, 20, 30);
    doc.text(`Old Patients : ${oldPatients}`, 20, 40);

    let y = 60;

    patients.forEach((patient, index) => {
      doc.text(
        `${index + 1}. ${patient.firstName} ${patient.lastName || ""}`.trim(),
        20,
        y
      );
      y += 10;
    });

    doc.save("Dental_Report.pdf");
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="dashboard">
        <h1 className="page-title">Reports</h1>    
        <p className="report-period">    
          Report Period : 01-06-2026 to 30-06-2026    
        </p>    

        <div className="filters-section">    
          <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)}>    
            <option>All Doctors</option>
            {doctors.map((doc, idx) => (
              <option key={idx} value={doc.doctorName}>{doc.doctorName}</option>
            ))}
          </select>    

          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />    
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />    

          <button className="search-btn">    
            Search    
          </button>    

          <button className="excel-btn" onClick={downloadExcel}>    
            Download Excel    
          </button>    

          <button className="pdf-btn" onClick={downloadPDF}>    
            Download PDF    
          </button>    
        </div>    

        <div className="summary-cards">
          <div className="summary-card">
            <h3>Total Patients</h3>
            <p>{totalPatients}</p>
          </div>

          <div className="summary-card">
            <h3>New Patients</h3>
            <p>{newPatients}</p>
          </div>

          <div className="summary-card">
            <h3>Old Patients</h3>
            <p>{oldPatients}</p>
          </div>

          <div className="summary-card">
            <h3>Appointments</h3>
            <p>{appointments.length}</p>
          </div>
        </div>

        {/* Responsive Grid for Report Charts */}
        <div className="report-cards-grid">
          {/* No of Patients */}    
          <div className="report-card">    
            <h2>No of Patients</h2>    
            <div className="graph-box">    
              <Bar data={patientChartData} options={{ responsive: true, maintainAspectRatio: false }} />   
            </div>    
          </div>    

          {/* Old vs New */}    
          <div className="report-card">    
            <h2>Old Patient vs New Patient</h2>    
            <div className="graph-box">    
              <Pie data={oldNewData} options={{ responsive: true, maintainAspectRatio: false }} />   
            </div>    
          </div>    

          {/* Gender */}    
          <div className="report-card">    
            <h2>Gender Based</h2>    
            <div className="graph-box">    
              <Pie data={genderData} options={{ responsive: true, maintainAspectRatio: false }} />    
            </div>    
          </div>    

          {/* Referral */}    
          <div className="report-card">    
            <h2>Referral In / OP / Direct Walking</h2>    
            <div className="graph-box">    
              <Bar data={referralData} options={{ responsive: true, maintainAspectRatio: false }} />    
            </div>    
          </div>    

          {/* MLC */}    
          <div className="report-card">    
            <h2>MLC / CGHS</h2>    
            <div className="graph-box">    
              <Pie data={mlcData} options={{ responsive: true, maintainAspectRatio: false }} />   
            </div>    
          </div>    

          {/* Kids */}    
          <div className="report-card">    
            <h2>Kids / Adults</h2>    
            <div className="graph-box">    
              <Pie data={kidsData} options={{ responsive: true, maintainAspectRatio: false }} />    
            </div>    
          </div>    
        </div>

        {/* Doctor Wise Summary */}    
        <div className="report-card doctor-summary-card">    
          <h2>Doctor Wise Summary</h2>    
          <div className="reports-table-container">
            <table>    
              <thead>    
                <tr>    
                  <th>Doctor</th>    
                  <th>Total Patients</th>    
                  <th>New</th>    
                  <th>Old</th>    
                </tr>    
              </thead>    
              <tbody>
                {doctorSummary.map((item, index) => (
                  <tr key={index}>
                    <td>{item.doctor}</td>
                    <td>{item.total}</td>
                    <td>{item.newCount}</td>
                    <td>{item.oldCount}</td>
                  </tr>
                ))}
              </tbody>    
            </table>    
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;