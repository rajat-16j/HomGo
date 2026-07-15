import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaGoogle,
  FaPhoneAlt,
} from "react-icons/fa";
import "./Login.css";

function Login() {
  const [loginType, setLoginType] = useState("otp");
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    phone: "",
    otp: "",
    email: "",
    password: "",
    remember: false,
  });

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log(formData);

    // Backend Later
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

          <h2>
            Welcome Back
          </h2>

          <p>
            India's trusted premium home painting platform.
            Book verified painters, get free inspections,
            transparent quotations and premium quality finishes.
          </p>

          <div className="login-features">

            <div className="feature">
              ✓ Verified Professionals
            </div>

            <div className="feature">
              ✓ Free Site Inspection
            </div>

            <div className="feature">
              ✓ Premium Paint Brands
            </div>

            <div className="feature">
              ✓ Transparent Pricing
            </div>

            <div className="feature">
              ✓ 100% Satisfaction
            </div>

          </div>

        </div>

      </div>

      {/* RIGHT SECTION */}

      <div className="login-right">

        <div className="login-card">

          <h2>Welcome Back 👋</h2>

          <p>
            Login to continue booking premium home services.
          </p>

          {/* LOGIN SWITCH */}

          <div className="login-switch">

            <button
              type="button"
              className={
                loginType === "otp"
                  ? "switch-btn active"
                  : "switch-btn"
              }
              onClick={() => setLoginType("otp")}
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
              onClick={() => setLoginType("password")}
            >
              Password Login
            </button>

          </div>

          <form onSubmit={handleSubmit}>

            {/* OTP LOGIN */}

            {loginType === "otp" && (

              <>

                <div className="input-group">

                  <FaPhoneAlt className="input-icon" />

                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />

                </div>

                <button
                  type="button"
                  className="send-otp-btn"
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
                  />

                </div>

              </>

            )}

            {/* PASSWORD LOGIN */}

            {loginType === "password" && (

              <>

                <div className="input-group">

                  <FaEnvelope className="input-icon" />

                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />

                </div>

                <div className="input-group">

                  <FaLock className="input-icon" />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    {showPassword ? (
                      <FaEyeSlash />
                    ) : (
                      <FaEye />
                    )}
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

                  <Link to="#">
                    Forgot Password?
                  </Link>

                </div>

              </>
            )}

            <button
              className="login-btn-main"
              type="submit"
            >
                              {loginType === "otp"
                ? "Verify & Login"
                : "Login"}
            </button>

            {/* OR Divider */}

            <div className="divider">

              <span>OR</span>

            </div>

            {/* Google Login */}

            <button
              type="button"
              className="google-btn"
            >

              <FaGoogle />

              Continue with Google

            </button>

            {/* Register */}

            <div className="register-link">

              Don't have an account?

              <Link to="/register">

                Create Account

              </Link>

            </div>

          </form>

          {/* Footer */}

          <div className="login-footer">

            By continuing you agree to our

            <Link to="/terms">

              Terms & Conditions

            </Link>

            {" "}and{" "}

            <Link to="/privacy">

              Privacy Policy

            </Link>

          </div>

        </div>

      </div>

    </div>

  );

}

export default Login;