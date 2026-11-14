
import API_URL from "../../config/api";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaShieldAlt,
} from "react-icons/fa";

import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (error) {
      setError("");
    }
  };

  // ==========================================
  // ADMIN LOGIN
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/admin/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      // ==========================================
      // LOGIN FAILED
      // ==========================================

      if (
        !response.ok ||
        !data.success ||
        !data.token ||
        !data.admin
      ) {
        setError(
          data.message || "Invalid admin email or password"
        );
        return;
      }

      // ==========================================
      // VALIDATE ADMIN ROLE
      // ==========================================

      if (data.admin.role !== "admin") {
        setError("You are not authorized to access the admin portal.");
        return;
      }

      // ==========================================
      // CLEAR PREVIOUS AUTHENTICATION DATA
      // ==========================================

      const authKeys = [
        "adminToken",
        "adminLoggedIn",
        "adminEmail",
        "adminRole",
      ];

      authKeys.forEach((key) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });

      // ==========================================
      // STORE JWT AND ADMIN DETAILS
      // ==========================================

      const storage = formData.remember
        ? localStorage
        : sessionStorage;

      storage.setItem("adminToken", data.token);
      storage.setItem("adminLoggedIn", "true");
      storage.setItem("adminEmail", data.admin.email);
      storage.setItem("adminRole", data.admin.role);

      // ==========================================
      // GO TO ADMIN DASHBOARD
      // ==========================================

      navigate("/admin/dashboard", { replace: true });

    } catch (err) {
      console.error("Admin login error:", err);

      setError(
        "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">

      {/* LEFT SECTION */}

      <div className="admin-left">
        <div className="admin-overlay"></div>

        <div className="admin-left-content">

          <div className="admin-badge">
            <FaShieldAlt />
            <span>ADMIN PORTAL</span>
          </div>

          <h1>
            Hom<span>Go</span>
          </h1>

          <h2>Secure Administration Portal</h2>

          <p>
            Access the HomGo administration dashboard
            to manage bookings, enquiries, customers,
            employees, services and business operations
            securely.
          </p>

          <div className="admin-features">
            <div className="feature">✓ Dashboard Access</div>
            <div className="feature">✓ Booking Management</div>
            <div className="feature">✓ Customer Management</div>
            <div className="feature">✓ Employee Management</div>
            <div className="feature">✓ Secure Authentication</div>
            <div className="feature">✓ Business Analytics</div>
          </div>

        </div>
      </div>

      {/* RIGHT SECTION */}

      <div className="admin-right">

        <div className="admin-card">

          <div className="admin-icon">
            <FaShieldAlt />
          </div>

          <h2>Admin Login</h2>

          <p>
            Login to continue to the HomGo Admin Dashboard.
          </p>

          {/* ERROR MESSAGE */}

          {error && (
            <div
              className="admin-login-error"
              role="alert"
              style={{
                marginBottom: "18px",
                padding: "12px 15px",
                borderRadius: "8px",
                background: "#fff1f1",
                color: "#d32f2f",
                border: "1px solid #ffcaca",
                fontSize: "14px",
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* EMAIL */}

            <div className="input-group">
              <FaEnvelope className="input-icon" />

              <input
                type="email"
                name="email"
                placeholder="Admin Email Address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="username"
                required
                disabled={loading}
              />
            </div>

            {/* PASSWORD */}

            <div className="input-group">
              <FaLock className="input-icon" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Admin Password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
                disabled={loading}
              />

              <button
                type="button"
                className="eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                disabled={loading}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* LOGIN OPTIONS */}

            <div className="login-options">
              <label>
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                  disabled={loading}
                />
                Remember Me
              </label>

              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              className="admin-login-btn"
              disabled={loading}
            >
              {loading
                ? "Logging in..."
                : "Login to Dashboard"}
            </button>

            <div className="divider">
              <span>Secure Administrator Access</span>
            </div>

            <div className="admin-info">
              <FaShieldAlt />

              <span>
                Only authorized HomGo administrators
                can access this portal.
              </span>
            </div>

          </form>

          {/* FOOTER */}

          <div className="admin-footer">
            © {new Date().getFullYear()} HomGo Admin Portal
            <br />
            Unauthorized access is prohibited.
          </div>

        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
5