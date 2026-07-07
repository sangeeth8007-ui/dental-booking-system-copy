import React, { useState, useEffect } from 'react';
import './CaseSheetManagement.css';

// 1. IMPORT SIDEBAR AND LAYOUT CSS
import DoctorSidebar from '../components/DoctorSidebar';
import '../styles/DoctorHome.css'; 

const CaseSheetManagement = () => {
  const [doctorCaseSheets, setDoctorCaseSheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRedoData, setSelectedRedoData] = useState(null);

  // Fetch data from JSON Server
  useEffect(() => {
    fetchDoctorCaseSheets();
  }, []);

  const fetchDoctorCaseSheets = async () => {
    try {
      // Connect to the Junior Doctor's database collection
      const response = await fetch('http://localhost:3001/DoctorCasesheets');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setDoctorCaseSheets(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Waiting':
        return 'status-badge status-waiting';
      case 'Approved':
        return 'status-badge status-approved';
      case 'Redo':
        return 'status-badge status-redo';
      default:
        return 'status-badge';
    }
  };

  const handleRedoBadgeClick = (row) => {
    setSelectedRedoData(row);
  };

  const handlePatientIdClick = (patientId) => {
    alert(`Open Case Sheet: ${patientId}`);
  };

  const closeModal = () => {
    setSelectedRedoData(null);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  };

  // 2. WRAP LOADING RENDER IN THE LAYOUT
  if (loading) {
    return (
      <div className="layout">
        <DoctorSidebar />
        <div className="dashboard">
          <div className="doctor-case-sheet-container">
            <div className="loading">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  // 3. WRAP MAIN JSX RENDER IN THE LAYOUT
  return (
    <div className="layout">
      <DoctorSidebar />
      <div className="dashboard">
        <div className="doctor-case-sheet-container">
          <div className="case-sheet-header">
            <h1>Doctor Case Sheet Management</h1>
          </div>

          <div className="table-wrapper">
            <table className="case-sheet-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Doctor Name</th>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Date of Visit</th>
                  <th>Chief Complaint</th>
                  <th>Treatment Plan</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {doctorCaseSheets.length > 0 ? (
                  doctorCaseSheets.map((row) => (
                    <tr key={row.id} className="table-row">
                      <td className="cell-sno">{row.sno}</td>
                      <td className="cell-doctor">{row.doctorName}</td>
                      <td className="cell-patient-id">
                        {row.status === 'Redo' ? (
                          <span
                            className="patient-id-link"
                            onClick={() => handlePatientIdClick(row.patientId)}
                          >
                            {row.patientId}
                          </span>
                        ) : (
                          <span>{row.patientId}</span>
                        )}
                      </td>
                      <td className="cell-patient-name">{row.patientName}</td>
                      <td className="cell-date">{row.dateOfVisit}</td>
                      <td className="cell-complaint">{row.chiefComplaint}</td>
                      <td className="cell-treatment">{row.treatmentPlan}</td>
                      <td className="cell-status">
                        {row.status === 'Redo' ? (
                          <span
                            className={getStatusBadgeClass(row.status)}
                            onClick={() => handleRedoBadgeClick(row)}
                          >
                            {row.status}
                          </span>
                        ) : (
                          <span className={getStatusBadgeClass(row.status)}>
                            {row.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center no-records">
                      No data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Clean Namespaced Centered Redo modal */}
          {selectedRedoData && (
            <div className="casesheet-modal-backdrop" onClick={handleBackdropClick}>
              <div className="casesheet-modal-content">
                <div className="casesheet-modal-header">
                  <h2>Redo Request</h2>
                </div>
                <div className="casesheet-modal-body">
                  <div className="casesheet-redo-reason">
                    {selectedRedoData.redoReason.split('\n').map((line, index) => (
                      <p key={index}>{line}</p>
                    ))}
                  </div>
                </div>
                <div className="casesheet-modal-footer">
                  <button className="casesheet-close-button" onClick={closeModal}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CaseSheetManagement;