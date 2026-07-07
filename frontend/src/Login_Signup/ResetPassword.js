import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import "./Main_login_signup.css";

export default function ResetPassword() {
  const [resetEmail, setResetEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [linkSent, setLinkSent] = useState(false);
  const [otpGenerated, setOtpGenerated] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [otpVerified, setOtpVerified] = useState(false);
  const [resendTimer, setResendTimer] = useState(10);
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();

  const otpRefs = useRef([]);

  /* PASSWORD VALIDATION */

  const validatePassword = (password) => ({
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
  });

  const rules = validatePassword(newPassword || "");

  const isStrongPassword =
    rules.length && rules.upper && rules.lower && rules.number;

  const passwordsMatch =
    newPassword &&
    confirmNewPassword &&
    newPassword === confirmNewPassword;

  /* OTP LOGIC */

  const createOtp = () =>
    Math.floor(1000 + Math.random() * 9000).toString();

  const sendResetLink = () => {
    if (!resetEmail.trim()) {
      alert("Enter email");
      return;
    }
    setLinkSent(true);
  };

  const generateOtp = () => {
    const value = createOtp();

    setGeneratedOtp(value);
    setOtp(["", "", "", ""]);
    setOtpGenerated(true);
    setOtpVerified(false);
    setResendTimer(10);
    setShowPopup(true);

    setTimeout(() => {
      setOtp(value.split(""));
      otpRefs.current[3]?.focus();
    }, 2000);

    setTimeout(() => setShowPopup(false), 4000);
  };

  const verifyOtp = () => {
    if (otp.join("") === generatedOtp) {
      setOtpVerified(true);
    } else {
      alert("Invalid OTP ❌");
    }
  };

  const resendOtp = () => {
    if (otpVerified) return;
    generateOtp();
  };

  useEffect(() => {
    if (!otpGenerated || otpVerified || resendTimer === 0) return;

    const timer = setInterval(() => {
      setResendTimer((t) => t - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [otpGenerated, resendTimer, otpVerified]);

  /* SAVE PASSWORD */

  const handleSavePassword = () => {
    if (!isStrongPassword) {
      alert("Password does not meet requirements");
      return;
    }

    if (!passwordsMatch) {
      alert("Passwords do not match");
      return;
    }

    alert("Password reset successful 🎉");
    navigate("/login");
  };

  return (
    <div className="login-signup-page">
      <div className="container">
        <div className="card">
          <Header title="Reset Password" />

      {showPopup && (
        <div className="otp-popup">
          Your OTP is <strong>{generatedOtp}</strong>
        </div>
      )}

      <div className="input-wrapper">
        <input
          className="input"
          type="email"
          placeholder="Enter your email"
          value={resetEmail}
          onChange={(e) => setResetEmail(e.target.value)}
        />
      </div>

      {!linkSent && (
        <button className="btn btn-primary" onClick={sendResetLink}>
          Send Reset Password Link
        </button>
      )}

      {linkSent && !otpGenerated && (
        <button className="btn btn-warning" onClick={generateOtp}>
          Generate OTP
        </button>
      )}

      {otpGenerated && (
        <div className="otp-section">
          <div className="otp-inputs">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (otpRefs.current[i] = el)}
                value={digit}
                readOnly
                disabled={otpVerified}        // ✅ disabled after verify
                tabIndex={otpVerified ? -1 : 0} // ✅ removed from tab
                maxLength={1}
                className={`otp-box ${otpVerified ? "verified" : ""}`}
              />
            ))}
          </div>

          {!otpVerified && (
            <>
              <p className="otp-timer">
                {resendTimer > 0
                  ? `Resend OTP in ${resendTimer}s`
                  : "You can resend OTP"}
              </p>

              <button
                className="btn btn-primary"
                onClick={verifyOtp}
              >
                Verify OTP
              </button>

              <button
                className="btn btn-secondary"
                onClick={resendOtp}
                disabled={resendTimer > 0}
              >
                Resend OTP
              </button>
            </>
          )}
        </div>
      )}

      {otpVerified && (
        <>
          <div className="input-wrapper">
            <input
              type="password"
              className="input"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="password-rules center">
            <span className={rules.length ? "valid" : "invalid"}>8 chars</span> |{" "}
            <span className={rules.upper ? "valid" : "invalid"}>Uppercase</span> |{" "}
            <span className={rules.lower ? "valid" : "invalid"}>Lowercase</span> |{" "}
            <span className={rules.number ? "valid" : "invalid"}>Number</span>
          </div>

          <div className="input-wrapper">
            <input
              type="password"
              className="input"
              placeholder="Confirm Password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
          </div>

          {!passwordsMatch && confirmNewPassword && (
            <p className="password-error">Passwords do not match</p>
          )}

          <button
            className="btn btn-primary"
            onClick={handleSavePassword}
            disabled={!isStrongPassword || !passwordsMatch}
          >
            Save Password
          </button>
        </>
      )}

      <div className="back-login">
        <span>Back to</span>
        <button className="login-link" onClick={() => navigate("/login")}>
          Login
        </button>
      </div>
        </div>
      </div>
    </div>
  );
}