import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../api/api";

import "../styles/auth.css";

const ADMIN_EMAIL = "admin@mylibrary.com";
const ADMIN_PASSWORD = "admin123";

const Login = ({ setToken }) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({
      email: "",
      password: "",
    });
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (
  form.email === ADMIN_EMAIL &&
  form.password === ADMIN_PASSWORD
) {
  try {
    setLoading(true);

    const response = await authAPI.adminLogin({
      email: form.email,
      password: form.password,
    });

    const token = response.data?.token;
    const adminUser = response.data?.user;

    if (!token || !adminUser) {
      setError("Invalid admin login response.");
      return;
    }

    setToken(token, adminUser);

    navigate("/admin", {
      replace: true,
    });

    return;
  } catch (error) {
    setError(
      error.response?.data?.error ||
        "Admin login failed."
    );

    return;
  } finally {
    setLoading(false);
  }
}

    try {
      setLoading(true);

      const res = await authAPI.login({
        email: form.email,
        password: form.password,
      });

      const token = res.data?.token;
      const user = res.data?.user;

      if (!token || !user) {
        setError("Invalid login response.");
        return;
      }

      const userData = {
        ...user,
        role: user.role || "student",
      };

      setToken(token, userData);
      navigate(userData.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed.");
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
        <div className="login-card">
          <h2>Welcome Back 👋</h2>
          <p>Sign in to continue your reading journey.</p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleLogin} autoComplete="off">
            <label>Email or Phone Number</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email or phone number"
              value={form.email}
              onChange={handleChange}
              autoComplete="off"
              required
            />

            <div className="password-row">
              <label>Password</label>
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <label className="remember">
              <input type="checkbox" />
              Remember me for 30 days
            </label>

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="divider">Or continue with</div>

          <button className="google-btn" type="button">
            G Continue with Google
          </button>

          <p className="signup-link">
            Don’t have an account? <Link to="/signup">Register Now</Link>
          </p>

          <div className="admin-note">
            Admin: admin@mylibrary.com / admin123
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;