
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
} from "react-icons/fa";

import LegalModal from "../components/LegalModal";
import API_URL from "../config/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [loginType, setLoginType] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [profileMode, setProfileMode] = useState(false);
  const [profileToken, setProfileToken] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [error, setError] = useState("");

  const [legalType, setLegalType] = useState(null);
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  const [formData, setFormData] = useState({
    phone: "",
    otp: "",
    email: "",
    password: "",
    remember: false,
  });

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const clearPreviousAuth = () => {
    const keys = [
      "customerToken",
      "customerLoggedIn",
      "customerId",
      "customerName",
      "customerEmail",
      "customerPhone",
      "customerRole",

      "adminToken",
      "adminRole",
      "adminLoggedIn",
      "adminEmail",
      "homgo_admin_token",
      "admin_token",
      "token",
      "accessToken",
      "access_token",

      "painterToken",
      "painterRole",
      "painterLoggedIn",
      "painterId",
      "painterName",
      "painterEmail",
      "painterPhone",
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
    storage.setItem(
      "customerName",
      account.fullName || account.name || ""
    );
    storage.setItem(
      "customerEmail",
      account.email || formData.email.trim().toLowerCase()
    );
    storage.setItem("customerPhone", account.phone || "");
    storage.setItem("customerRole", account.role || "customer");
  };

  // PASSWORD LOGIN - EXISTING FUNCTIONALITY
  const handlePasswordLogin = async () => {
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    setError("");

    const storage = formData.remember ? localStorage : sessionStorage;

    const attemptLogin = async (endpoint) => {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      let data;

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      return { response, data };
    };

    let customerData = {};
    let painterData = {};
    let adminData = {};

    try {
      // 1. CUSTOMER LOGIN
      let customerResult;

      try {
        customerResult = await attemptLogin("/users/login");
      } catch {
        setError(
          "Unable to connect to the server. Please check that the backend is running."
        );
        return;
      }

      const {
        response: customerResponse,
        data: customerResponseData,
      } = customerResult;

      customerData = customerResponseData;

      if (
        customerResponse.ok &&
        customerData.success &&
        customerData.token
      ) {
        const account = customerData.user || {};
        const role = String(account.role || "customer").toLowerCase();

        if (role === "admin") {
          saveAuth(storage, customerData, "admin");
          navigate("/admin/dashboard", { replace: true });
          return;
        }

        if (role === "painter") {
          setError(
            "Account configuration issue. Please contact support."
          );
          return;
        }

        saveAuth(storage, customerData, "customer");
        navigate("/", { replace: true });
        return;
      }

      // 2. PAINTER LOGIN
      let painterResult;

      try {
        painterResult = await attemptLogin("/painters/login");
      } catch {
        setError(
          "Unable to connect to the server. Please check that the backend is running."
        );
        return;
      }

      const {
        response: painterResponse,
        data: painterResponseData,
      } = painterResult;

      painterData = painterResponseData;

      if (
        painterResponse.ok &&
        painterData.success &&
        painterData.token
      ) {
        saveAuth(storage, painterData, "painter");
        navigate("/painter/dashboard", { replace: true });
        return;
      }

      // 3. ADMIN LOGIN
      let adminResult;

      try {
        adminResult = await attemptLogin("/admin/login");
      } catch {
        setError(
          "Unable to connect to the server. Please try again."
        );
        return;
      }

      const {
        response: adminResponse,
        data: adminResponseData,
      } = adminResult;

      adminData = adminResponseData;

      if (
        adminResponse.ok &&
        adminData.success &&
        adminData.token
      ) {
        const admin = adminData.admin || {};

        if (
          admin.role &&
          String(admin.role).toLowerCase() !== "admin"
        ) {
          setError(
            "This account does not have administrator access."
          );
          return;
        }

        saveAuth(storage, adminData, "admin");
        navigate("/admin/dashboard", { replace: true });
        return;
      }

      const messages = [
        customerData?.message,
        painterData?.message,
        adminData?.message,
      ].filter(Boolean);

      const specificMessage = messages.find(
        (message) =>
          !/invalid email or password/i.test(message) &&
          !/invalid admin email or password/i.test(message)
      );

      setError(
        specificMessage ||
          "Invalid email or password. Please check your credentials."
      );
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // SEND OTP
  const sendOTP = async () => {
    setError("");

    const phone = formData.phone.trim();

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10 digit Indian phone number.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/users/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Unable to send OTP.");
        return;
      }

      setOtpSent(true);

      setError("");

      // Development OTP display
      if (data.testOTP) {
        alert(`Development OTP: ${data.testOTP}`);
      }

      alert(data.message || "OTP sent successfully.");
    } catch (err) {
      console.error("Send OTP error:", err);

      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP: EXISTING CUSTOMER LOGIN OR NEW CUSTOMER PROFILE
  const verifyOTP = async () => {
    setError("");
    const phone = formData.phone.trim();
    const otp = formData.otp.trim();

   if (!/^[6-9]\d{9}$/.test(phone)) {
  setError("Please enter a valid 10 digit phone number.");
  return;
}

if (!/^\d{6}$/.test(otp)) {
  setError("Please enter a valid 6 digit OTP.");
  return;
}
    if (!acceptedLegal) {
      setError("Please accept the Privacy Policy and Terms & Conditions to continue.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/users/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "OTP verification failed.");
        return;
      }

      // Existing customer: login directly.
      if (data.isNewUser === false && data.token && data.user) {
        const storage = formData.remember ? localStorage : sessionStorage;
        saveAuth(storage, data, "customer");
        navigate("/", { replace: true });
        return;
      }

      // New customer: show profile-completion form.
      if (data.isNewUser === true && data.profileToken) {
        setProfileToken(data.profileToken);
        setVerifiedPhone(data.phone || phone);
        setProfileMode(true);
        setError("");
        return;
      }

      setError("Unexpected server response. Please try again.");
    } catch (err) {
      console.error("OTP verification error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // COMPLETE NEW CUSTOMER PROFILE
  const completeProfile = async (e) => {
    e.preventDefault();
    setError("");

    if (profileName.trim().length < 3) {
      setError("Full name must contain at least 3 characters.");
      return;
    }

    const email = profileEmail.trim().toLowerCase();
    if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/users/complete-profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${profileToken}`,
        },
        body: JSON.stringify({ fullName: profileName.trim(), email: email || "" }),
      });
      const data = await response.json();

      if (!response.ok || !data.success || !data.token) {
        setError(data.message || "Unable to complete your profile.");
        return;
      }

      const storage = formData.remember ? localStorage : sessionStorage;
      saveAuth(storage, data, "customer");
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Profile completion error:", err);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // FORM SUBMISSION
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!acceptedLegal) {
      setError(
        "Please accept the Privacy Policy and Terms & Conditions to continue."
      );
      return;
    }

    if (loginType === "otp") {
      await verifyOTP();
      return;
    }

    await handlePasswordLogin();
  };

  return (
    <div className="login-page">
      {/* LEFT SECTION */}
      <div className="login-left">
        <div className="login-overlay"></div>

        <div className="login-left-content">
          <h1>
            Hom<span>Go</span>
          </h1>

          <h2>Welcome Back</h2>

          <p>
            India's trusted premium home painting platform. Book
            verified painters, get free inspections, transparent
            quotations and premium quality finishes.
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

      {/* RIGHT SECTION */}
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

          <h2>Welcome Back </h2>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          {/* LOGIN TYPE SWITCH */}
          <div className="login-switch">
            <button
              type="button"
              className={
                loginType === "otp"
                  ? "switch-btn active"
                  : "switch-btn"
              }
              onClick={() => {
                setLoginType("otp");
                setError("");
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
              }}
            >
              Password Login
            </button>
          </div>

          {profileMode ? (
            <form onSubmit={completeProfile} className="homgo-profile-completion-form">
              <h2>Complete Your Profile</h2>
              <p>Welcome to HomGo! Tell us a little about yourself to continue.</p>
              <div className="input-group">
                <FaPhoneAlt className="input-icon" />
                <input type="tel" value={verifiedPhone} readOnly aria-label="Verified phone number" />
              </div>
              <div className="input-group">
                <FaHome className="input-icon" />
                <input type="text" value={profileName} onChange={(e) => { setProfileName(e.target.value); setError(""); }} placeholder="Full Name" autoComplete="name" maxLength={100} required />
              </div>
              <div className="input-group">
                <FaEnvelope className="input-icon" />
                <input type="email" value={profileEmail} onChange={(e) => { setProfileEmail(e.target.value); setError(""); }} placeholder="Email Address (Optional)" autoComplete="email" />
              </div>
              <button className="login-btn-main" type="submit" disabled={loading}>
                {loading ? "Saving Profile..." : "Continue"}
              </button>
              <button type="button" className="send-otp-btn" onClick={() => { setProfileMode(false); setProfileToken(""); setError(""); }} disabled={loading}>
                <FaArrowLeft /> Back to Login
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit}>
            {/* OTP LOGIN */}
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
                    maxLength={10}
                    required
                  />
                </div>

                <button
                  type="button"
                  className="send-otp-btn"
                  onClick={sendOTP}
                  disabled={loading}
                >
                  {loading
                    ? "Sending OTP..."
                    : otpSent
                      ? "Resend OTP"
                      : "Send OTP"}
                </button>

                {otpSent && (
                  <div className="input-group">
                    <input
                      type="text"
                      name="otp"
                      placeholder="Enter 6 Digit OTP"
                      value={formData.otp}
                      onChange={handleChange}
                      inputMode="numeric"
                      maxLength={6}
                      required
                    />
                  </div>
                )}
              </>
            ) : (
              /* PASSWORD LOGIN */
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
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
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

                  <Link to="/forgot-password">
                    Forgot Password?
                  </Link>
                </div>
              </>
            )}

            {/* LEGAL CONSENT */}
            <div className="login-legal-consent">
              <label>
                <input
                  type="checkbox"
                  checked={acceptedLegal}
                  onChange={(e) =>
                    setAcceptedLegal(e.target.checked)
                  }
                />

                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={() => setLegalType("terms")}
                  >
                    Terms &amp; Conditions
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() => setLegalType("privacy")}
                  >
                    Privacy Policy
                  </button>.
                </span>
              </label>
            </div>

            {/* LOGIN BUTTON */}
            <button
              className="login-btn-main"
              type="submit"
              disabled={loading}
            >
              {loading
                ? loginType === "otp"
                  ? "Verifying..."
                  : "Logging in..."
                : loginType === "otp"
                  ? "Verify & Login"
                  : "Login"}
            </button>

            {/* <div className="divider">
              <span>OR</span>
            </div> */}

            {/* GOOGLE LOGIN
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
            </button> */}

            {/* CUSTOMER REGISTER */}
            <div className="register-link">
              Don't have an account?{" "}
              <Link to="/register">Create Account</Link>
            </div>

            {/* PAINTER LOGIN */}
            <div className="register-link">
              Are you a painter?{" "}
              {/* <Link to="/painter/login">Painter Login</Link> */}
              {" | "}
              <Link to="/painter/register">
                Register as Painter
              </Link>
            </div>
          </form>
          )}
        </div>
      </div>

      {/* LEGAL DOCUMENT POPUP */}
      {legalType && (
        <LegalModal
          type={legalType}
          onClose={() => setLegalType(null)}
        />
      )}
    </div>
  );
}

export default Login;
