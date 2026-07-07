import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import '../styles/DoctorAppointments.css';

const DoctorAppointments = () => {
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showResults, setShowResults] = useState(false);

  const doctorOptions = [
    'Dr. John Smith',
    'Dr. A Kumar',
    'Dr. S Mehta'
  ];

  const sampleData = [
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
      status: 'Completed'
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
      status: 'Completed'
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
    if (!selectedDoctor || !fromDate || !toDate) {
      alert('Please select doctor and date range');
      return;
    }
    setShowResults(true);
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="dashboard">
        <h1 className="page-title">Doctor Appointments</h1>

        <div className="filter-section">
          <div className="filter-group">
            <label htmlFor="doctor-select">Doctor Name</label>
            <select
              id="doctor-select"
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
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
          <div className="table-container">
            <table className="appointments-table">
              <thead>
                <tr>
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
                {sampleData.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.id}</td>
                    <td>{appointment.patientId}</td>
                    <td>{appointment.name}</td>
                    <td>{appointment.phone}</td>
                    <td>{appointment.chiefComplaint}</td>
                    <td>{appointment.timeSlot}</td>
                    <td>
                      <span className={`status-badge ${getStatusClass(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAppointments;