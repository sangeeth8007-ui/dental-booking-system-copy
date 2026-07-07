import React, { useMemo } from "react";
import '../../reschedule.css';
const LAST_SLOT_HOUR = 17; // 5 PM
const TOTAL_BOOKING_DAYS = 7;

const formatDate = (date) => {
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const generateAvailableDates = () => {
  const dates = [];
  const now = new Date();

  let startDate = new Date();

  // Remove today if hospital closed
  if (now.getHours() >= LAST_SLOT_HOUR) {
    startDate.setDate(startDate.getDate() + 1);
  }

  for (let i = 0; i < TOTAL_BOOKING_DAYS; i++) {
    const newDate = new Date(startDate);
    newDate.setDate(startDate.getDate() + i);
    dates.push(newDate);
  }

  return dates;
};

function DateStep({ selectedDate, onDateChange }) {

  const availableDates = useMemo(
    () => generateAvailableDates(),
    []
  );

  return (
    <div className="form-step">

      <h3 className="section-title">
        Select Appointment Date
      </h3>

      <div className="date-button-grid">
        {availableDates.map((date) => {
          const value = date.toISOString().split("T")[0];

          return (
            <button
              key={value}
              className={`date-btn ${
                selectedDate === value ? "selected" : ""
              }`}
              onClick={() => onDateChange(value)}
            >
              {formatDate(date)}
            </button>
          );
        })}
      </div>

    </div>
  );
}

export default DateStep;