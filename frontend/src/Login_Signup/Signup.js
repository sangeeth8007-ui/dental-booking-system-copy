import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import { registerPatient, checkEmailExists } from "./Main_login_signup";
import "./Main_login_signup.css";

export default function Signup() {
  const [signupData, setSignupData] = useState({});
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const navigate = useNavigate();
  const [shake, setShake] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // ✅ Resend OTP states
  const [resendTimer, setResendTimer] = useState(10);
  const [canResend, setCanResend] = useState(false);

  const passwordRef = useRef(null);
  const otpRefs = useRef([]);

  /* PASSWORD RULES */

  const password = signupData.password || "";

  const passwordRules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
  };

  const isStrongPassword =
    passwordRules.length &&
    passwordRules.upper &&
    passwordRules.lower &&
    passwordRules.number;

  /* OTP LOGIC */

  const canGenerateOtp =
    signupData.firstName &&
    signupData.phone &&
    signupData.email;

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => {
      setShake(false);
      setOtp(["", "", "", ""]);
      otpRefs.current[0]?.focus();
    }, 500);
  };

  const startResendTimer = () => {
    setCanResend(false);
    setResendTimer(10);
  };

  useEffect(() => {
    if (!otpSent || canResend) return;

    const timer = setInterval(() => {
      setResendTimer((prev) => {
        if (prev === 1) {
          clearInterval(timer);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [otpSent, canResend]);

  const sendOtp = () => {
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    alert(`Otp for ${signupData.firstName} is ${newOtp}`)
    setGeneratedOtp(newOtp);
    setOtp(newOtp.split("")); // ✅ auto-fill new OTP
    setOtpVerified(false);
    setOtpSent(true);

    startResendTimer();

    setShowOtpPopup(true);
    setTimeout(() => setShowOtpPopup(false), 4000);

    setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 100);
  };

  const generateOtp = () => {
    if (!canGenerateOtp || otpSent) return;
    sendOtp();
  };

  const resendOtp = () => {
    if (!canResend) return;
    sendOtp();
  };

  const handleOtpChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const verifyOtp = () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length < 4) {
      alert("Enter complete OTP");
      return;
    }

    setVerifying(true);

    setTimeout(() => {
      setVerifying(false);

      if (enteredOtp === generatedOtp) {
        setOtpVerified(true);

        setTimeout(() => {
          passwordRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 200);
      } else {
        triggerShake();
      }
    }, 600);
  };

  /* SIGNUP */

  const handleSignup = async () => {
    if (!otpVerified) {
      alert("Verify OTP first");
      return;
    }

    if (!isStrongPassword) {
      alert("Follow the instructions for password entering");
      return;
    }

    if (signupData.password !== signupData.confirmPassword) {
      alert("Passwords mismatch");
      return;
    }

    const emailExists = await checkEmailExists(signupData.email);
    if (emailExists) {
      alert("Email already exists");
      return;
    }

    const result = await registerPatient({
      firstName: signupData.firstName,
      lastName: signupData.lastName || "",
      phone: signupData.phone,
      email: signupData.email,
      password: signupData.password,
    });

    if (result.success) {
      alert("Signup successful 🎉");
      setSignupData({});
      navigate("/login");
    } else {
      alert("Signup failed: " + result.error);
    }
  };

  return (
    <div className="login-signup-page mt-5">
      <div className="container">
        <div className="card">
          {showOtpPopup && (
            <div className="otp-popup">
              OTP Generated: <b>{generatedOtp}</b>
            </div>
          )}

          <Header title="Sign Up" />

      {/* First Name */}
      <div className="input-wrapper">
        <input
          className="input"
          placeholder="First Name *"
          value={signupData.firstName || ""}
          onChange={(e) =>
            setSignupData({ ...signupData, firstName: e.target.value })
          }
        />
      </div>

      {/* Last Name */}
      <div className="input-wrapper">
        <input
          className="input"
          placeholder="Last Name (Optional)"
          value={signupData.lastName || ""}
          onChange={(e) =>
            setSignupData({ ...signupData, lastName: e.target.value })
          }
        />
      </div>

      {/* Phone */}
      <div className="input-wrapper">
        <input
          className="input"
          placeholder="Phone number *"
          value={signupData.phone || ""}
          onChange={(e) =>
            setSignupData({ ...signupData, phone: e.target.value })
          }
        />
      </div>

      {/* Email */}
      <div className="input-wrapper">
        <input
          className="input"
          placeholder="E-mail ID *"
          value={signupData.email || ""}
          onChange={(e) =>
            setSignupData({ ...signupData, email: e.target.value })
          }
        />
      </div>

      <button
        className="btn btn-warning"
        onClick={generateOtp}
        disabled={!canGenerateOtp || otpSent}
      >
        Generate OTP
      </button>

      {/* OTP SECTION */}
      {otpSent && (
        <div className="otp-section">
          <div className={`otp-inputs ${shake ? "shake" : ""}`}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (otpRefs.current[i] = el)}
                value={digit}
                maxLength="1"
                onChange={(e) => handleOtpChange(e.target.value, i)}
                className={`otp-box ${otpVerified ? "verified" : ""}`}
              />
            ))}
          </div>

          {verifying && <p>Verifying OTP...</p>}

          {!otpVerified && (
            <>
              <button className="btn btn-primary" onClick={verifyOtp}>
                Verify OTP
              </button>

              <button
                className="btn btn-link"
                onClick={resendOtp}
                disabled={!canResend}
                style={{ marginTop: "8px" }}
              >
                {canResend
                  ? "Resend OTP"
                  : `Resend OTP in ${resendTimer}s`}
              </button>
            </>
          )}
        </div>
      )}

      {/* PASSWORD SECTION */}
      {otpVerified && (
        <>
          <div className="input-wrapper">
            <input
              ref={passwordRef}
              type="password"
              className="input"
              placeholder="Enter your password *"
              value={signupData.password || ""}
              onChange={(e) =>
                setSignupData({ ...signupData, password: e.target.value })
              }
            />
          </div>

          <div className="password-rules">
            <span className={passwordRules.length ? "valid" : "invalid"}>
              8 chars
            </span>{" "}
            |{" "}
            <span className={passwordRules.upper ? "valid" : "invalid"}>
              Uppercase
            </span>{" "}
            |{" "}
            <span className={passwordRules.lower ? "valid" : "invalid"}>
              Lowercase
            </span>{" "}
            |{" "}
            <span className={passwordRules.number ? "valid" : "invalid"}>
              Number
            </span>
          </div>

          <div className="input-wrapper">
            <input
              type="password"
              className="input"
              placeholder="Confirm password *"
              value={signupData.confirmPassword || ""}
              onChange={(e) =>
                setSignupData({
                  ...signupData,
                  confirmPassword: e.target.value,
                })
              }
            />
          </div>
        </>
      )}

            <button className="btn btn-primary" onClick={handleSignup} disabled={!otpVerified} >
                Sign Up
            </button>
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