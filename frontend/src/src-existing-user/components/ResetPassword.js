import React, { useState, useEffect, useRef } from "react";
import "./ResetPassword.css";
import logo from "../assets/logo2.png"; 

export default function ResetPassword({
  resetEmail,
  setResetEmail,
  newPassword,
  setNewPassword,
  confirmNewPassword,
  setConfirmNewPassword,
  setView,
}) {
  const [otpGenerated, setOtpGenerated] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [otpVerified, setOtpVerified] = useState(false);
  const [timer, setTimer] = useState(10);

  const inputsRef = useRef([]);

  /* ================= OTP ================= */
  const generateOtp = () => {
    const value = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(value);
    setOtp(value.split(""));
    setOtpGenerated(true);
    setTimer(10);
    alert("Your OTP is: " + value);
  };

  const verifyOtp = () => {
    if (otp.join("") === generatedOtp) {
      setOtpVerified(true);
      alert("OTP Verified ✅");
    } else {
      alert("Wrong OTP ❌");
    }
  };

  /* ================= TIMER ================= */
  useEffect(() => {
    if (!otpGenerated || otpVerified || timer === 0) return;

    const t = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(t);
  }, [otpGenerated, timer, otpVerified]);

  /* ================= PASSWORD ================= */
  const handleSave = () => {
    if (newPassword !== confirmNewPassword) {
      alert("Password mismatch");
      return;
    }

    alert("Password Reset Success ✅");
    setView("login");
  };

  return (
    <div className="reset-container">
      <div className="reset-card">

        {/* LOGO */}
        <img src={logo} alt="logo" className="logo" />

        <h2>Reset Password</h2>

        {/* EMAIL */}
        <input
          className="input"
          placeholder="Enter your email"
          value={resetEmail}
          onChange={(e) => setResetEmail(e.target.value)}
        />

        {/* STEP 1 */}
        {!otpGenerated && (
          <button className="btn primary" onClick={generateOtp}>
            Send Reset Password Link
          </button>
        )}

        {/* STEP 2 OTP */}
        {otpGenerated && (
          <>
            <p>Your OTP is <b>{generatedOtp}</b></p>

            <div className="otp-box-container">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputsRef.current[i] = el)}
                  value={digit}
                  readOnly
                  className="otp-box"
                />
              ))}
            </div>

            {!otpVerified && (
              <p>Resend OTP in {timer}s</p>
            )}

            <button
              className="btn primary"
              onClick={verifyOtp}
              disabled={otpVerified}
            >
              Verify OTP
            </button>

            <button
              className="btn secondary"
              disabled={timer > 0}
              onClick={generateOtp}
            >
              Resend OTP
            </button>
          </>
        )}

        {/* STEP 3 PASSWORD */}
        {otpVerified && (
          <>
            <input
              type="password"
              className="input"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <p className="rules">
              8 chars | Uppercase | Lowercase | Number
            </p>

            <input
              type="password"
              className="input"
              placeholder="Confirm Password"
              value={confirmNewPassword}
              onChange={(e) =>
                setConfirmNewPassword(e.target.value)
              }
            />

            <button className="btn primary" onClick={handleSave}>
              Save Password
            </button>
          </>
        )}

        {/* BACK */}
        <p className="back">
          Back to <span onClick={() => setView("login")}>Login</span>
        </p>

      </div>
    </div>
  );
}