import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import '../styles/MyAppointments.css';

const MyAppointments = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1)); // June 2026
  const [selectedDate, setSelectedDate] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const sampleAppointments = {
    "2026-06-01": [
      {
        patientId: "P001",
        name: "Ravi Kumar",
        phone: "9876543210",
        slot: "10:00 AM - 10:15 AM",
        status: "Pending"
      },
      {
        patientId: "P002",
        name: "Priya Sharma",
        phone: "9876543211",
        slot: "11:00 AM - 11:15 AM",
        status: "Completed"
      }
    ],
    "2026-06-05": [
      {
        patientId: "P003",
        name: "Amit Patel",
        phone: "9876543212",
        slot: "02:00 PM - 02:15 PM",
        status: "Pending"
      }
    ],
    "2026-06-10": [
      {
        patientId: "P004",
        name: "Neha Singh",
        phone: "9876543213",
        slot: "09:00 AM - 09:15 AM",
        status: "Completed"
      },
      {
        patientId: "P005",
        name: "Vikram Desai",
        phone: "9876543214",
        slot: "03:30 PM - 03:45 PM",
        status: "Completed"
      }
    ],
    "2026-06-15": [
      {
        patientId: "P006",
        name: "Anjali Gupta",
        phone: "9876543215",
        slot: "11:30 AM - 11:45 AM",
        status: "Pending"
      }
    ],
    "2026-06-20": [
      {
        patientId: "P007",
        name: "Rohan Verma",
        phone: "9876543216",
        slot: "01:00 PM - 01:15 PM",
        status: "Completed"
      }
    ]
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isToday = (day) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleDateClick = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate({
      dateStr: dateStr,
      day: day
    });
    setShowModal(true);
  };

  const getStatusBadgeClass = (status) => {
    return status === 'Completed' ? 'status-completed' : 'status-pending';
  };

  const getAppointmentsForDate = () => {
    return sampleAppointments[selectedDate?.dateStr] || [];
  };

  const formatDateDisplay = (day) => {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    return `${String(day).padStart(2, '0')} ${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const calendarDays = [];

  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const appointments = getAppointmentsForDate();

  return (
    <div className="layout">
      <Sidebar />
      <div className="dashboard">
        <h1 className="page-title">My Appointments</h1>

        <div className="calendar-card">
          <div className="calendar-header">
            <button className="nav-button nav-prev" onClick={handlePrevMonth}>◀</button>
            <h2 className="month-year">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <button className="nav-button nav-next" onClick={handleNextMonth}>▶</button>
          </div>

          <div className="calendar-container">
            <div className="day-names">
              {dayNames.map((day) => (
                <div key={day} className="day-name">
                  {day}
                </div>
              ))}
            </div>

            <div className="calendar-grid">
              {calendarDays.map((day, index) => {
                const dateStr = day ? `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null;
                const hasAppointments = day && sampleAppointments[dateStr];
                
                return (
                  <div
                    key={index}
                    className={`calendar-day ${day ? 'active-day' : 'empty-day'} ${
                      isToday(day) ? 'today' : ''
                    } ${hasAppointments ? 'has-appointments' : ''}`}
                    onClick={() => day && handleDateClick(day)}
                  >
                    <span className="day-number">{day}</span>
                    {hasAppointments && <span className="appointment-dot"></span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

                {showModal && (
          <div className="appt-modal-overlay">
            <div className="appt-modal-content">
              <div className="appt-modal-header">
                <h2 className="appt-modal-title">Appointments - {formatDateDisplay(selectedDate?.day)}</h2>
              </div>

              <div className="appt-modal-body">
                {appointments.length > 0 ? (
                  <div className="appt-table-container">
                    <table className="appt-modal-table">
                      <thead>
                        <tr>
                          <th>S.No</th>
                          <th>Patient ID</th>
                          <th>Patient Name</th>
                          <th>Phone Number</th>
                          <th>Time Slot</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map((apt, idx) => (
                          <tr key={idx}>
                            <td>{idx + 1}</td>
                            <td>{apt.patientId}</td>
                            <td>{apt.name}</td>
                            <td>{apt.phone}</td>
                            <td>{apt.slot}</td>
                            <td>
                              <span className={`appt-status-badge ${getStatusBadgeClass(apt.status)}`}>
                                {apt.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="appt-no-appointments">
                    No appointments available for this date
                  </div>
                )}
              </div>

              <div className="appt-modal-footer">
                <button className="appt-close-modal-button" onClick={() => setShowModal(false)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyAppointments;