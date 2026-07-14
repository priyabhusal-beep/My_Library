import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/api";

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await API.post("/password/send-otp", { email });
      setMessage(res.data.message);
      setStep(2);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to send OTP");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await API.post("/password/reset", {
        email,
        otp,
        newPassword,
      });

      setMessage(res.data.message);
      setOtp("");
      setNewPassword("");
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <h2>📖 MyLibrary</h2>
        <h1>Reset Your Password</h1>
        <p>Enter your registered email, receive OTP, and reset your password.</p>
      </div>

      <div className="login-right">
        <form
          className="login-card"
          onSubmit={step === 1 ? handleSendOtp : handleResetPassword}
        >
          <h1>Forgot Password?</h1>
          <p>
            {step === 1
              ? "Enter your registered email."
              : "Enter the OTP sent to your email."}
          </p>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={step === 2}
            required
          />

          {step === 2 && (
            <>
              <label>OTP</label>
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />

              <label>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </>
          )}

          <button type="submit">
            {step === 1 ? "Send OTP" : "Reset Password"}
          </button>

          {message && <p className="auth-message">{message}</p>}

          <p>
            Remember password? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;