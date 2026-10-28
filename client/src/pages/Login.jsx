
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaGoogle,
  FaPhoneAlt,
  FaArrowLeft,
  FaHome,
  FaPaintBrush,
  FaUser,
  FaMapMarkerAlt,
} from "react-icons/fa";
import "./Login.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const initialPainterForm = {
  name: "",
  phone: "",
  email: "",
  password: "",
  address: "",
  specialization: "",
};

function Login() {
  const navigate = useNavigate();

  const [loginType, setLoginType] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [view, setView] = useState("login");

  const [formData, setFormData] = useState({
    phone: "",
    otp: "",
    email: "",
    password: "",
    remember: false,
  });

  const [painterForm, setPainterForm] = useState(initialPainterForm);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const handlePainterChange = (e) => {
    const { name, value } = e.target;

    setPainterForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const clearPreviousAuth = () => {
    const keys = [
      "customerToken", "customerLoggedIn", "customerId",
      "customerName", "customerEmail", "customerPhone", "customerRole",
      "adminToken", "adminRole", "adminLoggedIn", "adminEmail",
      "homgo_admin_token", "admin_token", "token", "accessToken",
      "access_token", "painterToken", "painterRole",
      "painterLoggedIn", "painterId", "painterName",
      "painterEmail", "painterPhone",
    ];

    [localStorage, sessionStorage].forEach((storage) => {
      keys.forEach((key) => storage.removeItem(key));
    });
  };

  const saveAuth = (storage, data, role) => {
    clearPreviousAuth();

    const account = data.user || data.admin || data.painter || {};

    if (role === "admin") {
      storage.setItem("adminToken", data.token);
      storage.setItem("adminRole", "admin");
      storage.setItem("adminLoggedIn", "true");
      storage.setItem(
        "adminEmail",
        account.email || formData.email.trim().toLowerCase()
      );
      return;
    }

    if (role === "painter") {
      storage.setItem("painterToken", data.token);
      storage.setItem("painterRole", "painter");
      storage.setItem("painterLoggedIn", "true");
      storage.setItem("painterId", account.id || account._id || "");
      storage.setItem("painterName", account.name || "");
      storage.setItem(
        "painterEmail",
        account.email || formData.email.trim().toLowerCase()
      );
      storage.setItem("painterPhone", account.phone || "");
      return;
    }

    storage.setItem("customerToken", data.token);
    storage.setItem("customerLoggedIn", "true");
    storage.setItem("customerId", account.id || account._id || "");
    storage.setItem("customerName", account.fullName || account.name || "");
    storage.setItem(
      "customerEmail",
      account.email || formData.email.trim().toLowerCase()
    );
    storage.setItem("customerPhone", account.phone || "");
    storage.setItem("customerRole", account.role || "customer");
  };

  // Register a painter using the existing backend endpoint.
  const handlePainterRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      ...painterForm,
      name: painterForm.name.trim(),
      phone: painterForm.phone.trim(),
      email: painterForm.email.trim().toLowerCase(),
      address: painterForm.address.trim(),
      specialization: painterForm.specialization.trim(),
    };

    if (
      !payload.name ||
      !payload.phone ||
      !payload.email ||
      !payload.password ||
      !payload.address
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (payload.name.length < 3) {
      setError("Name must contain at least 3 characters.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(payload.phone)) {
      setError("Enter a valid 10-digit Indian phone number.");
      return;
    }

    if (payload.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/painters/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Painter registration failed.");
        return;
      }

      setPainterForm(initialPainterForm);
      setFormData((prev) => ({
        ...prev,
        email: payload.email,
        password: "",
      }));

      setView("login");
      setLoginType("password");
      setSuccess(
        data.message ||
          "Registration submitted. You can log in after Admin approval."
      );
    } catch (err) {
      console.error("Painter registration error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async () => {
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const storage = formData.remember ? localStorage : sessionStorage;

    const attemptLogin = async (endpoint) => {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      let data = {};

      try {
        data = await response.json();
      } catch {
        // Handle non-JSON responses below.
      }

      return { response, data };
    };

    try {
      // 1. Customer login
      let customerResult;

      try {
        customerResult = await attemptLogin("/users/login");
      } catch {
        setError("Unable to connect to the server. Check your backend.");
        return;
      }

      const { response: customerResponse, data: customerData } =
        customerResult;

      if (customerResponse.ok && customerData.success && customerData.token) {
        const role = String(
          customerData.user?.role || "customer"
        ).toLowerCase();

        if (role === "admin") {
          saveAuth(storage, customerData, "admin");
          navigate("/admin/dashboard", { replace: true });
          return;
        }

        if (role !== "customer") {
          setError("This account has an unsupported login role.");
          return;
        }

        saveAuth(storage, customerData, "customer");
        navigate("/", { replace: true });
        return;
      }

      // 2. Painter login
      let painterResult;

      try {
        painterResult = await attemptLogin("/painters/login");
      } catch {
        setError("Unable to connect to the server. Check your backend.");
        return;
      }

      const { response: painterResponse, data: painterData } = painterResult;

      if (painterResponse.ok && painterData.success && painterData.token) {
        saveAuth(storage, painterData, "painter");
        navigate("/painter/dashboard", { replace: true });
        return;
      }

      // 3. Admin login
      let adminResult;

      try {
        adminResult = await attemptLogin("/admin/login");
      } catch {
        setError("Unable to connect to the server. Please try again.");
        return;
      }

      const { response: adminResponse, data: adminData } = adminResult;

      if (adminResponse.ok && adminData.success && adminData.token) {
        if (
          adminData.admin?.role &&
          String(adminData.admin.role).toLowerCase() !== "admin"
        ) {
          setError("This account does not have administrator access.");
          return;
        }

        saveAuth(storage, adminData, "admin");
        navigate("/admin/dashboard", { replace: true });
        return;
      }

      // Show useful approval/account errors instead of a generic message
      // when an endpoint provides one.
      const messages = [
        painterData?.message,
        customerData?.message,
        adminData?.message,
      ].filter(Boolean);

      const usefulMessage = messages.find(
        (message) =>
          !/invalid email or password/i.test(message) &&
          !/invalid admin email or password/i.test(message)
      );

      setError(
        usefulMessage ||
          "Invalid email or password. Please check your credentials."
      );
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (loginType === "otp") {
      setError("OTP login is not connected yet. Please use Password Login.");
      return;
    }

    await handlePasswordLogin();
  };

  const openPainterRegistration = () => {
    setView("registerPainter");
    setError("");
    setSuccess("");
  };

  const openLogin = () => {
    setView("login");
    setError("");
    setSuccess("");
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-overlay"></div>

        <div className="login-left-content">
          <h1>
            Hom<span>Go</span>
          </h1>

          <h2>
            {view === "registerPainter" ? "Join HomGo" : "Welcome Back"}
          </h2>

          <p>
            India's trusted premium home painting platform. Book verified
            painters, get free inspections, transparent quotations and
            premium quality finishes.
          </p>

          <div className="login-features">
            <div className="feature">✓ Verified Professionals</div>
            <div className="feature">✓ Free Site Inspection</div>
            <div className="feature">✓ Premium Paint Brands</div>
            <div className="feature">✓ Transparent Pricing</div>
            <div className="feature">✓ 100% Satisfaction</div>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <button
            type="button"
            className="back-home-btn"
            onClick={() => navigate("/")}
            aria-label="Go back to home page"
          >
            <FaArrowLeft />
            <FaHome />
            <span>Back to Home</span>
          </button>

          <h2>
            {view === "registerPainter"
              ? "Create Painter Account"
              : "Welcome Back 👋"}
          </h2>

          <p>
            {view === "registerPainter"
              ? "Register to join the HomGo painter network."
              : "Login to continue to HomGo."}
          </p>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="login-success" role="status">
              {success}
            </div>
          )}

          {view === "registerPainter" ? (
            <form onSubmit={handlePainterRegister}>
              <div className="input-group">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={painterForm.name}
                  onChange={handlePainterChange}
                  minLength={3}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="input-group">
                <FaPhoneAlt className="input-icon" />
                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit Phone Number"
                  value={painterForm.phone}
                  onChange={handlePainterChange}
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                  autoComplete="tel"
                  required
                />
              </div>

              <div className="input-group">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={painterForm.email}
                  onChange={handlePainterChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="input-group">
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create Password (minimum 6 characters)"
                  value={painterForm.password}
                  onChange={handlePainterChange}
                  minLength={6}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="eye-btn"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              <div className="input-group">
                <FaMapMarkerAlt className="input-icon" />
                <input
                  type="text"
                  name="address"
                  placeholder="Full Address"
                  value={painterForm.address}
                  onChange={handlePainterChange}
                  autoComplete="street-address"
                  required
                />
              </div>

              <div className="input-group">
                <FaPaintBrush className="input-icon" />
                <input
                  type="text"
                  name="specialization"
                  placeholder="Specialization (e.g. Interior Painting)"
                  value={painterForm.specialization}
                  onChange={handlePainterChange}
                />
              </div>

              <button
                className="login-btn-main"
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Painter Account"}
              </button>

              <div className="register-link">
                Already registered?{" "}
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={openLogin}
                >
                  Back to Login
                </button>
              </div>

              <p className="approval-note">
                Your account must be approved by HomGo Admin before you can
                log in.
              </p>
            </form>
          ) : (
            <>
              <div className="login-switch">
                <button
                  type="button"
                  className={
                    loginType === "otp" ? "switch-btn active" : "switch-btn"
                  }
                  onClick={() => {
                    setLoginType("otp");
                    setError("");
                    setSuccess("");
                  }}
                >
                  OTP Login
                </button>

                <button
                  type="button"
                  className={
                    loginType === "password"
                      ? "switch-btn active"
                      : "switch-btn"
                  }
                  onClick={() => {
                    setLoginType("password");
                    setError("");
                    setSuccess("");
                  }}
                >
                  Password Login
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {loginType === "otp" ? (
                  <>
                    <div className="input-group">
                      <FaPhoneAlt className="input-icon" />
                      <input
                        type="tel"
                        name="phone"
                        placeholder="Phone Number"
                        value={formData.phone}
                        onChange={handleChange}
                        autoComplete="tel"
                        inputMode="tel"
                        required
                      />
                    </div>

                    <button
                      type="button"
                      className="send-otp-btn"
                      onClick={() =>
                        setError(
                          "OTP service is not connected yet. Please use Password Login."
                        )
                      }
                    >
                      Send OTP
                    </button>

                    <div className="input-group">
                      <input
                        type="text"
                        name="otp"
                        placeholder="Enter 6 Digit OTP"
                        value={formData.otp}
                        onChange={handleChange}
                        inputMode="numeric"
                        maxLength={6}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="input-group">
                      <FaEnvelope className="input-icon" />
                      <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="username"
                        required
                      />
                    </div>

                    <div className="input-group">
                      <FaLock className="input-icon" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="current-password"
                        required
                      />

                      <button
                        type="button"
                        className="eye-btn"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>

                    <div className="login-options">
                      <label>
                        <input
                          type="checkbox"
                          name="remember"
                          checked={formData.remember}
                          onChange={handleChange}
                        />
                        Remember Me
                      </label>

                      <Link to="/forgot-password">Forgot Password?</Link>
                    </div>
                  </>
                )}

                <button
                  className="login-btn-main"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Logging in..."
                    : loginType === "otp"
                      ? "Verify & Login"
                      : "Login"}
                </button>

                <div className="divider">
                  <span>OR</span>
                </div>

                <button
                  type="button"
                  className="google-btn"
                  onClick={() =>
                    setError(
                      "Google login is not connected yet. Please use Password Login."
                    )
                  }
                >
                  <FaGoogle />
                  Continue with Google
                </button>

                <div className="register-link">
                  Don't have a customer account?{" "}
                  <Link to="/register">Create Account</Link>
                </div>

                <div className="register-link">
                  Are you a painter?{" "}
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={openPainterRegistration}
                  >
                    Create Painter Account
                  </button>
                </div>
              </form>
            </>
          )}

          <div className="login-footer">
            By continuing you agree to our{" "}
            <Link to="/terms">Terms &amp; Conditions</Link> and{" "}
            <Link to="/privacy">Privacy Policy</Link>.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
