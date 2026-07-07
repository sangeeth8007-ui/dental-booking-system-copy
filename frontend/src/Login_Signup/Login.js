import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import { loginUser } from "./Main_login_signup";
import "./Main_login_signup.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await loginUser(email, password);
    setLoading(false);

    if (!result.success) {
      setError(result.message || "Invalid credentials");
      return;
    }

    const { token, user } = result;

    // Store token and user info
    localStorage.setItem("authToken", token);
    localStorage.setItem("userRole", user.role);
    localStorage.setItem("userId", String(user.id));
    localStorage.setItem("userName", user.name || "");

    if (user.role === "doctor") {
      localStorage.setItem("doctorId", String(user.doctor_id || ""));
      localStorage.setItem("doctorName", user.name || "");
      window.location.replace("/doctor-dashboard");
    } else if (user.role === "hod") {
      window.location.replace("/hod-dashboard");
    } else if (user.role === "patient") {
      localStorage.setItem("patientId", String(user.patient_id || ""));
      navigate("/personal-info");
    }
  };

  return (
    <div className="login-signup-page">
      <div className="container">
        <div className="card">
          <Header title="Login" />

          <form onSubmit={handleSubmit}>
            <div className="input-wrapper">
              <input
                type="email"
                placeholder="Enter Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                required
              />
            </div>

            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                required
              />
              <span
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </span>
            </div>

            {error && <p className="password-hint" style={{ color: "red" }}>{error}</p>}

            <p className="forget" onClick={() => navigate("/reset-password")}>
              Forgot Password?
            </p>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Logging in..." : "LOGIN"}
            </button>

            <p className="switch-text">
              Don't have an account?{" "}
              <span onClick={() => navigate("/signup")}>Sign Up</span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
