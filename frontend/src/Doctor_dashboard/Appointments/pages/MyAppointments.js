import React, { useMemo, useState } from "react";
import DoctorSidebar from "../../components/DoctorSidebar";
import { appointmentsData } from "../../data/mockData";
import "../styles/MyAppointments.css";

const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const formatDateKey = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getMonthLabel = (dateObj) =>
  dateObj.toLocaleString("default", { month: "long", year: "numeric" });

const getCalendarCells = (viewDate) => {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
};

// Only show: Pending (yellow), Redo (red), Approve (green)
const mapPopupStatus = (rawStatus = "") => {
  const s = rawStatus.toLowerCase();

  if (s === "completed" || s === "accepted" || s === "approved" || s === "approve") {
    return "Approve";
  }

  if (s === "cancelled" || s === "rejected" || s === "redo") {
    return "Redo";
  }

  // scheduled / transferred / pending / anything else
  return "Pending";
};

const MyAppointments = () => {
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [popupOpen, setPopupOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");

  const cells = useMemo(() => getCalendarCells(viewDate), [viewDate]);

  const appointmentDates = useMemo(
    () => new Set(appointmentsData.map((a) => a.appointmentDate)),
    []
  );

  const selectedDateSchedules = useMemo(
    () => appointmentsData.filter((item) => item.appointmentDate === selectedDate),
    [selectedDate]
  );

  const goPrevMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goNextMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const openDatePopup = (dateObj) => {
    const dateKey = formatDateKey(dateObj);
    setSelectedDate(dateKey);
    setPopupOpen(true);
  };

  const closePopup = () => setPopupOpen(false);

  return (
    <div className="layout">
      <DoctorSidebar />

      <div className="dashboard">
       <h1 className="page-title">My Appointments</h1>

       <section className="page-card appointments-card">
         <div className="calendar-month-bar">
           <button className="month-nav-btn" onClick={goPrevMonth} type="button">
             ◀
           </button>
           <h2 className="month-label">{getMonthLabel(viewDate)}</h2>
           <button className="month-nav-btn" onClick={goNextMonth} type="button">
             ▶
           </button>
         </div>

        <div className="calendar-weekdays">
          {weekdays.map((d) => (
            <div key={d} className="weekday">
              {d}
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          {cells.map((dateObj, idx) => {
            if (!dateObj) {
              return <div key={`empty-${idx}`} className="calendar-cell empty-cell" />;
            }

            const key = formatDateKey(dateObj);
            const hasAppt = appointmentDates.has(key);

            return (
              <button
                type="button"
                key={key}
                className="calendar-cell"
                onClick={() => openDatePopup(dateObj)}
              >
                <span className="day-number">{dateObj.getDate()}</span>
                {hasAppt && <span className="dot" />}
              </button>
            );
          })}
        </div>
      </section>

      {popupOpen && (
        <div className="modal-overlay appointment-popup-overlay">
          <div className="appointment-popup">
            <button
              className="popup-close-icon"
              onClick={closePopup}
              type="button"
              aria-label="Close"
            >
              ×
            </button>

            <div className="popup-title-strip">
              Appointments -{" "}
              {new Date(selectedDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </div>

            <div className="popup-table-wrap">
              <table className="popup-table">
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
                  {selectedDateSchedules.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="popup-empty">
                        No appointments scheduled for this date.
                      </td>
                    </tr>
                  ) : (
                    selectedDateSchedules.map((item, index) => {
                      const uiStatus = mapPopupStatus(item.status);

                      return (
                        <tr key={item.appointmentId}>
                          <td>{index + 1}</td>
                          <td>{item.patientId}</td>
                          <td>{item.patientName}</td>
                          <td>{item.phone}</td>
                          <td>{item.appointmentTime}</td>
                          <td>
                            <span
                              className={`popup-status-pill ${
                                uiStatus === "Approve"
                                  ? "popup-status-approve"
                                  : uiStatus === "Redo"
                                  ? "popup-status-redo"
                                  : "popup-status-pending"
                              }`}
                            >
                              {uiStatus}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="popup-footer">
              <button className="popup-close-btn" onClick={closePopup} type="button">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

    </div>
  );
};

export default MyAppointments;