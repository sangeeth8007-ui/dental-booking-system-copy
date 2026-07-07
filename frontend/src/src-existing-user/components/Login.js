import React, { useState } from "react";
import "./Login.css";
import logo from "../assets/logo2.png";

export default function Login({
  email,
  setEmail,
  password,
  setPassword,
  setView, 
}) {
  const [showPassword, setShowPassword] = useState(false);

  const validatePassword = (password) => {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password)
    );
  };

  const isValidPassword = validatePassword(password || "");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email) {
      alert("Enter email");
      return;
    }

    if (!isValidPassword) {
      alert("Invalid password format");
      return;
    }

    // 🔥 MAIN FIX
    setView("dashboard");
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <img src={logo} alt="logo" className="login-logo" />

        <h2>Sign in</h2>

        <form onSubmit={handleSubmit}>

          <input
            type="email"
            placeholder="Enter Your Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login-input"
            required
          />

          <div className="password-box">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
              required
            />
            <span
              className="show-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          <p className="forgot" onClick={() => setView("reset")}>
            Forgot Password?
          </p>

          <button
            type="submit"
            className="login-btn"
            disabled={!isValidPassword}
          >
            LOGIN
          </button>

          
        </form>
      </div>
    </div>
  );
}