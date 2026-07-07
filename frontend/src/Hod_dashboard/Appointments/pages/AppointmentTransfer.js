import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import '../styles/AppointmentTransfer.css';

const AppointmentTransfer = () => {
  const [fromDoctor, setFromDoctor] = useState('');
  const [toDoctor, setToDoctor] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [selectedPatients, setSelectedPatients] = useState(new Set());
  const [showConfirmation, setShowConfirmation] = useState(false);

  const doctorOptions = [
    'Dr. John Smith',
    'Dr. A Kumar',
    'Dr. S Mehta'
  ];

  const samplePatients = [
    {
      id: 1,
      patientId: 'P001',
      name: 'Ramesh Sharma',
      phone: '9876543210',
      chiefComplaint: 'Tooth Pain',
      timeSlot: '10:00 AM - 10:30 AM',
      status: 'Pending'
    },
    {
      id: 2,
      patientId: 'P002',
      name: 'Priya Verma',
      phone: '9765432109',
      chiefComplaint: 'Root Canal Treatment',
      timeSlot: '11:00 AM - 11:30 AM',
      status: 'Pending'
    },
    {
      id: 3,
      patientId: 'P003',
      name: 'Amit Patel',
      phone: '9654321098',
      chiefComplaint: 'Cavity Filling',
      timeSlot: '02:00 PM - 02:30 PM',
      status: 'Pending'
    },
    {
      id: 4,
      patientId: 'P004',
      name: 'Neha Singh',
      phone: '9543210987',
      chiefComplaint: 'Scaling & Polishing',
      timeSlot: '03:00 PM - 03:30 PM',
      status: 'Pending'
    },
    {
      id: 5,
      patientId: 'P005',
      name: 'Vikram Desai',
      phone: '9432109876',
      chiefComplaint: 'Orthodontic Consultation',
      timeSlot: '04:00 PM - 04:30 PM',
      status: 'Pending'
    }
  ];

  const getStatusClass = (status) => {
    return status === 'Completed' ? 'status-completed' : 'status-pending';
  };

  const handleSearch = () => {
    if (!fromDoctor || !toDoctor || !fromDate || !toDate) {
      alert('Please select doctors and dates');
      return;
    }

    if (new Date(fromDate) > new Date(toDate)) {
      alert('From Date cannot be later than To Date');
      return;
    }

    if (fromDoctor === toDoctor) {
      alert('From Doctor and To Doctor cannot be the same');
      return;
    }

    setSelectedPatients(new Set());
    setShowResults(true);
  };

  const handleCheckboxChange = (patientId) => {
    const newSelected = new Set(selectedPatients);
    if (newSelected.has(patientId)) {
      newSelected.delete(patientId);
    } else {
      newSelected.add(patientId);
    }
    setSelectedPatients(newSelected);
  };

  const handleTransferClick = () => {
    if (selectedPatients.size === 0) {
      alert('Please select at least one patient');
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmTransfer = () => {
    alert('Transfer Successful');
    setShowConfirmation(false);
    setShowResults(false);
    setFromDoctor('');
    setToDoctor('');
    setFromDate('');
    setToDate('');
    setSelectedPatients(new Set());
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="dashboard">
        <h1 className="page-title">Appointment Transfer</h1>

        <div className="filter-section">
          <div className="filter-group">
            <label htmlFor="from-doctor-select">From Doctor</label>
            <select
              id="from-doctor-select"
              value={fromDoctor}
              onChange={(e) => setFromDoctor(e.target.value)}
              className="filter-input"
            >
              <option value="">Select Doctor</option>
              {doctorOptions.map((doctor) => (
                <option key={doctor} value={doctor}>
                  {doctor}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="to-doctor-select">To Doctor</label>
            <select
              id="to-doctor-select"
              value={toDoctor}
              onChange={(e) => setToDoctor(e.target.value)}
              className="filter-input"
            >
              <option value="">Select Doctor</option>
              {doctorOptions.map((doctor) => (
                <option key={doctor} value={doctor}>
                  {doctor}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="from-date">From Date</label>
            <input
              id="from-date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="to-date">To Date</label>
            <input
              id="to-date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="filter-input"
            />
          </div>

          <button className="search-button" onClick={handleSearch}>Search</button>
        </div>

        {showResults && (
          <>
            <div className="table-container">
              <table className="patients-table">
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPatients(new Set(samplePatients.map(p => p.id)));
                          } else {
                            setSelectedPatients(new Set());
                          }
                        }}
                        checked={selectedPatients.size === samplePatients.length && samplePatients.length > 0}
                      />
                    </th>
                    <th>S.No</th>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Chief Complaint</th>
                    <th>Time Slot</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {samplePatients.map((patient) => (
                    <tr key={patient.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedPatients.has(patient.id)}
                          onChange={() => handleCheckboxChange(patient.id)}
                        />
                      </td>
                      <td>{patient.id}</td>
                      <td>{patient.patientId}</td>
                      <td>{patient.name}</td>
                      <td>{patient.phone}</td>
                      <td>{patient.chiefComplaint}</td>
                      <td>{patient.timeSlot}</td>
                      <td>
                        <span className={`status-badge ${getStatusClass(patient.status)}`}>
                          {patient.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button className="transfer-button" onClick={handleTransferClick}>
              Transfer Selected Patients
            </button>
          </>
        )}

        {showConfirmation && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Transfer Confirmation</h2>
              <div className="confirmation-details">
                <p>
                  <strong>From Doctor:</strong>
                  <span>{fromDoctor}</span>
                </p>
                <p>
                  <strong>To Doctor:</strong>
                  <span>{toDoctor}</span>
                </p>
                <p>
                  <strong>From Date:</strong>
                  <span>{fromDate}</span>
                </p>
                <p>
                  <strong>To Date:</strong>
                  <span>{toDate}</span>
                </p>
                <p>
                  <strong>Selected Patients:</strong>
                  <span>{selectedPatients.size}</span>
                </p>
              </div>
              <div className="modal-buttons">
                <button className="cancel-button" onClick={() => setShowConfirmation(false)}>Cancel</button>
                <button className="confirm-button" onClick={handleConfirmTransfer}>Confirm</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentTransfer;