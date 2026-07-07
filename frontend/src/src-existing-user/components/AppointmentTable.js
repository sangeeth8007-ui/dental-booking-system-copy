import React, { useState } from "react";
import "./AppointmentTable.css";

export default function AppointmentTable({ onReschedule }) {
  const doctorName = "Dr. Joel";

  const [appointments, setAppointments] = useState([
    {
      id: 1,
      date: "03-10-2026",
      time: "10:30",
      meridian: "AM",
      complaint: "Severe tooth pain",
      rescheduledDate: "",
      status: ""
    },
    {
      id: 2,
      date: "18-04-2026",
      time: "02:00",
      meridian: "PM",
      complaint: "Bleeding gums",
      rescheduledDate: "",
      status: ""
    },
    {
      id: 3,
      date: "02-04-2026",
      time: "09:15",
      meridian: "AM",
      complaint: "Tooth sensitivity",
      rescheduledDate: "",
      status: ""
    }
  ]);

  const [showConfirm, setShowConfirm] = useState(false);
  const [cancelId, setCancelId] = useState(null);

  const now = new Date();

  const toDateTime = (appointment) => {
    const [day, month, year] = appointment.date.split("-").map(Number);
    let [hour, minute] = appointment.time.split(":").map(Number);

    if (appointment.meridian === "PM" && hour !== 12) hour += 12;
    if (appointment.meridian === "AM" && hour === 12) hour = 0;

    return new Date(year, month - 1, day, hour, minute);
  };

  const goToReschedulePage = (appointment) => {
    if (onReschedule) {
      onReschedule({
        ...appointment,
        doctorName
      });
    }
  };

  const openCancelConfirm = (id) => {
    setCancelId(id);
    setShowConfirm(true);
  };

  const confirmCancel = () => {
    setAppointments((prev) =>
      prev.map((appointment) =>
        appointment.id === cancelId
          ? { ...appointment, status: "cancelled" }
          : appointment
      )
    );
    setShowConfirm(false);
    setCancelId(null);
  };

  const closePopup = () => {
    setShowConfirm(false);
    setCancelId(null);
  };

  const sortedAppointments = [...appointments].sort(
    (a, b) => toDateTime(b) - toDateTime(a)
  );

  return (
    <>
      {showConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-popup">
            <span className="popup-close" onClick={closePopup}>
              ✖
            </span>

            <h3>Confirm Cancel Appointment</h3>
            <p>Are you sure you want to cancel this appointment?</p>

            <button className="btn-small cancel-btn" onClick={confirmCancel}>
              Cancel Appointment
            </button>
          </div>
        </div>
      )}

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Date</th>
              <th>Time</th>
              <th>Doctor</th>
              <th>Chief Complaint</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {sortedAppointments.map((item, index) => {
              const appointmentDateTime = toDateTime(item);
              const isPast = appointmentDateTime < now;
              const isFutureOrCurrent = appointmentDateTime >= now;

              return (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{item.date}</td>
                  <td>
                    {item.time} {item.meridian}
                  </td>
                  <td>{doctorName}</td>
                  <td>{item.complaint}</td>

                  <td>
                    {item.status === "cancelled" ? (
                      <span className="status-cancelled">Cancelled</span>
                    ) : isPast ? (
                      <span className="status-completed">Completed</span>
                    ) : isFutureOrCurrent ? (
                      <>
                        {item.rescheduledDate && (
                          <div className="rescheduled-text">
                            <b>Rescheduled to: {item.rescheduledDate}</b>
                          </div>
                        )}

                        <div className="action-buttons">
                          <button
                            className="btn-small edit-btn"
                            onClick={() => goToReschedulePage(item)}
                          >
                            Reschedule
                          </button>

                          <button
                            className="btn-small cancel-btn"
                            onClick={() => openCancelConfirm(item.id)}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}