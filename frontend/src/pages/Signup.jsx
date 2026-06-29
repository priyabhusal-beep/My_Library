import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../api/api";
import "../styles/auth.css";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({
      full_name: "",
      email: "",
      phone: "",
      address: "",
      password: "",
      confirmPassword: "",
    });
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await authAPI.register({
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        password: form.password,
        confirm_password: form.confirmPassword,
      });

      alert("Account created successfully. Please login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="brand">📖 MyLibrary</div>

        <div className="left-content">
          <h1>
            Your Gateway to <br />
            <span>Unlimited Knowledge.</span>
          </h1>

          <p>
            Search books, borrow resources, manage your reading journey, and
            access knowledge anytime.
          </p>

          <div className="feature-box">🔍 Explore Thousands of Books</div>
          <div className="feature-box">🔁 Easy Borrow & Return</div>
          <div className="feature-box">⭐ Personalized Recommendations</div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card register-card">
          <h2>Create Your Library Account</h2>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleRegister} autoComplete="off">
            <label>Full Name</label>
            <input
              type="text"
              name="full_name"
              placeholder="Enter your full name"
              value={form.full_name}
              onChange={handleChange}
              autoComplete="off"
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="john@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="new-email"
              required
            />

            <label>Phone Number</label>
            <input
              type="text"
              name="phone"
              placeholder="+977 98XXXXXXXX"
              value={form.phone}
              onChange={handleChange}
              autoComplete="off"
              required
            />

            <label>Address</label>
            <input
              type="text"
              name="address"
              placeholder="Street name, city"
              value={form.address}
              onChange={handleChange}
              autoComplete="off"
            />

            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <label className="remember">
              <input type="checkbox" required />
              I agree to Terms & Conditions
            </label>

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="divider">Or</div>

          <button className="google-btn" type="button">
            G Continue with Google
          </button>

          <p className="signup-link">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;