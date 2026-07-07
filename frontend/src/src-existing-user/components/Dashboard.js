import React, { useState, useEffect } from "react";
import PastHistoryTable from "./PastHistoryTable";
import AppointmentTable from "./AppointmentTable";
import PatientProfile from "./PatientProfile";

export default function Dashboard({ onLogout, onReschedule, onOpenPrescription }) {  const [activeSection, setActiveSection] = useState("details");

  // USER DETAILS
  const [email, setEmail] = useState("ramesh@gmail.com");
  const [phone, setPhone] = useState("9876543210");
  const [address, setAddress] = useState("Chennai, Tamil Nadu");

  // MODAL / EDIT STATES
  const [editField, setEditField] = useState("");

  // ✅ FIXED (object instead of string)
  const [tempValue, setTempValue] = useState({
    email: "",
    phone: "",
    address: "",
  });

  const [showModal, setShowModal] = useState(false);

  // OTP STATES
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [timer, setTimer] = useState(30);

  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  // EDIT
  const handleEdit = (field) => {
    setEditField(field);

    if (field === "all") {
      setTempValue({
        email: "",
        phone: "",
        address: "",

      });
    }

    setOtp(["", "", "", ""]);
    setGeneratedOtp("");
    setOtpSent(false);
    setOtpVerified(false);
    setTimer(30);
    setShowModal(true);
  };

  // TOAST
  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type: "" });
    }, 5000);
  };

  // SEND OTP
  const handleSendOtp = () => {
    if (!tempValue.email || !tempValue.phone || !tempValue.address) {
        showToast("please fill all details before sending otp ","error");
        return;
    }
    if (!/^\d{10}$/.test(tempValue.phone)) {
    showToast("Enter valid 10 digit phone number ❌", "error");
    return;
  }
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();

    setGeneratedOtp(newOtp);
    setOtpSent(true);
    setOtpVerified(false);
    setTimer(30);
    setOtp(newOtp.split(""));

    alert(`Your OTP is ${newOtp}`);
  };

  // TIMER
  useEffect(() => {
    let interval;
    if (otpSent && timer > 0 && !otpVerified) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, timer, otpVerified]);

  const handleOtpKeyDown =(e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
        document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  // OTP CHANGE
  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
        document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  // VERIFY OTP
  const handleVerifyOtp = () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length < 4) {
      showToast("Please enter all 4 OTP digits", "error");
      return;
    }

    if (enteredOtp === generatedOtp) {
      setOtpVerified(true);
      showToast("OTP Verified Successfully ✅", "success");
    } else {
      showToast("Invalid OTP ❌", "error");
    }
  };

  // SAVE
  const handleSave = () => {
  if (editField === "all") {

    if (!tempValue.email || !tempValue.phone || !tempValue.address) {
      showToast("All fields required ❌", "error");
      return;
    }

    if (!otpVerified) {
      showToast("Please verify OTP", "error");
      return;
    }

    const updatedData = {
        id:1,
      email: tempValue.email,
      phone: tempValue.phone,
      address: tempValue.address,
    };


    fetch("http://localhost:3001/user/1", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedData),
    })
      .then((res) => res.json())
      .then((data) => {
        setEmail(data.email);
        setPhone(data.phone);
        setAddress(data.address);

        showToast("Saved successfully ✅");
        handleCancel();
      })
      .catch(err => {
        console.error(err);
        showToast("Save failed","error");
      });
  }
};
  // CANCEL
  const handleCancel = () => {
    setShowModal(false);
    setEditField("");
    setOtp(["", "", "", ""]);
    setGeneratedOtp("");
    setOtpSent(false);
    setOtpVerified(false);
    setTimer(30);
  };

  return (
    <div className="dashboard-wrapper">
      {/* TOAST */}
      {toast.show && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}

      {/* SIDEBAR */}
      <div className="sidebar">
        <h3 className="sidebar-title">Dashboard-Patient</h3>
        <ul className="sidebar-menu">
          <li
            className={activeSection === "details" ? "active" : ""}
            onClick={() => setActiveSection("details")}
          >
            My Details
          </li>
          <li className={activeSection === "history" ? "active" : ""}
          onClick={() => setActiveSection("history")}>
            Case Summary
          </li>
          <li className={activeSection === "appointments" ? "active" : ""}
          onClick={() => setActiveSection("appointments")}>
            My Appointments
          </li>
          <li className="logout-item" onClick={onLogout}>
            Logout
          </li>
        </ul>
      </div>

      {/* CONTENT */}
      <div className="dashboard-content">
        {activeSection === "details" && (
          <PatientProfile
            email={email}
            phone={phone}
            address={address}
            handleEdit={handleEdit}
          />
        )}

      {activeSection === "history" && (
  <PastHistoryTable onOpenPrescription={onOpenPrescription} />
)}

        {activeSection === "appointments" && (
  <AppointmentTable onReschedule={onReschedule} />
)}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <button className="close-btn" onClick={handleCancel}>
              ×
            </button>

            <h2>Edit Profile</h2>

            {editField === "all" && (
              <>
                <input
                  className="input"
                  placeholder="Enter New Email"
                  value={tempValue?.email || ""}
                  onChange={(e) =>
                    setTempValue({ ...tempValue, email: e.target.value })
                  }
                />

                <input
                  className="input"
                  placeholder="Enter New Phone Number"
                  value={tempValue?.phone || ""}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");
                    if (value.length <= 10) {
                      setTempValue({ ...tempValue, phone: value });
                    }
                  }}
                />

                <textarea
                  className="input"
                  placeholder="Enter  New Address"
                  value={tempValue?.address || ""}
                  onChange={(e) =>
                    setTempValue({ ...tempValue, address: e.target.value })
                  }
                />

                {!otpSent && (
                  <button
                    className="btn-primary-modern"
                    onClick={handleSendOtp}
                  >
                    Send OTP
                  </button>
                )}

                {otpSent && (
  <>
    <div className="otp-box-container">
      {otp.map((digit, index) => (
        <input
          key={index}
          id={`otp-${index}`}
          className={`otp-box ${otpVerified ? "otp-success" : ""}`}
          maxLength="1"
          value={digit}
          disabled={otpVerified}
          onChange={(e) =>
            handleOtpChange(e.target.value, index)
          }
          onKeyDown={(e) =>
            handleOtpKeyDown(e, index)
          }
        />
      ))}
    </div>

    {!otpVerified && (
      <>
        <button className="btn-primary-modern" onClick={handleVerifyOtp}>
          Verify OTP
        </button>

        {timer > 0 ? (
          <p>
            Resend OTP in <strong>{timer}s</strong>
          </p>
        ) : (
          <button className="btn-resend" onClick={handleSendOtp}>
            Resend OTP
          </button>
        )}
      </>
    )}
  </>
)}
</>
            )}

            <div className="edit-actions">
              <button
                className="btn-save action-btn"
                onClick={handleSave}
              >
                Save
              </button>

              <button
                className="btn-cancel action-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}