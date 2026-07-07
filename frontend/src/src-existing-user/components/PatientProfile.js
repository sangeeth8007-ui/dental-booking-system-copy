import React, { useState, useEffect } from "react";

export default function PatientProfile() {
  /* ================= SAVED DATA ================= */
  const [savedData, setSavedData] = useState({
    email: "ramesh@gmail.com",
    phone: "9876543210",
    address: "Chennai, Tamil Nadu",
  });

  const [formData, setFormData] = useState(savedData);
  const [isEditing, setIsEditing] = useState(false);

  /* ================= OTP STATES ================= */
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [timer, setTimer] = useState(30);

  const emailChanged = formData.email !== savedData.email;
  const phoneChanged = formData.phone !== savedData.phone;
  const otpRequired = emailChanged || phoneChanged;

  /* ================= INPUT HANDLER ================= */
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const num = value.replace(/\D/g, "");
      if (num.length > 10) return;
      setFormData({ ...formData, phone: num });
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  /* ================= GENERATE & SEND OTP ================= */
  const generateOtp = () => {
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(newOtp);
    setOtp(["", "", "", ""]);
    setOtpSent(true);
    setOtpVerified(false);
    setTimer(30);

    alert(`Your OTP is ${newOtp}`);
  };

  /* ================= OTP TIMER ================= */
  useEffect(() => {
    let interval;
    if (otpSent && timer > 0 && !otpVerified) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, timer, otpVerified]);

  /* ================= OTP INPUT ================= */
  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  /* ================= VERIFY OTP ================= */
  const handleVerifyOtp = () => {
    if (otp.join("") === generatedOtp) {
      setOtpVerified(true);
      alert("OTP verified successfully");
    } else {
      alert("Invalid OTP");
    }
  };

  /* ================= SAVE ================= */
  const handleSave = () => {
    if (otpRequired && !otpVerified) {
      alert("Please verify OTP first");
      return;
    }

    setSavedData(formData);
    setIsEditing(false);
    setOtpSent(false);
    setOtpVerified(false);
  };

  /* ================= CANCEL ================= */
  const handleCancel = () => {
    setFormData(savedData);
    setIsEditing(false);
    setOtpSent(false);
    setOtpVerified(false);
  };

  return (
    <div className="details-card">
      <div className="section-header">
        <h2>Profile</h2>
        <p>Manage your personal information securely</p>
      </div>

      {/* ================= PROFILE FIELDS ================= */}
      <div className="profile-horizontal">
        <div className="profile-field">
          <label className="profile-label">Email</label>
          <input
            className="profile-input"
            name="email"
            value={formData.email}
            placeholder="Enter email"
            onChange={handleChange}
            disabled={!isEditing}
          />
        </div>

        <div className="profile-field">
          <label className="profile-label">Phone Number</label>
          <input
            className="profile-input"
            name="phone"
            value={formData.phone}
            placeholder="Enter phone"
            onChange={handleChange}
            disabled={!isEditing}
          />
        </div>

        <div className="profile-field">
          <label className="profile-label">Address</label>
          <input
            className="profile-input"
            name="address"
            value={formData.address}
            placeholder="Enter address"
            onChange={handleChange}
            disabled={!isEditing}
          />
        </div>
      </div>

      {/* ================= OTP SECTION ================= */}
      {isEditing && otpRequired && (
        <div style={{ marginTop: "22px" }}>
          {!otpSent ? (
            <button className="btn-primary-modern" onClick={generateOtp}>
              Send OTP
            </button>
          ) : (
            <>
              <div className="otp-box-container">
                {otp.map((d, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    className={`otp-box ${
                      otpVerified ? "otp-success" : ""
                    }`}
                    maxLength="1"
                    value={d}
                    disabled={otpVerified}
                    onChange={(e) =>
                      handleOtpChange(e.target.value, i)
                    }
                  />
                ))}
              </div>

              {!otpVerified && (
                <div style={{ marginTop: "14px" }}>
                  <button
                    className="btn-primary-modern"
                    onClick={handleVerifyOtp}
                  >
                    Verify OTP
                  </button>

                  {timer > 0 ? (
                    <p style={{ marginTop: "10px" }}>
                      Resend OTP in {timer}s
                    </p>
                  ) : (
                    <button className="resend-otp" onClick={generateOtp}>
  Resend OTP
</button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ================= ACTION BUTTONS ================= */}
      <div className="profile-actions">
        {!isEditing ? (
          <button
            className="btn-small"
            onClick={() => setIsEditing(true)}
          >
            Edit
          </button>
        ) : (
          <>
            <button className="btn-save" onClick={handleSave}>
              Save
            </button>
            <button
              className="btn-cancel"
              style={{ marginLeft: "12px" }}
              onClick={handleCancel}
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}