import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaGoogle,
} from "react-icons/fa";
import "./Register.css";

function Register() {

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [otpSent, setOtpSent] = useState(false);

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
      [name]: type === "checkbox"
        ? checked
        : value,
    }));

  };

  const sendOTP = () => {

    // Firebase OTP Later

    console.log("OTP Sent");

    setOtpSent(true);

  };

  const verifyOTP = () => {

    // Verify OTP Later

    console.log("OTP Verified");

  };

  const handleSubmit = (e) => {

    e.preventDefault();

    sendOTP();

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

          <h2>

            Create Your Account

          </h2>

          <p>

            Join India's premium home painting platform.

            Book verified professionals,

            get free inspections,

            transparent quotations,

            and premium quality service.

          </p>

          <div className="register-features">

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
              ✓ Warranty Included
            </div>

          </div>

        </div>

      </div>

      {/* RIGHT SIDE */}

      <div className="register-right">

        <div className="register-card">

          <h2>

            Create Account

          </h2>

          <p>

            Register to book premium home services.

          </p>

          <form onSubmit={handleSubmit}>

            {/* FULL NAME */}

            <div className="input-group">

              <FaUser className="input-icon"/>

              <input

                type="text"

                name="fullName"

                placeholder="Full Name"

                value={formData.fullName}

                onChange={handleChange}

                required

              />

            </div>

            {/* PHONE */}

            <div className="input-group">

              <FaPhoneAlt className="input-icon"/>

              <input

                type="tel"

                name="phone"

                placeholder="Phone Number"

                value={formData.phone}

                onChange={handleChange}

                required

              />

            </div>

            {/* EMAIL */}

            <div className="input-group">

              <FaEnvelope className="input-icon"/>

              <input

                type="email"

                name="email"

                placeholder="Email Address"

                value={formData.email}

                onChange={handleChange}

                required

              />

            </div>

            {/* PASSWORD */}

            <div className="input-group">

              <FaLock className="input-icon"/>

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

                onClick={()=>

                  setShowPassword(!showPassword)

                }

              >

                {

                  showPassword

                  ?

                  <FaEyeSlash/>

                  :

                  <FaEye/>

                }

              </button>

            </div>
                        {/* CONFIRM PASSWORD */}

            <div className="input-group">

              <FaLock className="input-icon" />

              <input
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="eye-btn"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
              >
                {showConfirmPassword ? (
                  <FaEyeSlash />
                ) : (
                  <FaEye />
                )}
              </button>

            </div>

            {/* TERMS */}

            <div className="register-options">

              <label>

                <input
                  type="checkbox"
                  name="agree"
                  checked={formData.agree}
                  onChange={handleChange}
                  required
                />

                I agree to the

                <Link to="/terms">

                  Terms & Conditions

                </Link>

              </label>

            </div>

            {/* CREATE ACCOUNT */}

            {!otpSent && (

              <button
                type="submit"
                className="register-btn-main"
              >
                Create Account
              </button>

            )}

            {/* OTP SECTION */}

            {otpSent && (

              <div className="otp-section">

                <h3>

                  Verify Your Phone Number

                </h3>

                <p>

                  Enter the 6 digit OTP sent to

                  <strong>

                    {" "}

                    {formData.phone}

                  </strong>

                </p>

                <div className="input-group">

                  <input

                    type="text"

                    name="otp"

                    maxLength="6"

                    placeholder="Enter 6 Digit OTP"

                    value={formData.otp}

                    onChange={handleChange}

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

              <span>

                OR

              </span>

            </div>

            {/* GOOGLE */}

            <button
              type="button"
              className="google-btn"
            >

              <FaGoogle />

              Continue with Google

            </button>

            {/* LOGIN */}

            <div className="login-link">

              Already have an account?

              <Link to="/login">

                Login

              </Link>

            </div>

          </form>

          {/* FOOTER */}

          <div className="register-footer">

            By creating an account you agree to our

            <Link to="/privacy">

              Privacy Policy

            </Link>

            {" "}and{" "}

            <Link to="/terms">

              Terms & Conditions

            </Link>

          </div>

        </div>

      </div>

    </div>

  );

}

export default Register;