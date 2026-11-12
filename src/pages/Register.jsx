import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaArrowLeft,
} from "react-icons/fa";

import LegalModal from "../components/LegalModal";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [legalType, setLegalType] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
    agree: false,
  });

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
    setSuccess("");
  };

  // OTP integration placeholder
  const sendOTP = () => {
    console.log("OTP Sent");
    setOtpSent(true);
  };

  const verifyOTP = () => {
    console.log("OTP Verified");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone.trim())) {
      setError("Please enter a valid 10 digit phone number");
      return;
    }

    if (!formData.agree) {
      setError(
        "Please agree to the Privacy Policy and Terms & Conditions."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/users/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Registration failed");
        return;
      }

      setSuccess(
        "Account created successfully! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      console.error("Registration error:", error);
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      {/* LEFT SIDE */}
      <div className="register-left">
        <div className="register-overlay"></div>

        <div className="register-left-content">
          <h1>
            Hom<span>Go</span>
          </h1>

          <h2>Create Your Account</h2>

          <p>
            Join India's premium home painting platform. Book verified
            professionals, get free inspections, transparent quotations,
            and premium quality service.
          </p>

          <div className="register-features">
            <div className="feature">✓ Verified Professionals</div>
            <div className="feature">✓ Free Site Inspection</div>
            <div className="feature">✓ Premium Paint Brands</div>
            <div className="feature">✓ Transparent Pricing</div>
            <div className="feature">✓ Warranty Included</div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="register-right">
        <div className="register-card">
          <h2>Create Account</h2>

          <p>Register to book premium home services.</p>

          {error && (
            <div className="register-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="register-success" role="status">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* FULL NAME */}
            <div className="input-group">
              <FaUser className="input-icon" />

              <input
                type="text"
                name="fullName"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            {/* PHONE */}
            <div className="input-group">
              <FaPhoneAlt className="input-icon" />

              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                maxLength={10}
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                autoComplete="tel"
                required
              />
            </div>

            {/* EMAIL */}
            <div className="input-group">
              <FaEnvelope className="input-icon" />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="input-group">
              <FaLock className="input-icon" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={6}
                required
              />

              <button
                type="button"
                className="eye-btn"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="input-group">
              <FaLock className="input-icon" />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="eye-btn"
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                onClick={() =>
                  setShowConfirmPassword((prev) => !prev)
                }
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* SINGLE LEGAL CONSENT */}
            <div className="register-options">
              <label>
                <input
                  type="checkbox"
                  name="agree"
                  checked={formData.agree}
                  onChange={handleChange}
                  required
                />

                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    className="legal-text-link"
                    onClick={() => setLegalType("terms")}
                  >
                    Terms &amp; Conditions
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    className="legal-text-link"
                    onClick={() => setLegalType("privacy")}
                  >
                    Privacy Policy
                  </button>.
                </span>
              </label>
            </div>

            {/* CREATE ACCOUNT */}
            {!otpSent && (
              <button
                type="submit"
                className="register-btn-main"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            )}

            {/* BACK TO LOGIN */}
            <button
              type="button"
              className="back-to-login-btn"
              onClick={() => navigate("/login")}
            >
              <FaArrowLeft />
              <span>Back to Login</span>
            </button>

            {/* OTP SECTION */}
            {otpSent && (
              <div className="otp-section">
                <h3>Verify Your Phone Number</h3>

                <p>
                  Enter the 6 digit OTP sent to{" "}
                  <strong>{formData.phone}</strong>
                </p>

                <div className="input-group">
                  <input
                    type="text"
                    name="otp"
                    maxLength={6}
                    placeholder="Enter 6 Digit OTP"
                    value={formData.otp}
                    onChange={handleChange}
                    inputMode="numeric"
                  />
                </div>

                <button
                  type="button"
                  className="verify-btn"
                  onClick={verifyOTP}
                >
                  Verify OTP
                </button>

                <button
                  type="button"
                  className="resend-btn"
                  onClick={sendOTP}
                >
                  Resend OTP
                </button>
              </div>
            )}

            {/* OR */}
            <div className="divider">
              <span>OR</span>
            </div>

            {/* GOOGLE */}
            <button type="button" className="google-btn">
              <FaGoogle />
              Continue with Google
            </button>

            {/* LOGIN */}
            <div className="login-link">
              Already have an account?{" "}
              <Link to="/login">Login</Link>
            </div>
          </form>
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

export default Register;